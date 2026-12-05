import { randomUUID } from "node:crypto";

import cloudinary, {
  ensureCloudinaryConfigured,
} from "../config/cloudinary.js";

import { uploadLimits } from "../config/uploadLimits.js";
import { studioMedia } from "../config/editorial.js";
import Media from "../models/media.js";
import PortfolioRevision from "../models/portfolioRevision.js";
import Portfolio from "../models/portfolio.js";

const MEDIA_FOLDER = "mennah-portfolio";
const RESOURCE_TYPES = ["image", "video", "raw"];
// Raw files keep their extension inside the public id, so the CV link ends in .pdf.
const RAW_EXTENSIONS = ["pdf", "doc", "docx"];

/* =========================================
   RECURSIVE ASSET REFERENCE CHECK
========================================= */

function findAssetReferences(value, publicId, path = "") {
  const matches = [];

  if (!value || typeof value !== "object") {
    return matches;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      matches.push(...findAssetReferences(item, publicId, `${path}[${index}]`));
    });

    return matches;
  }

  if (value.publicId === publicId) {
    matches.push(path || "root");
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === "_id" || key === "__v") continue;

    matches.push(
      ...findAssetReferences(child, publicId, path ? `${path}.${key}` : key),
    );
  }

  return matches;
}

/* =========================================
   GENERATE UPLOAD SIGNATURE
========================================= */

export const createUploadSignature = async (req, res) => {
  ensureCloudinaryConfigured();

  const { resourceType } = req.body;

  if (!RESOURCE_TYPES.includes(resourceType)) {
    return res.status(400).json({
      success: false,
      message: "Only image, video and document (PDF) uploads are allowed",
    });
  }

  const extension = typeof req.body.extension === "string" ? req.body.extension.toLowerCase() : "pdf";
  if (resourceType === "raw" && !RAW_EXTENSIONS.includes(extension)) {
    return res.status(400).json({
      success: false,
      message: "Documents must be PDF, DOC or DOCX files",
    });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const previous = req.body.publicId;
  if (previous !== undefined && (typeof previous !== "string" || !previous.startsWith(MEDIA_FOLDER + "/"))) {
    return res.status(400).json({message:"Invalid upload session"});
  }
  const expiresAt = new Date(Date.now() + 7 * 86400000);
  const publicId = previous ?? `${MEDIA_FOLDER}/${randomUUID()}${resourceType === "raw" ? "." + extension : ""}`;
  if (previous) {
    const pending = await Media.findOneAndUpdate({publicId,resourceType,createdBy:req.admin.id,status:"pending",expiresAt:{$gt:new Date()}},{$set:{expiresAt}});
    if (!pending) return res.status(404).json({message:"Upload session expired"});
  }

  const signedParams = {
    timestamp,
    public_id: publicId,
    overwrite: false,
  };

  const signature = cloudinary.utils.api_sign_request(
    signedParams,
    process.env.CLOUDINARY_API_SECRET,
  );

  if (!previous) await Media.create({
    publicId,
    resourceType,
    createdBy: req.admin.id,
    status: "pending",
    expiresAt,
  });

  return res.status(200).json({
    success: true,
    signature,
    timestamp,
    publicId,
    folder: MEDIA_FOLDER,
    resourceType,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
};

/* =========================================
   COMPLETE UPLOAD
========================================= */

export const completeUpload = (req,res) => finishUpload(req,res,false);
// A lost final response can be recovered from Cloudinary's authenticated Admin API.
export const recoverUpload = (req,res) => finishUpload(req,res,true);
async function finishUpload(req, res, recover) {
  ensureCloudinaryConfigured();

  const { publicId, version, signature, resourceType } = req.body;

  const versionNumber = Number(version);

  if (
    typeof publicId !== "string" ||
    !publicId.startsWith(`${MEDIA_FOLDER}/`) ||
    (!recover && (typeof signature !== "string" || !Number.isSafeInteger(versionNumber) || versionNumber <= 0)) ||
    !RESOURCE_TYPES.includes(resourceType)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid upload response",
    });
  }

  const pendingMedia = await Media.findOne({
    publicId,
    resourceType,
    createdBy: req.admin.id,
    $or: [{status:"ready"}, {status:"pending", expiresAt:{ $gt:new Date() }}],
  });

  if (!pendingMedia) {
    return res.status(404).json({
      success: false,
      message: "Upload session not found or expired",
    });
  }

  if (pendingMedia.status === "ready") return res.json({success:true,asset:pendingMedia});
  const validSignature = recover || cloudinary.utils.verify_api_response_signature(
    publicId,
    versionNumber,
    signature,
  );

  if (!validSignature) {
    return res.status(400).json({
      success: false,
      message: "Invalid Cloudinary response signature",
    });
  }

  let resource;

  try {
    resource = await cloudinary.api.resource(publicId, {
      resource_type: resourceType,
    });
  } catch (error) {
    // The Cloudinary SDK nests the status: { error: { http_code } }.
    if ((error.error?.http_code ?? error.http_code) === 404) {
      return res.status(404).json({
        success: false,
        message: "Cloudinary asset not found",
      });
    }

    throw error;
  }

  if (
    resource.public_id !== publicId ||
    resource.resource_type !== resourceType ||
    (!recover && Number(resource.version) !== versionNumber)
  ) {
    return res.status(400).json({
      success: false,
      message: "Cloudinary asset verification failed",
    });
  }

  const secureUrl = resource.secure_url;

  const expectedUrlPrefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;

  if (
    typeof secureUrl !== "string" ||
    !secureUrl.startsWith(expectedUrlPrefix)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid Cloudinary asset URL",
    });
  }

  const bytes = Number(resource.bytes);

  const maxSize = (await uploadLimits())[resourceType];

  if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > maxSize) {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    await pendingMedia.deleteOne();

    return res.status(400).json({
      success: false,
      message: "Uploaded file exceeds the allowed size",
    });
  }

  pendingMedia.assetId = resource.asset_id || "";
  pendingMedia.secureUrl = secureUrl;
  pendingMedia.format = resource.format || "";
  pendingMedia.bytes = bytes;
  pendingMedia.width = resource.width || null;
  pendingMedia.height = resource.height || null;
  pendingMedia.status = "ready";
  pendingMedia.expiresAt = null;

  await pendingMedia.save();

  return res.status(200).json({
    success: true,
    message: "Media uploaded successfully",
    asset: {
      _id: pendingMedia._id,
      publicId: pendingMedia.publicId,
      assetId: pendingMedia.assetId,
      secureUrl: pendingMedia.secureUrl,
      resourceType: pendingMedia.resourceType,
      format: pendingMedia.format,
      bytes: pendingMedia.bytes,
      width: pendingMedia.width,
      height: pendingMedia.height,
    },
  });
};

export const getUploadLimits = async (req, res) => {
  ensureCloudinaryConfigured();
  return res.json({ success: true, limits: await uploadLimits() });
};

/* =========================================
   LIST MEDIA
========================================= */

export const getMediaLibrary = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 24, 1), 100);

  const filter = {
    createdBy: req.admin.id,
    status: "ready",
  };

  const type = RESOURCE_TYPES.includes(req.query.type) ? req.query.type : null;
  if (type) {
    filter.resourceType = type;
  } else {
    // Documents (the CV) never appear in the image / video library.
    filter.resourceType = { $in: ["image", "video"] };
  }

  const [media, total] = await Promise.all([
    Media.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Media.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    media,
    studioMedia: page === 1 && type !== "video" && type !== "raw" ? studioMedia : [],
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
};

/* =========================================
   DELETE MEDIA
========================================= */

export const deleteMedia = async (req, res) => {
  ensureCloudinaryConfigured();

  const media = await Media.findOne({
    _id: req.params.id,
    createdBy: req.admin.id,
    status: "ready",
  });

  if (!media) {
    return res.status(404).json({
      success: false,
      message: "Media not found",
    });
  }

  const portfolio = await Portfolio.findOne({
    key: "main",
  }).lean();

  if (portfolio) {
    const draftReferences = findAssetReferences(
      portfolio.draft,
      media.publicId,
      "draft",
    );

    const publishedReferences = findAssetReferences(
      portfolio.published,
      media.publicId,
      "published",
    );

    if (draftReferences.length || publishedReferences.length) {
      return res.status(409).json({
        success: false,
        message: "This media is still being used by the portfolio",
        references: [...draftReferences, ...publishedReferences],
      });
    }
  }

  if (portfolio) {
    const cursor = PortfolioRevision.find({ portfolioId: portfolio._id }).select("type version content").lean().cursor();
    try {
      for await (const snapshot of cursor) {
        const references = findAssetReferences(snapshot.content, media.publicId, snapshot.type + " v" + snapshot.version);
        if (references.length) return res.status(409).json({ success: false, message: "This file is used in a saved portfolio version.", references });
      }
    } finally {
      await cursor.close();
    }
  }

  const result = await cloudinary.uploader.destroy(media.publicId, {
    resource_type: media.resourceType,
    invalidate: true,
  });

  if (!["ok", "not found", "not_found"].includes(result.result)) {
    return res.status(502).json({
      success: false,
      message: "Cloudinary could not delete the asset",
    });
  }

  await media.deleteOne();

  return res.status(200).json({
    success: true,
    message: "Media deleted successfully",
  });
};

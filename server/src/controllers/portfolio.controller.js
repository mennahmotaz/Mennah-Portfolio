import { z } from "zod";
import { homepageEditor } from "../config/homepageEditor.js";
import { withEditorial } from "../config/editorial.js";
import mongoose from "mongoose";

import Portfolio from "../models/portfolio.js";
import PortfolioRevision from "../models/portfolioRevision.js";

import {
  saveDraftSchema,
  publishSchema,
} from "../validators/portfolio.validator.js";

/* =========================================
   HELPERS
========================================= */

const getPortfolio = () => Portfolio.findOne({ key: "main" });

const pruneRevisions = async (portfolioId, type) => {
  const oldRevisions = await PortfolioRevision.find({
    portfolioId,
    type,
  })
    .sort({ version: -1 })
    .skip(50)
    .select("_id")
    .lean();

  if (oldRevisions.length) {
    await PortfolioRevision.deleteMany({
      _id: {
        $in: oldRevisions.map((revision) => revision._id),
      },
    });
  }
};

const recordRevision = async ({
  portfolioId,
  type,
  version,
  content,
  adminId,
}) => {
  await PortfolioRevision.create({
    portfolioId,
    type,
    version,
    content,
    createdBy: adminId,
  });

  await pruneRevisions(portfolioId, type);
};

/* =========================================
   GET DRAFT
========================================= */

export const getDraft = async (req, res) => {
  const portfolio = await getPortfolio().lean();

  if (!portfolio) {
    return res.status(404).json({
      success: false,
      message: "Portfolio has not been initialized",
    });
  }

  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    editorLayout: { groups: homepageEditor(portfolio.editorLabels), version: portfolio.editorLayoutVersion || 0 },
    draft: withEditorial(portfolio.draft),
    draftVersion: portfolio.draftVersion,
    publishedVersion: portfolio.publishedVersion,
    publishedAt: portfolio.publishedAt,
    updatedAt: portfolio.updatedAt,
  });
};

/* =========================================
   SAVE DRAFT
========================================= */

export const saveDraft = async (req, res) => {
  const validation = saveDraftSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid portfolio data",
      errors: validation.error.issues,
    });
  }

  const { expectedVersion, content } = validation.data;

  const portfolio = await getPortfolio();

  if (!portfolio) {
    return res.status(404).json({
      success: false,
      message: "Portfolio not found",
    });
  }

  if (expectedVersion !== portfolio.draftVersion) {
    return res.status(409).json({
      success: false,
      message: "Draft has changed. Reload before saving.",
      currentVersion: portfolio.draftVersion,
    });
  }

  portfolio.draft = content;
  portfolio.draftVersion += 1;

  try {
    await portfolio.save();
  } catch (error) {
    if (error instanceof mongoose.Error.VersionError) {
      return res.status(409).json({
        success: false,
        message: "Draft was modified by another request.",
      });
    }

    throw error;
  }

  const savedContent = portfolio.toObject().draft;

  let revisionRecorded = true;

  try {
    await recordRevision({
      portfolioId: portfolio._id,
      type: "draft",
      version: portfolio.draftVersion,
      content: savedContent,
      adminId: req.admin.id,
    });
  } catch (error) {
    revisionRecorded = false;
    console.error("Draft revision recording failed:", error.message);
  }

  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    message: "Draft saved successfully",
    draftVersion: portfolio.draftVersion,
    revisionRecorded,
  });
};

/* =========================================
   PUBLISH
========================================= */

export const publishPortfolio = async (req, res) => {
  const validation = publishSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid publish request",
      errors: validation.error.issues,
    });
  }

  const { expectedDraftVersion } = validation.data;

  const portfolio = await getPortfolio();

  if (!portfolio) {
    return res.status(404).json({
      success: false,
      message: "Portfolio not found",
    });
  }

  if (expectedDraftVersion !== portfolio.draftVersion) {
    return res.status(409).json({
      success: false,
      message: "Draft has changed. Reload before publishing.",
      currentVersion: portfolio.draftVersion,
    });
  }

  if (portfolio.draftVersion === 0) {
    return res.status(400).json({
      success: false,
      message: "Save a draft before publishing.",
    });
  }

  portfolio.published = portfolio.draft.toObject();
  portfolio.publishedVersion += 1;
  portfolio.publishedAt = new Date();

  try {
    await portfolio.save();
  } catch (error) {
    if (error instanceof mongoose.Error.VersionError) {
      return res.status(409).json({
        success: false,
        message: "Portfolio changed during publishing.",
      });
    }

    throw error;
  }

  const publishedContent = portfolio.toObject().published;

  let revisionRecorded = true;

  try {
    await recordRevision({
      portfolioId: portfolio._id,
      type: "published",
      version: portfolio.publishedVersion,
      content: publishedContent,
      adminId: req.admin.id,
    });
  } catch (error) {
    revisionRecorded = false;
    console.error("Published revision recording failed:", error.message);
  }

  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    message: "Portfolio published successfully",
    publishedVersion: portfolio.publishedVersion,
    publishedAt: portfolio.publishedAt,
    revisionRecorded,
  });
};

/* =========================================
   GET REVISION HISTORY
========================================= */

export const getRevisionHistory = async (req, res) => {
  const type = req.query.type;
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);

  if (type && !["draft", "published"].includes(type)) {
    return res.status(400).json({
      success: false,
      message: "Invalid revision type",
    });
  }

  const portfolio = await getPortfolio();

  if (!portfolio) {
    return res.status(404).json({
      success: false,
      message: "Portfolio not found",
    });
  }

  const filter = {
    portfolioId: portfolio._id,
  };

  if (type) {
    filter.type = type;
  }

  const revisions = await PortfolioRevision.find(filter)
    .select("type version createdAt createdBy")
    .populate("createdBy", "email")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return res.status(200).json({
    success: true,
    revisions,
  });
};

/* =========================================
   PUBLIC PUBLISHED PORTFOLIO
========================================= */

export const getPublishedPortfolio = async (req, res) => {
  const portfolio = await Portfolio.findOne({ key: "main" })
    .select("published publishedVersion publishedAt")
    .lean();

  if (!portfolio || portfolio.publishedVersion === 0) {
    return res.status(404).json({
      success: false,
      message: "Portfolio has not been published yet",
    });
  }

  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    content: withEditorial(portfolio.published),
    version: portfolio.publishedVersion,
    publishedAt: portfolio.publishedAt,
  });
};

const layoutKeys = new Set(homepageEditor().flatMap(g => [g.key, ...g.fields.map(f => f.key)]));
const labelRequest = z.object({
  version: z.number().int().nonnegative(),
  labels: z.record(z.string().refine(k => layoutKeys.has(k)), z.string().trim().min(1).max(100))
});

export async function saveEditorLabels(req,res) {
  const parsed = labelRequest.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({success:false,message:"Use a label of 1–100 characters for each field."});
  const {version,labels} = parsed.data;
  const filter = { key:"main", $or:[{editorLayoutVersion:version}] };
  if (!version) filter.$or.push({editorLayoutVersion:{$exists:false}});
  const updated = await Portfolio.findOneAndUpdate(filter, {
    $set:{editorLabels:labels}, $inc:{editorLayoutVersion:1}
  }, {new:true}).select("editorLabels editorLayoutVersion").lean();
  if (!updated) return res.status(409).json({success:false,message:"Editor labels changed in another session. Reload before editing labels again."});
  res.set("Cache-Control","no-store").json({success:true,editorLayout:{groups:homepageEditor(updated.editorLabels),version:updated.editorLayoutVersion}});
}

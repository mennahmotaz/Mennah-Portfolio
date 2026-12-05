import { Readable } from "node:stream";

import cloudinary, { ensureCloudinaryConfigured } from "../config/cloudinary.js";
import Portfolio from "../models/portfolio.js";

const fileName = (name = "") => {
  const clean = name.trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return (clean ? clean + "_" : "") + "CV";
};

// Cloudinary refuses public delivery of PDF files unless the account allows it (401 "deny or ACL
// failure"). The API can always read them, so the CV is downloaded through the server instead.
function sender(version) {
  return async (req, res) => {
    const portfolio = await Portfolio.findOne({ key: "main" }).select(version).lean();
    const profile = portfolio?.[version]?.profile;
    const cv = profile?.cv;
    if (!cv?.publicId || cv.resourceType !== "raw") {
      return res.status(404).json({ success: false, message: "No CV file has been uploaded" });
    }
    ensureCloudinaryConfigured();
    const source = cloudinary.utils.private_download_url(cv.publicId, "", {
      resource_type: "raw",
      type: "upload",
      attachment: true,
      expires_at: Math.floor(Date.now() / 1000) + 300,
    });
    const upstream = await fetch(source);
    if (!upstream.ok || !upstream.body) {
      return res.status(502).json({ success: false, message: "The CV file could not be retrieved" });
    }
    const extension = (cv.publicId.split(".").pop() || "pdf").toLowerCase();
    res.set({
      "Content-Type": extension === "pdf" ? "application/pdf" : "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fileName(profile.name)}.${extension}"`,
      "Cache-Control": version === "published" ? "public, max-age=300" : "no-store",
    });
    Readable.fromWeb(upstream.body).pipe(res);
  };
}

export const downloadPublishedCv = sender("published");
export const downloadDraftCv = sender("draft");

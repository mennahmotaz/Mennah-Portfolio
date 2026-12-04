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

const TYPES = ["draft", "published"];
const KEEP = 5;

async function prune(portfolioId, type, session) {
  const filter = { portfolioId, type };
  const oldestKept = await PortfolioRevision.findOne(filter)
    .sort({ version: -1 }).skip(KEEP - 1).select("version").session(session).lean();
  if (oldestKept) {
    await PortfolioRevision.deleteMany({ ...filter, version: { $lt: oldestKept.version } }, { session });
  }
}

// Older deployments could save a current version without recording its snapshot.
async function migrateHistory(portfolio, session) {
  if (portfolio.historyLimit === KEEP) return;
  for (const type of TYPES) {
    const version = portfolio[type + "Version"];
    if (version > 0) {
      const filter = { portfolioId: portfolio._id, type, version };
      const date = (type === "published" && portfolio.publishedAt) || portfolio.updatedAt || new Date();
      await PortfolioRevision.updateOne(filter, {
        $setOnInsert: { ...filter, content: portfolio[type].toObject(), createdAt: date, updatedAt: date }
      }, { upsert: true, session, timestamps: false });
    }
    await prune(portfolio._id, type, session);
  }
  portfolio.historyLimit = KEEP;
}

async function prepareHistory() {
  const pending = await Portfolio.exists({ key: "main", historyLimit: { $ne: KEEP } });
  if (!pending) return;
  await mongoose.connection.transaction(async session => {
    const portfolio = await getPortfolio().session(session);
    if (!portfolio || portfolio.historyLimit === KEEP) return;
    await migrateHistory(portfolio, session);
    await portfolio.save({ session });
  });
}

/* =========================================
   GET DRAFT
========================================= */

export const getDraft = async (req, res) => {
  await prepareHistory();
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

const restoreSchema = z.object({ expectedVersion: z.number().int().nonnegative() });

class HistoryError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function changeVersion(action, schema) {
  return async (req, res) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid request", errors: parsed.error.issues });
    if (action === "restore" && !mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid version ID" });
    }
    try {
      const result = await mongoose.connection.transaction(async session => {
        const portfolio = await getPortfolio().session(session);
        if (!portfolio) throw new HistoryError(404, "Portfolio not found");
        const expected = parsed.data.expectedVersion ?? parsed.data.expectedDraftVersion;
        if (portfolio.draftVersion !== expected) throw new HistoryError(409, "The draft changed in another session. Reload before continuing.");
        await migrateHistory(portfolio, session);
        const type = action === "publish" ? "published" : "draft";
        if (action === "restore") {
          const source = await PortfolioRevision.findOne({ _id: req.params.id, portfolioId: portfolio._id }).session(session).lean();
          if (!source) throw new HistoryError(404, "This version is no longer available.");
          portfolio.draft = source.content;
        } else if (action === "publish") {
          if (!expected) throw new HistoryError(400, "Save a draft before publishing.");
          portfolio.published = portfolio.draft.toObject();
          portfolio.publishedAt = new Date();
        } else {
          portfolio.draft = parsed.data.content;
        }
        const version = ++portfolio[type + "Version"];
        await portfolio.save({ session });
        const content = portfolio[type].toObject();
        await PortfolioRevision.create([{ portfolioId: portfolio._id, type, version, content, createdBy: req.admin.id }], { session });
        await prune(portfolio._id, type, session);
        return {
          draftVersion: portfolio.draftVersion, publishedVersion: portfolio.publishedVersion,
          publishedAt: portfolio.publishedAt, revisionRecorded: true,
          ...(action === "restore" && { draft: withEditorial(content) })
        };
      });
      return res.set("Cache-Control", "no-store").json({ success: true, ...result });
    } catch (error) {
      if (error instanceof HistoryError) return res.status(error.status).json({ success: false, message: error.message });
      throw error;
    }
  };
}

export const saveDraft = changeVersion("save", saveDraftSchema);
export const publishPortfolio = changeVersion("publish", publishSchema);
export const restoreRevision = changeVersion("restore", restoreSchema);

export async function getRevisionHistory(req, res) {
  const { type } = req.query;
  if (type && !TYPES.includes(type)) return res.status(400).json({ success: false, message: "Invalid revision type" });
  await prepareHistory();
  const portfolio = await getPortfolio().select("_id").lean();
  if (!portfolio) return res.status(404).json({ success: false, message: "Portfolio not found" });
  const limit = Math.max(1, Math.min(parseInt(req.query.limit, 10) || 10, type ? KEEP : KEEP * 2));
  const revisions = await PortfolioRevision.find({ portfolioId: portfolio._id, ...(type && { type }) })
    .select("type version createdAt createdBy").populate("createdBy", "email")
    .sort({ createdAt: -1, version: -1 }).limit(limit).lean();
  res.set("Cache-Control", "no-store").json({ success: true, revisions });
}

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

import { Router } from "express";

import { requireAdmin } from "../middleware/auth.middleware.js";

import {
  getDraft,
  saveEditorLabels,
  saveDraft,
  publishPortfolio,
  getRevisionHistory,
  restoreRevision,
} from "../controllers/portfolio.controller.js";

import { downloadDraftCv } from "../controllers/cv.controller.js";

const router = Router();

router.use(requireAdmin);

router.get("/draft", getDraft);

router.get("/cv", downloadDraftCv);

router.put("/editor-labels", saveEditorLabels);

router.put("/draft", saveDraft);

router.post("/publish", publishPortfolio);

router.post("/revisions/:id/restore", restoreRevision);

router.get("/revisions", getRevisionHistory);

export default router;

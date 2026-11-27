import { Router } from "express";

import { requireAdmin } from "../middleware/auth.middleware.js";

import {
  getDraft,
  saveEditorLabels,
  saveDraft,
  publishPortfolio,
  getRevisionHistory,
} from "../controllers/portfolio.controller.js";

const router = Router();

router.use(requireAdmin);

router.get("/draft", getDraft);

router.put("/editor-labels", saveEditorLabels);

router.put("/draft", saveDraft);

router.post("/publish", publishPortfolio);

router.get("/revisions", getRevisionHistory);

export default router;

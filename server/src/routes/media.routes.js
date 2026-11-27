import { Router } from "express";

import { requireAdmin } from "../middleware/auth.middleware.js";

import {
  createUploadSignature,
  completeUpload,
  getMediaLibrary,
  deleteMedia,
} from "../controllers/media.controller.js";

const router = Router();

router.use(requireAdmin);

router.post("/signature", createUploadSignature);

router.post("/complete", completeUpload);

router.get("/", getMediaLibrary);

router.delete("/:id", deleteMedia);

export default router;

import { Router } from "express";

import { getPublishedPortfolio } from "../controllers/portfolio.controller.js";
import { downloadPublishedCv } from "../controllers/cv.controller.js";

const router = Router();

router.get("/", getPublishedPortfolio);
router.get("/cv", downloadPublishedCv);

export default router;

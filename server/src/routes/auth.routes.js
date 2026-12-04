import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  login,
  logout,
  getCurrentAdmin, changePassword,
} from "../controllers/auth.controller.js";

import { requireAdmin } from "../middleware/auth.middleware.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

router.post("/login", loginLimiter, login);

router.post("/logout", logout);

router.put("/password", requireAdmin, loginLimiter, changePassword);

router.get("/me", requireAdmin, getCurrentAdmin);

export default router;

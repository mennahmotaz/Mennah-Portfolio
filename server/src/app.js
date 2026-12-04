import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

import authRoutes from "./routes/auth.routes.js";
import adminPortfolioRoutes from "./routes/adminPortfolio.routes.js";
import publicPortfolioRoutes from "./routes/publicPortfolio.routes.js";
import adminMediaRoutes from "./routes/media.routes.js";
const app = express();

app.disable("x-powered-by");

// Behind a hosting proxy every request shares the proxy's IP unless it is trusted,
// which would make all visitors share one rate-limit bucket.
if (env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

/* =========================================
   REQUEST ORIGIN PROTECTION
========================================= */

app.use("/api", (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  if (origin && origin !== env.CLIENT_URL) {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed",
    });
  }

  next();
});

/* =========================================
   PARSERS
========================================= */

app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb",
  }),
);

app.use(cookieParser());

/* =========================================
   API RATE LIMIT
========================================= */

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  // Bulk uploads cost 2-3 requests per file.
  limit: 1000,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

app.use(["/api/health", "/api/auth", "/api/admin", "/api/portfolio"], async (req, res, next) => {
  try {
    await connectDatabase();
  } catch {
    return res.status(503).json({
      success: false,
      database: "disconnected",
      message: "Database unavailable",
    });
  }
  next();
});

/* =========================================
   HEALTH CHECK
========================================= */

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Mennah Portfolio API is running",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

/* =========================================
   ROUTES
========================================= */

app.use("/api/auth", authRoutes);

app.use("/api/admin/portfolio", adminPortfolioRoutes);

app.use("/api/admin/media", adminMediaRoutes);

app.use("/api/portfolio", publicPortfolioRoutes);

/* =========================================
   NOT FOUND
========================================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

/* =========================================
   ERROR HANDLER
========================================= */

app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid data",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate record",
    });
  }

  return res.status(500).json({
    success: false,
    message:
      env.NODE_ENV === "production" ? "Internal server error" : error.message,
  });
});

export default app;

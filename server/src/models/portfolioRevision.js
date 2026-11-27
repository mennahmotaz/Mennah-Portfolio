import mongoose from "mongoose";

const portfolioRevisionSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
      required: true,
    },

    type: {
      type: String,
      enum: ["draft", "published"],
      required: true,
    },

    version: {
      type: Number,
      required: true,
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
    minimize: false,
  },
);

portfolioRevisionSchema.index(
  { portfolioId: 1, type: 1, version: 1 },
  { unique: true },
);

portfolioRevisionSchema.index({ portfolioId: 1, type: 1, createdAt: -1 });

const PortfolioRevision = mongoose.model(
  "PortfolioRevision",
  portfolioRevisionSchema,
);

export default PortfolioRevision;

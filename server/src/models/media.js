import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    assetId: {
      type: String,
      default: "",
    },

    secureUrl: {
      type: String,
      default: "",
    },

    resourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      required: true,
    },

    format: {
      type: String,
      default: "",
    },

    bytes: {
      type: Number,
      default: 0,
    },

    width: {
      type: Number,
      default: null,
    },

    height: {
      type: Number,
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "ready"],
      default: "pending",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

mediaSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

mediaSchema.index({
  createdBy: 1,
  createdAt: -1,
});

const Media = mongoose.model("Media", mediaSchema);

export default Media;

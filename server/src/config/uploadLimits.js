import cloudinary from "./cloudinary.js";

// Cloudinary Free plan: https://cloudinary.com/pricing/compare-plans
// raw = documents such as the CV (Cloudinary Free plan caps raw files at 10 MB).
export const FREE_LIMITS = { image: 10 * 1024 * 1024, video: 100 * 1024 * 1024, raw: 10 * 1024 * 1024, imagePixels: 25_000_000 };

let cached;
let cachedAt = 0;

// The account's own limits win, so upgrading the plan needs no code change.
export async function uploadLimits() {
  if (cached && Date.now() - cachedAt < 3600_000) return cached;
  try {
    const { media_limits: account = {} } = await cloudinary.api.usage();
    cached = {
      image: account.image_max_size_bytes || FREE_LIMITS.image,
      video: account.video_max_size_bytes || FREE_LIMITS.video,
      raw: account.raw_max_size_bytes || FREE_LIMITS.raw,
      imagePixels: account.image_max_px || FREE_LIMITS.imagePixels,
    };
    cachedAt = Date.now();
    return cached;
  } catch (error) {
    console.error("Could not read Cloudinary limits:", error.error?.message || error.message);
    return FREE_LIMITS;
  }
}

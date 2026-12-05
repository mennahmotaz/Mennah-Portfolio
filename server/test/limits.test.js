import test from "node:test";
import assert from "node:assert/strict";
import cloudinary from "../src/config/cloudinary.js";
import { uploadLimits, FREE_LIMITS } from "../src/config/uploadLimits.js";

test("falls back to the free plan, then follows the account's own limits", async t => {
  t.mock.method(console, "error", () => {});
  let usage = async () => { throw new Error("offline"); };
  t.mock.method(cloudinary.api, "usage", () => usage());
  assert.deepEqual(await uploadLimits(), FREE_LIMITS);
  usage = async () => ({ media_limits: { image_max_size_bytes: 20, video_max_size_bytes: 200 } });
  assert.deepEqual(await uploadLimits(), { image: 20, video: 200, raw: FREE_LIMITS.raw, imagePixels: FREE_LIMITS.imagePixels });
});

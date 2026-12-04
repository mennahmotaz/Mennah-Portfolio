import test from "node:test";
import assert from "node:assert/strict";
import cloudinary from "../src/config/cloudinary.js";
import Media from "../src/models/media.js";

test("recovering an upload Cloudinary does not have answers 404, so the client re-uploads", async t => {
  Object.assign(process.env, { CLOUDINARY_CLOUD_NAME: "x", CLOUDINARY_API_KEY: "x", CLOUDINARY_API_SECRET: "x" });
  const { recoverUpload } = await import("../src/controllers/media.controller.js?recover");
  t.mock.method(Media, "findOne", async () => ({ status: "pending" }));
  // Same rejection shape as the SDK's execute_request.
  t.mock.method(cloudinary.api, "resource", async () => { throw { error: { http_code: 404, message: "Resource not found" } }; });
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { return body; } };
  await recoverUpload({ body: { publicId: "mennah-portfolio/a", resourceType: "video" }, admin: { id: "1" } }, res);
  assert.equal(res.statusCode, 404);
});

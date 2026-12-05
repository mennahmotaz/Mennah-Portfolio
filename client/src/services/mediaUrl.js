// Delivery URLs for Cloudinary assets. The stored secureUrl is never changed.
// Anything that is not a Cloudinary upload URL (bundled studio images) passes through untouched.
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\/)(.+)$/;

const extension = url => url.split(".").pop().toLowerCase();
const withExtension = (path, ext) => path.replace(/\.[a-z0-9]+$/i, "") + "." + ext;

// Resizes and re-encodes photos, which also makes HEIC / TIFF uploads visible in every browser.
export function imageUrl(url, width = 2000) {
  const match = url?.match(CLOUDINARY);
  if (!match || match[2] !== "image" || ["gif", "svg"].includes(extension(url))) return url;
  return match[1] + "f_auto,q_auto,c_limit,w_" + width + "/" + match[3];
}

// MOV / AVI / MKV do not play reliably in browsers: ask Cloudinary for an MP4.
export function videoUrl(url) {
  const match = url?.match(CLOUDINARY);
  if (!match || match[2] !== "video" || ["mp4", "webm"].includes(extension(url))) return url;
  return match[1] + withExtension(match[3], "mp4");
}

const RAW = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(?:raw|image)\/upload\/)(.+)$/;

// File name for the downloaded CV: "Mennah Motaz" -> "Mennah_Motaz_CV".
export function cvFileName(name = "") {
  const clean = name.trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return (clean ? clean + "_" : "") + "CV";
}

// Cloudinary serves a file as a download (not inside the browser's PDF viewer) with fl_attachment.
// Anything else (a Google Drive link, for example) is returned as it is.
export function downloadUrl(url, fileName = "CV") {
  const match = url?.match(RAW);
  if (!match) return url;
  return match[1] + "fl_attachment:" + encodeURIComponent(fileName) + "/" + match[2];
}

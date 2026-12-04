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

// First frame of a video, used when a film has no poster.
export function posterUrl(url) {
  const match = url?.match(CLOUDINARY);
  if (!match || match[2] !== "video") return undefined;
  return match[1] + "so_0/" + withExtension(match[3], "jpg");
}

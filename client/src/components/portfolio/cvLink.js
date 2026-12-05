import { external } from "./external";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// The link behind the "Download CV" button. An uploaded file is downloaded through the API
// (Cloudinary blocks public PDF links); otherwise the external link is opened.
export function cvLink(profile = {}) {
  if (profile.cv?.secureUrl) return { href: API_URL + "/portfolio/cv", file: true };
  const url = external(profile.cvUrl);
  return url ? { href: url, file: false } : null;
}

import { external } from "./external";
const entries = {
  instagram: "Instagram", linkedin: "LinkedIn", behance: "Behance", youtube: "YouTube",
  facebook: "Facebook", tiktok: "TikTok", x: "X", whatsapp: "WhatsApp", telegram: "Telegram",
  pinterest: "Pinterest", vimeo: "Vimeo", dribbble: "Dribbble", github: "GitHub", discord: "Discord",
  snapchat: "Snapchat", threads: "Threads", twitch: "Twitch", spotify: "Spotify",
  soundcloud: "SoundCloud", medium: "Medium",
};
export const platforms = {
  ...Object.fromEntries(Object.entries(entries).map(([key, label]) => [key, { label, icon: "brand-" + key }])),
  website: { label: "Website", icon: "world" },
  custom: { label: "Other platform", icon: "link" },
};
export function socialRows(contact = {}) {
  return contact.socialLinks ?? ["instagram", "linkedin", "behance", "youtube"].map(platform => ({
    platform, label: platforms[platform].label, url: contact[platform] || "", visible: true, image: {},
  }));
}

// How many icons the header will draw: the header sizes its icons from this number.
export function socialCount(contact, showAll = false) {
  return socialRows(contact).filter(row => row.visible && (showAll || external(row.url))).length;
}

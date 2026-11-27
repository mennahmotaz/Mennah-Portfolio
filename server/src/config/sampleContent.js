import { withEditorial, studioMedia } from "./editorial.js";

const media = (id) => studioMedia.find((m) => m.publicId === "editorial/" + id);

export const sampleContent = withEditorial({
  profile: {
    name: "Mennah Motaz",
    role: "Art Director • Graphic Designer • Filmmaker",
    introduction: "Turning ideas into visual stories.",
  },
  appearance: { ink: "#24251D", cream: "#E8D7C5", olive: "#737660", clay: "#B58D70" },
  sections: { header: true, hero: true, skills: true, about: true, projects: true, films: true, process: true, experience: true, contact: true },
  about: {
    heading: "A little about the mind behind the work.",
    description: "I’m Mennah Motaz, an Art Director, Graphic Designer, and Filmmaker, passionate about storytelling through visuals.",
  },
  projects: [
    ["Heritage Textile", "Design", "textile"],
    ["Monogram Stationery", "Design", "stationery"],
    ["Terracotta Series", "Campaigns", "ceramics"],
    ["Social Identity", "Social Media", "phone"],
    ["Nile at Dusk", "Campaigns", "palms"],
    ["Botanical Study", "Design", "leaf"],
  ].map(([title, category, id], i) => ({ title, category, year: "2025", description: "", cover: media(id) || {}, gallery: [], projectUrl: "", featured: false, order: i })),
  films: [
    { title: "Film Title One", role: "Director", year: "2024", description: "", poster: media("shoreline"), video: {}, order: 0 },
    { title: "Film Title Two", role: "Director", year: "2025", description: "", poster: media("arcade"), video: {}, order: 1 },
  ],
  process: [{ title: "Research", description: "Mood, references, story.", order: 0 }],
  experience: [],
  skills: ["Art Direction", "Social Media Strategy", "Graphic Design", "Film Direction", "Visual Storytelling", "Creative Strategy"].map((name, i) => ({ name, category: "", level: "", order: i })),
  contact: {
    heading: "Let’s create something extraordinary",
    description: "",
    email: "hello@mennahmotaz.com",
    location: "",
    behance: "https://behance.net",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
  },
});

import { withEditorial } from "./editorial.js";

export const defaultPortfolioContent = withEditorial({
  profile: {
    name: "",
    role: "",
    introduction: "",
  },

  appearance: {
    ink: "#24251D",
    cream: "#E8D7C5",
    olive: "#737660",
    clay: "#B58D70",
  },

  sections: {
    header: true,
    hero: true,
    skills: true,
    about: true,
    projects: true,
    films: true,
    process: true,
    experience: true,
    education: true,
    achievements: true,
    contact: true,
  },

  about: {
    heading: "",
    description: "",
  },

  projects: [],
  films: [],
  process: [],
  experience: [],
  skills: [],

  contact: {
    heading: "",
    description: "",
    email: "",
    location: "",
    behance: "",
    youtube: "",
    linkedin: "",
    instagram: "",
  },
});

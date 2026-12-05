import studioMedia from "./studioMedia.json" with { type: "json" };
export { studioMedia };

import { educationCopy, achievementCopy, chapterCollections } from "./chapters.js";

export const copyDefaults = {
  ...educationCopy, ...achievementCopy,
  mark: "M",
  navHome: "Home",
  navEducation: "",
  navAchievements: "",
  navAbout: "About",
  navProjects: "Portfolio",
  navFilms: "Films",
  navContact: "Contact",
  heroAction: "Explore My Work",
  cvAction: "Download CV",
  typingEffect: "on",
  typingSpeed: "normal",
  aboutLabel: "About me",
  servicesLabel: "What I do",
  projectsLabel: "Portfolio",
  projectsHeading: "Explore My Work",
  projectsIntro:
    "A selection of projects across design, campaigns and storytelling.",
  projectsAction: "View All Projects",
  allLabel: "All",
  emptyLabel: "New work is on its way.",
  filmsLabel: "Films",
  filmsHeading: "Lights. Camera. Stories.",
  filmsIntro: "Two short films. One vision.",
  filmsAction: "Explore Films",
  processLabel: "Creative process",
  processHeading: "Behind every visual, a thought.",
  processAction: "See the Process",
  skillsLabel: "Skills & experience",
  skillsHeading: "Ideas, direction & execution.",
  contactAction: "Get in Touch",
  copyright: "© 2025 Mennah Motaz. All rights reserved.",
  projectAction: "Visit project",
  closeLabel: "Close",
  playLabel: "Play",
  menuLabel: "Menu",
  backToTop: "Back to top",
  formTitle: "Let’s talk",
  formIntro: "Tell me about your idea and I’ll get back to you.",
  formName: "Your name",
  formEmail: "Your email",
  formMessage: "Your message",
  formSend: "Send message",
  backToProjects: "Back to portfolio",
  backToFilms: "Back to films",
  overviewHeading: "About this project",
  filmOverviewHeading: "About this film",
  galleryHeading: "Gallery",
  metaYear: "Year",
  metaCategory: "Category",
  metaClient: "Client",
  metaRole: "Role",
  metaTools: "Tools",
  metaDuration: "Duration",
  nextProject: "Next project",
  previousProject: "Previous project",
  nextFilm: "Next film",
  previousFilm: "Previous film",
  notFoundTitle: "This page could not be found",
  notFoundAction: "Back to home",
};
export const listDefaults = {
  focusAreas: ["Creative Learning", "Knowledge Development", "Academic Research", "Skill Building"],
  categories: ["Design", "Social Media", "Campaigns", "Films"],
  services: [
    "Art Direction",
    "Graphic Design",
    "Film Direction",
    "Social Media & Campaigns",
    "Creative Concept Development",
  ],
};
const byId = (name) => studioMedia.find((m) => m.publicId === "editorial/" + name);
export const mediaDefaults = {
  tabIcon: {},
  educationQuoteImage: byId("library-books"),
  educationHero: byId("education-arch"),
  lectureHall: byId("lecture-hall"),
  libraryBooks: byId("library-books"),
  studyNotes: byId("study-notes"),
  studyDesk: byId("study-desk"),
  achievementHero: byId("award-arch"),
  awardOneImage: byId("film-slate"),
  awardTwoImage: byId("laurel-award"),
  awardThreeImage: byId("cinema-lens"),

  heroImage: byId("camera"),
  aboutImage: byId("studio"),
  processOne: byId("storyboard"),
  processTwo: byId("collage"),
  processThree: byId("satin"),
  footerImage: byId("fabric"),
};

export function withEditorial(content) {
  const categories = [
    ...new Set([
      ...listDefaults.categories,
      ...(content.projects || []).map((p) => p.category).filter(Boolean),
    ]),
  ];
  const edit = { ...copyDefaults, ...listDefaults, categories, ...mediaDefaults, ...content.editorial };
  return { ...content, editorial: { ...edit, ...chapterCollections(edit) } };
}

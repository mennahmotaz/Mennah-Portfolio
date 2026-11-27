import studioMedia from "./studioMedia.json" with { type: "json" };
export { studioMedia };

export const copyDefaults = {
  mark: "M",
  navHome: "Home",
  navAbout: "About",
  navProjects: "Portfolio",
  navFilms: "Films",
  navContact: "Contact",
  heroAction: "Explore My Work",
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
};
export const listDefaults = {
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
  return {
    ...content,
    editorial: {
      ...copyDefaults,
      ...listDefaults,
      categories,
      ...mediaDefaults,
      ...content.editorial,
    },
  };
}

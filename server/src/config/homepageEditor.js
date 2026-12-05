import { copyDefaults, listDefaults, mediaDefaults } from "./editorial.js";

import { educationCopy, achievementCopy } from "./chapters.js";

const chapterFields = copy => Object.fromEntries(Object.keys(copy).map(key => [key, null]));
const groups = [
  ["Education", chapterFields(educationCopy)],
  ["Achievements", chapterFields(achievementCopy)],
  [
    "Navigation",
    {
      mark: "Logo mark",
      navHome: "Home link",
      navEducation: "Education link (blank uses section title)",
      navAchievements: "Achievements link (blank uses section title)",
      navAbout: "About link",
      navProjects: "Portfolio link",
      navFilms: "Films link",
      navContact: "Contact link",
    },
  ],
  [
    "Hero & about",
    {
      heroAction: "Hero button",
      cvAction: "CV button label",
      typingEffect: "Typing animation (on / off)",
      typingSpeed: "Typing speed (slow / normal / fast)",
      aboutLabel: "About label",
      servicesLabel: "Services heading",
    },
  ],
  [
    "Project & film pages",
    {
      backToProjects: "Back link (projects)",
      backToFilms: "Back link (films)",
      overviewHeading: "Project overview heading",
      filmOverviewHeading: "Film overview heading",
      galleryHeading: "Gallery heading",
      metaYear: "Detail label: year",
      metaCategory: "Detail label: category",
      metaClient: "Detail label: client",
      metaRole: "Detail label: role",
      metaTools: "Detail label: tools",
      metaDuration: "Detail label: duration",
      nextProject: "Next project label",
      previousProject: "Previous project label",
      nextFilm: "Next film label",
      previousFilm: "Previous film label",
      notFoundTitle: "Page not found message",
      notFoundAction: "Page not found button",
    },
  ],
  [
    "Portfolio",
    {
      projectsLabel: "Section label",
      projectsHeading: "Heading",
      projectsIntro: "Introduction",
      projectsAction: "Collection button",
      allLabel: "All filter",
      emptyLabel: "Empty category message",
      projectAction: "External project link",
    },
  ],
  [
    "Films",
    {
      filmsLabel: "Section label",
      filmsHeading: "Heading",
      filmsIntro: "Introduction",
      filmsAction: "Collection button",
      playLabel: "Play label",
    },
  ],
  [
    "Process & skills",
    {
      processLabel: "Process label",
      processHeading: "Heading",
      processAction: "Process button",
      skillsLabel: "Skills label",
      skillsHeading: "Skills heading",
    },
  ],
  [
    "Footer & dialogs",
    {
      contactAction: "Contact button",
      copyright: "Copyright",
      closeLabel: "Close label",
      menuLabel: "Mobile menu label",
      backToTop: "Back-to-top label",
      formTitle: "Contact form title",
      formIntro: "Contact form intro",
      formName: "Form: name field",
      formEmail: "Form: email field",
      formMessage: "Form: message field",
      formSend: "Form: send button",
    },
  ],
];
const media = {
  tabIcon: "Browser tab logo",
  heroImage: "Hero photograph",
  aboutImage: "About portrait",
  processOne: "Process image 1",
  processTwo: "Process image 2",
  processThree: "Process image 3",
  footerImage: "Footer texture",
};

const selects = {
  typingEffect: ["on", "off"],
  typingSpeed: ["slow", "normal", "fast"],
};

const niceName = key => key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());
export function homepageEditor(labels = {}) {
  const field = (key, title, type) => ({ key, label: labels[key] || title || niceName(key), type, ...(selects[key] && { type: "select", options: selects[key] }) });
  const sections = groups.map(([title, fields]) => {
    const key = "group_" + Object.keys(fields)[0];
    return {key, title: labels[key] || title, fields: Object.entries(fields)
      .filter(([name]) => Object.hasOwn(copyDefaults, name))
      .map(([name, label]) => field(name, label, "text"))};
  });
  const education = sections.find(group => group.key === "group_educationTitle");
  const achievements = sections.find(group => group.key === "group_achievementsTitle");
  const chapterImages = ["educationHero", "lectureHall", "libraryBooks", "studyNotes", "studyDesk", "educationQuoteImage", "achievementHero"];
  education.fields.push(field("focusItems", "Focus areas & icons", "focusItems"),
    ...chapterImages.slice(0, -1).map(key => field(key, null, "image")));
  achievements.fields = achievements.fields.filter(f => !/^award(One|Two|Three)/.test(f.key));
  achievements.fields.push(field("achievementHero", "Hero image", "image"), field("awards", "Awards", "awards"));
  const legacyAward = key => /^award(One|Two|Three)/.test(key);
  const covered = new Set(sections.flatMap(group => group.fields.map(f => f.key)));
  const extra = Object.keys(copyDefaults).filter(key => !covered.has(key) && !legacyAward(key));
  if (extra.length) sections.push({key:"group_extra", title:labels.group_extra || "Other copy", fields:extra.map(key => field(key, null, "text"))});
  sections.push(
    {key:"group_lists", title:labels.group_lists || "Categories & services", fields:Object.keys(listDefaults).filter(key => key !== "focusAreas").map(key =>
      field(key, {categories:"Portfolio categories", services:"What I do"}[key], "list"))},
    {key:"group_media", title:labels.group_media || "Homepage imagery", fields:Object.keys(mediaDefaults).filter(key => !chapterImages.includes(key) && !legacyAward(key)).map(key => field(key, media[key], "image"))}
  );
  return sections;
}

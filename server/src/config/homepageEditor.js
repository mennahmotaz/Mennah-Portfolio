import { copyDefaults, listDefaults, mediaDefaults } from "./editorial.js";

const groups = [
  [
    "Navigation",
    {
      mark: "Logo mark",
      navHome: "Home link",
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
      aboutLabel: "About label",
      servicesLabel: "Services heading",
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
  heroImage: "Hero photograph",
  aboutImage: "About portrait",
  processOne: "Process image 1",
  processTwo: "Process image 2",
  processThree: "Process image 3",
  footerImage: "Footer texture",
};

const niceName = key => key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());
export function homepageEditor(labels = {}) {
  const field = (key, title, type) => ({ key, label: labels[key] || title || niceName(key), type });
  const sections = groups.map(([title, fields]) => {
    const key = "group_" + Object.keys(fields)[0];
    return {key, title: labels[key] || title, fields: Object.entries(fields)
      .filter(([name]) => Object.hasOwn(copyDefaults, name))
      .map(([name, label]) => field(name, label, "text"))};
  });
  const covered = new Set(sections.flatMap(group => group.fields.map(f => f.key)));
  const extra = Object.keys(copyDefaults).filter(key => !covered.has(key));
  if (extra.length) sections.push({key:"group_extra", title:labels.group_extra || "Other copy", fields:extra.map(key => field(key, null, "text"))});
  sections.push(
    {key:"group_lists", title:labels.group_lists || "Categories & services", fields:Object.keys(listDefaults).map(key =>
      field(key, {categories:"Portfolio categories", services:"What I do"}[key], "list"))},
    {key:"group_media", title:labels.group_media || "Homepage imagery", fields:Object.keys(mediaDefaults).map(key => field(key, media[key], "image"))}
  );
  return sections;
}

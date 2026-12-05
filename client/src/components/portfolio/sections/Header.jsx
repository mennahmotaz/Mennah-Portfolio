import { useState } from "react";
import { Socials } from "../EditorialParts";
import { socialCount } from "../platforms";

export default function Header({ edit, visible, contact, id, preview, order, home = "" }) {
  const [open, setOpen] = useState(false);
  const links = [
    ["hero", edit.navHome],
    ["about", edit.navAbout],
    ["projects", edit.navProjects],
    ["films", edit.navFilms],
    ["education", edit.navEducation || edit.educationTitle || "Education"],
    ["achievements", edit.navAchievements || edit.achievementsTitle || "Achievements"],
    ["contact", edit.navContact],
  ];
  return (
    <div className="ep-header-slot">
    <header className={"ep-header" + (open ? " ep-menu-open" : "")} style={{ "--n": Math.max(1, socialCount(contact, true)) }}>
      <a data-edit="editorial:mark" className="ep-mark" href={home + "#" + id("top")} onClick={() => setOpen(false)}>
        {edit.mark}
      </a>
      <nav id={id("nav")} aria-label="Main">
        {links
          .filter(([key]) => visible(key))
          .sort(([a],[b]) => order ? order.indexOf(a)-order.indexOf(b) : 0)
          .map(([key, label]) => (
            <a data-edit={"editorial:"+({hero:"navHome",about:"navAbout",projects:"navProjects",films:"navFilms",education:"navEducation",achievements:"navAchievements",contact:"navContact"})[key]} key={key} href={home + "#" + id(key)} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
      </nav>
      <Socials contact={contact} showAll />
      <button
        type="button"
        className="ep-burger"
        aria-expanded={open}
        aria-controls={id("nav")}
        aria-label={edit.menuLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <i /><i /><i />
      </button>
      {preview ? null : <span className="ep-progress" aria-hidden="true" />}
    </header>
    </div>
  );
}

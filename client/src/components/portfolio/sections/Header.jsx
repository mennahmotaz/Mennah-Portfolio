import { useState } from "react";
import { Socials } from "../EditorialParts";

export default function Header({ edit, visible, contact, id, preview, home = "" }) {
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
    <header className={"ep-header" + (open ? " ep-menu-open" : "")}>
      <a className="ep-mark" href={home + "#" + id("top")} onClick={() => setOpen(false)}>
        {edit.mark}
      </a>
      <nav id={id("nav")} aria-label="Main">
        {links
          .filter(([key]) => visible(key))
          .map(([key, label]) => (
            <a key={key} href={home + "#" + id(key)} onClick={() => setOpen(false)}>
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
  );
}

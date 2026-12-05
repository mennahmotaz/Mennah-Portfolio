import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Fragment } from "react";
import { bands, sectionOrder } from "./studioLayout";
import Education from "./chapters/Education";
import Achievements from "./chapters/Achievements";
import Intro from "./sections/Intro";
import Header from "./sections/Header";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Portfolio from "./sections/Portfolio";
import Films from "./sections/Films";
import Process from "./sections/Process";
import Footer from "./sections/Footer";
import Icon from "../Icon";
import useStudioMotion from "./useStudioMotion";
import "./editorial.css";
import "./chapters/chapters.css";

function reducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function introAlreadySeen() {
  try { return sessionStorage.getItem("ep-intro") === "1"; } catch { return false; }
}

export default function Homepage({ content, preview = false }) {
  const { editorial: edit, appearance, sections, profile, contact, about } = content;
  const id = (key) => (preview ? "preview-" + key : key);
  const visible = (key) => sections?.[key] !== false;
  const pageRef = useRef(null);
  const [intro, setIntro] = useState(() => !preview && !reducedMotion() && !introAlreadySeen());
  useStudioMotion(pageRef, preview);

  // Overscroll / rubber-band areas take the header and footer colour, not the page default.
  useLayoutEffect(() => {
    if (preview) return;
    const root = document.documentElement;
    root.style.backgroundColor = appearance.ink;
    return () => { root.style.backgroundColor = ""; };
  }, [preview, appearance.ink]);
  const showHeader = visible("header");

  useLayoutEffect(() => {
    const page = pageRef.current;
    const header = page.querySelector(".ep-header");
    if (!header) {
      page.style.setProperty("--nav-height", "0px");
      return;
    }
    // Only the resting (unscrolled) height matters for the hero's top spacing.
    const measure = () => {
      if (page.classList.contains("ep-scrolled") && page.style.getPropertyValue("--nav-height")) return;
      page.style.setProperty("--nav-height", header.offsetHeight + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header, { box: "border-box" });
    return () => observer.disconnect();
  }, [showHeader]);

  useEffect(() => {
    if (preview) return;
    const legacy = window.location.pathname.replace(/^\/|\/$/g, "");
    const isChapter = key => key === "education" || key === "achievements";
    if (isChapter(legacy)) {
      window.history.replaceState(null, "", "/" + window.location.search + "#" + legacy);
    }
    const target = window.location.hash.slice(1);
    if (isChapter(target)) document.getElementById(target)?.scrollIntoView();
  }, [preview]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const page = pageRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("ep-arrived");
            observer.unobserve(entry.target);
          }
        }
      },
      { root: preview ? page.closest(".menna-iphone-scroll") : null, threshold: 0 },
    );
    const selector = [
      ".ep-lead", ".ep-film-grid", ".ep-skills", ".ep-footer-main", ".ep-footer-bottom",
      ".chapter-hero", ".lecture-photo", ".edu-focus", ".learner", ".edu-gallery",
      ".edu-quote", ".award-list li", ".chapter-contact", ".about-arch", ".about-services",
      ".work-plate", ".process-frames", ".ep-hero-copy"
    ].join(",");
    function watch(node) {
      if (node.nodeType !== 1) return;
      if (node.matches(selector)) observer.observe(node);
      node.querySelectorAll(selector).forEach(child => observer.observe(child));
    }
    watch(page);
    const changes = new MutationObserver(records => {
      for (const record of records) record.addedNodes.forEach(watch);
    });
    changes.observe(page, { childList: true, subtree: true });
    return () => { changes.disconnect(); observer.disconnect(); };
  }, [preview]);

  function navigatePreview(event) {
    const link = event.target.closest("a[href^='#preview-']");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const page = pageRef.current;
    const target = document.getElementById(link.hash.slice(1));
    const screen = page.closest(".menna-iphone-scroll");
    if (!target || !screen) return;
    event.preventDefault();
    const offset = page.querySelector(".ep-header")?.offsetHeight || 0;
    screen.scrollTo({ top: screen.scrollTop + target.getBoundingClientRect().top - screen.getBoundingClientRect().top - offset });
  }

  const order = sectionOrder(content.sectionOrder);
  const render = {
    hero: <div className="ep-mast"><Hero {...{profile,edit,id,preview}} ready={!intro} showWork={visible("projects")}/></div>,
    about: <About id={id("about")} {...{about,edit}}/>,
    projects: <Portfolio id={id("projects")} items={content.projects} edit={edit} preview={preview}/>,
    films: <Films id={id("films")} items={content.films} edit={edit} preview={preview}/>,
    education: <Education {...{edit,visible,id}}/>,
    achievements: <Achievements {...{edit,visible,id}}/>,
    contact: <Footer id={id("contact")} {...{contact,edit}}/>,
  };
  const style = Object.fromEntries(Object.entries(appearance).map(([key, value]) => ["--" + key, value]));
  return (
    <div className="ep-shell" id={id("top")} style={style}>
      <div
        className={"ep-page" + (intro ? " ep-hold" : "") + (preview ? " ep-is-preview" : "")}
        ref={pageRef}
        onClick={preview ? navigatePreview : undefined}
      >
        {intro && <Intro mark={edit.mark} onDone={() => setIntro(false)} />}
        {showHeader && <Header {...{ edit, visible, contact, id, preview, order }} />}
        {bands(order.filter(visible)).map(group => <Fragment key={group.join("-")}>
          {render[group[0]] ?? <Process id={id(group[0])} content={content} edit={edit} visible={key=>group.includes(key)}/>}
        </Fragment>)}
        {!preview && (
          <>
            <button
              type="button"
              className="ep-top"
              aria-label={edit.backToTop}
              title={edit.backToTop}
              onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" })}
            >
              <Icon name="arrow-up" />
            </button>
            <div className="ep-cursor" aria-hidden="true"><b /></div>
          </>
        )}
      </div>
    </div>
  );
}

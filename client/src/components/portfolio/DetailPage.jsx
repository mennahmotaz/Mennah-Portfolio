import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Header from "./sections/Header";
import Footer from "./sections/Footer";
import { Action } from "./EditorialParts";
import Icon from "../Icon";
import useStudioMotion from "./useStudioMotion";
import { sectionOrder } from "./studioLayout";
import { external } from "./external";
import { goHome, itemPath } from "../../router";
import { imageUrl, videoUrl } from "../../services/mediaUrl";
import "./editorial.css";
import "./detail.css";

const plainClick = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);

// Unique, displayable photos (the cover may also be repeated inside the gallery).
function photos(list = []) {
  const seen = new Set();
  return list.filter((asset) => {
    if (!asset?.secureUrl || asset.resourceType === "video") return false;
    const key = asset.publicId || asset.secureUrl;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function Lightbox({ images, index, title, closeLabel, onClose, onMove }) {
  const ref = useRef(null);
  const startX = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    function key(e) {
      if (e.key === "ArrowLeft") onMove(-1);
      if (e.key === "ArrowRight") onMove(1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onMove]);
  const image = images[index];
  return (
    <dialog
      ref={ref}
      className="dp-lightbox"
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        if (startX.current === null || images.length < 2) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) onMove(dx < 0 ? 1 : -1);
      }}
    >
      <button type="button" className="dp-lb-close" onClick={onClose} aria-label={closeLabel}>
        <Icon name="x" />
      </button>
      <img key={image.publicId || image.secureUrl} src={imageUrl(image.secureUrl, 2400)} alt={image.alt || title} draggable={false} />
      {images.length > 1 && (
        <>
          <button type="button" className="dp-lb-nav dp-lb-prev" onClick={() => onMove(-1)} aria-label="Previous image"><Icon name="chevron-left" /></button>
          <button type="button" className="dp-lb-nav dp-lb-next" onClick={() => onMove(1)} aria-label="Next image"><Icon name="chevron-right" /></button>
          <span className="dp-lb-count">{index + 1} / {images.length}</span>
        </>
      )}
    </dialog>
  );
}

function Meta({ rows }) {
  const filled = rows.filter(([, value]) => value && String(value).trim());
  if (!filled.length) return null;
  return (
    <dl className="dp-meta">
      {filled.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function thumb(kind, item) {
  const asset = kind === "projects"
    ? photos([item.cover, ...(item.gallery || [])])[0]
    : item.poster?.secureUrl ? item.poster : photos(item.gallery)[0];
  return asset?.secureUrl ? imageUrl(asset.secureUrl, 700) : "";
}

function Pager({ kind, items, index, edit }) {
  if (items.length < 2) return null;
  const previous = (index - 1 + items.length) % items.length;
  const next = (index + 1) % items.length;
  const labels = kind === "projects"
    ? [edit.previousProject, edit.nextProject]
    : [edit.previousFilm, edit.nextFilm];
  const link = (target, label, className) => {
    const item = items[target];
    const picture = thumb(kind, item);
    return (
      <a className={"dp-pager-link " + className} href={itemPath(kind, item, target)}>
        {picture && <img src={picture} alt="" loading="lazy" />}
        <span>
          <small>{label}</small>
          <strong>{item.title}</strong>
        </span>
        <i aria-hidden="true"><Icon name={className === "dp-next" ? "arrow-right" : "arrow-left"} /></i>
      </a>
    );
  };
  return (
    <nav className={"dp-pager" + (items.length === 2 ? " dp-pager-one" : "")} aria-label={kind}>
      {items.length > 2 && link(previous, labels[0], "dp-prev")}
      {link(next, labels[1], "dp-next")}
    </nav>
  );
}

function NotFound({ edit }) {
  return (
    <section className="dp-hero dp-missing">
      <div className="dp-hero-inner">
        <h1>{edit.notFoundTitle}</h1>
        <p className="dp-actions">
          <Action href="/" onClick={(e) => { if (plainClick(e)) { e.preventDefault(); goHome(); } }}>{edit.notFoundAction}</Action>
        </p>
      </div>
    </section>
  );
}

function Project({ item, edit, items, index, open }) {
  const all = photos([item.cover, ...(item.gallery || [])]);
  const [cover, ...rest] = all;
  const link = external(item.projectUrl);
  return (
    <>
      {cover && (
        <figure className="dp-cover dp-reveal">
          <button type="button" onClick={() => open(all, 0)} aria-label={item.title}>
            <img src={imageUrl(cover.secureUrl, 2400)} alt={cover.alt || item.title} width={cover.width || undefined} height={cover.height || undefined} fetchPriority="high" />
          </button>
        </figure>
      )}
      <section className="dp-about">
        <Meta rows={[
          [edit.metaYear, item.year], [edit.metaCategory, item.category], [edit.metaClient, item.client],
          [edit.metaRole, item.role], [edit.metaTools, item.tools],
        ]} />
        {(item.description || link) && (
          <div className="dp-text dp-reveal">
            <h2>{edit.overviewHeading}</h2>
            {item.description && <p>{item.description}</p>}
            {link && <p className="dp-actions"><Action href={link} target="_blank" rel="noreferrer" icon="arrow-up-right">{edit.projectAction}</Action></p>}
          </div>
        )}
      </section>
      {rest.length > 0 && (
        <section className="dp-gallery">
          <h2 className="dp-reveal">{edit.galleryHeading}</h2>
          <div className="dp-shots">
            {rest.map((image, i) => (
              <button type="button" className="dp-shot dp-reveal" key={image.publicId || image.secureUrl} onClick={() => open(all, i + 1)} aria-label={`${item.title} ${i + 2}`}>
                <img src={imageUrl(image.secureUrl, 1400)} alt={image.alt || item.title} width={image.width || undefined} height={image.height || undefined} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </section>
      )}
      <Pager kind="projects" {...{ items, index, edit }} />
    </>
  );
}

function Film({ item, edit, items, index, open }) {
  const stills = photos(item.gallery);
  const link = external(item.watchUrl);
  return (
    <>
      <div className="dp-player dp-reveal">
        {item.video?.secureUrl ? (
          <video
            key={item.video.secureUrl}
            src={videoUrl(item.video.secureUrl)}
            poster={imageUrl(item.poster?.secureUrl, 2000) || undefined}
            controls
            playsInline
            preload="metadata"
          />
        ) : item.poster?.secureUrl ? (
          <img src={imageUrl(item.poster.secureUrl, 2400)} alt={item.poster.alt || item.title} />
        ) : null}
      </div>
      <section className="dp-about">
        <Meta rows={[
          [edit.metaYear, item.year], [edit.metaRole, item.role],
          [edit.metaDuration, item.duration], [edit.metaTools, item.tools],
        ]} />
        {(item.description || link) && (
          <div className="dp-text dp-reveal">
            <h2>{edit.filmOverviewHeading}</h2>
            {item.description && <p>{item.description}</p>}
            {link && <p className="dp-actions"><Action href={link} target="_blank" rel="noreferrer" icon="arrow-up-right">{edit.playLabel}</Action></p>}
          </div>
        )}
      </section>
      {stills.length > 0 && (
        <section className="dp-gallery">
          <h2 className="dp-reveal">{edit.galleryHeading}</h2>
          <div className="dp-shots">
            {stills.map((image, i) => (
              <button type="button" className="dp-shot dp-reveal" key={image.publicId || image.secureUrl} onClick={() => open(stills, i)} aria-label={`${item.title} ${i + 1}`}>
                <img src={imageUrl(image.secureUrl, 1400)} alt={image.alt || item.title} width={image.width || undefined} height={image.height || undefined} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </section>
      )}
      <Pager kind="films" {...{ items, index, edit }} />
    </>
  );
}

export default function DetailPage({ content, kind, id }) {
  const { editorial: edit, appearance, sections, profile, contact } = content;
  const visible = (key) => sections?.[key] !== false;
  const showHeader = visible("header");
  const items = (kind === "projects" ? content.projects : content.films) || [];
  const index = items.findIndex((item, i) => String(item._id ?? i) === id);
  const item = items[index];
  const pageRef = useRef(null);
  const [light, setLight] = useState(null); // { images, index }
  useStudioMotion(pageRef, false);

  // Visitors who come back to the home page should not see the opening animation again.
  useEffect(() => {
    try { sessionStorage.setItem("ep-intro", "1"); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    const base = `${profile.name} | Portfolio`;
    document.title = item ? `${item.title} | ${profile.name}` : base;
    return () => { document.title = base; };
  }, [item, profile.name]);

  // Same measuring as the home page: the hero leaves room for the floating header.
  useLayoutEffect(() => {
    const page = pageRef.current;
    const header = page.querySelector(".ep-header");
    if (!header) { page.style.setProperty("--nav-height", "0px"); return; }
    const measure = () => {
      if (page.classList.contains("ep-scrolled") && page.style.getPropertyValue("--nav-height")) return;
      page.style.setProperty("--nav-height", header.offsetHeight + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header, { box: "border-box" });
    return () => observer.disconnect();
  }, [showHeader]);

  // Gentle reveal for the sections as they scroll into view.
  useEffect(() => {
    const page = pageRef.current;
    if (!("IntersectionObserver" in window)) return;
    page.classList.add("dp-observing");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("dp-in");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    page.querySelectorAll(".dp-reveal").forEach((node) => observer.observe(node));
    return () => { observer.disconnect(); page.classList.remove("dp-observing"); };
  }, [item]);

  const order = sectionOrder(content.sectionOrder);
  const style = Object.fromEntries(Object.entries(appearance).map(([key, value]) => ["--" + key, value]));
  const backKey = kind === "projects" ? "projects" : "films";
  const open = (images, start) => setLight({ images, index: start });
  const move = (step) => setLight((current) => current && ({ ...current, index: (current.index + step + current.images.length) % current.images.length }));

  // "Contact" lives in this page's own footer, so scroll there instead of leaving.
  function onPageClick(event) {
    const link = event.target.closest?.("a[href='/#contact']");
    const footer = pageRef.current.querySelector("footer#contact");
    if (!link || !footer || !plainClick(event)) return;
    event.preventDefault();
    footer.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="ep-shell" id="top" style={style}>
      <div className="ep-page dp-page" ref={pageRef} onClick={onPageClick}>
        {showHeader && <Header {...{ edit, visible, contact, preview: false, order }} id={(key) => key} home="/" />}
        {item ? (
          <>
            <section className="dp-hero">
              <div className="dp-hero-inner">
                <a className="dp-back" href={"/#" + backKey} onClick={(e) => { if (plainClick(e)) { e.preventDefault(); goHome(backKey); } }}>
                  <Icon name="arrow-left" />
                  <span>{kind === "projects" ? edit.backToProjects : edit.backToFilms}</span>
                </a>
                <p className="dp-eyebrow">{[kind === "projects" ? item.category : item.role, item.year].filter(Boolean).join(" · ")}</p>
                <h1>{item.title}</h1>
                {item.summary && <p className="dp-summary">{item.summary}</p>}
              </div>
            </section>
            {kind === "projects"
              ? <Project {...{ item, edit, items, index, open }} />
              : <Film {...{ item, edit, items, index, open }} />}
          </>
        ) : (
          <NotFound edit={edit} />
        )}
        {visible("contact") && <Footer id="contact" contact={contact} edit={edit} spy={false} />}
        {light && (
          <Lightbox
            images={light.images}
            index={light.index}
            title={item?.title || ""}
            closeLabel={edit.closeLabel}
            onClose={() => setLight(null)}
            onMove={move}
          />
        )}
      </div>
    </div>
  );
}

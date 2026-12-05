import { useEffect, useRef, useState } from "react";
import { Action, Lead, PlayIcon, Photo } from "../EditorialParts";

import { videoUrl } from "../../../services/mediaUrl";
import { itemPath, navigate } from "../../../router";
import "./Films.css";

function FilmStill({item}) {
  const container = useRef(null);
  const [previewing, setPreviewing] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const button = container.current.closest("a");
    const view = button.ownerDocument.defaultView;
    const allowed = view.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let timer;
    function stop() { clearTimeout(timer); setReady(false); setPreviewing(false); }
    function start(event) {
      if (event.pointerType === "touch" || !item.video?.secureUrl || !allowed.matches || navigator.connection?.saveData) return;
      clearTimeout(timer);
      timer = setTimeout(() => setPreviewing(true), 320);
    }
    button.addEventListener("pointerenter", start);
    button.addEventListener("pointerleave", stop);
    button.addEventListener("click", stop);
    allowed.addEventListener("change", stop);
    return () => {
      clearTimeout(timer);
      button.removeEventListener("pointerenter", start);
      button.removeEventListener("pointerleave", stop);
      button.removeEventListener("click", stop);
      allowed.removeEventListener("change", stop);
    };
  }, [item.video?.secureUrl]);
  return <div className="ep-film-still" ref={container}>
    {item.poster?.secureUrl ? <Photo asset={item.poster}/> : item.video?.secureUrl &&
      <video className="ep-first-frame" aria-hidden="true" muted playsInline preload="metadata" src={videoUrl(item.video.secureUrl) + "#t=0.1"}/>}
    {previewing && <video className={ready ? "ep-rolling" : ""} aria-hidden="true" muted playsInline autoPlay loop
      src={videoUrl(item.video.secureUrl)} onPlaying={() => setReady(true)} onError={() => setReady(false)}/>}
  </div>;
}

export default function Films({ id, items, edit, preview = false }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section id={id} className="ep-band ep-films film-editorial" data-spy>
      <Lead targets={["editorial:filmsLabel","editorial:filmsHeading","editorial:filmsIntro"]}
        label={edit.filmsLabel}
        heading={edit.filmsHeading}
        intro={edit.filmsIntro}
      >
        {items.length > 0 && (
          <Action editTarget="editorial:filmsAction"
            onClick={() => {
              if (items.length > 2) setExpanded(true);
              else if (!preview) navigate(itemPath("films", items[0], 0));
            }}
          >
            {edit.filmsAction}
          </Action>
        )}
      </Lead>
      <div className="ep-film-grid">
        {(expanded ? items : items.slice(0, 2)).map((item, i) => (
          <a
            data-edit={"films::"+i+":title"} className="ep-film"
            key={item._id ?? i}
            href={itemPath("films", item, i)}
            aria-label={
              (item.video?.secureUrl ? edit.playLabel + " " : "") + item.title
            }
            onClick={preview ? (e) => e.preventDefault() : undefined}
          >
            <div className="contents" data-edit={"films::"+i+":poster"}><FilmStill item={item} /></div>
            <span>
              <strong>{item.title}</strong>
              <small>
                {[item.role, item.year].filter(Boolean).join(" • ")}
              </small>
            </span>
            <i aria-hidden="true">{item.video?.secureUrl ? <PlayIcon /> : "↗"}</i>
          </a>
        ))}
        {!items.length && <p className="ep-empty">{edit.emptyLabel}</p>}
      </div>
    </section>
  );
}

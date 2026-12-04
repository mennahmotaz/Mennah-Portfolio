import { useEffect, useRef, useState } from "react";
import { Action, Detail, Lead, PlayIcon, Photo } from "../EditorialParts";

import { imageUrl, posterUrl, videoUrl } from "../../../services/mediaUrl";
import "./Films.css";

function posterAsset(film) {
  if (film.poster?.secureUrl) return film.poster;
  const frame = posterUrl(film.video?.secureUrl);
  return frame ? { secureUrl: frame, alt: film.title } : null;
}

function FilmStill({item}) {
  const container = useRef(null);
  const [previewing, setPreviewing] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const button = container.current.closest("button");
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
    <Photo asset={posterAsset(item)}/>
    {previewing && <video className={ready ? "ep-rolling" : ""} aria-hidden="true" muted playsInline autoPlay loop
      src={videoUrl(item.video.secureUrl)} onPlaying={() => setReady(true)} onError={() => setReady(false)}/>}
  </div>;
}

export default function Films({ id, items, edit }) {
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(null);
  const film = items.find((item, i) => (item._id ?? i) === playing);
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
              else setPlaying(items[0]._id ?? 0);
            }}
          >
            {edit.filmsAction}
          </Action>
        )}
      </Lead>
      <div className="ep-film-grid">
        {(expanded ? items : items.slice(0, 2)).map((item, i) => (
          <button
            data-edit={"films::"+i+":title"} className="ep-film"
            key={item._id ?? i}
            aria-label={
              (item.video?.secureUrl ? edit.playLabel + " " : "") + item.title
            }
            onClick={() => setPlaying(item._id ?? i)}
          >
            <div className="contents" data-edit={"films::"+i+":poster"}><FilmStill item={item} /></div>
            <span>
              <strong>{item.title}</strong>
              <small>
                {[item.role, item.year].filter(Boolean).join(" • ")}
              </small>
            </span>
            <i aria-hidden="true">{item.video?.secureUrl ? <PlayIcon /> : "↗"}</i>
          </button>
        ))}
        {!items.length && <p className="ep-empty">{edit.emptyLabel}</p>}
      </div>
      {film && (
        <Detail
          title={film.title}
          closeLabel={edit.closeLabel}
          onClose={() => setPlaying(null)}
        >
          {film.video?.secureUrl ? (
            <video
              src={videoUrl(film.video.secureUrl)}
              poster={imageUrl(posterAsset(film)?.secureUrl)}
              autoPlay
              controls
              playsInline
            />
          ) : (
            <Photo asset={posterAsset(film)} />
          )}
          <p className="ep-meta">{[film.role, film.year].filter(Boolean).join(" • ")}</p>
          <p>{film.description}</p>
        </Detail>
      )}
    </section>
  );
}

import { useEffect, useRef } from "react";
import Header from "../sections/Header";
import Education from "./Education";
import Achievements from "./Achievements";
import "./chapters.css";

export default function ChapterPage({ content, page, preview, onHome }) {
  const root = useRef(null);
  const edit = content.editorial;
  const visible = key => content.sections?.[key] !== false;
  const id = key => (preview ? "preview-" : "") + key;
  useEffect(() => {
    if (preview) root.current.closest(".menna-iphone-scroll")?.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  }, [preview, page]);
  function handleLink(event) {
    if (!preview) return;
    const link = event.target.closest("a");
    const href = link?.getAttribute("href");
    if (href?.startsWith("/#")) {
      event.preventDefault();
      onHome();
      requestAnimationFrame(() => document.getElementById(href.slice(2))?.scrollIntoView({ block: "start" }));
    }
  }
  const style = Object.fromEntries(Object.entries(content.appearance || {}).map(([key, value]) => ["--" + key, value]));
  return <div ref={root} className="ep-shell chapter-shell" style={style} onClick={handleLink}>
    <main className={"ep-page chapter-page " + page}>
      {visible("header") && <Header {...{ edit, visible, id, preview }} home="/" contact={content.contact} />}
      {page === "education" ? <Education {...{ edit, visible, id }} /> : <Achievements {...{ edit, visible, id }} contact={content.contact} />}
    </main>
  </div>;
}

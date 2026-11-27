import { useEffect } from "react";

export default function Intro({ mark, onDone }) {
  useEffect(() => {
    try { sessionStorage.setItem("ep-intro", "1"); } catch { /* storage unavailable */ }
    const t = setTimeout(onDone, 1750);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="ep-intro-screen" aria-hidden="true">
      <span className="ep-intro-mark">{mark || "M"}</span>
      <span className="ep-intro-line" />
    </div>
  );
}

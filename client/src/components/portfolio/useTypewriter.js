import { useEffect, useState } from "react";

/*
 * Typewriter timeline for the hero copy.
 *
 * `texts` are typed one after the other (name, each role, introduction). The typing
 * rhythm is human: every key press has its own random delay, commas and full stops
 * make a short pause, and a longer pause separates the lines.
 *
 *   active  - false: everything is shown at once (preview, reduced motion, "off")
 *   ready   - false: waits (the opening logo animation is still playing)
 */

// ms per character for [name, roles, introduction]
export const SPEEDS = {
  slow: [115, 50, 30],
  normal: [78, 33, 18],
  fast: [50, 20, 11],
};

const segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
// Typing by grapheme keeps emoji, accents and joined Arabic letters whole.
export const graphemes = (text = "") =>
  segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);

function timeline(parts, speed) {
  const per = SPEEDS[speed] || SPEEDS.normal;
  const marks = [];
  let t = 450;
  parts.forEach((chars, seg) => {
    const base = seg === 0 ? per[0] : seg === parts.length - 1 && parts.length > 1 ? per[2] : per[1];
    chars.forEach((char, i) => {
      t += base * (0.55 + Math.random() * 0.9);
      if (/[,;:،]/.test(char)) t += base * 4;
      else if (/[.!?…؟]/.test(char)) t += base * 7;
      marks.push({ t, seg, count: i + 1 });
    });
    t += seg === parts.length - 1 ? 0 : 240;
  });
  return { marks, end: t };
}

export default function useTypewriter(texts, { active, ready, speed }) {
  const key = texts.join("\u0001");
  const runId = key + "\u0002" + speed;
  const lengths = texts.map((text) => graphemes(text).length);
  // Progress of the current run only; anything left over from another run is ignored.
  const [state, setState] = useState({ runId: "", counts: [], done: false });

  useEffect(() => {
    if (!active || !ready) return undefined;

    const segments = texts.map(graphemes);
    const { marks, end } = timeline(segments, speed);
    const start = performance.now();
    let frame = 0;
    let index = 0;
    let finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      setState({ runId, counts: segments.map((part) => part.length), done: true });
    }
    function tick(now) {
      const elapsed = now - start;
      const before = index;
      while (index < marks.length && marks[index].t <= elapsed) index++;
      if (index !== before) {
        const counts = segments.map(() => 0);
        for (let i = 0; i < index; i++) counts[marks[i].seg] = marks[i].count;
        setState({ runId, counts, done: false });
      }
      if (elapsed >= end) return finish();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    // A visitor who starts scrolling or pressing keys should never have to wait.
    const events = ["wheel", "touchmove", "keydown", "pointerdown"];
    events.forEach((name) => window.addEventListener(name, finish, { passive: true, once: true }));
    return () => {
      finished = true;
      cancelAnimationFrame(frame);
      events.forEach((name) => window.removeEventListener(name, finish));
    };
    // `texts` is covered by `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ready, runId]);

  let counts, done;
  if (!active) {
    counts = lengths;
    done = true;
  } else if (!ready || state.runId !== runId) {
    counts = lengths.map(() => 0);
    done = false;
  } else {
    counts = state.counts;
    done = state.done;
  }
  const current = counts.findIndex((count, i) => count < lengths[i]);
  return { counts, done, current: done ? -1 : Math.max(0, current) };
}

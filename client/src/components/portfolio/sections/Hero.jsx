import { useEffect, useState } from "react";
import { Action, PalmFrond, Photo } from "../EditorialParts";
import useTypewriter, { graphemes } from "../useTypewriter";
import { cvLink } from "../cvLink";

// Deterministic "dust in the projector beam" particles.
const dust = Array.from({ length: 16 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    left: 36 + r(1) * 40, top: 10 + r(2) * 75, size: 2 + r(3) * 3.5,
    dur: 9 + r(4) * 9, delay: -r(5) * 12, drift: 14 + r(6) * 40,
  };
});

// The hero types itself once per page load: coming back from a project page must not replay it.
let typedOnce = false;

const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// One piece of copy that is typed out. The characters that are still to come stay in the
// layout (hidden), so the text never re-wraps or jumps while it is being typed.
function Typed({ text, count, caret, resting = false }) {
  const chars = graphemes(text);
  return (
    <span aria-hidden="true" className="ty">
      {chars.slice(0, count).join("")}
      {caret && <i className={"ty-caret" + (resting ? " ty-caret-rest" : "")} />}
      <span className="ty-rest">{chars.slice(count).join("")}</span>
    </span>
  );
}

export default function Hero({ profile, edit, id, showWork, ready = true, preview = false }) {
  const roles = (profile.role || "").split(/\s*(?:•|·|\||\/|,)\s*/).filter(Boolean);
  const name = (profile.name || "").trim();
  const intro = profile.introduction || "";
  const [active] = useState(() => !preview && edit.typingEffect !== "off" && !calm() && !typedOnce);
  const typing = useTypewriter([name, ...roles, intro], { active, ready, speed: edit.typingSpeed });
  useEffect(() => {
    if (active && typing.done && ready) typedOnce = true;
  }, [active, typing.done, ready]);
  const rolePart = (i) => 1 + i;
  const lastPart = roles.length + 1;
  const cv = cvLink(profile);
  const caretAt = (part) => active && !typing.done && typing.current === part;
  // After the last letter the cursor keeps blinking for a moment, then goes.
  const restingCaret = active && typing.done && ready;

  return (
    <section className={"ep-hero" + (edit.heroImage?.secureUrl ? " ep-hero-framed" : "")} id={id("hero")} data-spy>
      {edit.heroImage?.secureUrl && (
        <div className="ep-hero-window">
          <Photo editTarget="editorial:heroImage" className="ep-hero-image" asset={edit.heroImage} eager />
          <span className="ep-focus-marks" aria-hidden="true"><i /><i /><i /><i /></span>
        </div>
      )}
      <PalmFrond className="ep-shadow-frond" leaflets={34} />
      <div className="ep-dust" aria-hidden="true">
        {dust.map((d, i) => (
          <span key={i} style={{ left: d.left + "%", top: d.top + "%", width: d.size, height: d.size, "--dur": d.dur + "s", "--delay": d.delay + "s", "--drift": d.drift + "px" }} />
        ))}
      </div>
      <div className={"ep-hero-copy" + (active ? " ep-typing" : "") + (typing.done ? " ty-done" : "") + (active && !typing.done && ready ? " ty-running" : "")}>
        <h1 aria-label={profile.name}>
          {active ? (
            <Typed text={name} count={typing.counts[0]} caret={caretAt(0)} />
          ) : (
            name.split(/\s+/).map((word, i) => (
              <span className="ep-word-mask" key={i}>
                <span style={{ "--word-order": Math.min(i, 5) }}>{word}</span>
              </span>
            ))
          )}
        </h1>
        <p data-edit="profile:role" className="ep-roles">
          {roles.map((r, i) => active ? (
            <span key={i} className={typing.counts[rolePart(i)] === 0 && !typing.done ? "ty-wait" : undefined}>
              <Typed text={r} count={typing.counts[rolePart(i)]} caret={caretAt(rolePart(i))} />
              <span className="ty-sr">{r}</span>
            </span>
          ) : (
            <span key={i}>{r}</span>
          ))}
        </p>
        <p data-edit="profile:introduction" className="ep-intro">
          {active ? (
            <>
              <Typed text={intro} count={typing.counts[lastPart]} caret={caretAt(lastPart) || restingCaret} resting={restingCaret} />
              <span className="ty-sr">{intro}</span>
            </>
          ) : intro}
        </p>
        <div className="ep-hero-actions">
          {showWork && <Action editTarget="editorial:heroAction" href={"#" + id("projects")}>{edit.heroAction}</Action>}
          {cv && (
            <Action
              className="ep-cv" editTarget="editorial:cvAction" href={cv.href} icon="download"
              download={cv.file || undefined}
              target={cv.file ? undefined : "_blank"} rel={cv.file ? undefined : "noreferrer"}
            >
              {edit.cvAction}
            </Action>
          )}
        </div>
      </div>
    </section>
  );
}

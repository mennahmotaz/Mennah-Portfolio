import { Action, PalmFrond, Photo } from "../EditorialParts";

// Deterministic "dust in the projector beam" particles.
const dust = Array.from({ length: 16 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    left: 36 + r(1) * 40, top: 10 + r(2) * 75, size: 2 + r(3) * 3.5,
    dur: 9 + r(4) * 9, delay: -r(5) * 12, drift: 14 + r(6) * 40,
  };
});

export default function Hero({ profile, edit, id, showWork }) {
  const roles = (profile.role || "").split(/\s*(?:•|·|\||\/|,)\s*/).filter(Boolean);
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
      <div className="ep-hero-copy">
        <h1 aria-label={profile.name}>
          {(profile.name || "").trim().split(/\s+/).map((word, i) => (
            <span className="ep-word-mask" key={i}>
              <span style={{ "--word-order": Math.min(i, 5) }}>{word}</span>
            </span>
          ))}
        </h1>
        <p data-edit="profile:role" className="ep-roles">
          {roles.map((r, i) => (
            <span key={i}>{r}</span>
          ))}
        </p>
        <p data-edit="profile:introduction" className="ep-intro">{profile.introduction}</p>
        {showWork && <Action editTarget="editorial:heroAction" href={"#" + id("projects")}>{edit.heroAction}</Action>}
      </div>
    </section>
  );
}

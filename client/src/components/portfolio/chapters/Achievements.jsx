import { Action, PalmFrond, Photo } from "../EditorialParts";

export default function Achievements({ edit, visible, id }) {
  return <section id={id("achievements")} className="chapter-section achievements" data-spy aria-labelledby={id("achievements-title")}>
    <section className="chapter-hero award-hero">
      <Photo className="chapter-hero-photo" asset={edit.achievementHero}/>
      <PalmFrond className="chapter-shadow"/>
      <div className="chapter-hero-copy"><p>{edit.achievementPrefix}</p><h2 id={id("achievements-title")}>{edit.achievementsTitle}</h2>
        <p className="chapter-intro">{edit.achievementIntro}</p></div>
    </section>
    <ol className="award-list">{edit.awards?.filter(award => award.title).map((award, i) =>
      <li key={i}><Photo asset={award.image}/>
        <div className="award-detail"><span aria-hidden="true" className="award-number">{String(i + 1).padStart(2, "0")}</span>
          <div><h2>{award.title}</h2><p className="award-label">{award.label}</p>
          <p>{award.description}</p></div></div></li>)}</ol>
    {visible("contact") && (edit.achievementFooter || edit.achievementAction) && <div className="chapter-contact">
      {edit.achievementFooter && <p>{edit.achievementFooter}</p>}
      <Action href={"#" + id("contact")}>{edit.achievementAction}</Action>
    </div>}
  </section>;
}

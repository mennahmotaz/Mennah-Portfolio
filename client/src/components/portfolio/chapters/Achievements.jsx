import BannerTitle from "./BannerTitle";
import { Action, PalmFrond, Photo } from "../EditorialParts";

export default function Achievements({ edit, visible, id }) {
  return <section id={id("achievements")} className="chapter-section achievements" data-spy aria-labelledby={id("achievements-title")}>
    <section className="chapter-hero award-hero">
      <Photo editTarget="editorial:achievementHero" className="chapter-hero-photo" asset={edit.achievementHero}/>
      <PalmFrond className="chapter-shadow"/>
      <div className="chapter-hero-copy"><p data-edit="editorial:achievementPrefix">{edit.achievementPrefix}</p><BannerTitle data-edit="editorial:achievementsTitle" id={id("achievements-title")}>{edit.achievementsTitle}</BannerTitle>
        <p data-edit="editorial:achievementIntro" className="chapter-intro">{edit.achievementIntro}</p></div>
    </section>
    <ol className="award-list">{edit.awards?.filter(award => award.title).map((award, i) =>
      <li data-edit={"editorial:awards:"+edit.awards.indexOf(award)+":title"} key={i}><Photo editTarget={"editorial:awards:"+edit.awards.indexOf(award)+":image"} asset={award.image}/>
        <div className="award-detail"><span aria-hidden="true" className="award-number">{String(i + 1).padStart(2, "0")}</span>
          <div><h2>{award.title}</h2><p data-edit={"editorial:awards:"+edit.awards.indexOf(award)+":label"} className="award-label">{award.label}</p>
          <p data-edit={"editorial:awards:"+edit.awards.indexOf(award)+":description"}>{award.description}</p></div></div></li>)}</ol>
    {visible("contact") && (edit.achievementFooter || edit.achievementAction) && <div className="chapter-contact">
      {edit.achievementFooter && <p data-edit="editorial:achievementFooter">{edit.achievementFooter}</p>}
      <Action editTarget="editorial:achievementAction" href={"#" + id("contact")}>{edit.achievementAction}</Action>
    </div>}
  </section>;
}

import Icon from "../../Icon";
import { focusIconName } from "../iconNames";
import BannerTitle from "./BannerTitle";
import { Action, PalmFrond, Photo } from "../EditorialParts";

export default function Education({ edit, visible, id }) {
  return <section id={id("education")} className="chapter-section education" data-spy aria-labelledby={id("education-title")}>
    <section className="chapter-hero edu-hero">
      <Photo editTarget="editorial:educationHero" className="chapter-hero-photo" asset={edit.educationHero}/>
      <PalmFrond className="chapter-shadow"/>
      <div className="chapter-hero-copy">
        <p data-edit="editorial:educationLabel" className="chapter-rule">{edit.educationLabel}</p>
        <BannerTitle data-edit="editorial:educationTitle" id={id("education-title")}>{edit.educationTitle}</BannerTitle><p data-edit="editorial:educationRoles" className="chapter-roles">{edit.educationRoles}</p>
        <p data-edit="editorial:educationIntro" className="chapter-intro">{edit.educationIntro}</p>
        <Action editTarget="editorial:educationAction" href={"#" + id("learner")}>{edit.educationAction}</Action>
      </div>
    </section>
    <section className="edu-about" id={id("learner")}>
      <Photo editTarget="editorial:lectureHall" className="lecture-photo" asset={edit.lectureHall}/>
      <div className="learner"><p data-edit="editorial:learnerLabel" className="chapter-rule">{edit.learnerLabel}</p>
        <h2 data-edit="editorial:learnerHeading">{edit.learnerHeading}</h2><p data-edit="editorial:learnerIntro">{edit.learnerIntro}</p></div>
      <div className="edu-focus"><h3 data-edit="editorial:focusHeading" className="chapter-rule">{edit.focusHeading}</h3>
        <ul>{edit.focusItems?.filter(area => area.title).map((area, i) => <li data-edit={"editorial:focusItems:"+edit.focusItems.indexOf(area)+":title"} key={i}><span>{area.image?.secureUrl ? <Photo asset={area.image}/> : <Icon name={focusIconName(area.icon)}/>}</span>{area.title}</li>)}</ul>
      </div><PalmFrond className="chapter-frond"/>
    </section>
    <section className="edu-works">
      <div><h2 data-edit="editorial:worksHeading">{edit.worksHeading}</h2><p data-edit="editorial:worksIntro">{edit.worksIntro}</p>
        {visible("projects") && <Action editTarget="editorial:worksAction" href={"#" + id("projects")}>{edit.worksAction}</Action>}</div>
      <div className="edu-gallery"><Photo editTarget="editorial:libraryBooks" asset={edit.libraryBooks}/><Photo editTarget="editorial:studyNotes" asset={edit.studyNotes}/><Photo editTarget="editorial:studyDesk" asset={edit.studyDesk}/></div>
    </section>
    {edit.educationQuote && <blockquote data-edit="editorial:educationQuote" className="edu-quote"><Photo editTarget="editorial:educationQuoteImage" asset={edit.educationQuoteImage}/>{edit.educationQuote}</blockquote>}
  </section>;
}

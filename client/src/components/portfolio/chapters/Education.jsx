import { Action, PalmFrond, Photo } from "../EditorialParts";

const icons = [
  "M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21",
  "M9 18H15M10 21H14M9 16C9 13 5 12 5 8A7 7 0 0 1 19 8C19 12 15 13 15 16ZM12 16V10M10 9L12 11L14 9",
  "M1 9L12 4L23 9L12 14ZM5 11V16Q12 21 19 16V11M22 10V17",
  "M8 10A4 4 0 1 0 16 10A4 4 0 1 0 8 10M5 21V19C5 12 19 12 19 19V21ZM17 4Q23 5 20 10M20 14Q23 15 23 19M6 4Q1 5 4 10M4 14Q1 15 1 19",
];

export default function Education({ edit, visible, id }) {
  return <section id={id("education")} className="chapter-section education" data-spy aria-labelledby={id("education-title")}>
    <section className="chapter-hero edu-hero">
      <Photo className="chapter-hero-photo" asset={edit.educationHero}/>
      <PalmFrond className="chapter-shadow"/>
      <div className="chapter-hero-copy">
        <p className="chapter-rule">{edit.educationLabel}</p>
        <h2 id={id("education-title")}>{edit.educationTitle}</h2><p className="chapter-roles">{edit.educationRoles}</p>
        <p className="chapter-intro">{edit.educationIntro}</p>
        <Action href={"#" + id("learner")}>{edit.educationAction}</Action>
      </div>
    </section>
    <section className="edu-about" id={id("learner")}>
      <Photo className="lecture-photo" asset={edit.lectureHall}/>
      <div className="learner"><p className="chapter-rule">{edit.learnerLabel}</p>
        <h2>{edit.learnerHeading}</h2><p>{edit.learnerIntro}</p></div>
      <div className="edu-focus"><h3 className="chapter-rule">{edit.focusHeading}</h3>
        <ul>{edit.focusItems?.filter(area => area.title).map((area, i) => <li key={i}><span>{area.image?.secureUrl ? <Photo asset={area.image}/> : <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icons[["book", "bulb", "cap", "people"].indexOf(area.icon)]}/></svg>}</span>{area.title}</li>)}</ul>
      </div><PalmFrond className="chapter-frond"/>
    </section>
    <section className="edu-works">
      <div><h2>{edit.worksHeading}</h2><p>{edit.worksIntro}</p>
        {visible("projects") && <Action href={"#" + id("projects")}>{edit.worksAction}</Action>}</div>
      <div className="edu-gallery"><Photo asset={edit.libraryBooks}/><Photo asset={edit.studyNotes}/><Photo asset={edit.studyDesk}/></div>
    </section>
    {edit.educationQuote && <blockquote className="edu-quote"><Photo asset={edit.educationQuoteImage}/>{edit.educationQuote}</blockquote>}
  </section>;
}

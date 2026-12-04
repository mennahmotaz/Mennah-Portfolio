import { Lead } from "../EditorialParts";

export default function Skills({content, edit, visible}) {
  return (
    <div className="ep-skills">
      <Lead targets={["editorial:skillsLabel","editorial:skillsHeading"]} label={edit.skillsLabel} heading={edit.skillsHeading} />
      {visible("skills") && (
        <ul>
          {content.skills.map((s, i) => (
            <li data-edit={"skills::"+i+":name"} key={s._id ?? i}>{[s.name, s.level, s.category].filter(Boolean).join(" · ")}</li>
          ))}
        </ul>
      )}
      {visible("experience") &&
        content.experience.map((e, i) => (
          <details data-edit={"experience::"+i+":company"} key={e._id ?? i}>
            <summary>{[e.position, e.company].filter(Boolean).join(" · ")}</summary>
            <p>{[e.location, e.startDate, e.endDate].filter(Boolean).join(" · ")}</p>
            <p>{e.description}</p>
          </details>
        ))}
    </div>
  );
}

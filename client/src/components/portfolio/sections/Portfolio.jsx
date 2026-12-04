import { useState } from "react";
import { Action, Detail, Lead, Photo } from "../EditorialParts";
import ProjectGallery from "../ProjectGallery";
import { external } from "../external";
import "./Portfolio.css";

export default function Portfolio({ id, items, edit }) {
  const [category, setCategory] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);
  const categories = [...new Set(edit.categories.filter(Boolean))];
  const active = categories.includes(category) ? category : null;
  const filtered = items.filter((item) => !active || item.category === active);
  const project = items.find((p, i) => (p._id ?? i) === selected);
  return (
    <section id={id} className="work-index" data-spy>
      <Lead targets={["editorial:projectsLabel","editorial:projectsHeading","editorial:projectsIntro"]}
        label={edit.projectsLabel}
        heading={edit.projectsHeading}
        intro={edit.projectsIntro}
      >
        {items.length > 0 && (
          <Action editTarget="editorial:projectsAction"
            onClick={() => {
              setCategory(null);
              setExpanded(true);
              document
                .getElementById(id + "-grid")
                ?.scrollIntoView({ block: "nearest" });
            }}
          >
            {edit.projectsAction}
          </Action>
        )}
      </Lead>
      <div data-edit="editorial:categories" className="work-filters">
          {[null, ...categories].map((cat) => (
            <button
              key={cat ?? "__all__"}
              aria-pressed={cat === active}
              onClick={() => {
                setCategory(cat);
                setExpanded(false);
              }}
            >
              {cat ?? edit.allLabel}
            </button>
          ))}
        </div>
        <div key={active ?? "__all_grid__"} id={id + "-grid"} className="work-plates">
          {(expanded ? filtered : filtered.slice(0, 6)).map((item, index) => (
            <button
              type="button"
              aria-label={item.title}
              data-edit={"projects::"+items.indexOf(item)+":title"} className="work-plate"
              style={{ "--card-order": Math.min(index, 5) }}
              key={item._id ?? items.indexOf(item)}
              onClick={() => setSelected(item._id ?? items.indexOf(item))}
            >
              <Photo editTarget={"projects::"+items.indexOf(item)+":gallery"}
                asset={
                  item.cover?.secureUrl
                    ? item.cover
                    : item.gallery?.find((asset) => asset.secureUrl)
                }
              />
              <span className="work-caption">
                <strong>{item.title}</strong>
                {(item.category || item.year) && <small>{[item.category,item.year].filter(Boolean).join(" · ")}</small>}
              </span>
            </button>
          ))}
        </div>
      {!filtered.length && <p className="work-empty">{edit.emptyLabel}</p>}
      {project && (
        <Detail
          title={project.title}
          closeLabel={edit.closeLabel}
          onClose={() => setSelected(null)}
        >
          <p className="ep-meta">{[project.category, project.year].filter(Boolean).join(" • ")}</p>
          <ProjectGallery
            title={project.title}
            images={[project.cover, ...(project.gallery || [])]}
          />
          <p>{project.description}</p>
          {external(project.projectUrl) && (
            <Action href={project.projectUrl}>{edit.projectAction}</Action>
          )}
        </Detail>
      )}
    </section>
  );
}

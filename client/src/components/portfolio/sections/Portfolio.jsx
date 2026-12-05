import { useState } from "react";
import { Action, Lead, Photo } from "../EditorialParts";
import { itemPath } from "../../../router";
import "./Portfolio.css";

export default function Portfolio({ id, items, edit, preview = false }) {
  const [category, setCategory] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const categories = [...new Set(edit.categories.filter(Boolean))];
  const active = categories.includes(category) ? category : null;
  const filtered = items.filter((item) => !active || item.category === active);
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
            <a
              aria-label={item.title}
              data-edit={"projects::"+items.indexOf(item)+":title"} className="work-plate"
              style={{ "--card-order": Math.min(index, 5) }}
              key={item._id ?? items.indexOf(item)}
              href={itemPath("projects", item, items.indexOf(item))}
              onClick={preview ? (e) => e.preventDefault() : undefined}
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
            </a>
          ))}
        </div>
      {!filtered.length && <p className="work-empty">{edit.emptyLabel}</p>}
    </section>
  );
}

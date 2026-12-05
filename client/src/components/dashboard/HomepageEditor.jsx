import IconPicker from "./IconPicker";
import { serviceIconName } from "../portfolio/iconNames";
import ChapterRows from "./ChapterRows";
import { useRef } from "react";
import EditorLabels from "./EditorLabels";
import MediaPicker from "./MediaPicker";

const fieldClass =
  "w-full rounded-xl border border-black/10 bg-white px-3 py-2";

export default function HomepageEditor({ content, onChange, layout, onLayoutChange }) {
  const values = content.editorial;
  const categoryProjects = useRef([]);
  function beginCategoryEdit(name) {
    categoryProjects.current = content.projects.flatMap((project, index) =>
      name && project.category === name ? [index] : [],
    );
  }
  function update(key, value) {
    onChange({ ...content, editorial: { ...values, [key]: value } });
  }
  function editRow(key, index, value) {
    const list = [...values[key]];
    const old = list[index];
    if (value === null) list.splice(index, 1);
    else list[index] = value;
    const projects =
      key === "categories"
        ? content.projects.map((project, projectIndex) => {
            const assigned =
              value === null
                ? old && project.category === old
                : categoryProjects.current.includes(projectIndex);
            return assigned ? { ...project, category: value || "" } : project;
          })
        : content.projects;
    const next = { ...values, [key]: list };
    // Icons are matched to services by position, so removing a row removes its icon too.
    if (key === "services" && value === null && values.serviceIcons) {
      next.serviceIcons = serviceIcons().filter((_, n) => n !== index);
    }
    onChange({ ...content, projects, editorial: next });
  }
  function serviceIcons() {
    return values.services.map((_, n) => serviceIconName(values, n));
  }
  function setServiceIcon(index, name) {
    const icons = serviceIcons();
    icons[index] = name;
    update("serviceIcons", icons);
  }
  if (!layout) return <p>Restart the updated API and reload to load the homepage fields.</p>;
  function renderField({ key, label, type, options }) {
    if (type === "awards" || type === "focusItems") return <ChapterRows key={key} {...{ label, type }} rows={values[key] || []} onChange={rows => update(key, rows)} />;
    if (type === "image") return (
      <MediaPicker key={key} label={label} value={values[key]}
        onSelect={asset => update(key, asset || {})} />
    );
    if (type === "select") {
      return <label key={key}>{label}
        <select className={fieldClass} value={values[key] ?? options?.[0]} onChange={e => update(key, e.target.value)}>
          {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>;
    }
    if (type === "list") {
      const rows = values[key] || [];
      return <fieldset key={key} className="space-y-2">
        <legend>{label}</legend>
        {rows.map((value, index) => <div className="flex gap-2" key={index}>
          {key === "services" && <IconPicker label={"Icon for service " + (index + 1)}
            value={serviceIconName(values, index)} onChange={name => setServiceIcon(index, name)} />}
          <input aria-label={label + " " + (index + 1)} className={fieldClass} maxLength={100}
            onFocus={() => { if (key === "categories") beginCategoryEdit(value); }}
            value={value} onChange={e => editRow(key, index, e.target.value)} />
          <button type="button" onClick={() => editRow(key,index,null)}>Remove</button>
        </div>)}
        <button type="button" className="underline" onClick={() => update(key,[...rows,""])}>Add item</button>
      </fieldset>;
    }
    return <label key={key}>{label}<input className={fieldClass} value={values[key] ?? ""}
      onChange={e => update(key,e.target.value)} /></label>;
  }
  return <div className="space-y-4">
    <EditorLabels layout={layout} onChange={onLayoutChange}/>
    {layout.groups.map(group => <details key={group.key} className="bg-white p-4 rounded-xl">
      <summary className="cursor-pointer font-medium">{group.title}</summary>
      <div className="grid gap-4 mt-4">{group.fields.map(field => <div key={field.key} data-control={field.key}>{renderField(field)}</div>)}</div>
    </details>)}
  </div>;
}

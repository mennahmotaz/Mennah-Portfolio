import IconPicker from "./IconPicker";
import { focusIconName } from "../portfolio/iconNames";
import MediaPicker from "./MediaPicker";

export default function ChapterRows({ label, type, rows, onChange }) {
  const focus = type === "focusItems";
  function update(index, key, value) {
    onChange(rows.map((row, i) => i === index ? { ...row, [key]: value } : row));
  }
  function move(index, step) {
    const next = [...rows];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  }
  return <fieldset className="space-y-4"><legend>{label}</legend>
    {rows.map((row, i) => <fieldset data-row={i} key={i} className="grid gap-3 rounded-xl border p-3">
      <legend>{focus ? "Focus area" : "Award"} {i + 1}</legend>
      {(focus ? ["title"] : ["title", "label", "description"]).map(key =>
        <label data-control={key} key={key} className="grid gap-1 capitalize">{key}
          <input className="rounded-lg border p-2" value={row[key] ?? ""}
            maxLength={key === "description" ? 2000 : focus ? 100 : 200}
            onChange={e => update(i, key, e.target.value)} />
        </label>)}
      {focus && <div className="flex items-center gap-3">Icon
        <IconPicker value={focusIconName(row.icon)} onChange={name => update(i, "icon", name)} /></div>}
      <div data-control="image"><MediaPicker label={focus ? "Custom image (replaces the icon)" : "Award photograph"} value={row.image}
        onSelect={asset => update(i, "image", asset || {})} /></div>
      <div className="flex gap-4"><button type="button" disabled={!i} onClick={() => move(i, -1)}>Move up</button>
        <button type="button" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>Move down</button>
        <button type="button" onClick={() => onChange(rows.filter((_, n) => n !== i))}>Remove</button></div>
    </fieldset>)}
    <button type="button" disabled={rows.length >= 100} onClick={() => onChange([...rows, focus
      ? { title: "", icon: "book", image: {} } : { title: "", label: "", description: "", image: {} }])}>
      {focus ? "Add focus area" : "Add award"}
    </button>
  </fieldset>;
}

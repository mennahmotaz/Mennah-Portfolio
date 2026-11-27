import { useState } from "react";
import { portfolioAPI } from "../../services/api";

export default function EditorLabels({layout, onChange}) {
  const [labels, setLabels] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const defaults = layout.groups.flatMap(group => [
    [group.key, group.title], ...group.fields.map(field => [field.key, field.label])
  ]);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await portfolioAPI.saveEditorLabels(layout.version, labels);
      onChange(result.editorLayout);
      setLabels(null);
      setMessage("Editor labels saved.");
    } catch(error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return <div className="rounded-xl bg-white p-4">
    {labels ? <form onSubmit={save}>
      <fieldset disabled={saving} className="space-y-3">
        <legend>Edit dashboard labels</legend>
        {defaults.map(([key,title]) => <label className="block text-sm" key={key}>
          {title}<input className="block w-full rounded-lg border p-2" required maxLength={100}
            value={labels[key]} onChange={e => setLabels({...labels,[key]:e.target.value})} />
        </label>)}
        <button className="underline mr-4" type="submit">Save labels</button>
        <button type="button" onClick={() => {setLabels(null);setMessage("");}}>Cancel</button>
      </fieldset>
    </form> : <button type="button" className="underline" onClick={() => {
      setLabels(Object.fromEntries(defaults));setMessage("");
    }}>Customize editor labels</button>}
    {message && <p role="status" className="mt-2 text-sm">{message}</p>}
  </div>;
}

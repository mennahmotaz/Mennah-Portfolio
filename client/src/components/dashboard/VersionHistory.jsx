import { useEffect, useState } from "react";
import { portfolioAPI } from "../../services/api";

export default function VersionHistory({ draftVersion, publishedVersion, dirty, busy, onRestore }) {
  const [type, setType] = useState("draft");
  const [records, setRecords] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    setRecords(null);
    setError("");
    setSelected(null);
    portfolioAPI.getRevisions(type).then(result => {
      if (current) setRecords(result.revisions);
    }).catch(err => { if (current) setError(err.message); });
    return () => { current = false; };
  }, [type, draftVersion, publishedVersion, retry]);

  return <section className="max-w-4xl rounded-2xl bg-white border border-black/10 p-5 sm:p-8">
    <h2 className="text-2xl font-semibold">Saved versions</h2>
    <p className="mt-2 text-sm text-stone-600">Your five latest drafts and five latest publications. Restore either as a new draft, then publish when ready.</p>
    <div className="my-5 inline-flex rounded-xl bg-stone-100 p-1">
      {["draft", "published"].map(key => <button key={key} aria-pressed={type === key} disabled={busy}
        className={'rounded-lg px-5 py-2 text-sm ' + (type === key ? "bg-[#24251D] text-white" : "")}
        onClick={() => setType(key)}>{key === "draft" ? "Drafts" : "Published"}</button>)}
    </div>
    {error ? <p role="alert">{error} <button className="underline" onClick={() => setRetry(n => n+1)}>Retry</button></p>
      : records === null ? <p role="status">Loading versions…</p>
      : records.length === 0 ? <p>No {type} versions yet.</p>
      : <ol className="divide-y divide-stone-200">{records.map(row => {
        const current = row.version === (type === "draft" ? draftVersion : publishedVersion);
        return <li key={row._id} className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><div>
            <strong>Version {row.version}</strong>
            {current && <span className="ml-3 rounded-full bg-stone-100 px-2 py-1 text-xs">{type === "draft" ? "Current draft" : "Live version"}</span>}
            <p className="mt-1 text-xs text-stone-600">{new Date(row.createdAt).toLocaleString()}{row.createdBy?.email && " · " + row.createdBy.email}</p>
          </div><button className="rounded-lg border border-stone-300 px-4 py-2 text-sm disabled:opacity-40"
            disabled={busy || (current && type === "draft" && !dirty)} onClick={() => setSelected(row._id)}>Restore…</button></div>
          {selected === row._id && <div className="mt-3 rounded-xl bg-[#F3F0E9] p-4 text-sm">
            <p>Use {type} v{row.version} as a new draft? {dirty && "This replaces your unsaved edits. "}Your site stays live on published v{publishedVersion}.</p>
            <div className="mt-3 flex gap-4"><button disabled={busy} onClick={() => onRestore(row)} className="rounded-lg bg-[#24251D] text-white px-4 py-2">{busy ? "Please wait…" : "Restore as draft"}</button>
            <button disabled={busy} onClick={() => setSelected(null)}>Cancel</button></div>
          </div>}
        </li>;
      })}</ol>}
  </section>;
}

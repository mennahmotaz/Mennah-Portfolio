import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "../Icon";

const PAGE = 240;
let namesPromise;
// The list is read from the installed package, so upgrading it adds new icons automatically.
function loadNames() {
  namesPromise ??= import("@tabler/icons-webfont/dist/tabler-icons-300.min.css?raw")
    .then(module => [...module.default.matchAll(/\.ti-([a-z0-9-]+):before/g)].map(match => match[1]));
  return namesPromise;
}

function PickerDialog({ value, onPick, onClose }) {
  const ref = useRef(null);
  const [names, setNames] = useState(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    ref.current.showModal();
    loadNames().then(setNames);
  }, []);
  const matches = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return (names || []).filter(name => words.every(word => name.includes(word)));
  }, [names, query]);
  return (
    <dialog ref={ref} aria-label="Choose an icon" onClose={onClose}
      className="m-auto max-h-[85vh] w-[min(92vw,760px)] overflow-y-auto rounded-2xl bg-[#F3F0E9] p-5 text-[#24251D]">
      <div className="sticky -top-5 z-10 -mx-5 -mt-5 flex gap-3 bg-[#F3F0E9] p-5">
        <input autoFocus type="search" value={query} placeholder="Search in English: camera, pencil, film…"
          aria-label="Search icons" onKeyDown={e => { if (e.key === "Enter") e.preventDefault(); }}
          onChange={e => { setQuery(e.target.value); setLimit(PAGE); }}
          className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-4 py-2 text-sm" />
        <button type="button" onClick={() => ref.current.close()}>Close</button>
      </div>
      <p className="mb-3 text-xs text-[#737660]">{names ? matches.length + " icons" : "Loading icons…"}</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(48px,1fr))] gap-2">
        {matches.slice(0, limit).map(name => (
          <button type="button" key={name} title={name} aria-label={name} aria-pressed={name === value}
            onClick={() => { onPick(name); ref.current.close(); }}
            className={"grid aspect-square place-items-center rounded-lg text-2xl " + (name === value ? "bg-[#24251D] text-white" : "bg-white hover:bg-[#E8D7C5]")}>
            <Icon name={name} />
          </button>
        ))}
      </div>
      {matches.length > limit && (
        <button type="button" className="mt-4 w-full underline" onClick={() => setLimit(limit + PAGE)}>Show more</button>
      )}
    </dialog>
  );
}

export default function IconPicker({ value, onChange, label = "Icon" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title={value} aria-label={label + ": " + value}
        className="flex shrink-0 items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 text-sm">
        <span className="text-xl leading-none"><Icon name={value} /></span> Change
      </button>
      {open && <PickerDialog value={value} onPick={onChange} onClose={() => setOpen(false)} />}
    </>
  );
}

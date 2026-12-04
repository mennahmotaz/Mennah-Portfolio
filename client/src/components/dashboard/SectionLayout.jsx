import { labels, sectionOrder } from "../portfolio/studioLayout";
export default function SectionLayout({content, onChange}) {
  const order = sectionOrder(content.sectionOrder);
  function move(index, step) {
    const next = [...order];
    [next[index],next[index + step]] = [next[index + step],next[index]];
    onChange({...content, sectionOrder:next});
  }
  return <div className="space-y-3"><h2 className="text-xl font-semibold">Section visibility & order</h2>
    {["header", ...order].map((key, position) => <div key={key} className="flex items-center gap-3 rounded-xl bg-white p-4">
      <label className="flex flex-1 items-center gap-3"><input type="checkbox" checked={content.sections?.[key] !== false}
        onChange={e=>onChange({...content, sections:{...content.sections,[key]:e.target.checked}})}/>
        {labels[key] || "Fixed navigation"}</label>
      {position > 0 && <><button aria-label={"Move "+labels[key]+" up"} disabled={position===1} onClick={()=>move(position-1,-1)}>↑</button>
        <button aria-label={"Move "+labels[key]+" down"} disabled={position===order.length} onClick={()=>move(position-1,1)}>↓</button></>}
    </div>)}</div>;
}

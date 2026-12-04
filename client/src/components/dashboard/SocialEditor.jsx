import {platforms,socialRows} from "../portfolio/platforms";
import IconPicker from "./IconPicker";
import MediaPicker from "./MediaPicker";
export default function SocialEditor({contact,onChange}) {
  const rows=socialRows(contact);
  function edit(index,patch){onChange(rows.map((row,i)=>i===index?{...row,...patch}:row));}
  return <fieldset data-control="socialLinks" className="space-y-3"><legend>Social icons</legend>
    {rows.map((row,i)=><fieldset key={i} data-row={i} className="grid gap-2 rounded-xl border p-3">
      <label>Platform <select value={row.platform} onChange={e=>edit(i,{platform:e.target.value,label:platforms[e.target.value].label,icon:""})}>
        {Object.entries(platforms).map(([key,icon])=><option value={key} key={key}>{icon.label}</option>)}</select></label>
      <label>Name <input className="w-full rounded border p-2" value={row.label} onChange={e=>edit(i,{label:e.target.value})}/></label>
      <label>Link <input type="url" className="w-full rounded border p-2" value={row.url} onChange={e=>edit(i,{url:e.target.value})}/></label>
      <label><input type="checkbox" checked={row.visible} onChange={e=>edit(i,{visible:e.target.checked})}/> Show icon</label>
      <div className="flex items-center gap-3">Icon
        <IconPicker value={row.icon || (platforms[row.platform] || platforms.custom).icon} onChange={icon=>edit(i,{icon})}/></div>
      <MediaPicker label="Custom image (replaces the icon)" value={row.image} onSelect={image=>edit(i,{image:image || {}})}/>
      <button type="button" onClick={()=>onChange(rows.filter((_,n)=>i!==n))}>Remove icon</button>
    </fieldset>)}
    <button type="button" disabled={rows.length>=100} onClick={()=>onChange([...rows,{platform:"custom",label:"Website",url:"",visible:true,image:{}}])}>+ Add icon</button>
  </fieldset>;
}

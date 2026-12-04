const navigation = [
  { id: "help", label: "Help", icon: "?" },
  { id: "history", label: "Version history", icon: "↶" },
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "editorial", label: "Homepage layout", icon: "▤" },
  { id: "profile", label: "Profile", icon: "◉" },
  { id: "about", label: "About", icon: "▤" },
  { id: "projects", label: "Projects", icon: "▧" },
  { id: "media", label: "Media Library", icon: "▧" },
  { id: "films", label: "Films", icon: "▷" },
  { id: "process", label: "Process", icon: "↗" },
  { id: "experience", label: "Experience", icon: "▣" },
  { id: "skills", label: "Skills", icon: "✳" },
  { id: "contact", label: "Contact", icon: "✉" },
  { id: "visibility", label: "Section Visibility", icon: "◈" },
  { id: "password", label: "Change password", icon: "⚿" },
  { id: "appearance", label: "Appearance", icon: "◐" },
];

export default function Sidebar({ activeTab, onSelect, admin }) {
  const groups = {
    Workspace: ["overview", "media", "history", "help"],
    Content: ["profile", "about", "projects", "films", "process", "experience", "skills", "contact"],
    Settings: ["editorial", "visibility", "appearance", "password"]
  };
  const itemFor = id => navigation.find(item => item.id === id);
  return <aside className="bg-[#24251D] text-[#E8D7C5] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
    <div className="px-5 py-4 lg:px-6 lg:py-7 border-b border-white/10">
      <p className="text-xs tracking-[.24em] text-[#D6B39B]">MENNAH</p>
      <h2 className="mt-1 text-xl font-semibold">Portfolio Studio</h2>
      <select aria-label="Dashboard section" value={activeTab} onChange={e => onSelect(e.target.value)}
        className="lg:hidden mt-3 w-full rounded-lg bg-[#34362b] px-3 py-2">
        {Object.entries(groups).map(([name, ids]) => <optgroup key={name} label={name}>{ids.map(id => <option key={id} value={id}>{itemFor(id).label}</option>)}</optgroup>)}
      </select>
    </div>
    <nav aria-label="Dashboard sections" className="hidden lg:block p-4">
      {Object.entries(groups).map(([name, ids]) => <div key={name} className="mb-4">
        <p className="px-3 mb-2 uppercase text-[10px] tracking-[.18em] text-white/60">{name}</p>
        {ids.map(id => <button key={id} aria-current={activeTab === id ? "page" : undefined}
          onClick={() => onSelect(id)} className={"w-full px-3 py-2 flex items-center gap-3 rounded-lg text-sm text-left " + (activeTab === id ? "bg-[#515540] text-white" : "text-white/75 hover:bg-white/10")}>
          <span aria-hidden="true" className="w-5 text-center">{itemFor(id).icon}</span>{itemFor(id).label}
        </button>)}</div>)}
    </nav>
    <p className="hidden lg:block px-6 pb-5 text-xs text-white/60 truncate">{admin?.email}</p>
  </aside>;
}

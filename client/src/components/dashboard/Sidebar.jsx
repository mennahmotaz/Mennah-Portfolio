const navigation = [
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
  return (
    <aside className="bg-[#24251D] text-[#E8D7C5] flex flex-col min-h-full">
      <div className="px-6 py-7 border-b border-white/10">
        <p className="text-xs tracking-[0.3em] text-[#B58D70]">MENNAH</p>

        <h2 className="text-xl font-semibold mt-2">Portfolio Studio</h2>

        <p className="text-xs text-white/40 mt-1">Content Management</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <p className="text-[10px] uppercase tracking-[0.2em] text-white/35 px-3 py-3">
          Workspace
        </p>

        {navigation.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-left transition ${
              activeTab === item.id
                ? "bg-[#737660] text-white"
                : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span className="w-5 text-center text-lg">{item.icon}</span>

            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-5 border-t border-white/10">
        <p className="text-xs text-white/40">Signed in as</p>

        <p className="text-sm mt-1 truncate">{admin?.email}</p>
      </div>
    </aside>
  );
}

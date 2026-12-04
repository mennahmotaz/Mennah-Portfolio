export default function Topbar({
  activeTab,
  dirty,
  saving,
  publishing,
  onSave,
  onPublish,
  onLogout,
  canPublish,
}) {
  const titles = {
    editorial: "Homepage layout",
    password: "Account security",
    overview: "Overview",
    profile: "Profile Information",
    about: "About Section",
    projects: "Projects",
    films: "Films",
    process: "Creative Process",
    experience: "Experience",
    skills: "Skills",
    contact: "Contact Information",
    visibility: "Section Visibility",
    appearance: "Appearance Settings",
    media: "Media Library",
  };

  return (
    <header className="bg-white border-b border-[#24251D]/10 px-5 md:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-xs text-[#737660] uppercase tracking-widest">
          Workspace / {titles[activeTab]}
        </p>

        <h1 className="text-xl font-semibold text-[#24251D] mt-1">
          {titles[activeTab]}
        </h1>

        <p className="text-xs mt-1 text-[#737660]">
          {dirty ? "Unsaved changes" : "All changes saved"}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={onSave}
          disabled={!dirty || saving || publishing}
          className="px-4 py-2.5 rounded-xl border border-[#24251D]/15 text-sm hover:bg-[#E8D7C5]/40 disabled:opacity-40"
        >
          {saving ? "Saving..." : "Save Draft"}
        </button>

        <button
          onClick={onPublish}
          disabled={!canPublish || saving || publishing}
          className="px-4 py-2.5 rounded-xl bg-[#737660] text-white text-sm hover:bg-[#626650] disabled:opacity-40"
        >
          {publishing ? "Publishing..." : "Publish"}
        </button>

        <button
          onClick={onLogout}
          className="px-3 py-2.5 rounded-xl text-sm text-[#737660] hover:bg-[#E8D7C5]/40"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

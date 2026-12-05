import PasswordSettings from "./PasswordSettings";
import SectionLayout from "./SectionLayout";
import SocialEditor from "./SocialEditor";
import HomepageEditor from "./HomepageEditor";
import MediaPicker from "./MediaPicker";
import ProjectMediaEditor from "./ProjectMediaEditor";
import CvEditor from "./CvEditor";

function Field({
  label,
  control,
  value,
  onChange,
  type = "text",
  multiline = false,
  placeholder = "",
  choices,
  mediaType,
  cover,
  poster,
  onChangeMedia,
}) {
  if (mediaType === "projectMedia") {
    return (
      <ProjectMediaEditor
        cover={cover}
        gallery={value}
        onChange={onChangeMedia}
      />
    );
  }

  // Films: the poster is the "cover" and the extra images are stills shown on the film page.
  if (mediaType === "filmMedia") {
    return (
      <ProjectMediaEditor
        cover={poster}
        gallery={value}
        coverHeading="Film poster"
        coverHelp="Shown on the film card and as the video's first frame."
        galleryHeading="Film stills (optional)"
        onChange={({ cover: nextPoster, gallery }) => onChangeMedia({ poster: nextPoster, gallery })}
      />
    );
  }

  if (mediaType) {
    return (
      <MediaPicker
        label={label}
        value={value}
        onSelect={asset => onChange(asset || { resourceType: mediaType })}
        resourceType={mediaType}
      />
    );
  }

  const className =
    "w-full rounded-xl border border-[#24251D]/10 bg-[#F8F6F1] px-4 py-3 text-sm text-[#24251D] outline-none focus:border-[#B58D70] transition";
  return (
    <label data-control={control} className="block space-y-2">
      <span className="text-sm font-medium text-[#24251D]">{label}</span>

      {choices ? (
        <select className={className} value={value || ""} onChange={e => onChange(e.target.value)}>
          <option value="">Uncategorized</option>
          {[...new Set([...choices, value].filter(Boolean))].map(option => <option key={option}>{option}</option>)}
        </select>
      ) : multiline ? (
        <textarea
          rows={4}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${className} resize-y`}
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={className}
        />
      )}
    </label>
  );
}

function getPath(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

function setPath(object, path, value) {
  const keys = path.split(".");
  const result = { ...object };
  let current = result;
  let source = object;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];

    current[key] = { ...(source?.[key] || {}) };
    current = current[key];
    source = source?.[key];
  }

  current[keys[keys.length - 1]] = value;

  return result;
}

function ListEditor({
  title,
  items,
  fields,
  onAdd,
  onUpdate,
  onUpdateMedia,
  onRemove,
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#24251D]">{title}</h2>

          <p className="text-xs text-[#737660] mt-1">{items.length} items</p>
        </div>

        <button
          onClick={onAdd}
          className="rounded-xl bg-[#24251D] px-4 py-2.5 text-sm text-[#E8D7C5] hover:bg-[#737660]"
        >
          + Add New
        </button>
      </div>

      {items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#24251D]/20 p-10 text-center">
          <p className="text-[#737660] text-sm">No items added yet.</p>

          <button
            onClick={onAdd}
            className="mt-3 text-sm underline text-[#B58D70]"
          >
            Add your first item
          </button>
        </div>
      )}

      {items.map((item, index) => (
        <div
          data-row={index} key={item._id || index}
          className="rounded-2xl bg-white border border-[#24251D]/10 p-5 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">
              {title} #{index + 1}
            </h3>

            <button
              onClick={() => onRemove(index)}
              className="text-xs text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((field) => (
              <div
                data-control={field.key} key={field.key}
                className={field.full ? "md:col-span-2" : ""}
              >
                <Field
                  label={field.label}
                  type={field.type || "text"}
                  multiline={field.multiline}
                  placeholder={field.placeholder}
                  value={getPath(item, field.key)}
                  choices={field.choices}
                  mediaType={field.mediaType}
                  cover={item.cover}
                  poster={item.poster}
                  onChangeMedia={(value) => onUpdateMedia(index, value)}
                  onChange={(value) => onUpdate(index, field.key, value)}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Editor({ onNavigate, activeTab, content, onChange, layout, onLayoutChange }) {
  const updateGroup = (group, field, value) => {
    onChange({
      ...content,
      [group]: {
        ...content[group],
        [field]: value,
      },
    });
  };

  const updateArray = (key, index, path, value) => {
    const updated = [...(content[key] || [])];

    updated[index] = setPath(updated[index], path, value);

    onChange({
      ...content,
      [key]: updated,
    });
  };

  const addItem = (key, item) => {
    onChange({
      ...content,
      [key]: [...(content[key] || []), item],
    });
  };

  const removeItem = (key, index) => {
    onChange({
      ...content,
      [key]: content[key].filter((_, i) => i !== index),
    });
  };

  const renderList = (key, title, fields, emptyItem) => (
    <ListEditor
      title={title}
      items={content[key] || []}
      fields={fields}
      onAdd={() => addItem(key, emptyItem())}
      onUpdate={(index, path, value) => updateArray(key, index, path, value)}
      onUpdateMedia={(index, values) => {
        const updated = [...(content[key] || [])];
        updated[index] = { ...updated[index], ...values };

        onChange({
          ...content,
          [key]: updated,
        });
      }}
      onRemove={(index) => removeItem(key, index)}
    />
  );

  if (activeTab === "editorial") return <HomepageEditor layout={layout} onLayoutChange={onLayoutChange} content={content} onChange={onChange} />;

  if (activeTab === "overview") {
    const stats = [
      ["Projects", content.projects?.length || 0],
      ["Films", content.films?.length || 0],
      ["Experience", content.experience?.length || 0],
      ["Skills", content.skills?.length || 0],
    ];

    return (
      <div className="space-y-7">
        <div>


          <h2 className="text-2xl font-semibold mt-2">Portfolio Overview</h2>

          <p className="text-sm text-[#737660] mt-2">
            Choose a collection to edit.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {stats.map(([label, value]) => (
            <button
              key={label}
              onClick={() => onNavigate(label.toLowerCase())}
              className="text-left rounded-2xl bg-white border border-[#24251D]/10 p-5 hover:border-[#737660] focus-visible:outline-2"
            >
              <p className="text-sm text-[#737660]">{label}</p>
              <p className="text-3xl font-semibold mt-3">{value}</p>
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-[#24251D] text-[#E8D7C5] p-6">
          <p className="text-xs tracking-widest text-[#B58D70]">
            CURRENT PROFILE
          </p>

          <h3 className="text-2xl mt-3">
            {content.profile?.name || "Your Name"}
          </h3>

          <p className="text-sm text-white/50 mt-2">
            {content.profile?.role || "Your Professional Role"}
          </p>
        </div>
      </div>
    );
  }

  if (activeTab === "profile") {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Profile Information</h2>

        <Field
          label="Full Name"
          control="name" value={content.profile?.name}
          onChange={(v) => updateGroup("profile", "name", v)}
        />

        <Field
          label="Professional Role"
          control="role" value={content.profile?.role}
          onChange={(v) => updateGroup("profile", "role", v)}
        />

        <Field
          label="Introduction"
          multiline
          control="introduction" value={content.profile?.introduction}
          onChange={(v) => updateGroup("profile", "introduction", v)}
        />

        <CvEditor
          cv={content.profile?.cv}
          cvUrl={content.profile?.cvUrl}
          onChange={({ cv, cvUrl }) =>
            onChange({ ...content, profile: { ...content.profile, cv, cvUrl } })}
        />
      </div>
    );
  }

  if (activeTab === "about") {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">About Section</h2>

        <Field
          label="Heading"
          control="heading" value={content.about?.heading}
          onChange={(v) => updateGroup("about", "heading", v)}
        />

        <Field
          label="Description"
          multiline
          control="description" value={content.about?.description}
          onChange={(v) => updateGroup("about", "description", v)}
        />
      </div>
    );
  }

  if (activeTab === "projects") {
    return renderList(
      "projects",
      "Projects",
      [
        { key: "title", label: "Project Title" },
        { key: "category", label: "Category", choices: content.editorial.categories },
        { key: "year", label: "Year" },
        { key: "client", label: "Client" },
        { key: "role", label: "Your role in the project" },
        { key: "tools", label: "Tools / software", placeholder: "Photoshop, Illustrator, Figma" },
        { key: "projectUrl", label: "Project URL", type: "url" },
        {
          key: "summary",
          label: "Short summary (shown under the title)",
          multiline: true,
          full: true,
        },
        {
          key: "gallery",
          label: "Project Images",
          mediaType: "projectMedia",
          full: true,
        },
        {
          key: "description",
          label: "Description",
          multiline: true,
          full: true,
        },
      ],
      () => ({
        title: "",
        category: "",
        description: "",
        summary: "",
        client: "",
        role: "",
        tools: "",
        year: "",
        cover: {
          publicId: "",
          secureUrl: "",
          resourceType: "image",
          format: "",
          alt: "",
          width: null,
          height: null,
        },
        gallery: [],
        projectUrl: "",
        featured: false,
        order: (content.projects?.length || 0) + 1,
      }),
    );
  }

  if (activeTab === "films") {
    return renderList(
      "films",
      "Films",
      [
        { key: "title", label: "Film Title" },
        { key: "role", label: "Your Role" },
        { key: "year", label: "Year" },
        { key: "duration", label: "Duration", placeholder: "4 min" },
        { key: "tools", label: "Tools / software", placeholder: "Premiere Pro, DaVinci Resolve" },
        { key: "watchUrl", label: "External watch link (YouTube, Vimeo…)", type: "url" },
        {
          key: "summary",
          label: "Short summary (shown under the title)",
          multiline: true,
          full: true,
        },
        {
          key: "video",
          label: "Film Video",
          mediaType: "video",
          full: true,
        },
        {
          key: "gallery",
          label: "Film Poster & Stills",
          mediaType: "filmMedia",
          full: true,
        },
        {
          key: "description",
          label: "Description",
          multiline: true,
          full: true,
        },
      ],
      () => ({
        title: "",
        role: "",
        description: "",
        summary: "",
        duration: "",
        tools: "",
        watchUrl: "",
        gallery: [],
        year: "",
        video: {
          publicId: "",
          secureUrl: "",
          resourceType: "video",
        },
        poster: {
          publicId: "",
          secureUrl: "",
          resourceType: "image",
        },
        order: (content.films?.length || 0) + 1,
      }),
    );
  }

  if (activeTab === "process") {
    return renderList(
      "process",
      "Creative Process",
      [
        { key: "title", label: "Step Title" },
        {
          key: "description",
          label: "Description",
          multiline: true,
          full: true,
        },
      ],
      () => ({
        title: "",
        description: "",
        order: (content.process?.length || 0) + 1,
      }),
    );
  }

  if (activeTab === "experience") {
    return renderList(
      "experience",
      "Experience",
      [
        { key: "company", label: "Company" },
        { key: "position", label: "Position" },
        { key: "location", label: "Location" },
        { key: "startDate", label: "Start Date" },
        { key: "endDate", label: "End Date" },
        {
          key: "description",
          label: "Description",
          multiline: true,
          full: true,
        },
      ],
      () => ({
        company: "",
        position: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
        order: (content.experience?.length || 0) + 1,
      }),
    );
  }

  if (activeTab === "skills") {
    return renderList(
      "skills",
      "Skills",
      [
        { key: "name", label: "Skill Name" },
        { key: "category", label: "Category" },
        { key: "level", label: "Level" },
      ],
      () => ({
        name: "",
        category: "",
        level: "",
        order: (content.skills?.length || 0) + 1,
      }),
    );
  }

  if (activeTab === "contact") {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Contact Information</h2>

        <Field
          label="Heading"
          control="heading" value={content.contact?.heading}
          onChange={(v) => updateGroup("contact", "heading", v)}
        />

        <Field
          label="Description"
          multiline
          control="description" value={content.contact?.description}
          onChange={(v) => updateGroup("contact", "description", v)}
        />

        <Field
          label="Email"
          type="email"
          control="email" value={content.contact?.email}
          onChange={(v) => updateGroup("contact", "email", v)}
        />

        <Field
          label="Location"
          control="location" value={content.contact?.location}
          onChange={(v) => updateGroup("contact", "location", v)}
        />

        <Field label="Phone number" type="tel" control="phone" value={content.contact?.phone} onChange={v=>updateGroup("contact","phone",v)} />
        <SocialEditor contact={content.contact} onChange={links=>updateGroup("contact","socialLinks",links)}/>
      </div>
    );
  }

  if (activeTab === "password") return <PasswordSettings />;
  if (activeTab === "visibility") return <SectionLayout {...{content,onChange}} />;

  if (activeTab === "appearance") {
    const colors = [
      ["ink", "Primary Text"],
      ["cream", "Background"],
      ["olive", "Secondary Color"],
      ["clay", "Accent Color"],
    ];

    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Appearance Settings</h2>
        <button
          type="button"
          className="rounded-xl bg-[#24251D] px-4 py-2 text-sm text-[#E8D7C5]"
          onClick={() => onChange({
            ...content,
            appearance: {
              ...content.appearance,
              ink: "#24251D",
              cream: "#E8D7C5",
              olive: "#737660",
              clay: "#B58D70",
            },
          })}
        >
          Restore reference colors
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {colors.map(([key, label]) => (
            <div
              key={key}
              className="rounded-2xl bg-white p-5 border border-[#24251D]/10"
            >
              <label className="block text-sm mb-3">{label}</label>

              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={content.appearance?.[key] || "#24251D"}
                  onChange={(e) =>
                    updateGroup("appearance", key, e.target.value)
                  }
                  className="h-12 w-14 cursor-pointer rounded-lg"
                />

                <span className="text-sm font-mono">
                  {content.appearance?.[key]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

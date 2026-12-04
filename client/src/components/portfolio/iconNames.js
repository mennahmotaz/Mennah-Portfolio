const serviceDefaults = ["ballpen", "vector-bezier-2", "player-play", "messages", "bulb"];
const focusLegacy = { cap: "school", people: "users" };

export const serviceIconName = (edit, index) =>
  edit.serviceIcons?.[index] || serviceDefaults[index % serviceDefaults.length];

export const focusIconName = (name) => focusLegacy[name] || name || "book";

export const labels = {
  hero: "Hero", about: "About", projects: "Projects", films: "Films",
  process: "Process", skills: "Skills", experience: "Experience",
  education: "Education", achievements: "Achievements", contact: "Contact",
};
export function sectionOrder(saved = []) {
  return [...new Set([...saved, ...Object.keys(labels)])].filter(key => Object.hasOwn(labels, key));
}
// Adjacent process, skills and experience share the original editorial band.
export function bands(order) {
  const groups = [];
  const related = ["process", "skills", "experience"];
  for (const key of order) {
    const previous = groups.at(-1);
    if (previous && related.includes(key) && related.includes(previous[0])
        && related.indexOf(key) > related.indexOf(previous.at(-1))) previous.push(key);
    else groups.push([key]);
  }
  return groups;
}

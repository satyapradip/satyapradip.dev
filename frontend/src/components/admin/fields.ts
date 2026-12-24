import type { Section } from "@/lib/sections";
export type Field = [
  key: string,
  label: string,
  kind?:
    | "text"
    | "long"
    | "lines"
    | "url"
    | "image"
    | "pdf"
    | "certificate"
    | "order"
    | "flag",
  required?: boolean,
];
export const labels: Record<Section, string> = {
  profile: "Profile & résumé",
  projects: "Projects",
  education: "Education",
  skills: "Skills",
  certifications: "Certificates",
  experience: "Experience",
};
export const fields: Record<Section, Field[]> = {
  profile: [
    ["resumeUrl", "Résumé link", "pdf", true],
    ["name", "Full name", "text", true],
    ["role", "Role", "text", true],
    ["tagline", "Homepage introduction", "long", true],
    ["bio", "About me", "long", true],
    ["photoUrl", "About page photo", "image"],
  ],
  projects: [
    ["title", "Project name", "text", true],
    ["subtitle", "Subtitle"],
    ["featured", "Feature on Home, Work and Résumé", "flag"],
    ["order", "Display order · lowest first", "order", true],
    ["description", "Overview", "long", true],
    ["imageUrl", "Project image", "image"],
    ["liveUrl", "Live site", "url"],
    ["githubUrl", "GitHub", "url"],
    ["techStack", "Tools", "lines"],
    ["features", "Highlights", "lines"],
    ["date", "Dates"],
    ["badge", "Label"],
    ["focus", "Case study heading"],
    ["detail", "Case study text", "long"],
    ["steps", "Workflow steps · Label | Description", "lines"],
    ["build", "Engineering notes", "long"],
  ],
  education: [
    ["institution", "Institution", "text", true],
    ["degree", "Degree or qualification", "text", true],
    ["period", "Dates"],
    ["cgpa", "Score · include SGPA, CGPA or %"],
    ["highlights", "Highlights", "lines"],
  ],
  certifications: [
    ["title", "Certificate name", "text", true],
    ["issuer", "Issued by"],
    ["credentialUrl", "Certificate image or credential link", "certificate"],
  ],
  skills: [
    ["title", "Skill group", "text", true],
    ["skills", "Skills", "lines", true],
  ],
  experience: [
    ["company", "Company", "text", true],
    ["role", "Position", "text", true],
    ["year", "Dates", "text", true],
    ["location", "Location"],
    ["highlights", "Highlights", "lines"],
    ["techStack", "Tools", "lines"],
    ["caseStudyUrl", "Case study", "url"],
  ],
};
export const endpoint = (section: Section) =>
  "/api/admin/" +
  (["education", "certifications"].includes(section)
    ? "academic?section=" + section
    : section);
export type Draft = Record<string, string>;
export type Item = Record<string, string | string[] | boolean | number>;
export function toDraft(item: Item) {
  return Object.fromEntries(
    Object.entries(item).map(([k, v]) => [
      k,
      Array.isArray(v) ? v.join("\n") : String(v),
    ]),
  ) as Draft;
}
export function fromDraft(section: Section, draft: Draft) {
  const item: Item = { id: draft.id };
  if (section === "skills") item.iconName = draft.iconName || "Code";
  for (const [key, , kind] of fields[section]) {
    const v = draft[key]?.trim() ?? "";
    item[key] =
      kind === "lines"
        ? v
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : kind === "flag"
          ? v === "true"
          : kind === "order"
            ? Number(v)
            : v;
  }
  return item;
}
export const title = (d: Draft) =>
  d.title || d.institution || d.company || d.name || "New entry";
export function uniqueID(d: Draft, rows: Item[]) {
  const slug =
    title(d)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 90) || "item";
  const ids = new Set(rows.map((r) => r.id));
  let id = slug;
  for (let n = 2; ids.has(id); n++) id = slug + "-" + n;
  return id;
}

import { z } from "zod";
import { validLink } from "./media";
const text = z.string().trim().max(300);
const title = text.min(1, "Enter a title or name.");
const copy = z.string().trim().max(6000);
const list = z.array(z.string().trim().min(1).max(1200)).max(100);
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,160}$/);
const link = z
  .string()
  .trim()
  .max(2048)
  .refine(validLink, "Use an HTTPS URL or a Google Drive file link.");
export const schemas = {
  profile: z.object({
    id,
    name: title,
    role: title,
    bio: copy.min(1),
    tagline: copy.min(1),
    resumeUrl: link.min(1),
    photoUrl: link,
  }),
  projects: z.object({
    id,
    title,
    subtitle: text,
    description: copy.min(1),
    badge: text,
    techStack: list,
    features: list,
    githubUrl: link,
    liveUrl: link,
    imageUrl: link,
    featured: z.boolean(),
    order: z.number().int().min(0).max(99999),
    date: text,
    focus: text,
    detail: copy,
    build: copy,
    steps: z
      .array(
        z
          .string()
          .trim()
          .regex(/^[^|]+\|.+$/, "Enter each step as Label | Description."),
      )
      .max(20),
  }),
  skills: z.object({
    id,
    title,
    iconName: text,
    skills: list.min(1, "Add at least one skill."),
  }),
  experience: z.object({
    id,
    company: title,
    role: title,
    location: text,
    year: title,
    highlights: list,
    techStack: list,
    caseStudyUrl: link,
  }),
  education: z.object({
    id,
    institution: title,
    degree: title,
    cgpa: text,
    period: text,
    highlights: list,
  }),
  certifications: z.object({ id, title, issuer: text, credentialUrl: link }),
};
export type Section = keyof typeof schemas;
export type Entry<K extends Section> = z.infer<(typeof schemas)[K]>;
export type Snapshot<K extends Section> = {
  revision: number;
  items: Entry<K>[];
};
export const sections = Object.keys(schemas) as Section[];
export const isSection = (key: string): key is Section =>
  Object.hasOwn(schemas, key);
export type PortfolioProject = Entry<"projects">;

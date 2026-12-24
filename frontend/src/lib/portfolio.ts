import { cache } from "react";
import { prisma } from "./prisma";
import {
  schemas,
  type Section,
  type Snapshot,
  type PortfolioProject,
} from "./sections";
import {
  publishedProfile,
  publishedExperience,
  publishedEducation,
  publishedCertifications,
  publishedSkills,
} from "./published";
import { personalData } from "@/constants/personal";
import { projectsData } from "@/constants/projects";
import { studies } from "@/components/signal/content";
import { educationList } from "@/constants/education";
import { certificationsData } from "@/constants/certifications";
import { skillsData } from "@/constants/skills";
import { experienceData } from "@/constants/experience";
import type { Project } from "@prisma/client";

function initialProjects(records: Project[]) {
  const saved = [...records];
  const projects: PortfolioProject[] = projectsData.map((p, i) => {
    const study = studies.find((s) => s.id === p.id);
    const index = saved.findIndex(
      (row) =>
        row.title === p.title ||
        (study && row.title.startsWith(p.title + " - ")) ||
        (p.githubUrl && p.githubUrl === row.githubUrl?.replace(/\.git$/, "")),
    );
    const old = index < 0 ? undefined : saved.splice(index, 1)[0];
    return {
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      badge: "",
      features: [],
      techStack: p.techStack,
      githubUrl: p.githubUrl || "",
      liveUrl: p.liveUrl || "",
      imageUrl: p.imageUrl || "",
      featured: !!study,
      order: i,
      date: study?.date ?? "",
      focus: study?.focus ?? "",
      detail: study?.detail ?? "",
      build: study?.build ?? "",
      steps: study?.steps.map((s) => s.join(" | ")) ?? [],
      ...(!study && old ? projectFields(old) : {}),
    };
  });
  for (const item of saved)
    projects.push({
      ...projectFields(item),
      id: item.id,
      order: projects.length,
      featured: false,
      date: "",
      focus: "",
      detail: "",
      build: "",
      steps: [],
    });
  return projects;
}
function projectFields(p: Project) {
  return {
    title: p.title,
    subtitle: p.subtitle,
    description: p.description,
    badge: p.badge ?? "",
    techStack: p.techStack,
    features: p.features,
    liveUrl: p.liveUrl ?? "",
    githubUrl: p.githubUrl?.replace(/\.git$/, "") ?? "",
    imageUrl: p.imageUrl ?? "",
  };
}

// Only consult older collections until the owner first publishes that section.
// A saved empty list is intentional. Reads must never seed or modify collections.
async function initial(key: Section, offline = false) {
  switch (key) {
    case "profile": {
      const row = offline ? null : await prisma.profile.findFirst();
      const profile = row
        ? publishedProfile(row)
        : {
            ...personalData,
            photoUrl: "/signal/satyapradip.jpeg",
            resumeUrl: personalData.contact.resumeUrl,
          };
      return [{ ...profile, id: "profile" }];
    }
    case "projects":
      return initialProjects(
        offline
          ? []
          : await prisma.project.findMany({ orderBy: { order: "asc" } }),
      );
    case "education": {
      const rows = offline ? [] : await prisma.education.findMany();
      return (rows.length ? publishedEducation(rows) : educationList).map(
        (e, i) => ({
          ...e,
          id: "id" in e ? e.id : "education-" + i,
          highlights: e.highlights ?? [],
        }),
      );
    }
    case "certifications": {
      const rows = offline ? [] : await prisma.certification.findMany();
      return (
        rows.length ? publishedCertifications(rows) : certificationsData
      ).map((c) => ({ ...c, credentialUrl: c.credentialUrl ?? "" }));
    }
    case "experience": {
      const rows = offline ? [] : await prisma.experience.findMany();
      return (rows.length ? publishedExperience(rows) : experienceData).map(
        (e) => ({ ...e, caseStudyUrl: e.caseStudyUrl ?? "" }),
      );
    }
    case "skills": {
      const rows = offline ? [] : await prisma.skillCategory.findMany();
      return (rows.length ? publishedSkills(rows) : skillsData).map((s, i) => ({
        ...s,
        id: "id" in s ? s.id : "skills-" + i,
        iconName: s.iconName ?? "Code",
      }));
    }
  }
}
function parsed<K extends Section>(
  key: K,
  items: unknown,
  revision: number,
): Snapshot<K> {
  const data = schemas[key].array().parse(items) as Snapshot<K>["items"];
  return { revision, items: data };
}
export async function snapshot<K extends Section>(key: K) {
  const doc = await prisma.portfolioSection.findUnique({ where: { id: key } });
  return doc
    ? parsed(key, doc.items, doc.revision)
    : parsed(key, await initial(key), 0);
}
export const published = cache(async <K extends Section>(key: K) => {
  try {
    return (await snapshot(key)).items;
  } catch {
    console.warn("Serving bundled portfolio section", key);
    return parsed(key, await initial(key, true), 0).items;
  }
});
export async function publish(key: Section, revision: number, items: unknown) {
  const result = schemas[key].array().max(250).safeParse(items);
  if (!result.success) {
    const issue = result.error.issues[0];
    return {
      status: 400,
      error: issue.path.join(" · ") + " — " + issue.message,
    };
  }
  const data = result.data;
  if (
    (key === "profile" && (data.length !== 1 || data[0].id !== "profile")) ||
    new Set(data.map((x) => x.id)).size !== data.length
  )
    return { status: 400, error: "Check for duplicate or missing entries." };
  if (Buffer.byteLength(JSON.stringify(data)) > 2000000)
    return {
      status: 400,
      error: "Section too large. Please use shorter descriptions.",
    };
  if (key === "projects")
    (data as PortfolioProject[]).sort((a, b) => a.order - b.order);
  const conflict = {
    status: 409,
    error:
      "This section changed in another tab. Reload before publishing to avoid overwriting it.",
  };
  if (revision === 0) {
    try {
      await prisma.portfolioSection.create({
        data: { id: key, revision: 1, items: data },
      });
    } catch (e) {
      if (e instanceof Error && "code" in e && e.code === "P2002")
        return conflict;
      throw e;
    }
  } else {
    const updated = await prisma.portfolioSection.updateMany({
      where: { id: key, revision },
      data: { revision: { increment: 1 }, items: data },
    });
    if (!updated.count) return conflict;
  }
  return { status: 200, revision: revision + 1, items: data };
}

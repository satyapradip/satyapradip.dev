import type { Project } from "@/types";
import { archive, studies } from "../components/signal/content";
import { personalData } from "./personal";

export const projectsData: Project[] = [
  ...studies.map((p, order) => ({
    id: p.id,
    title: p.name,
    subtitle: p.field,
    description: p.intro,
    techStack: p.tech.split(", "),
    features: p.steps.map(([name]) => name),
    githubUrl: p.repo,
    liveUrl: p.live,
    caseStudyUrl: "/work/" + p.id,
    imageUrl: "/signal/" + p.image,
    featured: true,
    order,
  })),
  ...archive.map(([title, subtitle, path, stack], i) => ({
    id: path,
    title,
    subtitle,
    description: subtitle,
    techStack: stack.split(", "),
    githubUrl: personalData.contact.github + "/" + path,
    features: [],
    featured: false,
    order: i + studies.length,
  })),
];
export const projects = projectsData;

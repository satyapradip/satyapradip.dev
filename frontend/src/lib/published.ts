import type {
  Education,
  Certification,
  Experience,
  Profile,
  SkillCategory,
} from "@prisma/client";
import { certificationsData } from "@/constants/certifications";
import { educationData, schools } from "@/constants/education";
import { experienceData } from "@/constants/experience";
import { personalData } from "@/constants/personal";
import { skillsData } from "@/constants/skills";

// Upgrade only the superseded seed values on read. No destructive production reseed.
// Keep database IDs and pass subsequent edits through to the public and admin views.
export function publishedProfile(profile: Profile) {
  const previous =
    profile.updatedAt.getTime() === Date.parse("2026-11-29T18:12:24.481Z");
  if (!previous) return profile;
  return {
    ...profile,
    name: personalData.name,
    role: personalData.role,
    bio: personalData.bio,
    tagline: personalData.tagline,
    photoUrl: "/signal/satyapradip.jpeg",
    resumeUrl: personalData.contact.resumeUrl,
  };
}

export function publishedExperience(list: Experience[]) {
  return list.map((item) =>
    item.company === "The Corporate Pot" &&
    item.year === "2026" &&
    item.highlights[0]?.startsWith("Engineered MERN stack")
      ? { ...item, ...experienceData[0], id: item.id }
      : item,
  );
}

export function publishedEducation(list: Education[]) {
  const current = list.map((item) =>
    item.institution === "Brainware University" && item.cgpa === "9.29"
      ? { ...item, ...educationData }
      : item,
  );
  return [
    ...current,
    ...schools.filter(
      (s) => !current.some((e) => e.institution === s.institution),
    ),
  ];
}

export function publishedCertifications(list: Certification[]) {
  const previous = [
    "OCI AI Foundations Certified",
    "Samsung Innovation Campus — AI Certification",
    "Python + Data Structures & Algorithms",
    "Advanced Software Engineering",
  ];
  return list.map((item) => {
    const index = previous.indexOf(item.title);
    if (index === -1 || item.credentialUrl) return item;
    return { ...item, ...certificationsData[index], id: item.id };
  });
}

export function publishedSkills(list: SkillCategory[]) {
  const previous: Record<string, string> = {
    Backend: "Node.js|Express.js|REST APIs|JWT|Security & Helmet",
    Frontend:
      "React 19|Next.js 16|TypeScript|Tailwind CSS v4|Redux Toolkit|Responsive UI",
    Database: "MongoDB|PostgreSQL|Supabase|Mongoose|Schema Design",
    "Developer Tools":
      "Git & GitHub|Docker|Postman|VS Code|npm / npx|Vercel|Google Antigravity|Cursor|Claude Code",
    "AI & ML":
      "Gemini API|OpenAI API|Prompt Engineering|AI Pipelines|LLM Integration",
  };
  const old =
    list.length === Object.keys(previous).length &&
    list.every((cat) => previous[cat.title] === cat.skills.join("|"));
  return old ? skillsData : list;
}

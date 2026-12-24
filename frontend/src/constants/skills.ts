import type { SkillCategory } from "@/types";
export const skillsData: SkillCategory[] = [
  {
    title: "Languages",
    iconName: "Code",
    skills: ["JavaScript (ES6+)", "TypeScript", "Python", "SQL", "HTML", "CSS"],
  },
  {
    title: "Frontend",
    iconName: "Layout",
    skills: ["React.js", "Next.js", "Redux", "Tailwind CSS"],
  },
  {
    title: "Backend",
    iconName: "Server",
    skills: [
      "Node.js",
      "Express.js",
      "FastAPI",
      "REST APIs",
      "JWT authentication",
      "OAuth 2.0",
      "NextAuth",
      "Socket.IO",
    ],
  },
  {
    title: "Databases",
    iconName: "Database",
    skills: [
      "MongoDB",
      "PostgreSQL (PostGIS)",
      "SQLite",
      "SQLAlchemy",
      "Redis",
    ],
  },
  {
    title: "Tools",
    iconName: "Wrench",
    skills: [
      "Git",
      "GitHub",
      "Postman",
      "llama.cpp",
      "Gemini API",
      "Sarvam AI",
      "Cloudinary",
    ],
  },
  {
    title: "Core concepts",
    iconName: "Book",
    skills: [
      "Data structures and algorithms",
      "OOP",
      "REST API design",
      "Responsive web design",
      "Agile methodology",
    ],
  },
];
export const skillCategories = skillsData;

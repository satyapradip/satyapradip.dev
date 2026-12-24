import { published } from "@/lib/portfolio";
import { personalData } from "@/constants/personal";
export const dynamic = "force-dynamic";
export async function GET() {
  const [projects, skills, edu, certs] = await Promise.all([
    published("projects"),
    published("skills"),
    published("education"),
    published("certifications"),
  ]);
  return Response.json(
    {
      success: true,
      stats: {
        experienceYears: personalData.stats.experienceYears,
        projectsCompleted: projects.length,
        technologiesCount: skills.reduce((n, c) => n + c.skills.length, 0),
        score: edu[0]?.cgpa ?? "",
        totalAcademic: edu.length + certs.length,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

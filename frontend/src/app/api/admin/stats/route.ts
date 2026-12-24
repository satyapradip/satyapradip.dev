import { snapshot } from "@/lib/portfolio";
import { requireOwner, problem } from "@/lib/owner";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  try {
    const [projects, skills, education, certs, experience, unread] =
      await Promise.all([
        snapshot("projects"),
        snapshot("skills"),
        snapshot("education"),
        snapshot("certifications"),
        snapshot("experience"),
        prisma.message.count({ where: { read: false } }),
      ]);
    return Response.json(
      {
        success: true,
        stats: {
          projects: projects.items.length,
          featured: projects.items.filter((p) => p.featured).length,
          skills: skills.items.reduce((n, s) => n + s.skills.length, 0),
          education: education.items.length,
          certifications: certs.items.length,
          experience: experience.items.length,
          messages: unread,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return problem("Could not connect to the portfolio database.", 503);
  }
}

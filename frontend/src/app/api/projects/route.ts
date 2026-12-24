import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { projectsData } from "@/constants/projects";

export const dynamic = "force-dynamic";
export async function GET() {
  const stored = await prisma.project
    .findMany({ orderBy: { order: "asc" } })
    .catch(() => []);
  const featured = projectsData.filter((p) => p.featured);
  const projects = stored.length
    ? [
        ...featured,
        ...stored
          .filter(
            (item) =>
              !featured.some((p) =>
                item.title.toLowerCase().startsWith(p.title.toLowerCase()),
              ),
          )
          .map((p) => ({ ...p, featured: false })),
      ]
    : projectsData;
  return NextResponse.json(
    { success: true, projects },
    { headers: { "Cache-Control": "no-store" } },
  );
}

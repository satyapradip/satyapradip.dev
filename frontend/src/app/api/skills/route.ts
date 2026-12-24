import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishedSkills } from "@/lib/published";
import { skillsData } from "@/constants/skills";

export const dynamic = "force-dynamic";
export async function GET() {
  const list = await prisma.skillCategory.findMany().catch(() => []);
  return NextResponse.json(
    {
      success: true,
      skillCategories: list.length ? publishedSkills(list) : skillsData,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

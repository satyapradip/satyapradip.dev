import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishedExperience } from "@/lib/published";
import { experienceData } from "@/constants/experience";

export const dynamic = "force-dynamic";
export async function GET() {
  const list = await prisma.experience.findMany().catch(() => []);
  return NextResponse.json(
    {
      success: true,
      experiences: list.length ? publishedExperience(list) : experienceData,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

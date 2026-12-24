import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishedEducation, publishedCertifications } from "@/lib/published";
import { educationList } from "@/constants/education";
import { certificationsData } from "@/constants/certifications";

export const dynamic = "force-dynamic";

export async function GET() {
  const [education, certs] = await Promise.all([
    prisma.education.findMany().catch(() => []),
    prisma.certification.findMany().catch(() => []),
  ]);
  return NextResponse.json(
    {
      success: true,
      education: education.length
        ? publishedEducation(education)
        : educationList,
      certifications: certs.length
        ? publishedCertifications(certs)
        : certificationsData,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { projectsData } from "@/constants/projects";
import { skillsData } from "@/constants/skills";
import { educationData } from "@/constants/education";
import { certificationsData } from "@/constants/certifications";
import { personalData } from "@/constants/personal";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const [projectCount, skillCats, eduList, certCount] = await Promise.all([
      prisma.project.count().catch(() => 0),
      prisma.skillCategory.findMany().catch(() => []),
      prisma.education.findMany().catch(() => []),
      prisma.certification.count().catch(() => 0),
    ]);

    const totalProjects = projectCount > 0 ? projectCount : projectsData.length;
    
    let totalSkills = 0;
    if (skillCats && skillCats.length > 0) {
      totalSkills = skillCats.reduce((acc, cat) => acc + (cat.skills ? cat.skills.length : 0), 0);
    } else {
      totalSkills = skillsData.reduce((acc, cat) => acc + cat.skills.length, 0);
    }

    const score = eduList[0]?.cgpa === "9.29" ? educationData.cgpa : eduList[0]?.cgpa || educationData.cgpa;

    return NextResponse.json(
      {
        success: true,
        stats: {
          experienceYears: personalData.stats.experienceYears,
          projectsCompleted: totalProjects,
          technologiesCount: totalSkills,
          score,
          totalAcademic: (eduList?.length || 1) + (certCount > 0 ? certCount : certificationsData.length),
        },
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json(
      {
        success: true,
        stats: {
          experienceYears: personalData.stats.experienceYears,
          projectsCompleted: projectsData.length,
          technologiesCount: skillsData.reduce((acc, cat) => acc + cat.skills.length, 0),
          score: educationData.cgpa,
          totalAcademic: 1 + certificationsData.length,
        },
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}

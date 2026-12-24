import { ProjectImage } from "@/components/signal/Projects";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { published } from "@/lib/portfolio";
export const dynamic = "force-dynamic";
import { Title, Connect } from "@/components/signal/shared";
import { Archive } from "@/components/signal/Projects";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Work",
  "/work",
  "Explore SafarAI, DeskLoom and Panchayat, plus my public GitHub projects.",
);
export default async function Work() {
  const projects = await published("projects");
  return (
    <>
      <div className="mast">
        <Title>Work</Title>
        <a href="#archive" className="line">
          Project archive
        </a>
      </div>
      {projects
        .filter((p) => p.featured)
        .map((p, i) => (
          <Link key={p.id} href={"/work/" + p.id} className="spread">
            <div>
              <h2>{p.title}</h2>
              <p>{p.subtitle}</p>
              <span className="line">
                View case study <ArrowUpRight className="arrow" />
              </span>
            </div>
            <ProjectImage project={p} eager={i === 0} />
          </Link>
        ))}
      <Archive projects={projects.filter((p) => !p.featured)} />
      <Connect />
    </>
  );
}

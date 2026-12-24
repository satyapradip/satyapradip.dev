import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Block, Title, Connect } from "@/components/signal/shared";
import {
  Skills,
  Experience,
  Qualifications,
  ResumeLinks,
} from "@/components/signal/Profile";
import { published } from "@/lib/portfolio";
export const dynamic = "force-dynamic";
import { personalData as me } from "@/constants/personal";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Résumé",
  "/resume",
  "My work at The Corporate Pot, projects, education and certifications.",
);
export default async function Resume() {
  const [[profile], projects, skills, education, certifications, experience] =
    await Promise.all([
      published("profile"),
      published("projects"),
      published("skills"),
      published("education"),
      published("certifications"),
      published("experience"),
    ]);
  return (
    <>
      <div className="mast">
        <Title>Résumé</Title>
        <ResumeLinks url={profile.resumeUrl} />
      </div>
      <div className="identity">
        <strong>{profile.name}</strong>
        <span>{profile.role}</span>
        <span>Kolkata, India</span>
        <a className="line" href={"mailto:" + me.contact.email}>
          {me.contact.email}
        </a>
      </div>
      {!!experience.length && (
        <Block title="Experience" id="experience">
          <Experience items={experience} />
        </Block>
      )}
      {projects.some((p) => p.featured) && (
        <Block title="Projects">
          {projects
            .filter((p) => p.featured)
            .map((p) => (
              <Link key={p.id} className="record" href={"/work/" + p.id}>
                <strong>{p.title}</strong>
                <span>
                  {p.subtitle}
                  <br />
                  <small>{p.date}</small>
                </span>
                <ArrowUpRight className="arrow" />
              </Link>
            ))}
        </Block>
      )}
      {!!skills.length && (
        <Block title="Technical skills">
          <Skills items={skills} />
        </Block>
      )}
      <Qualifications education={education} certifications={certifications} />
      <Connect />
    </>
  );
}

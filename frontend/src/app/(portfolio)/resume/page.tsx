import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Block, Title, Connect } from "@/components/signal/shared";
import {
  Skills,
  Experience,
  Qualifications,
  ResumeLinks,
} from "@/components/signal/Profile";
import { studies } from "@/components/signal/content";
import { personalData as me } from "@/constants/personal";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Résumé",
  "/resume",
  "My work at The Corporate Pot, projects, education and certifications.",
);
export default function Resume() {
  return (
    <>
      <div className="mast">
        <Title>Résumé</Title>
        <ResumeLinks />
      </div>
      <div className="identity">
        <strong>{me.name}</strong>
        <span>{me.role}</span>
        <span>Kolkata, India</span>
        <a className="line" href={"mailto:" + me.contact.email}>
          {me.contact.email}
        </a>
      </div>
      <Block title="Experience" id="experience">
        <Experience />
      </Block>
      <Block title="Projects">
        {studies.map((p) => (
          <Link key={p.id} className="record" href={"/work/" + p.id}>
            <strong>{p.name}</strong>
            <span>
              {p.field}
              <br />
              <small>{p.date}</small>
            </span>
            <ArrowUpRight className="arrow" />
          </Link>
        ))}
      </Block>
      <Block title="Technical skills">
        <Skills />
      </Block>
      <Qualifications />
      <Connect />
    </>
  );
}

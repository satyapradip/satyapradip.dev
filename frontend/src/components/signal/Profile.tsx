"use client";

import Link from "next/link";
import { personalData as me } from "@/constants/personal";
import type { Entry } from "@/lib/sections";
import { imageSource } from "@/lib/media";
import { Block, Row, External, Wave } from "./shared";
import { Portrait } from "./Motion";
import Image from "next/image";
export function HeroText({ profile }: { profile: Entry<"profile"> }) {
  const [first, ...rest] = (profile?.name || me.name).trim().split(/\s+/);
  return (
    <div className="heroText">
      <h1>
        {first}
        {rest.length > 0 && (
          <>
            <br />
            {rest.join(" ")}
          </>
        )}
        <i className="stop" />
      </h1>
      <p>{profile?.role || me.role}</p>
      <small>{me.contact.location}</small>
      <Link href="/work" className="btn">
        View projects
      </Link>
    </div>
  );
}
export function AboutPhoto({ photo }: { photo: string }) {
  const replacement = photo && photo !== "/signal/satyapradip.jpeg";
  return (
    <div className="profile">
      {photo && replacement ? (
        <Image
          src={imageSource(photo)}
          unoptimized
          alt={me.name}
          width={1122}
          height={1402}
        />
      ) : (
        <Portrait about />
      )}
      <Wave />
    </div>
  );
}
export function ResumeLinks({ url }: { url: string }) {
  return (
    <div className="actions">
      {url?.startsWith("https://") ? (
        <External href={url} primary>
          Open résumé
        </External>
      ) : (
        <a className="btn" href={url} download="Satyapradip-Das.pdf">
          Download PDF
        </a>
      )}
      <button className="line" onClick={() => window.print()}>
        Print this page
      </button>
    </div>
  );
}
export function Skills({ items }: { items: Entry<"skills">[] }) {
  return items.map((cat) => (
    <Row key={cat.id} title={cat.title}>
      <p>{cat.skills.join(", ")}</p>
    </Row>
  ));
}
export function Experience({ items }: { items: Entry<"experience">[] }) {
  return items.map((exp) => (
    <Row key={exp.id} title={exp.company}>
      <p>
        {exp.role}
        {exp.location && ", " + exp.location}
        <br />
        {exp.year}
      </p>
      <ul>
        {exp.highlights.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {!!exp.techStack.length && <p>{exp.techStack.join(", ")}</p>}
      {exp.caseStudyUrl?.startsWith("https://") && (
        <External href={exp.caseStudyUrl}>Case study</External>
      )}
    </Row>
  ));
}
export function Qualifications({
  education,
  certifications,
}: {
  education: Entry<"education">[];
  certifications: Entry<"certifications">[];
}) {
  return (
    <>
      {!!education.length && (
        <Block title="Education" id="education">
          {education.map((e) => (
            <Row key={e.id} title={e.institution}>
              <p>
                {e.degree}
                <br />
                {e.period}
                <br />
                {e.cgpa}
              </p>
              {e.highlights?.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </Row>
          ))}
        </Block>
      )}
      {!!certifications.length && (
        <Block title="Certifications">
          {certifications.map((c) => (
            <Row key={c.id} title={c.title}>
              {c.issuer && <p>{c.issuer}</p>}
              {c.credentialUrl?.startsWith("https://") && (
                <External href={c.credentialUrl}>View certificate</External>
              )}
            </Row>
          ))}
        </Block>
      )}
    </>
  );
}

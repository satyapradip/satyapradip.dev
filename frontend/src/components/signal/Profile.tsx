"use client";

import Link from "next/link";
import { personalData as me } from "@/constants/personal";
import { educationList } from "@/constants/education";
import { experienceData } from "@/constants/experience";
import { certificationsData } from "@/constants/certifications";
import { skillsData } from "@/constants/skills";
import { Block, Row, External, Wave } from "./shared";
import { Portrait } from "./Motion";
import Image from "next/image";
import { useContent } from "./useContent";

type Profile = {
  profile: {
    name: string;
    role: string;
    bio: string;
    resumeUrl: string;
    photoUrl: string;
  };
};
function useProfile() {
  return useContent<Profile>("profile")?.profile;
}
export function HeroText() {
  const profile = useProfile();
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
export function Bio() {
  const profile = useProfile();
  return <p>{profile?.bio || me.bio}</p>;
}
export function AboutPhoto() {
  const photo = useProfile()?.photoUrl;
  const replacement =
    photo?.startsWith("https://res.cloudinary.com/") ||
    photo?.startsWith("/uploads/");
  return (
    <div className="profile">
      {photo && replacement ? (
        <Image src={photo} alt={me.name} width={1122} height={1402} />
      ) : (
        <Portrait about />
      )}
      <Wave />
    </div>
  );
}
export function ResumeLinks() {
  const url = useProfile()?.resumeUrl;
  return (
    <div className="actions">
      {url?.startsWith("https://") ? (
        <External href={url} primary>
          Open résumé
        </External>
      ) : (
        <a
          className="btn"
          href={me.contact.resumeUrl}
          download="Satyapradip-Das.pdf"
        >
          Download PDF
        </a>
      )}
      <button className="line" onClick={() => window.print()}>
        Print this page
      </button>
    </div>
  );
}
export function Skills() {
  const data = useContent<{ skillCategories: typeof skillsData }>("skills");
  return (data?.skillCategories || skillsData).map((cat) => (
    <Row key={cat.title} title={cat.title}>
      <p>{cat.skills.join(", ")}</p>
    </Row>
  ));
}
export function Experience() {
  const data = useContent<{ experiences: typeof experienceData }>("experience");
  return (data?.experiences || experienceData).map((exp) => (
    <Row key={exp.id} title={exp.company}>
      <p>
        {exp.role}, {exp.location}
        <br />
        {exp.year}
      </p>
      <ul>
        {exp.highlights.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {exp.caseStudyUrl?.startsWith("https://") && (
        <External href={exp.caseStudyUrl}>Case study</External>
      )}
    </Row>
  ));
}
export function Qualifications() {
  const data = useContent<{
    education: typeof educationList;
    certifications: typeof certificationsData;
  }>("academic");
  return (
    <>
      <Block title="Education" id="education">
        {(data?.education || educationList).map((e) => (
          <Row key={e.institution + e.degree} title={e.institution}>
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
      <Block title="Certifications">
        {(data?.certifications || certificationsData).map((c) => (
          <Row key={c.id} title={c.title}>
            {c.issuer && <p>{c.issuer}</p>}
            {c.credentialUrl?.startsWith("https://") && (
              <External href={c.credentialUrl}>View credential</External>
            )}
          </Row>
        ))}
      </Block>
    </>
  );
}

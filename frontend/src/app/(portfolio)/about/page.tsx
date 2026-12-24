import { published } from "@/lib/portfolio";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { Block, Title, Connect, External } from "@/components/signal/shared";
import { processSteps } from "@/components/signal/content";
import { Skills, AboutPhoto } from "@/components/signal/Profile";
import { personalData } from "@/constants/personal";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("About", "/about", personalData.bio);
export default async function About() {
  const [[profile], skills] = await Promise.all([
    published("profile"),
    published("skills"),
  ]);
  const { github } = personalData.contact;
  return (
    <>
      <section className="bio">
        <div>
          <Title>About me</Title>
          <p className="lead">
            I’m {profile.name}, a {profile.role.toLowerCase()} based in Kolkata,
            India.
          </p>
          <p>{profile.bio}</p>
          <div className="actions">
            <Link href="/resume" className="btn">
              View résumé
            </Link>
            <External href={github}>GitHub</External>
          </div>
        </div>
        <AboutPhoto photo={profile.photoUrl} />
      </section>
      {!!skills.length && (
        <Block title="My skills" id="skills">
          <Skills items={skills} />
        </Block>
      )}
      <Block title="How I work" id="process">
        {processSteps.map(([label, desc], i) => (
          <details key={label} open={i === 0}>
            <summary>{label}</summary>
            <p>{desc}</p>
          </details>
        ))}
      </Block>
      <Block title="GitHub activity">
        <div className="stats">
          <div>
            <b>23</b>Public repositories
          </div>
          <div>
            <b>1,303</b>Commits
          </div>
        </div>
        <p>My GitHub profile in December 2026</p>
        <div className="actions">
          <External href={github}>View activity</External>
        </div>
      </Block>
      <Connect />
    </>
  );
}

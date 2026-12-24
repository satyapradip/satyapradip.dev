import Link from "next/link";
import { Shell } from "@/components/signal/Shell";
import { Block, Connect, Wave } from "@/components/signal/shared";
import { HeroText } from "@/components/signal/Profile";
import { Portrait } from "@/components/signal/Motion";
import { published } from "@/lib/portfolio";
export const dynamic = "force-dynamic";

export default async function Home() {
  const [[profile], projects] = await Promise.all([
    published("profile"),
    published("projects"),
  ]);
  return (
    <Shell>
      <section className="hero">
        <HeroText profile={profile} />
        <Portrait />
      </section>
      <section aria-label="Featured work" id="projects">
        {projects
          .filter((p) => p.featured)
          .map((p) => (
            <Link key={p.id} href={"/work/" + p.id} className="track">
              <strong>{p.title}</strong>
              <Wave />
              <span className="line">Explore project</span>
            </Link>
          ))}
      </section>
      <Block title="About me">
        <p className="lead">{profile.tagline}</p>
        <div className="actions">
          <Link className="line" href="/about">
            More about me
          </Link>
          <Link className="line" href="/resume">
            Résumé
          </Link>
        </div>
      </Block>
      <Connect />
    </Shell>
  );
}

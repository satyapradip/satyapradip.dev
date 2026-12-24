import Link from "next/link";
import { Shell } from "@/components/signal/Shell";
import { Block, Connect, Wave } from "@/components/signal/shared";
import { HeroText } from "@/components/signal/Profile";
import { Portrait } from "@/components/signal/Motion";
import { studies } from "@/components/signal/content";

export default function Home() {
  return (
    <Shell>
      <section className="hero">
        <HeroText />
        <Portrait />
      </section>
      <section aria-label="Featured work" id="projects">
        {studies.map((p) => (
          <Link key={p.id} href={"/work/" + p.id} className="track">
            <strong>{p.name}</strong>
            <Wave />
            <span className="line">Explore project</span>
          </Link>
        ))}
      </section>
      <Block title="About me">
        <p className="lead">
          I build web apps in Kolkata. My recent work includes an EV trip
          planner, a local AI workspace and a way to report village issues by
          voice.
        </p>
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

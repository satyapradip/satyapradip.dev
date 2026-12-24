import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { studies } from "@/components/signal/content";
import { Block, Title, External } from "@/components/signal/shared";
import { Screenshot, Steps } from "@/components/signal/Projects";
import { pageMeta } from "@/lib/site";

export function generateStaticParams() {
  return studies.map((p) => ({ slug: p.id }));
}
export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
async function study({ params }: Props) {
  const { slug } = await params;
  return studies.find((p) => p.id === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await study(props);
  const meta = pageMeta(p.name, "/work/" + p.id, p.intro);
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: ["/signal/" + p.image] },
  };
}
export default async function CaseStudy(props: Props) {
  const p = await study(props);
  const next = studies[(studies.indexOf(p) + 1) % studies.length];
  return (
    <>
      <div className="crumbs">
        <Link href="/work" className="line">
          All work
        </Link>
        <span>{p.field}</span>
      </div>
      <section className="feature">
        <div>
          <Title>{p.name}</Title>
          <p className="lead">{p.intro}</p>
          <small>{p.date}</small>
          <div className="actions">
            {p.live && (
              <External href={p.live} primary>
                Open project
              </External>
            )}
            {p.repo && <External href={p.repo}>GitHub</External>}
          </div>
        </div>
        <Screenshot project={p} />
      </section>
      <Block title={p.focus}>
        <p className="lead">{p.detail}</p>
        <Steps key={p.id} steps={p.steps} />
      </Block>
      <Block title={p.id === "deskloom" ? "Query performance" : "Engineering"}>
        <p>{p.build}</p>
        {p.id === "deskloom" && (
          <div className="chart" aria-label="Median dashboard read time">
            <b>Before / 190 ms</b>
            <i />
            <b>After / 9 ms</b>
            <i />
          </div>
        )}
        <h3 className="tools">Tools</h3>
        <p>{p.tech}</p>
      </Block>
      <Link className="cta" href={"/work/" + next.id}>
        <span>
          <small>Next project</small>
          {next.name}
        </span>
        <ArrowUpRight className="arrow" />
      </Link>
    </>
  );
}

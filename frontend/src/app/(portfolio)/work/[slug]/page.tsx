import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { published } from "@/lib/portfolio";
import { Block, Title, External } from "@/components/signal/shared";
import { Screenshot, Steps } from "@/components/signal/Projects";
import { pageMeta } from "@/lib/site";
import { imageSource } from "@/lib/media";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function study({ params }: Props) {
  const { slug } = await params;
  const list = await published("projects");
  const p = list.find((item) => item.id === slug) ?? notFound();
  const group = list.filter((item) => item.featured === p.featured);
  return {
    p,
    next:
      group.length > 1 ? group[(group.indexOf(p) + 1) % group.length] : null,
  };
}
export async function generateMetadata(props: Props) {
  const { p } = await study(props);
  const meta = pageMeta(p.title, "/work/" + p.id, p.description);
  return p.imageUrl
    ? {
        ...meta,
        openGraph: { ...meta.openGraph, images: [imageSource(p.imageUrl)] },
      }
    : meta;
}
export default async function CaseStudy(props: Props) {
  const { p, next } = await study(props);
  const benchmark = p.id === "deskloom" && p.build.includes("190 ms to 9 ms");
  const steps = p.steps.map((step) => [
    step.slice(0, step.indexOf("|")).trim(),
    step.slice(step.indexOf("|") + 1).trim(),
  ]);
  return (
    <>
      <div className="crumbs">
        <Link href="/work" className="line">
          All work
        </Link>
        <span>{p.subtitle}</span>
      </div>
      <section className="feature">
        <div>
          <Title>{p.title}</Title>
          <p className="lead">{p.description}</p>
          <small>{[p.date, p.badge].filter(Boolean).join(" · ")}</small>
          <div className="actions">
            {p.liveUrl && (
              <External href={p.liveUrl} primary>
                Open project
              </External>
            )}
            {p.githubUrl && <External href={p.githubUrl}>GitHub</External>}
          </div>
        </div>
        {p.imageUrl ? (
          <Screenshot project={p} />
        ) : (
          <span className="project-type">{p.subtitle || p.title}</span>
        )}
      </section>
      {(p.focus || p.detail || steps.length > 0 || p.features.length > 0) && (
        <Block title={p.focus || "Highlights"}>
          {p.detail && <p className="lead">{p.detail}</p>}
          {steps.length > 0 && <Steps key={p.id} steps={steps} />}
          {p.features.map((feature, i) => (
            <p key={i}>{feature}</p>
          ))}
        </Block>
      )}
      {(p.build || p.techStack.length > 0) && (
        <Block
          title={
            benchmark ? "Query performance" : p.build ? "Engineering" : "Tools"
          }
        >
          {p.build && <p>{p.build}</p>}
          {benchmark && (
            <div className="chart" aria-label="Median dashboard read time">
              <b>Before / 190 ms</b>
              <i />
              <b>After / 9 ms</b>
              <i />
            </div>
          )}
          {p.build && p.techStack.length > 0 && (
            <h3 className="tools">Tools</h3>
          )}
          <p>{p.techStack.join(", ")}</p>
        </Block>
      )}
      {next ? (
        <Link className="cta" href={"/work/" + next.id}>
          <span>
            <small>Next project</small>
            {next.title}
          </span>
          <ArrowUpRight className="arrow" />
        </Link>
      ) : (
        <Link className="cta" href="/work">
          All work <ArrowUpRight className="arrow" />
        </Link>
      )}
    </>
  );
}

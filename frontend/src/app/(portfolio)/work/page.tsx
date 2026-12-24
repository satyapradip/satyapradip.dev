import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { studies } from "@/components/signal/content";
import { Title, Connect } from "@/components/signal/shared";
import { Archive } from "@/components/signal/Projects";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Work",
  "/work",
  "Explore SafarAI, DeskLoom and Panchayat, plus my public GitHub projects.",
);
export default function Work() {
  return (
    <>
      <div className="mast">
        <Title>Work</Title>
        <a href="#archive" className="line">
          Project archive
        </a>
      </div>
      {studies.map((p, i) => (
        <Link key={p.id} href={"/work/" + p.id} className="spread">
          <div>
            <h2>{p.name}</h2>
            <p>{p.field}</p>
            <span className="line">
              View case study <ArrowUpRight className="arrow" />
            </span>
          </div>
          <Image
            src={"/signal/" + p.image}
            alt={p.alt}
            width={1440}
            height={900}
            loading={i === 0 ? "eager" : "lazy"}
            sizes="(max-width:760px) 90vw, 52vw"
          />
        </Link>
      ))}
      <Archive />
      <Connect />
    </>
  );
}

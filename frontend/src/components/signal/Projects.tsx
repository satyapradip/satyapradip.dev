"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { PortfolioProject } from "@/lib/sections";
import { imageSource } from "@/lib/media";
import { personalData } from "@/constants/personal";
import { External } from "./shared";
export function ProjectImage({
  project: p,
  eager = false,
  zoom = false,
}: {
  project: PortfolioProject;
  eager?: boolean;
  zoom?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!p.imageUrl || failed)
    return <span className="project-type">{p.badge || p.title}</span>;
  return (
    <Image
      src={imageSource(p.imageUrl)}
      alt={p.title + " screenshot"}
      onError={() => setFailed(true)}
      width={1440}
      height={900}
      loading={eager ? "eager" : "lazy"}
      unoptimized={zoom || p.imageUrl.startsWith("https:")}
      sizes="(max-width:760px) 90vw, 52vw"
    />
  );
}

export function Screenshot({ project: p }: { project: PortfolioProject }) {
  const zoom = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        className="shot"
        aria-label={"Enlarge " + p.title + " screenshot"}
        onClick={() => zoom.current?.showModal()}
      >
        <ProjectImage project={p} eager />
        <span>+</span>
      </button>
      <dialog
        ref={zoom}
        aria-label={p.title + " screenshot"}
        onClick={(e) => {
          if (e.target === zoom.current) zoom.current?.close();
        }}
      >
        <button onClick={() => zoom.current?.close()}>Close</button>
        <ProjectImage project={p} zoom />
      </dialog>
    </>
  );
}

export function Steps({ steps }: { steps: string[][] }) {
  const [index, setIndex] = useState(0);
  return (
    <>
      <div className="tabs" role="group" aria-label="Workflow">
        {steps.map(([label], i) => (
          <button
            key={label}
            onClick={() => setIndex(i)}
            aria-pressed={index === i}
          >
            {label}
          </button>
        ))}
      </div>
      <p id="step" aria-live="polite">
        {steps[index][1]}
      </p>
    </>
  );
}

export function Archive({ projects }: { projects: PortfolioProject[] }) {
  const github = personalData.contact.github;
  const [query, setQuery] = useState("");
  const items = projects.map((p) => ({
    title: p.title,
    desc: p.subtitle || p.description,
    url: "/work/" + p.id,
    stack: p.techStack.join(", "),
  }));
  const visible = items.filter((item) =>
    Object.values(item)
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="archive" id="archive">
      <div className="mast">
        <h2>Project archive</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter projects"
          placeholder="Search projects or tools"
        />
      </div>
      {visible.map(({ title, url, stack, desc }) => (
        <Link key={url} className="record" href={url}>
          <strong>{title}</strong>
          <span>{desc}</span>
          <small>{stack}</small>
          <ArrowUpRight className="arrow" />
        </Link>
      ))}
      {!visible.length && (
        <p role="status">
          No matching projects. Try another tool or project name.
        </p>
      )}
      <div className="actions">
        <External href={github + "?tab=repositories"}>
          All public repositories
        </External>
      </div>
    </section>
  );
}

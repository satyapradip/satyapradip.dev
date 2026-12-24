"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { archive, studies, type Study } from "./content";
import { personalData } from "@/constants/personal";
import { External } from "./shared";
import { useContent } from "./useContent";

export function Screenshot({ project: p }: { project: Study }) {
  const zoom = useRef<HTMLDialogElement>(null);
  const src = "/signal/" + p.image;
  return (
    <>
      <button
        className="shot"
        aria-label={"Enlarge " + p.name + " screenshot"}
        onClick={() => zoom.current?.showModal()}
      >
        <Image
          src={src}
          alt={p.alt}
          width={1440}
          height={900}
          loading="eager"
          sizes="(max-width:760px) 90vw, 50vw"
        />
        <span>+</span>
      </button>
      <dialog
        ref={zoom}
        aria-label={p.name + " screenshot"}
        onClick={(e) => {
          if (e.target === zoom.current) zoom.current?.close();
        }}
      >
        <button onClick={() => zoom.current?.close()}>Close</button>
        <Image src={src} alt={p.alt} width={1440} height={900} unoptimized />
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

type Entry = {
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
};
export function Archive() {
  const github = personalData.contact.github;
  const [query, setQuery] = useState("");
  const saved = useContent<{ projects: Entry[] }>("projects");
  const items = archive.map(([title, desc, repo, stack]) => ({
    title,
    desc,
    url: github + "/" + repo,
    stack,
  }));
  for (const p of saved?.projects ?? []) {
    if (
      studies.some((s) =>
        p.title.toLowerCase().startsWith(s.name.toLowerCase()),
      )
    )
      continue;
    const url = [p.githubUrl, p.liveUrl].find((u) => u?.startsWith("https://"));
    if (!url) continue;
    const i = items.findIndex(
      (row) => row.title === p.title || row.url === url.replace(/\.git$/, ""),
    );
    const row = {
      title: p.title,
      desc: p.subtitle || p.description,
      url: url.replace(/\.git$/, ""),
      stack: p.techStack.join(", "),
    };
    if (i < 0) items.push(row);
    else items[i] = row;
  }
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
        <a
          key={url}
          target="_blank"
          rel="noopener noreferrer"
          className="record"
          href={url}
        >
          <strong>{title}</strong>
          <span>{desc}</span>
          <small>{stack}</small>
          <ArrowUpRight className="arrow" />
        </a>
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

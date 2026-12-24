"use client";

import { LockKeyhole } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Motion } from "./Motion";
import "./signal.css";

const links = [
  ["/", "Home"],
  ["/work", "Work"],
  ["/about", "About"],
  ["/resume", "Résumé"],
  ["/contact", "Get in touch"],
];
const oldLinks: Record<string, string> = {
  about: "/about",
  skills: "/about#skills",
  experience: "/resume#experience",
  projects: "/work",
  process: "/about#process",
  education: "/resume#education",
  academic: "/resume#education",
  contact: "/contact",
};

function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = links.map(([href, label]) => (
    <Link
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      aria-current={path === href ? "page" : undefined}
    >
      {label}
    </Link>
  ));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (open && e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <header>
        <Link
          href="/"
          className="brand"
          aria-label="Satyapradip Das, home"
          onClick={() => setOpen(false)}
        >
          <svg
            viewBox="0 0 88 74"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            aria-hidden="true"
          >
            <path d="M47 19C46 3 7 1 7 18S47 27 47 44S6 60 6 42M33 72V24H54C87 24 87 65 55 65H43" />
          </svg>
        </Link>
        <nav aria-label="Main navigation">{nav.slice(1, 4)}</nav>
        <Link
          href="/contact"
          className="contact"
          onClick={() => setOpen(false)}
          aria-current={path === "/contact" ? "page" : undefined}
        >
          Get in touch
        </Link>
        <button
          type="button"
          id="toggle"
          ref={toggle}
          aria-label={open ? "Close menu" : "Menu"}
          aria-controls="drawer"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <i />
          <i />
        </button>
      </header>
      <nav id="drawer" aria-label="Mobile navigation" hidden={!open}>
        {nav}
      </nav>
    </>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    if (path === "/") {
      const hash = location.hash.slice(1);
      if (Object.hasOwn(oldLinks, hash)) location.replace(oldLinks[hash]);
    }
  }, [path]);
  return (
    <div className="signal">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="shell">
        <Header key={path} />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <footer>
          <Link href="/">Satyapradip Das</Link>
          {links.slice(1).map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <button id="intro" onClick={() => setReplay((x) => x + 1)}>
            Replay intro
          </button>
          <Link className="owner-link" href="/admin/login" prefetch={false}>
            <LockKeyhole size={13} aria-hidden="true" />
            Admin login
          </Link>
        </footer>
      </div>
      <Motion replay={replay} />
    </div>
  );
}

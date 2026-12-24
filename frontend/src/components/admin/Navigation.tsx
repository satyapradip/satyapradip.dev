"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import {
  ArrowUpRight,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  FileUser,
  Folder,
  Code2,
  GraduationCap,
  Award,
  BriefcaseBusiness,
  Mail,
} from "lucide-react";
export const pages = [
  ["", "Overview", LayoutDashboard],
  ["profile", "Profile & résumé", FileUser],
  ["projects", "Projects", Folder],
  ["experience", "Experience", BriefcaseBusiness],
  ["skills", "Skills", Code2],
  ["academic", "Education", GraduationCap],
  ["certifications", "Certificates", Award],
  ["messages", "Inbox", Mail],
] as const;
export function Mark() {
  return (
    <Link href="/" className="mark" aria-label="Portfolio home">
      <svg
        viewBox="0 0 88 74"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        aria-hidden="true"
      >
        <path d="M47 19C46 3 7 1 7 18S47 27 47 44S6 60 6 42M33 72V24H54C87 24 87 65 55 65H43" />
      </svg>
      Portfolio <span>/ Admin</span>
    </Link>
  );
}
export function Navigation() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <>
      <header>
        <Mark />
        <div>
          <a href="/" target="_blank" rel="noopener noreferrer">
            View site <ArrowUpRight />
          </a>
          <button
            className="toggle"
            aria-label={open ? "Close menu" : "Menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <aside className={open ? "expanded" : ""}>
        <nav aria-label="Admin">
          {pages.map(([route, title, Icon]) => {
            const href = "/admin/dashboard" + (route ? "/" + route : "");
            return (
              <Link
                key={title}
                onClick={() => setOpen(false)}
                aria-current={path === href ? "page" : undefined}
                href={href}
              >
                <Icon />
                {title}
              </Link>
            );
          })}
        </nav>
        <button onClick={() => signOut({ callbackUrl: "/admin/login" })}>
          <LogOut />
          Sign out
        </button>
      </aside>
    </>
  );
}

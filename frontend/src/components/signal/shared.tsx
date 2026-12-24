import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function Title({ children }: { children: ReactNode }) {
  return (
    <h1 className="display">
      {children}
      <i className="stop" />
    </h1>
  );
}
export function Wave() {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 40" className="wave">
      {Array.from({ length: 61 }, (_, i) => {
        const h = Math.round(
          2 +
            Math.sin((i * Math.PI) / 60) ** 1.1 *
              (4 + 29 * Math.abs(Math.sin(i * 0.53)) ** 5) *
              (0.5 + 0.5 * Math.abs(Math.cos(i * 1.61))),
        );
        return (
          <rect
            key={i}
            x={i * 4.95}
            y={20 - h / 2}
            width="2"
            height={h}
            rx="1"
          />
        );
      })}
    </svg>
  );
}
export function External({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <a
      className={primary ? "btn" : "line"}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="arrow" />
    </a>
  );
}
export function Block({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section className="block" id={id}>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
export function Row({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="row">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
export function Connect() {
  return (
    <Link href="/contact" className="cta">
      Get in touch <ArrowUpRight aria-hidden="true" className="arrow" />
    </Link>
  );
}

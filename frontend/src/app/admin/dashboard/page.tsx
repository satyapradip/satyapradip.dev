"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { pages } from "@/components/admin/Navigation";
import { Wave } from "@/components/signal/shared";
export default function Overview() {
  const [stats, setStats] = useState<Record<string, number>>();
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw Error();
        setStats(data.stats);
      })
      .catch(() => setError(true));
  }, []);
  return (
    <>
      <div className="heading">
        <h1>
          Overview<span>.</span>
        </h1>
      </div>
      <div className="banner">
        <div>
          <small>Satyapradip Das</small>
          <h2>Profile & résumé</h2>
          <Link href="/admin/dashboard/profile">
            Update résumé <ArrowUpRight />
          </Link>
        </div>
        <Wave />
      </div>
      {error && (
        <p role="alert">
          Couldn’t load counts.{" "}
          <button onClick={() => location.reload()}>Retry</button>
        </p>
      )}
      <div className="overview">
        {pages.slice(2).map(([key, title, Icon]) => (
          <Link href={"/admin/dashboard/" + key} key={key}>
            <Icon />
            <strong>{title}</strong>
            <small>
              {stats
                ? key === "projects"
                  ? stats.projects + " total · " + stats.featured + " featured"
                  : key === "messages"
                    ? stats.messages + " unread"
                    : key === "skills"
                      ? stats.skills + " skills"
                      : stats[key === "academic" ? "education" : key] === 1
                        ? "1 entry"
                        : stats[key === "academic" ? "education" : key] + " entries"
                : "…"}
            </small>
            <ArrowRight />
          </Link>
        ))}
      </div>
    </>
  );
}

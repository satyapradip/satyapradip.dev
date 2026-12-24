"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import Image from "next/image";
import type { Section } from "@/lib/sections";
import { drivePreview, validLink, imageSource } from "@/lib/media";
import {
  fields,
  labels,
  type Draft,
  type Item,
  endpoint,
  toDraft,
  fromDraft,
  title,
  uniqueID,
} from "./fields";

function Preview({ section, draft: d }: { section: Section; draft: Draft }) {
  const file = d.resumeUrl || d.credentialUrl;
  const preview = file && validLink(file) && drivePreview(file);
  const image = d.imageUrl || d.photoUrl;
  return (
    <article className="sample">
      <small>Draft preview · {labels[section]}</small>
      <h2>{title(d)}</h2>
      {fields[section].map(([key, label, kind]) => {
        const value = d[key]?.trim();
        if (
          !value ||
          ["title", "institution", "company", "name"].includes(key) ||
          kind === "image" ||
          kind === "order" ||
          kind === "flag"
        )
          return null;
        if (["certificate", "url", "pdf"].includes(kind || ""))
          return validLink(value) ? (
            <a key={key} href={value} target="_blank" rel="noopener noreferrer">
              {key === "credentialUrl"
                ? "View certificate"
                : key === "resumeUrl"
                  ? "Open résumé"
                  : label}
              <ArrowUpRight />
            </a>
          ) : (
            <p key={key} role="alert">
              Check {label.toLowerCase()}.
            </p>
          );
        return <p key={key}>{value}</p>;
      })}
      {image && validLink(image) && (
        <Image
          src={imageSource(image)}
          alt="Draft"
          width={700}
          height={460}
          unoptimized
        />
      )}
      {preview && (
        <iframe
          title="Google Drive preview"
          src={preview}
          referrerPolicy="no-referrer"
        />
      )}
      {file &&
        !preview &&
        validLink(file) &&
        (/\.pdf($|\?)/i.test(file) ? (
          <iframe
            title="Résumé or certificate"
            src={file}
            sandbox={file === "/resume.pdf" ? undefined : "allow-scripts"}
          />
        ) : (
          /\.(png|jpe?g|webp)($|\?)/i.test(file) && (
            <Image
              src={file}
              unoptimized
              alt="Certificate"
              width={700}
              height={450}
            />
          )
        ))}
    </article>
  );
}
export function Editor({ section }: { section: Section }) {
  const [data, setData] = useState<{ items: Item[]; revision: number }>();
  const [draft, setDraft] = useState<Draft>();
  const [preview, show] = useState(false);
  const [error, fail] = useState("");
  const [notice, notify] = useState("");
  const [busy, lock] = useState(false);
  const [dirty, mark] = useState(false);
  const [query, search] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const profile = section === "profile";
  const dest =
    section === "projects"
      ? "/work"
      : section === "skills"
        ? "/about#skills"
        : "/resume";
  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint(section), { cache: "no-store", signal: controller.signal })
      .then((r) => r.json())
      .then((result) => {
        if (!result.success) throw Error(result.error);
        setData(result);
        if (section === "profile") setDraft(toDraft(result.items[0]));
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          fail(e.message || "Couldn’t load the editor.");
      });
    return () => controller.abort();
  }, [section]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    function leave(e: MouseEvent) {
      const a = (e.target as Element).closest("a");
      if (
        a &&
        a.target !== "_blank" &&
        !confirm("Discard your unpublished changes?")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", leave, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", leave, true);
    };
  }, [dirty]);
  function update(key: string, value: string) {
    mark(true);
    fail("");
    notify("");
    setDraft((prev) => ({ ...prev, [key]: value }));
  }
  function edit(row?: Item) {
    if (dirty && !confirm("Discard your unpublished changes?")) return;
    const order =
      Math.max(-1, ...(data?.items ?? []).map((i) => Number(i.order) || 0)) + 1;
    setDraft(row ? toDraft(row) : { id: "", order: String(order) });
    notify("");
    fail("");
    show(false);
    mark(false);
    window.scrollTo(0, 0);
  }
  async function upload(key: string, file: File) {
    if (file.size > 4000000) {
      fail("Choose a file under 4 MB or paste a Drive link.");
      return;
    }
    lock(true);
    fail("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const result = await res.json();
      if (!result.success) throw Error(result.error);
      update(key, result.url);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      lock(false);
    }
  }
  async function publish(remove = false) {
    if (!data || !draft || busy) return;
    if (
      remove &&
      !confirm("Remove “" + title(draft) + "” from the live portfolio?")
    )
      return;
    const item = fromDraft(section, draft);
    if (!item.id) item.id = uniqueID(draft, data.items);
    const items = remove
      ? data.items.filter((i) => i.id !== item.id)
      : draft.id
        ? data.items.map((i) => (i.id === item.id ? item : i))
        : [...data.items, item];
    lock(true);
    fail("");
    notify("");
    try {
      const res = await fetch(endpoint(section), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: data.revision, items }),
      });
      const result = await res.json();
      if (!result.success) throw Error(result.error);
      setData(result);
      mark(false);
      search("");
      show(false);
      setDraft(profile ? toDraft(result.items[0]) : undefined);
      notify(
        remove ? "Removed from the portfolio." : "Published to your portfolio.",
      );
      window.scrollTo(0, 0);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Unable to publish.");
    } finally {
      lock(false);
    }
  }
  const visible = data?.items.filter((i) =>
    title(toDraft(i)).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="heading">
        <h1>
          {labels[section]}
          <span>.</span>
        </h1>
        {!draft && data ? (
          <button className="primary" onClick={() => edit()}>
            <Plus />
            Add{" "}
            {
              {
                projects: "project",
                skills: "group",
                education: "education",
                experience: "experience",
                certifications: "certificate",
                profile: "profile",
              }[section]
            }
          </button>
        ) : (
          <a href={dest} target="_blank" rel="noopener noreferrer">
            View live <ArrowUpRight />
          </a>
        )}
      </div>
      {notice && (
        <p role="status">
          {notice}{" "}
          <a href={dest} target="_blank" rel="noopener noreferrer">
            View live <ArrowUpRight />
          </a>
        </p>
      )}
      {!data &&
        (error ? (
          <p role="alert">
            {error} <button onClick={() => location.reload()}>Retry</button>
          </p>
        ) : (
          <p>Loading…</p>
        ))}
      {data && !draft && (
        <>
          {section === "projects" && (
            <input
              type="search"
              aria-label="Search projects"
              placeholder="Search projects"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          )}
          <div className="rows">
            {visible?.map((row) => {
              const d = toDraft(row);
              return (
                <button key={d.id} onClick={() => edit(row)}>
                  {section === "projects" && (
                    <small>{d.order.padStart(2, "0")}</small>
                  )}
                  <span>
                    <strong>{title(d)}</strong>
                    <small>
                      {d.subtitle ||
                        d.degree ||
                        d.role ||
                        d.issuer ||
                        d.skills?.split("\n").join(", ")}
                    </small>
                  </span>
                  {d.featured === "true" && <em>Featured</em>}
                  {d.credentialUrl && <em>Linked</em>}
                  <ChevronRight />
                </button>
              );
            })}
          </div>
          {!visible?.length && (
            <p>{query ? "No matching entries." : "No entries yet."}</p>
          )}
        </>
      )}
      {draft && (
        <form
          ref={form}
          onSubmit={(e) => {
            e.preventDefault();
            publish();
          }}
        >
          <div className="tools">
            {!profile && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!dirty || confirm("Discard your unpublished changes?")) {
                    setDraft(undefined);
                    mark(false);
                    fail("");
                    show(false);
                  }
                }}
              >
                <ArrowLeft />
                Back
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (preview || form.current?.reportValidity()) {
                  show(!preview);
                  window.scrollTo(0, 0);
                }
              }}
            >
              {preview ? (
                <>
                  <Pencil />
                  Edit
                </>
              ) : (
                <>
                  <Eye />
                  Preview
                </>
              )}
            </button>
            {draft.id && !profile && (
              <button
                className="danger"
                type="button"
                disabled={busy}
                onClick={() => publish(true)}
              >
                <Trash2 />
                Delete
              </button>
            )}
          </div>
          {preview ? (
            <Preview draft={draft} section={section} />
          ) : (
            <fieldset disabled={busy}>
              {fields[section].map(([key, label, kind, required]) => {
                const value = draft[key] ?? "";
                const props = {
                  id: key,
                  name: key,
                  required: !!required,
                  value,
                  onChange: (
                    e: React.ChangeEvent<
                      HTMLInputElement | HTMLTextAreaElement
                    >,
                  ) => update(key, e.target.value),
                };
                if (kind === "flag")
                  return (
                    <label className="flag" key={key}>
                      <input
                        type="checkbox"
                        checked={value === "true"}
                        onChange={(e) => update(key, String(e.target.checked))}
                      />
                      {label}
                    </label>
                  );
                const uploadable = ["pdf", "certificate", "image"].includes(
                  kind ?? "",
                );
                const url = uploadable || kind === "url";
                return (
                  <div
                    className={
                      kind === "long" || kind === "lines" || url ? "wide" : ""
                    }
                    key={key}
                  >
                    <label htmlFor={key}>
                      {label}
                      {required && " *"}
                    </label>
                    {kind === "long" || kind === "lines" ? (
                      <textarea {...props} rows={kind === "long" ? 4 : 3} />
                    ) : (
                      <input
                        {...props}
                        type={kind === "order" ? "number" : "text"}
                        min={0}
                        max={99999}
                        placeholder={url ? "https://…" : undefined}
                      />
                    )}
                    {kind === "lines" && <small>One per line</small>}
                    {url && value && !validLink(value) && (
                      <small role="alert">
                        Use an HTTPS address or a Google Drive file link.
                      </small>
                    )}
                    {uploadable && (
                      <>
                        <small>
                          Paste a Google Drive file link shared with “Anyone
                          with the link” as Viewer, or upload a{" "}
                          {kind === "pdf"
                            ? "PDF"
                            : kind === "image"
                              ? "JPG, PNG or WebP"
                              : "PDF or image"}{" "}
                          up to 4 MB.
                        </small>
                        <div className="media">
                          {value && validLink(value) && (
                            <a
                              href={value}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Open file <ArrowUpRight />
                            </a>
                          )}
                          <label className="upload">
                            <Upload />
                            Upload
                            <input
                              type="file"
                              accept={
                                kind === "pdf"
                                  ? "application/pdf"
                                  : (kind === "certificate"
                                      ? "application/pdf,"
                                      : "") + "image/jpeg,image/png,image/webp"
                              }
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) upload(key, file);
                                e.target.value = "";
                              }}
                            />
                          </label>
                          {kind === "pdf" && value !== "/resume.pdf" && (
                            <button
                              type="button"
                              onClick={() => update(key, "/resume.pdf")}
                            >
                              Restore original PDF
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </fieldset>
          )}
          <div className="save">
            {error ? (
              <span role="alert">{error}</span>
            ) : (
              <small>
                {dirty
                  ? "Unpublished changes"
                  : "Changes appear on the site after publishing."}
              </small>
            )}
            <button className="primary" disabled={busy || !dirty}>
              {busy ? "Working…" : "Publish changes"}
              <ArrowUpRight />
            </button>
          </div>
        </form>
      )}
    </>
  );
}

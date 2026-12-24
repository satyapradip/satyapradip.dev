"use client";
import { useState, useEffect } from "react";
type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
};
export default function Inbox() {
  const [items, set] = useState<Message[]>();
  const [error, fail] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/admin/messages", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw Error();
        set(data.messages);
      })
      .catch(() => fail("Couldn’t load messages. Refresh to retry."));
  }, []);
  async function change(item: Message, remove = false) {
    if (remove && !confirm("Delete this message permanently?")) return;
    fail("");
    setBusy(true);
    try {
      const response = await fetch(
        "/api/admin/messages" + (remove ? "?id=" + item.id : ""),
        remove
          ? { method: "DELETE" }
          : {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: item.id, read: !item.read }),
            },
      );
      if (!response.ok) throw Error();
      set((items) =>
        remove
          ? items?.filter((i) => i.id !== item.id)
          : items?.map((i) => (i.id === item.id ? { ...i, read: !i.read } : i)),
      );
    } catch {
      fail("Couldn’t update the message. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="heading">
        <h1>
          Inbox<span>.</span>
        </h1>
      </div>
      {error && <div role="alert">{error}</div>}
      {!items && !error && <p>Loading…</p>}
      {items?.length === 0 && <p>No messages yet.</p>}
      {items?.map((m) => (
        <article className="message" key={m.id}>
          <small>
            {new Date(m.createdAt).toLocaleString()} ·{" "}
            {m.read ? "Read" : "Unread"}
          </small>
          <h2>{m.name}</h2>
          <a href={"mailto:" + encodeURIComponent(m.email)}>{m.email}</a>
          <p>{m.message}</p>
          <div className="tools">
            <button disabled={busy} onClick={() => change(m)}>
              Mark {m.read ? "unread" : "read"}
            </button>
            <button
              className="danger"
              disabled={busy}
              onClick={() => change(m, true)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </>
  );
}

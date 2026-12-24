"use client";
import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { personalData } from "@/constants/personal";
import { External } from "./shared";

export function Contact() {
  const { email, phone, github, linkedin } = personalData.contact;
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle",
  );
  const [copy, setCopy] = useState("Copy email");
  const address = useRef<HTMLAnchorElement>(null);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopy("Copied");
    } catch {
      if (address.current) {
        const range = document.createRange();
        range.selectNodeContents(address.current);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
        setCopy("Email selected");
      }
    }
    setTimeout(() => setCopy("Copy email"), 2000);
  }
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok || !(await response.json()).success)
        throw Error("Failed to deliver");
      form.reset();
      setState("sent");
    } catch {
      setState("failed");
    }
  }
  return (
    <section className="reach">
      <div>
        <h2>Let’s talk</h2>
        <p>
          I’m looking for a software or web development role. I’m based in
          Kolkata and open to relocating.
        </p>
        <div className="address">
          <a ref={address} className="line" href={"mailto:" + email}>
            {email}
          </a>
          <button onClick={copyEmail} aria-live="polite">
            {copy}
          </button>
        </div>
        <a href={"tel:" + phone?.replaceAll(" ", "")} className="line">
          {phone}
        </a>
        <div className="actions">
          <External href={github}>GitHub</External>
          <External href={linkedin}>LinkedIn</External>
        </div>
      </div>
      <form
        onSubmit={send}
        onInput={() => {
          if (state !== "sending") setState("idle");
        }}
      >
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            pattern={".*\\S.*"}
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            pattern=".+@.+[.].+"
          />
        </label>
        <label>
          Message
          <textarea
            name="message"
            rows={4}
            maxLength={3000}
            required
            onChange={(e) =>
              e.currentTarget.setCustomValidity(
                e.target.value.trim() ? "" : "Enter a message.",
              )
            }
          />
        </label>
        <button type="submit" className="btn" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send message"}{" "}
          <ArrowUpRight className="arrow" />
        </button>
        <p role="status" className={state === "failed" ? "status" : ""}>
          {state === "failed"
            ? "Your message didn’t go through. Try again or email me directly."
            : state === "sent"
              ? "Thanks for getting in touch. I’ve received your message."
              : ""}
        </p>
      </form>
    </section>
  );
}

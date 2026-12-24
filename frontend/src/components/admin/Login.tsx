"use client";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { Mark } from "./Navigation";
import { Wave } from "@/components/signal/shared";
export function Login() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <main className="login">
      <header>
        <Mark />
        <Link href="/">
          <ArrowLeft /> Portfolio
        </Link>
      </header>
      <div className="loginBody">
        <div className="cover">
          <div>
            <span>Portfolio / Admin</span>
            <h1>
              Welcome
              <br />
              back<span>.</span>
            </h1>
          </div>
          <Wave />
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            setBusy(true);
            setError("");
            try {
              const result = await signIn("credentials", {
                email: form.get("email"),
                password: form.get("password"),
                redirect: false,
                callbackUrl: "/admin/dashboard",
              });
              if (result?.ok && !result.error) {
                location.assign("/admin/dashboard");
                return;
              }
              setError("Check your email and password and try again.");
            } catch {
              setError("Couldn’t sign in. Check your connection and retry.");
            }
            setBusy(false);
          }}
        >
          <h2>
            <LockKeyhole />
            Admin login
          </h2>
          <label>
            Email
            <input type="email" required autoComplete="username" name="email" />
          </label>
          <label>
            Password
            <span className="password">
              <input
                type={show ? "text" : "password"}
                required
                autoComplete="current-password"
                name="password"
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </span>
          </label>
          {error && <div role="alert">{error}</div>}
          <button className="primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
            <ArrowUpRight />
          </button>
        </form>
      </div>
    </main>
  );
}

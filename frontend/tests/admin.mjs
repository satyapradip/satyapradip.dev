// Run after npm run build. Only uses a disposable loopback replica set.
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { createServer } from "node:net";
const preview = process.argv.includes("--preview");
const productionOrigin = process.argv.includes("--production-origin");
const host = "127.0.0.1";
const listener = createServer().listen(preview ? 48352 : 0, host);
await once(listener, "listening");
const { port } = listener.address();
await new Promise((resolve) => listener.close(resolve));
const base = "http://" + host + ":" + port;
const mongo = await MongoMemoryReplSet.create({
  replSet: { count: 1, ip: host },
});
const email = "preview@example.invalid";
const password = preview ? "local-preview-only" : randomUUID();
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", host, "-p", String(port)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      VERCEL_ENV: productionOrigin ? "production" : "development",
      NEXTAUTH_URL: base,
      NEXTAUTH_SECRET: randomUUID(),
      ADMIN_EMAIL: email,
      ADMIN_PASSWORD: password,
      DATABASE_URL: mongo.getUri("portfolio_test"),
      CLOUDINARY_API_KEY: "",
      CLOUDINARY_API_SECRET: "",
      CLOUDINARY_CLOUD_NAME: "",
    },
  },
);
const request = (url, options) =>
  fetch(base + url, { redirect: "manual", ...options });
async function test() {
  const prefix = "/api/admin/";
  assert.equal((await request(prefix + "profile")).status, 401);
  assert.equal((await request(prefix + "messages")).status, 401);
  assert.equal(
    (await request(prefix + "upload", { method: "POST" })).status,
    401,
  );
  const csrf = await request("/api/auth/csrf");
  if (productionOrigin) {
    const providers = await (await request("/api/auth/providers")).json();
    assert.equal(
      new URL(providers.credentials.callbackUrl).origin,
      "https://satyapradip-dev.vercel.app",
    );
    assert.ok(
      csrf.headers
        .getSetCookie()
        .some((c) => c.startsWith("__Host-next-auth.csrf-token=")),
    );
  }
  const cookie = (r) =>
    r.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; ");
  const { csrfToken } = await csrf.json();
  const login = await request("/api/auth/callback/credentials", {
    method: "POST",
    headers: { cookie: cookie(csrf) },
    body: new URLSearchParams({
      email,
      password,
      csrfToken,
      json: "true",
      callbackUrl: base + "/admin/dashboard",
    }),
  });
  const headers = {
    cookie: cookie(login),
    origin: base,
    "Content-Type": "application/json",
  };
  const admin = (path, body, origin = base) =>
    request(prefix + path, {
      headers: { ...headers, origin },
      method: body ? "PUT" : "GET",
      body: JSON.stringify(body),
    });
  assert.equal((await admin("stats")).status, 200);
  assert.equal((await request("/admin/dashboard", { headers })).status, 200);
  assert.equal(
    (await admin("projects", {}, "https://example.org")).status,
    403,
  );
  const link = "https://drive.google.com/file/d/test-file-id/view?usp=sharing";
  const examples = [
    ["profile", "resumeUrl", link, "/resume"],
    ["projects", "title", "Edited project", "/work/safarai"],
    [
      "academic?section=education",
      "institution",
      "Edited education",
      "/resume",
    ],
    [
      "academic?section=certifications",
      "credentialUrl",
      link.replace("test-file", "certificate"),
      "/resume",
    ],
    ["skills", "title", "Edited skills", "/about"],
    ["experience", "role", "Edited role", "/resume"],
  ];
  for (const [key, field, value, url] of examples) {
    const first = await (await admin(key)).json();
    assert.ok(first.items?.length, key);
    const edited = structuredClone(first);
    edited.items[0][field] = value;
    if (key === "profile") {
      const invalid = structuredClone(edited);
      invalid.items[0].resumeUrl = "javascript:invalid";
      assert.equal((await admin(key, invalid)).status, 400);
    }
    assert.equal((await admin(key, edited)).status, 200, key);
    assert.equal((await admin(key, first)).status, 409, key);
    const saved = await (await admin(key)).json();
    assert.equal(saved.items[0][field], value);
    assert.ok(
      (await (await request(url)).text()).includes(value),
      url + " " + field,
    );
    if (key === "projects") {
      saved.items.push({
        ...saved.items[0],
        title: "New project",
        id: "new-project",
        featured: true,
      });
      assert.equal((await admin(key, saved)).status, 200);
      for (const path of ["/", "/work", "/resume", "/work/new-project"])
        assert.ok(
          (await (await request(path)).text()).includes("New project"),
          path,
        );
      saved.revision++;
    }
    if (key !== "profile") {
      assert.equal(
        (await admin(key, { revision: saved.revision, items: [] })).status,
        200,
      );
      assert.equal((await (await admin(key)).json()).items.length, 0);
      assert.ok(!(await (await request(url)).text()).includes(value));
    }
    console.log("Passed", key);
  }
}
try {
  for (let n = 0; n < 80; n++) {
    if (app.exitCode !== null) throw Error("Test server exited");
    if (await request("/admin/login").catch(() => null)) break;
    await wait(250);
  }
  if (preview) {
    console.log("Local preview ready", base, "Press Enter to finish.");
    await Promise.race([
      once(process.stdin, "data"),
      once(process, "SIGINT"),
      once(process, "SIGTERM"),
      once(app, "exit"),
    ]);
    process.stdin.pause();
  } else await test();
} finally {
  if (app.exitCode === null) {
    app.kill();
    await once(app, "exit");
  }
  await mongo.stop();
}

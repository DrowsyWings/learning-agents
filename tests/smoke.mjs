// HTTP smoke test: hits every route group against an already-running server and
// checks the status codes. Start the app first (npm run dev, or npm run build &&
// npm run start), then run: npm run smoke  [BASE_URL=http://localhost:3000]
//
// It samples real lesson and project ids from the content catalog so the dynamic
// routes are exercised, and confirms an unknown id 404s.

import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const here = path.dirname(fileURLToPath(import.meta.url));
const CONTENT = path.join(here, "..", "content");

const { stages } = await import(path.join(CONTENT, "stages.ts"));
const { mathTrack } = await import(path.join(CONTENT, "math-track.ts"));
const { projects } = await import(path.join(CONTENT, "projects.ts"));

const firstLessonId = stages[0].modules[0].lessons[0].id;
const lastMathId = mathTrack.at(-1).lessons.at(-1).id;

// path -> expected status
const checks = [
  ["/", 200],
  ["/curriculum", 200],
  ["/diagnostic", 200],
  ["/lab", 200],
  ["/review", 200],
  ["/search", 200],
  [`/lesson/${firstLessonId}`, 200],
  [`/lesson/${lastMathId}`, 200],
  ["/lesson/does-not-exist", 404],
  ...projects.map((p) => [`/lab/${p.id}`, 200]),
  ["/lab/does-not-exist", 404],
];

async function head(url) {
  try {
    const res = await fetch(url, { redirect: "manual" });
    return res.status;
  } catch (err) {
    return `ERR ${err.code ?? err.message}`;
  }
}

let failures = 0;
console.log(`Smoke-testing ${BASE}\n`);
for (const [route, expected] of checks) {
  const status = await head(BASE + route);
  const ok = status === expected;
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${String(status).padEnd(6)} ${route}  (expected ${expected})`);
}

console.log(`\n${failures === 0 ? "All routes OK" : `${failures} route(s) failed`}`);
process.exit(failures === 0 ? 0 : 1);

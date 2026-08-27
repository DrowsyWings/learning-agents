// Content-integrity tests for the curriculum pipeline.
// Dependency-free: Node's built-in test runner + assert. Imports the structured
// content modules (.ts is handled by Node's type stripping) and cross-checks them
// against the MDX files on disk. These catch the regressions that are easy to make
// when authoring: a lesson registered but not written (or vice versa), a dangling
// prerequisite, a project pointing at a missing stage, a broken diagnostic answer.
//
// Run with: npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const CONTENT = path.join(here, "..", "content");
const LESSONS_DIR = path.join(CONTENT, "lessons");

const { stages } = await import(path.join(CONTENT, "stages.ts"));
const { mathTrack } = await import(path.join(CONTENT, "math-track.ts"));
const { projects } = await import(path.join(CONTENT, "projects.ts"));
const { authoredLessonIds } = await import(path.join(CONTENT, "authored.ts"));
const { diagnostic } = await import(path.join(CONTENT, "diagnostic.ts"));

// ---- Derived collections -------------------------------------------------

function allLessons() {
  const out = [];
  for (const s of stages) for (const m of s.modules) out.push(...m.lessons);
  for (const m of mathTrack) out.push(...m.lessons);
  return out;
}

const lessons = allLessons();
const lessonIds = new Set(lessons.map((l) => l.id));
const stageIds = new Set(stages.map((s) => s.id));
const mdxFiles = readdirSync(LESSONS_DIR).filter((f) => f.endsWith(".mdx"));
const mdxIds = new Set(mdxFiles.map((f) => f.replace(/\.mdx$/, "")));

// ---- Catalog integrity ---------------------------------------------------

test("lesson ids are globally unique", () => {
  assert.equal(lessonIds.size, lessons.length, "duplicate lesson id in the catalog");
});

test("every stage has a positive number and at least one module", () => {
  for (const s of stages) {
    assert.ok(s.number > 0, `stage ${s.id} has no number`);
    assert.ok(s.modules.length > 0, `stage ${s.id} has no modules`);
    for (const m of s.modules) {
      assert.ok(m.lessons.length > 0, `module ${m.id} has no lessons`);
    }
  }
});

test("every lesson prerequisite resolves to a real lesson", () => {
  for (const l of lessons) {
    for (const pre of l.prerequisites ?? []) {
      assert.ok(lessonIds.has(pre), `lesson ${l.id} has unknown prerequisite "${pre}"`);
    }
  }
});

// ---- authored.ts <-> MDX files <-> catalog -------------------------------

test("every authored id has a matching MDX file", () => {
  for (const id of authoredLessonIds) {
    assert.ok(mdxIds.has(id), `authored id "${id}" has no content/lessons/${id}.mdx`);
  }
});

test("every MDX file is registered in authored.ts", () => {
  for (const id of mdxIds) {
    assert.ok(authoredLessonIds.has(id), `content/lessons/${id}.mdx is not in authored.ts`);
  }
});

test("every authored id is a real lesson in the catalog", () => {
  for (const id of authoredLessonIds) {
    assert.ok(lessonIds.has(id), `authored id "${id}" is not a lesson in stages/math-track`);
  }
});

test("every authored MDX file has real content and headings", () => {
  for (const id of mdxIds) {
    const body = readFileSync(path.join(LESSONS_DIR, `${id}.mdx`), "utf8");
    assert.ok(body.trim().length > 200, `${id}.mdx looks empty/too short`);
    assert.ok(/^##\s/m.test(body), `${id}.mdx has no section headings`);
  }
});

// ---- Markdown fence balance ----------------------------------------------

test("code/mermaid fences are balanced in every lesson", () => {
  // Fence lines (``` or ```lang) must come in pairs; an odd count means an
  // unterminated block — the kind of breakage that only surfaces at render time.
  const fence = "`".repeat(3);
  for (const id of mdxIds) {
    const body = readFileSync(path.join(LESSONS_DIR, `${id}.mdx`), "utf8");
    const count = body.split("\n").filter((line) => line.trimStart().startsWith(fence)).length;
    assert.equal(count % 2, 0, `${id}.mdx has an unbalanced (odd) number of code fences`);
  }
});

// ---- Projects ------------------------------------------------------------

test("every stage.projectId resolves to a project", () => {
  const projectIds = new Set(projects.map((p) => p.id));
  for (const s of stages) {
    if (s.projectId) {
      assert.ok(projectIds.has(s.projectId), `stage ${s.id} references missing project "${s.projectId}"`);
    }
  }
});

test("every project.stageId is a real stage or 'capstone'", () => {
  for (const p of projects) {
    const ok = p.stageId === "capstone" || stageIds.has(p.stageId);
    assert.ok(ok, `project ${p.id} has unknown stageId "${p.stageId}"`);
  }
});

test("every project has deliverables and well-formed milestones", () => {
  for (const p of projects) {
    assert.ok(p.deliverables.length > 0, `project ${p.id} has no deliverables`);
    assert.ok(p.milestones.length > 0, `project ${p.id} has no milestones`);
    for (const m of p.milestones) {
      assert.ok(m.title && m.goal, `project ${p.id} has a milestone missing title/goal`);
    }
  }
});

test("every project.prerequisiteLessons id resolves to a real lesson", () => {
  for (const p of projects) {
    for (const pre of p.prerequisiteLessons ?? []) {
      assert.ok(lessonIds.has(pre), `project ${p.id} has unknown prerequisite lesson "${pre}"`);
    }
  }
});

// ---- Diagnostic ----------------------------------------------------------

test("every diagnostic question is well-formed and references a real stage", () => {
  for (const q of diagnostic) {
    assert.ok(q.options.length >= 2, `diagnostic ${q.id} has <2 options`);
    assert.ok(
      q.answer >= 0 && q.answer < q.options.length,
      `diagnostic ${q.id} answer index ${q.answer} out of range`,
    );
    assert.ok(stageIds.has(q.probesStageId), `diagnostic ${q.id} probes unknown stage "${q.probesStageId}"`);
  }
});

// Single source of truth for which lessons have authored MDX in content/lessons/.
// The server verifies real file existence (lib/mdx.ts), but the client sidebar
// can't read the filesystem — it consults this set to show the "soon" badge.
// Keep this in sync with the .mdx files on disk when authoring new lessons.

export const authoredLessonIds = new Set<string>([
  // Stage 1 — AI, ML & Deep Learning Foundations
  "s1-m1-l1",
  "s1-m1-l2",
  "s1-m1-l3",
  "s1-m2-l1",
  "s1-m2-l2",
  "s1-m2-l3",
  "s1-m2-l4",
  "s1-m3-l1",
  "s1-m3-l2",
  "s1-m3-l3",
  "s1-m3-l4",
  // Stage 2 — LLM Engineering
  "s2-m1-l1",
  "s2-m1-l2",
  "s2-m2-l1",
  "s2-m2-l2",
  "s2-m2-l3",
  "s2-m2-l4",
  "s2-m3-l1",
  "s2-m3-l2",
  "s2-m3-l3",
  // Stage 3 — AI Agent Fundamentals
  "s3-m1-l1",
  "s3-m1-l2",
  "s3-m2-l1",
  "s3-m2-l2",
  "s3-m2-l3",
  "s3-m3-l1",
  "s3-m3-l2",
  // Stage 4 — Planning, Reasoning & Decision Making
  "s4-m1-l1",
  "s4-m1-l2",
  "s4-m2-l1",
  "s4-m2-l2",
  "s4-m3-l1",
  "s4-m3-l2",
  // Stage 5 — Memory & Knowledge Systems
  "s5-m1-l1",
  "s5-m1-l2",
  "s5-m2-l1",
  "s5-m2-l2",
  "s5-m3-l1",
  "s5-m3-l2",
  // Stage 6 — Tools & External Systems
  "s6-m1-l1",
  "s6-m1-l2",
  "s6-m2-l1",
  // Stage 7 — Multi-Agent Systems
  "s7-m1-l1",
  "s7-m1-l2",
  "s7-m2-l1",
  "s7-m2-l2",
  // Stage 8 — Agent Frameworks & Ecosystem
  "s8-m1-l1",
  "s8-m2-l1",
  "s8-m2-l2",
  // Stage 9 — Evaluation, Reliability & Security
  "s9-m1-l1",
  "s9-m1-l2",
  "s9-m2-l1",
  "s9-m2-l2",
  // Stage 10 — Production Agent Engineering
  "s10-m1-l1",
  "s10-m1-l2",
  "s10-m2-l1",
  "s10-m2-l2",
  // Stage 11 — Advanced Agent Research
  "s11-m1-l1",
  "s11-m1-l2",
  "s11-m2-l1",
  "s11-m2-l2",
  // Math Track — Linear Algebra, Probability, Optimization & Decision Math
  "math-l1",
  "math-l2",
  "math-l3",
  "math-l4",
  "math-l5",
  "math-l6",
]);

export function isAuthored(lessonId: string): boolean {
  return authoredLessonIds.has(lessonId);
}

// Curriculum domain model.
// This file defines the navigable structure of the entire "AI Agents University".
// Content prose lives in MDX (content/lessons/**); this file is the roadmap/skeleton:
// stages -> modules -> lessons, plus projects, the math track, and the diagnostic.

export type Difficulty = "intro" | "core" | "advanced" | "research";

// "authored" = full A–K lesson prose exists in content/lessons/<id>.mdx
// "skeleton" = metadata only; reader shows an authored-soon placeholder.
export type LessonStatus = "authored" | "skeleton";

export interface Resource {
  title: string;
  source: string;
  url: string;
  kind: "course" | "paper" | "docs" | "blog" | "repo" | "video";
  why: string;
}

export interface Lesson {
  /** Globally unique, stable id, e.g. "s1-m1-l1" or "math-l3". */
  id: string;
  title: string;
  /** One-line description shown in navigation and cards. */
  summary: string;
  objectives: string[];
  /** Lesson ids that should be understood first (dependency graph). */
  prerequisites: string[];
  difficulty: Difficulty;
  estMinutes: number;
  status: LessonStatus;
  tags?: string[];
}

export interface Module {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export interface ProjectMilestone {
  title: string;
  goal: string;
  /** Concrete sub-steps to work through for this milestone. */
  steps?: string[];
  /** Observable checkpoint: how you know this milestone is actually done. */
  check?: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  /** Owning stage id, or "capstone". */
  stageId: string;
  deliverables: string[];
  milestones: ProjectMilestone[];
  // --- Guided-spec detail (optional; rendered on the project page) ---
  /** A longer problem statement: what you're building and why it matters. */
  brief?: string;
  /** Lesson ids worth reviewing before starting. */
  prerequisiteLessons?: string[];
  /** Rough effort estimate, e.g. "4–6 hours". */
  estHours?: string;
  /** Suggested file/module layout to scaffold (each entry is a path + note). */
  scaffold?: string[];
  /** Definition of done for the whole project (acceptance criteria). */
  acceptance?: string[];
  /** Optional stretch goals for going further. */
  stretch?: string[];
  /** Common pitfalls and things to watch for. */
  pitfalls?: string[];
  /** How to keep the build fully local / free of paid APIs. */
  localNote?: string;
}

export interface Stage {
  id: string; // "s1".."s11"
  number: number;
  title: string;
  subtitle: string;
  summary: string;
  modules: Module[];
  projectId?: string;
}

export interface Track {
  id: string;
  title: string;
  summary: string;
  stages: Stage[];
}

/** A single diagnostic question used to place the learner. */
export interface DiagnosticQuestion {
  id: string;
  /** Which stage this question probes readiness for. */
  probesStageId: string;
  prompt: string;
  options: string[];
  /** Index into options. */
  answer: number;
  concept: string;
}

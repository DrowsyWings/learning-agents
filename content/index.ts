import type { Lesson, Module, Stage } from "./types";
import { stages } from "./stages";
import { mathTrack } from "./math-track";
import { projects } from "./projects";
import { diagnostic } from "./diagnostic";
import { authoredLessonIds } from "./authored";

export * from "./types";
export * from "./authored";
export { stages, mathTrack, projects, diagnostic };

// ---- Flat indexes (built once at module load) ----

const lessonIndex = new Map<string, Lesson>();
const lessonStageIndex = new Map<string, string>(); // lessonId -> stageId ("math" for the math track)
const lessonModuleIndex = new Map<string, string>();

function indexModule(mod: Module, stageId: string) {
  for (const lesson of mod.lessons) {
    lessonIndex.set(lesson.id, lesson);
    lessonStageIndex.set(lesson.id, stageId);
    lessonModuleIndex.set(lesson.id, mod.id);
  }
}

for (const stage of stages) {
  for (const mod of stage.modules) indexModule(mod, stage.id);
}
for (const mod of mathTrack) indexModule(mod, "math");

// ---- Lookups ----

export function getLesson(id: string): Lesson | undefined {
  return lessonIndex.get(id);
}

export function getAllLessons(): Lesson[] {
  return [...lessonIndex.values()];
}

export function getStage(id: string): Stage | undefined {
  return stages.find((s) => s.id === id);
}

export function getStageIdForLesson(id: string): string | undefined {
  return lessonStageIndex.get(id);
}

export function getModuleIdForLesson(id: string): string | undefined {
  return lessonModuleIndex.get(id);
}

export function getProject(id: string) {
  return projects.find((p) => p.id === id);
}

/** Ordered list of all lesson ids in curriculum order (stages, then math track). */
export function lessonOrder(): string[] {
  const ids: string[] = [];
  for (const stage of stages) {
    for (const mod of stage.modules) for (const l of mod.lessons) ids.push(l.id);
  }
  for (const mod of mathTrack) for (const l of mod.lessons) ids.push(l.id);
  return ids;
}

/** Previous/next lesson ids in curriculum order (for lesson-reader nav). */
export function adjacentLessons(id: string): { prev?: string; next?: string } {
  const order = lessonOrder();
  const i = order.indexOf(id);
  if (i === -1) return {};
  return { prev: order[i - 1], next: order[i + 1] };
}

/** Resolve prerequisite lessons to full objects (skips unknown ids defensively). */
export function prerequisiteLessons(id: string): Lesson[] {
  const lesson = getLesson(id);
  if (!lesson) return [];
  return lesson.prerequisites
    .map((pid) => getLesson(pid))
    .filter((l): l is Lesson => Boolean(l));
}

// ---- Totals (used by dashboard/progress math) ----

export const totals = {
  stages: stages.length,
  lessons: lessonIndex.size,
  authoredLessons: authoredLessonIds.size,
  projects: projects.length,
  mathLessons: mathTrack.reduce((n, m) => n + m.lessons.length, 0),
};

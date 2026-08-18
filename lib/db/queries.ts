import "server-only";
import { getDb, SINGLE_USER_ID } from "./index";
import { getAllLessons, getStageIdForLesson, stages } from "@/content";
import { review as reviewSrs } from "@/lib/srs";

export type LessonStatus = "not_started" | "in_progress" | "completed";

// ---------------- Lesson progress ----------------

export function getLessonStatus(lessonId: string): LessonStatus {
  const row = getDb()
    .prepare("SELECT status FROM lesson_progress WHERE user_id = ? AND lesson_id = ?")
    .get(SINGLE_USER_ID, lessonId) as { status: LessonStatus } | undefined;
  return row?.status ?? "not_started";
}

export function getAllProgress(): Record<string, LessonStatus> {
  const rows = getDb()
    .prepare("SELECT lesson_id, status FROM lesson_progress WHERE user_id = ?")
    .all(SINGLE_USER_ID) as { lesson_id: string; status: LessonStatus }[];
  const map: Record<string, LessonStatus> = {};
  for (const r of rows) map[r.lesson_id] = r.status;
  return map;
}

export function setLessonStatus(lessonId: string, status: LessonStatus) {
  const completedAt = status === "completed" ? new Date().toISOString() : null;
  getDb()
    .prepare(
      `INSERT INTO lesson_progress (user_id, lesson_id, status, completed_at, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, lesson_id) DO UPDATE SET
         status = excluded.status,
         completed_at = excluded.completed_at,
         updated_at = datetime('now')`,
    )
    .run(SINGLE_USER_ID, lessonId, status, completedAt);
}

/** Mark in_progress only if currently not_started (so we never downgrade completed). */
export function markLessonStarted(lessonId: string) {
  if (getLessonStatus(lessonId) === "not_started") {
    setLessonStatus(lessonId, "in_progress");
  }
}

// ---------------- Aggregate stats (dashboard) ----------------

export interface ProgressStats {
  totalLessons: number;
  completed: number;
  inProgress: number;
  percent: number;
  perStage: { stageId: string; total: number; completed: number }[];
}

export function getProgressStats(): ProgressStats {
  const progress = getAllProgress();
  const lessons = getAllLessons();
  let completed = 0;
  let inProgress = 0;
  for (const l of lessons) {
    const s = progress[l.id];
    if (s === "completed") completed++;
    else if (s === "in_progress") inProgress++;
  }
  const perStage = stages.map((stage) => {
    const ids = stage.modules.flatMap((m) => m.lessons.map((l) => l.id));
    const done = ids.filter((id) => progress[id] === "completed").length;
    return { stageId: stage.id, total: ids.length, completed: done };
  });
  const total = lessons.length;
  return {
    totalLessons: total,
    completed,
    inProgress,
    percent: total ? Math.round((completed / total) * 100) : 0,
    perStage,
  };
}

// ---------------- Bookmarks ----------------

export function isBookmarked(lessonId: string): boolean {
  const row = getDb()
    .prepare("SELECT 1 FROM bookmarks WHERE user_id = ? AND lesson_id = ?")
    .get(SINGLE_USER_ID, lessonId);
  return Boolean(row);
}

export function listBookmarks(): string[] {
  const rows = getDb()
    .prepare("SELECT lesson_id FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC")
    .all(SINGLE_USER_ID) as { lesson_id: string }[];
  return rows.map((r) => r.lesson_id);
}

/** Toggle a bookmark; returns the new state. */
export function toggleBookmark(lessonId: string): boolean {
  const db = getDb();
  if (isBookmarked(lessonId)) {
    db.prepare("DELETE FROM bookmarks WHERE user_id = ? AND lesson_id = ?").run(
      SINGLE_USER_ID,
      lessonId,
    );
    return false;
  }
  db.prepare("INSERT INTO bookmarks (user_id, lesson_id) VALUES (?, ?)").run(
    SINGLE_USER_ID,
    lessonId,
  );
  return true;
}

// ---------------- Notes ----------------

export function getNote(lessonId: string): string {
  const row = getDb()
    .prepare("SELECT body FROM notes WHERE user_id = ? AND lesson_id = ?")
    .get(SINGLE_USER_ID, lessonId) as { body: string } | undefined;
  return row?.body ?? "";
}

export function saveNote(lessonId: string, body: string) {
  getDb()
    .prepare(
      `INSERT INTO notes (user_id, lesson_id, body, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, lesson_id) DO UPDATE SET
         body = excluded.body, updated_at = datetime('now')`,
    )
    .run(SINGLE_USER_ID, lessonId, body);
}

// ---------------- Exercise attempts ----------------

export interface ExerciseState {
  attempts: number;
  solved: boolean;
  revealedSolution: boolean;
  lastAnswer: string | null;
}

export function getExerciseState(lessonId: string, exerciseId: string): ExerciseState {
  const row = getDb()
    .prepare(
      "SELECT attempts, solved, revealed_solution, last_answer FROM exercise_attempts WHERE user_id = ? AND lesson_id = ? AND exercise_id = ?",
    )
    .get(SINGLE_USER_ID, lessonId, exerciseId) as
    | { attempts: number; solved: number; revealed_solution: number; last_answer: string | null }
    | undefined;
  return {
    attempts: row?.attempts ?? 0,
    solved: Boolean(row?.solved),
    revealedSolution: Boolean(row?.revealed_solution),
    lastAnswer: row?.last_answer ?? null,
  };
}

export function recordAttempt(
  lessonId: string,
  exerciseId: string,
  opts: { solved?: boolean; revealedSolution?: boolean; lastAnswer?: string; incrementAttempt?: boolean },
): ExerciseState {
  const db = getDb();
  const prev = getExerciseState(lessonId, exerciseId);
  const attempts = prev.attempts + (opts.incrementAttempt ? 1 : 0);
  const solved = opts.solved ?? prev.solved;
  const revealed = opts.revealedSolution ?? prev.revealedSolution;
  const lastAnswer = opts.lastAnswer ?? prev.lastAnswer;
  db.prepare(
    `INSERT INTO exercise_attempts (user_id, lesson_id, exercise_id, attempts, solved, revealed_solution, last_answer, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, lesson_id, exercise_id) DO UPDATE SET
       attempts = excluded.attempts,
       solved = excluded.solved,
       revealed_solution = excluded.revealed_solution,
       last_answer = excluded.last_answer,
       updated_at = datetime('now')`,
  ).run(
    SINGLE_USER_ID,
    lessonId,
    exerciseId,
    attempts,
    solved ? 1 : 0,
    revealed ? 1 : 0,
    lastAnswer,
  );
  return { attempts, solved, revealedSolution: revealed, lastAnswer };
}

/** All exercise states for a lesson, keyed by exerciseId (used for completion gating). */
export function getLessonExerciseStates(lessonId: string): Record<string, ExerciseState> {
  const rows = getDb()
    .prepare(
      "SELECT exercise_id, attempts, solved, revealed_solution, last_answer FROM exercise_attempts WHERE user_id = ? AND lesson_id = ?",
    )
    .all(SINGLE_USER_ID, lessonId) as {
    exercise_id: string;
    attempts: number;
    solved: number;
    revealed_solution: number;
    last_answer: string | null;
  }[];
  const out: Record<string, ExerciseState> = {};
  for (const r of rows) {
    out[r.exercise_id] = {
      attempts: r.attempts,
      solved: Boolean(r.solved),
      revealedSolution: Boolean(r.revealed_solution),
      lastAnswer: r.last_answer,
    };
  }
  return out;
}

// ---------------- Diagnostic ----------------

export function saveDiagnosticResult(
  answers: Record<string, number>,
  score: number,
  total: number,
  recommendedStage: string,
) {
  getDb()
    .prepare(
      `INSERT INTO diagnostic_results (user_id, answers_json, score, total, recommended_stage)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(SINGLE_USER_ID, JSON.stringify(answers), score, total, recommendedStage);
}

export function getLatestDiagnostic():
  | { score: number; total: number; recommendedStage: string; takenAt: string }
  | null {
  const row = getDb()
    .prepare(
      "SELECT score, total, recommended_stage, taken_at FROM diagnostic_results WHERE user_id = ? ORDER BY taken_at DESC LIMIT 1",
    )
    .get(SINGLE_USER_ID) as
    | { score: number; total: number; recommended_stage: string; taken_at: string }
    | undefined;
  if (!row) return null;
  return {
    score: row.score,
    total: row.total,
    recommendedStage: row.recommended_stage,
    takenAt: row.taken_at,
  };
}

export function getLatestDiagnosticAnswers(): Record<string, number> | null {
  const row = getDb()
    .prepare(
      "SELECT answers_json FROM diagnostic_results WHERE user_id = ? ORDER BY taken_at DESC LIMIT 1",
    )
    .get(SINGLE_USER_ID) as { answers_json: string } | undefined;
  if (!row) return null;
  try {
    return JSON.parse(row.answers_json) as Record<string, number>;
  } catch {
    return null;
  }
}

// ---------------- Flashcards + spaced repetition (SM-2) ----------------

export interface Flashcard {
  id: number;
  lessonId: string | null;
  front: string;
  back: string;
  interval: number;
  ease: number;
  reps: number;
  dueAt: string;
}

interface FlashcardRow {
  id: number;
  lesson_id: string | null;
  front: string;
  back: string;
  interval: number;
  ease: number;
  reps: number;
  due_at: string;
}

function mapCard(r: FlashcardRow): Flashcard {
  return {
    id: r.id,
    lessonId: r.lesson_id,
    front: r.front,
    back: r.back,
    interval: r.interval,
    ease: r.ease,
    reps: r.reps,
    dueAt: r.due_at,
  };
}

export function createFlashcard(front: string, back: string, lessonId?: string | null): number {
  // New cards are due immediately. We always write an ISO due_at so date
  // comparisons are consistent (never rely on SQLite's datetime() default here).
  const now = new Date().toISOString();
  const res = getDb()
    .prepare(
      `INSERT INTO flashcards (user_id, lesson_id, front, back, interval, ease, reps, due_at)
       VALUES (?, ?, ?, ?, 0, 2.5, 0, ?)`,
    )
    .run(SINGLE_USER_ID, lessonId ?? null, front, back, now);
  return Number(res.lastInsertRowid);
}

export function deleteFlashcard(id: number) {
  getDb().prepare("DELETE FROM flashcards WHERE user_id = ? AND id = ?").run(SINGLE_USER_ID, id);
}

export function listFlashcards(): Flashcard[] {
  const rows = getDb()
    .prepare("SELECT * FROM flashcards WHERE user_id = ? ORDER BY created_at DESC")
    .all(SINGLE_USER_ID) as FlashcardRow[];
  return rows.map(mapCard);
}

export function getDueFlashcards(): Flashcard[] {
  const now = Date.now();
  return listFlashcards()
    .filter((c) => new Date(c.dueAt).getTime() <= now)
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
}

export function getFlashcardCounts(): { total: number; due: number; learned: number } {
  const cards = listFlashcards();
  const now = Date.now();
  return {
    total: cards.length,
    due: cards.filter((c) => new Date(c.dueAt).getTime() <= now).length,
    learned: cards.filter((c) => c.reps > 0).length,
  };
}

export function reviewFlashcard(id: number, grade: number) {
  const db = getDb();
  const row = db
    .prepare("SELECT interval, ease, reps FROM flashcards WHERE user_id = ? AND id = ?")
    .get(SINGLE_USER_ID, id) as { interval: number; ease: number; reps: number } | undefined;
  if (!row) return;
  const next = reviewSrs(row, grade);
  db.prepare(
    "UPDATE flashcards SET interval = ?, ease = ?, reps = ?, due_at = ? WHERE user_id = ? AND id = ?",
  ).run(next.interval, next.ease, next.reps, next.dueAt, SINGLE_USER_ID, id);
}

// ---------------- Weak-area tracking ----------------

export interface WeakLesson {
  lessonId: string;
  failed: number; // exercises/quizzes attempted but not solved
  revealed: number; // times a solution had to be revealed
  attempts: number;
}

export function getWeakLessons(): WeakLesson[] {
  const rows = getDb()
    .prepare(
      `SELECT lesson_id,
              SUM(CASE WHEN attempts > 0 AND solved = 0 THEN 1 ELSE 0 END) AS failed,
              SUM(revealed_solution) AS revealed,
              SUM(attempts) AS attempts
       FROM exercise_attempts
       WHERE user_id = ?
       GROUP BY lesson_id
       HAVING failed > 0 OR revealed > 0
       ORDER BY failed DESC, revealed DESC`,
    )
    .all(SINGLE_USER_ID) as {
    lesson_id: string;
    failed: number;
    revealed: number;
    attempts: number;
  }[];
  return rows.map((r) => ({
    lessonId: r.lesson_id,
    failed: r.failed,
    revealed: r.revealed,
    attempts: r.attempts,
  }));
}

// Re-export for convenience in callers that also need stage lookup.
export { getStageIdForLesson };

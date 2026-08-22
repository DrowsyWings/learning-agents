"use server";

import { revalidatePath } from "next/cache";
import {
  setLessonStatus,
  toggleBookmark,
  saveNote,
  recordAttempt,
  saveDiagnosticResult,
  createFlashcard,
  deleteFlashcard,
  reviewFlashcard,
  type LessonStatus,
} from "@/lib/db/queries";
import { recommendStage } from "@/lib/placement";

export async function setLessonStatusAction(lessonId: string, status: LessonStatus) {
  setLessonStatus(lessonId, status);
  revalidatePath("/", "layout");
}

export async function toggleBookmarkAction(lessonId: string): Promise<boolean> {
  const state = toggleBookmark(lessonId);
  revalidatePath("/", "layout");
  return state;
}

export async function saveNoteAction(lessonId: string, body: string) {
  saveNote(lessonId, body);
}

export async function recordExerciseAttemptAction(
  lessonId: string,
  exerciseId: string,
  opts: { solved?: boolean; revealedSolution?: boolean; lastAnswer?: string; incrementAttempt?: boolean },
) {
  const state = recordAttempt(lessonId, exerciseId, opts);
  revalidatePath(`/lesson/${lessonId}`);
  return state;
}

export async function addFlashcardAction(
  front: string,
  back: string,
  lessonId?: string | null,
) {
  if (!front.trim() || !back.trim()) return;
  createFlashcard(front.trim(), back.trim(), lessonId ?? null);
  revalidatePath("/review");
  revalidatePath("/", "layout");
}

export async function reviewFlashcardAction(id: number, grade: number) {
  reviewFlashcard(id, grade);
  revalidatePath("/review");
  revalidatePath("/", "layout");
}

export async function deleteFlashcardAction(id: number) {
  deleteFlashcard(id);
  revalidatePath("/review");
  revalidatePath("/", "layout");
}

export async function submitDiagnosticAction(answers: Record<string, number>) {
  const { score, total, recommendedStage } = recommendStage(answers);
  saveDiagnosticResult(answers, score, total, recommendedStage);
  revalidatePath("/", "layout");
  return { score, total, recommendedStage };
}

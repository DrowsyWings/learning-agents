"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import clsx from "clsx";
import { CompletionProvider, useCompletion } from "./completion-context";
import {
  setLessonStatusAction,
  toggleBookmarkAction,
  saveNoteAction,
  addFlashcardAction,
} from "@/lib/actions";

export interface LessonMeta {
  lessonId: string;
  title: string;
  summary: string;
  difficulty: string;
  estMinutes: number;
  objectives: string[];
  prerequisites: { id: string; title: string }[];
  breadcrumb: { stageTitle: string; moduleTitle: string };
  adjacent: { prev?: { id: string; title: string }; next?: { id: string; title: string } };
  initialBookmarked: boolean;
  initialStatus: "not_started" | "in_progress" | "completed";
  initialNote: string;
}

export function LessonReader({
  meta,
  children,
}: {
  meta: LessonMeta;
  children: React.ReactNode;
}) {
  return (
    <CompletionProvider>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Header meta={meta} />
        <article className="prose-lesson mt-8">{children}</article>
        <Footer meta={meta} />
        <Notes lessonId={meta.lessonId} initialNote={meta.initialNote} />
        <AddFlashcard lessonId={meta.lessonId} />
        <Nav adjacent={meta.adjacent} />
      </div>
    </CompletionProvider>
  );
}

function Header({ meta }: { meta: LessonMeta }) {
  const [bookmarked, setBookmarked] = useState(meta.initialBookmarked);
  const [pending, start] = useTransition();

  return (
    <header>
      <div className="mb-2 flex items-center gap-2 text-xs text-muted">
        <Link href="/curriculum" className="hover:text-primary">
          {meta.breadcrumb.stageTitle}
        </Link>
        <span>/</span>
        <span>{meta.breadcrumb.moduleTitle}</span>
      </div>

      <div className="flex items-start gap-3">
        <h1 className="flex-1 text-2xl font-semibold sm:text-3xl">{meta.title}</h1>
        <button
          onClick={() =>
            start(async () => setBookmarked(await toggleBookmarkAction(meta.lessonId)))
          }
          disabled={pending}
          aria-label="Toggle bookmark"
          className={clsx(
            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
            bookmarked
              ? "border-primary bg-primary/10 text-primary"
              : "border-border hover:bg-surface-2",
          )}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={bookmarked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
          </svg>
        </button>
      </div>

      <p className="mt-2 text-muted">{meta.summary}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-medium capitalize text-muted">
          {meta.difficulty}
        </span>
        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-muted">~{meta.estMinutes} min</span>
      </div>

      {meta.objectives.length > 0 && (
        <div className="mt-5 rounded-xl border border-border bg-surface p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">
            Learning objectives
          </div>
          <ul className="space-y-1 text-sm">
            {meta.objectives.map((o, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-primary">→</span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {meta.prerequisites.length > 0 && (
        <div className="mt-3 text-sm text-muted">
          <span className="font-medium">Prerequisites: </span>
          {meta.prerequisites.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ", "}
              <Link href={`/lesson/${p.id}`} className="text-primary underline underline-offset-2">
                {p.title}
              </Link>
            </span>
          ))}
        </div>
      )}
    </header>
  );
}

function Footer({ meta }: { meta: LessonMeta }) {
  const { hasRequirements, passedAll, passedCount, totalCount } = useCompletion();
  const [status, setStatus] = useState(meta.initialStatus);
  const [pending, start] = useTransition();

  const completed = status === "completed";
  // Gate: if the lesson has required checks, all must pass before completing.
  const blocked = hasRequirements && !passedAll;

  return (
    <div className="mt-10 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1">
          <div className="text-sm font-medium">
            {completed ? "Lesson completed" : "Completion"}
          </div>
          <div className="text-xs text-muted">
            {hasRequirements
              ? `Pass the required checks to complete (${passedCount}/${totalCount} passed).`
              : "Finish the material, then mark this lesson complete."}
          </div>
        </div>
        {!completed ? (
          <button
            onClick={() =>
              start(async () => {
                await setLessonStatusAction(meta.lessonId, "completed");
                setStatus("completed");
              })
            }
            disabled={blocked || pending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:opacity-90 disabled:opacity-50"
            title={blocked ? "Pass the required checks first" : undefined}
          >
            Mark complete
          </button>
        ) : (
          <button
            onClick={() =>
              start(async () => {
                await setLessonStatusAction(meta.lessonId, "in_progress");
                setStatus("in_progress");
              })
            }
            disabled={pending}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2"
          >
            Mark incomplete
          </button>
        )}
      </div>
    </div>
  );
}

function Notes({ lessonId, initialNote }: { lessonId: string; initialNote: string }) {
  const [note, setNote] = useState(initialNote);
  const [open, setOpen] = useState(Boolean(initialNote));
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function onChange(v: string) {
    setNote(v);
    setSaved("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      await saveNoteAction(lessonId, v);
      setSaved("saved");
    }, 600);
  }

  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-sm font-medium text-muted hover:text-fg"
      >
        <span>{open ? "▾" : "▸"}</span> My notes
        {saved === "saved" && <span className="text-xs text-success">saved</span>}
        {saved === "saving" && <span className="text-xs text-muted">saving…</span>}
      </button>
      {open && (
        <textarea
          value={note}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Jot down questions, summaries, or links to revisit…"
          className="mt-2 h-32 w-full resize-y rounded-lg border border-border bg-surface p-3 text-sm outline-none focus:border-primary"
        />
      )}
    </div>
  );
}

function AddFlashcard({ lessonId }: { lessonId: string }) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  function add() {
    if (!front.trim() || !back.trim()) return;
    start(async () => {
      await addFlashcardAction(front, back, lessonId);
      setFront("");
      setBack("");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-sm font-medium text-muted hover:text-fg"
      >
        <span>{open ? "▾" : "▸"}</span> Add a flashcard from this lesson
        {saved && <span className="text-xs text-success">added ✓</span>}
      </button>
      {open && (
        <div className="mt-2 rounded-lg border border-border bg-surface p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <textarea
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="Front (prompt)"
              className="h-16 resize-y rounded-lg border border-border bg-surface p-2 text-sm outline-none focus:border-primary"
            />
            <textarea
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Back (answer)"
              className="h-16 resize-y rounded-lg border border-border bg-surface p-2 text-sm outline-none focus:border-primary"
            />
          </div>
          <button
            onClick={add}
            disabled={pending || !front.trim() || !back.trim()}
            className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-fg hover:opacity-90 disabled:opacity-50"
          >
            Add to review deck
          </button>
        </div>
      )}
    </div>
  );
}

function Nav({ adjacent }: { adjacent: LessonMeta["adjacent"] }) {
  return (
    <div className="mt-10 flex items-center justify-between gap-3 border-t border-border pt-6">
      {adjacent.prev ? (
        <Link
          href={`/lesson/${adjacent.prev.id}`}
          className="group flex-1 rounded-lg border border-border p-3 text-left hover:border-primary/50"
        >
          <div className="text-xs text-muted">← Previous</div>
          <div className="truncate text-sm font-medium group-hover:text-primary">
            {adjacent.prev.title}
          </div>
        </Link>
      ) : (
        <div className="flex-1" />
      )}
      {adjacent.next ? (
        <Link
          href={`/lesson/${adjacent.next.id}`}
          className="group flex-1 rounded-lg border border-border p-3 text-right hover:border-primary/50"
        >
          <div className="text-xs text-muted">Next →</div>
          <div className="truncate text-sm font-medium group-hover:text-primary">
            {adjacent.next.title}
          </div>
        </Link>
      ) : (
        <div className="flex-1" />
      )}
    </div>
  );
}

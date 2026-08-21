"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useCompletion } from "@/components/lesson/completion-context";
import { recordExerciseAttemptAction } from "@/lib/actions";

type Difficulty = "easy" | "medium" | "hard";
type Kind =
  | "conceptual"
  | "short-answer"
  | "math"
  | "coding"
  | "debugging"
  | "architecture"
  | "mini-project";

const diffTone: Record<Difficulty, string> = {
  easy: "bg-success/15 text-success",
  medium: "bg-warning/15 text-warning",
  hard: "bg-danger/15 text-danger",
};

// A practice exercise with progressive hints and a solution that stays hidden
// until the learner says they've attempted it. Set `required` to make it gate
// lesson completion (default: practice only, does not gate).
export function Exercise({
  id,
  lessonId,
  kind = "conceptual",
  difficulty = "medium",
  hints = [],
  solution,
  required = false,
  children,
}: {
  id: string;
  lessonId: string;
  kind?: Kind;
  difficulty?: Difficulty;
  hints?: string[];
  solution?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  const { register, report } = useCompletion();
  const [shownHints, setShownHints] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    if (required) register(id);
  }, [required, id, register]);

  async function markAttempted() {
    setAttempted(true);
    if (required) report(id, true);
    try {
      await recordExerciseAttemptAction(lessonId, id, { incrementAttempt: true });
    } catch {}
  }

  async function reveal() {
    setShowSolution(true);
    if (!attempted) await markAttempted();
    try {
      await recordExerciseAttemptAction(lessonId, id, { revealedSolution: true });
    } catch {}
  }

  return (
    <div className="my-6 rounded-xl border border-border bg-surface p-5">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">{kind}</span>
        <span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase", diffTone[difficulty])}>
          {difficulty}
        </span>
        {required && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">required</span>}
      </div>

      <div className="text-sm [&>*+*]:mt-2">{children}</div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!attempted && (
          <button
            onClick={markAttempted}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-2"
          >
            Mark as attempted
          </button>
        )}
        {attempted && <span className="text-xs text-success">✓ attempted</span>}

        {hints.length > 0 && shownHints < hints.length && (
          <button
            onClick={() => setShownHints((n) => n + 1)}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-2"
          >
            {shownHints === 0 ? "Show a hint" : "Next hint"} ({shownHints}/{hints.length})
          </button>
        )}

        {solution && !showSolution && (
          <button
            onClick={reveal}
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-fg hover:opacity-90"
          >
            Reveal solution
          </button>
        )}
      </div>

      {shownHints > 0 && (
        <ol className="mt-3 space-y-1.5">
          {hints.slice(0, shownHints).map((h, i) => (
            <li key={i} className="rounded-md bg-surface-2 px-3 py-2 text-xs text-muted">
              <span className="font-semibold">Hint {i + 1}:</span> {h}
            </li>
          ))}
        </ol>
      )}

      {showSolution && solution && (
        <div className="mt-3 rounded-lg border border-success/40 bg-success/5 p-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-success">Solution</div>
          <div className="whitespace-pre-wrap text-sm">{solution}</div>
        </div>
      )}
    </div>
  );
}

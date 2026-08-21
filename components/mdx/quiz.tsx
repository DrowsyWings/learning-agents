"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useCompletion } from "@/components/lesson/completion-context";
import { recordExerciseAttemptAction } from "@/lib/actions";

interface Question {
  prompt: string;
  options: string[];
  answer: number;
  explanation?: string;
}

// A graded multiple-choice knowledge check. Registers as a completion
// requirement: the lesson can't be marked complete until this is passed.
// Feedback and correct answers are only shown AFTER the learner submits.
export function Quiz({
  id,
  lessonId,
  title = "Knowledge check",
  questions,
  passThreshold,
}: {
  id: string;
  lessonId: string;
  title?: string;
  questions: Question[];
  passThreshold?: number; // min correct to pass; default = all
}) {
  const { register, report } = useCompletion();
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const need = passThreshold ?? questions.length;

  useEffect(() => {
    register(id);
  }, [id, register]);

  const correctCount = questions.reduce(
    (n, q, i) => n + (picked[i] === q.answer ? 1 : 0),
    0,
  );
  const passed = submitted && correctCount >= need;

  async function submit() {
    setSubmitted(true);
    const ok = correctCount >= need;
    report(id, ok);
    try {
      await recordExerciseAttemptAction(lessonId, id, {
        solved: ok,
        incrementAttempt: true,
        lastAnswer: JSON.stringify(picked),
      });
    } catch {}
  }

  function reset() {
    setSubmitted(false);
    setPicked({});
    report(id, false);
  }

  const allAnswered = questions.every((_, i) => picked[i] !== undefined);

  return (
    <div className="my-6 rounded-xl border border-border bg-surface p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-sm font-semibold">{title}</span>
        {submitted && (
          <span
            className={clsx(
              "ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium",
              passed ? "bg-success/15 text-success" : "bg-danger/15 text-danger",
            )}
          >
            {correctCount}/{questions.length} — {passed ? "passed" : "try again"}
          </span>
        )}
      </div>

      <ol className="space-y-5">
        {questions.map((q, qi) => (
          <li key={qi}>
            <p className="mb-2 text-sm font-medium">
              {qi + 1}. {q.prompt}
            </p>
            <div className="space-y-1.5">
              {q.options.map((opt, oi) => {
                const chosen = picked[qi] === oi;
                const isCorrect = oi === q.answer;
                return (
                  <button
                    key={oi}
                    disabled={submitted}
                    onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                    className={clsx(
                      "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                      !submitted && chosen && "border-primary bg-primary/10",
                      !submitted && !chosen && "border-border hover:bg-surface-2",
                      submitted && isCorrect && "border-success bg-success/10",
                      submitted && chosen && !isCorrect && "border-danger bg-danger/10",
                      submitted && !isCorrect && !chosen && "border-border opacity-60",
                    )}
                  >
                    <span
                      className={clsx(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px]",
                        chosen ? "border-current" : "border-border",
                      )}
                    >
                      {String.fromCharCode(65 + oi)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
            {submitted && q.explanation && (
              <p className="mt-2 rounded-md bg-surface-2 px-3 py-2 text-xs text-muted">
                {q.explanation}
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-4 flex items-center gap-2">
        {!submitted ? (
          <button
            onClick={submit}
            disabled={!allAnswered}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:opacity-90 disabled:opacity-50"
          >
            Submit answers
          </button>
        ) : (
          !passed && (
            <button
              onClick={reset}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2"
            >
              Retry
            </button>
          )
        )}
        {!allAnswered && !submitted && (
          <span className="text-xs text-muted">Answer every question to submit.</span>
        )}
      </div>
    </div>
  );
}

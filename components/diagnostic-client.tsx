"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import clsx from "clsx";
import { submitDiagnosticAction } from "@/lib/actions";

interface Q {
  id: string;
  prompt: string;
  options: string[];
  concept: string;
}

export function DiagnosticClient({
  questions,
  stageTitles,
}: {
  questions: Q[];
  stageTitles: Record<string, string>;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<
    { score: number; total: number; recommendedStage: string } | null
  >(null);
  const [pending, start] = useTransition();

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  function submit() {
    start(async () => {
      const r = await submitDiagnosticAction(answers);
      setResult(r);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (result) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center">
        <div className="text-sm font-semibold uppercase tracking-wide text-primary">Your placement</div>
        <div className="mt-2 text-4xl font-semibold tabular-nums">
          {result.score}/{result.total}
        </div>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Based on your gaps, we recommend starting at{" "}
          <span className="font-semibold text-fg">
            {stageTitles[result.recommendedStage] ?? result.recommendedStage}
          </span>
          . You can always revisit earlier material from the sidebar.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href={`/curriculum#${result.recommendedStage}`}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:opacity-90"
          >
            Go to recommended stage →
          </Link>
          <button
            onClick={() => {
              setResult(null);
              setAnswers({});
            }}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2"
          >
            Retake
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ol className="space-y-6">
        {questions.map((q, qi) => (
          <li key={q.id} className="rounded-xl border border-border bg-surface p-5">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              {q.concept}
            </div>
            <p className="mb-3 text-sm font-medium">
              {qi + 1}. {q.prompt}
            </p>
            <div className="space-y-1.5">
              {q.options.map((opt, oi) => {
                const chosen = answers[q.id] === oi;
                return (
                  <button
                    key={oi}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className={clsx(
                      "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                      chosen ? "border-primary bg-primary/10" : "border-border hover:bg-surface-2",
                    )}
                  >
                    <span
                      className={clsx(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px]",
                        chosen ? "border-primary text-primary" : "border-border",
                      )}
                    >
                      {String.fromCharCode(65 + oi)}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={submit}
          disabled={!allAnswered || pending}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "Scoring…" : "See my recommended start"}
        </button>
        <span className="text-xs text-muted">
          {Object.keys(answers).length}/{questions.length} answered
        </span>
      </div>
    </div>
  );
}

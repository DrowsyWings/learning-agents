"use client";

import { useState } from "react";
import clsx from "clsx";
import { CopyButton } from "./copy-button";
import { recordExerciseAttemptAction } from "@/lib/actions";

// A non-executing coding tutorial: starter code to copy and run locally, a
// documented expected output, and a solution gated behind "I attempted this".
// There is deliberately NO in-app code execution (see plan): learners run code
// locally, which keeps things safe and free of paid-API/runtime requirements.

export function CodeTutorial({
  title,
  lessonId,
  exerciseId,
  language = "python",
  setup,
  starter,
  solution,
  expectedOutput,
  children,
}: {
  title: string;
  lessonId: string;
  exerciseId: string;
  language?: string;
  setup?: string;
  starter: string;
  solution?: string;
  expectedOutput?: string;
  children?: React.ReactNode;
}) {
  const [tab, setTab] = useState<"starter" | "solution">("starter");
  const [revealed, setRevealed] = useState(false);

  async function reveal() {
    setRevealed(true);
    setTab("solution");
    try {
      await recordExerciseAttemptAction(lessonId, exerciseId, {
        revealedSolution: true,
        incrementAttempt: true,
      });
    } catch {}
  }

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border">
      <div className="flex items-center gap-2 border-b border-border bg-surface-2 px-4 py-2.5">
        <span className="text-sm font-semibold">{title}</span>
        <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] uppercase text-muted">
          {language}
        </span>
        <span className="ml-auto text-[10px] uppercase tracking-wide text-muted">
          run locally — not executed here
        </span>
      </div>

      {children && <div className="border-b border-border px-4 py-3 text-sm [&>*+*]:mt-2">{children}</div>}

      {setup && (
        <div className="border-b border-border px-4 py-3">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Setup</span>
            <CopyButton text={setup} />
          </div>
          <pre className="overflow-x-auto rounded-md bg-[var(--code-bg)] p-3 font-mono text-xs">
            {setup}
          </pre>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border px-3 pt-2">
        <TabButton active={tab === "starter"} onClick={() => setTab("starter")}>
          Starter
        </TabButton>
        {solution && (
          <TabButton
            active={tab === "solution"}
            onClick={() => (revealed ? setTab("solution") : reveal())}
          >
            Solution {revealed ? "" : "🔒"}
          </TabButton>
        )}
        <div className="ml-auto pb-2">
          <CopyButton text={tab === "solution" && revealed ? solution ?? starter : starter} />
        </div>
      </div>

      <div className="relative">
        {tab === "starter" && (
          <pre className="overflow-x-auto bg-[var(--code-bg)] p-4 font-mono text-[13px] leading-relaxed">
            {starter}
          </pre>
        )}
        {tab === "solution" && solution && (
          <>
            {!revealed ? (
              <div className="flex flex-col items-center gap-3 p-8 text-center">
                <p className="max-w-md text-sm text-muted">
                  Try it locally first. The solution unlocks once you&apos;ve made an attempt — that&apos;s
                  how the learning sticks.
                </p>
                <button
                  onClick={reveal}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:opacity-90"
                >
                  I attempted it — reveal solution
                </button>
              </div>
            ) : (
              <pre className="overflow-x-auto bg-[var(--code-bg)] p-4 font-mono text-[13px] leading-relaxed">
                {solution}
              </pre>
            )}
          </>
        )}
      </div>

      {expectedOutput && (
        <div className="border-t border-border px-4 py-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            Expected output
          </div>
          <pre className="overflow-x-auto rounded-md border border-border bg-surface p-3 font-mono text-xs text-success">
            {expectedOutput}
          </pre>
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "rounded-t-md px-3 py-1.5 text-xs font-medium transition-colors",
        active ? "bg-[var(--code-bg)] text-fg" : "text-muted hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

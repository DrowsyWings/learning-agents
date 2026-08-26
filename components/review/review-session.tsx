"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import clsx from "clsx";
import { reviewFlashcardAction } from "@/lib/actions";

interface Card {
  id: number;
  front: string;
  back: string;
}

const GRADES = [
  { label: "Again", grade: 1, tone: "bg-danger/15 text-danger hover:bg-danger/25" },
  { label: "Hard", grade: 3, tone: "bg-warning/15 text-warning hover:bg-warning/25" },
  { label: "Good", grade: 4, tone: "bg-primary/15 text-primary hover:bg-primary/25" },
  { label: "Easy", grade: 5, tone: "bg-success/15 text-success hover:bg-success/25" },
];

export function ReviewSession({ cards }: { cards: Card[] }) {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const [pending, start] = useTransition();

  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <div className="text-3xl">✅</div>
        <h3 className="mt-2 font-semibold">Nothing due right now</h3>
        <p className="mt-1 text-sm text-muted">
          Add cards below, or come back when reviews are scheduled. Spaced repetition works best in
          short, daily sessions.
        </p>
      </div>
    );
  }

  if (i >= cards.length) {
    return (
      <div className="rounded-xl border border-success/40 bg-success/5 p-8 text-center">
        <div className="text-3xl">🎉</div>
        <h3 className="mt-2 font-semibold">Session complete</h3>
        <p className="mt-1 text-sm text-muted">You reviewed {done} card{done === 1 ? "" : "s"}.</p>
        <button
          onClick={() => router.refresh()}
          className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2"
        >
          Refresh for more
        </button>
      </div>
    );
  }

  const card = cards[i];

  function grade(g: number) {
    start(async () => {
      await reviewFlashcardAction(card.id, g);
      setDone((d) => d + 1);
      setFlipped(false);
      setI((n) => n + 1);
    });
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs text-muted">
        <span>
          Card {i + 1} of {cards.length}
        </span>
        <span>{done} reviewed</span>
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className="flex min-h-40 w-full flex-col items-center justify-center rounded-xl border border-border bg-surface p-6 text-center transition-colors hover:border-primary/40"
      >
        <div className="text-base font-medium">{card.front}</div>
        {flipped ? (
          <div className="mt-4 w-full border-t border-border pt-4 text-sm text-muted">
            {card.back}
          </div>
        ) : (
          <div className="mt-4 text-xs text-muted">Click to reveal answer</div>
        )}
      </button>

      {flipped ? (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {GRADES.map((g) => (
            <button
              key={g.grade}
              disabled={pending}
              onClick={() => grade(g.grade)}
              className={clsx(
                "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors disabled:opacity-50",
                g.tone,
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setFlipped(true)}
          className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-fg hover:opacity-90"
        >
          Show answer
        </button>
      )}
    </div>
  );
}

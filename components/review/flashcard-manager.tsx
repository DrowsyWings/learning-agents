"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addFlashcardAction, deleteFlashcardAction } from "@/lib/actions";

interface Card {
  id: number;
  front: string;
  back: string;
  lessonTitle: string | null;
  dueLabel: string;
}

export function FlashcardManager({ cards }: { cards: Card[] }) {
  const router = useRouter();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [pending, start] = useTransition();

  function add() {
    if (!front.trim() || !back.trim()) return;
    start(async () => {
      await addFlashcardAction(front, back);
      setFront("");
      setBack("");
      router.refresh();
    });
  }

  function remove(id: number) {
    start(async () => {
      await deleteFlashcardAction(id);
      router.refresh();
    });
  }

  return (
    <div>
      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-2 text-sm font-medium">Add a card</div>
        <div className="grid gap-2 sm:grid-cols-2">
          <textarea
            value={front}
            onChange={(e) => setFront(e.target.value)}
            placeholder="Front (prompt / question)"
            className="h-20 resize-y rounded-lg border border-border bg-surface p-2.5 text-sm outline-none focus:border-primary"
          />
          <textarea
            value={back}
            onChange={(e) => setBack(e.target.value)}
            placeholder="Back (answer)"
            className="h-20 resize-y rounded-lg border border-border bg-surface p-2.5 text-sm outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={add}
          disabled={pending || !front.trim() || !back.trim()}
          className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:opacity-90 disabled:opacity-50"
        >
          Add card
        </button>
      </div>

      {cards.length > 0 && (
        <ul className="mt-4 space-y-2">
          {cards.map((c) => (
            <li
              key={c.id}
              className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3"
            >
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{c.front}</div>
                <div className="truncate text-xs text-muted">{c.back}</div>
                <div className="mt-1 text-[11px] text-muted">
                  {c.lessonTitle ? `from ${c.lessonTitle} · ` : ""}
                  {c.dueLabel}
                </div>
              </div>
              <button
                onClick={() => remove(c.id)}
                disabled={pending}
                aria-label="Delete card"
                className="shrink-0 rounded-md border border-border px-2 py-1 text-xs text-muted hover:bg-surface-2 hover:text-danger disabled:opacity-50"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

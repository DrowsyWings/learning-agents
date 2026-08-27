"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { stages, mathTrack } from "@/content";
import type { Lesson } from "@/content";
import { Badge } from "@/components/ui";

interface Entry {
  lesson: Lesson;
  stageTitle: string;
  moduleTitle: string;
  haystack: string;
}

// Flat, searchable catalog built once from the in-memory curriculum.
function buildCatalog(): Entry[] {
  const entries: Entry[] = [];
  const push = (lesson: Lesson, stageTitle: string, moduleTitle: string) => {
    entries.push({
      lesson,
      stageTitle,
      moduleTitle,
      haystack: [
        lesson.title,
        lesson.summary,
        lesson.objectives.join(" "),
        (lesson.tags ?? []).join(" "),
        stageTitle,
        moduleTitle,
      ]
        .join(" ")
        .toLowerCase(),
    });
  };
  for (const stage of stages) {
    for (const mod of stage.modules) {
      for (const l of mod.lessons) push(l, stage.title, mod.title);
    }
  }
  for (const mod of mathTrack) {
    for (const l of mod.lessons) push(l, "Mathematics Track", mod.title);
  }
  return entries;
}

export function SearchClient() {
  const catalog = useMemo(() => buildCatalog(), []);
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    const terms = query.split(/\s+/);
    return catalog
      .filter((e) => terms.every((t) => e.haystack.includes(t)))
      .slice(0, 50);
  }, [q, catalog]);

  return (
    <div>
      <div className="relative">
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search lessons by title, concept, tag…"
          className="w-full rounded-xl border border-border bg-surface px-4 py-3 pl-11 text-sm outline-none focus:border-primary"
        />
        <svg
          className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      </div>

      <div className="mt-5">
        {q.trim() === "" ? (
          <p className="text-sm text-muted">
            Type to search all {catalog.length} lessons across the curriculum and math track.
          </p>
        ) : results.length === 0 ? (
          <p className="text-sm text-muted">No lessons match “{q}”.</p>
        ) : (
          <>
            <p className="mb-3 text-xs text-muted">
              {results.length} result{results.length === 1 ? "" : "s"}
            </p>
            <ul className="space-y-2">
              {results.map((e) => (
                <li key={e.lesson.id}>
                  <Link
                    href={`/lesson/${e.lesson.id}`}
                    className="block rounded-lg border border-border bg-surface p-3 transition-colors hover:border-primary/50"
                  >
                    <div className="mb-0.5 flex items-center gap-2">
                      <span className="text-[11px] text-muted">
                        {e.stageTitle} · {e.moduleTitle}
                      </span>
                      <Badge tone={e.lesson.difficulty} className="ml-auto">
                        {e.lesson.difficulty}
                      </Badge>
                    </div>
                    <div className="text-sm font-medium">{e.lesson.title}</div>
                    <div className="text-xs text-muted">{e.lesson.summary}</div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { stages, mathTrack, isAuthored } from "@/content";
import type { Module } from "@/content";

type ProgressMap = Record<string, string>;

function StatusDot({ status }: { status?: string }) {
  const cls =
    status === "completed"
      ? "bg-success"
      : status === "in_progress"
        ? "bg-warning"
        : "bg-border";
  return <span className={clsx("inline-block h-2 w-2 shrink-0 rounded-full", cls)} />;
}

function ModuleGroup({
  mod,
  progress,
  pathname,
}: {
  mod: Module;
  progress: ProgressMap;
  pathname: string;
}) {
  return (
    <div className="mt-2">
      <div className="px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted">
        {mod.title}
      </div>
      <ul>
        {mod.lessons.map((l) => {
          const href = `/lesson/${l.id}`;
          const active = pathname === href;
          return (
            <li key={l.id}>
              <Link
                href={href}
                className={clsx(
                  "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-fg/80 hover:bg-surface-2",
                )}
              >
                <StatusDot status={progress[l.id]} />
                <span className="truncate">{l.title}</span>
                {!isAuthored(l.id) && (
                  <span className="ml-auto text-[10px] text-muted">soon</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Sidebar({ progress }: { progress: ProgressMap }) {
  const pathname = usePathname();
  const [openStage, setOpenStage] = useState<string | null>(() => {
    // Open the stage containing the current lesson, if any.
    const match = pathname.match(/\/lesson\/(s\d+)/);
    return match ? match[1] : "s1";
  });

  return (
    <nav className="flex h-full flex-col gap-1 overflow-y-auto p-3 text-sm">
      <Link
        href="/curriculum"
        className={clsx(
          "rounded-md px-3 py-2 font-medium",
          pathname === "/curriculum" ? "bg-primary/10 text-primary" : "hover:bg-surface-2",
        )}
      >
        Curriculum overview
      </Link>

      <div className="flex gap-1 md:hidden">
        <Link
          href="/review"
          className={clsx(
            "flex-1 rounded-md px-3 py-2 text-center font-medium",
            pathname === "/review" ? "bg-primary/10 text-primary" : "hover:bg-surface-2",
          )}
        >
          Review
        </Link>
        <Link
          href="/search"
          className={clsx(
            "flex-1 rounded-md px-3 py-2 text-center font-medium",
            pathname === "/search" ? "bg-primary/10 text-primary" : "hover:bg-surface-2",
          )}
        >
          Search
        </Link>
      </div>

      {stages.map((stage) => {
        const open = openStage === stage.id;
        const ids = stage.modules.flatMap((m) => m.lessons.map((l) => l.id));
        const done = ids.filter((id) => progress[id] === "completed").length;
        return (
          <div key={stage.id} className="rounded-lg">
            <button
              onClick={() => setOpenStage(open ? null : stage.id)}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left hover:bg-surface-2"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-2 text-xs font-semibold">
                {stage.number}
              </span>
              <span className="flex-1 truncate font-medium">{stage.title}</span>
              <span className="text-[10px] tabular-nums text-muted">
                {done}/{ids.length}
              </span>
              <svg
                className={clsx("h-3.5 w-3.5 text-muted transition-transform", open && "rotate-90")}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
            {open && (
              <div className="pb-2 pl-1">
                {stage.modules.map((mod) => (
                  <ModuleGroup key={mod.id} mod={mod} progress={progress} pathname={pathname} />
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="mt-2 border-t border-border pt-2">
        <button
          onClick={() => setOpenStage(openStage === "math" ? null : "math")}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left hover:bg-surface-2"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-2 text-xs font-semibold">
            ∑
          </span>
          <span className="flex-1 font-medium">Mathematics Track</span>
          <svg
            className={clsx(
              "h-3.5 w-3.5 text-muted transition-transform",
              openStage === "math" && "rotate-90",
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
        {openStage === "math" && (
          <div className="pb-2 pl-1">
            {mathTrack.map((mod) => (
              <ModuleGroup key={mod.id} mod={mod} progress={progress} pathname={pathname} />
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

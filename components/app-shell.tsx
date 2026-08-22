"use client";

import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { Sidebar } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

type ProgressMap = Record<string, string>;

export function AppShell({
  progress,
  dueCount = 0,
  children,
}: {
  progress: ProgressMap;
  dueCount?: number;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-full flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur">
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-surface-2 lg:hidden"
          aria-label="Toggle navigation"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-fg">
            α
          </span>
          <span className="hidden sm:inline">Agents University</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 text-sm md:flex">
          <TopLink href="/">Dashboard</TopLink>
          <TopLink href="/curriculum">Curriculum</TopLink>
          <TopLink href="/lab">Coding Lab</TopLink>
          <TopLink href="/review">
            Review
            {dueCount > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-fg">
                {dueCount}
              </span>
            )}
          </TopLink>
          <TopLink href="/diagnostic">Diagnostic</TopLink>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-surface-2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar — static on desktop, drawer on mobile */}
        <aside className="hidden w-72 shrink-0 border-r border-border bg-surface lg:block">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
            <Sidebar progress={progress} />
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="absolute left-0 top-0 h-full w-72 border-r border-border bg-surface">
              <div className="flex h-14 items-center justify-between border-b border-border px-4">
                <span className="font-semibold">Navigation</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-2"
                  aria-label="Close navigation"
                >
                  ✕
                </button>
              </div>
              <div className="h-[calc(100%-3.5rem)]" onClick={() => setMobileOpen(false)}>
                <Sidebar progress={progress} />
              </div>
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

function TopLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-fg/80 transition-colors hover:bg-surface-2",
      )}
    >
      {children}
    </Link>
  );
}

"use client";

import { useEffect, useState } from "react";

// Inlined in <head> (see app/layout.tsx) so the correct theme is applied before
// first paint — avoids a light/dark flash on load.
export const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch(e){}
})();
`;

export function ThemeToggle() {
  const [{ dark, mounted }, setState] = useState({ dark: false, mounted: false });

  useEffect(() => {
    // Sync the toggle with the theme the pre-paint script (themeInitScript) already
    // applied to <html>. The DOM is the source of truth and is unavailable during
    // SSR, so this one-time read must happen on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ dark: document.documentElement.classList.contains("dark"), mounted: true });
  }, []);

  function toggle() {
    const next = !dark;
    setState((s) => ({ ...s, dark: next }));
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle color theme"
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-fg transition-colors hover:bg-surface-2"
    >
      {/* Avoid hydration mismatch: render a neutral icon until mounted. */}
      {!mounted ? (
        <span className="block h-4 w-4" />
      ) : dark ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}

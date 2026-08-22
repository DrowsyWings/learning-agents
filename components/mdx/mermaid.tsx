"use client";

import { useEffect, useId, useRef, useState } from "react";

// Renders a Mermaid diagram client-side. Theme follows the current light/dark
// mode by reading the `.dark` class and re-rendering on change.
export function Mermaid({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      try {
        const mermaid = (await import("mermaid")).default;
        const isDark = document.documentElement.classList.contains("dark");
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? "dark" : "neutral",
          securityLevel: "strict",
          fontFamily: "inherit",
        });
        const { svg } = await mermaid.render(`m${rawId}`, chart);
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg;
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Diagram error");
      }
    }

    render();

    // Re-render when the theme class toggles.
    const observer = new MutationObserver(render);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [chart, rawId]);

  if (error) {
    return (
      <pre className="my-5 overflow-x-auto rounded-lg border border-danger/40 bg-danger/5 p-3 text-xs text-danger">
        Diagram failed to render: {error}
      </pre>
    );
  }

  return (
    <div
      ref={ref}
      className="my-5 flex justify-center overflow-x-auto rounded-lg border border-border bg-surface p-4"
    />
  );
}

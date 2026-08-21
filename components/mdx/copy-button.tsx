"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {}
      }}
      className="rounded-md border border-border bg-surface px-2 py-1 text-xs text-muted transition-colors hover:bg-surface-2"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

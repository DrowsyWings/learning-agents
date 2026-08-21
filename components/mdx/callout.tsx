import clsx from "clsx";

type Variant = "note" | "tip" | "warning" | "math" | "key";

const styles: Record<Variant, { border: string; bg: string; label: string }> = {
  note: { border: "border-primary/40", bg: "bg-primary/5", label: "Note" },
  tip: { border: "border-success/40", bg: "bg-success/5", label: "Tip" },
  warning: { border: "border-warning/50", bg: "bg-warning/10", label: "Watch out" },
  math: { border: "border-accent/40", bg: "bg-accent/5", label: "Math" },
  key: { border: "border-primary/50", bg: "bg-primary/10", label: "Key idea" },
};

export function Callout({
  variant = "note",
  title,
  children,
}: {
  variant?: Variant;
  title?: string;
  children: React.ReactNode;
}) {
  const s = styles[variant];
  return (
    <div className={clsx("my-5 rounded-lg border px-4 py-3", s.border, s.bg)}>
      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
        {title ?? s.label}
      </div>
      <div className="text-sm [&>*+*]:mt-2">{children}</div>
    </div>
  );
}

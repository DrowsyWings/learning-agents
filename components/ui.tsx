import Link from "next/link";
import clsx from "clsx";

export function Card({
  className,
  children,
  id,
}: {
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <div
      id={id}
      className={clsx(
        "rounded-xl border border-border bg-surface p-5 shadow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

const diffStyles: Record<string, string> = {
  intro: "bg-accent/15 text-accent",
  core: "bg-primary/15 text-primary",
  advanced: "bg-warning/15 text-warning",
  research: "bg-danger/15 text-danger",
};

export function Badge({
  children,
  tone = "muted",
  className,
}: {
  children: React.ReactNode;
  tone?: "muted" | "primary" | "success" | "warning" | "danger" | keyof typeof diffStyles;
  className?: string;
}) {
  const tones: Record<string, string> = {
    muted: "bg-surface-2 text-muted",
    primary: "bg-primary/15 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/15 text-danger",
    ...diffStyles,
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone] ?? tones.muted,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
      <div
        className="h-full rounded-full bg-primary transition-all"
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "outline";
  className?: string;
}) {
  return (
    <Link href={href} className={clsx(buttonClasses(variant), className)}>
      {children}
    </Link>
  );
}

export function buttonClasses(variant: "primary" | "ghost" | "outline" = "primary") {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-primary text-primary-fg hover:opacity-90",
    outline: "border border-border bg-surface hover:bg-surface-2",
    ghost: "hover:bg-surface-2",
  };
  return clsx(base, variants[variant]);
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">
          {eyebrow}
        </div>
      )}
      <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
    </div>
  );
}

// Curated external resources block. Links are authored/verified by hand during
// content authoring — never auto-generated — per the no-fabricated-sources rule.

type Kind = "course" | "paper" | "docs" | "blog" | "repo" | "video";

const kindLabel: Record<Kind, string> = {
  course: "Course",
  paper: "Paper",
  docs: "Docs",
  blog: "Blog",
  repo: "Repo",
  video: "Video",
};

export function ResourceList({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wide text-muted">
        External resources
      </div>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}

export function Resource({
  title,
  source,
  url,
  kind = "docs",
  children,
}: {
  title: string;
  source: string;
  url: string;
  kind?: Kind;
  children?: React.ReactNode;
}) {
  return (
    <li className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
          {kindLabel[kind]}
        </span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline underline-offset-2"
        >
          {title}
        </a>
        <span className="text-xs text-muted">· {source}</span>
      </div>
      {children && <p className="mt-1 text-sm text-muted">{children}</p>}
    </li>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getStage, getLesson } from "@/content";
import { Card, Badge, ButtonLink } from "@/components/ui";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
      {children}
    </div>
  );
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();

  const isCapstone = project.stageId === "capstone";
  const stage = isCapstone ? undefined : getStage(project.stageId);
  const prereqs = (project.prerequisiteLessons ?? [])
    .map((pid) => ({ id: pid, lesson: getLesson(pid) }))
    .filter((p) => p.lesson);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/lab"
        className="text-sm font-medium text-muted underline underline-offset-2 hover:text-fg"
      >
        ← All projects
      </Link>

      <div className="mt-4 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {stage ? (
            <Badge tone="primary">Stage {stage.number}</Badge>
          ) : (
            <Badge tone="primary">Capstone</Badge>
          )}
          {project.estHours && <Badge>{project.estHours}</Badge>}
        </div>
        <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{project.title}</h1>
        <p className="mt-2 text-muted">{project.summary}</p>
      </div>

      {project.brief && (
        <Card className="mb-6">
          <SectionLabel>The brief</SectionLabel>
          <p className="text-sm leading-relaxed">{project.brief}</p>
        </Card>
      )}

      {prereqs.length > 0 && (
        <div className="mb-6">
          <SectionLabel>Review first</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {prereqs.map(({ id: pid, lesson }) => (
              <Link
                key={pid}
                href={`/lesson/${pid}`}
                className="rounded-full border border-border bg-surface-2/60 px-3 py-1 text-sm hover:border-primary/50 hover:text-primary"
              >
                {lesson!.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <SectionLabel>Deliverables</SectionLabel>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {project.deliverables.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </Card>
        {project.acceptance && project.acceptance.length > 0 && (
          <Card>
            <SectionLabel>Definition of done</SectionLabel>
            <ul className="space-y-1 pl-0 text-sm">
              {project.acceptance.map((a, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden className="text-primary">✓</span>
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <div className="mb-6">
        <SectionLabel>Milestones</SectionLabel>
        <div className="space-y-4">
          {project.milestones.map((m, i) => (
            <Card key={i}>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="font-medium">{m.title}</div>
                  <p className="mt-0.5 text-sm text-muted">{m.goal}</p>
                  {m.steps && m.steps.length > 0 && (
                    <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
                      {m.steps.map((s, j) => (
                        <li key={j}>{s}</li>
                      ))}
                    </ol>
                  )}
                  {m.check && (
                    <p className="mt-3 rounded-lg border border-dashed border-border bg-surface-2/50 px-3 py-2 text-sm">
                      <span className="font-medium text-fg">Checkpoint: </span>
                      <span className="text-muted">{m.check}</span>
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {project.scaffold && project.scaffold.length > 0 && (
        <Card className="mb-6">
          <SectionLabel>Suggested scaffold</SectionLabel>
          <ul className="space-y-1 font-mono text-xs leading-relaxed sm:text-sm">
            {project.scaffold.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </Card>
      )}

      {project.stretch && project.stretch.length > 0 && (
        <Card className="mb-6">
          <SectionLabel>Stretch goals</SectionLabel>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {project.stretch.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </Card>
      )}

      {project.pitfalls && project.pitfalls.length > 0 && (
        <Card className="mb-6 border-amber-500/30 bg-amber-500/5">
          <SectionLabel>Common pitfalls</SectionLabel>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {project.pitfalls.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </Card>
      )}

      {project.localNote && (
        <div className="mb-6 rounded-xl border border-dashed border-border bg-surface-2/50 p-4 text-sm text-muted">
          <strong className="text-fg">Stays local:</strong> {project.localNote}
        </div>
      )}

      {stage && (
        <ButtonLink href={`/curriculum#${stage.id}`} variant="outline">
          Review Stage {stage.number} lessons →
        </ButtonLink>
      )}
    </div>
  );
}

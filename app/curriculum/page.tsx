import Link from "next/link";
import { stages, mathTrack, getProject } from "@/content";
import { getAllProgress } from "@/lib/db/queries";
import { Card, Badge, SectionHeading } from "@/components/ui";

export default function CurriculumPage() {
  const progress = getAllProgress();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <SectionHeading
        eyebrow="Roadmap"
        title="Complete curriculum"
        description="Eleven cumulative stages plus a dedicated mathematics track. Architectures are taught before frameworks; every stage ends in a build."
      />

      <div className="space-y-10">
        {stages.map((stage) => {
          const project = stage.projectId ? getProject(stage.projectId) : undefined;
          return (
            <section key={stage.id} id={stage.id} className="scroll-mt-20">
              <div className="mb-3 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-semibold text-primary">
                  {stage.number}
                </span>
                <div>
                  <h2 className="text-xl font-semibold">{stage.title}</h2>
                  <p className="text-sm text-muted">{stage.summary}</p>
                </div>
              </div>

              <div className="space-y-4">
                {stage.modules.map((mod) => (
                  <Card key={mod.id} className="p-4">
                    <div className="mb-2 text-sm font-semibold">{mod.title}</div>
                    <ul className="divide-y divide-border">
                      {mod.lessons.map((l) => (
                        <li key={l.id}>
                          <Link
                            href={`/lesson/${l.id}`}
                            className="flex items-center gap-3 py-2 hover:text-primary"
                          >
                            <StatusIcon status={progress[l.id]} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{l.title}</span>
                              <span className="block truncate text-xs text-muted">{l.summary}</span>
                            </span>
                            <Badge tone={l.difficulty}>{l.difficulty}</Badge>
                            <span className="hidden w-14 shrink-0 text-right text-xs tabular-nums text-muted sm:block">
                              {l.estMinutes}m
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Card>
                ))}

                {project && (
                  <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4">
                    <div className="flex items-center gap-2">
                      <Badge tone="primary">Stage project</Badge>
                      <span className="text-sm font-semibold">{project.title}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{project.summary}</p>
                    <Link
                      href={`/lab#${project.id}`}
                      className="mt-2 inline-block text-sm font-medium text-primary underline underline-offset-2"
                    >
                      View in Coding Lab →
                    </Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {/* Math track */}
        <section id="math" className="scroll-mt-20">
          <div className="mb-3 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-lg font-semibold text-accent">
              ∑
            </span>
            <div>
              <h2 className="text-xl font-semibold">Mathematics Track</h2>
              <p className="text-sm text-muted">
                Only the mathematics AI/agent engineering actually uses — each topic tied back to the
                systems it powers.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {mathTrack.map((mod) => (
              <Card key={mod.id} className="p-4">
                <div className="mb-2 text-sm font-semibold">{mod.title}</div>
                <ul className="divide-y divide-border">
                  {mod.lessons.map((l) => (
                    <li key={l.id}>
                      <Link
                        href={`/lesson/${l.id}`}
                        className="flex items-center gap-3 py-2 hover:text-primary"
                      >
                        <StatusIcon status={progress[l.id]} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{l.title}</span>
                          <span className="block truncate text-xs text-muted">{l.summary}</span>
                        </span>
                        <Badge tone={l.difficulty}>{l.difficulty}</Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status?: string }) {
  if (status === "completed")
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success text-[11px] text-white">
        ✓
      </span>
    );
  if (status === "in_progress")
    return <span className="h-3 w-3 shrink-0 rounded-full bg-warning" />;
  return <span className="h-3 w-3 shrink-0 rounded-full border border-border" />;
}

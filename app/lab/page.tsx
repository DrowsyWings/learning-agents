import Link from "next/link";
import { projects, getStage } from "@/content";
import { Card, Badge, SectionHeading } from "@/components/ui";

export default function LabPage() {
  const stageProjects = projects.filter((p) => p.stageId !== "capstone");
  const capstone = projects.find((p) => p.stageId === "capstone");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <SectionHeading
        eyebrow="Coding Lab"
        title="Projects & build tracks"
        description="Every stage culminates in a build. Each project is a guided spec — problem, deliverables, and milestones — not a handed-over solution. Code is written and run locally; lessons provide starter code and documented expected outputs."
      />

      <div className="mb-8 rounded-xl border border-dashed border-border bg-surface-2/50 p-4 text-sm text-muted">
        <strong className="text-fg">How the lab works:</strong> coding tutorials live inside lessons
        as copyable starter code with documented expected output and gated solutions. There is no
        in-app execution — you run everything locally, which keeps it safe and free of paid-API
        requirements. Mock/local alternatives are provided so exercises never need a paid key.
      </div>

      <div className="space-y-5">
        {stageProjects.map((p) => {
          const stage = getStage(p.stageId);
          return (
            <Card key={p.id} id={p.id} className="scroll-mt-20">
              <div className="flex flex-wrap items-center gap-2">
                {stage && <Badge tone="primary">Stage {stage.number}</Badge>}
                <h2 className="text-lg font-semibold">{p.title}</h2>
              </div>
              <p className="mt-1 text-sm text-muted">{p.summary}</p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                    Deliverables
                  </div>
                  <ul className="list-disc space-y-0.5 pl-5 text-sm">
                    {p.deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                    Milestones
                  </div>
                  <ol className="space-y-1 text-sm">
                    {p.milestones.map((m, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[11px] font-semibold">
                          {i + 1}
                        </span>
                        <span>
                          <span className="font-medium">{m.title}:</span>{" "}
                          <span className="text-muted">{m.goal}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Link
                  href={`/lab/${p.id}`}
                  className="text-sm font-medium text-primary underline underline-offset-2"
                >
                  View project guide →
                </Link>
                {stage && (
                  <Link
                    href={`/curriculum#${stage.id}`}
                    className="text-sm font-medium text-muted underline underline-offset-2 hover:text-fg"
                  >
                    Review stage {stage.number} lessons
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {capstone && (
        <div className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Final capstone</h2>
          <Card id="capstone" className="scroll-mt-20 border-primary/40 bg-primary/5">
            <h3 className="text-lg font-semibold">{capstone.title}</h3>
            <p className="mt-1 text-sm text-muted">{capstone.summary}</p>
            <Link
              href={`/lab/${capstone.id}`}
              className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-2"
            >
              View capstone guide →
            </Link>
            <div className="mt-4">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                Milestones
              </div>
              <ol className="space-y-1 text-sm">
                {capstone.milestones.map((m, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                      {i + 1}
                    </span>
                    <span>
                      <span className="font-medium">{m.title}:</span>{" "}
                      <span className="text-muted">{m.goal}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

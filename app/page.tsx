import Link from "next/link";
import {
  stages,
  totals,
  lessonOrder,
  getLesson,
  getStage,
} from "@/content";
import {
  getProgressStats,
  getAllProgress,
  getLatestDiagnostic,
  listBookmarks,
  getFlashcardCounts,
} from "@/lib/db/queries";
import { Card, ProgressBar, Badge, ButtonLink } from "@/components/ui";

export default function DashboardPage() {
  const stats = getProgressStats();
  const progress = getAllProgress();
  const diagnostic = getLatestDiagnostic();
  const bookmarks = listBookmarks();
  const cards = getFlashcardCounts();

  // "Continue" = first lesson in curriculum order that isn't completed.
  const nextId = lessonOrder().find((id) => progress[id] !== "completed");
  const nextLesson = nextId ? getLesson(nextId) : undefined;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold sm:text-3xl">Welcome back, Learner</h1>
        <p className="mt-2 text-muted">
          A project-driven path from deep-learning foundations to research-grade, production AI agents.
        </p>
      </div>

      {/* Stat row */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Overall progress" value={`${stats.percent}%`} />
        <Stat label="Lessons completed" value={`${stats.completed}/${stats.totalLessons}`} />
        <Stat label="In progress" value={`${stats.inProgress}`} />
        <Stat label="Stages" value={`${totals.stages}`} />
      </div>

      <Card className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium">Curriculum progress</span>
          <span className="text-sm text-muted">{stats.percent}%</span>
        </div>
        <ProgressBar percent={stats.percent} />
      </Card>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        {/* Continue learning */}
        <Card>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">
            Continue learning
          </div>
          {nextLesson ? (
            <>
              <h2 className="text-lg font-semibold">{nextLesson.title}</h2>
              <p className="mt-1 text-sm text-muted">{nextLesson.summary}</p>
              <div className="mt-4">
                <ButtonLink href={`/lesson/${nextLesson.id}`}>Open lesson →</ButtonLink>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">You&apos;ve completed everything. 🎉</p>
          )}
        </Card>

        {/* Diagnostic */}
        <Card>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">
            Placement
          </div>
          {diagnostic ? (
            <>
              <h2 className="text-lg font-semibold">
                Score {diagnostic.score}/{diagnostic.total}
              </h2>
              <p className="mt-1 text-sm text-muted">
                Recommended start:{" "}
                <Link
                  className="font-medium text-primary underline underline-offset-2"
                  href={`/curriculum#${diagnostic.recommendedStage}`}
                >
                  {getStage(diagnostic.recommendedStage)?.title ?? diagnostic.recommendedStage}
                </Link>
              </p>
              <div className="mt-4">
                <ButtonLink href="/diagnostic" variant="outline">
                  Retake diagnostic
                </ButtonLink>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold">Find your starting point</h2>
              <p className="mt-1 text-sm text-muted">
                Take a short diagnostic so you can skip what you already know.
              </p>
              <div className="mt-4">
                <ButtonLink href="/diagnostic">Start diagnostic</ButtonLink>
              </div>
            </>
          )}
        </Card>

        {/* Review */}
        <Card>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">
            Spaced repetition
          </div>
          {cards.total > 0 ? (
            <>
              <h2 className="text-lg font-semibold">
                {cards.due} card{cards.due === 1 ? "" : "s"} due
              </h2>
              <p className="mt-1 text-sm text-muted">
                {cards.total} total · {cards.learned} in rotation.
              </p>
              <div className="mt-4">
                <ButtonLink href="/review" variant={cards.due > 0 ? "primary" : "outline"}>
                  {cards.due > 0 ? "Review now →" : "Manage cards"}
                </ButtonLink>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold">Build durable memory</h2>
              <p className="mt-1 text-sm text-muted">
                Create flashcards and let SM-2 schedule your reviews.
              </p>
              <div className="mt-4">
                <ButtonLink href="/review" variant="outline">
                  Add flashcards
                </ButtonLink>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Stage grid */}
      <h2 className="mb-4 text-lg font-semibold">The 11 stages</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {stages.map((stage) => {
          const st = stats.perStage.find((p) => p.stageId === stage.id)!;
          const pct = st.total ? Math.round((st.completed / st.total) * 100) : 0;
          return (
            <Link key={stage.id} href={`/curriculum#${stage.id}`}>
              <Card className="h-full transition-colors hover:border-primary/50">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-semibold text-primary">
                    {stage.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold">{stage.title}</h3>
                    <p className="mt-0.5 text-sm text-muted">{stage.subtitle}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <ProgressBar percent={pct} />
                  <span className="shrink-0 text-xs tabular-nums text-muted">
                    {st.completed}/{st.total}
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {bookmarks.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Bookmarks</h2>
          <div className="flex flex-wrap gap-2">
            {bookmarks.map((id) => {
              const l = getLesson(id);
              if (!l) return null;
              return (
                <Link key={id} href={`/lesson/${id}`}>
                  <Badge tone="primary">{l.title}</Badge>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
      <div className="mt-1 text-xs text-muted">{label}</div>
    </Card>
  );
}

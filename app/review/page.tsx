import Link from "next/link";
import {
  getDueFlashcards,
  listFlashcards,
  getFlashcardCounts,
  getWeakLessons,
  getLatestDiagnosticAnswers,
} from "@/lib/db/queries";
import { getLesson, getStage, getStageIdForLesson } from "@/content";
import { recommendStage } from "@/lib/placement";
import { ReviewSession } from "@/components/review/review-session";
import { FlashcardManager } from "@/components/review/flashcard-manager";
import { Card, Badge, SectionHeading } from "@/components/ui";

function stageTitleFor(lessonId: string): string {
  const sid = getStageIdForLesson(lessonId);
  if (!sid) return "";
  if (sid === "math") return "Mathematics Track";
  return getStage(sid)?.title ?? "";
}

function dueLabel(dueAt: string): string {
  const diffMs = new Date(dueAt).getTime() - Date.now();
  if (diffMs <= 0) return "due now";
  const days = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
  return days <= 1 ? "due tomorrow" : `due in ${days} days`;
}

interface Rec {
  text: string;
  href: string;
  cta: string;
}

export default function ReviewPage() {
  const due = getDueFlashcards();
  const all = listFlashcards();
  const counts = getFlashcardCounts();
  const weak = getWeakLessons();
  const answers = getLatestDiagnosticAnswers();

  // Build revision recommendations from three signals: due cards, weak lessons,
  // and diagnostic stage gaps.
  const recs: Rec[] = [];
  if (counts.due > 0) {
    recs.push({
      text: `${counts.due} flashcard${counts.due === 1 ? "" : "s"} due for review`,
      href: "#session",
      cta: "Review now",
    });
  }
  for (const w of weak.slice(0, 4)) {
    const lesson = getLesson(w.lessonId);
    if (!lesson) continue;
    const reason = w.failed > 0 ? "unsolved exercises" : "needed the solution";
    recs.push({
      text: `Revisit “${lesson.title}” — ${reason}`,
      href: `/lesson/${w.lessonId}`,
      cta: "Open lesson",
    });
  }
  if (answers) {
    const placement = recommendStage(answers);
    for (const s of placement.perStage) {
      if (s.correct < s.total) {
        const stage = getStage(s.stageId);
        recs.push({
          text: `Diagnostic gap in ${stage?.title ?? s.stageId} (${s.correct}/${s.total})`,
          href: `/curriculum#${s.stageId}`,
          cta: "Go to stage",
        });
      }
    }
  }

  const sessionCards = due.map((c) => ({ id: c.id, front: c.front, back: c.back }));
  const managerCards = all.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    lessonTitle: c.lessonId ? (getLesson(c.lessonId)?.title ?? null) : null,
    dueLabel: dueLabel(c.dueAt),
  }));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <SectionHeading
        eyebrow="Revision"
        title="Review & spaced repetition"
        description="Reinforce what you've learned with flashcards scheduled by the SM-2 algorithm, and get targeted recommendations based on where you've struggled."
      />

      {/* Counts */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <Card className="p-4">
          <div className="text-2xl font-semibold tabular-nums">{counts.due}</div>
          <div className="mt-1 text-xs text-muted">Due now</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-semibold tabular-nums">{counts.learned}</div>
          <div className="mt-1 text-xs text-muted">In rotation</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-semibold tabular-nums">{counts.total}</div>
          <div className="mt-1 text-xs text-muted">Total cards</div>
        </Card>
      </div>

      {/* Recommendations */}
      {recs.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">Recommended next</h2>
          <ul className="space-y-2">
            {recs.map((r, i) => (
              <li
                key={i}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
              >
                <span className="flex-1 text-sm">{r.text}</span>
                <Link
                  href={r.href}
                  className="shrink-0 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-primary hover:bg-surface-2"
                >
                  {r.cta}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Session */}
      <div id="session" className="mb-8 scroll-mt-20">
        <h2 className="mb-3 text-lg font-semibold">Today&apos;s session</h2>
        <ReviewSession cards={sessionCards} />
      </div>

      {/* Weak areas */}
      {weak.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">Focus areas</h2>
          <p className="mb-3 text-sm text-muted">
            Lessons where you&apos;ve struggled with exercises or needed the solution.
          </p>
          <ul className="space-y-2">
            {weak.map((w) => {
              const lesson = getLesson(w.lessonId);
              if (!lesson) return null;
              return (
                <li key={w.lessonId}>
                  <Link
                    href={`/lesson/${w.lessonId}`}
                    className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 hover:border-primary/50"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{lesson.title}</span>
                      <span className="block text-xs text-muted">{stageTitleFor(w.lessonId)}</span>
                    </span>
                    {w.failed > 0 && <Badge tone="danger">{w.failed} unsolved</Badge>}
                    {w.revealed > 0 && <Badge tone="warning">{w.revealed} revealed</Badge>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Manager */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">Your flashcards</h2>
        <FlashcardManager cards={managerCards} />
      </div>
    </div>
  );
}

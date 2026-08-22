import { notFound } from "next/navigation";
import {
  getLesson,
  getStage,
  getStageIdForLesson,
  getModuleIdForLesson,
  prerequisiteLessons,
  adjacentLessons,
  stages,
  mathTrack,
} from "@/content";
import {
  isBookmarked,
  getLessonStatus,
  getNote,
  markLessonStarted,
} from "@/lib/db/queries";
import { lessonMdxExists, renderLessonMdx } from "@/lib/mdx";
import { LessonReader, type LessonMeta } from "@/components/lesson/lesson-reader";
import { Callout } from "@/components/mdx/callout";

function moduleTitle(moduleId: string | undefined): string {
  if (!moduleId) return "";
  for (const s of stages) {
    const m = s.modules.find((mm) => mm.id === moduleId);
    if (m) return m.title;
  }
  for (const m of mathTrack) if (m.id === moduleId) return m.title;
  return "";
}

function stageTitle(stageId: string | undefined): string {
  if (!stageId) return "";
  if (stageId === "math") return "Mathematics Track";
  return getStage(stageId)?.title ?? "";
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();

  // Opening a lesson marks it in-progress (never downgrades a completed one).
  markLessonStarted(id);

  const stageId = getStageIdForLesson(id);
  const moduleId = getModuleIdForLesson(id);
  const adjacent = adjacentLessons(id);

  const meta: LessonMeta = {
    lessonId: id,
    title: lesson.title,
    summary: lesson.summary,
    difficulty: lesson.difficulty,
    estMinutes: lesson.estMinutes,
    objectives: lesson.objectives,
    prerequisites: prerequisiteLessons(id).map((p) => ({ id: p.id, title: p.title })),
    breadcrumb: { stageTitle: stageTitle(stageId), moduleTitle: moduleTitle(moduleId) },
    adjacent: {
      prev: adjacent.prev
        ? { id: adjacent.prev, title: getLesson(adjacent.prev)?.title ?? "" }
        : undefined,
      next: adjacent.next
        ? { id: adjacent.next, title: getLesson(adjacent.next)?.title ?? "" }
        : undefined,
    },
    initialBookmarked: isBookmarked(id),
    initialStatus: getLessonStatus(id),
    initialNote: getNote(id),
  };

  let body: React.ReactNode;
  if (await lessonMdxExists(id)) {
    body = await renderLessonMdx(id);
  } else {
    body = (
      <Callout variant="note" title="Content in authoring">
        <p>
          This lesson&apos;s full write-up is being authored. The learning objectives and
          prerequisites above describe exactly what it will cover. Authored lessons follow a
          consistent structure: intuition → technical deep dive → mathematics → diagrams →
          hands-on code → applications → curated resources → graded exercises.
        </p>
      </Callout>
    );
  }

  return <LessonReader meta={meta}>{body}</LessonReader>;
}

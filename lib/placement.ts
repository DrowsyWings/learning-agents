import { diagnostic, stages } from "@/content";

// Map diagnostic answers to a recommended curriculum entry point.
// Heuristic: each question probes readiness for a stage. We recommend starting
// at the EARLIEST stage where the learner missed a probe (they have a gap there).
// If every probe passes, we skip ahead to the agent-fundamentals core (s3),
// since the ML/LLM foundations are evidently solid.

export interface PlacementResult {
  score: number;
  total: number;
  recommendedStage: string;
  perStage: { stageId: string; correct: number; total: number }[];
}

export function recommendStage(answers: Record<string, number>): PlacementResult {
  let score = 0;
  const byStage = new Map<string, { correct: number; total: number }>();

  for (const q of diagnostic) {
    const bucket = byStage.get(q.probesStageId) ?? { correct: 0, total: 0 };
    bucket.total += 1;
    if (answers[q.id] === q.answer) {
      bucket.correct += 1;
      score += 1;
    }
    byStage.set(q.probesStageId, bucket);
  }

  const orderedStageIds = stages.map((s) => s.id);
  let recommended = "s3"; // default if everything passes

  for (const stageId of orderedStageIds) {
    const bucket = byStage.get(stageId);
    if (bucket && bucket.correct < bucket.total) {
      recommended = stageId;
      break;
    }
  }

  const perStage = orderedStageIds
    .filter((id) => byStage.has(id))
    .map((id) => ({ stageId: id, ...byStage.get(id)! }));

  return { score, total: diagnostic.length, recommendedStage: recommended, perStage };
}

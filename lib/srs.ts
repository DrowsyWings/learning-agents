// SM-2 spaced-repetition scheduling (the SuperMemo-2 algorithm, as popularized
// by Anki). Pure functions so they're easy to reason about and test.
//
// Grade scale (0–5). The study UI maps four buttons onto it:
//   Again = 1 (lapse), Hard = 3, Good = 4, Easy = 5.
// A grade < 3 is a lapse: repetitions reset and the card is seen again tomorrow.

export interface SrsState {
  interval: number; // days until next review
  ease: number; // ease factor (>= 1.3)
  reps: number; // number of consecutive successful reviews
}

export interface SrsResult extends SrsState {
  dueAt: string; // ISO timestamp for the next review
}

export const MIN_EASE = 1.3;

export function review(prev: SrsState, grade: number, now: Date = new Date()): SrsResult {
  const q = Math.max(0, Math.min(5, Math.round(grade)));

  let { interval, ease, reps } = prev;

  if (q < 3) {
    // Lapse: reset the streak, show again tomorrow.
    reps = 0;
    interval = 1;
  } else {
    reps += 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 6;
    else interval = Math.round(interval * ease);
  }

  // Update the ease factor (SM-2 formula), clamped to a floor.
  ease = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (ease < MIN_EASE) ease = MIN_EASE;

  const due = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);
  return { interval, ease, reps, dueAt: due.toISOString() };
}

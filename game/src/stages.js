// stages.js — one job: where the run is, and how hard it gets.
// Farmyard (0–350 m) → Barnyard Dusk (350–700 m) → The Kitchen (700–1000 m)
// → the woods at 1000 m: escaped.
import { STAGES, GOAL_M, stageFor } from './config.js';

export function currentStage(distance) {
  return stageFor(distance);
}

export function stageProgress(distance) {
  const s = stageFor(distance);
  return {
    stage: s,
    inStage: Math.min(1, Math.max(0, (distance - s.from) / (s.to - s.from))),
    overall: Math.min(1, distance / GOAL_M),
    next: STAGES.find((x) => x.from > distance) || null,
  };
}

// Next stage warning banner, shown briefly when crossing a boundary.
export function crossedStage(prevDistance, distance) {
  const a = stageFor(prevDistance);
  const b = stageFor(distance);
  return a.id !== b.id ? b : null;
}

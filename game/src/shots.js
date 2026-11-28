// shots.js — one job: stage the four screenshots (?shot=...).
// Every shot is a real render of the game's own code — same draw path as play,
// with the world parked in a telling moment. Cover first: the fullest gameplay.
import { GROUND_Y, TURKEY_X } from './config.js';
import { currentStage } from './stages.js';

export function applyShot(g, name) {
  if (name === 'cover') {
    // The fullest single frame: dusk barnyard, mid-jump over a hay bale,
    // oven + swinging knife ahead, corn arc, farmer 4 m behind, HUD full.
    g.state = 'playing';
    g.distance = 512; g.score = 5420; g.corn = 14;
    g.turkey.lives = 3; g.turkey.y = GROUND_Y - 95; g.turkey.vy = -6; g.turkey.jumping = true;
    g.farmer.gap = 4; g.farmer.state = 'chase'; g.farmer.stateTime = 1.2;
    g.hazards.list = [
      { kind: 'bale', dx: 0.4, taken: false },
      { kind: 'oven', dx: 7.5, taken: false },
      { kind: 'knife-swing', dx: 12.5, taken: false, swing: 0.6 },
      { kind: 'hide', dx: -6, taken: false },
      { kind: 'corn', dx: 2.2, taken: false, high: true },
      { kind: 'corn', dx: 3.6, taken: false, high: true },
      { kind: 'corn', dx: 5.0, taken: false, high: true },
      { kind: 'corn', dx: 9.5, taken: false },
      { kind: 'corn', dx: 10.9, taken: false },
      { kind: 'pie', dx: 15.5, taken: false },
    ];
    g.hazards.nextSpawnAt = 99999;
    g.paused = true; // freeze the frame exactly
    g.staged = true;
    g.stage = currentStage(g.distance);
  } else if (name === 'title') {
    g.state = 'title';
  } else if (name === 'kitchen') {
    // Kitchen stage: turkey hiding behind a crate as the farmer corners it,
    // ovens glowing, knife on the counter, HUD shows 823 m.
    g.state = 'playing';
    g.distance = 823; g.score = 8910; g.corn = 23;
    g.turkey.lives = 2; g.turkey.hidden = true; g.turkey.hideTime = 1.4;
    g.farmer.gap = 6; g.farmer.state = 'corner'; g.farmer.stateTime = 0.8;
    g.hazards.list = [
      { kind: 'hide', dx: 0.4, taken: false },
      { kind: 'oven', dx: 6.5, taken: false },
      { kind: 'oven', dx: 11.0, taken: false },
      { kind: 'knife-ground', dx: 15.5, taken: false },
      { kind: 'corn', dx: 8.5, taken: false },
      { kind: 'corn', dx: 9.9, taken: false },
      { kind: 'feather', dx: 18.5, taken: false },
    ];
    g.hazards.nextSpawnAt = 99999;
    g.paused = true;
    g.staged = true;
    g.stage = currentStage(g.distance);
  } else if (name === 'end') {
    // Escaped! The woods, the score, the restart — a complete run's ending.
    g.state = 'escaped';
    g.distance = 1000; g.score = 12480; g.corn = 31;
    g.turkey.lives = 2;
    g.endTime = 96.4;
    g.best = Math.max(g.best, g.score);
    g.stage = currentStage(g.distance);
  }
  void TURKEY_X;
}

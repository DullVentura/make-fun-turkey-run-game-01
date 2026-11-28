// farmer.js — one job: the farmer AI. He searches, he chases, he corners.
// Gap is metres behind the turkey. Gap <= 0 means caught.
import { FARMER_SPEED, SPOT_EVERY } from './config.js';

export function createFarmer() {
  return {
    gap: 14, state: 'search', stateTime: 0, spotTimer: 9, run: 0, caught: false,
  };
}

// turkeyHidden + hideTime come from the turkey; sprinting makes the farmer run too.
export function updateFarmer(f, dt, turkeyHidden, hideTime, turkeySprinting, stage) {
  f.run += dt * 60;
  f.stateTime += dt;
  f.spotTimer -= dt;
  let speed = FARMER_SPEED.search;
  if (f.state === 'search') {
    // Wandering, looking around — gap slowly grows, you breathe.
    speed = stage.farmerBase - 1.1;
    if (turkeyHidden && hideTime > 2.0) {
      f.state = 'corner'; f.stateTime = 0; // he saw the haystack move
    } else if (f.spotTimer <= 0) {
      f.state = 'chase'; f.stateTime = 0; f.spotTimer = SPOT_EVERY[0] + Math.random() * (SPOT_EVERY[1] - SPOT_EVERY[0]);
    }
  } else if (f.state === 'chase') {
    speed = FARMER_SPEED.chase;
    if (f.stateTime > 3.2) { f.state = 'search'; f.stateTime = 0; }
  } else if (f.state === 'corner') {
    speed = FARMER_SPEED.corner;
    if (!turkeyHidden) { f.state = 'chase'; f.stateTime = 0; }
  }
  // The turkey's own speed pushes the gap open; the farmer's speed closes it.
  const turkeySpeed = turkeyHidden ? 0 : stage.speed + (turkeySprinting ? 2.4 : 0);
  f.gap += (turkeySpeed - speed) * dt * 0.55;
  if (f.gap > 26) f.gap = 26;
  if (f.gap <= 0) { f.gap = 0; f.caught = true; }
  return f.state === 'chase' && f.stateTime < 0.1 ? 'spotted' : null;
}

export function scareFarmer(f) {
  // A clean jump over a hazard startles him back a little.
  f.gap = Math.min(26, f.gap + 0.4);
}

export function farmerCaught(f) {
  return f.caught;
}

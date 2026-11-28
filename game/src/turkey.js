// turkey.js — one job: the player. Run, jump, hide, sprint; lives and hurt.
import { GROUND_Y, JUMP_VY, GRAVITY } from './config.js';

export function createTurkey() {
  return {
    y: GROUND_Y, vy: 0, jumping: false, hidden: false, hideTime: 0,
    lives: 3, hurt: 0, run: 0, sprinting: false, coyote: 0,
  };
}

// Returns events: ['jump'] when a jump starts.
export function updateTurkey(t, input, dt, nearHideSpot) {
  const events = [];
  t.run += dt * 60;
  if (t.hurt > 0) t.hurt -= dt;
  if (t.jumping) {
    t.vy += GRAVITY;
    t.y += t.vy;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y; t.vy = 0; t.jumping = false; t.coyote = 0.12;
    }
  } else if (t.coyote > 0) {
    t.coyote -= dt;
  }
  if (input.jumpPressed && !t.hidden && (t.y >= GROUND_Y - 1 || t.coyote > 0)) {
    t.vy = JUMP_VY;
    t.jumping = true;
    t.coyote = 0;
    events.push('jump');
  }
  // Hide: only while holding DOWN next to a haystack / crate.
  if (input.down && nearHideSpot && !t.jumping) {
    t.hidden = true;
    t.hideTime += dt;
  } else {
    t.hidden = false;
    t.hideTime = 0;
  }
  t.sprinting = !!input.sprint && !t.hidden;
  return events;
}

export function hurtTurkey(t) {
  if (t.hurt > 0) return false; // invulnerable window — a narrow escape stays fair
  t.lives -= 1;
  t.hurt = 1.6;
  t.hidden = false;
  return true;
}

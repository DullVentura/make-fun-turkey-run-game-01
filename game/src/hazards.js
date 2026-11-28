// hazards.js — one job: everything the turkey must dodge or grab.
// Hay bales and ovens: jump them. Swinging carving knives: hide under them.
// Corn: grab it. Feathers and pie: rare, worth it.
import { GROUND_Y, TURKEY_X, PX_PER_M } from './config.js';
import { drawHaystack, drawOven, drawKnife, drawCorn } from './art.js';

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export function createHazards() {
  return { list: [], nextSpawnAt: 24, cornArc: 0 };
}

function spawnOne(h, distance, stage) {
  const roll = Math.random();
  let kind;
  if (stage.id === 'kitchen') kind = pick(['oven', 'oven', 'knife-swing', 'knife-ground', 'bale']);
  else if (stage.id === 'barnyard') kind = pick(['bale', 'bale', 'oven', 'knife-ground', 'hide', 'knife-swing']);
  else kind = pick(['bale', 'bale', 'bale', 'hide', 'knife-ground', 'corn-line']);
  void roll;
  const dx = 30 + Math.random() * 8;
  if (kind === 'corn-line') {
    for (let i = 0; i < 5; i++) h.list.push({ kind: 'corn', dx: dx + i * 1.6, taken: false });
    return;
  }
  h.list.push({ kind, dx, taken: false, swing: Math.random() * Math.PI * 2 });
  // Corn often trails a hazard as a reward for the jump.
  if (Math.random() < 0.6) {
    for (let i = 0; i < 3; i++) h.list.push({ kind: 'corn', dx: dx + 2 + i * 1.4, taken: false, high: kind !== 'knife-swing' });
  }
  if (Math.random() < 0.08) h.list.push({ kind: 'pie', dx: dx + 6, taken: false });
  if (Math.random() < 0.10) h.list.push({ kind: 'feather', dx: dx + 5, taken: false });
}

// Returns events: [{type:'hit'|'corn'|'pie'|'feather'|'clear', ...}]
export function updateHazards(h, dt, distance, stage, turkey, speedMps) {
  const events = [];
  const move = (speedMps * dt);
  for (const o of h.list) o.dx -= move;
  h.list = h.list.filter((o) => o.dx > -6);
  if (distance >= h.nextSpawnAt) {
    spawnOne(h, distance, stage);
    const [lo, hi] = stage.spawnEvery;
    h.nextSpawnAt = distance + lo + Math.random() * (hi - lo);
  }
  const feetAboveGround = GROUND_Y - turkey.y; // >0 while airborne
  for (const o of h.list) {
    if (o.taken) continue;
    const sx = TURKEY_X + o.dx * PX_PER_M;
    if (o.kind === 'corn' || o.kind === 'pie' || o.kind === 'feather') {
      if (Math.abs(o.dx) < 1.1) {
        const needAir = o.high === true;
        if (!needAir || feetAboveGround > 40) { o.taken = true; events.push({ type: o.kind }); }
      }
      continue;
    }
    if (Math.abs(o.dx) < 0.9) {
      if (o.kind === 'bale' || o.kind === 'oven') {
        // Clear it only by being properly airborne over it.
        if (feetAboveGround < 46) events.push({ type: 'hit', kind: o.kind });
        else events.push({ type: 'clear', kind: o.kind });
        o.taken = true;
      } else if (o.kind === 'knife-ground') {
        if (feetAboveGround < 40) events.push({ type: 'hit', kind: o.kind });
        else events.push({ type: 'clear', kind: o.kind });
        o.taken = true;
      } else if (o.kind === 'knife-swing') {
        // The blade sweeps at head height: only hiding ducks under it.
        if (!turkey.hidden) events.push({ type: 'hit', kind: o.kind });
        else events.push({ type: 'clear', kind: o.kind });
        o.taken = true;
      }
    }
  }
  return events;
}

// Is there a haystack / crate close enough to hide behind right now?
export function nearHideSpot(h) {
  return h.list.some((o) => o.kind === 'hide' && Math.abs(o.dx) < 1.6);
}

export function drawHazards(ctx, h, t, stage) {
  for (const o of h.list) {
    if (o.taken) continue;
    const sx = TURKEY_X + o.dx * PX_PER_M;
    if (sx < -120 || sx > 1400) continue;
    if (o.kind === 'bale') {
      ctx.fillStyle = '#e9c46a';
      ctx.beginPath(); ctx.arc(sx, GROUND_Y - 22, 26, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b0893c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, GROUND_Y - 22, 18, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#7f4f24';
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('JUMP!', sx, GROUND_Y - 56);
    } else if (o.kind === 'oven') {
      drawOven(ctx, sx, GROUND_Y, 1, true);
    } else if (o.kind === 'hide') {
      drawHaystack(ctx, sx, GROUND_Y, 1);
      ctx.fillStyle = '#283618';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HIDE HERE ↓', sx, GROUND_Y - 66);
    } else if (o.kind === 'knife-ground') {
      drawKnife(ctx, sx, GROUND_Y - 8, 0.5, 1.1);
      ctx.fillStyle = '#d62828';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', sx, GROUND_Y - 62);
    } else if (o.kind === 'knife-swing') {
      const ang = Math.sin(t * 0.09 + o.swing) * 1.1;
      ctx.strokeStyle = '#6d6875'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, 120); ctx.lineTo(sx, 300); ctx.stroke();
      drawKnife(ctx, sx, 330, ang, 1.6);
      ctx.fillStyle = '#d62828';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HIDE! ↓', sx, 380);
    } else if (o.kind === 'corn') {
      drawCorn(ctx, sx, GROUND_Y - (o.high ? 120 : 26), Math.sin(t * 0.12 + o.dx) * 4);
    } else if (o.kind === 'pie') {
      ctx.fillStyle = '#e07a5f';
      ctx.beginPath(); ctx.moveTo(sx - 18, GROUND_Y - 20); ctx.lineTo(sx + 18, GROUND_Y - 20); ctx.lineTo(sx, GROUND_Y - 44); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fefae0';
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('+1 ♥', sx, GROUND_Y - 52);
    } else if (o.kind === 'feather') {
      ctx.fillStyle = '#f4a259';
      ctx.beginPath(); ctx.ellipse(sx, GROUND_Y - 60, 8, 20, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#283618';
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SPEED!', sx, GROUND_Y - 88);
    }
  }
  void stage;
}

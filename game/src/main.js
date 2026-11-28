// main.js — one job: run the game. States, loop, input, scoring, screens.
// Title → run (HUD: score / distance / lives) → caught or escaped → restart.
// Play it: SPACE/↑ jump, ↓ hide, → sprint, P pause, M sound, R restart.
// Screenshots: ?shot=cover|title|kitchen|end stages a real render of this code.
import { W, H, GROUND_Y, TURKEY_X, PX_PER_M, GOAL_M, CORN_SCORE, FEATHER_GAP } from './config.js';
import { drawBackground, drawTurkey, drawFarmer, drawHaystack, rr, ellipse } from './art.js';
import { createTurkey, updateTurkey, hurtTurkey } from './turkey.js';
import { createFarmer, updateFarmer, scareFarmer, farmerCaught } from './farmer.js';
import { createHazards, updateHazards, drawHazards, nearHideSpot } from './hazards.js';
import { currentStage, stageProgress, crossedStage } from './stages.js';
import { Sfx } from './audio.js';
import { drawHUD, drawBanner } from './hud.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = new Sfx();

const g = {
  state: 'title', // title | playing | paused | caught | escaped
  distance: 0, score: 0, bonus: 0, corn: 0,
  turkey: createTurkey(),
  farmer: createFarmer(),
  hazards: createHazards(),
  stage: currentStage(0),
  banner: null, bannerTime: 0,
  time: 0, runTime: 0, endTime: 0,
  paused: false, muted: false, staged: false,
  best: 0,
};
try { g.best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0; } catch { g.best = 0; }
window.__game = g;

const input = { jumpPressed: false, down: false, sprint: false };

function resetRun() {
  g.distance = 0; g.score = 0; g.bonus = 0; g.corn = 0; g.runTime = 0; g.endTime = 0;
  g.turkey = createTurkey();
  g.farmer = createFarmer();
  g.hazards = createHazards();
  g.stage = currentStage(0);
  g.banner = null; g.bannerTime = 0;
  g.state = 'playing';
  g.paused = false;
  g.staged = false;
}

function startGame() {
  sfx.ensure();
  sfx.gobble();
  resetRun();
}

function endRun(escaped) {
  g.state = escaped ? 'escaped' : 'caught';
  g.endTime = g.runTime;
  if (g.score > g.best) {
    g.best = g.score;
    try { window.localStorage.setItem('turkey-run-best', String(g.best)); } catch { /* private mode */ }
  }
  if (escaped) sfx.win(); else sfx.caught();
}

function update(dt) {
  g.time += dt;
  if (g.state !== 'playing' || g.paused) return;
  g.runTime += dt;
  const prevDistance = g.distance;
  const stage = currentStage(g.distance);
  g.stage = stage;
  const hideSpot = nearHideSpot(g.hazards);
  const jumpEvents = updateTurkey(g.turkey, input, dt, hideSpot);
  if (jumpEvents.includes('jump')) sfx.jump();
  const speed = g.turkey.hidden ? 0 : stage.speed + (g.turkey.sprinting ? 2.4 : 0);
  g.distance += speed * dt;
  const spotted = updateFarmer(g.farmer, dt, g.turkey.hidden, g.turkey.hideTime, g.turkey.sprinting, stage);
  if (spotted === 'spotted') { sfx.alarm(); g.banner = { text: 'SPOTTED!', sub: 'The farmer is chasing you — sprint!' }; g.bannerTime = 1.6; }
  const events = updateHazards(g.hazards, dt, g.distance, stage, g.turkey, speed);
  for (const e of events) {
    if (e.type === 'hit') {
      const hurt = hurtTurkey(g.turkey);
      if (hurt) {
        sfx.hit();
        g.farmer.state = 'chase'; g.farmer.stateTime = 0;
        g.farmer.gap = Math.max(1.5, g.farmer.gap - 2);
        if (g.turkey.lives <= 0) { endRun(false); return; }
      }
    } else if (e.type === 'corn') {
      g.corn += 1; g.bonus += CORN_SCORE; sfx.corn();
    } else if (e.type === 'pie') {
      g.turkey.lives = Math.min(3, g.turkey.lives + 1); sfx.corn();
    } else if (e.type === 'feather') {
      g.farmer.gap = Math.min(26, g.farmer.gap + FEATHER_GAP); sfx.gobble();
    } else if (e.type === 'clear') {
      g.bonus += 10; scareFarmer(g.farmer);
    }
  }
  g.score = Math.floor(g.distance * 10) + g.bonus;
  const crossed = crossedStage(prevDistance, g.distance);
  if (crossed) {
    g.banner = { text: crossed.name + '!', sub: crossed.label };
    g.bannerTime = 2.6;
    sfx.gobble();
  }
  if (g.bannerTime > 0) g.bannerTime -= dt;
  if (farmerCaught(g.farmer)) { endRun(false); return; }
  if (g.distance >= GOAL_M) { g.distance = GOAL_M; g.score = Math.floor(g.distance * 10) + g.bonus; endRun(true); }
}

function drawButton(x, y, w, h, label, sub) {
  ctx.fillStyle = '#d62828';
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 9); ctx.fill();
  ctx.fillStyle = '#283618';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 42);
  if (sub) {
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(sub, x + w / 2, y + 66);
  }
  ctx.textAlign = 'left';
  return { x, y, w, h };
}

let buttons = {};

function drawTitle() {
  drawBackground(ctx, currentStage(0), 0, g.time);
  // Title block
  ctx.fillStyle = 'rgba(40,54,24,0.88)';
  rr(ctx, 190, 56, 900, 300, 18); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', W / 2, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Escape the Farmer — Don\'t Become Dinner!', W / 2, 196);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#faedcd';
  ctx.fillText('A Thanksgiving escape in 3 stages: Farmyard → Barnyard Dusk → The Kitchen.', W / 2, 234);
  ctx.fillText('Jump the hay bales & ovens. Hide from the carving knives. Outrun the farmer 1000 m.', W / 2, 264);
  ctx.fillText('SPACE jump · ↓ hide behind haystacks · → sprint · P pause · M sound', W / 2, 296);
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(g.best > 0 ? 'BEST SCORE: ' + g.best + '  ·  Can you beat it?' : 'First run? The farmer is already looking for you…', W / 2, 330);
  ctx.textAlign = 'left';
  // Hero art: turkey running from the farmer
  drawTurkey(ctx, 420, GROUND_Y - 4, { run: g.time * 2 });
  drawFarmer(ctx, 250, GROUND_Y - 4, { run: g.time * 2, state: 'chase', angry: true });
  drawHaystack(ctx, 980, GROUND_Y, 1.1);
  buttons.start = drawButton(490, 420, 300, 84, '▶  START RUN', 'or press ENTER');
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Original art, music & code — no network, plays offline in any desktop browser.', W / 2, 540);
  ctx.textAlign = 'left';
}

function drawPlaying() {
  drawBackground(ctx, g.stage, g.distance, g.time);
  drawHazards(ctx, g.hazards, g.time, g.stage);
  // Farmer, behind the turkey by his gap
  const fx = Math.max(50, TURKEY_X - g.farmer.gap * PX_PER_M);
  drawFarmer(ctx, fx, GROUND_Y - 4, { run: g.time * 2, state: g.farmer.state, angry: g.farmer.state !== 'search' });
  // Turkey (hidden = tucked behind the haystack: show a feather tuft)
  if (g.turkey.hidden) {
    const spot = g.hazards.list.find((o) => o.kind === 'hide' && Math.abs(o.dx) < 1.6);
    const hx = spot ? TURKEY_X + spot.dx * PX_PER_M : TURKEY_X;
    ctx.fillStyle = '#f4a259';
    ctx.beginPath(); ctx.ellipse(hx - 8, GROUND_Y - 58, 6, 14, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 6, GROUND_Y - 60, 6, 14, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#283618';
    ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HIDDEN... ' + Math.max(0, 2.6 - g.turkey.hideTime).toFixed(1) + 's', hx, GROUND_Y - 102);
    ctx.textAlign = 'left';
  } else {
    drawTurkey(ctx, TURKEY_X, g.turkey.y - 4, { run: g.time * 2, jumping: g.turkey.jumping, hurt: g.turkey.hurt });
  }
  drawHUD(ctx, g);
  if (g.banner && g.bannerTime > 0) drawBanner(ctx, g.banner.text, g.banner.sub, Math.min(1, g.bannerTime));
  if (g.paused && !g.staged) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, 360);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press P to keep running', W / 2, 396);
    ctx.textAlign = 'left';
  }
}

function drawEnd(escaped) {
  drawPlayingBackdropOnly();
  ctx.fillStyle = escaped ? '#283618' : '#3c0a0a';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 76px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', W / 2, 180);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(
    escaped ? 'You made it to the woods — Thanksgiving is saved!' : 'Dinner is served… the farmer got his turkey.',
    W / 2, 230,
  );
  ctx.font = '24px sans-serif';
  ctx.fillText('SCORE  ' + g.score + '    ·    DISTANCE  ' + Math.floor(g.distance) + ' m / 1000 m    ·    CORN  ' + g.corn + '    ·    TIME  ' + g.endTime.toFixed(1) + 's', W / 2, 286);
  ctx.fillText('BEST SCORE: ' + g.best, W / 2, 322);
  if (escaped) {
    ctx.fillStyle = '#80ed99';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('★ You outran the farmer through all 3 stages ★', W / 2, 362);
  } else {
    ctx.fillStyle = '#faedcd';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Tip: hide from the swinging knives, jump the ovens, sprint when he is far.', W / 2, 362);
  }
  if (!escaped) drawFarmer(ctx, W / 2 - 130, 520, { run: 0, state: 'search' });
  if (!escaped) drawTurkey(ctx, W / 2 + 60, 520, { run: 0 });
  buttons.restart = drawButton(490, 560, 300, 84, '↻  RUN AGAIN', 'or press R');
  ctx.textAlign = 'left';
}

function drawPlayingBackdropOnly() {
  drawBackground(ctx, g.stage, g.distance, g.time);
  drawHazards(ctx, g.hazards, g.time, g.stage);
}

function render() {
  ctx.clearRect(0, 0, W, H);
  if (g.state === 'title') drawTitle();
  else if (g.state === 'playing' || g.state === 'paused') drawPlaying();
  else drawEnd(g.state === 'escaped');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  try { update(dt); } catch (e) { console.error(e); }
  try { render(); } catch (e) { console.error(e); }
  input.jumpPressed = false;
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  sfx.ensure();
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { input.jumpPressed = true; e.preventDefault(); }
  if (e.code === 'ArrowDown' || e.code === 'KeyS') { input.down = true; e.preventDefault(); }
  if (e.code === 'ArrowRight' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = true;
  if (e.code === 'Enter' && g.state === 'title') startGame();
  if (e.code === 'KeyR' && (g.state === 'caught' || g.state === 'escaped')) startGame();
  if (e.code === 'KeyP' && g.state === 'playing') { g.paused = !g.paused; }
  if (e.code === 'KeyM') { g.muted = sfx.toggleMute(); }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowDown' || e.code === 'KeyS') input.down = false;
  if (e.code === 'ArrowRight' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = false;
});
canvas.addEventListener('mousedown', (e) => {
  sfx.ensure();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (W / rect.width);
  const y = (e.clientY - rect.top) * (H / rect.height);
  if (g.state === 'title' && buttons.start && x >= buttons.start.x && x <= buttons.start.x + buttons.start.w && y >= buttons.start.y && y <= buttons.start.y + buttons.start.h) { startGame(); return; }
  if ((g.state === 'caught' || g.state === 'escaped') && buttons.restart && x >= buttons.restart.x && x <= buttons.restart.x + buttons.restart.w && y >= buttons.restart.y && y <= buttons.restart.y + buttons.restart.h) { startGame(); return; }
  if (g.state === 'playing') input.jumpPressed = true;
});

// Screenshot staging: ?shot=cover|title|kitchen|end
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(g, shot);
window.__ready = true;
requestAnimationFrame(frame);

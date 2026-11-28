// art.js — one job: draw every Thanksgiving thing on the canvas.
// All art is original vector drawing (no image files, no network).
// Palette: autumn — oranges, golds, deep greens, cream.
import { COLORS, GROUND_Y, W, H } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The hero: a plump brown turkey, fan tail, red wattle, mid-run.
export function drawTurkey(ctx, x, y, opts = {}) {
  const { run = 0, jumping = false, hidden = false, hurt = 0 } = opts;
  if (hidden) return; // tucked behind the haystack — only a feather shows
  ctx.save();
  ctx.translate(x, y);
  if (hurt > 0 && Math.floor(hurt * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = jumping ? 0 : Math.sin(run * 0.55) * 3;
  // fan tail
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.fillStyle = i % 2 === 0 ? COLORS.turkeyFeather : COLORS.rust;
    ellipse(ctx, -26, -26 - bob, 9, 24);
    ctx.fillStyle = COLORS.cream;
    ellipse(ctx, -26, -38 - bob, 4, 8);
    ctx.restore();
  }
  // body
  ctx.fillStyle = COLORS.turkeyBody;
  ellipse(ctx, 0, -18 - bob, 26, 22);
  ctx.fillStyle = COLORS.turkeyDark;
  ellipse(ctx, -4, -8 - bob, 18, 10);
  // wing
  ctx.fillStyle = COLORS.turkeyDark;
  ctx.save();
  ctx.translate(2, -18 - bob);
  ctx.rotate(jumping ? -0.9 : Math.sin(run * 0.55) * 0.25);
  ellipse(ctx, 0, 0, 16, 9);
  ctx.restore();
  // neck + head
  ctx.fillStyle = COLORS.turkeyBody;
  rr(ctx, 16, -52 - bob, 10, 34, 5); ctx.fill();
  ctx.fillStyle = COLORS.turkeyBody;
  ellipse(ctx, 24, -54 - bob, 13, 12);
  // beak + wattle
  ctx.fillStyle = '#e9b949';
  ctx.beginPath(); ctx.moveTo(34, -56 - bob); ctx.lineTo(48, -51 - bob); ctx.lineTo(34, -48 - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.turkeyRed;
  ellipse(ctx, 30, -44 - bob, 4, 8);
  // eye
  ctx.fillStyle = '#1d130b';
  ellipse(ctx, 27, -57 - bob, 2.6, 3.2);
  ctx.fillStyle = '#fff';
  ellipse(ctx, 28, -58 - bob, 1, 1.2);
  // legs
  const step = jumping ? 0 : Math.sin(run * 0.9) * 8;
  ctx.strokeStyle = '#e9b949'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-6 + step, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(8 - step, 12); ctx.stroke();
  ctx.restore();
}

// The farmer: red plaid shirt, straw hat, beard, pitchfork — always behind you.
export function drawFarmer(ctx, x, y, opts = {}) {
  const { run = 0, state = 'search', angry = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  const step = Math.sin(run * 0.8) * 7;
  // legs (overalls)
  ctx.strokeStyle = '#3a5a9c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(8 - step, 0); ctx.stroke();
  // plaid shirt
  ctx.fillStyle = COLORS.farmerShirt;
  rr(ctx, -16, -78, 38, 48, 8); ctx.fill();
  ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16, -62); ctx.lineTo(22, -62); ctx.moveTo(-16, -46); ctx.lineTo(22, -46); ctx.stroke();
  // arm + pitchfork
  ctx.strokeStyle = COLORS.farmerSkin; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(18, -70); ctx.lineTo(34, -52); ctx.stroke();
  ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(34, -96); ctx.lineTo(44, -30); ctx.stroke();
  ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(34 + i * 5, -96); ctx.lineTo(36 + i * 7, -108); ctx.stroke();
  }
  // head + beard + hat
  ctx.fillStyle = COLORS.farmerSkin;
  ellipse(ctx, 4, -90, 13, 13);
  ctx.fillStyle = '#e8e0d0';
  ellipse(ctx, 6, -80, 11, 8);
  ctx.fillStyle = '#1d130b';
  ellipse(ctx, 9, -93, 2, 2.6);
  if (angry) {
    ctx.strokeStyle = '#1d130b'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(4, -99); ctx.lineTo(14, -96); ctx.stroke();
  }
  ctx.fillStyle = COLORS.farmerHat;
  ellipse(ctx, 4, -100, 20, 6);
  rr(ctx, -8, -116, 24, 16, 4); ctx.fill();
  // state bubble
  if (state === 'search') {
    ctx.fillStyle = COLORS.cream;
    ellipse(ctx, 30, -128, 13, 11);
    ctx.fillStyle = COLORS.darkBrown;
    ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('?', 30, -123);
  } else if (state === 'chase' || state === 'corner') {
    ctx.fillStyle = COLORS.turkeyRed;
    ellipse(ctx, 30, -128, 15, 12);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', 30, -124);
  }
  ctx.restore();
}

export function drawHaystack(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-30, -52, 0, -56); ctx.quadraticCurveTo(30, -52, 34, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b0893c'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 12, -50 + Math.abs(i) * 6); ctx.lineTo(i * 14, -6); ctx.stroke();
  }
  ctx.restore();
}

export function drawOven(ctx, x, y, scale = 1, hot = false) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#6d6875';
  rr(ctx, -34, -72, 68, 72, 6); ctx.fill();
  ctx.fillStyle = hot ? '#ff6d00' : '#3d348b';
  rr(ctx, -26, -62, 52, 30, 4); ctx.fill();
  ctx.fillStyle = hot ? '#ffd60a' : '#ffb703';
  for (let i = 0; i < 3; i++) ellipse(ctx, -14 + i * 14, -47, 5, 3);
  ctx.fillStyle = '#e5e5e5';
  rr(ctx, -26, -26, 52, 6, 3); ctx.fill();
  ctx.fillStyle = '#b08968';
  rr(ctx, -26, -14, 52, 14, 3); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('OVEN', 0, 24 - 26);
  if (hot) {
    ctx.fillStyle = 'rgba(255,109,0,0.85)';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('HOT!', 0, -80);
  }
  ctx.restore();
}

export function drawKnife(ctx, x, y, angle = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.fillStyle = '#adb5bd';
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(10, -10); ctx.lineTo(8, 8); ctx.lineTo(0, 14); ctx.lineTo(-8, 8); ctx.lineTo(-10, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  rr(ctx, -5, 12, 10, 20, 4); ctx.fill();
  ctx.restore();
}

export function drawCorn(ctx, x, y, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#ffd60a';
  ellipse(ctx, 0, 0, 9, 16);
  ctx.fillStyle = '#e9b949';
  for (let i = -1; i <= 1; i++) { ellipse(ctx, i * 5, -6, 2, 8); ellipse(ctx, i * 5, 4, 2, 8); }
  ctx.fillStyle = COLORS.leaf;
  ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-14, 22); ctx.lineTo(-2, 14); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawBarn(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#9c2b2e';
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-70, -90); ctx.lineTo(0, -130); ctx.lineTo(70, -90); ctx.lineTo(70, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d1a1d';
  ctx.beginPath(); ctx.moveTo(-70, -90); ctx.lineTo(0, -130); ctx.lineTo(70, -90); ctx.lineTo(70, -70); ctx.lineTo(0, -110); ctx.lineTo(-70, -70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fefae0';
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-24, -52); ctx.lineTo(24, -52); ctx.lineTo(24, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9c2b2e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-24, -52); ctx.lineTo(24, 0); ctx.moveTo(24, -52); ctx.lineTo(-24, 0); ctx.stroke();
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#e36414';
  ellipse(ctx, 0, -12, 20, 16);
  ctx.fillStyle = '#c1440e';
  ellipse(ctx, -8, -12, 5, 15); ellipse(ctx, 8, -12, 5, 15);
  ctx.fillStyle = COLORS.leaf;
  rr(ctx, -3, -32, 6, 8, 2); ctx.fill();
  ctx.restore();
}

// Rolling hills + barn + fence + trees, parallax by distance. Kitchen draws
// a warm indoor wall instead of sky.
export function drawBackground(ctx, stage, distance, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y);
  if (stage.id === 'kitchen') {
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(0, 0, W, 90);
    ctx.fillStyle = '#f4f1de';
    for (let x = 0; x < W; x += 64) { ctx.fillRect(x, 96, 58, 58); ctx.fillRect(x + 32, 160, 58, 58); }
    ctx.fillStyle = '#81b29a';
    ctx.fillRect(0, 0, W, 26);
    // Kitchen sign in the empty middle band (the HUD covers the top strip).
    ctx.fillStyle = '#3d405b';
    ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText("GRANDMA'S KITCHEN", W / 2, 300);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Dinner is at 6 PM. The ovens are HOT. RUN!', W / 2, 336);
    ctx.textAlign = 'left';
    drawOven(ctx, 1180, 300, 0.9, true);
    drawOven(ctx, 90, 320, 0.7, false);
    return;
  }
  // sun / moon
  ctx.fillStyle = stage.id === 'barnyard' ? '#f4d35e' : '#fff3b0';
  ellipse(ctx, 1120 - (distance * 0.05) % 200, 90, 44, 44);
  // hills
  ctx.fillStyle = stage.id === 'barnyard' ? '#7d5a3c' : '#8ab17d';
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, GROUND_Y - 60 - Math.sin((x + distance * 8) * 0.01) * 26);
  ctx.lineTo(W, GROUND_Y); ctx.closePath(); ctx.fill();
  // barn + trees, parallax
  const barnX = 980 - ((distance * 14) % 1500);
  drawBarn(ctx, barnX, GROUND_Y, 1);
  for (let i = 0; i < 4; i++) {
    const tx = ((i * 340 - distance * 22) % 1400 + 1400) % 1400 - 60;
    ctx.fillStyle = '#5a3e1b';
    ctx.fillRect(tx - 4, GROUND_Y - 70, 8, 70);
    ctx.fillStyle = stage.id === 'barnyard' ? '#bc6c25' : '#606c38';
    ellipse(ctx, tx, GROUND_Y - 96, 34, 30);
    ellipse(ctx, tx - 20, GROUND_Y - 78, 20, 18);
    ellipse(ctx, tx + 20, GROUND_Y - 78, 20, 18);
  }
  // fence
  ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y - 34); ctx.lineTo(W, GROUND_Y - 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y - 16); ctx.lineTo(W, GROUND_Y - 16); ctx.stroke();
  for (let x = 20; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 44); ctx.lineTo(x, GROUND_Y); ctx.stroke(); }
  // ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, W, 10);
  // pumpkins + leaves on the ground
  for (let i = 0; i < 5; i++) {
    const px = ((i * 290 - distance * 26) % 1400 + 1400) % 1400 - 40;
    drawPumpkin(ctx, px, GROUND_Y + 46, 0.8);
  }
  void t;
}

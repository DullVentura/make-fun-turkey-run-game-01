// hud.js — one job: the HUD. Score, distance, lives, farmer gap, stage.
// Big, high-contrast, readable when the screenshot is shrunk to a thumbnail.
import { W, GOAL_M, COLORS } from './config.js';
import { rr } from './art.js';

export function drawHUD(ctx, g) {
  // Top bar
  ctx.fillStyle = 'rgba(40,54,24,0.92)';
  ctx.fillRect(0, 0, W, 84);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 84, W, 4);
  // Score
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SCORE', 20, 24);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(String(g.score), 20, 60);
  // Distance progress 0–1000 m
  const barX = 230, barW = 470;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('DISTANCE  ' + Math.floor(g.distance) + ' m / ' + GOAL_M + ' m', barX, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, barX, 34, barW, 22, 11); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  rr(ctx, barX, 34, Math.max(22, barW * (g.distance / GOAL_M)), 22, 11); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('FARMYARD', barX, 74);
  ctx.fillText('DUSK', barX + barW * 0.35 - 12, 74);
  ctx.fillText('KITCHEN', barX + barW * 0.7 - 22, 74);
  ctx.fillText('WOODS', barX + barW - 62, 74);
  // Lives
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('LIVES', 730, 24);
  for (let i = 0; i < 3; i++) {
    ctx.font = '30px sans-serif';
    ctx.fillStyle = i < g.turkey.lives ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.fillText('♥', 730 + i * 34, 62);
  }
  // Corn
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('CORN x ' + g.corn, 850, 24);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(g.stage.name, 850, 60);
  // Farmer gap meter — the tension of the whole game
  const gapW = 190;
  const gx = W - gapW - 20;
  ctx.fillStyle = g.farmer.gap < 5 ? '#d62828' : '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FARMER ' + g.farmer.gap.toFixed(0) + ' m BEHIND', gx, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, gx, 34, gapW, 22, 11); ctx.fill();
  const gapFrac = Math.max(0, Math.min(1, g.farmer.gap / 26));
  ctx.fillStyle = g.farmer.gap < 5 ? '#d62828' : '#80ed99';
  rr(ctx, gx, 34, Math.max(10, gapW * gapFrac), 22, 11); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(g.farmer.state === 'chase' ? '! SPOTTED - RUN!' : g.farmer.state === 'corner' ? '! HE FOUND YOUR HAYSTACK!' : 'farmer is searching...', gx, 74);
  // Bottom hint bar
  ctx.fillStyle = 'rgba(40,54,24,0.85)';
  ctx.fillRect(0, 688, W, 32);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE / ↑ jump    ↓ hide behind haystacks    → hold to sprint    P pause    M sound', W / 2, 709);
  ctx.textAlign = 'left';
}

// Centred message banner (stage change, warnings).
export function drawBanner(ctx, text, sub, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(40,54,24,0.92)';
  const w = 640;
  rr(ctx, (W - w) / 2, 120, w, 92, 14); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, 162);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(sub, W / 2, 192);
  ctx.restore();
}

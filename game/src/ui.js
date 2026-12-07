// Derbi Senja — ui.js
// Semua tampilan antarmuka di atas kanvas: papan skor besar dengan
// nama tim, skor, jam pertandingan, dan babak; bar stamina pemain
// yang dikontrol; spanduk GOL dan FULL-TIME; serta panel kontrol.

import { CONFIG } from './config.js';

export function formatClock(elapsedSeconds) {
  // 1 detik nyata = 1 menit laga = 60 detik jam laga.
  const total = Math.min(90 * 60, Math.floor(elapsedSeconds * 60));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function drawScoreboard(ctx, state) {
  const w = 560;
  const h = 64;
  const x = (CONFIG.canvasWidth - w) / 2;
  const y = 10;
  ctx.fillStyle = 'rgba(10,20,16,0.92)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd43b';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Nama tim + skor.
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = CONFIG.home.color;
  ctx.fillText('SENJA', x + 92, y + 24);
  ctx.fillStyle = CONFIG.away.color;
  ctx.fillText('BAYU', x + w - 92, y + 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`${state.score.home}  -  ${state.score.away}`, x + w / 2, y + 26);
  // Jam + babak.
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#ffd43b';
  const half = state.elapsed < CONFIG.halfSeconds ? 'BABAK 1' : 'BABAK 2';
  ctx.fillText(`${formatClock(state.elapsed)}   •   ${half}`, x + w / 2, y + 52);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#ced4da';
  ctx.fillText('DERBI SENJA', x + 92, y + 50);
  ctx.fillText('STADION SENJA', x + w - 92, y + 50);
}

export function drawStaminaBar(ctx, player) {
  const w = 220;
  const h = 14;
  const x = 24;
  const y = CONFIG.canvasHeight - 34;
  ctx.fillStyle = 'rgba(10,20,16,0.85)';
  roundRect(ctx, x - 8, y - 20, w + 16, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('STAMINA  (Shift = lari)', x, y - 10);
  ctx.fillStyle = '#343a40';
  ctx.fillRect(x, y + 2, w, h);
  const pct = player.stamina / 100;
  ctx.fillStyle = pct > 0.5 ? '#51cf66' : pct > 0.25 ? '#ffd43b' : '#ff6b6b';
  ctx.fillRect(x, y + 2, w * pct, h);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y + 2, w, h);
}

export function drawControlsHint(ctx) {
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = '13px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText('WASD / Panah gerak  •  Space operan  •  Enter / X tembak  •  P jeda  •  R ulang', CONFIG.canvasWidth - 24, CONFIG.canvasHeight - 18);
}

export function drawGoalBanner(ctx, scorer, time) {
  const pulse = 1 + Math.sin(time / 120) * 0.04;
  ctx.save();
  ctx.translate(CONFIG.canvasWidth / 2, 300);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(10,20,16,0.88)';
  roundRect(ctx, -260, -52, 520, 104, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd43b';
  ctx.lineWidth = 3;
  roundRect(ctx, -260, -52, 520, 104, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOOOL!', 0, -6);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(scorer === 'home' ? 'SENJA mencetak gol!' : 'BAYU mencetak gol!', 0, 36);
  ctx.restore();
}

export function drawFullTime(ctx, state) {
  ctx.fillStyle = 'rgba(5,12,9,0.82)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('FULL-TIME', CONFIG.canvasWidth / 2, 260);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(`SENJA ${state.score.home}  -  ${state.score.away} BAYU`, CONFIG.canvasWidth / 2, 360);
  const result =
    state.score.home > state.score.away
      ? 'SENJA memenangi Derbi Senja!'
      : state.score.away > state.score.home
        ? 'BAYU memenangi Derbi Senja!'
        : 'Derbi Senja berakhir imbang!';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#ffd43b';
  ctx.fillText(result, CONFIG.canvasWidth / 2, 440);
  ctx.fillStyle = '#e9ecef';
  ctx.font = '18px sans-serif';
  ctx.fillText('Tekan R untuk main lagi  •  Derbi Senja — laga 90 detik, jam 00:00 sampai 90:00', CONFIG.canvasWidth / 2, 500);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(5,12,9,0.6)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('JEDA  (P untuk lanjut)', CONFIG.canvasWidth / 2, CONFIG.canvasHeight / 2);
}

export function drawKickoffHint(ctx, state) {
  if (state.elapsed > 4) return;
  const text = 'Kick-off! Rebut bola, oper dengan Space, tembak dengan Enter.';
  ctx.font = 'bold 22px sans-serif';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(10,20,16,0.85)';
  roundRect(ctx, CONFIG.canvasWidth / 2 - w / 2, 716, w, 40, 10);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillText(text, CONFIG.canvasWidth / 2, 737);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Derbi Senja — pitch.js
// Menggambar lapangan: rumput belang, garis batas, garis tengah,
// lingkaran tengah, kotak penalti, titik penalti, dan kedua gawang.

import { CONFIG } from './config.js';

const { pitch } = CONFIG;

export function pitchBounds() {
  return { left: pitch.x, top: pitch.y, right: pitch.x + pitch.width, bottom: pitch.y + pitch.height };
}

export function drawPitch(ctx) {
  const { x, y, width, height } = pitch;
  const cx = x + width / 2;
  const cy = y + height / 2;

  // Rumput belang vertikal.
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f9e44' : '#2a8f3d';
    ctx.fillRect(x + (width / stripes) * i, y, width / stripes + 1, height);
  }

  // Bingkai lapangan.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, width, height);

  // Garis tengah + lingkaran tengah + titik tengah.
  ctx.beginPath();
  ctx.moveTo(cx, y);
  ctx.lineTo(cx, y + height);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();

  // Kotak penalti, kotak gawang, dan titik penalti di kedua sisi.
  for (const side of [1, -1]) {
    const edge = side === 1 ? x : x + width;
    const dir = side === 1 ? 1 : -1;
    ctx.strokeRect(Math.min(edge, edge + dir * 150), cy - 130, 150, 260);
    ctx.strokeRect(Math.min(edge, edge + dir * 62), cy - 78, 62, 156);
    ctx.beginPath();
    ctx.arc(edge + dir * 108, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    // Busur penalti.
    ctx.beginPath();
    ctx.arc(edge + dir * 108, cy, 62, side === 1 ? -0.9 : Math.PI - 0.9, side === 1 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
    // Titik sudut (corner arc).
    const cornerY = side === 1 ? y : y;
    void cornerY;
  }
  // Busur sudut lapangan.
  for (const [cornerX, cornerY, start] of [
    [x, y, 0],
    [x + width, y, Math.PI / 2],
    [x + width, y + height, Math.PI],
    [x, y + height, Math.PI * 1.5],
  ]) {
    ctx.beginPath();
    ctx.arc(cornerX, cornerY, 14, start, start + Math.PI / 2);
    ctx.stroke();
  }

  drawGoal(ctx, x, cy, -1);
  drawGoal(ctx, x + width, cy, 1);
}

function drawGoal(ctx, edgeX, cy, dir) {
  const half = CONFIG.goalWidth / 2;
  const depth = CONFIG.goalDepth;
  const gx = dir === -1 ? edgeX - depth : edgeX;
  // Jaring gawang.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(gx, cy - half, depth, CONFIG.goalWidth);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    const gy = cy - half + (CONFIG.goalWidth / 4) * i;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + depth, gy);
    ctx.stroke();
  }
  // Tiang gawang.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(edgeX, cy - half);
  ctx.lineTo(edgeX, cy + half);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(edgeX, cy - half, 5, 0, Math.PI * 2);
  ctx.arc(edgeX, cy + half, 5, 0, Math.PI * 2);
  ctx.fill();
}

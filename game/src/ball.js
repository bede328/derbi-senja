// Derbi Senja — ball.js
// Fisika bola: gerak, gesekan, pantulan di tepi lapangan, ketinggian
// (z) saat tembakan melambung, dan deteksi gol di kedua gawang.

import { CONFIG } from './config.js';
import { pitchBounds } from './pitch.js';

export function createBall() {
  const b = pitchBounds();
  return {
    x: (b.left + b.right) / 2,
    y: (b.top + b.bottom) / 2,
    vx: 0,
    vy: 0,
    z: 0,
    vz: 0,
    holder: null,
    lastTouch: null,
    // Frame tersisa saat bola tidak boleh diambil siapa pun: mencegah
    // penendang langsung merebut lagi bola yang baru ditendangnya.
    cooldown: 0,
  };
}

export function resetBallToCentre(ball) {
  const fresh = createBall();
  Object.assign(ball, fresh);
}

export function kickBall(ball, tx, ty, speed, rise = 0) {
  const dx = tx - ball.x;
  const dy = ty - ball.y;
  const d = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / d) * speed;
  ball.vy = (dy / d) * speed;
  ball.vz = rise;
  ball.holder = null;
  ball.cooldown = 25;
}

export function updateBall(ball, dt) {
  if (ball.cooldown > 0) ball.cooldown -= dt;
  if (ball.holder) {
    ball.x = ball.holder.x;
    ball.y = ball.holder.y + 4;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    ball.vz = 0;
    return null;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= Math.pow(CONFIG.ballFriction, dt);
  ball.vy *= Math.pow(CONFIG.ballFriction, dt);
  if (Math.hypot(ball.vx, ball.vy) < 0.08) {
    ball.vx = 0;
    ball.vy = 0;
  }
  // Ketinggian: naik lalu jatuh kembali ke rumput.
  ball.z += ball.vz * dt;
  ball.vz -= 1.6 * dt;
  if (ball.z <= 0) {
    ball.z = 0;
    ball.vz = 0;
  }

  const b = pitchBounds();
  const goalHalf = CONFIG.goalWidth / 2;
  const cy = (b.top + b.bottom) / 2;
  const inGoalMouth = Math.abs(ball.y - cy) < goalHalf - 4;

  // Gol: bola melewati garis gawang di dalam mulut gawang.
  if (ball.x < b.left - 4 && inGoalMouth) return 'away';
  if (ball.x > b.right + 4 && inGoalMouth) return 'home';

  // Pantulan di garis luar, kecuali mulut gawang.
  if (ball.x < b.left + CONFIG.ballRadius && !inGoalMouth) {
    ball.x = b.left + CONFIG.ballRadius;
    ball.vx = Math.abs(ball.vx);
  }
  if (ball.x > b.right - CONFIG.ballRadius && !inGoalMouth) {
    ball.x = b.right - CONFIG.ballRadius;
    ball.vx = -Math.abs(ball.vx);
  }
  if (ball.y < b.top + CONFIG.ballRadius) {
    ball.y = b.top + CONFIG.ballRadius;
    ball.vy = Math.abs(ball.vy);
  }
  if (ball.y > b.bottom - CONFIG.ballRadius) {
    ball.y = b.bottom - CONFIG.ballRadius;
    ball.vy = -Math.abs(ball.vy);
  }
  return null;
}

export function drawBall(ctx, ball) {
  // Bayangan di rumput, lalu bola di ketinggiannya.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - ball.z;
  const scale = 1 + ball.z / 120;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, by, CONFIG.ballRadius * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Pola pentagon sederhana + garis gerak saat cepat.
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(ball.x, by, 3.4 * scale, 0, Math.PI * 2);
  ctx.fill();
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 5) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ball.x - ball.vx * 1.6, by - ball.vy * 1.6);
    ctx.lineTo(ball.x - ball.vx * 0.7, by - ball.vy * 0.7);
    ctx.stroke();
  }
}

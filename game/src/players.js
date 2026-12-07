// Derbi Senja — players.js
// Entitas pemain: posisi awal dari formasi, gerak dengan stamina,
// merebut bola, mengoper, dan menembak. Satu pemain per tim adalah
// kiper dan dijaga tetap dekat gawangnya sendiri.

import { CONFIG, FORMATION } from './config.js';
import { pitchBounds } from './pitch.js';
import { kickBall } from './ball.js';

export function createTeam(side, isHome) {
  const b = pitchBounds();
  const team = isHome ? CONFIG.home : CONFIG.away;
  return FORMATION.map((slot, i) => {
    const fx = isHome ? slot.fx : 1 - slot.fx;
    const fy = slot.fy;
    return {
      id: `${side}-${i}`,
      team: side,
      role: slot.role,
      color: team.color,
      dark: team.dark,
      kit: team.kit,
      x: b.left + fx * (b.right - b.left),
      y: b.top + fy * (b.bottom - b.top),
      homeX: b.left + fx * (b.right - b.left),
      homeY: b.top + fy * (b.bottom - b.top),
      vx: 0,
      vy: 0,
      stamina: 100,
      sprinting: false,
      facing: isHome ? 1 : -1,
      number: i + 1,
    };
  });
}

export function movePlayer(p, dx, dy, sprint, dt) {
  const len = Math.hypot(dx, dy);
  if (len < 0.01) {
    p.vx = 0;
    p.vy = 0;
    p.sprinting = false;
    recoverStamina(p, dt);
    return;
  }
  const tired = p.stamina <= CONFIG.staminaLow;
  const wantSprint = sprint && p.stamina > 0 && !tired;
  const speed = wantSprint ? CONFIG.sprintSpeed : CONFIG.walkSpeed;
  p.vx = (dx / len) * speed;
  p.vy = (dy / len) * speed;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (Math.abs(dx) > 0.1) p.facing = dx > 0 ? 1 : -1;
  p.sprinting = wantSprint;
  if (wantSprint) {
    p.stamina = Math.max(0, p.stamina - CONFIG.sprintDrain * (dt / 60));
  } else {
    recoverStamina(p, dt);
  }
  clampToPitch(p);
}

export function recoverStamina(p, dt) {
  p.stamina = Math.min(100, p.stamina + CONFIG.staminaRecover * (dt / 60));
}

export function clampToPitch(p) {
  const b = pitchBounds();
  const r = CONFIG.playerRadius;
  p.x = Math.max(b.left + r, Math.min(b.right - r, p.x));
  p.y = Math.max(b.top + r, Math.min(b.bottom - r, p.y));
}

export function nearestToBall(players, ball) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return { player: best, distance: bestD };
}

export function tryTakeBall(player, ball) {
  if (ball.holder) return false;
  if (ball.cooldown > 0) return false;
  const d = Math.hypot(player.x - ball.x, player.y - ball.y);
  if (d < CONFIG.kickRange) {
    ball.holder = player;
    ball.lastTouch = player.team;
    return true;
  }
  return false;
}

export function tryTackle(player, ball) {
  if (!ball.holder || ball.holder.team === player.team) return false;
  // Baru saja berpindah tangan: beri pemegang waktu menggiring/menembak.
  if (ball.cooldown > 0) return false;
  const d = Math.hypot(player.x - ball.holder.x, player.y - ball.holder.y);
  if (d < CONFIG.tackleRange) {
    ball.holder = player;
    ball.lastTouch = player.team;
    ball.cooldown = 20;
    return true;
  }
  return false;
}

export function passBall(player, teammates, ball, audio) {
  if (ball.holder !== player) return false;
  // Oper ke rekan yang paling maju + paling terbuka.
  const goalX = player.team === 'home' ? pitchBounds().right : pitchBounds().left;
  let best = null;
  let bestScore = -Infinity;
  for (const mate of teammates) {
    if (mate === player) continue;
    const forward = player.team === 'home' ? mate.x - player.x : player.x - mate.x;
    const d = Math.hypot(mate.x - player.x, mate.y - player.y);
    const score = forward * 1.4 - d * 0.4;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  if (!best) return false;
  kickBall(ball, best.x, best.y, CONFIG.passSpeed, 0);
  ball.lastTouch = player.team;
  if (audio) audio.kick();
  return true;
}

export function shootBall(player, ball, audio) {
  if (ball.holder !== player) return false;
  const b = pitchBounds();
  const cy = (b.top + b.bottom) / 2;
  const goalX = player.team === 'home' ? b.right + 30 : b.left - 30;
  // Bidik di dalam atau sedikit di luar mulut gawang: tembakan
  // kadang meleset, seperti sepak bola sungguhan.
  const aimY = cy + (Math.random() - 0.5) * (CONFIG.goalWidth + 60);
  kickBall(ball, goalX, aimY, CONFIG.shootSpeed, CONFIG.shootRise);
  ball.lastTouch = player.team;
  if (audio) audio.shoot();
  return true;
}

export function drawPlayers(ctx, players) {
  for (const p of players) {
    // Bayangan.
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + CONFIG.playerRadius * 0.8, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Badan (lingkaran kit) + garis kit.
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, CONFIG.playerRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = p.kit;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y);
    ctx.lineTo(p.x + 8, p.y);
    ctx.stroke();
    // Kepala.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(p.x, p.y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    // Nomor punggung.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.number), p.x, p.y + 8);
    // Indikator stamina rendah.
    if (p.stamina <= CONFIG.staminaLow) {
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(p.x + 12, p.y - 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

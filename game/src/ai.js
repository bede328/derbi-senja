// Derbi Senja — ai.js
// Otak lawan dan rekan setim: pressing ke arah bola, menjaga posisi,
// kiper yang menutup sudut, serta keputusan operan dan tembakan AI.
// Sengaja dibuat menantang tapi adil: AI berlari sedikit lebih
// lambat dari sprint pemain dan menembak hanya dari jarak layak.

import { CONFIG } from './config.js';
import { pitchBounds } from './pitch.js';
import { clampToPitch, movePlayer, nearestToBall, passBall, shootBall, tryTackle } from './players.js';

export function updateAiTeam(aiPlayers, ball, opponents, dt, time) {
  const b = pitchBounds();
  const ownGoalX = aiPlayers[0].team === 'home' ? b.left : b.right;
  const attackGoalX = aiPlayers[0].team === 'home' ? b.right : b.left;
  const cy = (b.top + b.bottom) / 2;

  for (const p of aiPlayers) {
    if (ball.holder === p) {
      aiWithBall(p, ball, aiPlayers, attackGoalX, cy);
      continue;
    }
    if (p.role === 'KIPER') {
      // Kiper: geser mengikuti bola, tetap di depan gawang. Bila bola
      // lepas meluncur ke gawangnya, TERJUN menutup arah bola dengan
      // langkah langsung (tanpa stamina, supaya selalu bisa menepis).
      const targetX = ownGoalX + (ownGoalX < b.left + 100 ? 26 : -26);
      const incoming =
        !ball.holder &&
        ((ownGoalX < b.left + 100 && ball.vx < -6) || (ownGoalX > b.right - 100 && ball.vx > 6));
      if (incoming) {
        const dy = ball.y - p.y;
        p.y += Math.max(-5.5, Math.min(5.5, dy));
        p.x += Math.max(-1, Math.min(1, targetX - p.x));
        clampToPitch(p);
      } else {
        const targetY = cy + (ball.y - cy) * 0.32;
        movePlayer(p, targetX - p.x, targetY - p.y, false, dt);
      }
      continue;
    }
    const { player: closest, distance } = nearestToBall(aiPlayers, ball);
    if (closest === p && distance < 420) {
      // Pressing: pemain terdekat mengejar bola.
      movePlayer(p, ball.x - p.x, ball.y - p.y, false, dt);
      tryTackle(p, ball);
    } else {
      // Lainnya: kembali ke zona formasi, digeser ke arah bola.
      const shiftX = (ball.x - (b.left + b.right) / 2) * 0.22;
      const shiftY = (ball.y - cy) * 0.18;
      movePlayer(p, p.homeX + shiftX - p.x, p.homeY + shiftY - p.y, false, dt);
    }
  }
  void time;
}

function aiWithBall(p, ball, aiPlayers, attackGoalX, cy) {
  const distGoal = Math.abs(attackGoalX - p.x);
  const dt = 1;
  if (distGoal < CONFIG.aiShootDistance) {
    shootBall(p, ball, null);
    return;
  }
  // Dribel maju; kadang oper ke rekan yang lebih maju.
  const ahead = aiPlayers.filter((m) => m !== p && Math.abs(attackGoalX - m.x) < distGoal - 60);
  if (ahead.length > 0 && Math.random() < 0.012) {
    passBall(p, aiPlayers, ball, null);
    return;
  }
  const dir = attackGoalX > p.x ? 1 : -1;
  const steerY = (cy - p.y) * 0.002;
  movePlayer(p, dir, steerY, false, dt);
}

export function updateTeammateAi(mates, ball, controlled, dt) {
  // Rekan setim (non-kontrol) bergerak ke posisi terbuka saat tim
  // menguasai bola, dan menekan saat kehilangan bola.
  const b = pitchBounds();
  const cy = (b.top + b.bottom) / 2;
  const hasBall = ball.holder && ball.holder.team === mates[0].team;
  for (const p of mates) {
    if (p === controlled) continue;
    if (p.role === 'KIPER') {
      const ownGoalX = p.team === 'home' ? b.left : b.right;
      const targetX = ownGoalX + (p.team === 'home' ? 26 : -26);
      const incoming =
        !ball.holder &&
        ((p.team === 'home' && ball.vx < -6) || (p.team !== 'home' && ball.vx > 6));
      if (incoming) {
        const dy = ball.y - p.y;
        p.y += Math.max(-5.5, Math.min(5.5, dy));
        p.x += Math.max(-1, Math.min(1, targetX - p.x));
        clampToPitch(p);
      } else {
        const targetY = cy + (ball.y - cy) * 0.32;
        movePlayer(p, targetX - p.x, targetY - p.y, false, dt);
      }
      continue;
    }
    if (hasBall) {
      // Buka ruang: maju menyamping dari pembawa bola.
      const dir = p.team === 'home' ? 1 : -1;
      movePlayer(p, p.homeX + dir * 70 - p.x, p.homeY - p.y, false, dt);
    } else {
      // Bertahan: rekan terdekat menekan bola, sisanya jaga formasi.
      const candidates = mates.filter((m) => m !== controlled && m.role !== 'KIPER');
      let closest = null;
      let closestD = Infinity;
      for (const m of candidates) {
        const d = Math.hypot(m.x - ball.x, m.y - ball.y);
        if (d < closestD) {
          closestD = d;
          closest = m;
        }
      }
      if (closest === p && closestD < 420) {
        movePlayer(p, ball.x - p.x, ball.y - p.y, false, dt);
        tryTackle(p, ball);
      } else {
        const shiftX = (ball.x - (b.left + b.right) / 2) * 0.2;
        movePlayer(p, p.homeX + shiftX - p.x, p.homeY + (ball.y - cy) * 0.15 - p.y, false, dt);
      }
    }
  }
}

// Mode demo: pemain "home" juga dikendalikan AI sederhana, dipakai
// untuk play-test otomatis dan untuk adegan screenshot serangan.
export function updateAutoPlayer(controlled, ball, mates, dt) {
  if (ball.holder === controlled) {
    const b = pitchBounds();
    const goalX = b.right;
    const cy = (b.top + b.bottom) / 2;
    if (Math.abs(goalX - controlled.x) < 280) {
      shootBall(controlled, ball, null);
      return;
    }
    if (Math.random() < 0.01) {
      passBall(controlled, mates, ball, null);
      return;
    }
    movePlayer(controlled, 1, (cy - controlled.y) * 0.01, false, dt);
    return;
  }
  if (!ball.holder) {
    movePlayer(controlled, ball.x - controlled.x, ball.y - controlled.y, true, dt);
    return;
  }
  if (ball.holder.team === controlled.team) {
    movePlayer(controlled, controlled.homeX - controlled.x, controlled.homeY - controlled.y, false, dt);
    return;
  }
  movePlayer(controlled, ball.x - controlled.x, ball.y - controlled.y, false, dt);
}

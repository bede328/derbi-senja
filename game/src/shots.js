// Derbi Senja — shots.js
// Adegan deterministik untuk screenshot (?shot=...): tiap adegan
// menata posisi pemain, bola, skor, dan jam secara tetap, supaya
// setiap screenshot bisa direproduksi persis dari kode game sendiri.

import { CONFIG } from './config.js';
import { pitchBounds } from './pitch.js';

export function applyShotScene(state, name) {
  const b = pitchBounds();
  const cx = (b.left + b.right) / 2;
  const cy = (b.top + b.bottom) / 2;
  const { home, away, ball, crowd } = state;

  function place(team, spots) {
    team.forEach((p, i) => {
      const s = spots ? spots[i] : null;
      if (!s) {
        p.x = p.homeX;
        p.y = p.homeY;
      } else {
        p.x = s[0];
        p.y = s[1];
      }
      p.stamina = 60 + i * 8;
    });
  }

  if (name === 'cover') {
    // Kick-off: kedua tim di posisi formasi, bola di tengah.
    state.score = { home: 0, away: 0 };
    state.elapsed = 0;
    state.phase = 'play';
    place(home, null);
    place(away, null);
    ball.x = cx;
    ball.y = cy;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    ball.holder = home[3];
    ball.holder.x = cx - 20;
    ball.holder.y = cy;
    ball.x = ball.holder.x;
    ball.y = ball.holder.y + 4;
    crowd.excitement = 0;
  } else if (name === 'attack') {
    // Serangan SENJA: striker menguasai bola di depan kotak penalti,
    // gelandang naik mendukung, bek BAYU menekan.
    state.score = { home: 1, away: 0 };
    state.elapsed = 34;
    state.phase = 'play';
    place(home, [
      [b.left + 90, cy],
      [cx - 260, cy - 150],
      [cx - 260, cy + 150],
      [cx - 60, cy - 60],
      [cx + 210, cy - 20],
    ]);
    place(away, [
      [b.right - 70, cy],
      [cx + 300, cy - 120],
      [cx + 300, cy + 120],
      [cx + 120, cy + 80],
      [cx + 60, cy - 90],
    ]);
    const striker = home[4];
    ball.holder = striker;
    ball.x = striker.x;
    ball.y = striker.y + 4;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    crowd.excitement = 0.25;
  } else if (name === 'goal') {
    // Momen gol: bola sudah di dalam gawang BAYU, crowd melompat.
    state.score = { home: 2, away: 0 };
    state.elapsed = 52;
    state.phase = 'goal';
    state.goalTimer = 999;
    state.lastScorer = 'home';
    place(home, [
      [b.left + 90, cy],
      [cx - 200, cy - 140],
      [cx - 200, cy + 140],
      [cx + 60, cy - 40],
      [b.right - 190, cy + 60],
    ]);
    place(away, [
      [b.right - 40, cy + 40],
      [cx + 320, cy - 110],
      [cx + 320, cy + 110],
      [cx + 150, cy + 90],
      [cx + 120, cy - 80],
    ]);
    ball.holder = null;
    ball.x = b.right + 14;
    ball.y = cy - 20;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    crowd.excitement = 1;
  } else if (name === 'fulltime') {
    // Laga usai: skor akhir 2-1, layar FULL-TIME.
    state.score = { home: 2, away: 1 };
    state.elapsed = CONFIG.matchSeconds;
    state.phase = 'fulltime';
    place(home, null);
    place(away, null);
    ball.x = cx;
    ball.y = cy;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    ball.holder = null;
    crowd.excitement = 0.6;
  }
  state.controlled = home[3];
}

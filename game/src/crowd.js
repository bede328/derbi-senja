// Derbi Senja — crowd.js
// Tribun penonton di atas dan bawah lapangan: titik-titik penonton
// berwarna-warni yang diam saat laga berjalan, melompat dan
// bersorak saat gol, lalu tenang kembali.

import { CONFIG } from './config.js';

export function createCrowd(seed = 7) {
  // PRNG deterministik supaya tribun terlihat sama di tiap muat.
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const colors = ['#ffd43b', '#ff6b6b', '#74c0fc', '#b197fc', '#8ce99a', '#ffa94d', '#f783ac', '#e9ecef'];
  const fans = [];
  for (const stand of ['top', 'bottom']) {
    for (let i = 0; i < 260; i++) {
      fans.push({
        x: 30 + rand() * 1220,
        y: stand === 'top' ? 8 + rand() * 62 : CONFIG.canvasHeight - 70 + rand() * 62,
        color: colors[Math.floor(rand() * colors.length)],
        phase: rand() * Math.PI * 2,
        speed: 6 + rand() * 6,
      });
    }
  }
  return { fans, excitement: 0 };
}

export function cheerCrowd(crowd) {
  crowd.excitement = 1;
}

export function updateCrowd(crowd, dt) {
  crowd.excitement = Math.max(0, crowd.excitement - dt * 0.012);
}

export function drawCrowd(ctx, crowd, time) {
  const { fans, excitement } = crowd;
  for (const fan of fans) {
    const jump = excitement > 0.05 ? Math.abs(Math.sin(time / 130 + fan.phase)) * 14 * excitement : 0;
    const wave = excitement > 0.05 ? Math.sin(time / 90 + fan.x / 60) * 3 * excitement : 0;
    ctx.fillStyle = fan.color;
    ctx.beginPath();
    ctx.arc(fan.x + wave, fan.y - jump, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Kepala kecil di atas badan saat bersorak.
    if (excitement > 0.4) {
      ctx.fillStyle = '#ffe8cc';
      ctx.beginPath();
      ctx.arc(fan.x + wave, fan.y - jump - 6, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

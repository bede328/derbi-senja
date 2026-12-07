// Derbi Senja — config.js
// Satu-satunya tempat angka-angka tuning permainan tinggal.
// Semua modul lain mengimpor CONFIG dari sini, jadi menyeimbangkan
// kecepatan, stamina, atau durasi laga cukup mengubah file ini.

export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,
  // Area tribun di atas dan bawah lapangan.
  standHeight: 84,
  // Ukuran lapangan (koordinat dunia = koordinat kanvas).
  pitch: { x: 60, y: 110, width: 1160, height: 580 },
  goalDepth: 26,
  goalWidth: 170,
  // Durasi laga dalam detik nyata; jam di layar memetakan 90 detik
  // ini menjadi 90 menit pertandingan (1 detik = 1 menit).
  matchSeconds: 90,
  halfSeconds: 45,
  // Fisika bola.
  ballRadius: 9,
  ballFriction: 0.985,
  ballMaxSpeed: 13,
  passSpeed: 9.5,
  shootSpeed: 15,
  shootRise: 26,
  // Pemain.
  playerRadius: 15,
  walkSpeed: 2.6,
  sprintSpeed: 4.4,
  sprintDrain: 34,
  staminaRecover: 16,
  staminaLow: 25,
  kickRange: 30,
  tackleRange: 26,
  // AI.
  aiReaction: 0.35,
  aiPressSpeed: 3.1,
  aiShootDistance: 200,
  // Tim.
  home: { name: 'SENJA', short: 'SNJ', color: '#ff7a1a', dark: '#c24e00', kit: '#ffb347' },
  away: { name: 'BAYU', short: 'BYU', color: '#1e6fd9', dark: '#0d3f8f', kit: '#7db4ff' },
};

// Formasi 5v5 (kiper + 2 bek + 1 gelandang + 1 striker), posisi
// dinyatakan sebagai pecahan lebar/tinggi lapangan dari gawang sendiri.
export const FORMATION = [
  { role: 'KIPER', fx: 0.06, fy: 0.5 },
  { role: 'BEK', fx: 0.24, fy: 0.26 },
  { role: 'BEK', fx: 0.24, fy: 0.74 },
  { role: 'GELANDANG', fx: 0.48, fy: 0.5 },
  { role: 'STRIKER', fx: 0.68, fy: 0.5 },
];

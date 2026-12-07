// Derbi Senja — main.js
// Orkestrasi permainan: loop utama, pergantian pemain yang
// dikontrol, deteksi gol, pergantian babak, dan full-time.
// Dimainkan dengan keyboard + mouse di desktop Chrome, tanpa network.

import { CONFIG } from './config.js';
import { drawPitch, pitchBounds } from './pitch.js';
import { createBall, drawBall, resetBallToCentre, updateBall } from './ball.js';
import { createTeam, drawPlayers, movePlayer, nearestToBall, passBall, shootBall, tryTakeBall, tryTackle } from './players.js';
import { updateAiTeam, updateTeammateAi, updateAutoPlayer } from './ai.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createCrowd, cheerCrowd, drawCrowd, updateCrowd } from './crowd.js';
import { drawControlsHint, drawFullTime, drawGoalBanner, drawKickoffHint, drawPause, drawScoreboard, drawStaminaBar } from './ui.js';
import { applyShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvasWidth;
canvas.height = CONFIG.canvasHeight;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const demoMode = params.get('demo') === '1';

const input = createInput();
const audio = createAudio();
const crowd = createCrowd();

const state = {
  score: { home: 0, away: 0 },
  elapsed: 0,
  phase: 'play',
  goalTimer: 0,
  lastScorer: null,
  paused: false,
  time: 0,
  home: createTeam('home', true),
  away: createTeam('away', false),
  ball: createBall(),
  crowd,
  controlled: null,
};
state.controlled = state.home[3];
window.__derbi = state;

if (shotName) {
  applyShotScene(state, shotName);
} else {
  audio.whistle(1);
}

function switchControlled() {
  const { player, distance } = nearestToBall(state.home, state.ball);
  if (player && distance < 500) state.controlled = player;
}

function onGoal(scoringTeam) {
  if (scoringTeam === 'home') state.score.home++;
  else state.score.away++;
  state.lastScorer = scoringTeam;
  state.phase = 'goal';
  state.goalTimer = 180;
  cheerCrowd(crowd);
  audio.goalCheer();
  audio.whistle(1);
}

function kickoff() {
  resetBallToCentre(state.ball);
  for (const p of [...state.home, ...state.away]) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.stamina = Math.min(100, p.stamina + 20);
  }
  state.controlled = state.home[3];
  state.ball.holder = state.controlled;
  state.phase = 'play';
}

function restartMatch() {
  state.score = { home: 0, away: 0 };
  state.elapsed = 0;
  state.phase = 'play';
  state.goalTimer = 0;
  state.lastScorer = null;
  kickoff();
  audio.whistle(1);
}

function update(dt) {
  state.time += dt * 16;
  updateCrowd(crowd, dt);

  if (state.phase === 'fulltime') {
    if (input.consumeRestart()) restartMatch();
    return;
  }
  if (state.phase === 'goal') {
    state.goalTimer -= dt;
    if (state.goalTimer <= 0) {
      if (state.elapsed >= CONFIG.matchSeconds) {
        state.phase = 'fulltime';
        audio.whistle(3);
      } else {
        kickoff();
      }
    }
    return;
  }
  if (input.consumePause()) state.paused = !state.paused;
  if (input.consumeRestart()) {
    restartMatch();
    return;
  }
  if (state.paused) return;

  state.elapsed += dt / 60;
  if (state.elapsed >= CONFIG.matchSeconds) {
    state.phase = 'fulltime';
    audio.whistle(3);
    return;
  }

  // Pemain yang dikontrol.
  const ctrl = state.controlled;
  if (demoMode) {
    updateAutoPlayer(ctrl, state.ball, state.home, dt);
  } else {
    const mv = input.moveVector();
    movePlayer(ctrl, mv.dx, mv.dy, input.sprint, dt);
    if (input.consumePass()) passBall(ctrl, state.home, state.ball, audio);
    if (input.consumeShoot()) shootBall(ctrl, state.ball, audio);
    if (state.ball.holder && state.ball.holder.team !== 'home') {
      tryTackle(ctrl, state.ball);
    }
  }
  if (!state.ball.holder || state.ball.holder.team === 'home') {
    if (Math.random() < 0.02) switchControlled();
  }

  // Ambil bola lepas.
  for (const p of [...state.home, ...state.away]) {
    tryTakeBall(p, state.ball);
  }

  updateTeammateAi(state.home, state.ball, ctrl, dt);
  updateAiTeam(state.away, state.ball, state.home, dt, state.time);

  const goal = updateBall(state.ball, dt);
  if (goal) onGoal(goal);
}

function render() {
  ctx.fillStyle = '#12351f';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  drawCrowd(ctx, crowd, state.time);
  drawPitch(ctx);
  drawPlayers(ctx, state.away);
  drawPlayers(ctx, state.home);
  drawBall(ctx, state.ball);

  // Penanda pemain yang dikontrol.
  if (state.phase === 'play' && state.controlled) {
    const p = state.controlled;
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, CONFIG.playerRadius + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - CONFIG.playerRadius - 16);
    ctx.lineTo(p.x - 6, p.y - CONFIG.playerRadius - 26);
    ctx.lineTo(p.x + 6, p.y - CONFIG.playerRadius - 26);
    ctx.closePath();
    ctx.fill();
  }

  drawScoreboard(ctx, state);
  drawStaminaBar(ctx, state.controlled || state.home[3]);
  drawControlsHint(ctx);
  drawKickoffHint(ctx, state);
  if (state.phase === 'goal') drawGoalBanner(ctx, state.lastScorer, state.time);
  if (state.phase === 'fulltime') drawFullTime(ctx, state);
  if (state.paused) drawPause(ctx);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(3, (now - last) / 16.667);
  last = now;
  if (!shotName) update(dt);
  else updateCrowd(crowd, dt);
  render();
  requestAnimationFrame(frame);
}

window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('keydown', () => audio.unlock(), { once: true });
// Paint satu frame segera: di headless, rAF bisa tertunda sebelum
// frame pertama, dan screenshot butuh kanvas yang sudah terisi.
render();
requestAnimationFrame(frame);

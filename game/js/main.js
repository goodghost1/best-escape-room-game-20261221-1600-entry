// 3 LOCKS, 60 SECONDS — main loop, timer, win/lose, rendering.
import { W, H, REDUCED_MOTION } from './config.js';
import { newState, say, randomizeRun } from './state.js';
import { drawRoom, HOTSPOTS } from './room.js';
import { drawHud, drawObjectives, drawInventory, drawMessage, drawOverlay, drawTitle, drawEnd } from './ui.js';
import { attachInput } from './input.js';
import { syncObjective } from './puzzles.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let state = newState();
const params = new URLSearchParams(location.search);
const staged = stageShot(state, params.get('shot'));
if (!staged) randomizeRun(state);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
addEventListener('resize', resize); resize();

function view() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  return { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
function toLogical(e) {
  const rect = canvas.getBoundingClientRect();
  const v = view();
  return {
    x: ((e.clientX - rect.left) * (canvas.width / rect.width) - v.ox) / v.scale,
    y: ((e.clientY - rect.top) * (canvas.height / rect.height) - v.oy) / v.scale,
  };
}
function restart() {
  state = newState(); randomizeRun(state);
  state.phase = 'play';
  say(state, 'Sixty seconds. Three locks. Click everything — start with what looks crooked.');
}
attachInput(canvas, () => state, restart, toLogical);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (state.phase === 'play' && !state.staged && !state.paused) {
    state.elapsed += dt;
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== state.tickSecond) {
      state.tickSecond = sec;
      if (sec <= 10 && sec > 0) sfx.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0; state.phase = 'lost'; state.overlay = null;
      sfx.lose(); say(state, "TIME'S UP. The vault door stays shut.");
    }
  }
  if (state.escaped && state.doorAngle < 0.85) state.doorAngle = Math.min(0.85, state.doorAngle + dt * 0.55);
  if (state.messageT > 0) state.messageT -= dt;
  if (state.shake > 0) state.shake -= dt;
  state.sparkles = state.sparkles.filter(p => (p.life -= dt) > 0);
  for (const p of state.sparkles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }

  const v = view();
  ctx.fillStyle = '#0d0a14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(v.ox, v.oy); ctx.scale(v.scale, v.scale);
  if (state.shake > 0 && !REDUCED_MOTION) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
  drawRoom(ctx, state, t);
  drawObjectives(ctx, state);
  drawHud(ctx, state);
  drawInventory(ctx, state);
  const hover = HOTSPOTS.find(h => h.id === state.hover);
  drawMessage(ctx, state, hover ? hover.label : null);
  if (state.overlay) drawOverlay(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(8,6,16,0.55)'; ctx.fillRect(0, 54, 1280, 594);
    ctx.fillStyle = '#ffe9a8'; ctx.font = '700 44px Georgia, serif';
    ctx.textAlign = 'center'; ctx.fillText('⏸ PAUSED — P to resume', 640, 360);
  }
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'won' || state.phase === 'lost') drawEnd(ctx, state);
  ctx.restore();
  syncObjective(state);
  if (statusEl.textContent !== state.message) statusEl.textContent = state.message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

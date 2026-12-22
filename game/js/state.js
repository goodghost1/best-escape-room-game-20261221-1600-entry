// Game state for the vault room: locks, puzzles, inventory, timer.
import { TIME_LIMIT, KEYPAD_CODE, DIAL_SEQUENCE, DIAL_SYMBOLS } from './config.js';

export function newState() {
  return {
    phase: 'title', // title | play | won | lost
    timeLeft: TIME_LIMIT,
    timeLimit: TIME_LIMIT,
    elapsed: 0,
    objective: 0,
    paintingMoved: false,
    booksRead: false,
    keypadEntry: '',
    lock1: false, // keypad
    drawerOpen: false,
    dialIndex: 0,
    dialProgress: 0,
    lock2: false, // dial
    safeOpen: false,
    panelOpen: false,
    powered: false,
    gearFitted: false,
    lock3: false, // padlock
    escaped: false,
    inventory: [],
    overlay: null, // keypad | dial | note
    message: 'Click START. Sixty seconds, three locks, one room.',
    messageT: 0,
    hintsUsed: 0,
    mistakes: 0,
    hover: null,
    shake: 0,
    sparkles: [],
    doorAngle: 0,
    tickSecond: -1,
    paused: false,
    daily: false,
    focusIndex: -1,
    lore: [],
    staged: false,
    code: KEYPAD_CODE,
    dialSeq: [...DIAL_SEQUENCE],
    bestLeft: (() => { try { return Number(localStorage.getItem('vault-best-left') || 0); } catch { return 0; } })(),
  };
}
export function has(state, item) { return state.inventory.includes(item); }
export function give(state, item) { if (!has(state, item)) state.inventory.push(item); }
export function say(state, text) { state.message = text; state.messageT = 4.5; }
export function gradeFor(state) {
  if (!state.escaped) return '—';
  if (state.timeLeft >= 25 && state.hintsUsed === 0) return 'S · Master Clockmaker';
  if (state.timeLeft >= 15) return 'A · Vault Runner';
  if (state.timeLeft >= 7) return 'B · Quick Hands';
  return 'C · By a Hair';
}

export function randomizeRun(state) {
  state.code = Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('');
  const pool = [...DIAL_SYMBOLS];
  state.dialSeq = Array.from({ length: 3 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}
export function stampsFor(state) {
  const stamps = [];
  if (state.escaped) stamps.push('🏆 Escaped');
  if (state.escaped && state.hintsUsed === 0) stamps.push('🧠 No Hints');
  if (state.escaped && state.timeLeft >= 20) stamps.push('⚡ 20s+ Left');
  if (state.inventory.includes('gem')) stamps.push('◆ Moon Gem');
  if (state.mistakes === 0 && state.escaped) stamps.push('🎯 Flawless');
  if (state.lore.length >= 3) stamps.push('📖 Lorekeeper');
  return stamps;
}

export function dailyRun(state) {
  const d = new Date();
  let seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  state.code = Array.from({ length: 4 }, () => Math.floor(rnd() * 10)).join('');
  const pool = [...DIAL_SYMBOLS];
  state.dialSeq = Array.from({ length: 3 }, () => pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  state.daily = true;
}

export function scoreFor(state) {
  if (!state.escaped) return 0;
  return Math.max(100, 1000 + Math.floor(state.timeLeft) * 50
    - state.hintsUsed * 100 - state.mistakes * 50
    + (state.inventory.includes('gem') ? 250 : 0)
    + (state.timeLimit === 45 ? 500 : 0) + (state.daily ? 150 : 0));
}

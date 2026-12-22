// HUD: title, countdown, lock status, objectives, inventory, overlays.
import { ITEMS, OBJECTIVES, DIAL_SYMBOLS, DIAL_SEQUENCE } from './config.js';
import { has, gradeFor, stampsFor, scoreFor } from './state.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function txt(c, s, x, y, size, color, align = 'center', weight = '700') {
  c.fillStyle = color; c.font = weight + ' ' + size + 'px Georgia, serif';
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
export const BUTTONS = {
  start: { x: 490, y: 520, w: 300, h: 64 },
  master: { x: 820, y: 520, w: 210, h: 64 },
  daily: { x: 250, y: 520, w: 210, h: 64 },
  hint: { x: 1136, y: 8, w: 128, h: 40 },
  restart: { x: 490, y: 540, w: 300, h: 58 },
  closeOverlay: { x: 812, y: 128, w: 44, h: 44 },
};
export function keypadButtons() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  return keys.map((key, i) => ({
    key, x: 472 + (i % 3) * 116, y: 300 + Math.floor(i / 3) * 76, w: 100, h: 62,
  }));
}
export const DIAL_BUTTONS = {
  left: { x: 430, y: 470, w: 110, h: 58 },
  set: { x: 562, y: 470, w: 156, h: 58 },
  right: { x: 740, y: 470, w: 110, h: 58 },
};

export function drawHud(c, state) {
  c.fillStyle = '#14101f'; c.fillRect(0, 0, 1280, 54);
  c.fillStyle = '#c9a44a'; c.fillRect(0, 52, 1280, 3);
  txt(c, '3 LOCKS, 60 SECONDS', 22, 27, 27, '#ffd76a', 'left');
  txt(c, "escape the clockmaker's vault", 330, 29, 16, '#b8a888', 'left', 'italic 400');
  // Countdown.
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const danger = secs <= 10 && state.phase === 'play' && !state.escaped;
  c.fillStyle = danger ? '#5a1418' : '#26303a'; rr(c, 566, 6, 148, 42, 10); c.fill();
  c.strokeStyle = danger ? '#ff6a5a' : '#ffd76a'; c.lineWidth = 2.5; rr(c, 566, 6, 148, 42, 10); c.stroke();
  txt(c, '⏱ ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + (state.escaped ? ' LEFT' : ''), 640, 28, state.escaped ? 24 : 30, state.escaped ? '#a8ffb0' : danger ? '#ffb0a0' : '#ffe9a8');
  // Lock status chips.
  const locks = [['1 KEYPAD', state.lock1], ['2 DIAL', state.lock2], ['3 PADLOCK', state.lock3]];
  locks.forEach(([label, open], i) => {
    const x = 736 + i * 132;
    c.fillStyle = open ? '#12351e' : '#3a1418'; rr(c, x, 8, 122, 38, 9); c.fill();
    txt(c, (open ? '🔓 ' : '🔒 ') + label, x + 61, 28, 15, open ? '#a8ffb0' : '#ffb0a0');
  });
  // Hint button.
  const hb = BUTTONS.hint;
  c.fillStyle = '#37444e'; rr(c, hb.x, hb.y, hb.w, hb.h, 9); c.fill();
  txt(c, '💡 HINT -5s', hb.x + hb.w / 2, hb.y + 21, 16, '#ffe9a8');
}

export function drawObjectives(c, state) {
  c.fillStyle = 'rgba(16,12,26,0.85)'; rr(c, 1104, 92, 164, 252, 12); c.fill();
  c.strokeStyle = 'rgba(255,215,106,0.55)'; c.lineWidth = 2; rr(c, 1104, 92, 164, 252, 12); c.stroke();
  txt(c, 'ESCAPE PLAN', 1186, 114, 16, '#ffd76a');
  txt(c, '5 PUZZLES', 1186, 134, 12, '#b8a888');
  const short = ['1 · Clue in\nplain sight', '2 · LOCK 1\nKEYPAD', '3 · LOCK 2\nDIAL', '4 · Restore\npower', '5 · LOCK 3\nPADLOCK'];
  short.forEach((label, i) => {
    const done = i < state.objective || (i === 4 && state.escaped);
    const current = i === state.objective && !state.escaped;
    const y = 162 + i * 37;
    c.fillStyle = done ? 'rgba(24,80,44,0.75)' : current ? 'rgba(90,74,18,0.8)' : 'rgba(40,36,56,0.7)';
    rr(c, 1114, y - 16, 144, 33, 8); c.fill();
    txt(c, done ? '✓' : current ? '▶' : '·', 1130, y + 1, 16, done ? '#a8ffb0' : '#ffe9a8');
    label.split('\n').forEach((line, j) =>
      txt(c, line, 1144, y - 7 + j * 15, 12.5, done ? '#c8f2cc' : current ? '#ffe9a8' : '#9a92a8', 'left'));
  });
}

export function drawInventory(c, state) {
  c.fillStyle = '#14101f'; c.fillRect(0, 648, 1280, 72);
  c.fillStyle = '#c9a44a'; c.fillRect(0, 648, 1280, 3);
  txt(c, 'INVENTORY', 22, 684, 17, '#ffd76a', 'left');
  ITEMS.forEach((item, i) => {
    const x = 158 + i * 132, owned = has(state, item.id);
    c.fillStyle = owned ? '#2c3a2a' : '#1e1a2c'; rr(c, x, 658, 120, 52, 10); c.fill();
    c.strokeStyle = owned ? '#a8ffb0' : '#4a425e'; c.lineWidth = 2; rr(c, x, 658, 120, 52, 10); c.stroke();
    txt(c, owned ? item.icon : '?', x + 26, 685, 27, owned ? '#ffe9a8' : '#5a5272');
    txt(c, owned ? item.label : '???', x + 74, 685, 14, owned ? '#e8f2e8' : '#5a5272');
  });
  txt(c, 'H hint · R restart', 1258, 684, 14, '#9a92a8', 'right', '400');
}

export function drawMessage(c, state, hoverLabel) {
  const text = state.messageT > 0 ? state.message : (hoverLabel && state.phase === 'play' ? hoverLabel : state.message);
  if (!text) return;
  c.font = '700 19px Georgia, serif';
  const w = Math.min(1120, c.measureText(text).width + 44);
  c.fillStyle = 'rgba(16,12,26,0.88)'; rr(c, 640 - w / 2, 600, w, 40, 12); c.fill();
  c.strokeStyle = 'rgba(255,215,106,0.6)'; c.lineWidth = 2; rr(c, 640 - w / 2, 600, w, 40, 12); c.stroke();
  txt(c, text, 640, 621, 19, '#ffe9a8');
}

function overlayPanel(c, title) {
  c.fillStyle = 'rgba(8,6,16,0.62)'; c.fillRect(0, 54, 1280, 594);
  c.fillStyle = '#1e2430'; rr(c, 400, 110, 480, 470, 18); c.fill();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 3; rr(c, 400, 110, 480, 470, 18); c.stroke();
  txt(c, title, 640, 152, 30, '#ffd76a');
  const cb = BUTTONS.closeOverlay;
  c.fillStyle = '#37444e'; rr(c, cb.x, cb.y, cb.w, cb.h, 10); c.fill();
  txt(c, '✕', cb.x + 22, cb.y + 23, 22, '#fff');
}
export function drawOverlay(c, state) {
  if (state.overlay === 'keypad') {
    overlayPanel(c, '🔒 LOCK 1 · KEYPAD');
    txt(c, 'Four digits. The red spines know.', 640, 188, 17, '#b8c8d4', 'center', 'italic 400');
    c.fillStyle = '#0d1418'; rr(c, 500, 212, 280, 62, 12); c.fill();
    const shown = (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
    txt(c, shown, 640, 244, 40, '#ffe76a');
    for (const b of keypadButtons()) {
      c.fillStyle = '#37444e'; rr(c, b.x, b.y, b.w, b.h, 12); c.fill();
      c.strokeStyle = '#5a6a74'; c.lineWidth = 2; rr(c, b.x, b.y, b.w, b.h, 12); c.stroke();
      txt(c, b.key, b.x + b.w / 2, b.y + b.h / 2 + 1, 28, '#e8f2f8');
    }
  } else if (state.overlay === 'dial') {
    overlayPanel(c, '🔒 LOCK 2 · DIAL');
    txt(c, 'The rug remembers: ' + state.dialSeq.join(' then '), 640, 188, 18, '#b8c8d4', 'center', 'italic 400');
    // Big dial.
    c.fillStyle = '#26303a'; c.beginPath(); c.arc(640, 330, 104, 0, 7); c.fill();
    c.strokeStyle = '#ffd76a'; c.lineWidth = 5; c.beginPath(); c.arc(640, 330, 104, 0, 7); c.stroke();
    DIAL_SYMBOLS.forEach((s, i) => {
      const a = i * Math.PI / 3 - Math.PI / 2;
      const active = i === state.dialIndex;
      if (active) { c.fillStyle = '#5a4a12'; c.beginPath(); c.arc(640 + Math.cos(a) * 72, 330 + Math.sin(a) * 72, 27, 0, 7); c.fill(); }
      txt(c, s, 640 + Math.cos(a) * 72, 330 + Math.sin(a) * 72, active ? 38 : 27,
        active ? '#ffe76a' : '#cfe0ea');
    });
    txt(c, DIAL_SYMBOLS[state.dialIndex], 640, 330, 54, '#ffe9a8');
    // Progress pips.
    state.dialSeq.forEach((s, i) => {
      const done = i < state.dialProgress;
      c.fillStyle = done ? '#2e7a44' : '#37444e';
      c.beginPath(); c.arc(590 + i * 50, 452, 19, 0, 7); c.fill();
      txt(c, done ? '✓' : s, 590 + i * 50, 453, 19, '#fff');
    });
    const labels = { left: '◀ TURN', set: 'SET SYMBOL', right: 'TURN ▶' };
    for (const [id, b] of Object.entries(DIAL_BUTTONS)) {
      c.fillStyle = id === 'set' ? '#2e7a44' : '#37444e'; rr(c, b.x, b.y, b.w, b.h, 12); c.fill();
      txt(c, labels[id], b.x + b.w / 2, b.y + b.h / 2 + 1, 19, '#fff');
    }
  } else if (state.overlay === 'note') {
    overlayPanel(c, '▤ THE CLOCKMAKER\u2019S NOTE');
    const lines = [
      '"If you are reading this, the door',
      'has already beaten you once.',
      '',
      'Red spines, left to right.',
      'The rug remembers the dial.',
      'Fuse before gear, gear before key.',
      '',
      'Sixty seconds is plenty.',
      '— E. Vance, clockmaker"',
    ];
    lines.forEach((line, i) => txt(c, line, 640, 222 + i * 36, 21, '#e8dcc0', 'center', 'italic 400'));
  }
}

export function drawTitle(c, state) {
  c.fillStyle = 'rgba(8,6,16,0.45)'; c.fillRect(0, 54, 1280, 594);
  c.fillStyle = 'rgba(16,12,26,0.92)'; rr(c, 290, 150, 700, 330, 22); c.fill();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 3; rr(c, 290, 150, 700, 330, 22); c.stroke();
  txt(c, '3 LOCKS, 60 SECONDS', 640, 216, 58, '#ffd76a');
  txt(c, "Escape the clockmaker's vault — one room, five chained puzzles.", 640, 268, 20, '#e8dcc0', 'center', 'italic 400');
  txt(c, '🔒 KEYPAD    🔒 DIAL    🔒 PADLOCK', 640, 322, 26, '#ffb0a0');
  txt(c, 'Click everything. The clue is hidden in plain sight.', 640, 368, 19, '#b8c8d4');
  txt(c, 'Wrong codes -3s · hints -5s · Tab+Enter or click · H hint · P pause · R restart', 640, 400, 16, '#9a92a8');
  const b = BUTTONS.start;
  c.fillStyle = '#2e7a44'; rr(c, b.x, b.y, b.w, b.h, 16); c.fill();
  c.strokeStyle = '#a8ffb0'; c.lineWidth = 3; rr(c, b.x, b.y, b.w, b.h, 16); c.stroke();
  txt(c, '▶  START · 60s', 640, b.y + 33, 28, '#fff');
  const db = BUTTONS.daily;
  c.fillStyle = '#26303a'; rr(c, db.x, db.y, db.w, db.h, 16); c.fill();
  c.strokeStyle = '#9fe8ff'; c.lineWidth = 3; rr(c, db.x, db.y, db.w, db.h, 16); c.stroke();
  txt(c, '📅 DAILY · 60s', db.x + db.w / 2, db.y + 33, 22, '#9fe8ff');
  const mb = BUTTONS.master;
  c.fillStyle = '#5a1418'; rr(c, mb.x, mb.y, mb.w, mb.h, 16); c.fill();
  c.strokeStyle = '#ff9a8a'; c.lineWidth = 3; rr(c, mb.x, mb.y, mb.w, mb.h, 16); c.stroke();
  txt(c, '⚡ MASTER · 45s', mb.x + mb.w / 2, mb.y + 33, 22, '#ffb0a0');
}

export function drawEnd(c, state) {
  c.fillStyle = 'rgba(8,6,16,0.42)'; c.fillRect(0, 54, 1280, 594);
  c.fillStyle = 'rgba(16,12,26,0.93)'; rr(c, 320, 170, 640, 330, 22); c.fill();
  c.strokeStyle = state.escaped ? '#a8ffb0' : '#ff9a8a'; c.lineWidth = 3; rr(c, 320, 170, 640, 330, 22); c.stroke();
  if (state.escaped) {
    txt(c, '🎉 YOU ESCAPED!', 640, 232, 52, '#a8ffb0');
    txt(c, Math.ceil(state.timeLeft) + ' seconds to spare · ' + state.hintsUsed + ' hints · ' + state.mistakes + ' mistakes', 640, 292, 21, '#e8dcc0');
    txt(c, gradeFor(state) + '  ·  SCORE ' + scoreFor(state).toLocaleString('en-US'), 640, 340, 28, '#ffd76a');
    txt(c, stampsFor(state).join('   '), 640, 386, 19, '#9fe8ff');
    txt(c, state.bestLeft ? 'Best escape: ' + state.bestLeft + 's to spare' : '', 640, 420, 16, '#b8a888');
  } else {
    txt(c, '⏰ TIME\u2019S UP', 640, 232, 52, '#ff9a8a');
    txt(c, 'The clockmaker\u2019s door stays shut… this time.', 640, 292, 21, '#e8dcc0');
    txt(c, 'Locks opened: ' + [state.lock1, state.lock2, state.lock3].filter(Boolean).length + ' of 3', 640, 340, 24, '#ffd76a');
  }
  const b = BUTTONS.restart;
  c.fillStyle = '#2e7a44'; rr(c, b.x, b.y, b.w, b.h, 16); c.fill();
  txt(c, '↻  PLAY AGAIN', 640, b.y + 30, 26, '#fff');
}

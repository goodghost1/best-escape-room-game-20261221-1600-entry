// Draws the clockmaker's vault room: one dense frame, everything visible.
import { seededRandom, REDUCED_MOTION } from './config.js';

export const HOTSPOTS = [
  { id: 'books', x: 44, y: 118, w: 232, h: 408, label: 'Bookshelf — four red spines' },
  { id: 'painting', x: 330, y: 112, w: 228, h: 178, label: 'Tilted painting' },
  { id: 'clock', x: 586, y: 104, w: 104, h: 132, label: 'The 60-second clock' },
  { id: 'panel', x: 652, y: 292, w: 76, h: 118, label: 'Wall panel' },
  { id: 'keypad', x: 692, y: 428, w: 72, h: 118, label: '1 · KEYPAD' },
  { id: 'drawer', x: 392, y: 492, w: 196, h: 62, label: 'Desk drawer' },
  { id: 'safe', x: 596, y: 492, w: 96, h: 96, label: 'Little safe — LOCK 2 · DIAL' },
  { id: 'rug', x: 360, y: 578, w: 330, h: 52, label: 'Rug — woven symbols' },
  { id: 'dial', x: 862, y: 150, w: 116, h: 116, label: '2 · DIAL' },
  { id: 'padlock', x: 876, y: 428, w: 92, h: 104, label: '3 · PADLOCK' },
  { id: 'door', x: 772, y: 96, w: 316, h: 462, label: 'Vault door' },
  { id: 'lamp', x: 300, y: 392, w: 76, h: 92, label: "Banker's lamp" },
  { id: 'plant', x: 1112, y: 420, w: 104, h: 168, label: 'Calm fern' },
];
export function hotspotAt(x, y) {
  // Small specific hotspots win over the big door/bookshelf areas.
  const sorted = [...HOTSPOTS].sort((a, b) => a.w * a.h - b.w * b.h);
  return sorted.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function txt(c, s, x, y, size, color, align = 'center', weight = '700') {
  c.fillStyle = color; c.font = weight + ' ' + size + 'px Georgia, serif';
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

export function drawRoom(c, state, t) {
  const rnd = seededRandom(4182);
  // Back wall: deep teal panels with wainscot.
  const wall = c.createLinearGradient(0, 54, 0, 560);
  wall.addColorStop(0, state.powered ? '#274b52' : '#1d3a42');
  wall.addColorStop(1, '#12262d');
  c.fillStyle = wall; c.fillRect(0, 54, 1280, 506);
  c.strokeStyle = 'rgba(255,215,140,0.10)'; c.lineWidth = 2;
  for (let x = 60; x < 1280; x += 118) { c.strokeRect(x, 78, 96, 300); }
  c.fillStyle = '#3a2417'; c.fillRect(0, 500, 1280, 14);
  // Floor boards in perspective.
  const floor = c.createLinearGradient(0, 514, 0, 648);
  floor.addColorStop(0, '#5a3a22'); floor.addColorStop(1, '#2e1c10');
  c.fillStyle = floor; c.fillRect(0, 514, 1280, 134);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    c.beginPath(); c.moveTo(640 + (i - 7) * 52, 514); c.lineTo(640 + (i - 7) * 118, 648); c.stroke();
  }
  for (let y = 532; y < 648; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }
  // Moon window glow, top left.
  const glow = c.createRadialGradient(150, 92, 8, 150, 92, 260);
  glow.addColorStop(0, 'rgba(190,220,255,0.20)'); glow.addColorStop(1, 'rgba(190,220,255,0)');
  c.fillStyle = glow; c.fillRect(0, 54, 460, 380);
  // Clockmaker sign + wall sconces.
  c.fillStyle = '#2c1a0e'; rr(c, 44, 62, 232, 36, 8); c.fill();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 2; rr(c, 44, 62, 232, 36, 8); c.stroke();
  txt(c, '⚙ E. VANCE · CLOCKMAKER ⚙', 160, 81, 16, '#ffd76a');
  for (const sx of [316, 736]) {
    const sg = c.createRadialGradient(sx, 96, 4, sx, 96, 90);
    sg.addColorStop(0, 'rgba(255,214,130,0.45)'); sg.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = sg; c.fillRect(sx - 90, 54, 180, 160);
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.ellipse(sx, 96, 9, 14, 0, 0, 7); c.fill();
    c.fillStyle = '#8a6a2a'; c.fillRect(sx - 3, 108, 6, 16);
  }
  drawBookshelf(c, state, rnd);
  drawPainting(c, state);
  drawClock(c, state, t);
  drawGearsWall(c, state, t);
  // Framed certificates + gear jars on a wall shelf.
  for (const [fx, label] of [[300, '★']]) {
    c.fillStyle = '#8a6a2a'; rr(c, fx, 250, 54, 68, 4); c.fill();
    c.fillStyle = '#f3e5c3'; rr(c, fx + 6, 256, 42, 56, 3); c.fill();
    txt(c, label, fx + 27, 278, 22, '#7a4a12');
    c.strokeStyle = '#b09a6a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(fx + 13, 296); c.lineTo(fx + 41, 296);
    c.moveTo(fx + 17, 304); c.lineTo(fx + 37, 304); c.stroke();
  }
  drawDesk(c, state, t);
  drawSafe(c, state);
  // Exposed clockwork mechanism + pipes on the centre wall.
  c.strokeStyle = '#8a6a2a'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(560, 262); c.lineTo(560, 430); c.lineTo(652, 430); c.stroke();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(560, 262); c.lineTo(560, 430); c.lineTo(652, 430); c.stroke();
  gear(c, 596, 330, 42, 10, t * (state.powered ? 0.8 : 0.08), 'rgba(201,164,74,0.9)');
  gear(c, 652, 386, 27, 9, -t * (state.powered ? 1.2 : 0.12), 'rgba(160,120,60,0.9)');
  gear(c, 548, 404, 20, 8, t * (state.powered ? 1.6 : 0.16), 'rgba(201,164,74,0.75)');
  drawPanel(c, state, t);
  drawRug(c, state);
  if (state.doorAngle > 0.02) {
    const spill = c.createLinearGradient(0, 554, 0, 648);
    spill.addColorStop(0, 'rgba(255,220,140,0.40)'); spill.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = spill;
    c.beginPath(); c.moveTo(790, 554); c.lineTo(1010, 554); c.lineTo(1120, 648); c.lineTo(700, 648); c.closePath(); c.fill();
  }
  drawVaultDoor(c, state, t);
  drawKeypadUnit(c, state);
  drawPlant(c, t);
  drawCrates(c, rnd);
  drawCat(c, t);
  // Drifting dust motes in the lamp light.
  c.fillStyle = 'rgba(255,230,170,0.5)';
  for (let i = 0; i < (REDUCED_MOTION ? 0 : 36); i++) {
    const dx = (i * 173 + t * (6 + i % 5)) % 1280;
    const dy = 90 + ((i * 97 + Math.sin(t * 0.7 + i) * 14) % 500);
    c.globalAlpha = 0.16 + 0.14 * Math.sin(t * 2 + i * 1.7);
    c.beginPath(); c.arc(dx, dy, 1.8, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  // Lamp light pool.
  const lamp = c.createRadialGradient(338, 430, 6, 338, 430, 240);
  lamp.addColorStop(0, 'rgba(255,214,130,0.30)'); lamp.addColorStop(1, 'rgba(255,214,130,0)');
  c.fillStyle = lamp; c.fillRect(80, 190, 520, 420);
  // Pulsing guide ring on the current objective target.
  if (state.phase === 'play' && !state.overlay && !state.escaped) {
    const target = !state.paintingMoved ? 'painting'
      : !state.lock1 ? 'keypad'
      : !state.drawerOpen ? 'drawer'
      : !state.lock2 ? 'dial'
      : !state.safeOpen ? 'safe'
      : (!state.powered || !state.gearFitted) ? 'panel'
      : !state.lock3 ? 'padlock' : 'door';
    const h = HOTSPOTS.find(s2 => s2.id === target);
    if (h) {
      const cx = h.x + h.w / 2, cy = h.y + h.h / 2;
      const pulse = REDUCED_MOTION ? 1 : 1 + Math.sin(t * 4.2) * 0.08;
      c.strokeStyle = 'rgba(255,231,106,0.9)'; c.lineWidth = 3.5;
      c.beginPath(); c.ellipse(cx, cy, (h.w / 2 + 12) * pulse, (h.h / 2 + 12) * pulse, 0, 0, 7); c.stroke();
      txt(c, '▼', cx, h.y - 20 + Math.sin(t * 4.2) * 4, 24, '#ffe76a');
    }
  }
  // Hover highlight.
  if (state.hover && state.phase === 'play') {
    const h = HOTSPOTS.find(s => s.id === state.hover);
    if (h) {
      c.strokeStyle = 'rgba(255,215,106,0.95)'; c.lineWidth = 3;
      c.setLineDash([8, 6]); rr(c, h.x, h.y, h.w, h.h, 10); c.stroke(); c.setLineDash([]);
    }
  }
  // Sparkles.
  for (const p of state.sparkles) {
    c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.color;
    c.beginPath(); c.arc(p.x, p.y, 3.4, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

function drawBookshelf(c, state, rnd) {
  c.fillStyle = '#2c1a0e'; rr(c, 36, 106, 248, 436, 8); c.fill();
  c.fillStyle = '#472a15'; rr(c, 46, 116, 228, 416, 6); c.fill();
  const palette = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#3d6b4f', '#5a2e6b', '#8a6a3a', '#33506e', '#6e3333'];
  const redAt = { 1: state.code[0], 3: state.code[1], 6: state.code[2], 8: state.code[3] };
  for (let shelf = 0; shelf < 4; shelf++) {
    let bookIndex = 0;
    const y = 132 + shelf * 102;
    let x = 56;
    while (x < 252) {
      const w = 13 + rnd() * 12, h = 66 + rnd() * 22;
      const isRed = shelf === 1 && redAt[bookIndex] !== undefined;
      c.fillStyle = isRed ? '#c0272d' : palette[Math.floor(rnd() * palette.length)];
      rr(c, x, y + 84 - h, w, h, 2); c.fill();
      c.fillStyle = 'rgba(255,230,170,0.75)'; c.fillRect(x + 2, y + 84 - h + 7, w - 4, 3);
      if (isRed) {
        txt(c, redAt[bookIndex], x + w / 2, y + 48, 24, '#ffe9a8');
        if (state.booksRead) {
          c.strokeStyle = '#ffd76a'; c.lineWidth = 2.5;
          rr(c, x - 2, y + 84 - h - 2, w + 4, h + 4, 3); c.stroke();
        }
      }
      x += w + 3; bookIndex++;
    }
    c.fillStyle = '#2c1a0e'; c.fillRect(50, y + 84, 220, 10);
  }
  txt(c, 'THE CLUE IS IN PLAIN SIGHT', 160, 556, 13, '#e8cf9a');
}

function drawPainting(c, state) {
  c.save();
  c.translate(462, 201);
  c.rotate(state.paintingMoved ? -0.16 : -0.045);
  if (state.paintingMoved) c.translate(-52, 6);
  c.fillStyle = '#8a6a2a'; rr(c, -114, -89, 228, 178, 6); c.fill();
  c.fillStyle = '#c9a44a'; rr(c, -104, -79, 208, 158, 4); c.fill();
  const sky = c.createLinearGradient(0, -72, 0, 72);
  sky.addColorStop(0, '#2a3d66'); sky.addColorStop(0.7, '#7a5a7a'); sky.addColorStop(1, '#d98a4a');
  c.fillStyle = sky; c.fillRect(-96, -71, 192, 142);
  c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(52, -38, 19, 0, 7); c.fill();
  c.fillStyle = '#1c2438';
  c.beginPath(); c.moveTo(-96, 71); c.lineTo(-40, 6); c.lineTo(2, 44); c.lineTo(44, -2); c.lineTo(96, 71); c.closePath(); c.fill();
  // Clock tower silhouette with lit window.
  c.fillStyle = '#141a2a'; c.fillRect(-16, -34, 30, 105);
  c.beginPath(); c.moveTo(-20, -34); c.lineTo(-1, -58); c.lineTo(18, -34); c.closePath(); c.fill();
  c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(-1, -16, 9, 0, 7); c.fill();
  c.strokeStyle = '#141a2a'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-1, -16); c.lineTo(-1, -23); c.moveTo(-1, -16); c.lineTo(5, -13); c.stroke();
  c.restore();
  if (state.paintingMoved) {
    c.fillStyle = '#f3e5c3'; rr(c, 508, 150, 78, 104, 4); c.fill();
    c.strokeStyle = '#b09a6a'; c.strokeRect(508, 150, 78, 104);
    txt(c, 'RED', 547, 174, 15, '#7a2a1e');
    txt(c, 'SPINES', 547, 192, 15, '#7a2a1e');
    txt(c, 'L → R', 547, 214, 14, '#7a2a1e');
    txt(c, state.code.split('').join('·'), 547, 238, 16, '#26303a');
  }
}

function drawClock(c, state, t) {
  c.fillStyle = '#2c1a0e'; rr(c, 584, 100, 108, 140, 10); c.fill();
  c.fillStyle = '#f3e5c3'; c.beginPath(); c.arc(638, 158, 44, 0, 7); c.fill();
  c.strokeStyle = '#8a6a2a'; c.lineWidth = 5; c.beginPath(); c.arc(638, 158, 44, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.strokeStyle = '#26303a'; c.lineWidth = i % 3 === 0 ? 4 : 2;
    c.beginPath();
    c.moveTo(638 + Math.sin(a) * 36, 158 - Math.cos(a) * 36);
    c.lineTo(638 + Math.sin(a) * 42, 158 - Math.cos(a) * 42); c.stroke();
  }
  const frac = state.timeLeft / (state.timeLimit || 60);
  const a = -Math.PI / 2 + (1 - frac) * Math.PI * 2;
  c.strokeStyle = state.timeLeft <= 10 && state.phase === 'play' ? '#c0272d' : '#26303a';
  c.lineWidth = 5; c.beginPath(); c.moveTo(638, 158);
  c.lineTo(638 + Math.cos(a) * 34, 158 + Math.sin(a) * 34); c.stroke();
  c.fillStyle = '#c0272d'; c.beginPath(); c.arc(638, 158, 5, 0, 7); c.fill();
  // Pendulum.
  const swing = Math.sin(t * 3.4) * 16;
  c.strokeStyle = '#c9a44a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(638, 196); c.lineTo(638 + swing, 232); c.stroke();
  c.fillStyle = '#c9a44a'; c.beginPath(); c.arc(638 + swing, 234, 8, 0, 7); c.fill();
}

function gear(c, x, y, r, teeth, angle, color) {
  c.save(); c.translate(x, y); c.rotate(angle); c.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    c.save(); c.rotate(i * Math.PI * 2 / teeth);
    c.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.42); c.restore();
  }
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.globalCompositeOperation = 'destination-out';
  c.beginPath(); c.arc(0, 0, r * 0.38, 0, 7); c.fill();
  c.globalCompositeOperation = 'source-over';
  c.restore();
}
function drawGearsWall(c, state, t) {
  const speed = state.powered ? 0.9 : 0.12;
  gear(c, 330, 372, 26, 9, t * speed, 'rgba(201,164,74,0.85)');
  gear(c, 382, 396, 19, 8, -t * speed * 1.4, 'rgba(160,120,60,0.85)');
  gear(c, 300, 410, 14, 8, t * speed * 1.8, 'rgba(201,164,74,0.7)');
}

function drawDesk(c, state, t) {
  // Lamp.
  c.strokeStyle = '#26303a'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(338, 486); c.lineTo(338, 428); c.stroke();
  c.fillStyle = '#1f6b4a';
  c.beginPath(); c.moveTo(302, 428); c.quadraticCurveTo(338, 388, 374, 428); c.closePath(); c.fill();
  c.fillStyle = '#ffd76a'; c.beginPath(); c.ellipse(338, 430, 30, 7, 0, 0, 7); c.fill();
  // Desktop + papers + tea + sketches.
  c.fillStyle = '#5a3a22'; rr(c, 292, 478, 336, 20, 4); c.fill();
  c.fillStyle = '#472a15'; c.fillRect(306, 498, 308, 92);
  c.fillStyle = '#f3e5c3'; c.save(); c.translate(448, 472); c.rotate(-0.06); c.fillRect(-44, -12, 88, 22); c.restore();
  c.save(); c.translate(540, 470); c.rotate(0.1); c.fillStyle = '#e8d9b8'; c.fillRect(-36, -11, 72, 20); c.restore();
  c.strokeStyle = '#7a6a4a'; c.lineWidth = 1.6;
  gear(c, 448, 472, 8, 8, 0.4, '#7a6a4a');
  c.fillStyle = '#dfe9ee'; c.beginPath(); c.ellipse(592, 472, 17, 8, 0, 0, 7); c.fill();
  c.fillStyle = '#8a5a2a'; c.beginPath(); c.ellipse(592, 470, 13, 5, 0, 0, 7); c.fill();
  // Drawer front.
  const open = state.drawerOpen;
  c.fillStyle = open ? '#1c1008' : '#5f3d20'; rr(c, 392, 492, 196, 62, 5); c.fill();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 2.5; rr(c, 392, 492, 196, 62, 5); c.stroke();
  if (open) {
    c.fillStyle = '#7a5228'; rr(c, 402, 528, 176, 34, 4); c.fill();
    txt(c, '🔑  🔧  ▤', 490, 516, 24, '#ffd76a');
  } else {
    c.fillStyle = '#c9a44a'; c.beginPath(); c.arc(490, 523, 9, 0, 7); c.fill();
    txt(c, state.lock1 ? 'UNLOCKED — CLICK' : 'LOCKED · WIRED TO KEYPAD', 490, 570, 12,
      state.lock1 ? '#a8ffb0' : '#e8b0a0');
  }
  // Chair.
  c.fillStyle = '#3a2417'; rr(c, 330, 516, 16, 78, 4); c.fill(); rr(c, 322, 556, 66, 14, 4); c.fill();
}

function drawSafe(c, state) {
  c.fillStyle = '#26303a'; rr(c, 596, 492, 96, 96, 10); c.fill();
  c.strokeStyle = '#8fa3b0'; c.lineWidth = 3; rr(c, 596, 492, 96, 96, 10); c.stroke();
  if (state.safeOpen) {
    c.fillStyle = '#0d1418'; rr(c, 608, 504, 72, 72, 8); c.fill();
    txt(c, '⚙ ▮ ◆', 644, 540, 25, '#9fe8ff');
    c.fillStyle = '#37444e'; rr(c, 676, 500, 22, 84, 6); c.fill();
  } else {
    c.strokeStyle = '#c9a44a'; c.lineWidth = 4;
    c.beginPath(); c.arc(644, 540, 26, 0, 7); c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      txt(c, ['▲', '●', '☾', '◆', '★', '■'][i], 644 + Math.sin(a) * 17, 540 - Math.cos(a) * 17, 13, '#ffe9a8');
    }
    txt(c, 'SAFE', 644, 578, 12, '#cfe0ea');
  }
}

function drawPanel(c, state, t) {
  c.fillStyle = '#37444e'; rr(c, 652, 292, 76, 118, 8); c.fill();
  c.strokeStyle = '#8fa3b0'; c.lineWidth = 3; rr(c, 652, 292, 76, 118, 8); c.stroke();
  if (!state.panelOpen) {
    txt(c, '⚡', 690, 336, 30, '#ffd76a');
    txt(c, 'PANEL', 690, 376, 13, '#cfe0ea');
    for (const [x, y] of [[662, 302], [718, 302], [662, 400], [718, 400]]) {
      c.fillStyle = '#c9a44a'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
      c.strokeStyle = '#26303a'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.stroke();
    }
  } else {
    c.fillStyle = '#141c22'; rr(c, 660, 300, 60, 102, 6); c.fill();
    // Fuse socket.
    c.strokeStyle = state.powered ? '#ffe76a' : '#5a6a74'; c.lineWidth = 3;
    rr(c, 676, 310, 28, 44, 5); c.stroke();
    if (state.powered) { c.fillStyle = '#ffe76a'; rr(c, 683, 316, 14, 32, 4); c.fill(); }
    txt(c, 'FUSE', 690, 366, 11, '#cfe0ea');
    if (state.gearFitted) gear(c, 690, 390, 13, 8, t * (state.powered ? 2.2 : 0.3), '#c9a44a');
    else { c.strokeStyle = '#5a6a74'; c.beginPath(); c.arc(690, 390, 12, 0, 7); c.stroke(); }
  }
  if (state.powered) {
    c.fillStyle = '#a8ffb0'; c.beginPath(); c.arc(690, 282, 6, 0, 7); c.fill();
    txt(c, 'POWER ON', 690, 266, 13, '#a8ffb0');
  }
}

function drawRug(c, state) {
  c.save();
  c.beginPath();
  c.moveTo(372, 584); c.lineTo(678, 584); c.lineTo(716, 634); c.lineTo(334, 634); c.closePath();
  c.fillStyle = '#6e2434'; c.fill();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 3; c.stroke();
  c.beginPath();
  c.moveTo(392, 592); c.lineTo(658, 592); c.lineTo(686, 626); c.lineTo(364, 626); c.closePath();
  c.strokeStyle = 'rgba(255,217,140,0.6)'; c.lineWidth = 2; c.stroke();
  txt(c, state.dialSeq[0], 452, 610, 30, '#ffd76a');
  txt(c, state.dialSeq[1], 525, 610, 30, '#ffe9a8');
  txt(c, state.dialSeq[2], 598, 610, 30, '#ffd76a');
  txt(c, '→', 488, 610, 20, '#e8b0a0'); txt(c, '→', 562, 610, 20, '#e8b0a0');
  c.restore();
}

function lockBadge(c, x, y, label, open, big = 1) {
  c.save(); c.translate(x, y); c.scale(big, big);
  c.fillStyle = open ? 'rgba(24,80,44,0.92)' : 'rgba(90,24,28,0.92)';
  rr(c, -62, -30, 124, 60, 12); c.fill();
  c.strokeStyle = open ? '#a8ffb0' : '#ff9a8a'; c.lineWidth = 3; rr(c, -62, -30, 124, 60, 12); c.stroke();
  txt(c, open ? '🔓' : '🔒', -44, 0, 24, '#fff');
  txt(c, label, 18, -11, 15, '#fff');
  txt(c, open ? 'OPEN' : 'LOCKED', 18, 13, 13, open ? '#a8ffb0' : '#ffb0a0');
  c.restore();
}

function lockDisc(c, x, y, num, open) {
  c.fillStyle = open ? '#2e7a44' : '#c0272d';
  c.beginPath(); c.arc(x, y, 24, 0, 7); c.fill();
  c.strokeStyle = '#ffe9a8'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke();
  txt(c, num, x, y + 1, 27, '#fff');
  txt(c, open ? 'OPEN' : 'LOCKED', x, y + 38, 13, open ? '#a8ffb0' : '#ffb0a0');
}
function drawVaultDoor(c, state, t) {
  const openFrac = state.doorAngle;
  // Door frame + light behind when escaped.
  c.fillStyle = '#1a1210'; rr(c, 760, 84, 340, 486, 26); c.fill();
  if (openFrac > 0.02) {
    const light = c.createLinearGradient(760, 0, 1100, 0);
    light.addColorStop(0, '#fff3b0'); light.addColorStop(1, '#ffb36a');
    c.fillStyle = light; rr(c, 776, 100, 308, 454, 20); c.fill();
    c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(845, 238, 34, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,180,90,0.8)'; c.lineWidth = 5;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
      c.beginPath(); c.moveTo(845 + Math.cos(a) * 44, 238 + Math.sin(a) * 44);
      c.lineTo(845 + Math.cos(a) * 60, 238 + Math.sin(a) * 60); c.stroke(); }
    c.fillStyle = '#7a9a5a';
    c.beginPath(); c.moveTo(776, 470); c.quadraticCurveTo(845, 380, 920, 450); c.lineTo(920, 554); c.lineTo(776, 554); c.closePath(); c.fill();
    c.fillStyle = '#5a7a44';
    c.beginPath(); c.moveTo(776, 510); c.quadraticCurveTo(860, 440, 940, 500); c.lineTo(940, 554); c.lineTo(776, 554); c.closePath(); c.fill();
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 3;
    for (const [bx, by] of [[806, 180], [852, 158], [896, 186]]) {
      c.beginPath(); c.moveTo(bx - 12, by); c.quadraticCurveTo(bx - 4, by - 8, bx, by);
      c.quadraticCurveTo(bx + 4, by - 8, bx + 12, by); c.stroke(); }
    txt(c, 'FREEDOM', 845, 348, 25, '#7a4a12');
    c.fillStyle = 'rgba(122,74,18,0.85)';
    c.beginPath(); c.moveTo(776, 554); c.lineTo(880, 430); c.lineTo(980, 430); c.lineTo(1084, 554); c.closePath(); c.fill();
  }
  // The door itself slides/swings left as it opens.
  c.save();
  c.translate(1088, 0); c.transform(1 - openFrac * 0.58, 0, -openFrac * 0.05, 1, 0, 0); c.translate(-1088, 0);
  const steel = c.createLinearGradient(772, 0, 1088, 0);
  steel.addColorStop(0, '#4a5a66'); steel.addColorStop(0.5, '#6e8291'); steel.addColorStop(1, '#3c4a54');
  c.fillStyle = steel; rr(c, 772, 96, 316, 462, 22); c.fill();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 5; rr(c, 772, 96, 316, 462, 22); c.stroke();
  c.strokeStyle = 'rgba(20,28,34,0.55)'; c.lineWidth = 3; rr(c, 796, 120, 268, 414, 16); c.stroke();
  // Rivets.
  c.fillStyle = '#d8c690';
  for (let i = 0; i < 9; i++) {
    for (const x of [788, 1072]) { c.beginPath(); c.arc(x, 128 + i * 50, 6, 0, 7); c.fill(); }
  }
  // Wheel.
  const wheelA = t * (state.powered ? 0.25 : 0.03) + openFrac * 2.4;
  c.save(); c.translate(930, 330); c.rotate(wheelA);
  c.strokeStyle = '#c9a44a'; c.lineWidth = 11;
  c.beginPath(); c.arc(0, 0, 62, 0, 7); c.stroke();
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate(i * Math.PI / 2);
    c.fillStyle = '#c9a44a'; c.fillRect(-6, -62, 12, 62);
    c.beginPath(); c.arc(0, -70, 11, 0, 7); c.fill(); c.restore();
  }
  c.restore();
  c.fillStyle = '#26303a'; c.beginPath(); c.arc(930, 330, 20, 0, 7); c.fill();
  txt(c, '⚙', 930, 331, 26, '#ffd76a');
  // Dial ring (LOCK 2) top of door.
  c.fillStyle = '#26303a'; c.beginPath(); c.arc(920, 208, 68, 0, 7); c.fill();
  c.strokeStyle = state.lock2 ? '#a8ffb0' : '#ffd76a'; c.lineWidth = 4;
  c.beginPath(); c.arc(920, 208, 68, 0, 7); c.stroke();
  const symbols = ['▲', '●', '☾', '◆', '★', '■'];
  symbols.forEach((s, i) => {
    const a = i * Math.PI / 3 - Math.PI / 2;
    const active = i === state.dialIndex && !state.lock2;
    txt(c, s, 920 + Math.cos(a) * 47, 208 + Math.sin(a) * 47, active ? 30 : 22,
      active ? '#ffe76a' : '#cfe0ea');
  });
  txt(c, state.dialSeq.join(state.lock2 ? '' : '→') + (state.lock2 ? ' ✓' : ''), 920, 208, 16, state.lock2 ? '#a8ffb0' : '#ffe9a8');
  // Padlock (LOCK 3) bottom of door.
  c.save(); c.translate(922, 472); c.scale(1.45, 1.45);
  c.strokeStyle = '#d8c690'; c.lineWidth = 10;
  c.beginPath(); c.arc(0, -18, 24, Math.PI, state.lock3 ? Math.PI * 1.75 : 0); c.stroke();
  c.fillStyle = state.lock3 ? '#2e7a44' : '#8a6a2a'; rr(c, -34, -20, 68, 56, 10); c.fill();
  c.strokeStyle = '#26303a'; c.lineWidth = 3; rr(c, -34, -20, 68, 56, 10); c.stroke();
  c.fillStyle = '#141c22'; c.beginPath(); c.arc(0, 2, 8, 0, 7); c.fill();
  c.fillRect(-3, 2, 6, 16);
  c.restore();
  c.restore();
  // Three lock badges — readable shrunk.
  lockDisc(c, 852, 148, '2', state.lock2);
  txt(c, 'DIAL', 920, 128, 19, '#ffe9a8');
  lockDisc(c, 852, 540, '3', state.lock3);
  txt(c, 'PADLOCK', 922, 552, 18, '#ffe9a8');
}

function drawKeypadUnit(c, state) {
  c.fillStyle = '#26303a'; rr(c, 684, 420, 88, 132, 10); c.fill();
  c.strokeStyle = state.lock1 ? '#a8ffb0' : '#ffd76a'; c.lineWidth = 3;
  rr(c, 684, 420, 88, 132, 10); c.stroke();
  c.fillStyle = state.lock1 ? '#12351e' : '#3a1418'; rr(c, 696, 432, 64, 30, 5); c.fill();
  txt(c, state.lock1 ? 'OPEN' : '••••', 728, 448, 17, state.lock1 ? '#a8ffb0' : '#ff9a8a');
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    c.fillStyle = '#46545f'; rr(c, 696 + col * 23, 470 + r * 23, 19, 19, 3); c.fill();
    txt(c, String(r * 3 + col + 1), 705 + col * 23, 480 + r * 23, 13, '#e8f2f8');
  }
  lockDisc(c, 692, 420, '1', state.lock1);
  txt(c, 'KEYPAD', 728, 566, 17, '#ffe9a8');
}

function drawPlant(c, t) {
  c.fillStyle = '#7a3b2e';
  c.beginPath(); c.moveTo(1136, 540); c.lineTo(1196, 540); c.lineTo(1186, 596); c.lineTo(1146, 596); c.closePath(); c.fill();
  c.strokeStyle = '#2e7a44'; c.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(t * 1.3 + i) * 0.03;
    c.beginPath(); c.moveTo(1166, 542);
    c.quadraticCurveTo(1166 + Math.cos(a) * 44, 542 + Math.sin(a) * 66,
      1166 + Math.cos(a) * 76, 542 + Math.sin(a) * 104 + 26);
    c.stroke();
  }
}
function drawCrates(c, rnd) {
  c.fillStyle = '#5a3a22'; rr(c, 1108, 596, 74, 52, 4); c.fill();
  c.strokeStyle = '#2c1a0e'; c.lineWidth = 3; rr(c, 1108, 596, 74, 52, 4); c.stroke();
  c.beginPath(); c.moveTo(1108, 596); c.lineTo(1182, 648); c.moveTo(1182, 596); c.lineTo(1108, 648); c.stroke();
  txt(c, '⚙', 1145, 622, 26, '#c9a44a');
}

function drawCat(c, t) {
  // The clockmaker's cat, asleep on the crate. Unbothered by escapes.
  const breathe = Math.sin(t * 1.6) * 1.6;
  c.fillStyle = '#3a3f4a';
  c.beginPath(); c.ellipse(1145, 590 + breathe * 0.3, 30, 13 + breathe * 0.4, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(1172, 582 + breathe * 0.3, 12, 0, 7); c.fill();
  c.beginPath(); c.moveTo(1164, 574); c.lineTo(1166, 562); c.lineTo(1172, 572); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(1176, 572); c.lineTo(1182, 562); c.lineTo(1184, 574); c.closePath(); c.fill();
  c.strokeStyle = '#3a3f4a'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(1118, 592);
  c.quadraticCurveTo(1104, 584 + Math.sin(t * 1.1) * 4, 1108, 572); c.stroke();
  txt(c, 'z', 1192, 566 + Math.sin(t * 1.6) * 3, 15, '#9fe8ff');
  txt(c, 'Z', 1204, 550 + Math.sin(t * 1.6 + 1) * 3, 19, '#9fe8ff');
}

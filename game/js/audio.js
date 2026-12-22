// Tiny synthesized sounds: clicks, clunks, chimes, ticking. No audio files.
let ctx = null; let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination); osc.start(t); osc.stop(t + dur);
}
export const sfx = {
  click: () => tone(880, 0.06, 'square', 0.03),
  key: () => tone(1320, 0.07, 'square', 0.035),
  wrong: () => tone(160, 0.22, 'sawtooth', 0.06, -60),
  clunk: () => { tone(90, 0.25, 'sine', 0.14, -30); tone(240, 0.12, 'triangle', 0.05); },
  unlock: () => { tone(660, 0.12, 'triangle', 0.08); setTimeout(() => tone(990, 0.18, 'triangle', 0.08), 90); },
  pickup: () => { tone(1046, 0.1, 'sine', 0.07); setTimeout(() => tone(1568, 0.14, 'sine', 0.06), 70); },
  tick: () => tone(2000, 0.03, 'square', 0.018),
  power: () => tone(110, 0.5, 'sawtooth', 0.05, 330),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.09), i * 130)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.08), i * 180)),
};

// Slow clockwork ambience: soft minor pad + distant tick, synthesized.
let musicTimer = null, chordStep = 0;
export function startMusic() {
  if (!ctx || musicTimer) return;
  const chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
  const playChord = () => {
    if (!muted) for (const f of chords[chordStep % chords.length]) tone(f, 3.8, 'sine', 0.022);
    chordStep++;
  };
  playChord();
  musicTimer = setInterval(playChord, 4000);
}

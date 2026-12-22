// Mouse + keyboard input: hotspots, keypad, dial, hint, restart.
import { hotspotAt, HOTSPOTS } from './room.js';
import { BUTTONS, keypadButtons, DIAL_BUTTONS } from './ui.js';
import { clickHotspot, keypadPress, dialTurn, dialSet, useHint } from './puzzles.js';
import { unlockAudio, sfx, toggleMute, startMusic } from './audio.js';

function inside(x, y, b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

import { dailyRun } from './state.js';
export function attachInput(canvas, getState, restart, toLogical) {
  canvas.addEventListener('pointermove', (e) => {
    const state = getState(); const p = toLogical(e);
    const h = state.phase === 'play' && !state.overlay ? hotspotAt(p.x, p.y) : null;
    state.hover = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    unlockAudio();
    const state = getState(); const p = toLogical(e);
    if (state.staged) return;
    if (state.phase === 'title') {
      if (inside(p.x, p.y, BUTTONS.start)) { state.phase = 'play'; sfx.unlock(); startMusic(); }
      if (inside(p.x, p.y, BUTTONS.daily)) { dailyRun(state); state.phase = 'play'; sfx.unlock(); startMusic(); }
      if (inside(p.x, p.y, BUTTONS.master)) {
        state.timeLimit = 45; state.timeLeft = 45; state.phase = 'play'; sfx.unlock(); startMusic();
      }
      return;
    }
    if (state.phase === 'won' || state.phase === 'lost') {
      if (inside(p.x, p.y, BUTTONS.restart)) restart();
      return;
    }
    if (state.paused) return;
    if (!state.overlay && inside(p.x, p.y, BUTTONS.hint)) { useHint(state); return; }
    if (state.overlay) {
      if (inside(p.x, p.y, BUTTONS.closeOverlay)) { state.overlay = null; sfx.click(); return; }
      if (state.overlay === 'keypad') {
        const b = keypadButtons().find(k => inside(p.x, p.y, k));
        if (b) keypadPress(state, b.key);
      } else if (state.overlay === 'dial') {
        if (inside(p.x, p.y, DIAL_BUTTONS.left)) dialTurn(state, -1);
        else if (inside(p.x, p.y, DIAL_BUTTONS.right)) dialTurn(state, 1);
        else if (inside(p.x, p.y, DIAL_BUTTONS.set)) dialSet(state);
      }
      return;
    }
    // Inventory note slot opens the note.
    if (p.y > 648 && p.y <= 720 && p.x > 158 && p.x < 278) { clickHotspot(state, 'note'); return; }
    const h = hotspotAt(p.x, p.y);
    if (h) clickHotspot(state, h.id);
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    unlockAudio();
    const state = getState();
    if (state.staged) return;
    if (e.key === 'r' || e.key === 'R') { restart(); return; }
    if (state.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      state.phase = 'play'; sfx.unlock(); return;
    }
    if (state.phase !== 'play') return;
    if (state.paused && e.key !== 'p' && e.key !== 'P') return;
    if (e.key === 'Tab' && !state.overlay) {
      e.preventDefault();
      state.focusIndex = (state.focusIndex + (e.shiftKey ? -1 : 1) + HOTSPOTS.length) % HOTSPOTS.length;
      state.hover = HOTSPOTS[state.focusIndex].id;
      return;
    }
    if (e.key === 'Enter' && !state.overlay && state.focusIndex >= 0) {
      clickHotspot(state, HOTSPOTS[state.focusIndex].id); return;
    }
    if (e.key === 'h' || e.key === 'H') useHint(state);
    if (e.key === 'p' || e.key === 'P') state.paused = !state.paused;
    if (e.key === 'm' || e.key === 'M') toggleMute();
    if (e.key === 'Escape') state.overlay = null;
    if (state.overlay === 'keypad') {
      if (/^[0-9]$/.test(e.key)) keypadPress(state, e.key);
      if (e.key === 'Backspace') keypadPress(state, '⌫');
    } else if (state.overlay === 'dial') {
      if (e.key === 'ArrowLeft') dialTurn(state, -1);
      if (e.key === 'ArrowRight') dialTurn(state, 1);
      if (e.key === 'Enter') dialSet(state);
    }
  });
}

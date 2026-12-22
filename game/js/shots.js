// Screenshot staging: ?shot=cover|keypad|dial|final stages real game states.
import { give, say } from './state.js';

export function stageShot(state, name) {
  if (!['cover','keypad','dial','final'].includes(name)) return false;
  state.staged = true;
  state.phase = 'play';
  state.paintingMoved = true; state.booksRead = true;
  if (name === 'keypad') {
    state.timeLeft = 47; state.objective = 1;
    state.overlay = 'keypad'; state.keypadEntry = '41';
    say(state, 'LOCK 1 · KEYPAD — the red spines know the code');
  } else if (name === 'dial') {
    state.timeLeft = 34; state.objective = 2;
    state.lock1 = true; state.drawerOpen = true;
    give(state, 'note'); give(state, 'key'); give(state, 'driver');
    state.overlay = 'dial'; state.dialIndex = 2; state.dialProgress = 1;
    say(state, 'LOCK 2 · DIAL — the rug remembers the order');
  } else if (name === 'final') {
    state.timeLeft = 12; state.objective = 4;
    state.lock1 = true; state.lock2 = true;
    state.drawerOpen = true; state.safeOpen = true;
    state.panelOpen = true; state.powered = true; state.gearFitted = true;
    ['note', 'key', 'driver', 'gear', 'fuse', 'gem'].forEach(i => give(state, i));
    say(state, 'Power on, gear turning — turn the brass key in LOCK 3 · PADLOCK!');
  } else if (name === 'cover') {
    // Densest end-state: escaped, door ajar, every lock open, inventory full.
    state.timeLeft = 7; state.objective = 4;
    state.lock1 = true; state.lock2 = true; state.lock3 = true;
    state.drawerOpen = true; state.safeOpen = true;
    state.panelOpen = true; state.powered = true; state.gearFitted = true;
    state.escaped = true; state.phase = 'play'; state.doorAngle = 0.82;
    ['note', 'key', 'driver', 'gear', 'fuse', 'gem'].forEach(i => give(state, i));
    say(state, '🎉 ESCAPED with 7 seconds to spare — 3 locks open, Moon Gem in hand!');
  } else return false;
  return true;
}

// The five chained puzzles. Each click resolves one step of the chain.
import { KEYPAD_CODE, DIAL_SEQUENCE, DIAL_SYMBOLS, HINTS } from './config.js';
import { has, give, say } from './state.js';
import { sfx } from './audio.js';

export function burst(state, x, y, color = '#ffd76a') {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    state.sparkles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: 0.9, color });
  }
}
export function syncObjective(state) {
  state.objective = state.escaped ? 4
    : (state.powered && state.gearFitted) ? 4
    : state.safeOpen ? 3
    : state.drawerOpen ? 2
    : (state.paintingMoved && state.booksRead) || state.lock1 ? 1 : 0;
}
function penalize(state, seconds, why) {
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  if (state.timeLeft <= 0 && state.phase === 'play') { state.phase = 'lost'; state.overlay = null; }
  state.mistakes++; state.shake = 0.35; sfx.wrong(); say(state, why + '  (-' + seconds + 's)');
}

export function useHint(state) {
  if (state.phase !== 'play') return;
  if (state.overlay) return;
  state.hintsUsed++;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  if (state.timeLeft <= 0) { state.phase = 'lost'; return; }
  say(state, 'HINT: ' + HINTS[Math.min(state.objective, HINTS.length - 1)] + '  (-5s)');
  sfx.click();
}

export function clickHotspot(state, id) {
  if (state.phase !== 'play') return;
  switch (id) {
    case 'painting':
      if (!state.paintingMoved) {
        state.paintingMoved = true; sfx.clunk(); burst(state, 445, 210, '#ffe9a8');
        say(state, 'Behind the painting: "RED SPINES, LEFT TO RIGHT." The clue was in plain sight!');
        if (state.booksRead) state.objective = Math.max(state.objective, 1);
      } else say(state, 'A clockmaker portrait. The note behind it reads: RED SPINES, LEFT TO RIGHT.');
      break;
    case 'books':
      state.booksRead = true; sfx.click();
      say(state, state.paintingMoved
        ? 'Four red spines: ' + state.code.split('').join(' · ') + '. That is the keypad code!'
        : 'Four red books among hundreds. Their spines carry numbers: ' + state.code.split('').join(', ') + '… in some order?');
      if (state.paintingMoved) state.objective = Math.max(state.objective, 1);
      break;
    case 'keypad':
      if (state.lock1) say(state, 'LOCK 1 · KEYPAD is open. The desk drawer clicked unlocked.');
      else { state.overlay = 'keypad'; sfx.click(); }
      break;
    case 'drawer':
      if (!state.lock1) { sfx.clunk(); say(state, 'The desk drawer is locked. It is wired to LOCK 1 · KEYPAD.'); }
      else if (!state.drawerOpen) {
        state.drawerOpen = true; give(state, 'key'); give(state, 'driver'); give(state, 'note');
        sfx.pickup(); burst(state, 470, 520);
        say(state, 'Drawer open: BRASS KEY + SCREWDRIVER + a note. Added to inventory!');
        state.objective = Math.max(state.objective, 2);
      } else say(state, 'Empty drawer. Velvet lining, faint smell of machine oil.');
      break;
    case 'rug':
      sfx.click();
      say(state, 'Woven into the rug: ' + state.dialSeq.join(' then ') + '. A sequence for a dial…');
      break;
    case 'dial':
      if (state.lock2) say(state, 'LOCK 2 · DIAL is open. The little safe swung wide.');
      else { state.overlay = 'dial'; sfx.click(); }
      break;
    case 'safe':
      if (!state.lock2) { sfx.clunk(); say(state, 'A riveted safe. Its dial is LOCK 2 — three symbols, in order.'); }
      else if (!state.safeOpen) {
        state.safeOpen = true; give(state, 'gear'); give(state, 'fuse'); give(state, 'gem');
        sfx.pickup(); burst(state, 640, 545, '#9fe8ff');
        say(state, 'Safe open: GEAR + FUSE + a MOON GEM. Added to inventory!');
        state.objective = Math.max(state.objective, 3);
      } else say(state, 'Empty safe. The Moon Gem was the clockmaker\u2019s spare.');
      break;
    case 'panel':
      if (!has(state, 'driver')) say(state, 'A screwed wall panel, humming faintly. You need a screwdriver.');
      else if (!state.panelOpen) {
        state.panelOpen = true; sfx.clunk(); burst(state, 688, 330, '#ffb36a');
        say(state, 'Panel open. An empty fuse socket, and a gear shaft beside it.');
      } else if (!state.powered && has(state, 'fuse')) {
        state.powered = true; sfx.power(); burst(state, 688, 330, '#ffe76a');
        say(state, 'Fuse seated — the vault lights surge ON. Power restored!');
        if (state.gearFitted) state.objective = Math.max(state.objective, 4);
      } else if (!state.gearFitted && has(state, 'gear')) {
        state.gearFitted = true; sfx.clunk(); burst(state, 688, 380, '#ffd76a');
        say(state, 'Gear fitted on the shaft. It turns, slow and sure.');
        if (state.powered) state.objective = Math.max(state.objective, 4);
      } else say(state, state.powered && state.gearFitted
        ? 'Power on, gear turning. Only the padlock remains.'
        : 'Panel open. ' + (!state.powered ? 'It needs a fuse.' : 'It needs a gear.'));
      break;
    case 'padlock':
      if (state.lock3) say(state, 'LOCK 3 · PADLOCK is open. Push the door!');
      else if (!state.powered || !state.gearFitted) {
        sfx.clunk();
        say(state, 'The great padlock will not turn: the door mechanism has no ' +
          (!state.powered ? 'power.' : 'gear.'));
      } else if (!has(state, 'key')) say(state, 'You need the brass key from the desk drawer.');
      else {
        state.lock3 = true; sfx.unlock(); burst(state, 920, 470, '#a8ffb0');
        say(state, 'The brass key turns… LOCK 3 · PADLOCK OPEN! Push the vault door!');
        state.objective = 4;
      }
      break;
    case 'door':
      if (state.lock1 && state.lock2 && state.lock3) escape(state);
      else {
        sfx.clunk(); state.shake = 0.25;
        const left = [!state.lock1 && 'KEYPAD', !state.lock2 && 'DIAL', !state.lock3 && 'PADLOCK'].filter(Boolean);
        say(state, 'The vault door holds fast. Still locked: ' + left.join(' · ') + '.');
      }
      break;
    case 'clock':
      sfx.tick();
      if (!state.lore.includes('clock')) state.lore.push('clock');
      say(state, 'Sixty seconds on the clockmaker\u2019s clock. It does not negotiate. (Lore ' + state.lore.length + '/3)');
      break;
    case 'lamp':
      sfx.click();
      if (!state.lore.includes('lamp')) state.lore.push('lamp');
      say(state, 'A green banker\u2019s lamp. Gear sketches, cold tea, a doodle of a cat. (Lore ' + state.lore.length + '/3)');
      break;
    case 'plant':
      sfx.click();
      if (!state.lore.includes('fern')) state.lore.push('fern');
      say(state, 'A very calm fern. It has seen many failed escapes. (Lore ' + state.lore.length + '/3)');
      break;
    case 'note':
      if (has(state, 'note')) { state.overlay = 'note'; sfx.click(); }
      break;
  }
}

export function escape(state) {
  if (state.timeLeft <= 0) return;
  state.escaped = true; state.phase = 'won'; state.overlay = null;
  if (!state.staged && state.timeLeft > state.bestLeft) {
    state.bestLeft = Math.floor(state.timeLeft);
    try { localStorage.setItem('vault-best-left', String(state.bestLeft)); } catch {}
  }
  sfx.win(); burst(state, 920, 330, '#fff3b0'); burst(state, 820, 420, '#a8ffb0');
  say(state, 'YOU ESCAPED with ' + Math.ceil(state.timeLeft) + ' seconds to spare!');
}

export function keypadPress(state, key) {
  syncObjective(state);
  if (key === 'C') { state.keypadEntry = ''; sfx.click(); return; }
  if (key === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.click(); return; }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += key; sfx.key();
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === state.code) {
      state.lock1 = true; state.overlay = null; state.keypadEntry = '';
      sfx.unlock(); burst(state, 725, 300, '#a8ffb0');
      say(state, 'LOCK 1 · KEYPAD OPEN! Somewhere, a desk drawer clicks unlocked.');
      state.objective = Math.max(state.objective, 1);
    } else {
      state.keypadEntry = '';
      penalize(state, 3, 'Wrong code. The keypad buzzes angrily.');
    }
  }
}

export function dialTurn(state, dir) {
  state.dialIndex = (state.dialIndex + dir + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
  sfx.click();
}
export function dialSet(state) {
  const symbol = DIAL_SYMBOLS[state.dialIndex];
  if (symbol === state.dialSeq[state.dialProgress]) {
    state.dialProgress++; sfx.unlock();
    if (state.dialProgress >= state.dialSeq.length) {
      state.lock2 = true; state.overlay = null;
      burst(state, 920, 215, '#a8ffb0');
      say(state, state.dialSeq.join(' ') + ' — LOCK 2 · DIAL OPEN! The little safe swings wide.');
      state.objective = Math.max(state.objective, 2);
    } else say(state, symbol + ' set. ' + state.dialProgress + ' of 3 symbols correct.');
  } else {
    state.dialProgress = 0;
    penalize(state, 3, 'Wrong symbol. The dial resets with a heavy clunk.');
  }
}

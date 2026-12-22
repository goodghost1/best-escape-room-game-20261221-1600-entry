# 3 Locks, 60 Seconds — Escape the Clockmaker's Vault

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/goodghost1/best-escape-room-game-20261221-1600-entry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/goodghost1/best-escape-room-game-20261221-1600-entry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

<sub>Entered on [make.fun](https://make.fun/?ref=yfsyfr9j&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![no network](https://img.shields.io/badge/network-none-green)](#)

One room. Three locks. Sixty seconds.

You are locked in clockmaker E. Vance's vault room. The great steel door has
three locks — a **keypad**, a **symbol dial**, and a **brass padlock** — and
the clock on the wall gives you exactly sixty seconds. Five chained puzzles
stand between you and freedom, and the first clue is hidden in plain sight.

## The chain

1. **The clue in plain sight** — four red book spines on the shelf, and a
   tilted painting that hides the order to read them.
2. **LOCK 1 · KEYPAD** — type the 4-digit code; the desk drawer clicks open
   (brass key, screwdriver, the clockmaker's note).
3. **LOCK 2 · DIAL** — the rug weaves three symbols: ▲ then ☾ then ★. Turn
   the dial, set each symbol, and the little safe swings wide (gear, fuse,
   Moon Gem).
4. **Restore power** — screwdriver opens the wall panel; fuse first, then
   the gear on its shaft.
5. **LOCK 3 · PADLOCK** — turn the brass key and push the vault door open.

Wrong codes cost 3 seconds. Hints cost 5. Escape with time to spare for a
better grade — S rank needs 25+ seconds left and no hints. Every run
randomizes the keypad code and the dial sequence, so the clue must be read
fresh each time; a pulsing guide ring marks the current objective, and the
clockmaker's cat sleeps through all of it. Modes: standard 60s, Master 45s,
and a Daily seed. Score, grade (S/A/B/C), stamps (No Hints, Flawless,
Moon Gem, Lorekeeper…), best-escape persistence, and three lore spots
(clock, lamp, fern) round out a run.

## Play

Open `game/index.html` in a desktop browser, or serve locally:

```
node serve.ts   # then open http://localhost:8080
```

Mouse to click everything; keyboard-only works too — `Tab` cycles hotspots,
`Enter` activates, keypad takes 0–9/Backspace, dial takes ←/→ + Enter,
`H` hint, `P` pause, `M` mute, `R` restart. Reduced-motion is respected. No network, no libraries,
all art and sound synthesized in code.

## Screenshots

1. **Cover** — escaped with 7 seconds to spare: door ajar, all three locks
   open, inventory full.
2. **Keypad** — LOCK 1 mid-entry, painting moved, red spines glowing.
3. **Dial** — LOCK 2 symbol dial, drawer looted, safe waiting.
4. **Final lock** — power on, gear turning, brass key ready.

## Layout

- `game/js/config.js` — codes, items, objectives, hints
- `game/js/state.js` — locks, inventory, timer, grading
- `game/js/puzzles.js` — the five chained puzzles
- `game/js/room.js` — the vault room, drawn in one dense frame
- `game/js/ui.js` — HUD, inventory bar, keypad/dial overlays
- `game/js/input.js` — mouse + keyboard
- `game/js/audio.js` — synthesized clicks, clunks, chimes
- `game/js/shots.js` — screenshot staging of real game states
- `main.ts` — hands game/ + screenshots/ in, writes dossier.json

MIT licensed. Original idea, art, sounds and names.

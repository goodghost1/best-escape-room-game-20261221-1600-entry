// 3 LOCKS, 60 SECONDS — escape the clockmaker's vault.
// One room, three locks, five chained puzzles, sixty seconds.
export const W = 1280, H = 720;
export const TIME_LIMIT = 60;
export const KEYPAD_CODE = '4182';
export const DIAL_SEQUENCE = ['▲', '☾', '★'];
export const DIAL_SYMBOLS = ['▲', '●', '☾', '◆', '★', '■'];
export const ITEMS = [
  { id: 'note', label: 'Note', icon: '▤' },
  { id: 'key', label: 'Brass Key', icon: '🔑' },
  { id: 'driver', label: 'Screwdriver', icon: '🔧' },
  { id: 'gear', label: 'Gear', icon: '⚙' },
  { id: 'fuse', label: 'Fuse', icon: '▮' },
  { id: 'gem', label: 'Moon Gem', icon: '◆' },
];
export const OBJECTIVES = [
  'Find the clue in plain sight',
  'Open LOCK 1 · KEYPAD',
  'Open LOCK 2 · DIAL',
  'Restore the vault power',
  'Open LOCK 3 · PADLOCK & escape',
];
export const HINTS = [
  'Four red book spines on the shelf carry numbers. The painting hides the order.',
  'Type the 4-digit code on the keypad beside the vault door.',
  'The rug shows three symbols. Turn the dial to each one and press SET.',
  'Screwdriver opens the wall panel. The fuse goes inside.',
  'Fit the gear, then turn the brass key in the padlock.',
];
export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const REDUCED_MOTION = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

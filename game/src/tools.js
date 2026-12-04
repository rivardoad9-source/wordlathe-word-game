// The eight workbench tools, one file each under tools/. A tool takes a word (and, for most tools,
// one position on it) and returns a new string, or null when that position makes no sense for it.
// Whether the result is a real word is not this file's business: dictionary.js decides that.
import { FLIP } from './tools/flip.js';
import { SPIN } from './tools/spin.js';
import { SHUNT } from './tools/shunt.js';
import { CUT } from './tools/cut.js';
import { ADD } from './tools/add.js';
import { STAMP } from './tools/stamp.js';
import { SWAP } from './tools/swap.js';
import { TURN } from './tools/turn.js';

/**
 * Every tool by kind. `picks` says what the player points at after choosing it: 'none' (applies at
 * once), 'letter' (a tile), 'gap' (a slot between tiles), 'pair' (two neighbouring tiles) or
 * 'vowel' (a vowel tile). `lettered` tools carry a letter of their own, as ADD S or STAMP H.
 */
export const TOOLS = Object.fromEntries([FLIP, SPIN, SHUNT, CUT, ADD, STAMP, SWAP, TURN].map((t) => [t.kind, t]));

/** The label printed on a card: lettered tools carry their letter, as "ADD S". */
export function cardLabel(card) {
  const t = TOOLS[card.kind];
  return t.lettered ? `${t.name} ${card.letter.toUpperCase()}` : t.name;
}

/** Apply `card` to `word` at position `at` (ignored by tools that pick nothing). New string or null. */
export function applyTool(word, card, at = 0) {
  const t = TOOLS[card.kind];
  return t ? t.apply(word, card, at) : null;
}

/** The positions a tool can be used at on a word of length n. */
export function toolPositions(word, card) {
  const n = word.length;
  const span = { none: 1, letter: n, gap: n + 1, pair: n - 1, vowel: n }[TOOLS[card.kind].picks];
  return Array.from({ length: Math.max(0, span) }, (_, i) => i);
}

/** Every distinct, changed result of `card` on `word`, each with the first position that makes it. */
export function toolResults(word, card) {
  const seen = new Set();
  const out = [];
  for (const at of toolPositions(word, card)) {
    const next = applyTool(word, card, at);
    if (next === null || next === word || seen.has(next)) continue;
    seen.add(next);
    out.push({ word: next, at });
  }
  return out;
}

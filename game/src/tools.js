// The six workbench tools. A tool takes a word (and, for most tools, one position on it) and
// returns a new string, or null when that position makes no sense for it. Whether the result is a
// real word is not this file's business: dictionary.js decides that.

const VOWELS = 'aeiou';

/**
 * Each tool: its card name, the one-line rule shown on the card and the how-to page, and what the
 * player picks on the word after choosing it: 'none' (applies at once), 'letter' (a tile),
 * 'gap' (a slot between tiles), 'pair' (two neighbouring tiles) or 'vowel' (a vowel tile).
 */
export const TOOLS = {
  flip: { name: 'FLIP', rule: 'Read the whole word backwards.', picks: 'none', icon: 'flip' },
  spin: { name: 'SPIN', rule: 'Move the first letter to the end.', picks: 'none', icon: 'spin' },
  cut: { name: 'CUT', rule: 'Snip out one letter.', picks: 'letter', icon: 'cut' },
  add: { name: 'ADD', rule: 'Weld its letter into any gap.', picks: 'gap', icon: 'add' },
  swap: { name: 'SWAP', rule: 'Swap two letters side by side.', picks: 'pair', icon: 'swap' },
  vowel: { name: 'TURN', rule: 'Turn a vowel to the next: a→e→i→o→u→a.', picks: 'vowel', icon: 'vowel' },
};

/** The label printed on a card: ADD carries its letter, as "ADD S". */
export function cardLabel(card) {
  return card.kind === 'add' ? `ADD ${card.letter.toUpperCase()}` : TOOLS[card.kind].name;
}

/** Apply `card` to `word` at position `at` (ignored by FLIP and SPIN). Returns the new string or null. */
export function applyTool(word, card, at = 0) {
  const n = word.length;
  switch (card.kind) {
    case 'flip':
      return [...word].reverse().join('');
    case 'spin':
      return n < 2 ? null : word.slice(1) + word[0];
    case 'cut':
      if (n < 2 || at < 0 || at >= n) return null;
      return word.slice(0, at) + word.slice(at + 1);
    case 'add':
      if (at < 0 || at > n) return null;
      return word.slice(0, at) + card.letter + word.slice(at);
    case 'swap':
      if (at < 0 || at >= n - 1) return null;
      return word.slice(0, at) + word[at + 1] + word[at] + word.slice(at + 2);
    case 'vowel': {
      const v = VOWELS.indexOf(word[at]);
      if (v < 0) return null;
      return word.slice(0, at) + VOWELS[(v + 1) % 5] + word.slice(at + 1);
    }
    default:
      return null;
  }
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

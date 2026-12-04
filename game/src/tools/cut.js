// CUT: snip out the letter the player points at (PLANE > LANE). Picks a letter.
export const CUT = {
  kind: 'cut', name: 'CUT', rule: 'Snip out one letter.', picks: 'letter', icon: 'cut',
  apply: (word, card, at) => (word.length < 2 || at < 0 || at >= word.length ? null : word.slice(0, at) + word.slice(at + 1)),
};

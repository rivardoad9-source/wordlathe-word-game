// STAMP x: print the card's letter over one letter (CAT > HAT with STAMP H). Picks a letter.
export const STAMP = {
  kind: 'stamp', name: 'STAMP', rule: 'Print its letter over one letter.', picks: 'letter', icon: 'stamp', lettered: true,
  apply: (word, card, at) => (at < 0 || at >= word.length ? null : word.slice(0, at) + card.letter + word.slice(at + 1)),
};

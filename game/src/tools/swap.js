// SWAP: two neighbouring letters trade places (FORM > FROM). Picks a pair.
export const SWAP = {
  kind: 'swap', name: 'SWAP', rule: 'Swap two letters side by side.', picks: 'pair', icon: 'swap',
  apply: (word, card, at) => (at < 0 || at >= word.length - 1 ? null : word.slice(0, at) + word[at + 1] + word[at] + word.slice(at + 2)),
};

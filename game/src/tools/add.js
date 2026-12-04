// ADD x: weld the card's own letter into a gap (POT > SPOT with ADD S). Picks a gap.
export const ADD = {
  kind: 'add', name: 'ADD', rule: 'Weld its letter into any gap.', picks: 'gap', icon: 'add', lettered: true,
  apply: (word, card, at) => (at < 0 || at > word.length ? null : word.slice(0, at) + card.letter + word.slice(at)),
};

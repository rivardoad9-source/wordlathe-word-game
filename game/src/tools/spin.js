// SPIN: the first letter rolls round to the end (ATE > TEA). Picks nothing.
export const SPIN = {
  kind: 'spin', name: 'SPIN', rule: 'Move the first letter to the end.', picks: 'none', icon: 'spin',
  apply: (word) => (word.length < 2 ? null : word.slice(1) + word[0]),
};

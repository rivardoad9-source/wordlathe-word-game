// SHUNT: SPIN run the other way, the last letter pushed to the front (TEA > ATE). Picks nothing.
export const SHUNT = {
  kind: 'shunt', name: 'SHUNT', rule: 'Push the last letter to the front.', picks: 'none', icon: 'shunt',
  apply: (word) => (word.length < 2 ? null : word.at(-1) + word.slice(0, -1)),
};

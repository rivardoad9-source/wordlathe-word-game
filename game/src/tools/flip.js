// FLIP: the whole word read backwards (STOP > POTS). Picks nothing: it fires at once.
export const FLIP = {
  kind: 'flip', name: 'FLIP', rule: 'Read the whole word backwards.', picks: 'none', icon: 'flip',
  apply: (word) => [...word].reverse().join(''),
};

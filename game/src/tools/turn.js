// TURN: a vowel turns to the next one, a>e>i>o>u>a (BAT > BET). Picks a vowel.
const VOWELS = 'aeiou';

export const TURN = {
  kind: 'vowel', name: 'TURN', rule: 'Turn a vowel to the next: a→e→i→o→u→a.', picks: 'vowel', icon: 'vowel',
  apply(word, card, at) {
    const v = VOWELS.indexOf(word[at]);
    return v < 0 ? null : word.slice(0, at) + VOWELS[(v + 1) % 5] + word.slice(at + 1);
  },
};

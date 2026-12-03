// Which strings are words. Two lists ship in vendor/words.min.js (SCOWL): VALID, every word the
// bench accepts mid-puzzle, and COMMON, the everyday words levels are built from.
import { COMMON_WORDS, VALID_WORDS } from '../vendor/words.min.js';

const valid = new Set(VALID_WORDS.split(' '));
const common = new Set(COMMON_WORDS.split(' '));

/** True when the bench accepts `word` as a real English word. */
export function isWord(word) {
  return valid.has(word);
}

/** True for everyday words, the ones levels start and end on. */
export function isCommon(word) {
  return common.has(word);
}

/** Every common word, for the level generator. */
export function commonWords() {
  return [...common];
}

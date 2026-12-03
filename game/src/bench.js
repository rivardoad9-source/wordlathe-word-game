// One work order on the bench: the word as it stands, the cards spent, the trail of words so far,
// undo, hints and the stars a finish earns. No drawing here: view.js shows this state.
import { applyTool, cardLabel } from './tools.js';
import { isWord } from './dictionary.js';
import { solve } from './solver.js';

/** Stars for finishing in `used` cards against `par`: 3 at par with no hint, 2 one over or hinted, else 1. */
export function starsFor(used, par, hints) {
  if (used <= par && hints === 0) return 3;
  if (used <= par + 1) return 2;
  return 1;
}

export class Bench {
  constructor(level) {
    this.level = level;
    this.steps = []; // { card, at, word }
    this.attempts = []; // every try, refused ones too: { label, word, ok, reason }
    this.hintsUsed = 0;
  }

  /** Log a try for the bench log and hand the result back. */
  note(card, result) {
    this.attempts.push({ label: cardLabel(this.level.hand[card]), word: result.word, ok: result.ok, reason: result.reason ?? '' });
    return result;
  }

  get word() {
    return this.steps.length ? this.steps.at(-1).word : this.level.start;
  }

  get spent() {
    return this.steps.reduce((m, s) => m | (1 << s.card), 0);
  }

  get cardsUsed() {
    return this.steps.length;
  }

  get solved() {
    return this.word === this.level.target;
  }

  isSpent(card) {
    return (this.spent & (1 << card)) !== 0;
  }

  /** The words so far, start first. */
  trail() {
    return [this.level.start, ...this.steps.map((s) => s.word)];
  }

  /** What `card` would make at `at`, without using it: { word, real }. */
  preview(card, at = 0) {
    const word = applyTool(this.word, this.level.hand[card], at);
    return { word, real: word !== null && isWord(word) };
  }

  /** Use a card. On success returns { ok, word }; on refusal { ok: false, word, reason } and nothing changes. */
  use(card, at = 0) {
    const result = this.tryUse(card, at);
    return this.solved && !result.ok ? result : this.note(card, result);
  }

  tryUse(card, at) {
    if (this.solved) return { ok: false, word: this.word, reason: 'This order is already finished.' };
    if (this.isSpent(card)) return { ok: false, word: this.word, reason: `${cardLabel(this.level.hand[card])} is already spent.` };
    const word = applyTool(this.word, this.level.hand[card], at);
    if (word === null) return { ok: false, word: this.word, reason: `${cardLabel(this.level.hand[card])} can't be used there.` };
    if (word === this.word) return { ok: false, word, reason: 'That changes nothing.' };
    if (!isWord(word)) return { ok: false, word, reason: `${word.toUpperCase()} is not a word.` };
    this.steps.push({ card, at, word });
    return { ok: true, word };
  }

  undo() {
    return this.steps.pop() ?? null;
  }

  restart() {
    this.steps = [];
    this.attempts = [];
  }

  /** The next step of a shortest route from here, or null when the target is out of reach. */
  hint() {
    const route = solve(this.word, this.level.target, this.level.hand, isWord, this.spent);
    if (!route || route.length === 0) return null;
    this.hintsUsed += 1;
    return route[0];
  }

  /** Can the target still be reached with the cards left? */
  reachable() {
    return solve(this.word, this.level.target, this.level.hand, isWord, this.spent) !== null;
  }

  stars() {
    return starsFor(this.cardsUsed, this.level.par, this.hintsUsed);
  }
}

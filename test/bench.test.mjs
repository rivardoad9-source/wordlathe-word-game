import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Bench, starsFor } from '../game/src/bench.js';

const level = {
  start: 'stop', target: 'spots', par: 2,
  hand: [{ kind: 'flip' }, { kind: 'cut' }, { kind: 'add', letter: 's' }],
  solution: [{ card: 0, at: 0, word: 'pots' }, { card: 2, at: 0, word: 'spots' }],
};

test('a card that makes a real word is spent and the word moves on', () => {
  const b = new Bench(level);
  const r = b.use(0);
  assert.deepEqual(r, { ok: true, word: 'pots' });
  assert.equal(b.word, 'pots');
  assert.ok(b.isSpent(0));
});

test('a card that makes no word is refused with the reason, and stays in hand', () => {
  const b = new Bench(level);
  const r = b.use(2, 2);
  assert.equal(r.ok, false);
  assert.equal(r.word, 'stsop');
  assert.match(r.reason, /not a word/);
  assert.equal(b.word, 'stop');
  assert.ok(!b.isSpent(2));
});

test('a spent card cannot be used again', () => {
  const b = new Bench(level);
  b.use(0);
  assert.equal(b.use(0).ok, false);
});

test('undo puts the last word and its card back', () => {
  const b = new Bench(level);
  b.use(0);
  b.undo();
  assert.equal(b.word, 'stop');
  assert.ok(!b.isSpent(0));
  assert.deepEqual(b.trail(), ['stop']);
});

test('reaching the target solves the order and counts the cards used', () => {
  const b = new Bench(level);
  b.use(0);
  b.use(2, 0);
  assert.ok(b.solved);
  assert.equal(b.cardsUsed, 2);
  assert.deepEqual(b.trail(), ['stop', 'pots', 'spots']);
});

test('hint names the next card of a shortest route from where the player stands', () => {
  const b = new Bench(level);
  assert.deepEqual(b.hint(), { card: 0, at: 0, word: 'pots' });
  assert.equal(b.hintsUsed, 1);
});

test('every try is logged, refused ones included, newest last; restart clears the log', () => {
  const b = new Bench(level);
  b.use(2, 2);
  b.use(0);
  assert.deepEqual(b.attempts.map((a) => [a.label, a.word, a.ok]), [['ADD S', 'stsop', false], ['FLIP', 'pots', true]]);
  b.restart();
  assert.equal(b.attempts.length, 0);
});

test('stars: 3 at par without hints, 2 one over or with a hint, else 1', () => {
  assert.equal(starsFor(2, 2, 0), 3);
  assert.equal(starsFor(3, 2, 0), 2);
  assert.equal(starsFor(2, 2, 1), 2);
  assert.equal(starsFor(4, 2, 0), 1);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../game/src/solver.js';
import { isWord, isCommon } from '../game/src/dictionary.js';

const tiny = new Set(['stop', 'pots', 'spot', 'post', 'posts', 'spots', 'pot', 'top', 'tops']);
const inTiny = (w) => tiny.has(w);

test('solve finds the fewest cards from start to target', () => {
  const hand = [{ kind: 'flip' }, { kind: 'add', letter: 's' }, { kind: 'cut' }];
  const path = solve('stop', 'spots', hand, inTiny);
  assert.equal(path.length, 2);
  assert.equal(path.at(-1).word, 'spots');
});

test('every step of a solution is a word and uses each card at most once', () => {
  const hand = [{ kind: 'flip' }, { kind: 'cut' }, { kind: 'swap' }];
  const path = solve('stop', 'top', hand, inTiny);
  const used = path.map((s) => s.card);
  assert.equal(new Set(used).size, used.length);
  for (const s of path) assert.ok(inTiny(s.word), s.word);
});

test('solve returns null when the hand cannot reach the target', () => {
  assert.equal(solve('stop', 'posts', [{ kind: 'flip' }], inTiny), null);
});

test('solve can start from a later state with some cards already spent', () => {
  const hand = [{ kind: 'flip' }, { kind: 'add', letter: 's' }];
  const path = solve('pots', 'spots', hand, inTiny, 0b01);
  assert.deepEqual(path.map((s) => s.card), [1]);
  assert.equal(solve('pots', 'spots', hand, inTiny, 0b10), null);
});

test('the shipped dictionary knows everyday words and refuses junk', () => {
  for (const w of ['stop', 'river', 'garden', 'tea']) assert.ok(isWord(w), w);
  assert.ok(!isWord('psot'));
  assert.ok(isCommon('house'));
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../game/src/levels.js';
import { solve } from '../game/src/solver.js';
import { isWord, isCommon } from '../game/src/dictionary.js';
import { applyTool } from '../game/src/tools.js';

test('there are 24 levels whose par grows from 2 to 5 cards', () => {
  assert.equal(LEVELS.length, 24);
  assert.equal(LEVELS[0].par, 2);
  assert.equal(LEVELS.at(-1).par, 5);
  for (let i = 1; i < LEVELS.length; i += 1) assert.ok(LEVELS[i].par >= LEVELS[i - 1].par, `level ${i + 1}`);
});

test('every level is solvable and its par is the true fewest cards', () => {
  for (const [i, lv] of LEVELS.entries()) {
    const best = solve(lv.start, lv.target, lv.hand, isWord);
    assert.ok(best, `level ${i + 1} unsolvable`);
    assert.equal(best.length, lv.par, `level ${i + 1} par`);
  }
});

test('the stored solution replays with the tools and lands on everyday words', () => {
  for (const [i, lv] of LEVELS.entries()) {
    let word = lv.start;
    for (const step of lv.solution) {
      word = applyTool(word, lv.hand[step.card], step.at);
      assert.equal(word, step.word, `level ${i + 1}`);
      assert.ok(isCommon(word), `level ${i + 1}: ${word}`);
    }
    assert.equal(word, lv.target);
  }
});

test('hands hold spare cards, so not every card is needed', () => {
  for (const [i, lv] of LEVELS.entries()) assert.ok(lv.hand.length > lv.par, `level ${i + 1}`);
});

test('start and target words are different everyday words, and no level repeats', () => {
  const seen = new Set();
  for (const lv of LEVELS) {
    assert.notEqual(lv.start, lv.target);
    assert.ok(isCommon(lv.start) && isCommon(lv.target));
    const k = `${lv.start}>${lv.target}`;
    assert.ok(!seen.has(k));
    seen.add(k);
  }
});

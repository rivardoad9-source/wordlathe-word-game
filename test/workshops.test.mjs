import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORKSHOPS, LEVELS } from '../game/src/workshops.js';
import { solve } from '../game/src/solver.js';
import { isWord, isCommon } from '../game/src/dictionary.js';
import { applyTool } from '../game/src/tools.js';

test('8 workshops of 15 work orders, 120 in all, LEVELS in workshop order', () => {
  assert.equal(WORKSHOPS.length, 8);
  for (const w of WORKSHOPS) assert.equal(w.orders.length, 15, w.name);
  assert.equal(LEVELS.length, 120);
  assert.equal(LEVELS[15], WORKSHOPS[1].orders[0]);
  assert.equal(LEVELS[15].workshop, 1);
});

test('each workshop has a name, a blurb, its tools, and its first order puts its new tool to work', () => {
  for (const w of WORKSHOPS) {
    assert.ok(w.name && w.blurb && w.tools.length >= 3, w.name);
    for (const lv of w.orders) for (const c of lv.hand) assert.ok(w.tools.includes(c.kind), `${w.name}: ${c.kind}`);
    if (w.newTool) assert.ok(w.orders[0].solution.some((s) => w.orders[0].hand[s.card].kind === w.newTool), w.name);
  }
});

test('par never drops inside a workshop, and the last workshop is the hardest', () => {
  for (const w of WORKSHOPS) for (let i = 1; i < 15; i += 1) assert.ok(w.orders[i].par >= w.orders[i - 1].par, `${w.name} ${i}`);
  assert.ok(WORKSHOPS[7].orders.at(-1).par >= 6);
});

test('every order is solvable and its par is the true fewest cards', () => {
  for (const [i, lv] of LEVELS.entries()) {
    const best = solve(lv.start, lv.target, lv.hand, isWord);
    assert.ok(best, `order ${i + 1} unsolvable`);
    assert.equal(best.length, lv.par, `order ${i + 1} par`);
  }
});

test('the stored solution replays with the tools and lands on everyday words', () => {
  for (const [i, lv] of LEVELS.entries()) {
    let word = lv.start;
    for (const step of lv.solution) {
      word = applyTool(word, lv.hand[step.card], step.at);
      assert.equal(word, step.word, `order ${i + 1}`);
      assert.ok(isCommon(word), `order ${i + 1}: ${word}`);
    }
    assert.equal(word, lv.target);
  }
});

test('hands hold spare cards, and no start or target word is used twice', () => {
  const seen = new Set();
  for (const [i, lv] of LEVELS.entries()) {
    assert.ok(lv.hand.length > lv.par, `order ${i + 1}`);
    for (const w of [lv.start, lv.target]) {
      assert.ok(!seen.has(w), `order ${i + 1}: ${w} reused`);
      seen.add(w);
    }
  }
});

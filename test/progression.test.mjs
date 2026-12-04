import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RANKS, rankFor, nextRank } from '../game/src/ranks.js';
import { isUnlocked, workshopOpen, WORKSHOP_STARS, totalStars } from '../game/src/progress.js';

const withStars = (n) => ({ stars: Array.from({ length: 120 }, (_, i) => (i < n ? 3 : 0)) });

test('ten ranks, climbing with stars, from the first star to all 360', () => {
  assert.equal(RANKS.length, 10);
  assert.equal(rankFor(0).name, RANKS[0].name);
  assert.equal(rankFor(360).name, RANKS[9].name);
  for (let i = 1; i < 10; i += 1) assert.ok(RANKS[i].stars > RANKS[i - 1].stars);
  assert.equal(RANKS[9].stars, 360);
});

test('nextRank says how many stars to the next rank, null at the top', () => {
  const n = nextRank(RANKS[2].stars);
  assert.equal(n.rank.name, RANKS[3].name);
  assert.equal(n.need, RANKS[3].stars - RANKS[2].stars);
  assert.equal(nextRank(360), null);
});

test('a workshop opens once enough stars are earned; the first is always open', () => {
  assert.equal(WORKSHOP_STARS.length, 8);
  assert.ok(workshopOpen(withStars(0), 0));
  assert.ok(!workshopOpen(withStars(0), 1));
  assert.ok(workshopOpen({ stars: Array(Math.ceil(WORKSHOP_STARS[1] / 3)).fill(3) }, 1));
});

test('inside an open workshop an order opens when the one before it is done', () => {
  const p = withStars(3);
  assert.ok(isUnlocked(p, 3));
  assert.ok(!isUnlocked(p, 4));
  assert.ok(!isUnlocked(p, 15), 'workshop 2 still shut at 9 stars');
  const q = withStars(15);
  assert.equal(totalStars(q), 45);
  assert.ok(isUnlocked(q, 15), 'first order of an open workshop');
});

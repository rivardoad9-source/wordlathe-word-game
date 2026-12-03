// Breadth-first search over (word, cards spent). It proves every level can be finished, gives the
// par (fewest cards) the stars are measured against, and powers the in-game hint.
import { toolResults } from './tools.js';

/**
 * The shortest list of steps from `start` to `target` using each card of `hand` at most once,
 * every step landing on a word `isWord` accepts; `spent` is a bit mask of cards already used.
 * Each step is { card, at, word }. Returns [] when start is the target, null when unreachable.
 */
export function solve(start, target, hand, isWord, spent = 0) {
  if (start === target) return [];
  const key = (w, m) => `${w}|${m}`;
  const back = new Map([[key(start, spent), null]]);
  let frontier = [[start, spent]];
  while (frontier.length > 0) {
    const next = [];
    for (const [word, mask] of frontier) {
      for (let card = 0; card < hand.length; card += 1) {
        if (mask & (1 << card)) continue;
        for (const { word: result, at } of toolResults(word, hand[card])) {
          if (!isWord(result)) continue;
          const m = mask | (1 << card);
          const k = key(result, m);
          if (back.has(k)) continue;
          back.set(k, { from: key(word, mask), step: { card, at, word: result } });
          if (result === target) return unwind(back, k);
          next.push([result, m]);
        }
      }
    }
    frontier = next;
  }
  return null;
}

function unwind(back, k) {
  const steps = [];
  for (let link = back.get(k); link; link = back.get(link.from)) steps.push(link.step);
  return steps.reverse();
}

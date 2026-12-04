// Screenshot scenes behind ?shot=bench|help|win|map. Each plays the real rules from a fresh state
// (the stored shortest solutions, a refused move, a selected card) so a frame shows the game as a
// player meets it, the same every time. Progress shown is staged in memory, never saved.
import { LEVELS } from './workshops.js';
import { toolResults } from './tools.js';
import { isWord } from './dictionary.js';

/** A route of exactly `len` cards from start to target (depth-first), or null: for a finish over par. */
function routeOfLength(level, len, word = level.start, spent = 0) {
  if (len === 0) return word === level.target ? [] : null;
  for (let card = 0; card < level.hand.length; card += 1) {
    if (spent & (1 << card)) continue;
    for (const r of toolResults(word, level.hand[card])) {
      if (!isWord(r.word)) continue;
      const rest = routeOfLength(level, len - 1, r.word, spent | (1 << card));
      if (rest) return [{ card, at: r.at }, ...rest];
    }
  }
  return null;
}

/** A spare card and a spot where it makes a non-word, as a player's refused try. */
function refusedTry(level, word, spent) {
  for (let card = 0; card < level.hand.length; card += 1) {
    if (spent.includes(card)) continue;
    const r = toolResults(word, level.hand[card]).find((x) => !isWord(x.word));
    if (r) return { card, at: r.at };
  }
  return null;
}

/** Finish orders 0..n-1 (some at 2 stars), as a player who has worked a while. */
function finishFirst(state, n) {
  state.progress = { stars: LEVELS.map((_, i) => (i < n ? (i % 4 === 3 ? 2 : 3) : 0)), seenHelp: true };
}

export function stageShot(name, state, api) {
  if (name === 'help') {
    finishFirst(state, 0);
    state.screen = 'help';
    return;
  }
  if (name === 'map') {
    finishFirst(state, 67);
    api.openOrder(67);
    state.screen = 'map';
    return;
  }
  if (name === 'win') {
    // The finish that crosses 195 stars: promoted to Toolsetter, and workshop 7 opens.
    finishFirst(state, 66);
    const stars = state.progress.stars;
    for (let k = 0; k < 66; k += 1) stars[k] = 3;
    for (let k = 1; stars.reduce((a, b) => a + b, 0) > 193; k += 5) stars[k] = 2;
    const i = 66;
    api.openOrder(i);
    for (const st of LEVELS[i].solution) api.useCard(st.card, st.at);
    return;
  }
  // bench: Stamp Press order 10, two cards in, a refused move just made, the next card aimed.
  finishFirst(state, 54);
  const i = 54;
  api.openOrder(i);
  const lv = LEVELS[i];
  const sol = lv.solution;
  api.useCard(sol[0].card, sol[0].at);
  const bad = refusedTry(lv, state.bench.word, sol.map((s) => s.card));
  if (bad) api.useCard(bad.card, bad.at);
  api.useCard(sol[1].card, sol[1].at);
  const next = sol[2];
  state.sel = { card: next.card, cursor: next.at };
  state.feedback = { kind: 'ok', text: `${state.bench.word.toUpperCase()} is a word. ✓ ${lv.par - 2} cards to par.` };
}

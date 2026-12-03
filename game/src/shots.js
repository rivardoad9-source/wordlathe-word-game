// Screenshot scenes behind ?shot=bench|help|win|map. Each plays the real rules from a fresh state
// (the stored shortest solutions, a refused move, a selected card) so a frame shows the game as a
// player meets it, the same every time. Progress shown is staged in memory, never saved.
import { LEVELS } from './levels.js';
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

/** Finish orders 0..n-1 with their par solutions (3 stars), as a player who has worked a while. */
function finishFirst(state, n) {
  state.progress = { stars: LEVELS.map((_, i) => (i < n ? (i % 5 === 3 ? 2 : 3) : 0)), seenHelp: true };
}

export function stageShot(name, state, api) {
  if (name === 'help') {
    finishFirst(state, 0);
    state.screen = 'help';
    return;
  }
  if (name === 'map') {
    finishFirst(state, 13);
    state.index = 13;
    state.screen = 'map';
    return;
  }
  if (name === 'win') {
    finishFirst(state, 6);
    api.openOrder(6);
    // A real finish one card over par (SIT > SPIT > SPOT > POTS > POT), so the solver's shorter route shows beside it.
    const lv = LEVELS[6];
    for (const st of routeOfLength(lv, lv.par + 1) ?? lv.solution) api.useCard(st.card, st.at);
    state.screen = 'win';
    return;
  }
  // bench: order 18 two cards in, a refused move just made, the next card aimed at a real word.
  finishFirst(state, 18);
  const i = 18;
  api.openOrder(i);
  const sol = LEVELS[i].solution;
  api.useCard(sol[0].card, sol[0].at);
  // A refused try, as players make: SWAP on SPLIT gives PSLIT, not a word, and the card stays.
  api.useCard(LEVELS[i].hand.findIndex((c) => c.kind === 'swap'), 0);
  for (const st of sol.slice(1, 3)) api.useCard(st.card, st.at);
  const next = sol[3];
  state.sel = { card: next.card, cursor: next.at };
  state.feedback = { kind: 'ok', text: `FLIP made ${state.bench.word.toUpperCase()}. ✓ Two cards to par: weld a letter in.` };
}

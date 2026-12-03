// Screenshot scenes behind ?shot=bench|help|win|map. Each plays the real rules from a fresh state
// (the stored shortest solutions, a refused move, a selected card) so a frame shows the game as a
// player meets it, the same every time. Progress shown is staged in memory, never saved.
import { LEVELS } from './levels.js';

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
    finishFirst(state, 11);
    api.openOrder(11);
    for (const st of LEVELS[11].solution) api.useCard(st.card, st.at);
    state.screen = 'win';
    return;
  }
  // bench: order 18 two cards in, a refused move just made, the next card aimed at a real word.
  finishFirst(state, 18);
  const i = 18;
  api.openOrder(i);
  const sol = LEVELS[i].solution;
  for (const st of sol.slice(0, 3)) api.useCard(st.card, st.at);
  const next = sol[3];
  state.sel = { card: next.card, cursor: next.at };
  state.feedback = { kind: 'ok', text: `FLIP made ${state.bench.word.toUpperCase()}. ✓ Two cards to par: weld a letter in.` };
}

// Wordlathe's controller: which screen is up, the bench for the open order, the selected card and
// cursor, and every key and click. view.js draws; bench.js holds the rules of one order.
import { LEVELS } from './workshops.js';
import { Bench } from './bench.js';
import { TOOLS, cardLabel, toolPositions } from './tools.js';
import { loadProgress, saveProgress, recordStars, isUnlocked, totalStars, WORKSHOP_STARS } from './progress.js';
import { rankFor } from './ranks.js';
import { renderBench, renderHelp, renderMap, renderTitle, renderWin } from './view.js';
import { stageShot } from './shots.js';

const app = document.getElementById('app');
const status = document.getElementById('status');

const state = {
  screen: 'title', // title | help | map | bench | win
  back: 'title',
  index: 0,
  bench: null,
  sel: null, // { card, cursor }
  feedback: null,
  newBest: false,
  rankUp: null, // the rank name a finish just earned
  opened: null, // the workshop a finish just opened
  mapWorkshop: 0,
  progress: loadProgress(),
};

function say(text) {
  status.textContent = text;
}

function openOrder(i) {
  state.index = i;
  state.bench = new Bench(LEVELS[i]);
  state.sel = null;
  state.mapWorkshop = LEVELS[i].workshop;
  state.feedback = { kind: 'ok', text: `Order ${LEVELS[i].slot + 1}: turn ${LEVELS[i].start.toUpperCase()} into ${LEVELS[i].target.toUpperCase()} in ${LEVELS[i].par} cards.` };
  state.screen = 'bench';
}

function firstOpenOrder() {
  const i = LEVELS.findIndex((_, k) => isUnlocked(state.progress, k) && !(state.progress.stars[k] > 0));
  return i < 0 ? 0 : i;
}

function draw(effect) {
  const s = { ...state, level: LEVELS[state.index], progress: state.progress };
  if (state.screen === 'title') app.innerHTML = renderTitle(state.progress);
  else if (state.screen === 'help') app.innerHTML = renderHelp();
  else if (state.screen === 'map') app.innerHTML = renderMap(state.progress, state.mapWorkshop, state.index);
  else if (state.screen === 'win') app.innerHTML = renderWin(s);
  else app.innerHTML = renderBench(s);
  if (effect) document.getElementById(effect.id)?.classList.add(effect.cls);
}

/** Pick card i: tools with no position fire at once; others wait for a letter or gap. */
function selectCard(i) {
  const b = state.bench;
  const card = LEVELS[state.index].hand[i];
  if (!card || b.isSpent(i) || b.solved) return;
  if (TOOLS[card.kind].picks === 'none') return useCard(i, 0);
  if (state.sel?.card === i) {
    state.sel = null;
    return draw();
  }
  const positions = toolPositions(b.word, card);
  const first = positions.find((at) => b.preview(i, at).real) ?? positions[0];
  state.sel = { card: i, cursor: first };
  state.feedback = { kind: 'warn', text: `${cardLabel(card)}: ${aimText(card)}` };
  draw();
}

function aimText(card) {
  return { letter: 'click a letter to snip, or use ← → and Enter.', gap: 'click a gap to weld the letter in.', pair: 'click a letter to swap it with its right neighbour.', vowel: 'click a vowel to turn it.' }[TOOLS[card.kind].picks];
}

function useCard(i, at) {
  const b = state.bench;
  const card = LEVELS[state.index].hand[i];
  const r = b.use(i, at);
  if (!r.ok) {
    state.feedback = { kind: 'bad', text: r.reason };
    say(r.reason);
    draw({ id: 'tiles', cls: 'shake' });
    return;
  }
  state.sel = null;
  if (b.solved) {
    const before = totalStars(state.progress);
    state.newBest = recordStars(state.progress, state.index, b.stars());
    noteGains(before);
    saveProgress(state.progress);
    state.screen = 'win';
    say(`Solved in ${b.cardsUsed} cards. ${b.stars()} stars.`);
    return draw();
  }
  if (!b.reachable()) state.feedback = { kind: 'bad', text: `${r.word.toUpperCase()} is a word, but the cards left can't reach ${LEVELS[state.index].target.toUpperCase()}. Undo with Z.` };
  else state.feedback = { kind: 'ok', text: `${cardLabel(card)} made ${r.word.toUpperCase()}. ✓` };
  say(state.feedback.text);
  draw({ id: 'tiles', cls: 'pop' });
}

/** After a finish: did the stars earn a new rank, or open the next workshop? */
function noteGains(before) {
  const after = totalStars(state.progress);
  state.rankUp = rankFor(after).name !== rankFor(before).name ? rankFor(after).name : null;
  const w = WORKSHOP_STARS.findIndex((need) => before < need && after >= need);
  state.opened = w < 0 ? null : w;
}

function moveCursor(d) {
  if (!state.sel) return;
  const positions = toolPositions(state.bench.word, LEVELS[state.index].hand[state.sel.card]);
  const k = positions.indexOf(state.sel.cursor);
  state.sel.cursor = positions[(k + d + positions.length) % positions.length];
  draw();
}

function undo() {
  if (state.bench.undo()) state.feedback = { kind: 'warn', text: 'Undone: the card is back in your hand.' };
  state.sel = null;
  draw();
}

function hint() {
  const h = state.bench.hint();
  if (!h) {
    state.feedback = { kind: 'bad', text: 'No route from here. Undo (Z) or restart (R).' };
    return draw();
  }
  const card = LEVELS[state.index].hand[h.card];
  state.feedback = { kind: 'warn', text: `Hint: ${cardLabel(card)} can make ${h.word.toUpperCase()}. (A hint caps this order at 2 stars.)` };
  state.sel = TOOLS[card.kind].picks === 'none' ? null : { card: h.card, cursor: h.at };
  draw();
}

function go(screen) {
  if (screen === 'help' || screen === 'map') state.back = state.screen === 'win' ? 'bench' : state.screen;
  state.screen = screen;
  if (screen === 'help') {
    state.progress.seenHelp = true;
    saveProgress(state.progress);
  }
  draw();
}

function act(name, at) {
  switch (name) {
    case 'play':
      openOrder(firstOpenOrder());
      if (!state.progress.seenHelp) return go('help'), (state.back = 'bench');
      return draw();
    case 'map': return go('map');
    case 'help': return go('help');
    case 'back':
      state.screen = state.back === 'bench' && !state.bench ? 'title' : state.back;
      return draw();
    case 'workshop':
      state.mapWorkshop = at;
      return draw();
    case 'order':
      if (isUnlocked(state.progress, at)) openOrder(at);
      return draw();
    case 'card': return selectCard(at);
    case 'at':
      if (state.sel) useCard(state.sel.card, at);
      return;
    case 'undo': return undo();
    case 'hint': return hint();
    case 'restart':
    case 'retry':
      openOrder(state.index);
      return draw();
    case 'next':
      if (isUnlocked(state.progress, state.index + 1)) openOrder(Math.min(state.index + 1, LEVELS.length - 1));
      else go('map');
      return draw();
    default:
  }
}

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  act(el.dataset.act, Number(el.dataset.at));
});

app.addEventListener('mouseover', (e) => {
  const el = e.target.closest('[data-act="at"]');
  if (!el || !state.sel) return;
  const at = Number(el.dataset.at);
  if (state.sel.cursor !== at) {
    state.sel.cursor = at;
    draw();
  }
});

window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (state.screen === 'title') {
    if (k === 'Enter') act('play');
    return;
  }
  if (state.screen === 'map' && (k === 'ArrowUp' || k === 'ArrowDown')) {
    state.mapWorkshop = (state.mapWorkshop + (k === 'ArrowUp' ? 7 : 1)) % 8;
    e.preventDefault();
    return draw();
  }
  if (state.screen === 'help' || state.screen === 'map') {
    if (k === 'Escape' || (k === 'Enter' && state.screen === 'help')) act('back');
    return;
  }
  if (state.screen === 'win') {
    if (k === 'Enter') act('next');
    else if (k === 'r' || k === 'R') act('retry');
    else if (k === 'm' || k === 'M') act('map');
    return;
  }
  if (/^[1-9]$/.test(k)) selectCard(Number(k) - 1);
  else if (k === 'ArrowLeft') moveCursor(-1);
  else if (k === 'ArrowRight') moveCursor(1);
  else if (k === 'Enter' && state.sel) useCard(state.sel.card, state.sel.cursor);
  else if (k === 'Escape') { state.sel = null; draw(); }
  else if (k === 'z' || k === 'Z' || k === 'Backspace') undo();
  else if (k === 'h' || k === 'H') hint();
  else if (k === 'r' || k === 'R') act('restart');
  else if (k === 'm' || k === 'M') act('map');
  else if (k === 'F1' || k === '?') { e.preventDefault(); act('help'); }
  else return;
  e.preventDefault();
});

// ?shot=<scene> stages a screenshot scene by playing real moves; otherwise the title opens.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot, state, { openOrder, useCard, selectCard });
draw();

// Every screen as an HTML string: title, how-to-play, the order map, the bench and the finish card.
// main.js owns the state and calls these; elements carry data-act / data-at for its click handler.
import { TOOLS, cardLabel, toolResults } from './tools.js';
import { ICONS, starRow } from './icons.js';
import { isWord } from './dictionary.js';
import { isUnlocked, totalStars } from './progress.js';
import { LEVELS } from './levels.js';

const up = (w) => (w ?? '').toUpperCase();
const pad = (n) => String(n).padStart(2, '0');

function topBar(title, extra = '') {
  return `<header class="bar"><div class="logo"><span class="cog">W</span>WORDLATHE</div>${title}<span class="spacer"></span>${extra}</header>`;
}

/** The six tools with a worked example each: used on the title and how-to screens. */
function toolTable() {
  const rows = [
    ['flip', 'FLIP', 'stop → pots'],
    ['spin', 'SPIN', 'ate → tea'],
    ['cut', 'CUT', 'plane → lane'],
    ['add', 'ADD S', 'pot → spot'],
    ['swap', 'SWAP', 'form → from'],
    ['vowel', 'TURN', 'bat → bet'],
  ];
  return rows.map(([k, name, ex]) => `<div class="toolrow">${ICONS[k]}<b>${name}</b><span>${TOOLS[k].rule} <code>${up(ex)}</code></span></div>`).join('');
}

export function renderTitle(progress) {
  const done = progress.stars.filter((s) => s > 0).length;
  return `${topBar('')}<section class="sheet"><div class="box">
    <h1 class="title-hero">WORDLATHE</h1>
    <p class="lede">You never type a letter. You turn one word into another with a hand of tools, and every stop on the way must be a real word.</p>
    <div class="demo"><span class="w s">STOP</span><span class="t">FLIP</span><span class="w">POTS</span><span class="t">ADD S</span><span class="w">SPOTS</span></div>
    <div class="help-grid"><div><h2>THE BENCH</h2><ol>
      <li>Read the target word.</li><li>Pick a tool card (number keys).</li><li>Point it at a letter or a gap.</li><li>Reach the target. Fewer cards, more stars.</li></ol></div>
      <div><h2>SIX TOOLS</h2>${toolTable()}</div>
      <div><h2>YOUR BENCH</h2><p class="lede" style="font-size:18px">${done} of ${LEVELS.length} orders done · ${totalStars(progress)} ★</p>
      <div class="row"><button class="btn primary" data-act="play">${ICONS.add} Start work <kbd>Enter</kbd></button><button class="btn" data-act="map">${ICONS.map} Orders</button></div></div>
    </div></div></section>`;
}

export function renderHelp() {
  return `${topBar('<span class="order">How to play</span>', '<button class="btn" data-act="back">Back to the bench <kbd>Esc</kbd></button>')}
  <section class="sheet"><div class="box"><h1 class="title-hero" style="font-size:54px">Turn one word into another.</h1>
    <p class="lede">No typing: you hold tool cards, and each one reshapes the whole word. Every stop must be a real word.</p>
    <div class="demo"><span class="w s">PART</span><span class="t">FLIP</span><span class="w">TRAP</span><span class="t">ADD S</span><span class="w">STRAP</span><span class="t">FLIP</span><span class="w">PARTS</span></div>
    <div class="help-grid">
    <div><h2>THE RULES</h2><ol>
      <li>Each order gives a start word, a target and a hand of tool cards.</li>
      <li>Each card works once. You need not use them all.</li>
      <li>A tool that makes a non-word is refused and the card stays in your hand.</li>
      <li>If no route is left with the cards you hold, the bench tells you. Undo and try again.</li>
      <li>Par is the fewest cards that can do it. Hit par with no hint for 3 stars.</li></ol></div>
    <div><h2>THE SIX TOOLS</h2>${toolTable()}</div>
    <div><h2>CONTROLS</h2><div class="keys">
      <span class="key">1-7</span><span>pick a card (or click it)</span>
      <span class="key">← →</span><span>move along the word</span>
      <span class="key">Enter</span><span>use the card there (or click)</span>
      <span class="key">Z</span><span>undo the last card</span>
      <span class="key">H</span><span>hint: shows the next card (max 2 stars)</span>
      <span class="key">R</span><span>restart the order</span>
      <span class="key">Esc</span><span>put the card down</span>
      <span class="key">M</span><span>order map</span></div></div>
  </div></div></section>`;
}

export function renderMap(progress, current) {
  const cells = LEVELS.map((lv, i) => {
    const open = isUnlocked(progress, i);
    const stars = progress.stars[i] ?? 0;
    const cls = !open ? 'locked' : stars > 0 ? 'done' : i === current ? 'next' : '';
    const words = open ? `${up(lv.start)} → ${up(lv.target)}` : 'LOCKED';
    return `<button class="order-btn ${cls}" data-act="order" data-at="${i}" ${open ? '' : 'disabled'}><span class="n">ORDER ${pad(i + 1)} · PAR ${lv.par}</span><span class="ww">${words}</span>${starRow(stars)}</button>`;
  }).join('');
  return `${topBar('<span class="order">Work orders</span>', `<span class="chip">${totalStars(progress)} / ${LEVELS.length * 3} ★</span><button class="btn" data-act="back">Back <kbd>Esc</kbd></button>`)}
  <section class="sheet"><div class="box"><p class="lede" style="margin:0">24 orders, par 2 to 5 cards. Finish an order to open the next.</p><div class="map-grid">${cells}</div></div></section>`;
}

function trailHtml(level, bench) {
  const items = [`<li class="word start">${up(level.start)}</li>`];
  for (const step of bench.steps) {
    const card = level.hand[step.card];
    items.push(`<li class="step">${ICONS[card.kind]}${cardLabel(card)}</li><li class="word">${up(step.word)}</li>`);
  }
  if (!bench.solved) items.push(`<li class="gap">⋮ ${level.par - bench.cardsUsed > 0 ? `par says ${level.par - bench.cardsUsed} more` : 'over par'}</li><li class="word goal">${up(level.target)}</li>`);
  else items[items.length - 1] = items.at(-1).replace('class="word"', 'class="word goal done"');
  let route = '';
  if (!bench.solved) {
    const left = level.hand.length - bench.cardsUsed;
    route = bench.reachable()
      ? `<div class="route ok">✓ Route open: ${up(level.target)} is reachable with the ${left} cards left.</div>`
      : `<div class="route bad">✗ No route left to ${up(level.target)}. Undo with Z.</div>`;
  }
  return `<aside class="panel trail"><h3>THE TRAIL</h3><ol>${items.join('')}</ol>${route}</aside>`;
}

/** Which positions the selected card can be pointed at, and the class for them. */
function pickMode(word, card) {
  return TOOLS[card.kind].picks;
}

function tilesHtml(word, sel, card) {
  const mode = sel ? pickMode(word, card) : 'none';
  const letters = [...word];
  let html = '';
  const slot = (i) => `<span class="slot ${mode === 'gap' ? 'pickable' : ''} ${mode === 'gap' && sel.cursor === i ? 'cursor' : ''}" ${mode === 'gap' ? `data-act="at" data-at="${i}"` : ''}>${mode === 'gap' && sel.cursor === i ? up(card.letter) : ''}</span>`;
  letters.forEach((ch, i) => {
    html += slot(i);
    let pick = false;
    if (mode === 'letter') pick = true;
    if (mode === 'vowel') pick = 'aeiou'.includes(ch);
    if (mode === 'pair') pick = i < letters.length - 1;
    const cur = sel && (sel.cursor === i || (mode === 'pair' && sel.cursor === i - 1));
    html += `<span class="tile ${pick ? 'pickable' : ''} ${pick || mode === 'pair' ? (cur ? 'cursor' : '') : ''}" ${pick ? `data-act="at" data-at="${i}"` : mode === 'pair' && i > 0 ? `data-act="at" data-at="${i - 1}"` : ''}>${ch}</span>`;
  });
  html += slot(letters.length);
  return `<div class="tiles" id="tiles">${html}</div>`;
}

function cardHtml(level, bench, i, selected) {
  const card = level.hand[i];
  const t = TOOLS[card.kind];
  const spentAt = bench.steps.findIndex((s) => s.card === i);
  let out;
  if (spentAt >= 0) out = '';
  else if (t.picks === 'none') {
    const p = bench.preview(i);
    out = `<span class="${p.real ? 'ok' : 'bad'}">→ ${up(p.word)} ${p.real ? '✓' : '✗'}</span>`;
  } else {
    const real = toolResults(bench.word, card).filter((r) => isWord(r.word)).length;
    out = real ? `<span class="ok">${real} way${real > 1 ? 's' : ''} to a word</span>` : '<span class="bad">no word from here</span>';
  }
  const rule = card.kind === 'add' ? `Weld ${up(card.letter)} into any gap.` : t.rule;
  const dead = spentAt < 0 && !selected && out.includes('class="bad"');
  return `<button class="card ${selected ? 'selected' : ''} ${spentAt >= 0 ? 'spent' : ''} ${dead ? 'dead' : ''}" data-act="card" data-at="${i}" ${spentAt >= 0 ? 'aria-disabled="true"' : ''}>
    <span class="top"><span class="name">${ICONS[card.kind]}${cardLabel(card)}</span><span class="key">${i + 1}</span></span>
    <span class="rule">${rule}</span><span class="out">${out}</span>${spentAt >= 0 ? `<span class="stamp">USED #${spentAt + 1}</span>` : ''}</button>`;
}

/** The bench log: the last tries, refused ones too, newest on top. */
function logHtml(bench) {
  const rows = bench.attempts.slice(-3).reverse().map((a) => `<li class="${a.ok ? 'ok' : 'bad'}"><span class="t">${a.label}</span><span class="w">${up(a.word)}</span><span>${a.ok ? '✓ a word, card spent' : `✗ ${a.reason.replace(/^\S+ is /, '')} · card kept`}</span></li>`);
  return `<div class="log"><h3>BENCH LOG · ${bench.attempts.length} tries</h3><ol>${rows.join('') || '<li class="idle">Your tries land here, kept or refused.</li>'}</ol></div>`;
}

/** The bench: trail on the left, the word on its tiles, the rules on the right, the hand below. */
export function renderBench(s) {
  const { level, bench, sel, feedback, index, progress } = s;
  const card = sel ? level.hand[sel.card] : null;
  let preview = '';
  if (sel && card) {
    const p = bench.preview(sel.card, sel.cursor);
    preview = p.word === null ? `<span class="bad">${cardLabel(card)} can't go there</span>` : `<span class="${p.real ? 'ok' : 'bad'}">${cardLabel(card)} →<span class="word">${up(p.word)}</span>${p.real ? '✓ real word' : '✗ not a word'}</span>`;
  } else if (!bench.solved) preview = `<span style="color:var(--ink-2)">Pick a tool card below</span>`;
  const fb = feedback ? `<div class="feedback ${feedback.kind}" id="feedback">${feedback.text}</div>` : '<div class="feedback"></div>';
  const best = progress.stars[index] ?? 0;
  const bar = topBar(`<span class="order">Order ${pad(index + 1)} / ${LEVELS.length}</span><span class="chip">Par ${level.par}</span><span class="chip">Cards used ${bench.cardsUsed}</span>${best ? `<span class="chip">Best ${starRow(best)}</span>` : ''}`,
    `<button class="btn" data-act="undo">${ICONS.undo} Undo <kbd>Z</kbd></button><button class="btn" data-act="hint">${ICONS.hint} Hint <kbd>H</kbd></button><button class="btn" data-act="restart">${ICONS.restart}<kbd>R</kbd></button><button class="btn" data-act="map">${ICONS.map}<kbd>M</kbd></button><button class="btn" data-act="help">? <kbd>F1</kbd></button>`);
  return `${bar}<section class="bench">${trailHtml(level, bench)}
    <div class="stage"><div class="target">TURN <span class="plate">${up(level.start)}</span> INTO <span class="plate">${up(level.target)}</span></div>
      ${tilesHtml(bench.word, sel, card)}<div class="preview">${preview}</div>${fb}${logHtml(bench)}</div>
    <aside class="panel twist"><h3>THE TWIST</h3><p class="big">No typing. Tools only.</p>
      <p>Every card reshapes the whole word, and every stop must be a real word. Each card works once.</p>
      <div class="keys"><span class="key">1-7</span><span>pick a card</span><span class="key">← → ⏎</span><span>aim and use</span><span class="key">Z</span><span>undo</span><span class="key">H</span><span>hint</span></div>
      <div class="score"><div>${starRow(3)} par, no hint</div><div>${starRow(2)} par +1 or a hint</div><div>${starRow(1)} any finish</div></div></aside>
  </section><footer class="hand">${level.hand.map((_, i) => cardHtml(level, bench, i, sel?.card === i)).join('')}</footer>`;
}

function parChain(level) {
  return [`<span class="w">${up(level.start)}</span>`, ...level.solution.map((st) => `<span class="t">${cardLabel(level.hand[st.card])}</span><span class="w">${up(st.word)}</span>`)].join('');
}

/** The finish card: stars, the route taken, cards against par. */
export function renderWin(s) {
  const { level, bench, index, newBest } = s;
  const stars = bench.stars();
  const chain = [`<span class="w">${up(level.start)}</span>`];
  for (const st of bench.steps) chain.push(`<span class="t">${cardLabel(level.hand[st.card])}</span><span class="w">${up(st.word)}</span>`);
  const last = index === LEVELS.length - 1;
  const next = last ? null : LEVELS[index + 1];
  const verdict = stars === 3 ? 'Clean work: par with no hint.' : bench.cardsUsed > level.par ? `Done, ${bench.cardsUsed - level.par} over par. Par is ${level.par}.` : 'At par, with a hint.';
  return `${topBar(`<span class="order">Order ${pad(index + 1)} done</span>`)}<section class="sheet"><div class="box">
    <div class="row" style="justify-content:space-between"><div><h1 class="title-hero" style="font-size:64px">${up(level.target)}</h1><p class="tally">PAR ${level.par} · YOU ${bench.cardsUsed}</p><p class="lede">${verdict}${newBest ? ' New best.' : ''}</p></div><div class="big-stars">${starRow(stars)}</div></div>
    <h2 class="sub">YOUR ROUTE</h2><div class="win-chain">${chain.join('')}</div><h2 class="sub">A PAR ROUTE (SOLVER)</h2><div class="win-chain par">${parChain(level)}</div>${next ? `<p class="lede">Next order: <b>${up(next.start)} → ${up(next.target)}</b>, par ${next.par}, ${next.hand.length} cards in hand.</p>` : '<p class="lede">That was the last order. Go back for 3 stars on all 24.</p>'}
    <div class="stats"><div class="stat"><b>${bench.cardsUsed}</b>cards used</div><div class="stat"><b>${level.par}</b>par</div><div class="stat"><b>${bench.hintsUsed}</b>hints</div><div class="stat"><b>${level.hand.length - bench.cardsUsed}</b>cards left unused</div></div>
    <div class="row">${last ? '' : `<button class="btn primary" data-act="next">Next order <kbd>Enter</kbd></button>`}<button class="btn" data-act="retry">${ICONS.restart} Retry for ${stars < 3 ? 'more stars' : 'fun'} <kbd>R</kbd></button><button class="btn" data-act="map">${ICONS.map} Orders <kbd>M</kbd></button></div>
  </div></section>`;
}

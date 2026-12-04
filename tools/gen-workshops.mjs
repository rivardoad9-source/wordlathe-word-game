// Writes game/src/workshops/NN-*.js: 8 workshops of 15 work orders, each order a start word, a
// target word and a hand of single-use tool cards. An order is made by walking forward from an
// everyday word with random tools (every stop an everyday word), then dealing those cards plus
// spares; the solver then checks that no shorter route exists through any valid word, so the par
// it stores is exact. Deterministic: the same seed always writes the same files.
// Run: node tools/gen-workshops.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { commonWords, isCommon, isWord } from '../game/src/dictionary.js';
import { toolResults } from '../game/src/tools.js';
import { solve } from '../game/src/solver.js';

const BLOCKED = new Set(['sex', 'sexy', 'gay', 'kill', 'nazi', 'rape', 'hell', 'damn', 'dead', 'die', 'drug', 'gun', 'arse', 'piss', 'tit', 'tits', 'cock', 'nude', 'slut', 'whore', 'bitch', 'hes', 'shes', 'ill', 'fag', 'homo', 'porn', 'anal', 'cum', 'ass', 'butt', 'crap', 'shit', 'fuck', 'bomb', 'nigh']);
const LETTERS = 'eeeeaaaaiiioooottttnnnsssrrrhhlldducmpgbyfwkv';
const BASIC = ['flip', 'cut', 'add'];
const ALL = ['flip', 'spin', 'shunt', 'cut', 'add', 'stamp', 'swap', 'vowel'];

// Fifteen rows of [par, spare cards] for a workshop, from its easiest to its hardest order.
const ramp = (pars, spares) => pars.map((p, i) => [p, spares[i % spares.length]]);

const SPECS = [
  { slug: 'apprentice-bench', key: 'APPRENTICE_BENCH', name: 'Apprentice Bench', newTool: null, tools: BASIC,
    blurb: 'Three plain tools: flip, cut, add. Learn that every stop must be a word.',
    rows: ramp([2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3], [1]), len: [3, 5] },
  { slug: 'spin-shop', key: 'SPIN_SHOP', name: 'Spin Shop', newTool: 'spin', tools: [...BASIC, 'spin', 'shunt'],
    blurb: 'SPIN and SHUNT roll letters round the ends: ATE, TEA, EAT.',
    rows: ramp([2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4], [1, 2]), len: [3, 5] },
  { slug: 'swap-yard', key: 'SWAP_YARD', name: 'Swap Yard', newTool: 'swap', tools: [...BASIC, 'spin', 'shunt', 'swap'],
    blurb: 'SWAP trades two neighbours: FORM becomes FROM.',
    rows: ramp([3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4], [1, 2]), len: [3, 6] },
  { slug: 'stamp-press', key: 'STAMP_PRESS', name: 'Stamp Press', newTool: 'stamp', tools: [...BASIC, 'swap', 'stamp'],
    blurb: 'STAMP prints its letter over one of yours: CAT, HAT, HAM.',
    rows: ramp([3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4], [2]), len: [3, 6] },
  { slug: 'vowel-forge', key: 'VOWEL_FORGE', name: 'Vowel Forge', newTool: 'vowel', tools: ['flip', 'cut', 'add', 'spin', 'swap', 'stamp', 'vowel'],
    blurb: 'TURN steps a vowel along a, e, i, o, u: BAT, BET, BIT.',
    rows: ramp([3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5], [2]), len: [3, 6] },
  { slug: 'long-lathe', key: 'LONG_LATHE', name: 'Long Lathe', newTool: null, tools: ALL,
    blurb: 'Five- to seven-letter stock. Every tool on the rack.',
    rows: ramp([4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5], [2]), len: [5, 7] },
  { slug: 'decoy-rack', key: 'DECOY_RACK', name: 'Decoy Rack', newTool: null, tools: ALL,
    blurb: 'Three spare cards in every hand. Most of them lead nowhere.',
    rows: ramp([4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], [3]), len: [3, 6] },
  { slug: 'masters-bench', key: 'MASTERS_BENCH', name: "Master's Bench", newTool: null, tools: ALL,
    blurb: 'Par five and six. The long way round, proved shortest.',
    rows: ramp([5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6], [2, 3]), len: [3, 6] },
];

let seed = 20261204;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pick = (list) => list[Math.floor(rand() * list.length)];
const makeCard = (kind) => (kind === 'add' || kind === 'stamp' ? { kind, letter: pick(LETTERS) } : { kind });
const good = (w) => isCommon(w) && !BLOCKED.has(w) && w.length >= 3 && w.length <= 7;
const common = commonWords().filter(good).sort();

function attempt([par, spares], spec, must) {
  const starts = common.filter((w) => w.length >= spec.len[0] && w.length <= spec.len[1]);
  let word = pick(starts);
  const start = word;
  const visited = new Set([word]);
  const cards = [];
  const steps = [];
  for (let s = 0; s < par; s += 1) {
    let moved = false;
    for (let tries = 0; tries < 12 && !moved; tries += 1) {
      const card = makeCard(pick(spec.tools));
      const options = toolResults(word, card).filter((r) => good(r.word) && !visited.has(r.word));
      if (options.length === 0) continue;
      const { word: next, at } = pick(options);
      cards.push(card);
      steps.push({ at, word: next });
      visited.add(next);
      word = next;
      moved = true;
    }
    if (!moved) return null;
  }
  if (must && !cards.some((c) => c.kind === must)) return null;
  // Variety: no tool more than twice in a solution, and at least min(par, 3) different tools.
  const kinds = cards.map((c) => c.kind);
  if (kinds.some((k) => kinds.filter((x) => x === k).length > 2)) return null;
  if (new Set(kinds).size < Math.min(par, 3)) return null;
  const hand = cards.map((c, i) => ({ c, i }));
  for (let s = 0; s < spares; s += 1) hand.push({ c: makeCard(pick(spec.tools)), i: -1 });
  for (let i = hand.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [hand[i], hand[j]] = [hand[j], hand[i]];
  }
  const dealt = hand.map((h) => h.c);
  const best = solve(start, word, dealt, isWord);
  if (!best || best.length !== par) return null;
  const solution = steps.map((st, k) => ({ card: hand.findIndex((h) => h.i === k), at: st.at, word: st.word }));
  return { start, target: word, par, hand: dealt, solution };
}

const dir = fileURLToPath(new URL('../game/src/workshops/', import.meta.url));
mkdirSync(dir, { recursive: true });
const used = new Set();
for (const [w, spec] of SPECS.entries()) {
  const orders = [];
  for (const [k, row] of spec.rows.entries()) {
    for (;;) {
      const lv = attempt(row, spec, k === 0 ? spec.newTool : null);
      if (!lv || used.has(lv.start) || used.has(lv.target)) continue;
      used.add(lv.start);
      used.add(lv.target);
      orders.push(lv);
      break;
    }
  }
  const file = `${String(w + 1).padStart(2, '0')}-${spec.slug}.js`;
  const body = {
    id: w + 1, name: spec.name, blurb: spec.blurb, newTool: spec.newTool, tools: spec.tools,
  };
  const head = JSON.stringify(body).slice(0, -1);
  writeFileSync(dir + file, `// Workshop ${w + 1} of 8, ${spec.name}: 15 work orders, par ${orders[0].par} to ${orders.at(-1).par}.\n// Written by tools/gen-workshops.mjs (do not edit by hand); every par is proved by solver.js.\nexport const ${spec.key} = ${head},\n  orders: [\n${orders.map((lv) => `    ${JSON.stringify(lv)},`).join('\n')}\n  ],\n};\n`);
  console.log(file, orders.map((lv) => `${lv.start}>${lv.target}/${lv.par}`).join(' '));
}

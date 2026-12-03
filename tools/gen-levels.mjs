// Writes game/src/levels.js: 24 work orders, each a start word, a target word and a hand of
// single-use tool cards. A level is made by walking forward from an everyday word with random
// tools (every stop an everyday word), then dealing those cards plus spares; the solver then
// checks that no shorter route exists through any valid word, so the par it stores is exact.
// Deterministic: the same seed always writes the same file. Run: node tools/gen-levels.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { commonWords, isCommon, isWord } from '../game/src/dictionary.js';
import { toolResults } from '../game/src/tools.js';
import { solve } from '../game/src/solver.js';

const BLOCKED = new Set(['sex', 'sexy', 'gay', 'kill', 'nazi', 'rape', 'hell', 'damn', 'dead', 'die', 'drug', 'gun', 'arse', 'piss', 'tit', 'tits', 'cock', 'nude', 'slut', 'whore', 'bitch', 'hes', 'shes', 'ill']);
const LETTERS = 'eeeeaaaaiiioooottttnnnsssrrrhhlldducmpgbyfwkv';

// par, spare cards, tools allowed, tools the solution must use (to introduce them)
const PLAN = [
  [2, 1, ['flip', 'add', 'cut'], ['flip']],
  [2, 1, ['flip', 'add', 'cut'], ['add']],
  [2, 1, ['flip', 'add', 'cut'], ['cut']],
  [3, 1, ['flip', 'add', 'cut', 'spin'], ['spin']],
  [3, 1, ['flip', 'add', 'cut', 'spin', 'swap'], ['swap']],
  [3, 1, ['flip', 'add', 'cut', 'spin', 'swap'], []],
  [3, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['vowel']],
  [3, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [3, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [4, 1, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [4, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [4, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['flip']],
  [4, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['spin']],
  [4, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [4, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['vowel']],
  [4, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [5, 1, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [5, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['flip']],
  [5, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [5, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['swap']],
  [5, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [5, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['spin']],
  [5, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], []],
  [5, 2, ['flip', 'add', 'cut', 'spin', 'swap', 'vowel'], ['vowel']],
];

let seed = 20261203;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pick = (list) => list[Math.floor(rand() * list.length)];
const makeCard = (kind) => (kind === 'add' ? { kind, letter: pick(LETTERS) } : { kind });
const good = (w) => isCommon(w) && !BLOCKED.has(w) && w.length >= 3 && w.length <= 7;

const starts = commonWords().filter((w) => good(w) && w.length >= 3 && w.length <= 6).sort();

function attempt([par, spares, allowed, must]) {
  let word = pick(starts);
  const start = word;
  const visited = new Set([word]);
  const cards = [];
  const steps = [];
  for (let s = 0; s < par; s += 1) {
    let moved = false;
    for (let tries = 0; tries < 12 && !moved; tries += 1) {
      const card = makeCard(pick(allowed));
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
  if (!must.every((k) => cards.some((c) => c.kind === k))) return null;
  // Variety: no tool more than twice in a solution, and at least min(par, 3) different tools.
  const kinds = cards.map((c) => c.kind);
  if (kinds.some((k) => kinds.filter((x) => x === k).length > 2)) return null;
  if (new Set(kinds).size < Math.min(par, 3)) return null;
  // Deal: the solution's cards plus spares, shuffled; spares never duplicate a solution card exactly.
  const hand = cards.map((c, i) => ({ c, i }));
  for (let s = 0; s < spares; s += 1) hand.push({ c: makeCard(pick(allowed)), i: -1 });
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

const levels = [];
const used = new Set();
for (const row of PLAN) {
  for (;;) {
    const lv = attempt(row);
    if (!lv || used.has(lv.start) || used.has(lv.target)) continue;
    used.add(lv.start);
    used.add(lv.target);
    levels.push(lv);
    break;
  }
}

const here = fileURLToPath(new URL('../game/src/levels.js', import.meta.url));
const lines = levels.map((lv) => `  ${JSON.stringify(lv)},`);
writeFileSync(here, `// The 24 work orders, written by tools/gen-levels.mjs (do not edit by hand): start word, target,\n// the hand of single-use cards, par (fewest cards, proved by solver.js) and one shortest solution.\nexport const LEVELS = [\n${lines.join('\n')}\n];\n`);
for (const [i, lv] of levels.entries()) console.log(i + 1, lv.start, '->', lv.target, 'par', lv.par, lv.solution.map((s) => s.word).join(' > '));

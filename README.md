# Wordlathe · 120 word-bending work orders, 8 workshops, 8 tool cards, 10 ranks

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rivardoad9-source/wordlathe-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rivardoad9-source/wordlathe-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Wordlathe is a small word puzzle for the desktop browser, entered in make.fun's
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty.

![The bench: SENT into PUTT in the Stamp Press, with the shop's eight workshops and the rank ladder](screenshots/1-bench.jpg)

## How it plays

You never type a letter. Each work order gives you a start word, a target word and a hand of tool cards.
Every card reshapes the word once, and every stop on the way must be a real word:

| Card | What it does | Example |
| --- | --- | --- |
| FLIP | read the word backwards | STOP → POTS |
| SPIN | move the first letter to the end | ATE → TEA |
| SHUNT | push the last letter to the front | TEA → ATE |
| CUT | snip out one letter | PLANE → LANE |
| ADD x | weld its letter into any gap | POT → SPOT |
| STAMP x | print its letter over one letter | CAT → HAT |
| SWAP | swap two letters side by side | FORM → FROM |
| TURN | turn a vowel to the next one, a→e→i→o→u→a | BAT → BET |

A move that makes a non-word is refused and the card stays in your hand. If the cards left can no longer reach
the target, the bench says so. Par is the fewest cards that can do it (proved by a solver): par with no hint
gives 3 stars.

## Content and progression

120 work orders in 8 workshops of 15, par 2 to 6, each hand with spare cards that lead nowhere:

| # | Workshop | What it adds | Opens at |
| --- | --- | --- | --- |
| 1 | Apprentice Bench | FLIP, CUT, ADD | start |
| 2 | Spin Shop | SPIN and SHUNT | 20 ★ |
| 3 | Swap Yard | SWAP | 45 ★ |
| 4 | Stamp Press | STAMP | 75 ★ |
| 5 | Vowel Forge | TURN | 110 ★ |
| 6 | Long Lathe | five- to seven-letter words, all eight tools | 150 ★ |
| 7 | Decoy Rack | three spare cards in every hand | 195 ★ |
| 8 | Master's Bench | par 5 and 6 | 240 ★ |

Stars (3 per order, 360 in all) open workshops and climb a ladder of 10 ranks, from Sweeper to Master of the Lathe.
Every par is proved by the solver, and the test suite replays every stored solution.

**Controls:** number keys or click to pick a card; click a letter or gap, or ← → and Enter, to aim it;
Z undo, H hint, R restart, M workshop map (↑ ↓ to change workshop), F1 how to play, Esc put the card down.

## Run it

Serve `game/` with any static server and open `index.html` (for example `cd game && python -m http.server`).
No build step, no network request: the word lists ship in `game/vendor/words.min.js`.

## Files

- `game/src/tools/` one file per tool card, `tools.js` the registry; `workshops/` one file per workshop
  (15 generated orders each), `workshops.js` the catalog; `bench.js` one order's rules (use, undo, hint, stars);
  `solver.js` breadth-first search for par and hints; `ranks.js` the rank ladder; `progress.js` saved stars and
  unlocks; `shop.js` rank badge, workshop ladder and map; `view.js` every other screen; `main.js` input and screens;
  `shots.js` screenshot scenes.
- `tools/gen-workshops.mjs` makes the orders, `tools/build-words.mjs` the word lists, `tools/shoot.mjs` the screenshots.
- `test/` node:test suites (`npm test`), `main.ts` the make.fun hand-in (copies game/ and screenshots/, writes the dossier).

Word lists: SCOWL (Kevin Atkinson) via the npm package wordlist-english, notice in `game/vendor/WORDS-LICENSE.txt`.
Code: MIT.

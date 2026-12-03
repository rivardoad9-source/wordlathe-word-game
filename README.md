# Wordlathe · turn one word into another with a hand of tools

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rivardoad9-source/wordlathe-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rivardoad9-source/wordlathe-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Wordlathe is a small word puzzle for the desktop browser, entered in make.fun's
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty.

![The bench: SPLITS into STRIPS, four cards in](screenshots/1-bench.jpg)

## How it plays

You never type a letter. Each work order gives you a start word, a target word and a hand of tool cards.
Every card reshapes the word once, and every stop on the way must be a real word:

| Card | What it does | Example |
| --- | --- | --- |
| FLIP | read the word backwards | STOP → POTS |
| SPIN | move the first letter to the end | ATE → TEA |
| CUT | snip out one letter | PLANE → LANE |
| ADD x | weld its letter into any gap | POT → SPOT |
| SWAP | swap two letters side by side | FORM → FROM |
| TURN | turn a vowel to the next one, a→e→i→o→u→a | BAT → BET |

A move that makes a non-word is refused and the card stays in your hand. If the cards left can no longer reach
the target, the bench says so. Par is the fewest cards that can do it (proved by a solver): par with no hint
gives 3 stars. 24 orders, par 2 to 5, each with spare cards that lead nowhere.

**Controls:** number keys or click to pick a card; click a letter or gap, or ← → and Enter, to aim it;
Z undo, H hint, R restart, M order map, F1 how to play, Esc put the card down.

## Run it

Serve `game/` with any static server and open `index.html` (for example `cd game && python -m http.server`).
No build step, no network request: the word lists ship in `game/vendor/words.min.js`.

## Files

- `game/src/tools.js` the six tools; `bench.js` one order's rules (use, undo, hint, stars);
  `solver.js` breadth-first search for par and hints; `levels.js` the 24 generated orders;
  `view.js` every screen; `main.js` input and screens; `progress.js` saved stars; `shots.js` screenshot scenes.
- `tools/gen-levels.mjs` makes the orders, `tools/build-words.mjs` the word lists, `tools/shoot.mjs` the screenshots.
- `test/` node:test suites (`npm test`), `main.ts` the make.fun hand-in (copies game/ and screenshots/, writes the dossier).

Word lists: SCOWL (Kevin Atkinson) via the npm package wordlist-english, notice in `game/vendor/WORDS-LICENSE.txt`.
Code: MIT.

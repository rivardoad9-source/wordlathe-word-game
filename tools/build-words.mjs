// Builds game/vendor/words.min.js from the SCOWL word lists of the npm package wordlist-english
// (installed outside this repository, in ../word-tools). Two sets are written:
//   COMMON: everyday words (SCOWL sizes 10-35) that level starts, targets and solution steps use;
//   VALID: every word a player may pass through (sizes 10-50), so a clever detour is never refused.
// Words are lowercase a-z only, 2 to 8 letters. Run: node tools/build-words.mjs
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(join(here, '..', 'word-tools', 'package.json'));
const lists = require('wordlist-english');

const clean = (keys) => {
  const out = new Set();
  for (const key of keys) for (const w of lists[key] ?? []) if (/^[a-z]{2,8}$/.test(w)) out.add(w);
  return out;
};

const common = clean(['english/10', 'english/20', 'english/american/10', 'english/american/20']);
const valid = clean(['english/10', 'english/20', 'english/35', 'english/40', 'english/50',
  'english/american/10', 'english/american/20', 'english/american/35', 'english/american/40', 'english/american/50']);
for (const w of common) valid.add(w);

const sorted = (set) => [...set].sort().join(' ');
mkdirSync(join(here, 'game', 'vendor'), { recursive: true });
const body = `/* Word lists from SCOWL via the npm package wordlist-english (see game/vendor/WORDS-LICENSE.txt). */\n` +
  `export const COMMON_WORDS=${JSON.stringify(sorted(common))};\n` +
  `export const VALID_WORDS=${JSON.stringify(sorted(valid))};\n`;
writeFileSync(join(here, 'game', 'vendor', 'words.min.js'), body);
console.log(`common ${common.size}, valid ${valid.size}, ${body.length} bytes`);

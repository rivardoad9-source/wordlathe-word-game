// The workshop catalog: eight workshops of fifteen work orders each, one file per workshop under
// workshops/, and LEVELS, every order in play order with the workshop it belongs to.
import { APPRENTICE_BENCH } from './workshops/01-apprentice-bench.js';
import { SPIN_SHOP } from './workshops/02-spin-shop.js';
import { SWAP_YARD } from './workshops/03-swap-yard.js';
import { STAMP_PRESS } from './workshops/04-stamp-press.js';
import { VOWEL_FORGE } from './workshops/05-vowel-forge.js';
import { LONG_LATHE } from './workshops/06-long-lathe.js';
import { DECOY_RACK } from './workshops/07-decoy-rack.js';
import { MASTERS_BENCH } from './workshops/08-masters-bench.js';

export const WORKSHOPS = [APPRENTICE_BENCH, SPIN_SHOP, SWAP_YARD, STAMP_PRESS, VOWEL_FORGE, LONG_LATHE, DECOY_RACK, MASTERS_BENCH];

/** Every order, workshop by workshop; each knows its workshop index and its number inside it. */
export const LEVELS = WORKSHOPS.flatMap((w, wi) => w.orders.map((lv, k) => Object.assign(lv, { workshop: wi, slot: k })));

/** The index in LEVELS of a workshop's first order. */
export const firstOrderOf = (wi) => wi * 15;

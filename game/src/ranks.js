// The ten ranks of the lathe shop, earned with stars (3 per order, 360 in all).
export const RANKS = [
  { stars: 0, name: 'Sweeper' },
  { stars: 10, name: 'Apprentice' },
  { stars: 30, name: 'Bench Hand' },
  { stars: 60, name: 'Filer' },
  { stars: 100, name: 'Turner' },
  { stars: 145, name: 'Journeyman' },
  { stars: 195, name: 'Toolsetter' },
  { stars: 250, name: 'Lathe-wright' },
  { stars: 310, name: 'Foreman' },
  { stars: 360, name: 'Master of the Lathe' },
];

/** The rank held with `stars`, and its place on the ladder (1 to 10). */
export function rankFor(stars) {
  let i = 0;
  while (i + 1 < RANKS.length && stars >= RANKS[i + 1].stars) i += 1;
  return { ...RANKS[i], level: i + 1 };
}

/** The next rank and the stars still needed for it, or null at the top. */
export function nextRank(stars) {
  const r = RANKS.find((k) => k.stars > stars);
  return r ? { rank: r, need: r.stars - stars } : null;
}

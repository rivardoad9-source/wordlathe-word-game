// Best stars per work order, kept in localStorage, and what they open: workshops by stars earned,
// orders one after another inside a workshop.
const KEY = 'wordlathe.progress.v3';
const PER_WORKSHOP = 15;

/** Stars needed to open each of the eight workshops. */
export const WORKSHOP_STARS = [0, 20, 45, 75, 110, 150, 195, 240];

export function loadProgress(storage = globalThis.localStorage) {
  try {
    const data = JSON.parse(storage?.getItem(KEY) ?? '{}');
    return { stars: Array.isArray(data.stars) ? data.stars : [], seenHelp: !!data.seenHelp };
  } catch {
    return { stars: [], seenHelp: false };
  }
}

export function saveProgress(progress, storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* private mode: progress lives for this visit only */
  }
}

/** Record a finish, keeping the best stars. Returns true when it beat the old best. */
export function recordStars(progress, index, stars) {
  const old = progress.stars[index] ?? 0;
  if (stars > old) progress.stars[index] = stars;
  return stars > old;
}

export function totalStars(progress) {
  return progress.stars.reduce((a, b) => a + (b ?? 0), 0);
}

/** Is workshop `wi` open? */
export function workshopOpen(progress, wi) {
  return totalStars(progress) >= WORKSHOP_STARS[wi];
}

/** Orders done in workshop `wi`, and the stars earned there. */
export function workshopTally(progress, wi) {
  const s = progress.stars.slice(wi * PER_WORKSHOP, (wi + 1) * PER_WORKSHOP);
  return { done: s.filter((x) => x > 0).length, stars: s.reduce((a, b) => a + (b ?? 0), 0) };
}

/** An order is open when its workshop is, and it is the workshop's first or the one before is done. */
export function isUnlocked(progress, index) {
  if (!workshopOpen(progress, Math.floor(index / PER_WORKSHOP))) return false;
  return index % PER_WORKSHOP === 0 || (progress.stars[index - 1] ?? 0) > 0;
}

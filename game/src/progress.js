// Best stars per work order, kept in localStorage so the map remembers a player's bench.
const KEY = 'wordlathe.progress.v1';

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

/** An order is open when it is the first or the one before it has been finished. */
export function isUnlocked(progress, index) {
  return index === 0 || (progress.stars[index - 1] ?? 0) > 0;
}

export function totalStars(progress) {
  return progress.stars.reduce((a, b) => a + (b ?? 0), 0);
}

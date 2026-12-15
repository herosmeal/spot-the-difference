// Deterministic seeded random numbers for Double Take.
// Every scene is generated from a seed, so a given level always looks the
// same for every player and screenshots are perfectly reproducible.

/** mulberry32: a tiny, fast 32-bit seeded generator returning floats in [0, 1). */
export function createRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max). */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** An integer in [min, max], inclusive. */
export function intRange(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** One element of `items`, chosen by the generator. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length) % items.length];
}

/** A shuffled copy of `items` (Fisher-Yates); the original is untouched. */
export function shuffled(rng, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/** Mix a level index into a base seed so neighbouring levels differ. */
export function levelSeed(baseSeed, levelIndex) {
  let h = (baseSeed >>> 0) ^ Math.imul(levelIndex + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

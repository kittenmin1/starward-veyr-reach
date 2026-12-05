// Starward: the seeded random numbers the world is built from. One job: determinism —
// the same seed deals the same stars, asteroids and drift, so a screenshot can be staged.

/** A small fast seeded generator (mulberry32). */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [min, max). */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** Pick one of an array. */
export function pick(random, items) {
  return items[Math.floor(random() * items.length)];
}

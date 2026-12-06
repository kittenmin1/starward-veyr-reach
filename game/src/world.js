// Starward: the world itself — the charted region laid out once from a seed, and the
// living pieces (asteroids, stars) that drift through it. One job: hold the map.

import { ANOMALIES, ASTEROID_FIELDS, BEACON, DERELICT, GATE, NEBULAE, PLANETS, STATIONS, WORLD_HEIGHT, WORLD_WIDTH } from './config.js';
import { createRandom, range } from './random.js';

/**
 * Build the Reach from a seed: fixed planets and sites from config, seeded stars,
 * nebulae and drifting asteroids. Sites the scanner must reveal start hidden.
 */
export function createWorld(seed) {
  const random = createRandom(seed);

  // The starfield, in three parallax layers: far, mid and near.
  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    const count = [260, 170, 90][layer];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: random() * WORLD_WIDTH,
        y: random() * WORLD_HEIGHT,
        r: range(random, 0.6, 1.4 + layer * 0.7),
        twinkle: random() * Math.PI * 2,
        layer,
      });
    }
  }

  // Asteroids drift slowly and wrap inside their field.
  const asteroids = [];
  for (const field of ASTEROID_FIELDS) {
    for (let i = 0; i < field.count; i++) {
      const angle = random() * Math.PI * 2;
      const dist = Math.sqrt(random()) * field.r;
      asteroids.push({
        x: field.x + Math.cos(angle) * dist,
        y: field.y + Math.sin(angle) * dist,
        r: range(random, 12, 30),
        vx: range(random, -14, 14),
        vy: range(random, -14, 14),
        rot: random() * Math.PI * 2,
        spin: range(random, -0.25, 0.25),
        shade: range(random, 0.35, 0.65),
        field,
      });
    }
  }

  // Every site worth reaching, in one list the scanner and the log share.
  // The named lookups below point at these same objects, so revealing or
  // discovering a site updates every view of it at once.
  const sites = [];
  for (const p of PLANETS) {
    sites.push({ ...p, kind: 'planet', discovered: false, revealed: true });
  }
  for (const s of STATIONS) {
    sites.push({ ...s, kind: 'station', discovered: false, revealed: true });
  }
  sites.push({ ...DERELICT, kind: 'derelict', discovered: false, revealed: true });
  for (const a of ANOMALIES) {
    sites.push({ ...a, kind: 'anomaly', discovered: false, revealed: false });
  }
  sites.push({ ...BEACON, kind: 'beacon', discovered: false, revealed: false });

  return {
    seed,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    planets: PLANETS,
    stations: STATIONS,
    derelict: sites.find((s) => s.id === 'meridian'),
    anomalies: sites.filter((s) => s.kind === 'anomaly'),
    beacon: sites.find((s) => s.id === 'beacon'),
    gate: { ...GATE, online: false },
    nebulae: NEBULAE,
    stars,
    asteroids,
    sites,
  };
}

/** Move the asteroids one step; they drift and stay inside their home field. */
export function stepWorld(world, dt) {
  for (const a of world.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.spin * dt;
    const dx = a.x - a.field.x;
    const dy = a.y - a.field.y;
    const d = Math.hypot(dx, dy);
    if (d > a.field.r && d > 0.01) {
      a.x = a.field.x - (dx / d) * (a.field.r - 10);
      a.y = a.field.y - (dy / d) * (a.field.r - 10);
    }
  }
}

/** The discoverable sites (planets, derelict, anomalies, beacon) — stations are not discoveries. */
export function discoverySites(world) {
  return world.sites.filter((s) => s.kind !== 'station');
}

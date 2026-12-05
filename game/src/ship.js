// Starward: how the skiff flies. One job: thrust, drift, autopilot, bumps and refills —
// the physics of moving through the Reach, and what moving costs.

import {
  ASTEROID_HIT_COOLDOWN, ASTEROID_HIT_DAMAGE, EMERGENCY_FUEL, SHIP,
  STATION_REFUEL, STATION_REPAIR, WORLD_HEIGHT, WORLD_WIDTH,
} from './config.js';

/** A fresh skiff, parked beside Waystation Halcyon. */
export function createShip() {
  return {
    x: 1080, y: 2250, vx: 0, vy: 0, angle: -Math.PI / 2,
    thrusting: false, autopilot: null, hitCooldown: 0, flame: 0,
  };
}

/** Whether the skiff sits inside a refill ring: a station, or a skimmable world. */
export function refillAt(ship, world) {
  for (const s of world.stations) {
    if (Math.hypot(ship.x - s.x, ship.y - s.y) < s.r + 110) return { rate: STATION_REFUEL, repair: STATION_REPAIR, name: s.name };
  }
  for (const p of world.planets) {
    if (p.refuel && Math.hypot(ship.x - p.x, ship.y - p.y) < p.r + 90) {
      return { rate: p.refuel, repair: 0, name: p.name };
    }
  }
  return null;
}

/**
 * One physics step. Thrust keys steer; a click sets an autopilot target the skiff
 * steers to itself; asteroids dent the hull; planets and stations are solid.
 * Returns 'hit' on an asteroid strike, else null.
 */
export function stepShip(ship, dir, dt, world, state) {
  ship.hitCooldown = Math.max(0, ship.hitCooldown - dt);

  // Autopilot: steer toward the clicked point, ease off as it arrives.
  let tx = dir[0];
  let ty = dir[1];
  if (ship.autopilot && tx === 0 && ty === 0) {
    const dx = ship.autopilot.x - ship.x;
    const dy = ship.autopilot.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d < 26) {
      ship.autopilot = null;
    } else {
      tx = dx / d;
      ty = dy / d;
    }
  }
  // A manual thrust cancels the autopilot.
  if (dir[0] !== 0 || dir[1] !== 0) ship.autopilot = null;

  ship.thrusting = tx !== 0 || ty !== 0;
  if (ship.thrusting && state.fuel > 0) {
    ship.vx += tx * SHIP.accel * dt;
    ship.vy += ty * SHIP.accel * dt;
    state.fuel = Math.max(0, state.fuel - SHIP.fuelBurn * dt);
    ship.flame = 1;
  } else {
    ship.flame = Math.max(0, ship.flame - dt * 4);
  }

  // Drag, then clamp to top speed.
  const drag = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // The Reach has edges: bounce softly off them.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD_WIDTH - 40) { ship.x = WORLD_WIDTH - 40; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD_HEIGHT - 40) { ship.y = WORLD_HEIGHT - 40; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Face where she is going, or where she is thrusting.
  if (speed > 24) ship.angle = Math.atan2(ship.vy, ship.vx);

  // Planets and stations are solid: slide off them, bleeding speed.
  for (const body of [...world.planets, ...world.stations]) {
    const dx = ship.x - body.x;
    const dy = ship.y - body.y;
    const d = Math.hypot(dx, dy);
    const min = body.r + SHIP.radius;
    if (d < min && d > 0.01) {
      ship.x = body.x + (dx / d) * min;
      ship.y = body.y + (dy / d) * min;
      const push = (ship.vx * dx + ship.vy * dy) / d;
      if (push < 0) {
        ship.vx -= (dx / d) * push * 1.4;
        ship.vy -= (dy / d) * push * 1.4;
      }
    }
  }

  // Asteroids: a hit dents the hull and throws the skiff clear.
  if (ship.hitCooldown <= 0) {
    for (const a of world.asteroids) {
      const dx = ship.x - a.x;
      const dy = ship.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d < a.r + SHIP.radius && d > 0.01) {
        state.hull = Math.max(0, state.hull - ASTEROID_HIT_DAMAGE);
        ship.hitCooldown = ASTEROID_HIT_COOLDOWN;
        ship.x = a.x + (dx / d) * (a.r + SHIP.radius + 4);
        ship.y = a.y + (dy / d) * (a.r + SHIP.radius + 4);
        ship.vx = (dx / d) * 160 + a.vx;
        ship.vy = (dy / d) * 160 + a.vy;
        return 'hit';
      }
    }
  }
  return null;
}

/** Refill fuel and repair hull while docked; a drifting skiff gets emergency fuel. */
export function stepRefill(ship, dt, world, state) {
  const at = refillAt(ship, world);
  if (!at) return null;
  const before = state.fuel;
  state.fuel = Math.min(SHIP.fuelMax, state.fuel + at.rate * dt);
  state.hull = Math.min(SHIP.hullMax, state.hull + at.repair * dt);
  if (before <= 0 && state.fuel >= EMERGENCY_FUEL) return 'emergency';
  return null;
}

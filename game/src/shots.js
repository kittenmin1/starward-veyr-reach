// Starward: the staged scenes the screenshots are taken from. One job: put the game
// into a fixed, readable state — same seed, same ship, same log — paint it twice and
// set window.__shotReady, exactly the pattern the kit's starter uses for its shots.

import { SITES_TO_COMPLETE } from './config.js';
import { addLog } from './scan.js';

/** Seed the log of a flight already under way: four finds, mid-survey. */
function seedMidSurveyLog(state) {
  state.sol = 2;
  state.elapsed = 96;
  state.data = 450;
  state.salvage = 70;
  state.discoveredCount = 4;
  // addLog unshifts, so the oldest line goes in first and the newest last.
  addLog(state, 'Docked at Waystation Halcyon — tanks full', 'info');
  addLog(state, 'Discovered: Thessaly (1/12)', 'discovery');
  addLog(state, 'Discovered: Mirelle (2/12)', 'discovery');
  addLog(state, 'Discovered: Derelict Ark Meridian (3/12)', 'discovery');
  addLog(state, 'Discovered: Varkas (4/12)', 'discovery');
}

/** Mark sites discovered, by id. */
function markDiscovered(world, ids) {
  for (const id of ids) {
    const site = world.sites.find((s) => s.id === id);
    if (site) site.discovered = true;
  }
}

/**
 * Stage one named scene. Mutates world, state and ship, and returns the screen the
 * renderer should paint plus the camera centre. Scenes: flight | map | discovery | complete.
 */
export function stageShot(name, world, state, ship) {
  // Every shot starts from the same seeded Reach.
  const byId = (id) => world.sites.find((s) => s.id === id);

  if (name === 'flight') {
    // Mid-flight past Thessaly's rings, thrusting, scanner mid-pulse.
    ship.x = 1290;
    ship.y = 1180;
    ship.vx = 190;
    ship.vy = -40;
    ship.angle = Math.atan2(-40, 190);
    ship.thrusting = true;
    ship.flame = 1;
    state.fuel = 62;
    state.hull = 88;
    state.scan = { x: ship.x, y: ship.y, r: 560 };
    seedMidSurveyLog(state);
    markDiscovered(world, ['thessaly', 'mirelle', 'meridian', 'varkas']);
    return { screen: 'play', camera: { x: ship.x, y: ship.y } };
  }

  if (name === 'map') {
    // The star map open over a half-charted Reach.
    ship.x = 2400;
    ship.y = 1600;
    ship.angle = -0.6;
    state.fuel = 74;
    state.hull = 96;
    seedMidSurveyLog(state);
    markDiscovered(world, ['thessaly', 'mirelle', 'meridian', 'varkas']);
    byId('whisper').revealed = true;
    byId('choir').revealed = true;
    return { screen: 'map', camera: { x: ship.x, y: ship.y } };
  }

  if (name === 'discovery') {
    // The beacon found: banner up, gate just woken, log fresh.
    const beacon = byId('beacon');
    beacon.revealed = true;
    beacon.discovered = true;
    world.gate.online = true;
    state.gateOnline = true;
    ship.x = beacon.x - 260;
    ship.y = beacon.y - 130;
    ship.vx = 60;
    ship.vy = 20;
    ship.angle = Math.atan2(20, 60);
    ship.thrusting = true;
    ship.flame = 1;
    state.fuel = 41;
    state.hull = 81;
    state.data = 1350;
    state.salvage = 125;
    state.discoveredCount = 9;
    state.sol = 3;
    state.elapsed = 168;
    state.scan = { x: beacon.x, y: beacon.y, r: 420 };
    state.banner = {
      title: 'ANCIENT BEACON DISCOVERED',
      sub: '+300 data — Older than the Reach itself. THE JUMP GATE IS ONLINE',
      until: 99999,
    };
    // Oldest first: addLog unshifts, so the log reads newest first.
    addLog(state, 'Discovered: Derelict Ark Meridian (3/12)', 'discovery');
    addLog(state, 'Discovered: Varkas (4/12)', 'discovery');
    addLog(state, 'Discovered: Nadir (5/12)', 'discovery');
    addLog(state, 'Discovered: Pell (6/12)', 'discovery');
    addLog(state, 'Discovered: The Whisper (7/12)', 'discovery');
    addLog(state, 'Discovered: Choir Signal (8/12)', 'discovery');
    addLog(state, 'Discovered: Ancient Beacon (9/12)', 'discovery');
    markDiscovered(world, ['thessaly', 'mirelle', 'meridian', 'varkas', 'nadir', 'pell', 'whisper', 'choir']);
    return { screen: 'play', camera: { x: (ship.x + beacon.x) / 2, y: (ship.y + beacon.y) / 2 } };
  }

  if (name === 'complete') {
    // The survey done: every site charted, the completion screen up.
    for (const site of world.sites) {
      if (site.kind !== 'station') {
        site.discovered = true;
        site.revealed = true;
      }
    }
    world.gate.online = true;
    state.gateOnline = true;
    state.fuel = 38;
    state.hull = 92;
    state.data = 1650;
    state.salvage = 150;
    state.discoveredCount = SITES_TO_COMPLETE;
    state.sol = 4;
    state.elapsed = 252;
    ship.x = 3200;
    ship.y = 2100;
    ship.angle = -0.4;
    addLog(state, 'Discovered: Ancient Beacon (12/12)', 'discovery');
    addLog(state, 'Discovered: Halo (11/12)', 'discovery');
    addLog(state, 'Discovered: Sable (10/12)', 'discovery');
    return { screen: 'complete', camera: { x: ship.x, y: ship.y } };
  }

  return { screen: 'title', camera: { x: ship.x, y: ship.y } };
}

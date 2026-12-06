// Starward: the scanner and the discovery log. One job: what a scan reveals, what
// reaching a site records, and what each find pays — the heart of the exploration.

import { SCAN, SCORE_SOL_BONUS, SCORE_SOL_PAR } from './config.js';
import { discoverySites } from './world.js';

/** A fresh survey state: full tanks, an empty log, nothing charted yet. */
export function createSurveyState() {
  return {
    fuel: 100,
    hull: 100,
    data: 0,
    salvage: 0,
    elapsed: 0,
    sol: 1,
    log: [],
    scanCooldown: 0,
    scan: null, // {x, y, r} of the expanding pulse, or null
    banner: null, // {title, sub, until} discovery toast, or null
    gateOnline: false,
    strandedFor: 0,
    discoveredCount: 0,
  };
}

/** Add a line to the discovery log, newest first, capped at the last 40. */
export function addLog(state, text, kind = 'info') {
  state.log.unshift({ sol: state.sol, text, kind });
  if (state.log.length > 40) state.log.length = 40;
}

/** Flash a discovery banner across the screen for a few seconds. */
function showBanner(state, title, sub) {
  state.banner = { title, sub, until: state.elapsed + 4 };
}

/** Fire a scan pulse from the skiff, if the scanner is ready and there is fuel. */
export function startScan(state, ship) {
  if (state.scanCooldown > 0 || state.scan) return false;
  if (state.fuel < SCAN.cost) return false;
  state.fuel -= SCAN.cost;
  state.scanCooldown = SCAN.cooldown;
  state.scan = { x: ship.x, y: ship.y, r: 30 };
  return true;
}

/** Grow the pulse; hidden signals inside it are revealed and logged. */
export function stepScan(state, world, dt) {
  state.scanCooldown = Math.max(0, state.scanCooldown - dt);
  if (!state.scan) return [];
  const pulse = state.scan;
  pulse.r += SCAN.speed * dt;
  const revealed = [];
  for (const site of world.sites) {
    if (site.revealed || site.discovered) continue;
    if (Math.hypot(site.x - pulse.x, site.y - pulse.y) < pulse.r) {
      site.revealed = true;
      revealed.push(site);
      addLog(state, `Signal resolved: ${site.name} — ${site.blurb}`, 'signal');
    }
  }
  if (pulse.r > SCAN.range) state.scan = null;
  return revealed;
}

/** What reaching a site pays, and what it says. Anomalies drain fuel; the beacon wakes the gate. */
function applyDiscovery(state, world, site) {
  site.discovered = true;
  state.discoveredCount += 1;
  state.data += site.data;
  state.salvage += site.salvage || 0;
  let sub = `+${site.data} data${site.salvage ? ` · +${site.salvage} salvage` : ''} — ${site.blurb}`;
  if (site.kind === 'anomaly') {
    state.fuel = Math.max(0, state.fuel - (site.fuelDrain || 0));
    sub += ` · −${site.fuelDrain} fuel`;
  }
  if (site.kind === 'beacon') {
    world.gate.online = true;
    state.gateOnline = true;
    sub += ' · THE JUMP GATE IS ONLINE';
  }
  addLog(state, `Discovered: ${site.name} (${state.discoveredCount}/${discoverySites(world).length})`, 'discovery');
  showBanner(state, `${site.name.toUpperCase()} DISCOVERED`, sub);
  return site;
}

/**
 * Check every discoverable site: close enough and (for hidden ones) revealed means
 * discovered. Returns the sites discovered this step.
 */
export function checkDiscoveries(state, world, ship) {
  const found = [];
  for (const site of discoverySites(world)) {
    if (site.discovered || !site.revealed) continue;
    const reach = site.r + 95;
    if (Math.hypot(ship.x - site.x, ship.y - site.y) < reach) {
      found.push(applyDiscovery(state, world, site));
    }
  }
  return found;
}

/** Whether the survey is complete: every discoverable site in this world charted. */
export function surveyComplete(state, world) {
  return state.discoveredCount >= discoverySites(world).length;
}

/**
 * The score: data plus twice the salvage. On completion, efficiency counts too —
 * the fuel and hull you bring home, plus a bonus for every Sol under par — so how
 * you flew matters, not just whether you finished.
 */
export function finalScore(state, completed = false) {
  let score = state.data + state.salvage * 2;
  if (completed) {
    score += Math.max(0, Math.ceil(state.fuel));
    score += Math.max(0, Math.ceil(state.hull));
    score += Math.max(0, SCORE_SOL_PAR - state.sol) * SCORE_SOL_BONUS;
  }
  return score;
}

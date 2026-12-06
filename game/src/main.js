// Starward — Survey of the Veyr Reach: boot and the one loop. Input is read every
// frame, the world advances in fixed 1/60 s steps, and the renderer paints what is
// there. The game moves between six screens: title, play, map, paused, over, complete.
//
// ?seed=N fixes the Reach. ?shot=flight|map|discovery|complete (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot — the kit starter's shot pattern.

import { GATE, SOL_SECONDS, STRANDED_SECONDS, STRANDED_SPEED, VIEW_HEIGHT, VIEW_WIDTH, WORLD_HEIGHT, WORLD_WIDTH } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_MAP, ACTION_MUTE, ACTION_PAUSE, ACTION_SCAN, createInput } from './input.js';
import { createShip, refillAt, stepRefill, stepShip } from './ship.js';
import { checkDiscoveries, createSurveyState, finalScore, startScan, stepScan, surveyComplete } from './scan.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** Fixed physics step. */
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const ship = createShip();
const state = createSurveyState();
const renderer = createRenderer(canvas);
const audio = createAudio();

/** The camera centre, following the skiff and clamped to the Reach. */
function cameraFor() {
  const x = Math.min(Math.max(ship.x, VIEW_WIDTH / 2), WORLD_WIDTH - VIEW_WIDTH / 2);
  const y = Math.min(Math.max(ship.y, VIEW_HEIGHT / 2), WORLD_HEIGHT - VIEW_HEIGHT / 2);
  return { x, y };
}

/** Run one staged screenshot scene: paint twice, then signal readiness. */
function runShot(name) {
  const scene = stageShot(name, world, state, ship);
  let painted = 0;
  function paint() {
    renderer.draw(world, state, ship, scene.screen, scene.camera, performance.now() / 1000);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** Run the game. */
function runGame() {
  const input = createInput(canvas);
  let screen = 'title';
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    const fresh = createWorld(seed);
    Object.assign(world, fresh);
    Object.assign(ship, createShip());
    Object.assign(state, createSurveyState());
    screen = 'play';
    announce('Survey started. Chart all 12 sites of the Veyr Reach.');
  }

  function endGame(reason) {
    screen = 'over';
    state.overReason = reason;
    announce(`Mission lost. ${reason} Score ${finalScore(state)}.`);
  }

  function completeGame() {
    screen = 'complete';
    announce(`Survey complete. Final score ${finalScore(state, true)}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (screen === 'title' || screen === 'over' || screen === 'complete') startGame();
      else if (screen === 'paused') screen = 'play';
    }
    if (actions & ACTION_PAUSE) {
      if (screen === 'play') {
        screen = 'paused';
        announce('Paused.');
      } else if (screen === 'paused') screen = 'play';
      else if (screen === 'map') screen = 'play';
    }
    if (actions & ACTION_MAP && (screen === 'play' || screen === 'map')) {
      screen = screen === 'map' ? 'play' : 'map';
      announce(screen === 'map' ? 'Star map open.' : 'Star map closed.');
    }
    if (actions & ACTION_SCAN && screen === 'play') {
      if (startScan(state, ship)) {
        audio.scan();
        announce('Scanner pulse out.');
      }
    }
    const click = input.takeClick();
    if (click) {
      audio.unlock();
      if (screen === 'title' || screen === 'over' || screen === 'complete') {
        startGame();
      } else if (screen === 'play') {
        // Click-to-fly: the point under the cursor, in world coordinates.
        const camera = cameraFor();
        ship.autopilot = {
          x: camera.x - VIEW_WIDTH / 2 + (click.x / canvas.clientWidth) * VIEW_WIDTH,
          y: camera.y - VIEW_HEIGHT / 2 + (click.y / canvas.clientHeight) * VIEW_HEIGHT,
        };
        audio.click();
      }
    }
  }

  function step() {
    if (screen === 'title') {
      // The title screen drifts over a living Reach.
      stepWorld(world, STEP);
      return;
    }
    if (screen !== 'play') return;

    state.elapsed += STEP;
    state.sol = Math.floor(state.elapsed / SOL_SECONDS) + 1;
    stepWorld(world, STEP);

    const hit = stepShip(ship, input.direction(), STEP, world, state);
    if (hit === 'hit') {
      audio.hit();
      announce(`Hull hit. Hull ${Math.ceil(state.hull)}.`);
    }
    const refilled = stepRefill(ship, STEP, world, state);
    if (refilled === 'emergency') announce('Emergency fuel — the drift is beaten, for now.');

    const revealed = stepScan(state, world, STEP);
    if (revealed.length > 0) audio.signal();
    const found = checkDiscoveries(state, world, ship);
    if (found.length > 0) {
      if (found.some((s) => s.kind === 'beacon')) audio.gate();
      else audio.discover();
    }

    // The jump gate throws the skiff across the Reach.
    if (world.gate.online && Math.hypot(ship.x - world.gate.x, ship.y - world.gate.y) < GATE.r + 20) {
      ship.x = GATE.exitX;
      ship.y = GATE.exitY;
      ship.vx *= 0.4;
      ship.vy *= 0.4;
      ship.autopilot = null;
      audio.gate();
      announce('Jump gate — across the Reach in a blink.');
    }

    // Stranded: out of fuel, barely moving, nowhere to refill.
    const speed = Math.hypot(ship.vx, ship.vy);
    if (state.fuel <= 0 && speed < STRANDED_SPEED && !refillAt(ship, world)) {
      state.strandedFor += STEP;
      if (state.strandedFor > STRANDED_SECONDS) {
        endGame('Out of fuel and adrift, too far from any refill to be reached.');
        return;
      }
    } else {
      state.strandedFor = 0;
    }

    if (state.hull <= 0) {
      endGame('The hull gave out among the asteroids.');
      return;
    }
    if (surveyComplete(state, world)) completeGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP && (screen === 'title' || screen === 'play')) {
      step();
      accumulator -= STEP;
      if (screen !== 'title' && screen !== 'play') accumulator = 0;
    }
    if (screen !== 'title' && screen !== 'play') accumulator = 0;
    renderer.draw(world, state, ship, screen, cameraFor(), now / 1000);
  }

  // Leaving the tab pauses a running game rather than letting it drift unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play') {
      screen = 'paused';
      announce('Paused.');
    }
  });

  announce('Starward. Press Enter or click to launch the survey.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

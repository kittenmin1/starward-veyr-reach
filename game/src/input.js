// Starward: keyboard and mouse. One job: turn presses and clicks into actions the
// loop reads once per frame — thrust direction, and the edge-triggered commands.

export const ACTION_CONFIRM = 1;
export const ACTION_SCAN = 2;
export const ACTION_MAP = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

/** The keys held down, by code. */
const HELD = new Set();

/** Actions pressed since the last read. */
let queued = 0;

/** The last click on the canvas, in client pixels, or null. */
let click = null;

const THRUST_KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

function onKeyDown(event) {
  if (event.repeat) return;
  HELD.add(event.code);
  if (event.code === 'Enter' || event.code === 'Space') queued |= ACTION_CONFIRM;
  if (event.code === 'KeyE') queued |= ACTION_SCAN;
  if (event.code === 'KeyM') queued |= ACTION_MAP;
  if (event.code === 'KeyP' || event.code === 'Escape') queued |= ACTION_PAUSE;
  if (event.code === 'KeyU') queued |= ACTION_MUTE;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
    event.preventDefault();
  }
}

function onKeyUp(event) {
  HELD.delete(event.code);
}

function onBlur() {
  HELD.clear();
}

/** Listen on the window and the canvas. Call once. */
export function createInput(canvas) {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    click = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
  return {
    /** The thrust direction from the keys held, normalised, or [0, 0]. */
    direction() {
      let x = 0;
      let y = 0;
      for (const code of HELD) {
        const d = THRUST_KEYS[code];
        if (d) {
          x += d[0];
          y += d[1];
        }
      }
      if (x === 0 && y === 0) return [0, 0];
      const len = Math.hypot(x, y);
      return [x / len, y / len];
    },

    /** The actions pressed since the last read; reading clears them. */
    takeActions() {
      const out = queued;
      queued = 0;
      return out;
    },

    /** The last click, if any; reading clears it. */
    takeClick() {
      const out = click;
      click = null;
      return out;
    },

    /** Whether any thrust key is held right now. */
    thrusting() {
      return this.direction()[0] !== 0 || this.direction()[1] !== 0;
    },
  };
}

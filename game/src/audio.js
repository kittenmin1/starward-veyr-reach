// Starward: the sounds. One job: tiny synthesised blips — a scan ping, a discovery
// chime, a hull thud — made with the Web Audio API, no audio files, no network.

/** A sound board that stays silent until the player first interacts. */
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  return {
    /** Call from any user gesture so the browser allows sound. */
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    scan() {
      tone(880, 0.35, 'sine', 0.06);
      tone(1320, 0.3, 'sine', 0.04, 0.08);
    },
    discover() {
      tone(523, 0.25, 'triangle', 0.09);
      tone(659, 0.25, 'triangle', 0.09, 0.09);
      tone(784, 0.45, 'triangle', 0.09, 0.18);
    },
    signal() {
      tone(1046, 0.2, 'sine', 0.05);
    },
    hit() {
      tone(120, 0.25, 'sawtooth', 0.12);
    },
    gate() {
      tone(392, 0.3, 'sine', 0.07);
      tone(587, 0.4, 'sine', 0.07, 0.12);
      tone(880, 0.6, 'sine', 0.06, 0.24);
    },
    click() {
      tone(660, 0.08, 'square', 0.04);
    },
  };
}

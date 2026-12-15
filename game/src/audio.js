// Synthesized sound for Double Take: every effect is a few WebAudio
// oscillators, so the game ships no audio files and works fully offline.
// The context is created lazily on the first user gesture, as browsers ask.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** One soft note with a quick attack and a gentle decay. */
function note(freq, delay, duration, type = 'sine', volume = 0.16) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/** A bright two-note chime; pitch climbs with the player's streak. */
export function playFound(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  note(base, 0, 0.22, 'sine', 0.18);
  note(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  note(base * 2, 0.14, 0.36, 'triangle', 0.1);
}

/** A low, unmistakable "nope" for a wrong tap. */
export function playWrong() {
  note(196, 0, 0.2, 'square', 0.07);
  note(147, 0.09, 0.26, 'square', 0.07);
}

/** A shimmering arpeggio when a hint is spent. */
export function playHint() {
  [880, 1108, 1318, 1760].forEach((freq, i) => note(freq, i * 0.06, 0.32, 'triangle', 0.11));
}

/** A little fanfare for finishing a level. */
export function playLevelComplete() {
  [523, 659, 784, 1046].forEach((freq, i) => note(freq, i * 0.11, 0.42, 'triangle', 0.16));
  note(1318, 0.46, 0.7, 'sine', 0.14);
}

/** A descending sigh when the clock runs out. */
export function playGameOver() {
  [392, 330, 262, 196].forEach((freq, i) => note(freq, i * 0.16, 0.4, 'triangle', 0.13));
}

/** A soft tick for buttons and the final seconds of the timer. */
export function playTick() {
  note(1046, 0, 0.08, 'sine', 0.07);
}

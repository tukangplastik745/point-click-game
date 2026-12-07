// Tiny synthesized sounds (Web Audio, no audio files): soft pentatonic plucks
// in the spirit of a gamelan, a click, a chime for lighting the lantern.
let ctx = null;

function audio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function note(freq, when, dur, gain) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(when);
  osc.stop(when + dur + 0.05);
  // A faint metallic overtone, for a gamelan-like shimmer.
  const o2 = ac.createOscillator();
  const g2 = ac.createGain();
  o2.type = 'triangle';
  o2.frequency.value = freq * 2.76;
  g2.gain.setValueAtTime(0.0001, when);
  g2.gain.exponentialRampToValueAtTime(gain * 0.18, when + 0.01);
  g2.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.6);
  o2.connect(g2).connect(ac.destination);
  o2.start(when);
  o2.stop(when + dur);
}

// Slendro-ish pentatonic ladder (Hz).
const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3];

export function clickSound() {
  const ac = audio();
  if (!ac) return;
  note(660, ac.currentTime, 0.12, 0.08);
}

export function pickupSound() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  note(SCALE[2], t, 0.35, 0.12);
  note(SCALE[4], t + 0.09, 0.4, 0.12);
}

export function pourSound() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  note(SCALE[1], t, 0.3, 0.09);
  note(SCALE[2], t + 0.12, 0.3, 0.09);
  note(SCALE[3], t + 0.24, 0.45, 0.1);
}

export function lightSound() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  [0, 2, 3, 4, 5].forEach((i, k) => note(SCALE[i], t + k * 0.13, 0.9, 0.13));
}

export function softSound() {
  const ac = audio();
  if (!ac) return;
  note(SCALE[3], ac.currentTime, 0.5, 0.07);
}

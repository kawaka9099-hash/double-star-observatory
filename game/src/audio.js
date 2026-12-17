// audio.js — tiny WebAudio chimes, synthesized live. No audio files.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export function soundFound(combo = 1) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.22, 'sine', 0.14);
  tone(base * 1.5, 0.09, 0.3, 'sine', 0.12);
}

export function soundWrong() {
  tone(196, 0, 0.22, 'triangle', 0.1);
  tone(165, 0.1, 0.28, 'triangle', 0.09);
}

export function soundHint() {
  tone(880, 0, 0.18, 'sine', 0.08);
  tone(1175, 0.12, 0.24, 'sine', 0.08);
}

export function soundWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.42, 'sine', 0.13));
}

export function soundClick() {
  tone(520, 0, 0.08, 'triangle', 0.05);
}

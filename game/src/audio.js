// audio.js — every sound is synthesized with WebAudio: no audio files, no network.
// A short thump for hits, a metallic tick for blocks, a sweep for supers, a low
// boom for K.O., and soft blips for the menus. Silent until the first gesture.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch { ctx = null; }
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq0, freq1, dur, type, gain, when) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + (when || 0);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, freq1), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, gain, freq, when) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + (when || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = freq || 1200;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f); f.connect(g); g.connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  hit() { tone(180, 60, 0.12, 'triangle', 0.5); noise(0.08, 0.35, 900); },
  heavyHit() { tone(120, 40, 0.2, 'triangle', 0.65); noise(0.14, 0.5, 700); },
  block() { tone(900, 700, 0.05, 'square', 0.12); noise(0.04, 0.15, 4000); },
  whiff() { noise(0.07, 0.12, 2400); },
  jump() { tone(300, 520, 0.1, 'sine', 0.12); },
  super() { tone(220, 880, 0.35, 'sawtooth', 0.22); noise(0.3, 0.25, 1800); },
  ko() { tone(90, 28, 0.5, 'triangle', 0.8); noise(0.4, 0.6, 500); },
  round() { tone(520, 520, 0.09, 'square', 0.16); tone(780, 780, 0.14, 'square', 0.16, 0.1); },
  select() { tone(660, 660, 0.06, 'square', 0.14); },
  move() { tone(440, 440, 0.04, 'square', 0.08); },
  win() { tone(523, 523, 0.12, 'square', 0.16); tone(659, 659, 0.12, 'square', 0.16, 0.12); tone(784, 784, 0.24, 'square', 0.18, 0.24); },
};

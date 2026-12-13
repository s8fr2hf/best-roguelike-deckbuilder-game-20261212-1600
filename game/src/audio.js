// Procedural WebAudio SFX. No audio files, no network.
// Everything is oscillators + filtered noise, created lazily on the
// first user gesture so browsers never block us.

let ctx = null;
let master = null;
let muted = false;
let padNodes = null;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    return;
  }
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startPad();
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}
export function isMuted() {
  return muted;
}

function tone({ freq = 440, freq2 = null, type = 'sine', dur = 0.15, vol = 0.2, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freq2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.12, vol = 0.15, freq = 1200, q = 0.8, delay = 0, sweepTo = null }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// A slow, quiet garden pad: two detuned triangles through a lowpass,
// breathing with an LFO. Starts after the first gesture.
function startPad() {
  if (!ctx || padNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const notes = [196, 246.9, 293.7]; // G3 B3 D4
  const oscs = notes.map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i === 0 ? 'sine' : 'triangle';
    o.frequency.value = f;
    o.detune.value = i * 4 - 4;
    o.connect(filter);
    o.start();
    return o;
  });
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  filter.connect(gain).connect(master);
  padNodes = { oscs, lfo, gain };
}

export const sfx = {
  click() { tone({ freq: 660, freq2: 520, type: 'triangle', dur: 0.06, vol: 0.08 }); },
  card() { noise({ dur: 0.14, vol: 0.1, freq: 2400, sweepTo: 900 }); },
  draw() { noise({ dur: 0.08, vol: 0.05, freq: 3200, sweepTo: 1800 }); },
  hit() {
    noise({ dur: 0.1, vol: 0.22, freq: 700, sweepTo: 180 });
    tone({ freq: 150, freq2: 60, type: 'sine', dur: 0.14, vol: 0.25 });
  },
  bigHit() {
    noise({ dur: 0.22, vol: 0.3, freq: 500, sweepTo: 90 });
    tone({ freq: 110, freq2: 40, type: 'sine', dur: 0.3, vol: 0.35 });
  },
  block() {
    tone({ freq: 1180, type: 'square', dur: 0.07, vol: 0.05 });
    tone({ freq: 1760, type: 'square', dur: 0.1, vol: 0.04, delay: 0.03 });
  },
  hurt() { tone({ freq: 300, freq2: 140, type: 'sawtooth', dur: 0.16, vol: 0.12 }); },
  heal() {
    [523, 659, 784].forEach((f, i) =>
      tone({ freq: f, type: 'sine', dur: 0.22, vol: 0.1, delay: i * 0.07 }));
  },
  buff() {
    tone({ freq: 392, freq2: 784, type: 'triangle', dur: 0.2, vol: 0.12 });
  },
  debuff() {
    tone({ freq: 520, freq2: 220, type: 'triangle', dur: 0.24, vol: 0.12 });
  },
  coin() {
    tone({ freq: 1568, type: 'square', dur: 0.06, vol: 0.06 });
    tone({ freq: 2093, type: 'square', dur: 0.14, vol: 0.06, delay: 0.06 });
  },
  potion() {
    tone({ freq: 500, freq2: 980, type: 'sine', dur: 0.18, vol: 0.14 });
    noise({ dur: 0.18, vol: 0.05, freq: 900, sweepTo: 2400 });
  },
  death() {
    noise({ dur: 0.4, vol: 0.2, freq: 900, sweepTo: 120 });
    tone({ freq: 220, freq2: 55, type: 'triangle', dur: 0.45, vol: 0.18 });
  },
  victory() {
    [392, 523, 659, 784, 1047].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.34, vol: 0.14, delay: i * 0.11 }));
  },
  defeat() {
    [392, 370, 349, 262].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.4, vol: 0.13, delay: i * 0.17 }));
  },
  turn() { tone({ freq: 880, freq2: 660, type: 'sine', dur: 0.09, vol: 0.07 }); },
};

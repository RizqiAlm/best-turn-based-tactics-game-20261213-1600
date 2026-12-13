// TERRACE GUARD — WebAudio synth SFX. No samples, no network: every
// sound is oscillators + filtered noise. Lazy AudioContext, created on
// first use; every entry point is try/catch-wrapped so calling sfx()
// before a user gesture (or in a headless shot) never throws.

let ctx = null;
let master = null;
let muted = false;
let pluckStep = 0;

// Gamelan-flavoured pentatonic ladder (slendro-ish spacing, bright).
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

function ensureCtx() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  const AC = typeof window !== 'undefined' &&
    (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  // gentle limiter-ish squeeze so stacked hits never clip harshly
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 6;
  master.connect(comp); comp.connect(ctx.destination);
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// One oscillator note with pitch slide + exponential decay envelope.
function tone(freq, dur, opts = {}) {
  const t0 = ctx.currentTime + (opts.delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = opts.type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.slideTo), t0 + dur);
  }
  const vol = opts.vol == null ? 0.3 : opts.vol;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + (opts.attack || 0.008));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let node = osc;
  if (opts.filter) {
    const f = ctx.createBiquadFilter();
    f.type = opts.filterType || 'lowpass';
    f.frequency.setValueAtTime(opts.filter, t0);
    if (opts.filterTo) f.frequency.exponentialRampToValueAtTime(opts.filterTo, t0 + dur);
    f.Q.value = opts.q || 0.8;
    osc.connect(f); node = f;
  }
  node.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

// Filtered noise burst — water, whooshes, thuds' gritty top layer.
function noise(dur, opts = {}) {
  const t0 = ctx.currentTime + (opts.delay || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = opts.type || 'lowpass';
  filter.frequency.setValueAtTime(opts.freq || 1200, t0);
  if (opts.freqTo) filter.frequency.exponentialRampToValueAtTime(opts.freqTo, t0 + dur);
  filter.Q.value = opts.q || 0.7;
  const gain = ctx.createGain();
  const vol = opts.vol == null ? 0.25 : opts.vol;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + (opts.attack || 0.01));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0); src.stop(t0 + dur + 0.05);
}

// Gamelan pluck: fundamental + bright inharmonic partial, fast decay.
function pluck(freq, delay = 0, vol = 0.26) {
  tone(freq, 0.55, { delay, vol, type: 'sine' });
  tone(freq * 2.76, 0.22, { delay, vol: vol * 0.35, type: 'sine' });
  tone(freq * 5.4, 0.09, { delay, vol: vol * 0.12, type: 'triangle' });
}

// Buffalo bell: two detuned partials ringing long and mellow.
function bell(freq = 1567, delay = 0, vol = 0.2) {
  tone(freq, 0.9, { delay, vol, type: 'sine' });
  tone(freq * 1.5, 0.6, { delay, vol: vol * 0.5, type: 'sine' });
  tone(freq * 2.02, 0.35, { delay, vol: vol * 0.28, type: 'triangle' });
}

const SOUNDS = {
  // sluice water rushing down the terraces + droplet sparkle
  splash() {
    noise(0.7, { freq: 900, freqTo: 2600, vol: 0.34, attack: 0.05 });
    noise(0.45, { freq: 3200, freqTo: 1400, vol: 0.14, delay: 0.12, type: 'bandpass', q: 1.2 });
    [0.05, 0.16, 0.28].forEach((d, i) =>
      tone(900 + i * 260, 0.12, { delay: d, vol: 0.07, slideTo: 500 + i * 140 }));
  },
  // heavy shove: low thud, sliding grit
  push() {
    tone(140, 0.28, { vol: 0.5, slideTo: 62, type: 'sine' });
    noise(0.22, { freq: 700, freqTo: 220, vol: 0.3 });
  },
  // solid hit: crack + body thump
  hit() {
    noise(0.12, { freq: 2600, freqTo: 700, vol: 0.36, type: 'bandpass', q: 0.9 });
    tone(210, 0.2, { vol: 0.42, slideTo: 84, type: 'triangle' });
    tone(880, 0.07, { vol: 0.1, slideTo: 440, type: 'square', filter: 2400 });
  },
  // whiff: air whoosh sweeping down, no impact
  miss() {
    noise(0.32, { freq: 2400, freqTo: 480, vol: 0.2, type: 'bandpass', q: 2.2, attack: 0.04 });
  },
  // duck flock: two nasal pitch-dropping quacks
  quack() {
    [0, 0.17].forEach((d, i) => {
      tone(620 - i * 70, 0.15, {
        delay: d, vol: 0.3, slideTo: 300 - i * 40, type: 'sawtooth',
        filter: 1100, filterTo: 650, q: 3,
      });
    });
  },
  bell() { bell(1567, 0, 0.22); bell(1174, 0.14, 0.14); },
  // UI gamelan pluck, walking up the pentatonic ladder each press
  pluck() {
    pluck(PENTA[pluckStep % PENTA.length]);
    pluckStep++;
  },
  select() {
    pluck(PENTA[4], 0, 0.2);
    pluck(PENTA[6], 0.07, 0.16);
  },
  // harvest celebration: pentatonic climb + bells + water shimmer
  victory() {
    [0, 2, 4, 5, 7].forEach((n, i) => pluck(PENTA[n], i * 0.13, 0.28));
    bell(1567, 0.55, 0.2); bell(2093, 0.72, 0.16);
    noise(0.8, { freq: 2400, freqTo: 4200, vol: 0.06, delay: 0.3, type: 'highpass' });
  },
  // pests overrun the bund: slow descending line, dull bell
  defeat() {
    [4, 3, 1, 0].forEach((n, i) =>
      tone(PENTA[n] / 2, 0.6, { delay: i * 0.24, vol: 0.26, type: 'triangle' }));
    bell(784, 0.95, 0.14);
  },
  // SURGE full: rising rush into a bright pluck fanfare
  surge() {
    noise(0.55, { freq: 500, freqTo: 3400, vol: 0.22, attack: 0.08 });
    [0, 2, 4, 7].forEach((n, i) => pluck(PENTA[n], 0.1 + i * 0.09, 0.3));
    tone(261.6, 0.7, { delay: 0.1, vol: 0.16, slideTo: 523.25, type: 'triangle' });
  },
};

// Play a named effect. Unknown names and pre-gesture calls are no-ops.
export function sfx(name) {
  try {
    if (muted) return;
    const fn = SOUNDS[name];
    if (!fn) return;
    if (!ensureCtx()) return;
    fn();
  } catch (e) { /* audio must never break the game */ }
}

export function toggleMute() {
  muted = !muted;
  try {
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.03);
    }
  } catch (e) { /* keep the flag flip regardless */ }
  return muted;
}

export function isMuted() { return muted; }

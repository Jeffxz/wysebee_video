// Synthesizes an original, royalty-free background track for the full video.
// Usage: node scripts/make-music.mjs  →  public/music.wav
//
// 100 BPM, 4/4 → one bar = 2.4 s. Sections line up with the scenes in FullVideo:
//   bars 0–1   (0.0–4.8 s)   intro swell: pad + bells
//   bars 2–8   (4.8–21.6 s)  Scenes 1–2: pad + plucked arpeggio, hats from bar 5
//   bars 9–20  (21.6–50.4 s) "Meet Wysebee" onwards: kick, bass, full groove
//   bars 21–22 (50.4–55.2 s) breakdown under "More possibilities. Less risk."
//   bar 23+    (55.2 s–end)  logo reveal: sustained Cmaj9 + bells, fade out
import { writeFileSync, mkdirSync } from "node:fs";

const SR = 44100;
const DURATION = 66.1;
const N = Math.ceil(SR * DURATION);
const BPM = 100;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

const L = new Float32Array(N);
const R = new Float32Array(N);
const add = (i, l, r = l) => {
  if (i >= 0 && i < N) {
    L[i] += l;
    R[i] += r;
  }
};

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
// Am – F – C – G, two bars each.
const CHORDS = [
  { root: 45, notes: [57, 60, 64, 67] }, // Am7
  { root: 41, notes: [57, 60, 64, 65] }, // Fmaj7
  { root: 48, notes: [55, 60, 64, 67] }, // C
  { root: 43, notes: [55, 59, 62, 67] }, // G
];
const chordAt = (bar) => CHORDS[Math.floor(bar / 2) % 4];
const FINAL = { root: 36, notes: [55, 60, 62, 64, 71] }; // Cmaj9

// Deterministic noise.
let seed = 12345;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

// ---------- Pad: detuned saws through a one-pole low-pass ----------
const pad = (t0, dur, notes, gain, cutoff) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const atk = 0.8 * SR;
  const rel = 1.2 * SR;
  const a = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
  const voices = notes.flatMap((n) => [-0.08, 0.08].map((d) => ({ f: midi(n + d), ph: rnd() })));
  let yl = 0;
  let yr = 0;
  for (let i = 0; i < len + rel; i++) {
    const env = Math.min(1, i / atk) * (i > len ? Math.max(0, 1 - (i - len) / rel) : 1);
    let sl = 0;
    let sr = 0;
    voices.forEach((v, k) => {
      v.ph += v.f / SR;
      const saw = 2 * (v.ph % 1) - 1;
      if (k % 2) sr += saw;
      else sl += saw;
    });
    yl += a * (sl - yl);
    yr += a * (sr - yr);
    add(s0 + i, yl * env * gain, yr * env * gain);
  }
};

// ---------- Pluck (Karplus–Strong) ----------
const pluck = (t0, note, gain, pan) => {
  const f = midi(note);
  const period = Math.max(2, Math.round(SR / f));
  const buf = new Float32Array(period).map(() => rnd() * 2 - 1);
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(1.4 * SR);
  for (let i = 0; i < len; i++) {
    const j = i % period;
    const next = buf[(i + 1) % period];
    const out = buf[j];
    buf[j] = 0.5 * (out + next) * 0.996;
    const g = gain * Math.min(1, i / 40);
    add(s0 + i, out * g * (1 - pan), out * g * (1 + pan));
  }
};

// ---------- Bell: sine partials with long decay ----------
const bell = (t0, note, gain, pan = 0) => {
  const f = midi(note);
  const parts = [
    [1, 1, 2.2],
    [2.76, 0.35, 1.2],
    [5.4, 0.12, 0.6],
  ];
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(3 * SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let s = 0;
    for (const [m, amp, dec] of parts) s += amp * Math.sin(2 * Math.PI * f * m * t) * Math.exp(-t / dec);
    s *= gain * Math.min(1, i / 60);
    add(s0 + i, s * (1 - pan), s * (1 + pan));
  }
};

// ---------- Drums ----------
const kickTimes = [];
const kick = (t0, gain) => {
  kickTimes.push(t0);
  const s0 = Math.floor(t0 * SR);
  let ph = 0;
  for (let i = 0; i < 0.45 * SR; i++) {
    const t = i / SR;
    const f = 45 + 95 * Math.exp(-t / 0.035);
    ph += f / SR;
    const s = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.16) * gain;
    add(s0 + i, s);
  }
};
const hat = (t0, gain, pan) => {
  const s0 = Math.floor(t0 * SR);
  let prev = 0;
  for (let i = 0; i < 0.06 * SR; i++) {
    const n = rnd() * 2 - 1;
    const hp = n - prev; // crude high-pass
    prev = n;
    const s = hp * Math.exp(-i / SR / 0.018) * gain;
    add(s0 + i, s * (1 - pan), s * (1 + pan));
  }
};
const bass = (t0, dur, note, gain) => {
  const f = midi(note);
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const env = Math.min(1, i / 200) * Math.min(1, (len - i) / 800);
    const s = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * env * gain;
    add(s0 + i, s);
  }
};
// Reverse-cymbal style noise swell into a downbeat.
const swell = (tEnd, dur, gain) => {
  const s0 = Math.floor((tEnd - dur) * SR);
  const len = Math.floor(dur * SR);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const x = i / len;
    lp += 0.25 * (rnd() * 2 - 1 - lp);
    add(s0 + i, lp * x * x * gain, (rnd() * 2 - 1) * 0.3 * x * x * gain);
  }
};

// ---------- Arrangement ----------
const TOTAL_BARS = 23;
for (let bar = 0; bar < TOTAL_BARS; bar += 2) {
  const t = bar * BAR;
  const c = chordAt(bar);
  const full = bar >= 9 && bar < 21;
  pad(t, 2 * BAR, c.notes, bar < 2 ? 0.045 : full ? 0.045 : 0.055, full ? 2400 : 1600);
}
// Bells in the intro swell.
[0.2, 1.4, 2.6, 3.8].forEach((t, i) => bell(t, [76, 79, 81, 84][i], 0.05, i % 2 ? 0.4 : -0.4));

for (let bar = 2; bar < TOTAL_BARS; bar++) {
  const c = chordAt(bar);
  const arp = [c.notes[0] + 12, c.notes[1] + 12, c.notes[2] + 12, c.notes[3] + 12, c.notes[2] + 12, c.notes[1] + 12, c.notes[3] + 12, c.notes[2] + 12];
  for (let k = 0; k < 8; k++) {
    const t = bar * BAR + k * (BEAT / 2);
    pluck(t, arp[k], bar >= 9 && bar < 21 ? 0.16 : 0.15, k % 2 ? 0.35 : -0.35);
  }
  // Hats on the off-beats from bar 5.
  if (bar >= 5 && bar < 21) {
    for (let k = 0; k < 4; k++) hat(bar * BAR + k * BEAT + BEAT / 2, bar >= 9 ? 0.09 : 0.05, k % 2 ? 0.3 : -0.3);
  }
  // Kick + bass in the main section.
  if (bar >= 9 && bar < 21) {
    for (let k = 0; k < 4; k++) {
      kick(bar * BAR + k * BEAT, 0.55);
      bass(bar * BAR + k * BEAT, BEAT * 0.9, c.root, 0.16);
    }
  }
}
swell(9 * BAR, 2.0, 0.12); // lift into "Meet Wysebee"
swell(23 * BAR, 2.0, 0.1); // lift into the logo reveal

// Logo reveal: sustained Cmaj9 + bells, to the end.
const tFinal = 23 * BAR;
pad(tFinal, DURATION - tFinal - 1.0, FINAL.notes, 0.05, 1800);
// Long, decaying low C under the logo (a flat bass note would cut off abruptly).
{
  const f = midi(FINAL.root);
  const s0 = Math.floor(tFinal * SR);
  for (let i = 0; i < 7 * SR; i++) {
    const t = i / SR;
    add(s0 + i, Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 1.6) * Math.min(1, i / 200) * 0.14);
  }
}
kick(tFinal, 0.5);
[0, 0.3, 0.6, 1.2].forEach((d, i) => bell(tFinal + d, [72, 76, 79, 84][i], 0.06, i % 2 ? 0.3 : -0.3));

// ---------- Sidechain duck the non-kick bed on each kick ----------
// (Applied to the whole mix except a short window, which is close enough for a gentle pump.)
const duck = new Float32Array(N).fill(1);
for (const t of kickTimes) {
  const s0 = Math.floor(t * SR);
  for (let i = 0; i < 0.3 * SR; i++) {
    const g = 1 - 0.3 * Math.exp(-i / SR / 0.09);
    if (s0 + i < N) duck[s0 + i] = Math.min(duck[s0 + i], g);
  }
}

// ---------- Master: duck, fade, soft clip, normalise ----------
let peak = 0;
const fadeOut = 3.0 * SR;
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, i / (0.3 * SR)) * Math.min(1, (N - i) / fadeOut);
  // Don't duck the kick itself much: the kick is short and loud, so the duck mainly shapes the tails.
  L[i] = Math.tanh(L[i] * duck[i] * 1.6) * fade;
  R[i] = Math.tanh(R[i] * duck[i] * 1.6) * fade;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.89 / peak; // ≈ -1 dBFS

// ---------- Write 16-bit stereo WAV ----------
const data = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), i * 4);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), i * 4 + 2);
}
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);
mkdirSync(new URL("../public/", import.meta.url), { recursive: true });
writeFileSync(new URL("../public/music.wav", import.meta.url), Buffer.concat([header, data]));
console.log(`Wrote public/music.wav (${DURATION}s, peak normalised)`);

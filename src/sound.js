// Small synthesized sounds, so there is nothing to download.
let ac, out, noise, band;
export const sound = { on: true, music: true };
export function wake() {
  if (!sound.on) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const limit = ac.createDynamicsCompressor();
      out = ac.createGain(); out.gain.value = 0.5; out.connect(limit); limit.connect(ac.destination);
      band = ac.createGain(); band.gain.value = 0; band.connect(out);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch { ac = null; }
}
export function hush() { try { ac?.suspend().catch(() => {}); } catch { /* fine */ } }

function tone(from, to, len, { type = 'square', vol = 0.1, at = 0 } = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
function burst(freq, len, vol) {
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; s.playbackRate.value = 0.8 + Math.random() * 0.4; f.type = 'lowpass';
  f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len);
}
const tune = (notes, gap, vol = 0.09, type = 'triangle') => notes.forEach((n, i) => n && tone(n, n * 0.995, gap * 1.8, { type, vol, at: i * gap }));
const plays = {
  shot: () => tone(1250, 420, 0.08, { vol: 0.035 }),
  goal: () => tune([740, 932, 1109, 1480, 1865], 0.08, 0.13),
  zap: () => { tone(1900, 300, 0.16, { type: 'sawtooth', vol: 0.03 }); tone(950, 220, 0.16, { type: 'sine', vol: 0.05 }); },
  missile: () => tone(180, 520, 0.35, { type: 'triangle', vol: 0.06 }),
  blast: () => burst(1300, 0.35, 0.28),
  bubble: () => tune([1480, 1865], 0.07, 0.07, 'sine'),
  power: (e) => tune([622, 831, 988, 1245].slice(0, e.level ? 2 + e.level : 4), 0.07, 0.14),
  bolt: () => tone(520, 190, 0.16, { type: 'sawtooth', vol: 0.03 }),
  dive: () => tone(980, 260, 0.75, { type: 'triangle', vol: 0.05 }),
  dent: () => tone(300, 620, 0.09, { vol: 0.07 }),
  boom: (e) => { burst(e.kind === 'carrier' ? 1500 : 2600, e.kind === 'carrier' ? 0.4 : 0.2, 0.3); tone({ drone: 700, raider: 560, carrier: 420, pod: 900 }[e.kind] || 520, 110, 0.18, { vol: 0.07 }); },
  crash: () => { burst(900, 1.1, 0.6); tone(240, 40, 0.9, { type: 'sawtooth', vol: 0.12 }); },
  beam: () => { for (let i = 0; i < 9; i++) tone(260 + i * 22, 460 + i * 22, 0.3, { type: 'sine', vol: 0.09, at: i * 0.3 }); },
  snared: () => tune([740, 622, 554, 494, 415, 370], 0.16, 0.12),
  freed: () => tune([494, 622, 740, 988], 0.09, 0.12),
  twin: () => tune([740, 988, 1245, 1480], 0.08, 0.13),
  flinch: () => { for (let i = 0; i < 5; i++) tone(1500 - i * 130, 900 - i * 90, 0.07, { type: 'triangle', vol: 0.06, at: 0.08 + i * 0.045 }); },
  lamp: () => tune([831, 988, 1245, 1661], 0.1, 0.12, 'sine'),
  flare: () => { burst(5000, 0.9, 0.3); tune([415, 622, 831, 1245, 1661], 0.05, 0.14); tone(120, 900, 0.6, { type: 'sine', vol: 0.16 }); },
  clang: () => tone(2300, 1900, 0.06, { type: 'triangle', vol: 0.06 }),
  crack: () => { burst(4200, 0.2, 0.2); tone(1400, 300, 0.2, { vol: 0.06 }); },
  split: () => { tone(500, 1100, 0.12, { vol: 0.05 }); tone(620, 1400, 0.12, { vol: 0.05, at: 0.06 }); },
  giant: () => { for (let i = 0; i < 3; i++) tone(150 - i * 18, 58, 0.7, { type: 'sawtooth', vol: 0.12, at: i * 0.5 }); },
  giantdown: () => { burst(700, 1.8, 0.7); tune([370, 494, 554, 740, 988, 1109, 1480], 0.11, 0.14); },
  life: () => tune([988, 1245, 988, 1480], 0.09, 0.12),
  clear: () => tune([554, 740, 831, 1109], 0.1),
  parade: (e) => tune(e.all ? [554, 740, 831, 1109, 831, 1109, 1480, 1661] : [554, 740, 831, 1109], 0.11, 0.12),
  start: () => tune([370, 554, 494, 740, 622, 831, 740, 1109], 0.13, 0.12),
  over: () => tune([554, 494, 415, 370, 0, 277], 0.19, 0.12),
};
// ---------- music: a small band that plays faster and fuller as the swarm thins out ----------
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const SONG = { // root notes, then the notes the lead picks from, one bar each
  swarm: [[42, [66, 69, 73, 78]], [38, [66, 69, 74, 78]], [45, [64, 69, 73, 76]], [40, [64, 68, 71, 76]],
    [42, [66, 69, 73, 81]], [38, [66, 69, 74, 81]], [47, [66, 71, 74, 78]], [49, [65, 68, 73, 77]]],
  giant: [[30, [54, 57, 60, 63]], [30, [54, 57, 60, 66]], [33, [57, 60, 63, 66]], [29, [53, 56, 59, 65]]],
  parade: [[45, [69, 73, 76, 81]], [42, [69, 73, 78, 81]], [38, [69, 74, 78, 81]], [40, [68, 71, 76, 80]]],
};
const LEAD = [0, 2, 1, 3, 2, 1, 3, 2, 0, 3, 1, 2, 3, 1, 2, 1];
let beat = 0, due = 0, tuneNow = '';
function note(n, t, len, type, vol) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = hz(n);
  g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(band); o.start(t); o.stop(t + len + 0.02);
}
function tick(t, freq, len, vol) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = freq > 2000 ? 'highpass' : 'lowpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f).connect(g).connect(band); s.start(t, Math.random() * 0.5); s.stop(t + len);
}
export const tempo = (energy) => 100 + 62 * energy;
// call every frame. name: 'swarm', 'parade' or '' for silence. energy: 0 calm to 1 frantic
export function music(name, energy = 0) {
  if (!ac || ac.state !== 'running') return;
  if (!sound.on || !sound.music) name = '';
  const now = ac.currentTime;
  if (name !== tuneNow) {
    tuneNow = name; beat = 0; due = now + 0.05;
    band.gain.cancelScheduledValues(now); band.gain.setTargetAtTime(name ? 1.8 : 0, now, name ? 0.05 : 0.12);
  }
  if (!name) return;
  if (due < now - 0.1) due = now + 0.02;
  while (due < now + 0.12) {
    const song = SONG[name], [root, lead] = song[(beat >> 4) % song.length], i = beat % 16, len = 15 / tempo(energy);
    if (i % 2 === 0) note(root + (i % 8 === 6 ? 12 : 0), due, len * 1.7, 'triangle', 0.17);
    if (i % (energy > 0.35 || name === 'parade' ? 1 : 2) === 0) note(lead[LEAD[i]], due, len * 1.6, 'square', 0.022 + 0.01 * energy);
    if (i % 8 === 0) tick(due, 170, 0.13, 0.5);
    if (i % 8 === 4 && energy > 0.2) tick(due, 2400, 0.1, 0.07);
    if (energy > 0.6 && i % 2) tick(due, 7000, 0.035, 0.05);
    beat++; due += len;
  }
}

export function play(e) {
  if (!sound.on || !ac || ac.state !== 'running') return;
  try { plays[e.e]?.(e); } catch { /* a missed sound never stops the game */ }
}

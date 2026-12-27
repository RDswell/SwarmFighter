// Small synthesized sounds, so there is nothing to download.
let ac, out, noise;
export const sound = { on: true };
export function wake() {
  if (!sound.on) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const limit = ac.createDynamicsCompressor();
      out = ac.createGain(); out.gain.value = 0.5; out.connect(limit); limit.connect(ac.destination);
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
  zap: () => { tone(1900, 300, 0.16, { type: 'sawtooth', vol: 0.03 }); tone(950, 220, 0.16, { type: 'sine', vol: 0.05 }); },
  missile: () => tone(180, 520, 0.35, { type: 'triangle', vol: 0.06 }),
  blast: () => burst(1300, 0.35, 0.28),
  bubble: () => tune([1480, 1865], 0.07, 0.07, 'sine'),
  power: (e) => tune([622, 831, 988, 1245].slice(0, e.level ? 2 + e.level : 4), 0.07, 0.14),
  bolt: () => tone(520, 190, 0.16, { type: 'sawtooth', vol: 0.03 }),
  dive: () => tone(980, 260, 0.75, { type: 'triangle', vol: 0.05 }),
  dent: () => tone(300, 620, 0.09, { vol: 0.07 }),
  boom: (e) => { burst(e.kind === 'queen' ? 1500 : 2600, e.kind === 'queen' ? 0.4 : 0.2, 0.3); tone({ mite: 700, moth: 560, queen: 420 }[e.kind], 110, 0.18, { vol: 0.07 }); },
  crash: () => { burst(900, 1.1, 0.6); tone(240, 40, 0.9, { type: 'sawtooth', vol: 0.12 }); },
  beam: () => { for (let i = 0; i < 9; i++) tone(260 + i * 22, 460 + i * 22, 0.3, { type: 'sine', vol: 0.09, at: i * 0.3 }); },
  snared: () => tune([740, 622, 554, 494, 415, 370], 0.16, 0.12),
  freed: () => tune([494, 622, 740, 988], 0.09, 0.12),
  twin: () => tune([740, 988, 1245, 1480], 0.08, 0.13),
  life: () => tune([988, 1245, 988, 1480], 0.09, 0.12),
  clear: () => tune([554, 740, 831, 1109], 0.1),
  parade: (e) => tune(e.all ? [554, 740, 831, 1109, 831, 1109, 1480, 1661] : [554, 740, 831, 1109], 0.11, 0.12),
  start: () => tune([370, 554, 494, 740, 622, 831, 740, 1109], 0.13, 0.12),
  over: () => tune([554, 494, 415, 370, 0, 277], 0.19, 0.12),
};
export function play(e) {
  if (!sound.on || !ac || ac.state !== 'running') return;
  try { plays[e.e]?.(e); } catch { /* a missed sound never stops the game */ }
}

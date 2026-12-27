// Every picture is drawn here with code. Sprites are painted once at screen sharpness, then stamped.
import { W, LAMP, SHIELD, glowOf, giantLeft } from './sim.js';
const TAU = Math.PI * 2;

// sky top, sky middle, horizon glow, planet, far hills
export const SKIES = [
  ['#04232b', '#0a5358', '#ffb48a', '#07262c', '#0d3f45'],
  ['#260b33', '#7a1f56', '#ffb56b', '#230a2c', '#4a1546'],
  ['#0b1445', '#2b3f9b', '#ff9fb4', '#0b1238', '#1c2a72'],
  ['#3a0d16', '#a33a2c', '#ffd98a', '#300a14', '#621b20'],
];
export const COLORS = { mite: '#ff7a5c', moth: '#ffc2dc', queen: '#ffd75e', ship: '#f6fff4', bolt: '#fff3b8', beam: '#ffe08a',
  beetle: '#7fd6e8', splitter: '#ffb14d', mitelet: '#ffb14d', wisp: '#b9c8ff', ember: '#ff5130', mother: '#ff9ed0', wormhead: '#9be564', worm: '#9be564', lantern: '#ffcf5a', orb: '#ffcf5a',
  side: '#8ff5ec', spread: '#ffe08a', laser: '#c9b3ff', missile: '#ffb0c8', points: '#ffffff' };

let S = 2, sprites = {}, glows = {};
function sheet(size, paint) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(size * S);
  const x = c.getContext('2d');
  x.scale(S, S); x.translate(size / 2, size / 2);
  paint(x);
  return { c, size };
}
const oval = (x, cx, cy, rx, ry, a = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, TAU); x.fill(); };
const both = (x, f) => { for (const m of [1, -1]) { x.save(); x.scale(m, 1); f(); x.restore(); } };
function eyes(x, y, gap, r) {
  both(x, () => { x.fillStyle = '#2a0f1c'; oval(x, gap, y, r, r * 1.15); x.fillStyle = '#fff'; oval(x, gap - r * 0.25, y - r * 0.4, r * 0.38, r * 0.38); });
}
// all of them face down, towards you
const paint = {
  mite(x, o) {
    both(x, () => {
      x.fillStyle = 'rgba(255,214,190,.85)'; oval(x, 8, -4, 7.5, 3.6, -0.7 + o * 0.8);
      x.strokeStyle = '#8f2437'; x.lineWidth = 1.5; x.lineCap = 'round';
      x.beginPath(); x.moveTo(3, 8); x.quadraticCurveTo(6, 12, 8, 11); x.stroke();
    });
    x.fillStyle = '#d5404a'; oval(x, 0, 0, 7.5, 9);
    x.fillStyle = '#ff7a5c'; oval(x, 0, -1.5, 6.6, 7);
    x.fillStyle = '#ffe2a8'; oval(x, 0, -5, 3.6, 3);
    x.fillStyle = '#8f2437'; x.fillRect(-0.6, -8, 1.2, 9);
    eyes(x, 5, 3.4, 2.2);
  },
  moth(x, o) {
    x.save(); x.scale(1 - o * 0.42, 1);
    both(x, () => {
      x.fillStyle = '#c94f96'; x.beginPath(); x.moveTo(2, -2); x.bezierCurveTo(8, -14, 18, -12, 15, -2); x.bezierCurveTo(14, 3, 6, 4, 2, 3); x.fill();
      x.fillStyle = '#ffc2dc'; x.beginPath(); x.moveTo(2, -1); x.bezierCurveTo(7, -10, 15, -9, 12.6, -2); x.bezierCurveTo(11, 1, 6, 2, 2, 2); x.fill();
      x.fillStyle = '#e983b8'; x.beginPath(); x.moveTo(2, 1); x.bezierCurveTo(12, 1, 13, 9, 9, 11); x.bezierCurveTo(5, 11, 3, 6, 2, 4); x.fill();
      x.fillStyle = '#5d1a56'; oval(x, 9.4, -4.4, 2.3, 2.3); x.fillStyle = '#fff'; oval(x, 9, -5, 0.9, 0.9);
    });
    x.restore();
    both(x, () => { x.strokeStyle = '#ffe9f3'; x.lineWidth = 1.3; x.lineCap = 'round'; x.beginPath(); x.moveTo(1.5, 8); x.quadraticCurveTo(3, 13, 7, 13); x.stroke(); });
    x.fillStyle = '#fff0f6'; oval(x, 0, 0, 3.6, 9); x.fillStyle = '#d977ab'; oval(x, 0, -5, 2.6, 2.6);
    eyes(x, 6, 2.3, 1.7);
  },
  queen(x, o) {
    x.save(); x.scale(1 - o * 0.25, 1);
    both(x, () => {
      x.fillStyle = '#6f2bb0'; x.beginPath(); x.moveTo(3, -4); x.bezierCurveTo(10, -20, 24, -14, 20, 0); x.lineTo(15, -1); x.lineTo(16, 7); x.lineTo(10, 4); x.lineTo(8, 11); x.bezierCurveTo(5, 8, 3, 6, 3, 2); x.fill();
      x.fillStyle = '#b678ff'; x.beginPath(); x.moveTo(4, -3); x.bezierCurveTo(9, -14, 19, -11, 16, -3); x.bezierCurveTo(12, 1, 7, 2, 4, 1); x.fill();
      x.fillStyle = '#ffe9a6'; oval(x, 12, -6, 2.4, 2.4);
    });
    x.restore();
    x.fillStyle = '#e09a1f'; oval(x, 0, 0, 7, 11.5);
    x.fillStyle = '#ffd75e'; oval(x, 0, -1, 5.8, 9.6);
    x.fillStyle = '#b86a14'; for (const y of [-7, -3, 1]) x.fillRect(-4.6, y, 9.2, 1.4);
    x.fillStyle = '#fff6cf'; x.beginPath(); x.moveTo(-7, 9); x.lineTo(-7, 16); x.lineTo(-3, 12.5); x.lineTo(0, 17); x.lineTo(3, 12.5); x.lineTo(7, 16); x.lineTo(7, 9); x.closePath(); x.fill();
    eyes(x, 6.4, 3.6, 2.4);
  },
  beetle(x, o) {
    both(x, () => { x.strokeStyle = '#123c52'; x.lineWidth = 1.8; x.lineCap = 'round'; for (const y of [-6, 0, 5]) { x.beginPath(); x.moveTo(6, y); x.lineTo(12 + o * 1.5, y - 3 + o * 2); x.stroke(); } });
    x.fillStyle = '#0f5570'; oval(x, 0, -2, 9.5, 10.5);
    x.fillStyle = '#2fa3bd'; oval(x, -4, -3, 5, 9); oval(x, 4, -3, 5, 9);
    x.fillStyle = '#0f5570'; x.fillRect(-0.7, -12, 1.4, 18); x.fillStyle = '#bdf3ff'; oval(x, -5, -6, 1.6, 2.6);
    x.fillStyle = '#123c52'; oval(x, 0, 7, 6, 4.4); eyes(x, 7, 3, 1.9);
  },
  splitter(x, o) {
    paint.mite(x, o);
    x.fillStyle = '#ffd24d'; oval(x, 0, -1.5, 6.6, 7); x.fillStyle = '#e0562a'; x.fillRect(-6, -5, 12, 2.4); x.fillRect(-6.4, -0.6, 12.8, 2.4);
    x.strokeStyle = '#fff6cf'; x.lineWidth = 1.5; x.setLineDash([2, 1.6]); x.beginPath(); x.moveTo(0, -9); x.lineTo(0, 3); x.stroke(); x.setLineDash([]);
    eyes(x, 5, 3.4, 2.2);
  },
  mitelet(x, o) { x.scale(0.66, 0.66); paint.splitter(x, o); },
  wisp(x, o) {
    x.fillStyle = '#6f86ff'; x.beginPath(); x.moveTo(-9, 3); x.bezierCurveTo(-13, -6, -8, -10 - o * 3, -5, -16); x.bezierCurveTo(-3, -11, 0, -12, 1, -18 + o * 3); x.bezierCurveTo(5, -12, 7, -11, 8, -14 - o * 2); x.bezierCurveTo(11, -7, 12, -2, 9, 3); x.bezierCurveTo(7, 12, -7, 12, -9, 3); x.fill();
    x.fillStyle = '#b9c8ff'; oval(x, 0, 1, 7, 8); x.fillStyle = '#f3f6ff'; oval(x, 0, 2, 4.6, 5.6);
    eyes(x, 2, 2.8, 1.9); x.strokeStyle = '#2a0f1c'; x.lineWidth = 1.1; x.beginPath(); x.arc(0, 5, 1.6, 0.2, 2.9); x.stroke();
  },
  ember(x, o) {
    both(x, () => { x.fillStyle = '#ff9a4a'; x.beginPath(); x.moveTo(4, -3); x.lineTo(15 - o * 3, -10); x.lineTo(13 - o * 2, -3); x.lineTo(16 - o * 4, 2); x.lineTo(5, 4); x.fill(); });
    x.fillStyle = '#ffb14d'; oval(x, 0, 0, 10, 11); x.fillStyle = '#3a0c16'; oval(x, 0, 0, 8.4, 9.4);
    x.strokeStyle = '#ff7a2c'; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(-5, -5); x.lineTo(-1, -2); x.lineTo(-3, 2); x.moveTo(4, -7); x.lineTo(2, -2); x.lineTo(6, 1); x.stroke();
    x.fillStyle = '#ffd24d'; both(x, () => oval(x, 3.2, 5, 2.4, 1.8)); x.fillStyle = '#3a0c16'; both(x, () => oval(x, 3, 5.3, 1, 1.2));
  },
  mother(x, o) {
    x.save(); x.scale(1 - o * 0.22, 1);
    both(x, () => {
      x.fillStyle = '#8b2f8f'; x.beginPath(); x.moveTo(8, -10); x.bezierCurveTo(20, -52, 72, -46, 64, -8); x.bezierCurveTo(60, 12, 30, 14, 8, 8); x.fill();
      x.fillStyle = '#ff9ed0'; x.beginPath(); x.moveTo(9, -8); x.bezierCurveTo(22, -42, 62, -38, 55, -9); x.bezierCurveTo(50, 6, 28, 8, 9, 5); x.fill();
      x.fillStyle = '#c34fa6'; x.beginPath(); x.moveTo(8, 4); x.bezierCurveTo(44, 4, 50, 34, 34, 42); x.bezierCurveTo(20, 42, 12, 24, 8, 14); x.fill();
      x.fillStyle = '#ffd9ec'; oval(x, 25, 24, 7, 8); x.fillStyle = '#8b2f8f'; oval(x, 25, 24, 3, 4);
      x.fillStyle = '#fff3b8'; oval(x, 40, -18, 12, 12); x.fillStyle = '#4a1057'; oval(x, 40, -18, 8, 8); x.fillStyle = '#fff'; oval(x, 37, -21, 2.8, 2.8);
      x.strokeStyle = '#ffd9ec'; x.lineWidth = 1.6; for (const k of [-34, -22]) { x.beginPath(); x.moveTo(12, -6); x.lineTo(24, k); x.stroke(); }
    });
    x.restore();
    both(x, () => { x.strokeStyle = '#ffe9f3'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(4, 30); x.quadraticCurveTo(10, 48, 24, 46); x.stroke(); });
    x.fillStyle = '#fff0f6'; oval(x, 0, 0, 13, 33); x.fillStyle = '#e983b8'; for (const y of [-24, -14, -4]) oval(x, 0, y, 10 - Math.abs(y + 10) * 0.12, 3);
    x.fillStyle = '#ffd75e'; x.beginPath(); x.moveTo(-9, 9); x.lineTo(-11, 1); x.lineTo(-4, 5); x.lineTo(0, -2); x.lineTo(4, 5); x.lineTo(11, 1); x.lineTo(9, 9); x.fill();
    eyes(x, 18, 6, 4.6);
  },
  worm(x, o) {
    both(x, () => { x.fillStyle = '#2c6b3a'; x.beginPath(); x.moveTo(9, -4); x.lineTo(18 + o * 2, 0); x.lineTo(9, 5); x.fill(); });
    x.fillStyle = '#2f8f4a'; oval(x, 0, 0, 13, 13); x.fillStyle = '#9be564'; oval(x, 0, -1, 10, 10); x.fillStyle = '#e8ffc2'; oval(x, -3, -5, 3.6, 2.6);
    x.fillStyle = '#2f8f4a'; oval(x, 0, 2, 4, 4);
  },
  wormhead(x, o) {
    both(x, () => { x.fillStyle = '#fff6cf'; x.beginPath(); x.moveTo(5, 14); x.quadraticCurveTo(16 + o * 3, 18, 8, 28); x.quadraticCurveTo(9, 20, 2, 18); x.fill(); x.strokeStyle = '#2c6b3a'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(9, -12); x.quadraticCurveTo(20, -20, 24, -13); x.stroke(); });
    x.fillStyle = '#2f8f4a'; oval(x, 0, 0, 19, 19); x.fillStyle = '#9be564'; oval(x, 0, -2, 15.5, 15); x.fillStyle = '#e8ffc2'; oval(x, -5, -10, 5, 3);
    eyes(x, 5, 7, 4.6); x.fillStyle = '#2f8f4a'; both(x, () => { x.save(); x.translate(7, -1); x.rotate(0.35); x.fillRect(-6, -1.6, 12, 3.2); x.restore(); });
  },
  lantern(x, o) {
    x.strokeStyle = '#7a4a12'; x.lineWidth = 4; x.beginPath(); x.arc(0, -36, 9, 0, TAU); x.stroke();
    x.fillStyle = '#7a4a12'; x.beginPath(); x.moveTo(-14, -34); x.lineTo(14, -34); x.lineTo(28, -22); x.lineTo(-28, -22); x.fill();
    const gr = x.createRadialGradient(0, 4, 2, 0, 4, 32); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.5, '#ffd75e'); gr.addColorStop(1, '#f08a24');
    x.fillStyle = gr; x.beginPath(); x.moveTo(-25, -22); x.bezierCurveTo(-36, 0, -32, 22, -20, 28); x.lineTo(20, 28); x.bezierCurveTo(32, 22, 36, 0, 25, -22); x.fill();
    x.strokeStyle = '#a8591688'; x.lineWidth = 2.5; both(x, () => { x.beginPath(); x.moveTo(9, -22); x.bezierCurveTo(14, 0, 13, 18, 8, 28); x.stroke(); });
    x.fillStyle = '#7a4a12'; x.fillRect(-22, 27, 44, 8); both(x, () => { x.beginPath(); x.moveTo(14, 35); x.lineTo(20, 46 - o * 3); x.lineTo(22, 35); x.fill(); });
    eyes(x, 2, 10, 5.4); x.fillStyle = '#5a1a0c'; x.beginPath(); x.moveTo(-10, 13); x.quadraticCurveTo(0, 24 + o * 3, 10, 13); x.quadraticCurveTo(0, 17, -10, 13); x.fill();
  },
  orb(x, o) { x.fillStyle = '#7a4a12'; oval(x, 0, 0, 13, 13); x.fillStyle = '#ffb84a'; oval(x, 0, 0, 10, 10); x.fillStyle = '#fff3b8'; oval(x, 0, 0, 5 + o * 2, 5 + o * 2); },
  ship_fork(x) {
    both(x, () => {
      x.fillStyle = '#5a2b8f'; x.beginPath(); x.moveTo(2, 0); x.lineTo(15, 6); x.lineTo(14, 12); x.lineTo(2, 10); x.fill();
      x.fillStyle = '#f6fff4'; x.beginPath(); x.moveTo(6, -17); x.quadraticCurveTo(9.5, -8, 9, 9); x.lineTo(3.2, 9); x.quadraticCurveTo(2.6, -8, 6, -17); x.fill();
      x.fillStyle = '#b678ff'; x.fillRect(4.6, -3, 2.8, 8); x.fillStyle = '#ffd75e'; oval(x, 14, 8, 2, 3.4);
    });
    x.fillStyle = '#d8ccf0'; oval(x, 0, 4, 4, 8); x.fillStyle = '#3b1766'; oval(x, 0, 1, 2.4, 3.6); x.fillStyle = '#d9b8ff'; oval(x, -0.6, 0, 1, 1.8);
  },
  ship_lance(x) {
    both(x, () => {
      x.fillStyle = '#a02c43'; x.beginPath(); x.moveTo(3, 0); x.lineTo(11, 12); x.lineTo(7, 14); x.lineTo(2, 9); x.fill();
      x.fillStyle = '#ffd75e'; x.beginPath(); x.moveTo(4, 5); x.lineTo(15, 2); x.lineTo(11, 8); x.lineTo(4, 9); x.fill();
    });
    x.fillStyle = '#ffe9d2'; x.beginPath(); x.moveTo(0, -21); x.lineTo(4.6, -5); x.lineTo(4.4, 12); x.lineTo(-4.4, 12); x.lineTo(-4.6, -5); x.fill();
    x.fillStyle = '#ff7a5c'; x.beginPath(); x.moveTo(0, -21); x.lineTo(2.6, -12); x.lineTo(-2.6, -12); x.fill(); x.fillRect(-4.5, 7, 9, 2.6);
    x.fillStyle = '#5a1420'; oval(x, 0, -1, 2.4, 4.6); x.fillStyle = '#ffc2b0'; oval(x, -0.6, -2.4, 1, 2.2);
  },
  ship_ripple(x) {
    both(x, () => {
      x.fillStyle = '#1f6b45'; x.beginPath(); x.moveTo(2, -6); x.bezierCurveTo(18, -10, 19, 6, 9, 13); x.bezierCurveTo(12, 5, 8, 2, 2, 6); x.fill();
      x.fillStyle = '#9be564'; x.beginPath(); x.moveTo(3, -4); x.bezierCurveTo(14, -7, 15, 3, 10, 8); x.bezierCurveTo(11, 1, 8, -1, 3, 2); x.fill();
    });
    x.fillStyle = '#f6fff4'; x.beginPath(); x.moveTo(0, -15); x.bezierCurveTo(9, -8, 7, 6, 0, 13); x.bezierCurveTo(-7, 6, -9, -8, 0, -15); x.fill();
    x.fillStyle = '#14513a'; oval(x, 0, -3, 3, 4.6); x.fillStyle = '#c9ffb0'; oval(x, -0.8, -4.4, 1.2, 2.2);
  },
  ship_dart(x) { // faces up
    both(x, () => {
      x.fillStyle = '#1b8f9c'; x.beginPath(); x.moveTo(3, -2); x.lineTo(14, 9); x.lineTo(13, 13); x.lineTo(3, 9); x.fill();
      x.fillStyle = '#ff7a5c'; x.beginPath(); x.moveTo(10.5, 5.5); x.lineTo(14, 9); x.lineTo(13, 13); x.lineTo(9.5, 11.6); x.fill();
      x.fillStyle = '#f6fff4'; x.fillRect(8, -1, 1.8, 7);
    });
    x.fillStyle = '#cfe6dc'; x.beginPath(); x.moveTo(0, -17); x.bezierCurveTo(6, -8, 6, 4, 4, 12); x.lineTo(-4, 12); x.bezierCurveTo(-6, 4, -6, -8, 0, -17); x.fill();
    x.fillStyle = '#f6fff4'; x.beginPath(); x.moveTo(0, -17); x.bezierCurveTo(1, -8, 1, 4, 0, 12); x.lineTo(-4, 12); x.bezierCurveTo(-6, 4, -6, -8, 0, -17); x.fill();
    x.fillStyle = '#0d5b66'; oval(x, 0, -3, 2.7, 5); x.fillStyle = '#7fe9ea'; oval(x, -0.6, -4.4, 1.3, 2.6);
  },
};
export function prepare(scale) {
  if (scale === S && sprites.ship_dart) return;
  S = scale; sprites = {}; glows = {};
  for (const k of Object.keys(paint)) {
    if (k.startsWith('ship_')) { sprites[k] = sheet(44, paint[k]); continue; }
    const z = { mother: 152, lantern: 112, wormhead: 68 }[k] || 52;
    sprites[k] = [0, 0.33, 0.66, 1].map((o) => sheet(z, (x) => paint[k](x, o)));
    const f = sheet(z, (x) => { paint[k](x, 0.33); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, 9999, 9999); });
    sprites[k + '!'] = f;
  }
}
function glow(col) {
  return glows[col] ||= sheet(64, (x) => {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 32);
    g.addColorStop(0, col + 'aa'); g.addColorStop(0.4, col + '3c'); g.addColorStop(1, col + '00');
    x.fillStyle = g; x.fillRect(-32, -32, 64, 64);
  });
}
function stamp(c, s, x, y, a = 0, k = 1) {
  const z = s.size * k;
  if (!a) { c.drawImage(s.c, x - z / 2, y - z / 2, z, z); return; }
  c.save(); c.translate(x, y); c.rotate(a); c.drawImage(s.c, -z / 2, -z / 2, z, z); c.restore();
}
export function icon(c, kind, x, y, k = 1) { stamp(c, Array.isArray(sprites[kind]) ? sprites[kind][1] : sprites[kind], x, y, 0, k); }

// the little picture for each upgrade, about 16 units across
export function badge(c, kind) {
  c.fillStyle = COLORS[kind]; c.strokeStyle = COLORS[kind]; c.lineCap = 'round';
  const bar = (x, y, w, h) => { c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, y - h / 2, w, h, w / 2) : c.rect(x - w / 2, y - h / 2, w, h); c.fill(); };
  if (kind === 'side') { bar(-6, 0, 3.2, 11); bar(6, 0, 3.2, 11); c.globalAlpha *= 0.55; bar(0, 0, 3, 7); c.globalAlpha /= 0.55; }
  if (kind === 'spread') { c.lineWidth = 2.8; for (const a of [-0.65, 0, 0.65]) { c.beginPath(); c.moveTo(Math.sin(a) * 4, 6 - Math.cos(a) * 4); c.lineTo(Math.sin(a) * 13, 6 - Math.cos(a) * 13); c.stroke(); } }
  if (kind === 'laser') { bar(0, 0, 4.4, 16); c.lineWidth = 1.6; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 5.5, -3); c.lineTo(m * 5.5, 3); c.stroke(); } }
  if (kind === 'missile') { c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(5, -4, 3.5, 3, 3, 5); c.lineTo(6, 8); c.lineTo(-6, 8); c.lineTo(-3, 5); c.bezierCurveTo(-3.5, 3, -5, -4, 0, -9); c.fill(); }
  if (kind === 'points') { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.6 : 8.5, a = (i * Math.PI) / 5; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.fill(); }
}
function bubble(c, b, t) {
  const w = 1 + Math.sin(t * 5 + b.t) * 0.05;
  stamp(c, glow(COLORS[b.kind]), b.x, b.y, 0, 1);
  c.save(); c.translate(b.x, b.y); c.scale(w, 2 - w);
  c.fillStyle = '#062a35b8'; oval(c, 0, 0, 16, 16);
  c.lineWidth = 2; c.strokeStyle = COLORS[b.kind]; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.stroke();
  badge(c, b.kind);
  c.strokeStyle = '#ffffffd0'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 12.4, 3.5, 4.5); c.stroke();
  c.fillStyle = '#ffffffd0'; oval(c, 5.5, 11, 1.4, 1.1);
  c.restore();
}
// what you are carrying, under the score
function rack(c, g, left) {
  const s = g.ship, dir = left ? -1 : 1; let x = left ? W - 23 : 23;
  for (const [k, n] of [[s.gun, s.gunLv], ['side', s.side], ['missile', s.missile]]) {
    if (!n) continue;
    c.save(); c.translate(x, g.top + 8); c.scale(0.8, 0.8); badge(c, k); c.restore();
    c.fillStyle = COLORS[k];
    for (let i = 0; i < n; i++) oval(c, x + (i - (n - 1) / 2) * 5, g.top + 20, 1.6, 1.6);
    x += 24 * dir;
  }
}

// ---------- the sky, painted once per world ----------
export function sky(H, n) {
  const [top, mid, sun, planet, hills] = SKIES[n % SKIES.length];
  const c = document.createElement('canvas'); c.width = W * S; c.height = Math.ceil(H * S);
  const x = c.getContext('2d'); x.scale(S, S);
  let g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, sun);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  let r = 7 + n * 13; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
  // drifting veils of light
  for (let i = 0; i < 6; i++) {
    const px = rand() * W, py = H * (0.05 + rand() * 0.6), pr = 90 + rand() * 120;
    g = x.createRadialGradient(px, py, 0, px, py, pr);
    g.addColorStop(0, (i % 2 ? sun : mid) + '30'); g.addColorStop(1, mid + '00');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  // a big quiet moon
  const mx = n % 2 ? 78 : 286, my = H * 0.47;
  g = x.createLinearGradient(mx - 40, my - 40, mx + 40, my + 50);
  g.addColorStop(0, sun + '66'); g.addColorStop(1, sun + '08');
  x.fillStyle = g; oval(x, mx, my, 46, 46);
  x.fillStyle = mid + '55'; oval(x, mx - 12, my - 10, 11, 9); oval(x, mx + 16, my + 8, 7, 6); oval(x, mx - 4, my + 22, 6, 4);
  // home: a rim of light, then the dark world with its lamps lit
  const R = 520, py = H - 78 + R;
  g = x.createRadialGradient(W / 2, py, R - 6, W / 2, py, R + 74);
  g.addColorStop(0, sun + 'cc'); g.addColorStop(1, sun + '00');
  x.fillStyle = g; x.fillRect(0, H - 170, W, 170);
  x.fillStyle = hills; oval(x, W / 2, py, R, R);
  x.fillStyle = planet; oval(x, W / 2 - 40, py + 26, R, R);
  for (let i = 0; i < 70; i++) {
    const lx = rand() * W, base = H - 78 + ((lx - W / 2) ** 2) / (2 * R), ly = base + 10 + rand() * 80;
    x.fillStyle = rand() < 0.3 ? '#fff4cf' : sun; x.globalAlpha = 0.35 + rand() * 0.6;
    oval(x, lx, ly, 0.5 + rand() * 0.9, 0.5 + rand() * 0.9);
  }
  x.globalAlpha = 1;
  return c;
}

const stars = Array.from({ length: 60 }, (_, i) => ({ x: (i * 83.7) % W, y: (i * 197.3) % 1000, z: 0.3 + ((i * 37) % 100) / 100 }));

// ---------- one frame ----------
export function draw(c, g, fx, bg, calm, demo) {
  c.drawImage(bg, 0, 0, W, g.H);
  c.fillStyle = '#fff';
  for (const s of stars) {
    c.globalAlpha = s.z * 0.55;
    const y = (s.y + (calm ? 0 : g.t * 26 * s.z)) % (g.H - 60), r = s.z * 1.3;
    c.fillRect(s.x, y, r, r * (1 + s.z));
  }
  c.globalAlpha = 1;

  if (g.flare) {
    const { x, y, r } = g.flare, k = Math.max(0, 1 - r / (g.H + 100));
    c.save(); c.globalAlpha = k * 0.55;
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x, y, Math.max(0, r - 90), 0, TAU, true); c.fill();
    c.globalAlpha = k; c.strokeStyle = '#fffbe6'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.restore();
  }
  for (const f of g.foes) if (f.st === 'beam' || f.st === 'snare') beam(c, g, f);
  if (g.giant && g.phase !== 'clear' && !demo) giantBar(c, g);
  // the worm's head goes on top of its body
  const cast = g.giant?.kind === 'wormhead' ? [...g.foes].sort((a, b) => (b.i || 0) - (a.i || 0)) : g.foes;
  for (const f of cast) {
    if (f.st === 'wait') continue;
    c.globalAlpha = 0.16 + 0.84 * glowOf(g, f);
    const fl = 0.5 + 0.5 * Math.sin(g.t * (f.diving ? 26 : 9) + f.id);
    stamp(c, glow(COLORS[f.kind]), f.x, f.y, 0, { queen: 1.05, mother: 3.2, lantern: 3.4, wormhead: 1.4 }[f.kind] || 0.8);
    if (f.captive) stamp(c, sprites['ship_' + g.hull], f.x + Math.sin(f.a) * 24, f.y - Math.cos(f.a) * 24, f.a, 0.8);
    stamp(c, f.flash ? sprites[f.kind + '!'] : sprites[f.kind][f.stun > 0 ? 3 : Math.round(fl * 3)], f.x, f.y, f.a + (f.stun > 0 ? Math.sin(g.t * 14 + f.id) * 0.22 : 0));
    if (f.shield > 0) { // a curved plate, cracking as it takes hits
      c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = f.stun > 0 ? 0.25 : 1;
      c.strokeStyle = '#e4fbff'; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, -2, 17, 0.55, Math.PI - 0.55); c.stroke();
      c.strokeStyle = '#3f9fb5'; c.lineWidth = 1.3; for (let i = 0; i < SHIELD - f.shield; i++) { const a = 0.75 + i * 0.33; c.beginPath(); c.moveTo(Math.cos(a) * 14.5, Math.sin(a) * 14.5 - 2); c.lineTo(Math.cos(a + 0.08) * 19, Math.sin(a + 0.08) * 19 - 2); c.stroke(); }
      c.restore();
    }
    c.globalAlpha = 1;
    if (f.stun > 0) for (let i = 0; i < 3; i++) { // seeing stars
      const a = g.t * 5 + (i * TAU) / 3; c.fillStyle = '#fff3b8'; oval(c, f.x + Math.cos(a) * 17, f.y - 13 + Math.sin(a) * 5, 2, 2);
    }
  }

  for (const b of g.shots) {
    if (b.laser) {
      const w = 2 + b.laser * 1.5;
      c.fillStyle = '#a98bff66'; c.fillRect(b.x - w * 1.5, b.y - 14, w * 3, 52);
      c.fillStyle = '#d9caff'; c.fillRect(b.x - w * 0.8, b.y - 14, w * 1.6, 46);
      c.fillStyle = '#fff'; c.fillRect(b.x - w * 0.35, b.y - 14, w * 0.7, 42);
      continue;
    }
    const turn = b.vx ? Math.atan2(b.vx, -b.vy) : 0, k = b.small ? 0.8 : b.dmg ? 1.9 : 1;
    if (turn) { c.save(); c.translate(b.x, b.y); c.rotate(turn); c.translate(-b.x, -b.y); }
    c.fillStyle = b.vx ? '#ffe08a66' : '#8ff5ec66'; c.fillRect(b.x - 2.6 * k, b.y - 8, 5.2 * k, 18 * k);
    c.fillStyle = b.vx ? '#fff8dc' : '#f2fffb'; c.fillRect(b.x - 1.2 * k, b.y - 8, 2.4 * k, 13 * k);
    if (turn) c.restore();
  }
  for (const m of g.missiles) {
    c.save(); c.translate(m.x, m.y); c.rotate(m.a);
    c.fillStyle = '#ffd98a'; oval(c, 0, 10, 2, 5 + Math.sin(g.t * 60) * 2);
    c.fillStyle = '#8f2437'; c.fillRect(-4.5, 3, 9, 3.4);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(4, -3, 2.6, 7); c.lineTo(-2.6, 7); c.quadraticCurveTo(-4, -3, 0, -8); c.fill();
    c.restore();
  }
  for (const b of g.bubbles) bubble(c, b, g.t);
  if (!demo) rack(c, g, fx.left);
  for (const b of g.bolts) {
    stamp(c, glow('#ff4d3d'), b.x, b.y, 0, 0.5);
    c.fillStyle = '#3a0618'; oval(c, b.x, b.y, 5.8, 7.6);
    c.fillStyle = '#ff5a43'; oval(c, b.x, b.y, 4.4, 6); c.fillStyle = '#fff8d6'; oval(c, b.x, b.y, 2.3, 3.6);
  }

  const s = g.ship;
  if (g.freed) { stamp(c, glow('#8ff5ec'), g.freed.x, g.freed.y); stamp(c, sprites['ship_' + g.hull], g.freed.x, g.freed.y, g.freed.a); }
  if (s.up && !(s.inv > 0 && Math.floor(g.t * 12) % 2)) {
    if (g.lamp >= LAMP) stamp(c, glow('#ffd75e'), s.x, s.y, 0, 1.5 + Math.sin(g.t * 6) * 0.15);
    const out = s.twin ? 28 : 15;
    for (let i = s.side - 1; i >= 0; i--) for (const m of [-1, 1]) {
      const x = s.x + m * (out + i * 9), y = s.y + 5 + i * 4;
      c.fillStyle = '#1b8f9c'; c.fillRect(Math.min(x, x - m * 8), y, 8, 3);
      c.fillStyle = '#0d5b66'; c.fillRect(x - 2.8, y - 6, 5.6, 13); c.fillStyle = '#8ff5ec'; c.fillRect(x - 1.4, y - 9, 2.8, 8);
    }
    for (const x of s.twin ? [s.x - 13, s.x + 13] : [s.x]) {
      const l = 8 + Math.sin(g.t * 50) * 2.5;
      c.fillStyle = '#ffd98a'; oval(c, x, s.y + 13 + l / 2, 2.6, l); c.fillStyle = '#fff'; oval(c, x, s.y + 13 + l / 4, 1.3, l / 2);
      stamp(c, sprites['ship_' + g.hull], x, s.y, fx.lean);
      if (s.gun) { c.fillStyle = COLORS[s.gun]; oval(c, x, s.y - 14, 2 + s.gunLv * 0.5, 3.4); }
    }
  }

  for (const p of fx.bits) {
    const k = p.life / p.max;
    c.globalAlpha = Math.min(1, k * 1.6); c.fillStyle = p.col;
    if (p.ring) { c.strokeStyle = p.col; c.lineWidth = 3 * k; c.beginPath(); c.arc(p.x, p.y, p.ring * (1 - k * k), 0, TAU); c.stroke(); }
    else { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); c.restore(); }
  }
  c.globalAlpha = 1;
  c.textAlign = 'center'; c.font = '14px Title, sans-serif';
  for (const p of fx.words) {
    c.globalAlpha = Math.min(1, p.life * 2.5); c.fillStyle = '#fff6cf';
    c.fillText(p.text, p.x, p.y);
  }
  c.globalAlpha = 1;
}

function giantBar(c, g) {
  const x = 112, w = 150, y = g.top + 4, k = giantLeft(g);
  c.fillStyle = '#021519b0'; c.fillRect(x - 2, y - 2, w + 4, 9);
  c.fillStyle = k < 0.5 ? '#ff7a5c' : '#ffd75e'; c.fillRect(x, y, w * k, 5);
}
function beam(c, g, f) {
  const open = f.st === 'snare' ? 1 : Math.max(0, Math.min(1, (f.beam - 0.1) * 2, (3.7 - f.beam) * 2));
  const y0 = f.y + 14, y1 = g.shipY + 18, w = 34 * open;
  c.save(); c.beginPath(); c.moveTo(f.x - 6, y0); c.lineTo(f.x + 6, y0); c.lineTo(f.x + w, y1); c.lineTo(f.x - w, y1); c.closePath(); c.clip();
  const gr = c.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#fff3b8cc'); gr.addColorStop(1, '#ffd75e33');
  c.fillStyle = gr; c.fillRect(f.x - 40, y0, 80, y1 - y0);
  c.strokeStyle = '#fffbe6'; c.lineWidth = 2.5; c.globalAlpha = 0.6;
  for (let i = 0; i < 9; i++) {
    const k = 1 - ((g.t * 0.9 + i / 9) % 1), y = y0 + (y1 - y0) * k;
    c.beginPath(); c.ellipse(f.x, y, 6 + w * k, 5, 0, 0, Math.PI); c.stroke();
  }
  c.restore();
  if (f.st === 'snare') {
    const k = Math.min(1, f.beam / 1.6);
    stamp(c, sprites['ship_' + g.hull], f.sx + (f.x - f.sx) * k, f.sy + (f.y - 24 - f.sy) * k, k * TAU * 2, 1 - k * 0.2);
  }
}

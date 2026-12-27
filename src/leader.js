// The Swarm Leader, drawn in layers so the wings can beat, the core can glow and the armour can crack.
const TAU = Math.PI * 2;
const CALM = { deep: '#0b1440', mid: '#2a3fb0', edge: '#38dcd6', vein: '#a9fff4', rim: '#e6fffb', eye: '#8ffcff', core: '#8ffcff' };
const ANGRY = { deep: '#2a0626', mid: '#a01f5c', edge: '#ff8a3d', vein: '#ffe08a', rim: '#fff3d0', eye: '#ff4030', core: '#ffb14d' };
const oval = (x, cx, cy, rx, ry, a = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, TAU); x.fill(); };
const both = (x, f) => { for (const m of [1, -1]) { x.save(); x.scale(m, 1); f(); x.restore(); } };
function gold(x, x0, y0, x1, y1) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#fff6c8'); g.addColorStop(0.3, '#ffd257'); g.addColorStop(0.65, '#d98a1c'); g.addColorStop(1, '#8a4a0e');
  return g;
}

// ---------- wings: the right-hand one, hinged at 0,0 ----------
const UPPER = new Path2D('M0 0C10-34 46-62 80-50C85-41 80-34 73-29C77-22 73-14 65-12C66-4 58 2 49 0C44 8 34 11 24 9C14 9 5 7 0 5Z');
const LOWER = new Path2D('M0 0C18 0 46 8 54 25C54 32 49 35 44 35C46 43 40 49 33 47C32 56 24 58 19 51C10 42 2 22 0 8Z');
function wing(x, shape, p, veins, spot) {
  const g = x.createRadialGradient(4, 0, 4, 8, 0, 88);
  g.addColorStop(0, p.deep); g.addColorStop(0.5, p.mid); g.addColorStop(0.86, p.edge); g.addColorStop(1, p.rim);
  x.fillStyle = g; x.fill(shape);
  x.save(); x.clip(shape);
  x.fillStyle = '#ffffff16'; x.beginPath(); x.ellipse(34, -40, 60, 22, -0.5, 0, TAU); x.fill(); // sheen
  x.strokeStyle = p.vein; x.shadowColor = p.vein; x.shadowBlur = 7; x.lineCap = 'round';
  veins.forEach(([ax, ay, bx, by, w]) => { x.lineWidth = w; x.beginPath(); x.moveTo(2, 2); x.quadraticCurveTo(ax, ay, bx, by); x.stroke(); });
  x.shadowBlur = 0;
  const [sx, sy, r] = spot; // a watching eye on every wing
  x.fillStyle = p.deep; oval(x, sx, sy, r, r * 0.86, -0.5);
  x.fillStyle = p.rim; oval(x, sx, sy, r * 0.74, r * 0.62, -0.5);
  x.fillStyle = p.mid; oval(x, sx, sy, r * 0.56, r * 0.48, -0.5);
  x.fillStyle = p.deep; oval(x, sx + 0.6, sy + 0.6, r * 0.32, r * 0.3); x.fillStyle = '#fff'; oval(x, sx - r * 0.2, sy - r * 0.22, r * 0.14, r * 0.12);
  x.restore();
  x.strokeStyle = p.deep; x.lineWidth = 3.4; x.stroke(shape); x.strokeStyle = p.rim; x.lineWidth = 1.5; x.stroke(shape);
}
const upper = (x, p) => wing(x, UPPER, p, [[20, -34, 62, -52, 1.6], [26, -24, 78, -42, 1.3], [30, -14, 73, -26, 1.2], [30, -6, 64, -10, 1.2], [22, 2, 48, 1, 1]], [54, -33, 12.5]);
const lower = (x, p) => wing(x, LOWER, p, [[24, 8, 52, 27, 1.3], [18, 14, 43, 38, 1.2], [10, 18, 31, 49, 1.1], [5, 18, 19, 52, 1]], [35, 28, 8]);

// ---------- body: abdomen at the top, crowned head at the bottom, facing you ----------
function body(x, p, angry) {
  both(x, () => { // legs
    x.strokeStyle = '#5a2f0c'; x.lineWidth = 3.4; x.lineCap = x.lineJoin = 'round';
    for (const [a, b, c, d] of [[20, 2, 27, 13], [21, 10, 25, 24]]) { x.beginPath(); x.moveTo(8, 2); x.lineTo(a, b); x.lineTo(c, d); x.stroke(); }
    x.strokeStyle = '#ffc64a'; x.lineWidth = 1.2; for (const [a, b, c, d] of [[20, 2, 27, 13], [21, 10, 25, 24]]) { x.beginPath(); x.moveTo(9, 1); x.lineTo(a, b); x.lineTo(c, d); x.stroke(); }
  });
  x.fillStyle = '#5a2f0c'; x.beginPath(); x.moveTo(-5, -46); x.lineTo(0, -62); x.lineTo(5, -46); x.fill(); // sting
  x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(-1.6, -47); x.lineTo(0, -59); x.lineTo(1.6, -47); x.fill();
  for (let i = 0; i < 5; i++) { // plated abdomen with light between the plates
    const y = -45 + i * 8, w = 6.5 + i * 1.9 - (i === 4 ? 1.5 : 0);
    x.fillStyle = '#3d1c08'; oval(x, 0, y + 1.5, w + 1.6, 6.8);
    x.fillStyle = p.core; x.shadowColor = p.core; x.shadowBlur = 6; oval(x, 0, y + 3.4, w * 0.8, 3.4); x.shadowBlur = 0;
    x.fillStyle = gold(x, -w, y - 5, w, y + 5); oval(x, 0, y - 0.6, w, 5);
    x.fillStyle = '#ffffff70'; oval(x, -w * 0.35, y - 3, w * 0.35, 1.1);
  }
  both(x, () => { // spiked shoulders
    x.fillStyle = '#3d1c08'; x.beginPath(); x.moveTo(4, -14); x.quadraticCurveTo(20, -21, 29, -14); x.lineTo(23, -9); x.lineTo(25, 2); x.lineTo(16, 0); x.quadraticCurveTo(13, 9, 4, 11); x.fill();
    x.fillStyle = gold(x, 6, -18, 22, 6); x.beginPath(); x.moveTo(4, -12.5); x.quadraticCurveTo(18, -18.5, 26, -13.4); x.lineTo(20.6, -9); x.lineTo(22.4, -0.6); x.lineTo(14.6, -2); x.quadraticCurveTo(12, 7, 4, 9); x.fill();
    x.strokeStyle = '#8a4a0e'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(6, -6); x.quadraticCurveTo(14, -10, 20, -8.6); x.stroke();
  });
  x.fillStyle = '#3d1c08'; oval(x, 0, -2, 12.6, 14.6); x.fillStyle = gold(x, -10, -14, 9, 12); oval(x, 0, -2, 11, 13);
  x.fillStyle = '#3d1c08'; x.beginPath(); x.moveTo(0, -12); x.lineTo(6.6, -3); x.lineTo(0, 8); x.lineTo(-6.6, -3); x.fill(); // socket for the core
  both(x, () => { // horned crown
    x.fillStyle = '#3d1c08'; x.beginPath(); x.moveTo(5, 20); x.bezierCurveTo(20, 22, 30, 12, 27, -6); x.bezierCurveTo(36, 12, 26, 32, 7, 30); x.fill();
    x.fillStyle = gold(x, 26, -4, 10, 28); x.beginPath(); x.moveTo(7, 21.5); x.bezierCurveTo(21, 23, 30, 14, 28, 0); x.bezierCurveTo(33, 14, 24, 29, 8, 28); x.fill();
    x.fillStyle = '#3d1c08'; x.beginPath(); x.moveTo(8, 36); x.bezierCurveTo(16, 40, 13, 51, 4, 53); x.bezierCurveTo(9, 47, 8, 43, 3, 40); x.fill(); // jaws
    x.fillStyle = '#fff1c2'; x.beginPath(); x.moveTo(8.4, 38); x.bezierCurveTo(13.6, 41, 11.6, 48, 6, 51); x.bezierCurveTo(9.6, 46, 9, 42, 5, 39.6); x.fill();
  });
  x.fillStyle = '#3d1c08'; x.beginPath(); x.moveTo(-14, 19); x.quadraticCurveTo(0, 8, 14, 19); x.quadraticCurveTo(17, 34, 6, 43); x.lineTo(-6, 43); x.quadraticCurveTo(-17, 34, -14, 19); x.fill();
  x.fillStyle = gold(x, -10, 12, 9, 42); x.beginPath(); x.moveTo(-12.4, 20); x.quadraticCurveTo(0, 10.5, 12.4, 20); x.quadraticCurveTo(15, 33, 5, 41.4); x.lineTo(-5, 41.4); x.quadraticCurveTo(-15, 33, -12.4, 20); x.fill();
  x.fillStyle = '#8a2a4e'; x.beginPath(); x.moveTo(0, 13); x.lineTo(3.4, 19); x.lineTo(0, 27); x.lineTo(-3.4, 19); x.fill(); x.fillStyle = '#ff9ac0'; x.beginPath(); x.moveTo(0, 14.6); x.lineTo(1.6, 18.6); x.lineTo(-1.8, 18.8); x.fill();
  both(x, () => { // slanted, burning eyes
    x.fillStyle = '#1c0710'; x.beginPath(); x.moveTo(2.4, 31.4); x.lineTo(12.6, 22.4); x.quadraticCurveTo(14, 31.6, 6, 35.4); x.fill();
    x.fillStyle = p.eye; x.shadowColor = p.eye; x.shadowBlur = 8; x.beginPath(); x.moveTo(4.4, 31.4); x.lineTo(11.6, 25); x.quadraticCurveTo(12, 31, 6.4, 33.6); x.fill(); x.shadowBlur = 0;
    x.fillStyle = '#fff'; oval(x, 8.6, 29, 1.5, 1.2);
  });
  if (angry) { // the armour gives way
    x.strokeStyle = '#ff5a2c'; x.shadowColor = '#ff8a3d'; x.shadowBlur = 5; x.lineWidth = 1.5; x.lineCap = 'round';
    for (const l of [[-9, -10, -5, -5, -9, 1], [8, 2, 5, 6, 9, 9], [-9, 22, -5, 25, -7, 30], [6, 36, 2, 38, 3, 42], [16, -14, 14, -9, 18, -5], [-3, -40, 1, -36, -2, -31]]) { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.lineTo(l[4], l[5]); x.stroke(); }
    x.shadowBlur = 0;
  }
}

let art = null;
export function prepareLeader(sheet) {
  const air = (x, p) => { // the air around it glows
    const g = x.createRadialGradient(0, 0, 10, 0, 0, 108);
    g.addColorStop(0, p.edge + '66'); g.addColorStop(0.55, p.edge + '22'); g.addColorStop(1, p.edge + '00');
    x.fillStyle = g; x.fillRect(-108, -108, 216, 216);
  };
  const set = (p, angry) => ({ air: sheet(216, (x) => air(x, p)), upper: sheet(180, (x) => upper(x, p)), lower: sheet(130, (x) => lower(x, p)), body: sheet(140, (x) => body(x, p, angry)), p });
  const white = (z, paint) => sheet(z, (x) => { paint(x); x.shadowBlur = 0; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, 9999, 9999); });
  art = { calm: set(CALM, false), angry: set(ANGRY, true), hit: { upper: white(180, (x) => upper(x, CALM)), lower: white(130, (x) => lower(x, CALM)), body: white(140, (x) => body(x, CALM, false)) } };
}

// charge runs from 0 to 1 just before it fires, so you can see the shots coming
export function drawLeader(c, f, t, { angry, charge, still }) {
  const a = angry ? art.angry : art.calm, p = a.p, pace = f.stun > 0 ? 3 : angry ? 11 : 7;
  const put = (s) => c.drawImage(s.c, -s.size / 2, -s.size / 2, s.size, s.size);
  const base = c.globalAlpha;
  c.save(); c.translate(f.x, f.y); c.rotate(f.a);
  put(a.air);
  const beat = Math.sin(t * pace), lag = Math.sin(t * pace - 0.9);
  for (const [part, b, y, turn, fold] of [['lower', lag, 2, 0.1, 0.16], ['upper', beat, -8, 0.15, 0.2]]) {
    for (const m of [1, -1]) {
      c.save(); c.scale(m, 1); c.translate(9, y); c.rotate(-b * turn); c.scale(1 - fold * (0.5 + 0.5 * b), 1);
      put(a[part]);
      if (f.flash) { c.globalAlpha = base * 0.4; put(art.hit[part]); c.globalAlpha = base; }
      c.restore();
    }
  }
  put(a.body);
  if (f.flash) { c.globalAlpha = base * 0.55; put(art.hit.body); c.globalAlpha = base; }
  // the core in its chest swells with light before it fires
  const r = 4.6 + Math.sin(t * 5) * 0.6 + charge * 3.4, halo = r * (2.4 + charge * 3.2);
  const g = c.createRadialGradient(0, -2, 0, 0, -2, halo); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, p.core); g.addColorStop(1, p.core + '00');
  c.fillStyle = g; c.fillRect(-halo, -2 - halo, halo * 2, halo * 2);
  if (charge > 0 && !still) for (let i = 0; i < 7; i++) { // sparks drawn in
    const k = (t * 2.2 + i / 7) % 1, an = i * 2.4 + t, d = 46 * (1 - k);
    c.globalAlpha = base * charge * k; c.fillStyle = p.rim; oval(c, Math.cos(an) * d, -2 + Math.sin(an) * d, 1.8, 1.8);
  }
  c.restore();
}

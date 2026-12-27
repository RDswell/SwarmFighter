// The Swarm Leader: a command ship, drawn in layers so its wings can shift, its engines burn and its hull break open.
const TAU = Math.PI * 2;
const CALM = { light: '#7ff6ff', soft: '#d8fdff', flame: '#5fd8ff', air: '#3aa8ff' };
const ANGRY = { light: '#ff6a2c', soft: '#ffe3a0', flame: '#ff9a3a', air: '#ff5a2c' };
const DARK = '#131a3d';
const oval = (x, cx, cy, rx, ry, a = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, TAU); x.fill(); };
const poly = (x, p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); };
const both = (x, f) => { for (const m of [1, -1]) { x.save(); x.scale(m, 1); f(); x.restore(); } };
function shade(x, x0, y0, x1, y1, stops) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
const STEEL = ['#e8f0ff', '#9fb2e6', '#5b6fb4', '#2f3c7c'], GOLD = ['#fff4c0', '#ffd257', '#d98a1c', '#8a4a0e'];
// a plate: dark outline, metal fill, a bright line along its lit edge
function plate(x, pts, metal, box) {
  x.lineJoin = 'round'; poly(x, pts); x.strokeStyle = DARK; x.lineWidth = 3.6; x.stroke(); x.fillStyle = shade(x, ...box, metal); x.fill();
  x.save(); x.clip(); x.strokeStyle = '#ffffff80'; x.lineWidth = 1.8; poly(x, pts); x.stroke(); x.restore();
}
function lit(x, col, blur, f) { x.save(); x.fillStyle = x.strokeStyle = x.shadowColor = col; x.shadowBlur = blur; f(); x.restore(); }
const seams = (x, list) => { x.strokeStyle = '#1b255599'; x.lineWidth = 1; for (const [a, b, c, d] of list) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } };

// ---------- right wing, hinged at 0,0 ----------
function wing(x, p) {
  plate(x, [32, -40, 46, -42, 48, -20, 32, -18], ['#8d9bcb', '#4a5896', '#222c60'], [30, 0, 50, 0]); // engine housing
  plate(x, [0, -13, 28, -21, 58, -39, 79, -46, 81, -26, 74, 4, 62, 27, 58, 9, 45, 2, 26, 9, 0, 13], STEEL, [30, -44, 44, 22]);
  seams(x, [[16, -17, 20, 10], [30, -21, 34, 6], [45, -30, 47, 3], [60, -39, 60, 8], [20, -4, 74, -18]]);
  plate(x, [0, -13, 28, -21, 58, -39, 79, -46, 78, -38, 59, -31, 29, -13, 0, -6], GOLD, [20, -40, 30, -8]); // leading edge
  x.fillStyle = '#26326e'; poly(x, [36, -12, 55, -19, 54, -6, 37, 0]); x.fill(); // vents
  lit(x, p.light, 6, () => { for (let i = 0; i < 4; i++) { poly(x, [39 + i * 4, -11.6 - i * 1.4, 41 + i * 4, -12.3 - i * 1.4, 41 + i * 4, -4 - i * 0.8, 39 + i * 4, -3.2 - i * 0.8]); x.fill(); } });
  lit(x, p.light, 7, () => { x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(75, -30); x.lineTo(70, 0); x.lineTo(63.5, 15); x.stroke(); }); // edge light
  x.fillStyle = p.soft; for (const [a, b] of [[8, 4], [13, 3], [22, 2], [27, 0.6]]) oval(x, a, b, 1.1, 1.1);
}
// ---------- right cannon arm, hinged at 0,0 ----------
function arm(x, p) {
  plate(x, [18, 30, 25, 30, 24.4, 52, 18.6, 52], ['#c9d4f2', '#6c7cb8', '#29346e'], [18, 0, 25, 0]); // barrel
  plate(x, [0, -4, 17, 1, 29, 14, 29, 35, 24, 41, 17, 37, 15, 22, 3, 13], STEEL, [6, 0, 30, 34]);
  plate(x, [17, 1, 29, 14, 29, 24, 22, 19], GOLD, [16, 4, 30, 24]);
  seams(x, [[15, 22, 29, 27], [8, 0, 10, 16]]);
  lit(x, p.light, 6, () => { x.fillRect(18.2, 43, 6.6, 1.8); oval(x, 21.4, 52, 2.6, 1.8); oval(x, 23, 32, 1.8, 3); });
}
// ---------- hull: engines at the top, nose at the bottom ----------
function hull(x, p, angry) {
  both(x, () => { // tail fins and side pods
    plate(x, [6, -40, 17, -58, 21, -56, 16, -28, 8, -26], GOLD, [6, -56, 20, -28]);
    plate(x, [10, -22, 21, -17, 23, 4, 17, 17, 10, 14], ['#b9c6ee', '#5b6fb4', '#26326e'], [8, -20, 24, 14]);
    lit(x, p.light, 5, () => { for (const y of [-11, -5, 1]) x.fillRect(16.4, y, 3.6, 2); });
  });
  plate(x, [-9, -50, 9, -50, 15, -34, 17, -8, 14, 14, 10, 34, 4, 48, -4, 48, -10, 34, -14, 14, -17, -8, -15, -34], STEEL, [-12, -46, 12, 44]);
  for (const a of [-5, 5]) { x.fillStyle = DARK; x.fillRect(a - 3.4, -53, 6.8, 5); } // main engines
  plate(x, [-6, -42, 6, -42, 9, -26, 6, -15, -6, -15, -9, -26], GOLD, [-8, -42, 8, -16]); // command tower
  x.fillStyle = DARK; poly(x, [-5.6, -33, 5.6, -33, 7, -26, -7, -26]); x.fill();
  lit(x, p.soft, 5, () => { for (const a of [-5, -1.6, 1.8]) x.fillRect(a, -31.4, 2.6, 3.6); }); // bridge windows
  seams(x, [[-15, -14, -9, -12], [15, -14, 9, -12], [-13, 16, 13, 16], [0, 34, 0, 46]]);
  x.fillStyle = DARK; oval(x, 0, -2, 12.4, 12.4); // reactor
  x.lineWidth = 3; x.strokeStyle = shade(x, -9, -12, 9, 8, GOLD); x.beginPath(); x.arc(0, -2, 10, 0, TAU); x.stroke();
  x.fillStyle = '#8a4a0e'; for (let i = 0; i < 8; i++) oval(x, Math.cos((i * TAU) / 8) * 10, -2 + Math.sin((i * TAU) / 8) * 10, 0.9, 0.9);
  plate(x, [-9.5, 18, 9.5, 18, 8, 32, 3, 45, -3, 45, -8, 32], ['#ffe9a0', '#f0a92c', '#8a4a0e'], [-8, 18, 6, 44]); // armoured nose
  x.fillStyle = '#26326e'; poly(x, [-1.6, 19, 1.6, 19, 1.2, 44, -1.2, 44]); x.fill();
  both(x, () => { // slanted sensors, like a scowl
    x.fillStyle = '#10142e'; poly(x, [1.8, 31, 9, 22, 8.4, 30, 3.6, 35]); x.fill();
    lit(x, p.light, 8, () => { poly(x, [3, 31, 7.9, 25, 7.5, 29.4, 4, 33]); x.fill(); });
    x.fillStyle = '#fff'; oval(x, 6.2, 28.6, 1, 1);
  });
  if (angry) lit(x, '#ff8a3d', 6, () => { // torn plating
    x.lineWidth = 1.6; x.lineCap = x.lineJoin = 'round';
    for (const l of [[-13, -30, -9, -24, -12, -18], [12, 6, 8, 10, 12, 15], [-12, 14, -7, 17, -9, 23], [4, -48, 8, -43, 6, -38], [17, -12, 13, -7, 16, -1]]) { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.lineTo(l[4], l[5]); x.stroke(); }
  });
}

let art = null;
export function prepareLeader(sheet) {
  const air = (x, p) => {
    const g = x.createRadialGradient(0, 0, 10, 0, 0, 108);
    g.addColorStop(0, p.air + '5c'); g.addColorStop(0.55, p.air + '1e'); g.addColorStop(1, p.air + '00');
    x.fillStyle = g; x.fillRect(-108, -108, 216, 216);
  };
  const set = (p, angry) => ({ p, air: sheet(216, (x) => air(x, p)), wing: sheet(180, (x) => wing(x, p)), arm: sheet(130, (x) => arm(x, p)), hull: sheet(140, (x) => hull(x, p, angry)) });
  const white = (z, paint) => sheet(z, (x) => { paint(x); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, 9999, 9999); });
  art = { calm: set(CALM, false), angry: set(ANGRY, true), hit: { wing: white(180, (x) => wing(x, CALM)), arm: white(130, (x) => arm(x, CALM)), hull: white(140, (x) => hull(x, CALM, false)) } };
}

// charge runs from 0 to 1 just before it fires, so you can see the shots coming
export function drawLeader(c, f, t, { angry, charge, still }) {
  const a = angry ? art.angry : art.calm, p = a.p, stunned = f.stun > 0, base = c.globalAlpha;
  const put = (k, glow) => {
    const s = a[k]; c.drawImage(s.c, -s.size / 2, -s.size / 2, s.size, s.size);
    if (f.flash && glow) { c.globalAlpha = base * glow; c.drawImage(art.hit[k].c, -s.size / 2, -s.size / 2, s.size, s.size); c.globalAlpha = base; }
  };
  const burn = (x, y, w, n) => { // engine flame, trailing behind
    if (stunned) return;
    const l = (angry ? 21 : 15) + (still ? 0 : Math.sin(t * 43 + n * 2) * 2.5 + Math.sin(t * 71 + n) * 1.5);
    c.fillStyle = p.flame; c.globalAlpha = base * 0.75; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.8, y - l * 0.6, x, y - l); c.quadraticCurveTo(x + w * 0.8, y - l * 0.6, x + w, y); c.fill();
    c.globalAlpha = base; c.fillStyle = '#fff'; oval(c, x, y - l * 0.2, w * 0.5, l * 0.26);
  };
  c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.scale(0.92, 0.94);
  put('air');
  burn(-5, -51, 3.6, 0); burn(5, -51, 3.6, 1);
  const sway = Math.sin(t * (angry ? 2.6 : 1.5)) * 0.035; // the wings shift, and lock forward to fire
  for (const m of [1, -1]) {
    c.save(); c.scale(m, 1); c.translate(10, -7); c.rotate(sway + charge * 0.1); burn(39, -40, 5, m + 3); put('wing', 0.45); c.restore();
    c.save(); c.scale(m, 1); c.translate(9 + charge * 3, 5); c.rotate(-sway * 0.7 - charge * 0.08); put('arm', 0.45); c.restore();
  }
  put('hull', 0.5);
  // the reactor swells with light before it fires
  const r = 5 + (still ? 0 : Math.sin(t * 5) * 0.6) + charge * 3.4, halo = r * (2.2 + charge * 3.2);
  const g = c.createRadialGradient(0, -2, 0, 0, -2, halo); g.addColorStop(0, '#ffffff'); g.addColorStop(0.32, p.light); g.addColorStop(1, p.light + '00');
  c.fillStyle = g; c.fillRect(-halo, -2 - halo, halo * 2, halo * 2);
  if (charge > 0 && !still) for (let i = 0; i < 7; i++) { // sparks drawn in
    const k = (t * 2.2 + i / 7) % 1, an = i * 2.4 + t, d = 46 * (1 - k);
    c.globalAlpha = base * charge * k; c.fillStyle = p.soft; oval(c, Math.cos(an) * d, -2 + Math.sin(an) * d, 1.8, 1.8);
  }
  if (angry && !still) for (const [x, y, n] of [[-52, -14, 0], [30, -12, 1.7], [-9, 20, 3.1]]) { // small fires and smoke
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.9 + n + i / 4) % 1;
      c.globalAlpha = base * (1 - k) * 0.8; c.fillStyle = k < 0.18 ? '#fff0b0' : k < 0.6 ? '#ff7a1c' : '#4a3a48'; oval(c, x + Math.sin(n * 9 + i * 2 + t * 2) * 4 * k, y - k * 24, 2.6 + k * 4, 2.6 + k * 4);
    }
  }
  c.restore();
}

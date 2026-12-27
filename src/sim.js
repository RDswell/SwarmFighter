// The whole game as plain data and plain functions. No drawing, no sound, no browser:
// tests and the title screen's demo player run exactly what you play.
export const W = 360;
export const SHOT_SPEED = 640;
export const LAMP = 7; // light needed for a full lamp: 1 for each diver hit, 2 for a queen
export const BRIGHT = 1.5; // points multiplier while you hold a full lamp
export const FLINCH = 1.1; // seconds the swarm holds back after losing a queen
export const CLIMB = 150; // how far above its resting line the ship can fly
// upgrades and how far each can grow. Spread and laser share one slot: the ship's nose.
export const UPGRADES = { side: 2, spread: 3, laser: 3, missile: 3 };
const KINDS = {
  mite: { hp: 1, r: 12, score: 50, dive: 235 },
  moth: { hp: 1, r: 13, score: 80, dive: 215 },
  queen: { hp: 2, r: 16, score: 150, dive: 190 },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function rnd(g) {
  let t = (g.seed = (g.seed + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// ---------- flight paths: a smooth curve through a few points, resampled every 4 units ----------
const GAP = 4;
export function curve(pts) {
  const raw = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t
        + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      raw.push([f(0), f(1)]);
    }
  }
  raw.push(pts[pts.length - 1].slice());
  const out = [raw[0]];
  let need = GAP;
  for (let i = 1; i < raw.length; i++) {
    let [ax, ay] = raw[i - 1];
    const [bx, by] = raw[i];
    let d = Math.hypot(bx - ax, by - ay);
    while (d >= need) {
      ax += ((bx - ax) * need) / d; ay += ((by - ay) * need) / d;
      out.push([ax, ay]); d -= need; need = GAP;
    }
    need -= d;
  }
  return out;
}
const lengthOf = (p) => (p.length - 1) * GAP;

function entryPath(g, n, flip) {
  const h = g.shipY, m = (x) => (flip ? W - x : x);
  const P = [
    [[150, -30], [150, h * 0.2], [60, h * 0.42], [70, h * 0.62], [140, h * 0.62], [150, h * 0.45], [110, h * 0.34]],
    [[-30, h * 0.8], [90, h * 0.72], [190, h * 0.56], [170, h * 0.4], [100, h * 0.44], [110, h * 0.58], [190, h * 0.5]],
    [[320, -30], [300, h * 0.3], [180, h * 0.6], [70, h * 0.45], [150, h * 0.32]],
    [[-30, h * 0.3], [120, h * 0.36], [290, h * 0.5], [250, h * 0.66], [160, h * 0.56], [200, h * 0.4]],
  ][n % 4];
  return curve(P.map(([x, y]) => [m(x), y]));
}
function paradePath(g, n, flip) {
  const h = g.shipY, m = (x) => (flip ? W - x : x);
  const P = [
    [[120, -30], [120, h * 0.3], [250, h * 0.55], [300, h * 0.35], [200, h * 0.25], [80, h * 0.45], [-40, h * 0.6]],
    [[-30, h * 0.75], [130, h * 0.6], [230, h * 0.35], [150, h * 0.2], [80, h * 0.35], [190, h * 0.55], [400, h * 0.62]],
    [[40, -30], [60, h * 0.5], [180, h * 0.7], [300, h * 0.5], [250, h * 0.25], [120, h * 0.2], [110, -40]],
    [[-30, h * 0.2], [180, h * 0.25], [310, h * 0.4], [180, h * 0.55], [50, h * 0.4], [180, h * 0.25], [400, h * 0.2]],
  ][n % 4];
  return curve(P.map(([x, y]) => [m(x), y]));
}

// ---------- the shapes the swarm settles into ----------
export const SHAPES = ['ranks', 'arch', 'arrow', 'wings', 'wave'];
export function formation(stage) {
  const shape = SHAPES[(stage - 1 - Math.floor(stage / 4)) % SHAPES.length];
  const slots = [];
  const row = (kind, n, gap, y) => {
    for (let i = 0; i < n; i++) {
      let x = (i - (n - 1) / 2) * gap, yy = y;
      if (shape === 'arch') yy += x * x * 0.0022;
      if (shape === 'arrow') yy += 30 - Math.abs(x) * 0.26;
      if (shape === 'wings') x += Math.sign(x) * 12;
      if (shape === 'wave') yy += Math.sin(x / 26) * 9;
      slots.push({ kind, x, y: yy });
    }
  };
  row('queen', 4, 38, 0);
  row('moth', 8, 31, 34); row('moth', 8, 31, 63);
  row('mite', 9, 31, 92); row('mite', 9, 31, 119);
  return { shape, slots };
}
export const isParade = (stage) => stage % 4 === 0;

// ---------- setting up ----------
export function newGame({ H = 720, top = 60, bottom = 112, seed = 1, stage = 1 } = {}) {
  const g = {
    H, top, bottom, shipY: H - bottom, seed, t: 0, stage: stage - 1, score: 0, lives: 3, nextLife: 20000,
    ship: { x: W / 2, y: H - bottom, up: true, twin: false, inv: 0, back: 0, cool: 0, side: 0, missile: 0, gun: '', gunLv: 0, load: 1 },
    foes: [], shots: [], missiles: [], bubbles: [], nextDrop: 7, flinch: 0, scare: null, brave: 0, lamp: 0, flare: null, bolts: [], freed: null, ev: [], phase: 'intro', pt: 0,
    fired: 0, hits: 0, paradeHits: 0, id: 0, diveT: 0, settle: 0,
  };
  nextStage(g);
  g.ev = [];
  return g;
}
export function resize(g, H, top, bottom) {
  const above = g.shipY - g.ship.y;
  g.H = H; g.top = top; g.bottom = bottom; g.shipY = H - bottom; g.ship.y = g.shipY - above;
}
const makeFoe = (g, kind) => ({
  id: ++g.id, kind, hp: KINDS[kind].hp, r: KINDS[kind].r, x: -60, y: -60, a: 0, st: 'wait', wait: 0,
  path: null, s: 0, v: 0, fire: [], slot: null, diving: false, captive: false, beam: 0, flash: 0,
});

export function nextStage(g) {
  g.stage++;
  g.phase = 'intro'; g.pt = 0; g.foes = []; g.shots = []; g.missiles = []; g.bolts = [];
  g.diveT = 1.2; g.settle = 0; g.paradeHits = 0;
  const speed = Math.min(330, 250 + g.stage * 7);
  if (isParade(g.stage)) {
    g.shape = 'parade';
    for (let w = 0; w < 5; w++) {
      const n = (w + g.stage / 4) | 0;
      for (let i = 0; i < 8; i++) {
        const f = makeFoe(g, w === 4 && i % 4 === 0 ? 'queen' : w % 2 ? 'moth' : 'mite');
        f.hp = 1; f.path = paradePath(g, n, w % 2 === 1 ? i % 2 === 0 : w % 4 === 0); f.v = speed;
        f.wait = 0.3 + w * 3.4 + i * 0.16; f.then = 'gone';
        g.foes.push(f);
      }
    }
    return;
  }
  const { shape, slots } = formation(g.stage);
  g.shape = shape;
  // five groups: a mixed one first, then the rest, each in single file or mirrored pairs
  const by = (k) => slots.filter((s) => s.kind === k);
  const q = by('queen'), mo = by('moth'), mi = by('mite');
  const groups = [[...mo.slice(2, 6), ...mi.slice(2, 6)], [...q, ...mo.slice(10, 14)], [...mo.slice(0, 2), ...mo.slice(6, 10), ...mo.slice(14)],
    [...mi.slice(0, 2), ...mi.slice(6, 11)], mi.slice(11)];
  groups.forEach((grp, w) => grp.forEach((slot, i) => {
    const f = makeFoe(g, slot.kind);
    f.hp += toughness(g.stage, slot.kind);
    const pairs = w === 0 || (w + g.stage) % 3 === 0;
    f.slot = { x: slot.x, y: slot.y };
    f.path = entryPath(g, w + g.stage - 1, pairs ? i % 2 === 1 : w % 2 === 1);
    f.v = speed; f.then = 'home';
    f.wait = w * Math.max(1.5, 2.3 - g.stage * 0.06) + (pairs ? i >> 1 : i) * 0.14 * (pairs ? 1.4 : 1);
    if (g.stage > 1 && i % 3 === 0) f.fire = [lengthOf(f.path) * 0.4];
    g.foes.push(f);
  }));
}

// the swarm grows thicker shells as your ship grows stronger
export function toughness(stage, kind) {
  if (kind === 'queen') return Math.floor(stage / 3);
  return Math.floor(Math.max(0, stage - (kind === 'moth' ? 0 : 3)) / 5);
}

// ---------- upgrades ----------
// how well armed you are, 0 to 8. The swarm dives and shoots more against a strong ship.
const might = (g) => g.ship.side + g.ship.missile + g.ship.gunLv;
export const levelOf = (s, kind) => (kind === 'side' || kind === 'missile' ? s[kind] : s.gun === kind ? s.gunLv : 0);
export function upgrade(g, kind) {
  const s = g.ship;
  if (kind === 'side' || kind === 'missile') s[kind] = Math.min(UPGRADES[kind], s[kind] + 1);
  else if (s.gun === kind) s.gunLv = Math.min(UPGRADES[kind], s.gunLv + 1);
  else { s.gun = kind; s.gunLv = Math.max(1, s.gunLv); } // swapping keeps the level you earned
}
function weaken(s) { // losing a ship costs one level of everything
  s.side = Math.max(0, s.side - 1); s.missile = Math.max(0, s.missile - 1);
  s.gunLv = Math.max(0, s.gunLv - 1); if (!s.gunLv) s.gun = '';
}
function dropBubble(g, x, y) {
  const s = g.ship, bag = [];
  for (const k of Object.keys(UPGRADES)) {
    if (levelOf(s, k) >= UPGRADES[k]) continue;
    const other = s.gun && (k === 'spread' || k === 'laser') && s.gun !== k;
    for (let i = 0; i < (other ? 1 : 3); i++) bag.push(k);
  }
  const maxed = s.side === UPGRADES.side && s.missile === UPGRADES.missile && s.gunLv === UPGRADES.spread;
  const kind = maxed && rnd(g) < 0.7 ? 'points' : bag[Math.floor(rnd(g) * bag.length)];
  g.bubbles.push({ x: clamp(x, 30, W - 30), y, kind, t: rnd(g) * 6 });
  g.nextDrop = 20 + Math.floor(rnd(g) * 9);
  emit(g, 'bubble', { kind });
}
function moveBubbles(g, dt) {
  const s = g.ship;
  g.bubbles = g.bubbles.filter((b) => {
    b.t += dt; b.y += 68 * dt; b.x = clamp(b.x + Math.cos(b.t * 1.8) * 22 * dt, 20, W - 20);
    if (s.up && g.phase !== 'over' && Math.hypot(b.x - s.x, b.y - s.y) < (s.twin ? 40 : 29)) {
      if (b.kind === 'points') addScore(g, 1000); else upgrade(g, b.kind);
      emit(g, 'power', { x: b.x, y: b.y, kind: b.kind, level: b.kind === 'points' ? 0 : levelOf(s, b.kind) });
      return false;
    }
    return b.y < g.H + 20;
  });
}
function fireGuns(g) {
  const s = g.ship, y = s.y - 16, before = g.shots.length;
  const add = (x, vx, o) => g.shots.push({ x, y, vx, vy: -SHOT_SPEED, ...o });
  for (const x of guns(g)) {
    if (s.gun === 'laser') add(x, 0, { main: true, laser: s.gunLv, vy: -900, pierce: [2, 4, 9][s.gunLv - 1], hit: [] });
    else {
      add(x, 0, { main: true });
      if (s.gun === 'spread') for (let i = 1; i <= s.gunLv; i++) for (const m of [-1, 1]) add(x, m * i * 78, { small: true });
    }
  }
  const out = s.twin ? 28 : 15;
  for (let i = 0; i < s.side; i++) for (const m of [-1, 1]) add(s.x + m * (out + i * 9), 0, { small: true, y: s.y - 2 + i * 4 });
  g.fired += g.shots.length - before;
  s.cool = s.gun === 'laser' ? 0.25 : 0.19;
  emit(g, s.gun === 'laser' ? 'zap' : 'shot', { x: s.x });
}
function launch(g, dt) {
  const s = g.ship;
  if (!s.missile || (s.load -= dt) > 0 || !g.foes.some((f) => f.st !== 'wait' && f.y > 0)) return;
  const sides = s.missile === 1 ? [(g.side = -(g.side || 1))] : [-1, 1];
  for (const m of sides) g.missiles.push({ x: s.x + m * 14, y: s.y, a: m * 0.7, v: 130, life: 3.2 });
  s.load = s.missile === 3 ? 1 : 1.6;
  emit(g, 'missile');
}
function moveMissiles(g, dt) {
  for (const m of g.missiles) {
    m.life -= dt; m.v = Math.min(400, m.v + 420 * dt);
    let best = null, cost = Infinity;
    for (const f of g.foes) {
      if (f.st === 'wait' || f.y < -5) continue;
      const taken = g.missiles.some((o) => o !== m && o.to === f.id) ? 120 : 0;
      const c = Math.hypot(f.x - m.x, f.y - m.y) + taken - (f.diving ? 80 : 0) - (f.id === m.to ? 60 : 0);
      if (c < cost) { cost = c; best = f; }
    }
    m.to = best?.id;
    if (best) {
      let d = Math.atan2(best.x - m.x, m.y - best.y) - m.a;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      m.a += clamp(d, -7 * dt, 7 * dt);
    }
    m.x += Math.sin(m.a) * m.v * dt; m.y -= Math.cos(m.a) * m.v * dt;
  }
  g.missiles = g.missiles.filter((m) => m.life > 0 && m.y > -30 && m.y < g.H + 20 && m.x > -30 && m.x < W + 30);
}

// ---------- the flare: a ring of light that wipes out shots and stuns whoever is attacking ----------
export const lampFull = (g) => g.lamp >= LAMP;
function setOff(g) {
  g.lamp = 0; g.flare = { x: g.ship.x, y: g.ship.y, r: 0 };
  g.diveT = Math.max(g.diveT, 1);
  emit(g, 'flare', { x: g.ship.x, y: g.ship.y });
}
function moveFlare(g, dt) {
  const q = g.flare;
  if (!q) return;
  q.r += 900 * dt;
  const lit = (o) => Math.hypot(o.x - q.x, o.y - q.y) < q.r;
  for (const b of g.bolts) if (lit(b)) emit(g, 'fizzle', { x: b.x, y: b.y });
  g.bolts = g.bolts.filter((b) => !lit(b));
  for (const f of g.foes) {
    if (f.dazed === q || (f.st !== 'path' && f.st !== 'beam') || !lit(f)) continue;
    f.dazed = q; f.stun = 2.4;
    if (f.st === 'beam') f.beam = 3.8; // her beam goes out
  }
  if (q.r > g.H + 100) g.flare = null;
}

// ---------- helpers ----------
const emit = (g, e, o) => g.ev.push({ e, ...o });
export function slotPos(g, f) {
  const k = 1 + Math.sin(g.t * 1.5) * 0.035 * g.settle;
  let x = W / 2 + f.slot.x * k + Math.sin(g.t * 0.8) * 13, y = g.top + 26 + f.slot.y * (1 + (k - 1) * 1.4);
  if (g.flinch > 0 && g.scare) { // shrink away from where a queen fell
    const dx = x - g.scare.x, dy = y - g.scare.y, d = Math.hypot(dx, dy) || 1;
    const push = (Math.sin(Math.PI * (g.flinch / FLINCH) ** 2) * 900) / (d + 60);
    x += (dx / d) * push + Math.sin(g.t * 60 + f.id) * push * 0.1; y += (dy / d) * push * 0.6;
  }
  return [clamp(x, 14, W - 14), y];
}
const guns = (g) => (g.ship.twin ? [g.ship.x - 13, g.ship.x + 13] : [g.ship.x]);
function addScore(g, n) {
  g.score += n;
  if (g.score >= g.nextLife) {
    g.lives++; g.nextLife += g.nextLife === 20000 ? 40000 : 100000;
    emit(g, 'life');
  }
}
function turnTo(f, a, k) {
  let d = (a - f.a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  f.a += d * k;
}
const heading = (vx, vy) => Math.atan2(-vx, vy);

function shoot(g, f) {
  const max = Math.min(16, 3 + Math.floor(g.stage / 2 + might(g) / 2));
  if (g.bolts.length >= max || f.y > g.ship.y - 110 || f.y < 0 || !g.ship.up || g.flinch > 0) return;
  const fan = g.stage >= 8 && f.kind === 'queen' ? [-55, 0, 55] : g.stage >= 12 && f.kind === 'moth' ? [-32, 32] : [0]; // later, queens and moths fire several
  const v = Math.min(360, 175 + g.stage * 9 + might(g) * 7);
  for (const o of fan) g.bolts.push({ x: f.x, y: f.y + 8, vx: clamp(((g.ship.x - f.x) / (g.ship.y - f.y)) * v * 0.7, -75, 75) + o, vy: v });
  emit(g, 'bolt', { x: f.x });
}

export function dive(g, f, beam = false, lead = null) {
  const X = (x) => clamp(x, 18, W - 18), sy = g.shipY, end = g.H + 40;
  const src = lead || f, d = src.x < W / 2 ? -1 : 1, tx = g.ship.x + (rnd(g) - 0.5) * 50, { x, y } = f;
  const o = lead ? f.x - lead.x : 0;
  let P;
  if (f.kind === 'queen' && beam) P = [[x, y], [X(x + d * 22), y - 20], [X(x + d * 46), y + 40], [X(g.ship.x), sy - 185]];
  else if (f.kind === 'queen' || lead) {
    const l = clamp(o, -34, 34);
    P = [[x, y], [X(x + d * 20), y - 18], [X(x + d * 50), y + 50], [X(W / 2 - d * 90 + l), sy - 210], [X(W / 2 + d * 70 + l), sy - 90], [X(tx + l), end]];
  } else if (f.kind === 'moth') P = [[x, y], [X(x + d * 18), y - 24], [X(x + d * 52), y + 16], [X(W / 2 - d * 130), sy - 230], [X(W / 2 + d * 125), sy - 110], [X(tx), end]];
  else P = [[x, y], [X(x - d * 20), y - 20], [X(x - d * 46), y + 14], [X(tx + d * 60), (y + sy) / 2], [X(tx - d * 35), sy - 70], [X(tx), end]];
  f.path = curve(P); f.s = 0; f.st = 'path'; f.diving = true;
  f.v = Math.min(350, KINDS[f.kind].dive + g.stage * 7);
  f.then = beam && f.kind === 'queen' ? 'beam' : 'wrap';
  const L = lengthOf(f.path);
  f.fire = beam ? [] : g.stage === 1 ? [L * 0.35] : [L * 0.28, L * 0.42, ...(g.stage > 5 ? [L * 0.52] : [])];
  emit(g, 'dive', { x });
}

function chooseDive(g) {
  const ready = g.foes.filter((f) => f.st === 'form');
  const out = g.foes.filter((f) => f.diving).length;
  const few = g.foes.length <= 6;
  const cap = Math.min(12, 2 + Math.floor(g.stage / 2 + might(g) / 3)) + (few ? 1 : 0);
  if (!ready.length || out >= cap) return;
  const pick = (a) => a[Math.floor(rnd(g) * a.length)];
  const qs = ready.filter((f) => f.kind === 'queen');
  if (qs.length && rnd(g) < 0.3) {
    const q = pick(qs);
    const taken = g.foes.some((f) => f.captive || f.then === 'beam' || f.st === 'beam');
    const beam = !taken && !g.ship.twin && !g.freed && g.ship.up && g.lives > 1 && rnd(g) < 0.6;
    dive(g, q, beam);
    if (!beam) {
      ready.filter((f) => f.kind === 'moth').sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x)).slice(0, 2).forEach((m) => dive(g, m, false, q));
    }
    return;
  }
  dive(g, pick(ready));
}

function killFoe(g, f) {
  g.foes.splice(g.foes.indexOf(f), 1);
  if (--g.nextDrop <= 0 && !g.bubbles.length) dropBubble(g, f.x, f.y);
  const bright = lampFull(g) ? BRIGHT : 1;
  const pts = bright * (isParade(g.stage) ? 100 : KINDS[f.kind].score * (f.diving || f.st === 'path' ? 2 : 1) * (f.captive ? 3 : 1));
  if (f.diving && !lampFull(g)) {
    g.lamp = Math.min(LAMP, g.lamp + (f.kind === 'queen' ? 2 : 1));
    if (lampFull(g)) emit(g, 'lamp');
  }
  if (isParade(g.stage)) g.paradeHits++;
  else if (f.kind === 'queen' && g.foes.length && g.t > g.brave) { g.brave = g.t + 9; g.flinch = FLINCH; g.scare = { x: f.x, y: f.y }; emit(g, 'flinch'); }
  addScore(g, pts);
  emit(g, 'boom', { x: f.x, y: f.y, kind: f.kind, pts: f.diving || f.captive ? pts : 0 });
  if (f.captive) { g.freed = { x: f.x, y: f.y - 24, a: 0 }; emit(g, 'freed'); }
}
function hurtShip(g, x) {
  const s = g.ship;
  emit(g, 'crash', { x, y: s.y });
  if (s.twin) {
    s.x += x < s.x ? 13 : -13; s.twin = false; s.inv = 1.5;
    return;
  }
  loseShip(g);
}
function loseShip(g) {
  g.ship.up = false; g.ship.back = 1.9; g.lives--; g.lamp = 0; weaken(g.ship);
}

// ---------- one tick. input: { x, y: where the ship should go, fire: true/false } ----------
export function step(g, dt, input) {
  g.t += dt; g.pt += dt; g.flinch = Math.max(0, g.flinch - dt);
  const s = g.ship;
  if (g.phase === 'over') { moveFoes(g, dt); moveShots(g, dt); return; }
  if (g.phase === 'intro' && g.pt > 1.7) { g.phase = 'play'; g.pt = 0; }
  if (g.phase === 'clear' && g.pt > (isParade(g.stage) ? 3 : 1.3)) nextStage(g);

  // the ship
  if (s.up) {
    const edge = s.twin ? 28 : 16, to = clamp(input.x ?? s.x, edge, W - edge);
    s.vx = clamp(to - s.x, -480 * dt, 480 * dt);
    s.x = clamp(s.x + s.vx, edge, W - edge);
    s.y = clamp(s.y + clamp((input.y ?? s.y) - s.y, -420 * dt, 420 * dt), g.shipY - CLIMB, g.shipY);
    s.inv = Math.max(0, s.inv - dt);
    s.cool -= dt;
    const n = guns(g).length;
    if (input.fire && s.cool <= 0 && g.phase !== 'intro' && g.shots.filter((b) => b.main).length <= 2 * n) fireGuns(g);
    if (input.fire && g.phase === 'play') launch(g, dt);
  } else if ((s.back -= dt) <= 0) {
    const calm = !g.foes.some((f) => f.diving || f.st === 'snare') || s.back < -4;
    if (g.lives <= 0) { g.phase = 'over'; g.pt = 0; emit(g, 'over'); }
    else if (calm) { Object.assign(s, { up: true, x: W / 2, y: g.shipY, inv: 2.2 }); g.bolts = []; emit(g, 'ready'); }
  }

  // a rescued ship floats back to join you
  if (g.freed) {
    const r = g.freed;
    if (s.up && g.phase !== 'intro') {
      const dx = s.x + 26 - r.x, dy = s.y - r.y, d = Math.hypot(dx, dy), m = 230 * dt;
      r.a += dt * 6 * Math.min(1, d / 120);
      if (d <= m + 2) { s.twin = true; s.x = clamp(s.x + 13, 28, W - 28); s.inv = Math.max(s.inv, 1); g.freed = null; emit(g, 'twin'); }
      else { r.x += (dx / d) * m; r.y += (dy / d) * m; }
    }
  }

  if (input.flare && s.up && lampFull(g) && g.phase === 'play') setOff(g);
  moveFlare(g, dt);
  moveShots(g, dt);
  if (g.phase === 'play') {
    moveFoes(g, dt);
    const settled = g.foes.every((f) => f.st !== 'wait' && !(f.st === 'path' && !f.diving));
    if (!isParade(g.stage)) {
      if (settled) g.settle = Math.min(1, g.settle + dt);
      if (settled && s.up && !g.flinch && (g.diveT -= dt) <= 0) {
        chooseDive(g);
        g.diveT = Math.max(0.16, 1.75 - g.stage * 0.1 - might(g) * 0.1) * (g.foes.length < 8 ? 0.6 : 1) * (0.7 + rnd(g) * 0.6);
      }
    }
    collide(g);
    if (!g.foes.length && !g.freed && (s.up || g.lives > 0)) {
      g.phase = 'clear'; g.pt = 0; g.bolts = [];
      if (isParade(g.stage)) {
        const all = g.paradeHits === 40;
        addScore(g, all ? 10000 : 0);
        emit(g, 'parade', { hits: g.paradeHits, all });
      } else emit(g, 'clear');
    }
  }
}

function moveShots(g, dt) {
  for (const b of g.shots) { b.x += (b.vx || 0) * dt; b.y += (b.vy ?? -SHOT_SPEED) * dt; }
  g.shots = g.shots.filter((b) => b.y > -12 && b.x > -8 && b.x < W + 8);
  moveMissiles(g, dt); moveBubbles(g, dt);
  for (const b of g.bolts) { b.x += b.vx * dt; b.y += b.vy * dt; }
  g.bolts = g.bolts.filter((b) => b.y < g.H + 12);
}

function moveFoes(g, dt) {
  const s = g.ship;
  for (const f of g.foes) {
    f.flash = Math.max(0, f.flash - dt);
    if (f.stun > 0) { f.stun -= dt; continue; }
    if (f.st === 'wait') {
      if ((f.wait -= dt) > 0) continue;
      f.st = 'path'; f.s = 0; [f.x, f.y] = f.path[0];
    }
    if (f.st === 'path') {
      f.s += f.v * dt;
      if (f.fire.length && f.s >= f.fire[0]) { f.fire.shift(); shoot(g, f); }
      const i = f.s / GAP, k = Math.floor(i), p = f.path;
      if (k >= p.length - 1) {
        [f.x, f.y] = p[p.length - 1];
        if (f.then === 'wrap') { f.y = -30; f.st = 'home'; f.diving = false; }
        else if (f.then === 'beam') { f.st = 'beam'; f.beam = 0; emit(g, 'beam'); }
        else f.st = f.then;
        f.path = null; f.then = null;
      } else {
        const a = p[k], b = p[k + 1], t = i - k;
        f.x = a[0] + (b[0] - a[0]) * t; f.y = a[1] + (b[1] - a[1]) * t;
        turnTo(f, heading(b[0] - a[0], b[1] - a[1]), Math.min(1, dt * 14));
      }
    } else if (f.st === 'home') {
      const [tx, ty] = slotPos(g, f), dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy), m = 250 * dt;
      if (d <= m + 1) { f.st = 'form'; f.x = tx; f.y = ty; }
      else {
        f.x += (dx / d) * m; f.y += (dy / d) * m;
        turnTo(f, d < 60 ? 0 : heading(dx, dy), Math.min(1, dt * 9));
      }
    } else if (f.st === 'form') {
      [f.x, f.y] = slotPos(g, f);
      turnTo(f, 0, Math.min(1, dt * 8));
    } else if (f.st === 'beam') {
      f.beam += dt;
      turnTo(f, 0, Math.min(1, dt * 8));
      f.x += clamp(s.x - f.x, -16 * dt, 16 * dt);
      const open = f.beam > 0.6 && f.beam < 3.2;
      if (open && s.up && !s.inv && !s.twin && g.phase === 'play' && s.y > f.y + 20
        && Math.abs(s.x - f.x) < 8 + (22 * (s.y - f.y)) / (g.shipY - f.y)) {
        f.st = 'snare'; f.beam = 0; f.sx = s.x; f.sy = s.y;
        loseShip(g); s.back = 3; emit(g, 'snared');
      } else if (f.beam > 3.8) dive(g, f);
    } else if (f.st === 'snare') {
      f.beam += dt;
      if (f.beam > 1.7) { f.captive = true; f.st = 'home'; f.diving = false; }
    }
  }
  g.foes = g.foes.filter((f) => f.st !== 'gone');
}

// true if it was destroyed
function damage(g, f, n = 1) {
  f.hp -= n;
  if (f.hp > 0) { f.flash = 0.12; emit(g, 'dent', { x: f.x, y: f.y }); return false; }
  if (f.st === 'snare') f.captive = true; // the ship it was still reeling in gets away
  killFoe(g, f);
  return true;
}
function collide(g) {
  for (let j = g.shots.length - 1; j >= 0; j--) {
    const b = g.shots[j];
    for (let i = g.foes.length - 1; i >= 0; i--) {
      const f = g.foes[i];
      if (f.st === 'wait' || Math.abs(f.x - b.x) > f.r + (b.laser || 0) || Math.abs(f.y - b.y) > f.r + (b.laser ? 10 : 4)) continue;
      if (b.laser) {
        if (b.hit.includes(f.id)) continue;
        if (!b.hit.length) g.hits++;
        b.hit.push(f.id);
        damage(g, f, b.laser === 3 ? 2 : 1);
        if (b.hit.length <= b.pierce) continue;
        g.shots.splice(j, 1);
      } else { g.shots.splice(j, 1); g.hits++; damage(g, f); }
      break;
    }
  }
  for (let j = g.missiles.length - 1; j >= 0; j--) {
    const m = g.missiles[j];
    if (!g.foes.some((f) => f.st !== 'wait' && Math.hypot(f.x - m.x, f.y - m.y) < f.r + 5)) continue;
    g.missiles.splice(j, 1);
    emit(g, 'blast', { x: m.x, y: m.y });
    // the blast reaches a close neighbour too
    for (const f of g.foes.filter((f) => f.st !== 'wait' && Math.hypot(f.x - m.x, f.y - m.y) < 30)) damage(g, f);
  }
  const s = g.ship;
  if (!s.up || s.inv > 0 || isParade(g.stage)) return;
  for (const x of guns(g)) {
    const bi = g.bolts.findIndex((b) => Math.hypot(b.x - x, b.y - s.y) < 11);
    if (bi >= 0) { g.bolts.splice(bi, 1); hurtShip(g, x); return; }
    const fi = g.foes.findIndex((f) => f.st !== 'wait' && f.st !== 'snare' && !(f.stun > 0) && Math.hypot(f.x - x, f.y - s.y) < f.r + 7);
    if (fi >= 0) { killFoe(g, g.foes[fi]); hurtShip(g, x); return; }
  }
}

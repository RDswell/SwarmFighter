// node test/sim.mjs  - checks the rules, then lets the demo player play whole games.
import assert from 'node:assert/strict';
import { newGame, nextStage, step, dive, formation, isParade, upgrade, LAMP, lampFull, NEWS, SHIELD, isGiant, giantLeft, glowOf, W, CLIMB, UPGRADES } from '../src/sim.js';
import { bot } from '../src/bot.js';
import { dailyFor, dateKey, TWISTS } from '../src/daily.js';
import { newPace, pace, applied } from '../src/pace.js';
import { newRun, note, check, stars, GOALS, SHIPS } from '../src/goals.js';

const DT = 1 / 120;
const run = (g, secs, input = () => ({})) => { for (let i = 0; i < secs / DT; i++) { step(g, DT, input(g)); g.ev.length = 0; } };
const settle = (g) => { for (let i = 0; i < 40 / DT && !(g.phase === 'play' && g.foes.every((f) => f.st === 'form')); i++) { g.diveT = 9; g.ship.inv = 9; step(g, DT, {}); } g.ship.inv = 0; g.bolts = []; };

// every shape fits on the screen and holds the same swarm
for (let st = 1; st < 30; st++) {
  if (isParade(st) || isGiant(st)) continue;
  const { slots } = formation(st);
  assert.equal(slots.length, 38);
  for (const a of slots) {
    assert.ok(Math.abs(a.x) * 1.04 + 13 + 12 < W / 2, `stage ${st} too wide`);
    for (const b of slots) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 22, `stage ${st} overlap`);
  }
}

// the whole swarm arrives and settles
for (const H of [560, 640, 780]) {
  const g = newGame({ H }); settle(g);
  assert.ok(g.foes.every((f) => f.st === 'form'), 'all settle');
  assert.ok(Math.max(...g.foes.map((f) => f.y)) < g.shipY - 170, 'room to fly at ' + H);
}

// snared, then rescued, then two ships side by side
{
  const g = newGame(); settle(g);
  const q = g.foes.find((f) => f.kind === 'carrier');
  dive(g, q, true);
  for (let i = 0; i < 12 / DT && !q.captive; i++) { g.diveT = 9; step(g, DT, { x: q.x }); }
  assert.ok(q.captive, 'the carrier takes the ship'); assert.equal(g.lives, 2);
  for (let i = 0; i < 6 / DT && !g.ship.up; i++) { g.diveT = 9; step(g, DT, {}); }
  assert.ok(g.ship.up, 'a new ship arrives');
  q.hp = 1; g.shots.push({ x: q.x, y: q.y }); g.diveT = 9; step(g, DT, {});
  assert.ok(g.freed, 'shooting her frees it');
  for (let i = 0; i < 6 / DT && !g.ship.twin; i++) { g.diveT = 9; step(g, DT, {}); }
  assert.ok(g.ship.twin, 'they join up');
  g.ship.inv = 0; g.bolts = [{ x: g.ship.x - 13, y: g.shipY, vx: 0, vy: 1 }];
  step(g, DT, {});
  assert.ok(!g.ship.twin && g.ship.up && g.lives === 2, 'a hit costs the twin, not a life');
}

// up and down: the ship climbs, stops at its limits, and is hit where it really is
{
  const g = newGame(); settle(g); const go = (y) => { for (let i = 0; i < 1 / DT; i++) { g.diveT = 9; step(g, DT, { y }); } };
  go(0); assert.equal(g.ship.y, g.shipY - CLIMB, 'top limit');
  assert.ok(Math.max(...g.foes.map((f) => f.y)) < g.ship.y - 20, 'never flies into the resting swarm');
  g.bolts = [{ x: g.ship.x, y: g.shipY, vx: 0, vy: 1 }]; step(g, DT, {}); assert.ok(g.ship.up, 'a shot below misses');
  g.bolts = [{ x: g.ship.x, y: g.ship.y, vx: 0, vy: 1 }]; step(g, DT, {}); assert.ok(!g.ship.up, 'a shot on it hits');
  for (let i = 0; i < 6 / DT && !g.ship.up; i++) { g.diveT = 9; step(g, DT, {}); }
  assert.equal(g.ship.y, g.shipY, 'a new ship starts at the bottom');
  go(9999); assert.equal(g.ship.y, g.shipY, 'bottom limit');
}

// upgrades: bubbles drop, can be caught or missed, grow, swap, and shrink when a ship is lost
{
  const g = newGame(); settle(g); const s = g.ship;
  const tick = (n = 1, i = {}) => { for (let k = 0; k < n; k++) { g.diveT = 9; step(g, DT, i); } };
  g.nextDrop = 1; g.shots.push({ x: g.foes[0].x, y: g.foes[0].y }); g.foes[0].hp = 1; tick();
  assert.equal(g.bubbles.length, 1, 'a destroyed enemy drops a bubble');
  g.bubbles = [{ x: 40, y: s.y, kind: 'side', t: 0 }]; tick(300); assert.ok(!s.side && !g.bubbles.length, 'missed bubbles leave');
  for (const k of ['side', 'spread', 'missile']) { g.bubbles = [{ x: s.x, y: s.y, kind: k, t: 0 }]; tick(); }
  assert.deepEqual([s.side, s.gun, s.gunLv, s.missile], [1, 'spread', 1, 1]);
  for (let i = 0; i < 9; i++) for (const k in UPGRADES) if (k !== 'laser') upgrade(g, k);
  assert.deepEqual([s.side, s.gunLv, s.missile], [2, 3, 3], 'levels stop at the top');
  upgrade(g, 'laser'); assert.deepEqual([s.gun, s.gunLv], ['laser', 3], 'swapping keeps the level');
  g.bolts = [{ x: s.x, y: s.y, vx: 0, vy: 1 }]; tick();
  assert.deepEqual([s.up, s.side, s.gunLv, s.missile], [false, 1, 2, 2], 'a lost ship costs one level');
}
for (const [kind, secs] of [['laser', 3], ['spread', 3], ['side', 3], ['missile', 8]]) { // every weapon really destroys things
  const g = newGame(); settle(g); g.nextDrop = 999; for (let i = 0; i < 3; i++) upgrade(g, kind);
  const plain = newGame(); settle(plain); plain.nextDrop = 999;
  for (const q of [g, plain]) for (let i = 0; i < secs / DT; i++) { q.diveT = 9; q.ship.inv = 9; step(q, DT, { fire: true }); }
  assert.ok(g.foes.length < plain.foes.length, kind + ' beats the plain gun: ' + g.foes.length + ' against ' + plain.foes.length);
}

// the lamp fills from divers, and the flare clears shots and stuns whoever is attacking
{
  const g = newGame(); settle(g); g.nextDrop = 999; const hit = (f) => { f.hp = 1; g.shots = [{ x: f.x, y: f.y }]; g.diveT = 9; step(g, DT, {}); };
  hit(g.foes.find((f) => f.st === 'form' && f.kind === 'drone')); assert.equal(g.lamp, 0, 'resting craft give no light');
  const d = g.foes.find((f) => f.kind === 'drone'); dive(g, d); hit(d); assert.equal(g.lamp, 1);
  step(g, DT, { flare: true }); assert.ok(!g.flare, 'needs a full lamp');
  g.lamp = LAMP; const m = g.foes.find((f) => f.kind === 'drone'); const was = g.score; hit(m); assert.equal(g.score - was, 75, 'a full lamp pays more');
  const a = g.foes.find((f) => f.kind === 'raider'); dive(g, a); g.bolts = [{ x: 50, y: 300, vx: 0, vy: 60 }, { x: 300, y: 400, vx: 0, vy: 60 }];
  step(g, DT, { flare: true }); assert.equal(g.lamp, 0);
  for (let i = 0; i < 0.9 / DT; i++) { g.diveT = 9; step(g, DT, {}); }
  assert.equal(g.bolts.length, 0, 'shots are gone'); assert.ok(a.stun > 0, 'the diver is stunned');
  const y = a.y; step(g, DT, {}); assert.equal(a.y, y); for (let i = 0; i < 3 / DT; i++) { g.diveT = 9; step(g, DT, {}); } assert.notEqual(a.y, y, 'it wakes up');
  g.lamp = LAMP; g.ship.inv = 0; g.bolts = [{ x: g.ship.x, y: g.ship.y, vx: 0, vy: 1 }]; step(g, DT, {}); assert.equal(g.lamp, 0, 'losing a ship empties the lamp');
}

// every stage up to 16 brings something new
for (let st = 2; st <= 16; st++) assert.ok(NEWS[st], 'news for stage ' + st);

// new craft
{
  const at = (stage, kind) => { const g = newGame({ stage }); settle(g); g.nextDrop = 999; const f = g.foes.find((o) => o.kind === kind); assert.ok(f, kind + ' in stage ' + stage); return [g, f]; };
  const up = (g, f) => { g.diveT = 9; g.shots = [{ x: f.x, y: f.y }]; step(g, DT, {}); };
  let [g, f] = at(3, 'bulwark'); f.hp = 1;
  up(g, f); assert.ok(g.foes.includes(f) && f.shield === SHIELD - 1, 'a shot from the front bounces off');
  g.shots = [{ x: f.x, y: f.y, vx: 600, vy: -60 }]; step(g, DT, {}); assert.ok(!g.foes.includes(f), 'a shot from the side gets through');
  f = g.foes.find((o) => o.kind === 'bulwark'); f.hp = 1; for (let i = 0; i < SHIELD; i++) up(g, f); assert.equal(f.shield, 0, 'the shield breaks'); up(g, f); assert.ok(!g.foes.includes(f));
  [g, f] = at(5, 'twinpod'); const n = g.foes.length; up(g, f); assert.equal(g.foes.length, n + 1); assert.equal(g.foes.filter((o) => o.kind === 'pod').length, 2, 'it splits');
  for (let i = 0; i < 8 / DT; i++) { g.diveT = 9; g.ship.inv = 9; step(g, DT, {}); } assert.ok(!g.foes.some((o) => o.kind === 'pod'), 'little ones fly away');
  [g, f] = at(9, 'phantom'); let hid = 0, lit = 0;
  for (let i = 0; i < 6 / DT; i++) { g.diveT = 9; step(g, DT, {}); if (glowOf(g, f) < 0.3) hid++; if (glowOf(g, f) > 0.9) lit++; } assert.ok(hid > 100 && lit > 100, 'it comes and goes');
  while (glowOf(g, f) > 0.1) { g.diveT = 9; step(g, DT, {}); } f.hp = 1; up(g, f); assert.ok(g.foes.includes(f), 'shots pass through a faded phantom');
  while (glowOf(g, f) < 0.9) { g.diveT = 9; step(g, DT, {}); } up(g, f); assert.ok(!g.foes.includes(f));
  [g, f] = at(13, 'fireship'); f.hp = 1; g.bolts = []; up(g, f); assert.equal(g.bolts.length, 3, 'it bursts into sparks');
  [g, f] = at(13, 'fireship'); f.hp = 1; g.bolts = []; f.stun = 1; up(g, f); assert.equal(g.bolts.length, 0, 'but not when stunned');
}

// giants: each can be beaten, with poor or rich weapons, in a sensible time, and cannot be rammed to death
for (const [stage, name] of [[8, 'leader'], [16, 'convoy'], [24, 'citadel'], [32, 'leader']]) for (const rich of [0, 2]) {
  const g = newGame({ stage: stage - 1, H: 780 }); for (let i = 0; i < rich; i++) for (const k of ['side', 'spread', 'missile']) upgrade(g, k);
  g.foes = []; let inp = {}, t0 = 0, tick = 0, gifts = 0;
  for (let i = 0; i < 160 / DT && g.stage <= stage; i++) {
    if (tick++ % 8 === 0) inp = bot(g); g.ship.inv = 9; step(g, DT, inp);
    if (g.stage === stage) { t0 ||= g.t; assert.ok(giantLeft(g) >= 0 && giantLeft(g) <= 1); gifts += g.ev.filter((e) => e.e === 'bubble').length; } g.ev.length = 0;
  }
  const secs = Math.round(g.t - t0); console.log(name, 'stage', stage, rich ? 'well armed' : 'plain gun', secs + 's', gifts, 'bubbles');
  assert.equal(g.stage, stage + 1, name + ' can be beaten'); assert.ok(secs > 9 && secs < 90, name + ' takes ' + secs); assert.ok(gifts >= 2);
}
{
  const g = newGame({ stage: 16 }); const m = g.foes[0], hp = giantLeft(g);
  for (let i = 0; i < 60 / DT && m.y < g.shipY - CLIMB + 5; i++) { g.ship.inv = 9; step(g, DT, {}); }
  g.ship.x = m.x; g.ship.y = m.y; g.ship.inv = 0; g.bolts = []; step(g, DT, { x: m.x, y: m.y }); assert.ok(!g.ship.up && giantLeft(g) === hp, 'ramming only hurts you');
}

// the daily swarm: one per date, the same for everyone, whatever happened in earlier stages
{
  assert.equal(dateKey(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
  const day = dailyFor('2027-01-05'); assert.deepEqual(day, dailyFor('2027-01-05')); assert.notEqual(day.seed, dailyFor('2027-01-06').seed);
  assert.equal(new Set(Array.from({ length: 7 }, (_, i) => dailyFor('2027-02-0' + (i + 1)).name)).size, TWISTS.length, 'a different twist each day of the week');
  const start = (seed, lose) => { const g = newGame({ day, seed }); if (lose) for (let i = 0; i < 400; i++) step(g, DT, { x: 30, fire: true }); g.stage = 4; nextStage(g); return JSON.stringify([g.seed, g.foes.map((f) => [f.kind, f.hp, f.slot, f.wait])]); };
  assert.equal(start(1, false), start(999, true), 'stage 5 is the same for two different players');
  for (const t of TWISTS) for (let st = 1; st < 24; st++) { const g = newGame({ stage: st, day: { ...t, seed: st, hull: 'dart' } }); assert.ok(g.foes.length); if (t.cast[0] && !isParade(st) && !isGiant(st)) assert.ok(g.foes.some((f) => f.kind === 'bulwark')); }
}

// every ship destroys things, and a lance bolt punches through
for (const { id } of SHIPS) {
  const g = newGame({ hull: id }); settle(g); g.nextDrop = 999; const n = g.foes.length;
  for (let i = 0; i < 4 / DT; i++) { g.diveT = 9; g.ship.inv = 9; step(g, DT, { fire: true }); } assert.ok(g.foes.length < n - 1, id + ' hits things');
}
{ const g = newGame({ hull: 'lance' }); settle(g); g.nextDrop = 999; const [a, b] = g.foes; for (const f of g.foes) f.hp = 1; g.foes = [a, b]; a.slot = { x: 0, y: 40 }; b.slot = { x: 0, y: 0 };
  step(g, DT, {}); g.shots = [{ x: a.x, y: a.y, vx: 0, vy: -760, dmg: 3 }]; for (let i = 0; i < 20; i++) { g.diveT = 9; step(g, DT, {}); } assert.equal(g.foes.length, 0, 'one bolt, two craft'); }

// goals: each can be reached, none counts twice, and ships unlock in order
{
  const done = {}, r = newRun(), g = { stage: 3, score: 500 }; assert.equal(check(r, done).length, 0);
  note(r, { e: 'twin' }, g); assert.deepEqual(check(r, done).map((q) => q.id), ['rescue']); assert.equal(check(r, done).length, 0);
  note(r, { e: 'lost' }, { stage: 6, score: 0 }); check(r, done); assert.ok(done.stage5 && !done.whole, 'losing a ship spoils that one');
  const all = {}; const k = newRun(); Object.assign(k, { stage: 17, score: 2e5, rescues: 3, perfect: 1, felled: { leader: true, convoy: true }, dazzled: 9, maxed: 1, days: 3 }); check(k, all); assert.equal(stars(all), GOALS.length);
  assert.ok(SHIPS.every((q, i) => q.stars <= GOALS.length && (!i || q.stars > SHIPS[i - 1].stars)));
}

// losing a carrier makes the swarm hold back, then settle again
{
  const g = newGame(); settle(g); g.diveT = 0.05; g.nextDrop = 99;
  const q = g.foes.find((f) => f.kind === 'carrier'), n = g.foes.find((f) => f.kind === 'raider'), y = n.y;
  q.hp = 1; g.shots.push({ x: q.x, y: q.y }); step(g, DT, {}); assert.ok(g.flinch > 1);
  let moved = 0; for (let i = 0; i < 1 / DT; i++) { step(g, DT, {}); moved = Math.max(moved, Math.abs(n.y - y)); assert.ok(!g.foes.some((f) => f.diving), 'nobody dives'); }
  assert.ok(moved > 2, 'they shrink away'); run(g, 0.3); assert.equal(g.flinch, 0);
}

// doing nothing loses
{ const g = newGame(); run(g, 240); assert.equal(g.phase, 'over', 'idle player loses'); }

// a parade cannot hurt you and always ends
{ const g = newGame({ stage: 4 }); for (let i = 0; i < 60 / DT && g.stage === 4; i++) step(g, DT, {}); assert.equal(g.stage, 5); assert.equal(g.lives, 3); }

// whole games by the demo player
const res = [];
for (let seed = 1; seed <= 24; seed++) {
  const g = newGame({ seed, H: seed % 2 ? 640 : 780 });
  let twin = 0, power = 0, tick = 0, inp = {}, slow = 0, was = 1, since = 0;
  while (g.phase !== 'over' && g.t < 1500) {
    if (tick++ % 8 === 0) { inp = bot(g); if (seed % 3 === 0) inp.y = g.shipY - CLIMB * (0.5 + 0.5 * Math.sin(g.t)); }
    step(g, DT, inp);
    if (g.ev.some((e) => e.e === 'twin')) twin++;
    power += g.ev.filter((e) => e.e === 'power').length;
    g.ev.length = 0;
    if (g.stage !== was) { was = g.stage; since = g.t; }
    slow = Math.max(slow, g.t - since);
    assert.ok(Number.isFinite(g.score) && Number.isFinite(g.ship.x));
    for (const f of g.foes) assert.ok(Number.isFinite(f.x + f.y + f.a));
  }
  res.push({ seed, stage: g.stage, score: g.score, secs: Math.round(g.t), twin, power, slow: Math.round(slow), acc: Math.round(100 * g.hits / g.fired) });
}
console.table(res);
assert.ok(res.every((r) => r.slow < 240), 'no stage gets stuck');
assert.ok(res.filter((r) => r.stage >= 3).length > 12, 'most games pass stage 2');

// detail drops only when that helps, and comes back when it does not
{
  const play = (p, dt, secs) => { for (let t = 0; t < secs; t += dt(p.level)) { pace(p, dt(p.level)); if (p.change) applied(p); } return p.level; };
  assert.equal(play(newPace(), () => 1 / 60, 60), 0, 'a fast phone keeps full detail');
  assert.equal(play(newPace(), (l) => [0.034, 0.017, 0.017][l], 60), 1, 'a slow phone settles where it is smooth');
  assert.equal(play(newPace(), (l) => [0.05, 0.034, 0.017][l], 60), 2);
  assert.equal(play(newPace(), () => 1 / 30, 60), 0, 'Low Power Mode keeps full detail');
}

// a beginner: slow to react, shaky aim, only looks a few times a second
const first = [], gentle = [];
for (const easy of [false, true]) for (let seed = 1; seed <= 60; seed++) {
  const g = newGame({ seed, H: 780, easy }); let tick = 0, inp = {}, r = seed * 7919;
  while (g.phase !== 'over' && g.t < 900) {
    if (tick++ % 42 === 0) { inp = bot(g); r = (r * 16807) % 2147483647; inp.x += ((r / 2147483647) - 0.5) * 90; }
    step(g, DT, inp); g.ev.length = 0;
  }
  (easy ? gentle : first).push(g.stage);
}
const reach3 = first.filter((s) => s >= 3).length / first.length;
console.log('beginner stages', first.sort((a, b) => a - b).join(' '), '- reaches stage 3 in', Math.round(reach3 * 100) + '% of games');
const mid = (a) => a.sort((p, q) => p - q)[a.length >> 1];
console.log('on Easy          ', gentle.sort((a, b) => a - b).join(' '));
assert.ok(gentle.filter((s) => s >= 3).length >= 57, 'Easy lets almost every beginner through'); assert.ok(mid(gentle) >= mid(first) + 3);
assert.ok(1 - (1 - reach3) ** 3 > 0.85, 'a beginner should usually reach stage 3 within three tries');

// is holding a full lamp a real choice? the same player, three habits
const habits = { 'never flares': () => false, 'flares at once': (g) => lampFull(g), 'flares when cornered': (g, i) => i.flare };
const avg = {};
for (const [name, when] of Object.entries(habits)) {
  let score = 0, secs = 0, used = 0;
  for (let seed = 101; seed <= 180; seed++) {
    const g = newGame({ seed, H: 780 }); let tick = 0, inp = {};
    while (g.phase !== 'over' && g.t < 900) { if (tick++ % 8 === 0) { inp = bot(g); inp.flare = when(g, inp); } step(g, DT, inp); used += g.ev.filter((e) => e.e === 'flare').length; g.ev.length = 0; }
    score += g.score / 80; secs += g.t / 80;
  }
  avg[name] = { score: Math.round(score), seconds: Math.round(secs), 'flares a game': +(used / 80).toFixed(1) };
}
console.table(avg);
assert.ok(avg['flares when cornered'].score > avg['never flares'].score && avg['flares when cornered'].score > avg['flares at once'].score, 'judgement should beat habit');
console.log('all good');

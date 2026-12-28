import { W, CLIMB, UPGRADES, LAMP, lampFull, NEWS, isGiant, giantOf, giantLeft, newGame, step, resize, isParade } from './sim.js';
import { bot } from './bot.js';
import { newRun, note, check, stars, GOALS, SHIPS } from './goals.js';
import { dailyFor, dateKey, dateName } from './daily.js';
import { scoreCard } from './card.js';
import { newPace, pace, applied, DETAIL } from './pace.js';
import { look, prepare, sky, draw, icon, COLORS, SKIES } from './art.js';
import { sound, wake, hush, play, music } from './sound.js';

const $ = (id) => document.getElementById(id);
const cv = $('game'), c = cv.getContext('2d', { alpha: false });
const DT = 1 / 120;
const store = { // the game was first called Swarmlight; scores saved then still count
  get(k, d) { try { return JSON.parse(localStorage.getItem('swarmfighter.' + k) ?? localStorage.getItem('swarmlight.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('swarmfighter.' + k, JSON.stringify(v)); } catch { /* private browsing */ } },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let g, mode = 'title', scale = 1, H = 720, top = 60, bottom = 112, bg, bgKey = '';
let want = W / 2, wantY = 0, best = store.get('best', 0), last = 0, left = 0, demoIn = {}, tick = 0;
const fx = { bits: [], words: [], shake: 0, lean: 0, slow: 0, left: false };
const DRAG = { slow: 1, normal: 1.35, fast: 1.8 };
let drag = store.get('drag', 'normal'), hand = store.get('hand', 'right'), back = 'title';
if (!DRAG[drag]) drag = 'normal';
// what this game is: 'normal', 'daily' (the day's one try) or 'practice' (today's swarm again, for fun)
let kind = 'normal', run = newRun(), won = [];
const done = store.get('goals', {});
let hull = store.get('ship', 'dart'), daily = store.get('daily', {}), days = store.get('days', []);
let level = store.get('level', 'normal'), view = store.get('view', 'off'), bestEasy = store.get('bestEasy', 0), shortGames = 0;
const speed = newPace();
let ticking = false;
const unlocked = (q) => stars(done) >= q.stars;
if (!SHIPS.some((q) => q.id === hull && unlocked(q))) hull = 'dart';
sound.on = store.get('sound', true); sound.music = store.get('music', true);

// ---------- fit the screen, clear of the notch and the home bar ----------
function fit() {
  const w = innerWidth, h = innerHeight, cs = getComputedStyle(document.documentElement);
  const inset = (n) => parseFloat(cs.getPropertyValue(n)) || 0;
  const wide = Math.min(w, h * 0.66);
  scale = wide / W; H = h / scale;
  const dpr = Math.min(3, devicePixelRatio || 1) * DETAIL[speed.level];
  look({ lite: speed.level > 0, clear: view === 'on' });
  cv.width = Math.round(wide * dpr); cv.height = Math.round(h * dpr);
  cv.style.width = wide + 'px'; cv.style.height = h + 'px';
  $('stage').style.width = wide + 'px';
  prepare(scale * dpr);
  top = 44 + (parseFloat(getComputedStyle($('safe')).paddingTop) || inset('--t')) / scale;
  bottom = Math.max(H < 600 ? 78 : 112, (parseFloat(getComputedStyle($('safe')).paddingBottom) || 0) / scale + 88);
  bgKey = '';
  if (g) resize(g, H, top, bottom);
}
function backdrop() {
  const n = Math.floor((g.stage - 1) / 4) % SKIES.length, k = n + ':' + H + ':' + cv.width;
  if (k !== bgKey) { bg = sky(H, n); bgKey = k; }
}

// ---------- screens ----------
const SUBS = ['settings', 'ships', 'goals'];
function show(m) {
  mode = m;
  document.body.dataset.mode = m;
  for (const id of ['title', 'paused', 'over', 'card', ...SUBS]) $(id).hidden = id !== m;
  $('hud').hidden = onTitle();
  if (m === 'title') titleText();
  if (m === 'ships') shipList();
  if (m === 'goals') goalList();
  if (m !== 'play') $('say').hidden = $('toast').hidden = true;
  if (m === 'settings') $('levelRow').hidden = back !== 'title'; // a game keeps the difficulty it started with
  if (document.body.classList.contains('pad')) buttons()[0]?.focus();
  if (!ticking) { ticking = true; last = performance.now(); requestAnimationFrame(frame); }
}
const onTitle = () => mode === 'title' || (SUBS.includes(mode) && back === 'title');
const frozen = () => mode === 'paused' || (SUBS.includes(mode) && back === 'paused');
const played = () => daily.date === dateKey();
function titleText() {
  const easy = level === 'easy';
  $('best').textContent = (easy ? bestEasy : best).toLocaleString(); $('bestNote').textContent = easy ? ' on Easy' : ''; $('starCount').textContent = stars(done) + '/' + GOALS.length;
  const day = dailyFor(dateKey());
  $('daily1').textContent = played() ? 'Today: ' + daily.score.toLocaleString() : 'Daily swarm';
  $('daily2').textContent = played() ? 'Practise it. New swarm tomorrow' : day.name + '. One try';
}
function shipList() {
  const have = stars(done);
  $('shipRows').replaceChildren(...SHIPS.map((q) => {
    const b = document.createElement('button'), pic = document.createElement('canvas'), t = document.createElement('span'), n = document.createElement('b'), a = document.createElement('small');
    pic.width = pic.height = 132; const x = pic.getContext('2d'); x.scale(3, 3); icon(x, 'ship_' + q.id, 22, 22);
    n.textContent = q.name; a.textContent = unlocked(q) ? q.about : `Earn ${q.stars - have} more star${q.stars - have === 1 ? '' : 's'}`;
    t.append(n, a); b.append(pic, t); b.className = 'ship'; b.value = q.id; b.disabled = !unlocked(q); b.setAttribute('aria-pressed', q.id === hull);
    b.onclick = () => { hull = q.id; store.set('ship', hull); shipList(); };
    return b;
  }));
}
function goalList() {
  $('goalRows').replaceChildren(...GOALS.map((q) => { const li = document.createElement('li'); li.textContent = q.name; if (done[q.id]) { li.className = 'done'; li.setAttribute('aria-label', q.name + ', done'); } return li; }));
  const next = SHIPS.find((q) => !unlocked(q));
  $('goalNote').textContent = `${stars(done)} of ${GOALS.length} stars. ` + (next ? `${next.name} unlocks at ${next.stars}.` : 'Every ship is yours.');
}
const world = () => ({ H, top, bottom, seed: (Math.random() * 1e9) | 0 });
function demo() { g = newGame({ ...world(), stage: 1, hull }); g.phase = 'play'; fx.bits = []; fx.words = []; }
function start(what = 'normal') {
  wake();
  kind = what; run = newRun(); won = [];
  const day = kind === 'normal' ? null : dailyFor(kind === 'practice' ? daily.date : dateKey());
  g = newGame({ ...world(), hull, day, easy: level === 'easy' });
  if (kind === 'daily') {
    daily = { date: day.date, score: 0 }; store.set('daily', daily);
    if (!days.includes(day.date)) store.set('days', (days = [...days, day.date].slice(-60)));
  }
  run.days = days.length;
  want = g.ship.x; wantY = g.ship.y; held = null; flare = false; left = 0; fx.slow = 0;
  fx.bits = []; fx.words = []; toasts.length = 0; toastT = 0;
  show('play'); day ? say(day.name, day.note, 2.8) : say('Stage 1', 'Drag to fly: up, down, left, right'); play({ e: 'start' }); hud();
}
// the day's score is kept as you go, so closing the app never loses it
function keepDaily() { if (kind === 'daily' && g.score > daily.score) { daily.score = g.score; store.set('daily', daily); } }
function pause() { if (mode === 'play' && g.phase !== 'over') { show('paused'); hush(); } }
function resume() { wake(); held = null; flare = false; show('play'); }
let result = null;
function finish(quit = false) {
  keepDaily();
  const record = kind === 'normal' && g.score > (g.easy ? bestEasy : best);
  if (record) g.easy ? store.set('bestEasy', (bestEasy = g.score)) : store.set('best', (best = g.score));
  shortGames = !quit && kind === 'normal' && !g.easy && g.stage <= 2 ? shortGames + 1 : 0;
  $('overTitle').textContent = quit ? 'Game ended' : 'The swarm got through';
  $('final').textContent = g.score.toLocaleString();
  $('record').textContent = record ? (g.easy ? 'A new best on Easy!' : 'A new best!') : kind === 'normal' ? (g.easy ? 'Best on Easy ' + bestEasy.toLocaleString() : 'Best ' + best.toLocaleString()) : kind === 'daily' ? 'Daily swarm, ' + dateName(g.day.date) : 'Practice. Your score for the day: ' + daily.score.toLocaleString();
  $('tally').textContent = `Reached stage ${g.stage}. ${g.fired ? Math.min(100, Math.round((100 * g.hits) / g.fired)) : 0}% of your shots hit.` + (shortGames >= 2 ? ' For a gentler start, try Easy in Settings.' : '');
  $('won').textContent = won.join('. '); $('won').hidden = !won.length;
  $('again').textContent = kind === 'normal' ? 'Play again' : 'Practise this swarm';
  result = { score: g.score, stage: g.stage, hull: g.hull, record, line: g.day ? `${g.day.name}. ${kind === 'practice' ? 'Practice' : 'Daily swarm'}, ${dateName(g.day.date)}` : dateName(dateKey()) + (g.easy ? '. Easy' : '') };
  show('over');
}
async function showCard() {
  const btn = $('makeCard'); btn.disabled = true;
  try {
    const card = await scoreCard(result, () => { prepare((cv.width / W)); });
    $('cardPic').src = card.url;
    let can = false; try { can = !!card.file && !!navigator.canShare?.({ files: [card.file] }); } catch { /* not here */ }
    $('share').hidden = !can;
    $('share').onclick = () => navigator.share({ files: [card.file], text: `${result.score.toLocaleString()} points in SwarmFighter` }).catch(() => {});
    show('card');
  } finally { btn.disabled = false; }
}
let sayT = 0;
function say(a, b = '', secs = 1.8) { $('say1').textContent = a; $('say2').textContent = b; $('say').hidden = false; sayT = secs; }
// goals reached during play slide in under the score, one at a time
const toasts = []; let toastT = 0;
function goals() {
  for (const q of check(run, done)) {
    store.set('goals', done);
    const ship = SHIPS.find((w) => w.stars === stars(done));
    toasts.push('★ ' + q.name); won.push('★ ' + q.name);
    if (ship) { toasts.push('New ship: ' + ship.name); won.push('New ship: ' + ship.name); }
  }
}
function toast(dt) {
  if (toastT > 0) { if ((toastT -= dt) <= 0) $('toast').hidden = true; }
  else if (toasts.length) { $('toast').textContent = toasts.shift(); $('toast').hidden = false; toastT = 2.4; play({ e: 'goal' }); }
}
const shown = {};
function put(id, v) { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } }
function hud() {
  const fill = Math.round((100 * g.lamp) / LAMP);
  if (shown.fill !== fill) {
    shown.fill = fill; $('lamp').style.setProperty('--f', fill + '%'); $('lamp').classList.toggle('full', lampFull(g));
    $('lamp').setAttribute('aria-label', lampFull(g) ? 'Set off the flare' : 'Lamp ' + fill + '% full'); $('lamp').disabled = !lampFull(g);
  }
  put('score', g.score.toLocaleString());
  put('stageNo', isGiant(g.stage) ? 'Giant' : isParade(g.stage) ? 'Parade' : 'Stage ' + g.stage);
  const spare = Math.max(0, g.lives - (g.ship.up ? 1 : 0));
  put('lives', '▲'.repeat(Math.min(5, spare)) + (spare > 5 ? '+' : ''));
  $('lives').setAttribute('aria-label', spare + ' spare ships');
}

// ---------- fingers, mouse, keys ----------
// The ship moves as far as your finger does, times a little, so your thumb never has to cover it.
let held = null, flare = false;
const keys = new Set();
cv.addEventListener('pointerdown', (e) => {
  if (mode !== 'play') return;
  e.preventDefault(); wake();
  if (held && held.id !== e.pointerId) { flare = true; return; } // a second finger sets off the flare
  held = { id: e.pointerId, x: e.clientX, y: e.clientY }; want = g.ship.x; wantY = g.ship.y;
  try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ }
});
cv.addEventListener('pointermove', (e) => {
  if (!held || e.pointerId !== held.id) return;
  want = Math.max(14, Math.min(W - 14, want + ((e.clientX - held.x) / scale) * DRAG[drag]));
  wantY = Math.max(g.shipY - CLIMB, Math.min(g.shipY, wantY + ((e.clientY - held.y) / scale) * DRAG[drag]));
  held.x = e.clientX; held.y = e.clientY;
});
$('lamp').addEventListener('pointerdown', (e) => { e.preventDefault(); if (mode === 'play') { wake(); flare = true; } });
$('lamp').addEventListener('click', (e) => { if (!e.detail && mode === 'play') flare = true; }); // keyboards and VoiceOver
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, (e) => { if (held?.id === e.pointerId) held = null; });
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'dblclick']) cv.addEventListener(n, (e) => e.preventDefault(), { passive: false });
document.addEventListener('contextmenu', (e) => { if (e.target.id !== 'cardPic') e.preventDefault(); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.key === 'p') { if (!e.repeat) mode === 'play' ? pause() : goBack(); return; }
  if (mode === 'play' && (e.key === 'f' || e.key === 'Shift')) { flare = true; return; }
  if (mode === 'play' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', ' '].includes(e.key)) { keys.add(e.key); e.preventDefault(); }
});
addEventListener('keyup', (e) => keys.delete(e.key));
addEventListener('blur', () => keys.clear());

$('play').onclick = () => start(); $('again').onclick = () => start(kind === 'normal' ? 'normal' : 'practice');
$('daily').onclick = () => start(played() ? 'practice' : 'daily');
$('makeCard').onclick = showCard; $('cardBack').onclick = () => show('over'); $('resume').onclick = resume; $('pause').onclick = pause;
$('quit').onclick = () => { g.phase = 'over'; g.pt = 0; finish(true); };
$('home').onclick = () => { demo(); show('title'); };
// ---------- settings: each choice saves itself ----------
const choices = {
  level: [() => level, (v) => (level = v)],
  view: [() => view, (v) => { view = v; fit(); paintFrame(); }],
  drag: [() => drag, (v) => (drag = v)],
  hand: [() => hand, (v) => (hand = v)],
  music: [() => (sound.music ? 'on' : 'off'), (v) => (sound.music = v === 'on')],
  sound: [() => (sound.on ? 'on' : 'off'), (v) => { sound.on = v === 'on'; if (sound.on) { wake(); setTimeout(() => play({ e: 'power', level: 3 }), 60); } else hush(); }],
};
function label() {
  document.querySelectorAll('[data-set]').forEach((b) => b.setAttribute('aria-pressed', choices[b.dataset.set][0]() === b.value));
  document.body.dataset.hand = hand; fx.left = hand === 'left';
}
document.querySelectorAll('[data-set]').forEach((b) => (b.onclick = () => {
  const k = b.dataset.set; choices[k][1](b.value);
  store.set(k, k === 'music' ? sound.music : k === 'sound' ? sound.on : b.value); label();
}));
document.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { back = mode; show(b.dataset.open); }));
document.querySelectorAll('.done').forEach((b) => (b.onclick = () => { if (mode === 'ships') g.hull = onTitle() ? hull : g.hull; show(back); }));
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') keepDaily(); pause(); hush(); } });

// ---------- sparks and words ----------
function sparks(x, y, col, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = speed * (0.3 + Math.random()), life = 0.3 + Math.random() * 0.45;
    fx.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, r: 1.4 + Math.random() * 2.6, col: Math.random() < 0.3 ? '#fff6cf' : col, life, max: life });
  }
  fx.bits.push({ x, y, vx: 0, vy: 0, ring: speed * 0.22, col, life: 0.35, max: 0.35 });
}
const NAMES = { side: 'Side guns', spread: 'Spread shot', laser: 'Laser', missile: 'Missiles' };
let taught = store.get('bubbles', false), lit = store.get('flares', 0);
const count = (n) => n + (n === 1 ? ' hit' : ' hits');
function events(real) {
  for (const e of g.ev) {
    if (real) play(e);
    if (e.e === 'boom') { sparks(e.x, e.y, COLORS[e.kind], calm ? 5 : 13, 130); if (e.pts) fx.words.push({ x: e.x, y: e.y, text: e.pts, life: 0.8 }); }
    if (e.e === 'crash') { sparks(e.x, e.y, '#8ff5ec', 34, 210); if (!calm) fx.shake = 1; }
    if (e.e === 'blast') sparks(e.x, e.y, '#ffd98a', calm ? 3 : 9, 150);
    if (e.e === 'power') {
      sparks(e.x, e.y, COLORS[e.kind], calm ? 4 : 12, 110);
      const top = e.level === UPGRADES[e.kind];
      fx.words.push({ x: Math.max(80, Math.min(W - 80, e.x)), y: e.y - 26, text: e.level ? NAMES[e.kind] + (top ? ' max' : e.level > 1 ? ' ' + e.level : '') : '1000', life: 1.3 });
    }
    if (e.e === 'clang') sparks(e.x, e.y, '#d8f7ff', 3, 70);
    if (e.e === 'crack') sparks(e.x, e.y, '#7fd6e8', calm ? 5 : 14, 130);
    if (e.e === 'giantdown') {
      for (let i = 0; i < (calm ? 2 : 7); i++) sparks(e.x + (Math.random() - 0.5) * 70, e.y + (Math.random() - 0.5) * 60, ['#ffd75e', '#ffc2dc', '#fff6cf'][i % 3], 14, 230);
      if (!calm) fx.shake = 1.3;
      if (real) { fx.slow = 1; say((e.name.startsWith('The') ? '' : 'The ') + e.name + ' falls', e.pts.toLocaleString() + ' points', 3); }
    }
    if (e.e === 'fizzle') sparks(e.x, e.y, '#ffe9a8', 3, 60);
    if (!real) continue;
    note(run, e, g);
    if (e.e === 'lamp') {
      if (lit < 2) say('Lamp full', 'Tap with a second finger to flare. Or hold it: points x1.5', 3.4);
      else fx.words.push({ x: Math.max(80, Math.min(W - 80, g.ship.x)), y: g.ship.y - 34, text: 'Lamp full', life: 1.3 });
    }
    if (e.e === 'flare') { store.set('flares', ++lit); if (sayT > 0 && $('say1').textContent === 'Lamp full') sayT = 0.01; }
    if (e.e === 'freed') { fx.slow = 0.7; sparks(g.freed?.x ?? W / 2, g.freed?.y ?? H / 3, '#8ff5ec', calm ? 6 : 22, 190); }
    if (e.e === 'bubble' && !taught) { taught = true; store.set('bubbles', true); say('Catch the bubble', 'It upgrades your ship', 2.4); }
    if (e.e === 'snared') say('Snared!', 'Hit the carrier that has your ship', 2.6);
    if (e.e === 'freed') say('Ship freed!');
    if (e.e === 'twin') say('Twin ships', 'Double fire');
    if (e.e === 'life') say('Extra ship');
    if (e.e === 'parade') say(e.all ? 'Perfect!' : count(e.hits), e.all ? 'All 40. Bonus 10,000' : 'out of 40', 2.8);
  }
  g.ev.length = 0;
}

// ---------- the clock ----------
let kept = 0;
function advance(dt) {
  left = Math.min(left + dt, 0.1);
  while (left >= DT) {
    left -= DT;
    let input;
    if (mode === 'play' || mode === 'over') {
      const k = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
      if (k) want = g.ship.x + k * 340 * DT; else if (keys.size && !held) want = g.ship.x;
      const v = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
      if (v) wantY = g.ship.y + v * 300 * DT; else if (keys.size && !held) wantY = g.ship.y;
      if (pad.on) { want = g.ship.x + pad.x * 380 * DT; wantY = g.ship.y + pad.y * 330 * DT; }
      if (!g.ship.up) { want = W / 2; wantY = g.shipY; }
      input = { x: want, y: wantY, fire: !!held || pad.on || keys.size > 0, flare };
      flare = false;
    } else input = tick++ % 8 ? demoIn : (demoIn = bot(g));
    const was = g.stage, x = g.ship.x;
    if (was !== kept) { kept = was; if (mode === 'play') keepDaily(); }
    step(g, DT, input);
    fx.lean += (Math.max(-0.3, Math.min(0.3, (g.ship.x - x) * 0.13)) - fx.lean) * 0.08;
    if (mode === 'play') {
      if (g.stage !== was) say(isGiant(g.stage) ? giantOf(g.stage)[1] : isParade(g.stage) ? 'Parade' : 'Stage ' + g.stage, NEWS[g.stage] || (isParade(g.stage) ? 'Hit all 40!' : ''), NEWS[g.stage] ? 2.8 : 1.8);
      events(true); run.stage = Math.max(run.stage, g.stage); run.score = g.score;
      if (g.phase === 'over' && g.pt > 0.9) { goals(); finish(); }
    } else { events(false); if (onTitle() && g.phase === 'over') demo(); }
  }
  for (const p of fx.bits) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; p.a += dt * 5; }
  fx.bits = fx.bits.filter((p) => p.life > 0);
  for (const p of fx.words) { p.life -= dt; p.y -= 26 * dt; }
  fx.words = fx.words.filter((p) => p.life > 0);
  fx.shake = Math.max(0, fx.shake - dt * 2.2);
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').hidden = true;
}
// how frantic the music is: rises as the swarm thins, and a little with each stage
function energy() {
  if (isParade(g.stage)) return 0.5;
  if (isGiant(g.stage)) return 0.45 + 0.55 * (1 - giantLeft(g));
  const thin = g.phase === 'play' ? 1 - g.foes.length / 38 : 0;
  return Math.min(1, thin * 0.85 + Math.min(0.25, g.stage * 0.02));
}
function paintFrame() {
  backdrop();
  const k = cv.width / W, s = fx.shake * fx.shake * 7;
  c.setTransform(k, 0, 0, k, (Math.random() - 0.5) * s * k, (Math.random() - 0.5) * s * k);
  draw(c, g, fx, bg, calm, onTitle());
}
function frame(now) {
  if (frozen() || mode === 'card') { music(''); ticking = false; return; } // nothing moves, so rest until a screen changes
  if (mode !== 'play' && now - last < 30) { requestAnimationFrame(frame); return; } // menus need only 30 frames a second
  const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
  readPad();
  if (mode === 'play') pace(speed, dt);
  if (speed.change && (g.phase !== 'play' || mode !== 'play')) { applied(speed); fit(); } // change detail between stages, never mid-fight
  // a rescue plays out in slow motion, then eases back to full speed
  fx.slow = Math.max(0, fx.slow - dt);
  advance(dt * (1 - 0.75 * Math.min(1, fx.slow * 3))); paintFrame(); if (mode === 'play') { goals(); toast(dt); hud(); }
  const parade = isParade(g.stage);
  music(mode === 'play' && g.phase !== 'over' ? (parade ? 'parade' : g.giant ? 'giant' : 'swarm') : '', energy());
  requestAnimationFrame(frame);
}

// ---------- game controllers: stick or d-pad to fly, any face button works, Menu pauses ----------
const pad = { x: 0, y: 0, on: false, was: [], dir: 0 };
const buttons = () => [...document.querySelectorAll('#' + mode + ' button:not(:disabled)')].filter((b) => b.offsetParent);
function readPad() {
  let p = null;
  try { p = [...navigator.getGamepads()].find((q) => q?.connected && q.buttons.length > 3); } catch { /* not allowed in this frame */ }
  if (!p) { pad.on = false; pad.x = pad.y = 0; return; }
  const down = p.buttons.map((b) => b.pressed), hit = (i) => down[i] && !pad.was[i], axis = (v = 0) => (Math.abs(v) < 0.22 ? 0 : v);
  pad.x = Math.max(-1, Math.min(1, axis(p.axes[0]) + (down[15] ? 1 : 0) - (down[14] ? 1 : 0)));
  pad.y = Math.max(-1, Math.min(1, axis(p.axes[1]) + (down[13] ? 1 : 0) - (down[12] ? 1 : 0)));
  if (pad.x || pad.y || down.some(Boolean)) { document.body.classList.add('pad'); pad.on = !held; }
  const dir = Math.abs(pad.y) > 0.5 ? Math.sign(pad.y) : Math.abs(pad.x) > 0.5 ? Math.sign(pad.x) : 0, menu = mode !== 'play';
  const turned = dir && dir !== pad.dir, ok = hit(0), other = hit(1) || hit(2) || hit(3) || hit(5), start = hit(9);
  pad.dir = dir; pad.was = down; // before acting, since a press can change the screen
  if (!menu) { if (other) flare = true; if (start) pause(); return; }
  if (turned) { const list = buttons(), at = list.indexOf(document.activeElement); list[at < 0 ? 0 : (at + dir + list.length) % list.length]?.focus(); }
  if (ok) (buttons().includes(document.activeElement) ? document.activeElement : buttons()[0])?.click();
  else if (other || (start && mode === 'paused')) goBack();
}
setInterval(() => { if (!ticking && document.body.classList.contains('pad')) readPad(); }, 60);
addEventListener('gamepadconnected', () => document.body.classList.add('pad'));
addEventListener('pointerdown', () => { document.body.classList.remove('pad'); pad.on = false; }, true);
function goBack() { if (mode === 'paused') resume(); else if (SUBS.includes(mode)) show(back); else if (mode === 'card') show('over'); }

let ft; addEventListener('resize', () => { clearTimeout(ft); ft = setTimeout(() => { fit(); wantY = g.ship.y; held = null; paintFrame(); }, 60); });
fit(); demo(); label(); show('title');
// tests look in here
window.swarmfighter = { get g() { return g; }, get mode() { return mode; }, get want() { return want; }, get fx() { return fx; }, energy, set game(v) { g = v; }, newGame, advance, paintFrame, get run() { return run; }, get kind() { return kind; }, speed, get ticking() { return ticking; } };

if ('serviceWorker' in navigator && self === self.top && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});

import { W, CLIMB, UPGRADES, LAMP, lampFull, NEWS, isGiant, giantOf, giantLeft, newGame, step, resize, isParade } from './sim.js';
import { bot } from './bot.js';
import { prepare, sky, draw, COLORS, SKIES } from './art.js';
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
sound.on = store.get('sound', true); sound.music = store.get('music', true);

// ---------- fit the screen, clear of the notch and the home bar ----------
function fit() {
  const w = innerWidth, h = innerHeight, cs = getComputedStyle(document.documentElement);
  const inset = (n) => parseFloat(cs.getPropertyValue(n)) || 0;
  const wide = Math.min(w, h * 0.66);
  scale = wide / W; H = h / scale;
  const dpr = Math.min(3, devicePixelRatio || 1);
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
function show(m) {
  mode = m;
  document.body.dataset.mode = m;
  for (const id of ['title', 'paused', 'over', 'settings']) $(id).hidden = id !== m;
  $('hud').hidden = onTitle();
  $('best').textContent = best.toLocaleString();
  if (m !== 'play') $('say').hidden = true;
}
const onTitle = () => mode === 'title' || (mode === 'settings' && back === 'title');
const frozen = () => mode === 'paused' || (mode === 'settings' && back === 'paused');
const world = () => ({ H, top, bottom, seed: (Math.random() * 1e9) | 0 });
function demo() { g = newGame({ ...world(), stage: 1 }); g.phase = 'play'; fx.bits = []; fx.words = []; }
function start() {
  wake();
  g = newGame(world()); want = g.ship.x; wantY = g.ship.y; held = null; flare = false; left = 0; fx.slow = 0;
  fx.bits = []; fx.words = [];
  show('play'); say('Stage 1', 'Drag to fly: up, down, left, right'); play({ e: 'start' }); hud();
}
function pause() { if (mode === 'play' && g.phase !== 'over') { show('paused'); hush(); } }
function resume() { wake(); held = null; flare = false; show('play'); }
function finish() {
  const record = g.score > best && g.score > 0;
  if (record) store.set('best', (best = g.score));
  $('final').textContent = g.score.toLocaleString();
  $('record').textContent = record ? 'A new best!' : 'Best ' + best.toLocaleString();
  $('tally').textContent = `Reached stage ${g.stage}. ${g.fired ? Math.round((100 * g.hits) / g.fired) : 0}% of your shots hit.`;
  show('over');
}
let sayT = 0;
function say(a, b = '', secs = 1.8) { $('say1').textContent = a; $('say2').textContent = b; $('say').hidden = false; sayT = secs; }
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
document.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.key === 'p') { if (!e.repeat) mode === 'play' ? pause() : mode === 'paused' ? resume() : mode === 'settings' && show(back); return; }
  if (mode === 'play' && (e.key === 'f' || e.key === 'Shift')) { flare = true; return; }
  if (mode === 'play' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', ' '].includes(e.key)) { keys.add(e.key); e.preventDefault(); }
});
addEventListener('keyup', (e) => keys.delete(e.key));
addEventListener('blur', () => keys.clear());

$('play').onclick = start; $('again').onclick = start; $('resume').onclick = resume; $('pause').onclick = pause;
$('quit').onclick = $('home').onclick = () => { if (g.score > best) store.set('best', (best = g.score)); demo(); show('title'); };
// ---------- settings: each choice saves itself ----------
const choices = {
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
document.querySelectorAll('.settings').forEach((b) => (b.onclick = () => { back = mode; show('settings'); }));
$('done').onclick = () => show(back);
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); hush(); } });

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
      if (real) { fx.slow = 1; say(e.name + ' falls', e.pts.toLocaleString() + ' points', 3); }
    }
    if (e.e === 'fizzle') sparks(e.x, e.y, '#ffe9a8', 3, 60);
    if (!real) continue;
    if (e.e === 'lamp') {
      if (lit < 2) say('Lamp full', 'Tap with a second finger to flare. Or hold it: points x1.5', 3.4);
      else fx.words.push({ x: Math.max(80, Math.min(W - 80, g.ship.x)), y: g.ship.y - 34, text: 'Lamp full', life: 1.3 });
    }
    if (e.e === 'flare') { store.set('flares', ++lit); if (sayT > 0 && $('say1').textContent === 'Lamp full') sayT = 0.01; }
    if (e.e === 'freed') { fx.slow = 0.7; sparks(g.freed?.x ?? W / 2, g.freed?.y ?? H / 3, '#8ff5ec', calm ? 6 : 22, 190); }
    if (e.e === 'bubble' && !taught) { taught = true; store.set('bubbles', true); say('Catch the bubble', 'It upgrades your ship', 2.4); }
    if (e.e === 'snared') say('Snared!', 'Hit the queen that has your ship', 2.6);
    if (e.e === 'freed') say('Ship freed!');
    if (e.e === 'twin') say('Twin ships', 'Double fire');
    if (e.e === 'life') say('Extra ship');
    if (e.e === 'parade') say(e.all ? 'Perfect!' : count(e.hits), e.all ? 'All 40. Bonus 10,000' : 'out of 40', 2.8);
  }
  g.ev.length = 0;
}

// ---------- the clock ----------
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
      if (!g.ship.up) { want = W / 2; wantY = g.shipY; }
      input = { x: want, y: wantY, fire: !!held || keys.size > 0, flare };
      flare = false;
    } else input = tick++ % 8 ? demoIn : (demoIn = bot(g));
    const was = g.stage, x = g.ship.x;
    step(g, DT, input);
    fx.lean += (Math.max(-0.3, Math.min(0.3, (g.ship.x - x) * 0.13)) - fx.lean) * 0.08;
    if (mode === 'play') {
      if (g.stage !== was) say(isGiant(g.stage) ? giantOf(g.stage)[1] : isParade(g.stage) ? 'Parade' : 'Stage ' + g.stage, NEWS[g.stage] || (isParade(g.stage) ? 'Hit all 40!' : ''), NEWS[g.stage] ? 2.8 : 1.8);
      events(true);
      if (g.phase === 'over' && g.pt > 0.9) finish();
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
  const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
  if (!frozen()) {
    // a rescue plays out in slow motion, then eases back to full speed
    fx.slow = Math.max(0, fx.slow - dt);
    advance(dt * (1 - 0.75 * Math.min(1, fx.slow * 3))); paintFrame(); if (mode === 'play') hud();
  }
  const parade = isParade(g.stage);
  music(mode === 'play' && g.phase !== 'over' ? (parade ? 'parade' : g.giant ? 'giant' : 'swarm') : '', energy());
  requestAnimationFrame(frame);
}

let ft; addEventListener('resize', () => { clearTimeout(ft); ft = setTimeout(() => { fit(); wantY = g.ship.y; held = null; paintFrame(); }, 60); });
fit(); demo(); label(); show('title');
requestAnimationFrame(frame);
// tests look in here
window.swarmfighter = { get g() { return g; }, get mode() { return mode; }, get want() { return want; }, get fx() { return fx; }, energy, set game(v) { g = v; }, newGame, advance, paintFrame };

if ('serviceWorker' in navigator && self === self.top && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});

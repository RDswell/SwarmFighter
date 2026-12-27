// Goals earn stars, and stars unlock ships. Plain data, so tests can check every one.
export const newRun = () => ({ stage: 1, score: 0, rescues: 0, perfect: 0, felled: {}, lost: 0, dazzled: 0, maxed: 0, days: 0 });
export const GOALS = [
  { id: 'rescue', name: 'Win back a snared ship', test: (r) => r.rescues >= 1 },
  { id: 'stage5', name: 'Reach stage 5', test: (r) => r.stage >= 5 },
  { id: 's20', name: 'Score 20,000', test: (r) => r.score >= 20000 },
  { id: 'max', name: 'Take an upgrade to its top level', test: (r) => r.maxed >= 1 },
  { id: 'dazzle', name: 'Catch 8 shots and attackers in one Flare', test: (r) => r.dazzled >= 8 },
  { id: 'mother', name: 'Defeat the Swarm Leader', test: (r) => r.felled.leader },
  { id: 'days3', name: 'Play the daily swarm on 3 days', test: (r) => r.days >= 3 },
  { id: 'perfect', name: 'Hit all 40 in a parade', test: (r) => r.perfect >= 1 },
  { id: 'whole', name: 'Reach stage 6 without losing a ship', test: (r) => r.stage >= 6 && !r.lost },
  { id: 'rescue3', name: 'Win back 3 ships in one game', test: (r) => r.rescues >= 3 },
  { id: 'worm', name: 'Defeat the Long Worm', test: (r) => r.felled.wormhead },
  { id: 's150', name: 'Score 150,000', test: (r) => r.score >= 150000 },
];
export const SHIPS = [
  { id: 'dart', name: 'Dart', stars: 0, about: 'One quick, steady gun.' },
  { id: 'fork', name: 'Fork', stars: 2, about: 'Two guns side by side, a little slower.' },
  { id: 'lance', name: 'Lance', stars: 5, about: 'Slow, heavy bolts that punch through.' },
  { id: 'ripple', name: 'Ripple', stars: 8, about: 'Shots that weave from side to side.' },
];
export function note(r, e, g) {
  if (e.e === 'twin') r.rescues++;
  if (e.e === 'parade' && e.all) r.perfect++;
  if (e.e === 'lost') r.lost++;
  if (e.e === 'giantdown') r.felled[e.kind] = true;
  if (e.e === 'dazzled') r.dazzled = Math.max(r.dazzled, e.n);
  if (e.e === 'power' && e.top) r.maxed++;
  r.stage = Math.max(r.stage, g.stage); r.score = g.score;
}
// marks what has just been reached, and returns it
export function check(r, done) {
  const fresh = GOALS.filter((q) => !done[q.id] && q.test(r));
  for (const q of fresh) done[q.id] = true;
  return fresh;
}
export const stars = (done) => GOALS.filter((q) => done[q.id]).length;

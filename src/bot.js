// A simple player. It flies the demo behind the title and plays the test games.
import { W, SHOT_SPEED, lampFull } from './sim.js';

export function bot(g) {
  const s = g.ship;
  let best = s.x, bestCost = Infinity;
  let aim = null, near = Infinity;
  for (const f of g.foes) {
    if (f.st === 'wait' || f.y < 0 || f.y > g.shipY - 50 || f.faded) continue;
    const lead = f.px === undefined ? 0 : (f.x - f.px) * 60 * ((g.shipY - f.y) / SHOT_SPEED);
    const x = f.x + Math.max(-60, Math.min(60, lead));
    const d = Math.abs(x - s.x) - (f.diving ? 60 : 0) - (f.captive && f.diving ? 200 : 0) + (f.shield > 0 && f.st === 'form' ? 150 : 0) + (f.kind === 'wormhead' && g.foes.length > 1 ? 400 : 0);
    if (d < near) { near = d; aim = x; }
  }
  for (const f of g.foes) f.px = f.x;
  const gift = g.bubbles.find((b) => b.y > g.shipY - 230 && b.y < g.shipY + 25);
  if (gift) aim = gift.x;
  for (let x = 20; x <= W - 20; x += 8) {
    let c = Math.abs(x - (aim ?? W / 2)) + Math.abs(x - s.x) * 0.15;
    for (const b of g.bolts) {
      const t = (g.shipY - b.y) / b.vy;
      if (t < -0.05 || t > 0.9) continue;
      const d = Math.abs(b.x + b.vx * t - x);
      if (d < 26) c += (26 - d) * 30 * (1.1 - t);
    }
    for (const f of g.foes) {
      if (f.st === 'beam' && Math.abs(f.x - x) < 42) c += 900;
      if ((f.diving || f.st === 'giant') && f.y > g.shipY - 150 && Math.abs(f.x - x) < 40) c += (40 - Math.abs(f.x - x)) * 25;
    }
    if (c < bestCost) { bestCost = c; best = x; }
  }
  // save a full lamp for its extra points, and flare only when cornered
  const close = g.bolts.filter((b) => b.y < s.y && s.y - b.y < 150 && Math.abs(b.x - s.x) < 70).length
    + g.foes.filter((f) => f.diving && !(f.stun > 0) && s.y - f.y < 130 && Math.abs(f.x - s.x) < 60).length;
  return { x: best, fire: true, flare: lampFull(g) && close >= 1 };
}

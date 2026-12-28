// Keeps the game smooth on slower phones by drawing with fewer pixels, but only if that really helps.
// (Low Power Mode holds every web page to 30 frames a second. Fewer pixels cannot fix that, so it puts the detail back.)
export const DETAIL = [1, 0.75, 0.55];
export function newPace() { return { level: 0, sum: 0, n: 0, before: 0, settled: false, change: 0 }; }
// feed it the seconds each frame took; after about three seconds of play it may ask for a change of level
export function pace(p, dt) {
  if (p.settled || p.change || dt > 0.09) return;
  p.sum += dt; p.n++;
  if (p.sum < 3) return;
  const avg = p.sum / p.n; p.sum = p.n = 0;
  if (p.before && avg > p.before * 0.87) { p.change = -1; p.settled = true; return; } // no better: undo and stop trying
  if (avg <= 1 / 48) { p.before = 0; return; }
  if (p.level === DETAIL.length - 1) { p.settled = true; return; }
  p.before = avg; p.change = 1;
}
export function applied(p) { p.level += p.change; p.change = 0; p.sum = p.n = 0; }

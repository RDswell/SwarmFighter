// One swarm a day, the same for everyone who plays on that date. Made from the date alone, so it needs no server.
export const HULLS = ['dart', 'fork', 'lance', 'ripple'];
// cast adds [bulwarks, twinpods, phantoms, fireships] to every ordinary stage
export const TWISTS = [
  { name: 'Shield wall', note: 'Bulwarks in every stage', cast: [7, 0, 0, 0], gift: ['missile'] },
  { name: 'Split decision', note: 'Twinpods in every stage', cast: [0, 5, 0, 0], gift: ['spread'] },
  { name: 'Ghost night', note: 'Phantoms in every stage', cast: [0, 0, 10, 0], gift: ['missile'] },
  { name: 'Fireworks', note: 'Fireships in every stage', cast: [0, 0, 0, 4], gift: ['side'] },
  { name: 'Stampede', note: 'They dive in streams', streams: true, cast: [0, 0, 0, 0], gift: ['laser'] },
  { name: 'One life', note: 'A strong ship, no spares, double points', lives: 1, pay: 2, cast: [0, 0, 0, 0], gift: ['side', 'spread', 'spread', 'missile'] },
  { name: 'Musical chairs', note: 'They keep swapping places', swaps: true, cast: [2, 2, 3, 0], gift: ['spread'] },
];
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function dailyFor(key) {
  const [y, m, d] = key.split('-').map(Number), n = Math.round(Date.UTC(y, m - 1, d) / 864e5);
  return { ...TWISTS[n % TWISTS.length], date: key, seed: Math.imul(n, 2654435761) | 0, hull: HULLS[n % HULLS.length] };
}
export function dateName(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

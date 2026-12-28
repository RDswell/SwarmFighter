// A picture of your score, 1080 by 1350, ready to share.
import { W, giantOf, isGiant } from './sim.js';
import { prepare, sky, icon, SKIES } from './art.js';
const H = 450, K = 3;
export async function scoreCard({ score, stage, hull, line, record }, restore) {
  try { await Promise.all([document.fonts.load('40px Title'), document.fonts.load('16px Text')]); } catch { /* falls back to system fonts */ }
  prepare(K);
  const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K;
  const c = cv.getContext('2d'); c.scale(K, K);
  c.drawImage(sky(H, Math.floor((stage - 1) / 4) % SKIES.length), 0, 0, W, H);
  c.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { c.globalAlpha = 0.25 + (i % 5) * 0.12; c.fillRect((i * 83.7) % W, (i * 57.3) % 330, 1.2, 1.6); }
  c.globalAlpha = 1;
  const row = ['drone', 'twinpod', 'raider', 'phantom', 'carrier', 'bulwark', 'raider', 'fireship', 'drone'];
  row.forEach((k, i) => { const x = (i - 4) * 36; icon(c, k, W / 2 + x, 62 + x * x * 0.0018, 1.1); });
  c.textAlign = 'center'; c.fillStyle = '#fffaf0'; c.shadowColor = '#000a'; c.shadowBlur = 24;
  const text = (t, y, size, font, col = '#fffaf0') => { c.fillStyle = col; do c.font = `${size}px ${font}, sans-serif`; while (c.measureText(t).width > W - 36 && --size > 8); c.fillText(t, W / 2, y); };
  text('SwarmFighter', 142, 34, 'Title');
  text(line, 168, 15, 'Text');
  text(score.toLocaleString('en'), 248, 62, 'Title', '#ffd75e');
  text((record ? 'New best. ' : '') + 'Reached stage ' + stage + (isGiant(stage) ? ', ' + giantOf(stage)[1] : ''), 278, 16, 'Text');
  c.shadowBlur = 0;
  c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(W / 2, 371, 5, 16, 0, 0, 7); c.fill();
  icon(c, 'ship_' + hull, W / 2, 338, 1.7);
  if (/github\.io$/.test(location.hostname)) text(location.host + location.pathname.replace(/\/(index\.html)?$/, ''), 432, 13, 'Text');
  restore();
  const url = cv.toDataURL('image/png');
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  return { url, file: blob && new File([blob], 'swarmfighter-score.png', { type: 'image/png' }) };
}

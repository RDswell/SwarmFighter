// The enemy fleet. Every craft points down the screen, engines at the top. o runs from 0 to 1 as its engines flicker.
const TAU = Math.PI * 2;
const oval = (x, cx, cy, rx, ry, a = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, TAU); x.fill(); };
const poly = (x, p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); };
const both = (x, f) => { for (const m of [1, -1]) { x.save(); x.scale(m, 1); f(); x.restore(); } };
function shade(x, [x0, y0, x1, y1], stops) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
// a hull plate: dark outline, metal fill, light along the edge
function plate(x, pts, metal, box, line = '#1a1230', w = 2) {
  x.lineJoin = 'round'; poly(x, pts); x.strokeStyle = line; x.lineWidth = w; x.stroke(); x.fillStyle = shade(x, box, metal); x.fill();
  x.save(); x.clip(); x.strokeStyle = '#ffffff70'; x.lineWidth = w * 0.7; poly(x, pts); x.stroke(); x.restore();
}
function lit(x, col, blur, f) { x.save(); x.fillStyle = x.strokeStyle = x.shadowColor = col; x.shadowBlur = blur; f(); x.restore(); }
function flame(x, cx, y, w, l, col = '#5fd8ff') {
  x.fillStyle = col; x.beginPath(); x.moveTo(cx - w, y); x.quadraticCurveTo(cx - w * 0.8, y - l * 0.6, cx, y - l); x.quadraticCurveTo(cx + w * 0.8, y - l * 0.6, cx + w, y); x.fill();
  x.fillStyle = '#fff'; oval(x, cx, y - l * 0.18, w * 0.5, l * 0.24);
}
function glass(x, cx, cy, rx, ry, col = '#8ff5ec') { x.fillStyle = '#12102e'; oval(x, cx, cy, rx, ry); x.fillStyle = col; oval(x, cx - rx * 0.15, cy - ry * 0.12, rx * 0.62, ry * 0.68); x.fillStyle = '#fff'; oval(x, cx - rx * 0.32, cy - ry * 0.38, rx * 0.22, ry * 0.2); }

const RED = ['#ffd0b0', '#ff7a5c', '#c4343f', '#7a1a30'], GOLD = ['#fff4c0', '#ffd257', '#d98a1c', '#8a4a0e'], TEAL = ['#d6fbff', '#5cc7de', '#1f8099', '#0d4a62'];
const AMBER = ['#fff0b8', '#ffc04a', '#e07f22', '#8f430f'], BLUE = ['#eef1ff', '#a9b8ff', '#5b70e0', '#2a3796'], GREEN = ['#f0ffd0', '#a6e86a', '#4aa04a', '#1c5c38'], STEEL = ['#e8f0ff', '#9fb2e6', '#5b6fb4', '#2f3c7c'];

function pod(x, cx, o) { // half of a twinpod
  flame(x, cx, -8, 2.6, 5 + o * 4, '#ff9a3a');
  plate(x, [cx - 4.6, -6, cx - 3, -9, cx + 3, -9, cx + 4.6, -6, cx + 5, 4, cx + 2.6, 11, cx - 2.6, 11, cx - 5, 4], AMBER, [cx - 5, -8, cx + 5, 10], '#5a2408');
  x.fillStyle = '#5a2408'; x.fillRect(cx - 4.8, -4, 9.6, 2.2);
  glass(x, cx, 3.6, 2.7, 3.8, '#fff3b8');
}

export const FLEET = {
  drone(x, o) { // a round robot scout with one red eye
    both(x, () => {
      flame(x, 10, -5, 2.1, 5 + o * 3.5);
      plate(x, [5, -3, 12.4, -6, 13.6, 2, 10.6, 8, 8.6, 3, 5, 3], RED, [5, -6, 13, 8], '#4d0f22');
      x.fillStyle = '#ffe2a8'; x.fillRect(10, 5.5, 1.7, 5.5);
    });
    plate(x, [-4, -9, 4, -9, 8.4, -4, 8.4, 4, 4, 9.6, -4, 9.6, -8.4, 4, -8.4, -4], RED, [-6, -9, 6, 9], '#4d0f22');
    x.fillStyle = '#4d0f22'; oval(x, 0, 1.6, 5.4, 5.4); lit(x, '#ffcf5a', 5 + o * 3, () => oval(x, 0, 1.6, 3.6, 3.6)); x.fillStyle = '#fff'; oval(x, -1, 0.6, 1.2, 1.2);
    x.fillStyle = '#ffe2a8'; x.fillRect(-3, -7.4, 6, 1.6);
  },
  carrier(x, o) { // broad gold flagship of the ranks; its lower bay holds the tractor beam
    x.scale(0.84, 0.92);
    both(x, () => {
      flame(x, 8, -10, 2.6, 6 + o * 4, '#c79bff'); flame(x, 16.5, -5, 1.9, 4.4 + o * 3, '#c79bff');
      plate(x, [4, -9, 13, -10, 21.6, -5, 22.4, 5, 18, 12, 16, 4, 9, 6, 4, 9], ['#e0c4ff', '#a66cf0', '#6a2fb0', '#3b1470'], [6, -10, 20, 11], '#260a4a');
      lit(x, '#ffe08a', 4, () => { x.fillRect(12, -3.6, 5.6, 1.6); x.fillRect(12, -0.6, 5.6, 1.6); });
      x.fillStyle = '#ffd257'; x.fillRect(17.4, 8, 1.8, 6);
    });
    plate(x, [-5, -13, 5, -13, 7.4, -4, 6.6, 7, 3.6, 11.5, -3.6, 11.5, -6.6, 7, -7.4, -4], GOLD, [-6, -13, 6, 11], '#4a2406');
    glass(x, 0, -4, 3, 4.6, '#d9b8ff');
    x.fillStyle = '#4a2406'; poly(x, [-4.6, 9, 4.6, 9, 7, 15, -7, 15]); x.fill(); lit(x, '#fff3b8', 5 + o * 3, () => { poly(x, [-3, 10.6, 3, 10.6, 4.8, 13.6, -4.8, 13.6]); x.fill(); });
  },
  bulwark(x, o) { // a squat armoured hull behind its shield
    both(x, () => {
      flame(x, 5.4, -11, 2.8, 5 + o * 4);
      plate(x, [7, -8, 13.6, -4, 14, 5, 9, 9, 7, 6], TEAL, [7, -8, 14, 8], '#06293a');
      lit(x, '#bdf6ff', 4, () => x.fillRect(10, -1.6, 2.2, 5));
    });
    plate(x, [-7, -11, 7, -11, 9.4, -5, 8.6, 6, 5, 10.4, -5, 10.4, -8.6, 6, -9.4, -5], TEAL, [-7, -11, 7, 10], '#06293a');
    x.fillStyle = '#0d4a62'; for (const y of [-7.6, -4.4]) x.fillRect(-5.6, y, 11.2, 1.5);
    x.fillStyle = '#06293a'; poly(x, [-5.4, 1, 5.4, 1, 4, 5.4, -4, 5.4]); x.fill(); lit(x, '#8ff5ff', 4, () => { poly(x, [-4, 2, 4, 2, 3, 4.2, -3, 4.2]); x.fill(); });
  },
  twinpod(x, o) { // two pods on a striped coupling, ready to break apart
    x.scale(0.86, 0.92); x.fillStyle = '#2a1206'; x.fillRect(-6, -4, 12, 9); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#2a1206' : '#ffe45c'; x.fillRect(-4.6 + i * 2.4, -2.6, 2.4, 6.2); }
    pod(x, -9.8, o); pod(x, 9.8, 1 - o);
  },
  pod(x, o) { x.scale(0.92, 0.92); pod(x, 0, o); both(x, () => { x.fillStyle = '#e07f22'; poly(x, [4, -4, 9, -7, 7.6, 1, 4.6, 3]); x.fill(); }); },
  phantom(x, o) { // a cloaked delta wing
    flame(x, -3.4, -9, 1.9, 4.6 + o * 3, '#8d9dff'); flame(x, 3.4, -9, 1.9, 4.6 + (1 - o) * 3, '#8d9dff');
    plate(x, [0, 15, -6, 2, -16.4, -6, -13, -10, -5, -7, 0, -10, 5, -7, 13, -10, 16.4, -6, 6, 2], BLUE, [-10, -10, 8, 14], '#141b55');
    x.fillStyle = '#2a379688'; poly(x, [0, 13, 5, 1, 14.6, -6, 5, -5, 0, -8]); x.fill();
    lit(x, '#e2e8ff', 5 + o * 3, () => { x.lineWidth = 1.2; both(x, () => { x.beginPath(); x.moveTo(1.6, 10.6); x.lineTo(5.6, 1); x.lineTo(14, -6.4); x.stroke(); }); });
    glass(x, 0, 2, 2.3, 4.6, '#c3ceff');
  },
  fireship(x, o) { // packed with fuel cells: do not stand close
    flame(x, 0, -10, 3.4, 6 + o * 4, '#ff7a2c');
    both(x, () => {
      plate(x, [5, -9, 11, -11, 15.6, -4, 14, 4, 10, 8, 6, 5], ['#7d6170', '#4c3040', '#24111c'], [5, -10, 15, 8], '#ff9a4a', 2.6);
      x.fillStyle = '#1b0a12'; oval(x, 9.8, -1.6, 3.6, 4.8); lit(x, '#ff8a2c', 6 + o * 4, () => oval(x, 9.8, -1.6, 2.5, 3.6)); x.fillStyle = '#fff0b0'; oval(x, 9.2, -2.8, 1, 1.5);
    });
    plate(x, [-4.6, -10, 4.6, -10, 6, 2, 3, 11, -3, 11, -6, 2], ['#8d6f7c', '#573645', '#2a131f'], [-5, -10, 5, 10], '#ff9a4a', 2.6);
    x.fillStyle = '#ffd24d'; poly(x, [0, -7, 3.6, -1, -3.6, -1]); x.fill(); x.fillStyle = '#2a131f'; x.fillRect(-0.6, -5, 1.2, 2.2); x.fillRect(-0.6, -2.2, 1.2, 0.9); // hazard sign
    lit(x, '#ff5a2c', 4, () => { x.fillRect(-3.4, 3, 6.8, 1.8); x.fillRect(-2.6, 6, 5.2, 1.6); });
  },
  convoy(x, o) { // the engine that pulls the train
    both(x, () => {
      flame(x, 14, -14, 3.6, 8 + o * 5, '#c8ff7a');
      plate(x, [9, -15, 18, -16, 22.6, -4, 20, 10, 12, 16, 9, 8], GREEN, [9, -16, 22, 14], '#0c2e20', 2.6);
      lit(x, '#e8ffb0', 5, () => { for (const y of [-9, -5, -1]) x.fillRect(13, y, 5.4, 1.8); });
      plate(x, [12, 10, 16.4, 9, 16, 24, 13, 24], STEEL, [12, 9, 17, 24], '#0c2e20'); lit(x, '#ff7a3c', 5, () => oval(x, 14.5, 24, 1.9, 1.3));
    });
    plate(x, [-8, -18, 8, -18, 12.4, -6, 11, 10, 5, 22, -5, 22, -11, 10, -12.4, -6], GREEN, [-9, -18, 9, 20], '#0c2e20', 2.6);
    plate(x, [-7, -14, 7, -14, 8, -6, -8, -6], GOLD, [-7, -14, 7, -6], '#0c2e20', 1.6);
    x.fillStyle = '#0c2e20'; poly(x, [-9, -2, 9, -2, 7, 6.4, -7, 6.4]); x.fill(); lit(x, '#d8ff9a', 6, () => { poly(x, [-7.4, -0.6, 7.4, -0.6, 5.8, 4.8, -5.8, 4.8]); x.fill(); }); // windscreen
    x.fillStyle = '#ffffffb0'; poly(x, [-6, 0.2, -1, 0.2, -3, 4, -5, 4]); x.fill();
    both(x, () => { x.fillStyle = '#0c2e20'; oval(x, 4.4, 13, 3.3, 3.3); lit(x, '#fff6c0', 7 + o * 4, () => oval(x, 4.4, 13, 2.2, 2.2)); }); // headlamps
    x.fillStyle = '#ffd257'; poly(x, [-3.4, 18, 3.4, 18, 0, 25]); x.fill();
  },
  wagon(x, o) { // an armoured cargo car with a gun on top
    x.scale(0.92, 0.72);
    both(x, () => { flame(x, 11.6, -6, 2, 4 + o * 3, '#c8ff7a'); plate(x, [8, -8, 14.4, -6, 14.4, 6, 8, 8], STEEL, [8, -8, 15, 8], '#0c2e20'); });
    plate(x, [-9, -12, 9, -12, 11, -9, 11, 9, 9, 12, -9, 12, -11, 9, -11, -9], GREEN, [-10, -12, 10, 12], '#0c2e20', 2.4);
    x.strokeStyle = '#1c5c38'; x.lineWidth = 1.3; for (const y of [-7.6, 7.6]) { x.beginPath(); x.moveTo(-9.6, y); x.lineTo(9.6, y); x.stroke(); }
    x.fillStyle = '#0c2e20'; oval(x, 0, 0, 6.6, 6.6); x.fillStyle = shade(x, [-5, -5, 5, 5], STEEL); oval(x, 0, 0, 5.3, 5.3);
    x.fillStyle = '#0c2e20'; x.fillRect(-1.9, 1, 3.8, 11); lit(x, '#ff7a3c', 4, () => { oval(x, 0, 11.6, 1.6, 1.4); oval(x, 0, -0.6, 1.9 + o * 0.6, 1.9 + o * 0.6); });
  },
  citadel(x, o) { // a ring fortress around a captive star
    for (let i = 0; i < 6; i++) { // docking towers
      x.save(); x.rotate((i * TAU) / 6 + TAU / 12);
      plate(x, [-6.4, 24, 6.4, 24, 5, 40, 2.4, 45, -2.4, 45, -5, 40], STEEL, [-6, 24, 6, 44], '#1a1230', 2.4);
      x.fillStyle = '#ffd257'; x.fillRect(-5, 30, 10, 2.4); lit(x, '#ffe9a0', 5 + o * 3, () => oval(x, 0, 38, 1.8, 2.4)); x.restore();
    }
    const hex = (r) => Array.from({ length: 12 }, (_, k) => (k % 2 ? Math.sin(((k - 1) / 2 * TAU) / 6) : Math.cos((k / 2 * TAU) / 6)) * r);
    plate(x, hex(36), GOLD, [-28, -30, 26, 30], '#3a1c06', 3);
    plate(x, hex(29), STEEL, [-22, -24, 22, 24], '#1a1230', 2);
    x.fillStyle = '#1a1230'; for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + TAU / 12; oval(x, Math.cos(a) * 32.4 * 0.9, Math.sin(a) * 32.4 * 0.9, 1.6, 1.6); }
    lit(x, '#ffcf5a', 4, () => { for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; oval(x, Math.cos(a) * 22.4, Math.sin(a) * 22.4, 1, 1); } }); // rows of windows
    x.fillStyle = '#1a1230'; oval(x, 0, 0, 19, 19);
    const g = x.createRadialGradient(0, 0, 1, 0, 0, 17); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#fff0a0'); g.addColorStop(0.75, '#ff9a2c'); g.addColorStop(1, '#b03a10');
    x.fillStyle = g; oval(x, 0, 0, 15.5 + o * 1.5, 15.5 + o * 1.5);
    x.strokeStyle = '#1a1230'; x.lineWidth = 2.4; for (const a of [0.6, 2.7, 4.8]) { x.beginPath(); x.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); x.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); x.stroke(); } // iris
    plate(x, [-7, 26, 7, 26, 5, 37, -5, 37], ['#ffe9a0', '#d98a1c', '#8a4a0e'], [-7, 26, 7, 37], '#3a1c06', 2); lit(x, '#ff7a3c', 6, () => oval(x, 0, 35, 3, 2)); // main gun
  },
  turret(x, o) { // a guard satellite
    both(x, () => plate(x, [8, -5, 14.6, -7, 14.6, 7, 8, 5], ['#7fa0ff', '#3a55c0', '#1c2a72'], [8, -6, 15, 6], '#1a1230', 1.8));
    x.fillStyle = '#1a1230'; oval(x, 0, 0, 10.6, 10.6); x.fillStyle = shade(x, [-8, -8, 7, 8], GOLD); oval(x, 0, 0, 9.2, 9.2);
    x.fillStyle = '#1a1230'; x.fillRect(-2.2, 4, 4.4, 9); oval(x, 0, 0, 5.4, 5.4); lit(x, '#ffcf5a', 5, () => oval(x, 0, 0, 3 + o * 0.9, 3 + o * 0.9));
  },
};

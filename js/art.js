/* Drawing helpers and the candy pieces. Everything is painted on a native 1920x1080 canvas. */
const W = 1920, H = 1080;

const pathCache = new Map();
const pth = d => {
  if (typeof d !== 'string') return d;
  let p = pathCache.get(d);
  if (!p) pathCache.set(d, p = new Path2D(d));
  return p;
};
const fillP = (c, d, f) => { c.fillStyle = f; c.fill(pth(d)); };
const strokeP = (c, d, s, w, cap = 'round') => {
  c.strokeStyle = s; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(pth(d));
};
const clipP = (c, d, fn) => { c.save(); c.clip(pth(d)); fn(); c.restore(); };
const at = (c, x, y, fn, s = 1, r = 0) => {
  c.save(); c.translate(x, y); if (r) c.rotate(r);
  if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s);
  fn(); c.restore();
};
/* Gradients: stops are colours spread evenly, or [offset, colour] pairs. */
const addStops = (g, st) => { st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(st.length > 1 ? i / (st.length - 1) : 0, s)); return g; };
const lin = (c, x0, y0, x1, y1, ...st) => addStops(c.createLinearGradient(x0, y0, x1, y1), st);
const rad = (c, x, y, r0, r1, ...st) => addStops(c.createRadialGradient(x, y, r0, x, y, r1), st);

const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lite = (a, t) => mix(a, '#fff4e2', t);
const dark = (a, t) => mix(a, '#1d0618', t);
const alpha = (a, o) => { const [r, g, b] = hex(a); return `rgba(${r},${g},${b},${o})`; };

const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const rect = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const rr = (c, x, y, w, h, r, f, s, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 2; c.stroke(); } };
const ell = (c, x, y, rx, ry, f, s, lw, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 2; c.stroke(); } };
const poly = (c, pts, f, s, lw) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 2; c.lineJoin = 'round'; c.stroke(); } };
const line = (c, x0, y0, x1, y1, s, w) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
const glow = (c, x, y, r, col, o = .5, sy = 1) => {
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, sy);
  c.fillStyle = rad(c, 0, 0, 0, r, [0, alpha(col, o)], [.35, alpha(col, o * .42)], [1, alpha(col, 0)]);
  c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
};
const shadow = (c, x, y, rx, ry, o = .45) => {
  c.save(); c.translate(x, y); c.scale(1, ry / rx);
  c.fillStyle = rad(c, 0, 0, 0, rx, [0, `rgba(25,4,20,${o})`], [.6, `rgba(25,4,20,${o * .6})`], [1, 'rgba(25,4,20,0)']);
  c.fillRect(-rx, -rx, 2 * rx, 2 * rx); c.restore();
};
const makeCanvas = (w, h) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return k; };

/* ---------- candies: used as set dressing, match pieces and vault symbols ---------- */
const CANDY = ['Peppermint', 'Gumdrop', 'Butterscotch', 'Jelly bean', 'Sugar star', 'Orange slice'];
const CANDY_COL = ['#e0263f', '#2fae74', '#f2ac1f', '#2c8fd6', '#c44bb0', '#f47a2a'];

function candy(c, type, x, y, r, rot = 0) {
  at(c, x, y, () => {
    const gloss = (gx, gy, rx, ry, a = -.5, o = .75) => { ell(c, gx, gy, rx, ry, `rgba(255,255,255,${o})`, null, 0, a); };
    if (type === 0) {
      ell(c, 0, 0, 1, 1, '#fffaf2');
      c.save(); c.beginPath(); c.arc(0, 0, .97, 0, 7); c.clip();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        c.beginPath(); c.moveTo(0, 0);
        c.quadraticCurveTo(.62 * Math.cos(a - .15), .62 * Math.sin(a - .15), 1.05 * Math.cos(a + .5), 1.05 * Math.sin(a + .5));
        c.lineTo(1.05 * Math.cos(a + 1.02), 1.05 * Math.sin(a + 1.02));
        c.quadraticCurveTo(.62 * Math.cos(a + .38), .62 * Math.sin(a + .38), 0, 0);
        c.fillStyle = '#e0263f'; c.fill();
      }
      c.fillStyle = rad(c, -.25, -.3, .2, 1.35, [0, 'rgba(255,255,255,.25)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(110,0,40,.55)']);
      c.fillRect(-1, -1, 2, 2); c.restore();
      ell(c, 0, 0, .97, .97, null, 'rgba(140,10,45,.5)', .06);
      gloss(-.38, -.45, .3, .15);
    } else if (type === 1) {
      const d = 'M-.86,.78C-1.02,.3 -.72,-.88 0,-.92C.72,-.88 1.02,.3 .86,.78C.6,.96 -.6,.96 -.86,.78Z';
      fillP(c, d, lin(c, -.6, -.9, .5, 1, '#8ff0b4', '#2fae74', '#0f6a4c'));
      clipP(c, d, () => {
        const R = rng(7);
        for (let i = 0; i < 46; i++) { const a = R() * 2 - 1, b = R() * 1.9 - .95; rect(c, a, b, .06, .06, `rgba(255,255,255,${.25 + R() * .6})`); }
        ell(c, .55, .35, .5, .9, 'rgba(0,60,50,.25)', null, 0, .2);
      });
      gloss(-.34, -.42, .2, .34, .5, .6);
    } else if (type === 2) {
      const wrap = lin(c, -1, -.4, 1, .5, '#ffe68a', '#f2ac1f', '#b86a08');
      fillP(c, 'M-.52,-.12L-1.08,-.56L-.96,-.12L-1.12,.02L-.96,.16L-1.08,.56L-.52,.14Z', wrap);
      fillP(c, 'M.52,-.12L1.08,-.56L.96,-.12L1.12,.02L.96,.16L1.08,.56L.52,.14Z', wrap);
      strokeP(c, 'M-.62,0L-1,-.3M-.62,.02L-1,.3M.62,0L1,-.3M.62,.02L1,.3', 'rgba(140,70,0,.45)', .05);
      ell(c, 0, 0, .68, .68, rad(c, -.2, -.25, .05, .95, '#fff0a8', '#f7b92c', '#b56305'));
      strokeP(c, 'M-.42,.4C-.2,.1 .2,-.1 .46,-.38M-.2,.56C.05,.3 .35,.1 .58,-.14', 'rgba(255,255,255,.35)', .07);
      gloss(-.24, -.32, .22, .12);
    } else if (type === 3) {
      const d = 'M-.88,.1C-.98,-.5 -.42,-.82 .02,-.62C.36,-.46 .6,-.6 .8,-.34C1.06,.06 .82,.62 .3,.7C-.22,.78 -.8,.66 -.88,.1Z';
      fillP(c, d, lin(c, -.5, -.8, .4, .9, '#8fdcff', '#2c8fd6', '#0f4a94'));
      clipP(c, d, () => ell(c, .4, .55, .8, .35, 'rgba(0,30,90,.3)', null, 0, -.2));
      gloss(-.42, -.28, .28, .13, -.45, .8);
    } else if (type === 4) {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const q = i % 2 ? .52 : 1.02, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(q * Math.cos(a), q * Math.sin(a) + .06); }
      c.closePath(); c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = lin(c, -.6, -.8, .5, .9, '#ffa8ea', '#c44bb0', '#741c78'); c.lineWidth = .22; c.stroke(); c.fill();
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .4; line(c, 0, .06, .8 * Math.cos(a), .8 * Math.sin(a) + .06, 'rgba(255,225,250,.45)', .05); }
      gloss(-.26, -.24, .2, .1, -.6);
    } else {
      const d = 'M-1,-.36C-.94,.44 -.5,.84 0,.84C.5,.84 .94,.44 1,-.36C.98,-.5 -.98,-.5 -1,-.36Z';
      fillP(c, d, lin(c, 0, -.5, 0, .9, '#ff9d3f', '#e4560f'));
      fillP(c, 'M-.84,-.3C-.76,.36 -.4,.68 0,.68C.4,.68 .76,.36 .84,-.3Z', '#ffe2ae');
      for (let i = 0; i < 4; i++) {
        const a0 = Math.PI * (i / 4) + .06, a1 = Math.PI * ((i + 1) / 4) - .06;
        c.beginPath(); c.moveTo(.06 * Math.cos((a0 + a1) / 2), -.24 + .06); c.arc(0, -.27, .82, a0, a1); c.closePath();
        c.fillStyle = lin(c, 0, -.3, 0, .6, '#ffc05a', '#f47a2a'); c.fill();
      }
      gloss(-.4, .02, .16, .07, -.8, .7);
    }
  }, r, rot);
}

/* The Golden Gumdrop itself */
function goldenGumdrop(c, x, y, r, t = 0) {
  glow(c, x, y, r * 3.4, '#ffcf4a', .5 + .1 * Math.sin(t * 2));
  at(c, x, y, () => {
    const d = 'M-.9,.8C-1.05,.3 -.74,-.94 0,-.98C.74,-.94 1.05,.3 .9,.8C.62,1 -.62,1 -.9,.8Z';
    fillP(c, d, lin(c, -.6, -1, .6, 1, '#fff6bf', '#ffd34d', '#e08a10', '#8a4300'));
    clipP(c, d, () => {
      fillP(c, 'M-.9,.8L-.5,-.3L-.1,.9ZM-.5,-.3L0,-.98L.2,.1Z', 'rgba(255,255,255,.28)');
      fillP(c, 'M.2,.1L.9,.8L-.1,.9ZM0,-.98L.8,-.2L.2,.1Z', 'rgba(150,60,0,.22)');
      const R = rng(3); for (let i = 0; i < 40; i++) rect(c, R() * 2 - 1, R() * 2 - 1, .045, .045, `rgba(255,255,235,${.4 + R() * .6})`);
    });
    ell(c, -.36, -.45, .17, .32, 'rgba(255,255,255,.85)', null, 0, .5);
  }, r);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.7 + t * .4, k = .5 + .5 * Math.sin(t * 3 + i * 2), sx = x + Math.cos(a) * r * 1.5, sy = y + Math.sin(a) * r * 1.3;
    sparkle(c, sx, sy, r * .22 * k, '#fff7cf');
  }
}
function sparkle(c, x, y, r, col) {
  if (r <= .2) return;
  at(c, x, y, () => fillP(c, 'M0,-1C.08,-.2 .2,-.08 1,0C.2,.08 .08,.2 0,1C-.08,.2 -.2,.08 -1,0C-.2,-.08 -.08,-.2 0,-1Z', col), r);
}

/* ---------- shared set pieces ---------- */
function wallpaper(c, x, y, w, h, base, motif, step = 130) {
  rect(c, x, y, w, h, base);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  let row = 0;
  for (let yy = y - step; yy < y + h + step; yy += step * .72, row++)
    for (let xx = x - step + (row % 2 ? step / 2 : 0); xx < x + w + step; xx += step)
      at(c, xx, yy, () => {
        fillP(c, 'M0,-42C16,-24 18,-8 0,8C-18,-8 -16,-24 0,-42ZM-6,10C-30,-4 -44,6 -40,26C-30,14 -16,18 -6,10ZM6,10C30,-4 44,6 40,26C30,14 16,18 6,10ZM0,12C8,24 6,36 0,46C-6,36 -8,24 0,12Z', motif);
        ell(c, 0, -52, 4, 4, motif); ell(c, -44, 30, 3.4, 3.4, motif); ell(c, 44, 30, 3.4, 3.4, motif);
      }, step / 130);
  c.restore();
}
function wainscot(c, x, y, w, h, col, pw = 160) {
  rect(c, x, y, w, h, lin(c, 0, y, 0, y + h, lite(col, .12), dark(col, .22)));
  rect(c, x, y, w, 16, lite(col, .4)); rect(c, x, y + 16, w, 7, dark(col, .45));
  rect(c, x, y + h - 30, w, 30, dark(col, .2)); rect(c, x, y + h - 30, w, 5, lite(col, .3));
  for (let i = x + 14; i < x + w - 20; i += pw) {
    rr(c, i, y + 42, pw - 28, h - 90, 6, dark(col, .16), dark(col, .4), 3);
    rr(c, i + 10, y + 52, pw - 48, h - 110, 4, lin(c, 0, y + 50, 0, y + h, dark(col, .06), dark(col, .3)));
    line(c, i + 4, y + h - 50, i + pw - 32, y + h - 50, lite(col, .45), 2.5);
    line(c, i + pw - 29, y + 46, i + pw - 29, y + h - 52, lite(col, .3), 2);
  }
}
function checkerFloor(c, y0, a, b, vx = 960, n = 14, rows = 7) {
  const yb = H + 10, sp = 260, Y = i => y0 + (yb - y0) * Math.pow(i / rows, 1.75);
  rect(c, 0, y0, W, H - y0, a);
  const X = (i, y) => vx + (i - n / 2) * sp * (.36 + .64 * (y - y0) / (yb - y0));
  for (let r = 0; r < rows; r++) for (let i = -4; i < n + 4; i++) if ((i + r) & 1)
    poly(c, [[X(i, Y(r)), Y(r)], [X(i + 1, Y(r)), Y(r)], [X(i + 1, Y(r + 1)), Y(r + 1)], [X(i, Y(r + 1)), Y(r + 1)]], b);
  rect(c, 0, y0, W, H - y0, lin(c, 0, y0, 0, H, 'rgba(25,4,20,.5)', [.35, 'rgba(25,4,20,.08)'], [1, 'rgba(25,4,20,.35)']));
}
function plankFloor(c, y0, col, vx = 960) {
  rect(c, 0, y0, W, H - y0, lin(c, 0, y0, 0, H, dark(col, .45), col));
  const R = rng(11);
  for (let i = -16; i < 17; i++) {
    const x0 = vx + i * 74, x1 = vx + i * 190;
    poly(c, [[x0, y0], [x0 + 74, y0], [x1 + 190, H], [x1, H]], `rgba(${R() > .5 ? '255,220,180' : '30,5,20'},${R() * .1})`);
    line(c, x0, y0, x1, H, 'rgba(25,4,15,.45)', 2.5);
  }
}
function nightSky(c, x, y, w, h, moon) {
  rect(c, x, y, w, h, lin(c, 0, y, 0, y + h, '#0d2b45', '#235a78', '#7fb6bf'));
  const R = rng(x + y | 0); for (let i = 0; i < w * h / 5200; i++) ell(c, x + R() * w, y + R() * h * .6, .8 + R() * 1.4, .8 + R() * 1.4, `rgba(255,250,230,${.3 + R() * .7})`);
  if (moon) { glow(c, moon[0], moon[1], moon[2] * 4, '#e8f7ff', .55); ell(c, moon[0], moon[1], moon[2], moon[2], rad(c, moon[0] - moon[2] * .3, moon[1] - moon[2] * .3, 0, moon[2] * 1.3, '#fffdf0', '#e6e7cf')); ell(c, moon[0] + moon[2] * .3, moon[1] - moon[2] * .1, moon[2] * .18, moon[2] * .18, 'rgba(170,175,160,.35)'); ell(c, moon[0] - moon[2] * .25, moon[1] + moon[2] * .35, moon[2] * .26, moon[2] * .22, 'rgba(170,175,160,.3)'); }
}
function snowHills(c, x, y, w, h) {
  c.fillStyle = '#5b93a6'; c.beginPath(); c.moveTo(x, y + h * .55); c.bezierCurveTo(x + w * .25, y + h * .2, x + w * .5, y + h * .6, x + w, y + h * .3); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
  c.fillStyle = '#b9dbe0'; c.beginPath(); c.moveTo(x, y + h * .75); c.bezierCurveTo(x + w * .3, y + h * .5, x + w * .6, y + h * .9, x + w, y + h * .6); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
}
function pine(c, x, y, s, col = '#1c4a55') {
  at(c, x, y, () => {
    rect(c, -5, -8, 10, 14, '#2c1a24');
    [[0, 46], [-34, 38], [-64, 28]].forEach(([yy, w]) => { poly(c, [[-w, yy - 4], [0, yy - 62], [w, yy - 4]], col); poly(c, [[-w * .55, yy - 30], [0, yy - 62], [w * .5, yy - 32], [w * .2, yy - 24], [0, yy - 34], [-w * .25, yy - 22]], '#e6f3f3'); });
  }, s);
}
function windowNight(c, x, y, w, h, frame = '#f1e3cb', o = {}) {
  const arch = o.arch ? w / 2 : 0, P = new Path2D();
  P.moveTo(x, y + h); P.lineTo(x, y + arch); if (arch) P.arc(x + w / 2, y + arch, w / 2, Math.PI, 0); else P.lineTo(x + w, y); P.lineTo(x + w, y + h); P.closePath();
  c.strokeStyle = dark(frame, .5); c.lineWidth = 44; c.stroke(P); c.strokeStyle = frame; c.lineWidth = 34; c.stroke(P); c.strokeStyle = dark(frame, .25); c.lineWidth = 8; c.stroke(P);
  c.save(); c.clip(P); nightSky(c, x, y, w, h, o.moon); snowHills(c, x, y + h * .62, w, h * .4);
  pine(c, x + w * .2, y + h * .9, w / 420); pine(c, x + w * .84, y + h * .94, w / 330); pine(c, x + w * .36, y + h * .82, w / 700);
  c.restore();
  const nx = o.nx || 2, ny = o.ny || 3;
  for (let i = 1; i < nx; i++) { line(c, x + w * i / nx, y + (arch ? 6 : 0), x + w * i / nx, y + h, dark(frame, .35), 13); line(c, x + w * i / nx - 1, y, x + w * i / nx - 1, y + h, frame, 8); }
  for (let i = 1; i < ny; i++) { const yy = y + arch * .9 + (h - arch * .9) * (i - (arch ? 1 : 0)) / (ny - (arch ? 1 : 0)); line(c, x, yy, x + w, yy, dark(frame, .35), 13); line(c, x, yy - 1, x + w, yy - 1, frame, 8); }
  rr(c, x - 34, y + h + 8, w + 68, 30, 6, lin(c, 0, y + h, 0, y + h + 40, lite(frame, .4), dark(frame, .3)));
  c.fillStyle = '#f4fbfb'; c.beginPath(); c.moveTo(x, y + h); c.bezierCurveTo(x + w * .2, y + h - 26, x + w * .4, y + h - 8, x + w * .55, y + h - 14); c.bezierCurveTo(x + w * .8, y + h - 26, x + w * .9, y + h - 6, x + w, y + h - 18); c.lineTo(x + w, y + h); c.fill();
  return P;
}
function caneColumn(c, x, y0, y1, w) {
  c.save(); c.beginPath(); c.rect(x - w / 2, y0, w, y1 - y0); c.clip();
  rect(c, x - w / 2, y0, w, y1 - y0, '#fff5ea');
  for (let y = y0 - w * 2; y < y1 + w * 2; y += w * 1.5) { poly(c, [[x - w / 2, y + w * .9], [x + w / 2, y], [x + w / 2, y + w * .62], [x - w / 2, y + w * 1.52]], '#cf2140'); poly(c, [[x - w / 2, y + w * 1.62], [x + w / 2, y + w * .72], [x + w / 2, y + w * .8], [x - w / 2, y + w * 1.7]], '#e88b98'); }
  rect(c, x - w / 2, y0, w, y1 - y0, lin(c, x - w / 2, 0, x + w / 2, 0, 'rgba(70,0,40,.25)', [.25, 'rgba(255,255,255,.55)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(60,0,40,.6)']));
  c.restore();
  for (const [yy, k] of [[y0, 1], [y1 - 34, 1]]) { rr(c, x - w * .72, yy, w * 1.44, 34, 8, lin(c, x - w * .7, 0, x + w * .7, 0, '#c98f35', '#ffe9a3', '#a4661a')); rect(c, x - w * .72, yy + 24, w * 1.44, 4, 'rgba(90,40,0,.4)'); }
}
function lollipop(c, x, y, r, a, b, stick = 120, rot = 0) {
  at(c, x, y, () => {
    line(c, 0, 0, 0, stick, '#d9c7b8', r * .16); line(c, -r * .03, 0, -r * .03, stick, '#fffaf0', r * .07);
    ell(c, 0, 0, r, r, a); c.strokeStyle = b; c.lineWidth = r * .17; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 90; i++) { const q = i / 90, an = q * Math.PI * 5; c.lineTo(Math.cos(an) * r * .9 * q, Math.sin(an) * r * .9 * q); } c.stroke();
    ell(c, 0, 0, r, r, rad(c, -r * .3, -r * .35, 0, r * 1.4, 'rgba(255,255,255,.35)', [.5, 'rgba(255,255,255,0)'], [1, 'rgba(60,0,40,.45)']));
    ell(c, -r * .4, -r * .48, r * .26, r * .12, 'rgba(255,255,255,.8)', null, 0, -.6);
  }, 1, rot);
}
function jar(c, x, y, w, h, type, seed = 1, lid = '#c22a48') {
  const R = rng(seed * 97);
  shadow(c, x + w / 2 + 6, y + h, w * .7, 10, .5);
  rr(c, x, y + h * .14, w, h * .86, w * .14, 'rgba(210,240,240,.28)');
  c.save(); c.beginPath(); c.roundRect(x + 4, y + h * .18, w - 8, h * .8, w * .12); c.clip();
  const r = w * .135; for (let yy = y + h - r; yy > y + h * (.3 + .12 * R()); yy -= r * 1.5) for (let xx = x + r; xx < x + w; xx += r * 1.8) candy(c, type, xx + (R() - .5) * r, yy + (R() - .5) * r * .6, r * 1.1, R() * 6);
  c.restore();
  rr(c, x, y + h * .14, w, h * .86, w * .14, lin(c, x, 0, x + w, 0, 'rgba(255,255,255,.5)', [.16, 'rgba(255,255,255,.05)'], [.75, 'rgba(255,255,255,0)'], [1, 'rgba(40,0,40,.35)']), 'rgba(255,255,255,.5)', 2);
  rr(c, x + w * .06, y, w * .88, h * .16, 6, lin(c, x, 0, x + w, 0, dark(lid, .2), lite(lid, .35), dark(lid, .45)));
}
function book(c, x, y, w, h, col, seed) {
  rr(c, x, y, w, h, 3, lin(c, x, 0, x + w, 0, dark(col, .35), lite(col, .16), dark(col, .3)));
  const g = seed % 3 ? '#e9c467' : '#f3e4c4';
  rect(c, x + 2, y + h * .12, w - 4, 3, g); rect(c, x + 2, y + h * .86, w - 4, 3, g);
  if (seed % 4 === 0 && w > 18) rr(c, x + 4, y + h * .24, w - 8, h * .22, 2, g);
  if (seed % 5 === 1) ell(c, x + w / 2, y + h * .66, w * .2, w * .2, g);
}
function bookRow(c, x, y, w, h, seed) {
  const R = rng(seed), cols = ['#8c2140', '#1f6d6b', '#c8662b', '#3d7f58', '#6b2a57', '#b98a2c', '#2f5877', '#a53a4a', '#d9b994'];
  let xx = x, n = 0;
  while (xx < x + w - 14) { const bw = Math.min(16 + R() * 24, x + w - xx), bh = h * (.72 + R() * .24); if (R() > .05) book(c, xx, y + h - bh, bw - 1.5, bh, cols[R() * cols.length | 0], ++n); xx += bw; }
}
function frame(c, x, y, w, h, draw, col = '#d9a441') {
  c.save(); c.shadowColor = 'rgba(20,0,15,.6)'; c.shadowBlur = 24; c.shadowOffsetX = 8; c.shadowOffsetY = 14; rr(c, x - 22, y - 22, w + 44, h + 44, 8, col); c.restore();
  rr(c, x - 22, y - 22, w + 44, h + 44, 8, lin(c, x, y, x + w, y + h, lite(col, .55), col, dark(col, .45))); rr(c, x - 8, y - 8, w + 16, h + 16, 3, dark(col, .55));
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); draw(); c.restore();
}
function sconce(c, x, y, s = 1) {
  at(c, x, y, () => {
    fillP(c, 'M-8,60C-30,40 -30,10 0,0C30,10 30,40 8,60Z', lin(c, -30, 0, 30, 0, '#8a5313', '#ffe08c', '#8a5313'));
    fillP(c, 'M-34,-64C-30,-20 -14,0 0,0C14,0 30,-20 34,-64C16,-74 -16,-74 -34,-64Z', lin(c, 0, -70, 0, 0, '#fff7d6', '#ffcc74', '#f08a5a'));
    ell(c, 0, -66, 33, 7, '#fffbe9');
  }, s);
  glow(c, x, y - 60 * s, 330 * s, '#ffb765', .42);
}
function vignette(c, o = .6) { rect(c, 0, 0, W, H, (() => { const g = c.createRadialGradient(W / 2, H * .46, 420, W / 2, H * .5, 1180); g.addColorStop(0, 'rgba(28,2,20,0)'); g.addColorStop(1, `rgba(28,2,20,${o})`); return g; })()); }
function brass(c, x0, x1) { return lin(c, x0, 0, x1, 0, '#7a4310', '#e9b654', '#fff0b8', '#c98a2c', '#6b360b'); }
function pipe(c, pts, w, cols = ['#6b2f12', '#d98a4a', '#ffd9a6', '#8a431c']) {
  c.lineJoin = 'round'; c.lineCap = 'butt';
  const go = (lw, s, dx = 0) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dx) : c.moveTo(p[0] + dx, p[1] + dx)); c.lineWidth = lw; c.strokeStyle = s; c.stroke(); };
  go(w + 6, 'rgba(25,4,15,.55)', 5); go(w, cols[0]); go(w * .74, cols[1], -w * .04); go(w * .2, cols[2], -w * .2);
}
function gear(c, x, y, r, teeth, rot, col) {
  at(c, x, y, () => {
    c.beginPath();
    for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2, q = Math.PI / teeth; c.lineTo(Math.cos(a - q * .62) * r * .84, Math.sin(a - q * .62) * r * .84); c.lineTo(Math.cos(a - q * .4) * r, Math.sin(a - q * .4) * r); c.lineTo(Math.cos(a + q * .4) * r, Math.sin(a + q * .4) * r); c.lineTo(Math.cos(a + q * .62) * r * .84, Math.sin(a + q * .62) * r * .84); }
    c.closePath();
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; c.moveTo(Math.cos(a) * r * .46 + r * .17, Math.sin(a) * r * .46); c.arc(Math.cos(a) * r * .46, Math.sin(a) * r * .46, r * .17, 0, 7, true); }
    c.fillStyle = lin(c, -r, -r, r, r, lite(col, .5), col, dark(col, .5)); c.fill('evenodd');
    c.strokeStyle = dark(col, .6); c.lineWidth = 2.5; c.stroke();
    ell(c, 0, 0, r * .2, r * .2, dark(col, .4), lite(col, .4), 3); ell(c, 0, 0, r * .08, r * .08, '#2a0d18');
  }, 1, rot);
}

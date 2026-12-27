/* Draws a talking character: a still body, with the face swapped to match the voice.
   Each face sheet has 4 moods (rows: n h w s) and 6 shapes (columns: 0-4 mouths, then a blink). */
'use strict';
const Actor = (() => {
  const img = {}, load = src => img[src] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  let cv, cx, who = null, body, sheet, box, eye, raf = 0, mood = 'n', from = 0, shape = 0, prev = 0, changed = 0, blinkAt = 0, track = '', clock = null, calm = false;
  const ROW = { n: 0, h: 1, w: 2, s: 3 };
  // The face is fitted to the body on this still canvas, then the whole picture sways. Fitting it while swaying leaves a faint outline.
  const still = document.createElement('canvas'), sx = still.getContext('2d'); still.width = 1920; still.height = 1080;
  let drawn = '';
  function face(row, col, clipTo) {
    const [x, y, x2, y2] = box, w = x2 - x, h = y2 - y, sh = clipTo ? Math.min(h, clipTo) : h;
    sx.drawImage(sheet, col * w, row * h, w, sh, x, y, w, sh);
  }
  function fit(now, a) {
    let blink = false;
    if (sheet && now > blinkAt) { if (now < blinkAt + 130) blink = true; else blinkAt = now + 1800 + Math.random() * 3800; }
    const key = [who, mood, shape, blink, a < 1 ? now : ''].join(); if (key === drawn) return; drawn = key;
    sx.clearRect(0, 0, 1920, 1080); sx.drawImage(body, 0, 0, 1920, 1080); if (!sheet) return;
    const [x, y, x2, y2] = box; sx.clearRect(x, y, x2 - x, y2 - y);
    if (a < 1) { face(from, prev); sx.globalAlpha = a; face(ROW[mood], shape); sx.globalAlpha = 1; } else face(ROW[mood], shape);
    if (blink) { const h = Math.round(eye[1] - y + (y2 - y) * .055); sx.clearRect(x, y, x2 - x, h); face(ROW[mood], 5, h); }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); if (!body || !who) return;
    let want = 0;
    if (clock) { const t = clock(); if (t < 0) clock = null; else want = +(track[Math.floor((t + .03) / .08)] || 0); }
    if (want !== shape && now - changed > 55) { prev = shape; from = ROW[mood]; shape = want; changed = now; }
    const a = Math.min(1, (now - changed) / 70), t = now / 1000, b = calm ? 0 : Math.sin(t * 1.25), s = calm ? 0 : Math.sin(t * .43) * 2.2 + (clock ? Math.sin(t * 2.1) * 1.6 : 0);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, 1920, 1080);
    cx.setTransform(1, 0, s / 1080, 1 + b * .0022, 0, 0); cx.translate(-s, -b * 2.4);
    fit(now, a); cx.drawImage(still, 0, 0);
  }
  return {
    preload: n => { load(`art/t_${n}_ch.webp`); load(`art/f_${n}.webp`); },
    async show(canvas, n) {
      cv = canvas; cx = cv.getContext('2d'); who = null; clock = null; mood = 'n'; shape = prev = 0; calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const [b, f] = await Promise.all([load(`art/t_${n}_ch.webp`), load(`art/f_${n}.webp`)]);
      body = b; sheet = f; box = FACES[n].box; eye = FACES[n].eye; who = n; drawn = ''; blinkAt = performance.now() + 1500; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    },
    say(m, lip, clk) { if (m !== mood) { from = ROW[mood]; prev = shape; changed = performance.now(); mood = m; } track = lip || ''; clock = clk; },
    quiet() { clock = null; },
    hide() { who = null; clock = null; cancelAnimationFrame(raf); },
  };
})();

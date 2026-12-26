/* Puzzles. Each factory returns { title, help, w, h, draw, down, move, up, buttons, solve }.
   draw() paints in w x h units; the game scales it to the screen at full pixel density. */
const DISPLAY = '"Limelight", Georgia, serif', BODY = '"Alegreya Sans", "Trebuchet MS", sans-serif';
const text = (c, s, x, y, size, col, font = BODY, align = 'center', weight = 700) => { c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
const inBox = (x, y, b) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];

/* ---------- match-three rules, kept apart from the drawing so they can be tested ---------- */
const M3 = {
  C: 8, R: 7, K: 6,
  runs(b) {
    const { C, R } = M3, hit = new Set();
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const t = b[r * C + c]; if (t == null) continue;
      if (c < C - 2 && b[r * C + c + 1] === t && b[r * C + c + 2] === t) { hit.add(r * C + c); hit.add(r * C + c + 1); hit.add(r * C + c + 2); }
      if (r < R - 2 && b[(r + 1) * C + c] === t && b[(r + 2) * C + c] === t) { hit.add(r * C + c); hit.add((r + 1) * C + c); hit.add((r + 2) * C + c); }
    }
    return hit;
  },
  moves(b) {
    const { C, R } = M3, out = [];
    for (let i = 0; i < C * R; i++) for (const j of [i % C < C - 1 ? i + 1 : -1, i + C < C * R ? i + C : -1]) {
      if (j < 0 || b[i] === b[j]) continue; const n = [...b]; [n[i], n[j]] = [n[j], n[i]]; const h = M3.runs(n); if (h.size) out.push([i, j, h, n]);
    }
    return out;
  },
  fresh() { let b; do { b = Array.from({ length: M3.C * M3.R }, () => Math.random() * M3.K | 0); for (let g = 0; g < 200; g++) { const h = M3.runs(b); if (!h.size) break; h.forEach(i => b[i] = Math.random() * M3.K | 0); } } while (M3.runs(b).size || M3.moves(b).length < 3); return b; },
};

const PZ = {
  /* ---- Kitchen: clear the sorting tray ---- */
  sorter(g, done) {
    const { C, R } = M3, S = 100, X0 = 50, Y0 = 130, jr = g.level === 'junior';
    const goalTypes = shuffled([0, 1, 2, 3, 4, 5]).slice(0, jr ? 2 : 3), need = jr ? 12 : 14, limit = jr ? 26 : 24;
    let b, got, left, spr, sel = null, phase = 'idle', timer = 0, swap = null, combo = 0, msg = '', msgT = 0, down = null, bits = [], over = false;
    const reset = () => { b = M3.fresh(); got = goalTypes.map(() => 0); left = limit; spr = b.map((t, i) => ({ t, x: i % C, y: (i / C | 0) - R - (i % C) * .12, s: 1, v: 0 })); phase = 'fall'; sel = swap = null; combo = 0; over = false; bits = []; };
    reset();
    const complete = () => got.every(n => n >= need);
    const trySwap = (i, j) => { if (phase !== 'idle' || over) return; const adj = (Math.abs(i % C - j % C) + Math.abs((i / C | 0) - (j / C | 0))) === 1; if (!adj) { sel = j; return; } sel = null; swap = [i, j, false]; [spr[i], spr[j]] = [spr[j], spr[i]]; [b[i], b[j]] = [b[j], b[i]]; phase = 'swap'; Snd.play('swap'); };
    const P = {
      title: 'The jammed sorter', w: 900, h: 860, limit, need, goalTypes,
      help: `Swap neighbours to line up three or more. Collect ${need} of each sweet shown to free the tray.`,
      state: () => ({ b: [...b], left, got: [...got], phase, over }), trySwap,
      buttons: [{ label: 'Start over', fn: () => { reset(); Snd.play('page'); } }],
      step(dt) {
        let moving = false;
        spr.forEach((p, i) => { if (!p) return; const tx = i % C, ty = i / C | 0; if (phase === 'swap') { const k = Math.min(1, dt * 14); p.x += (tx - p.x) * k; p.y += (ty - p.y) * k; if (Math.abs(p.x - tx) + Math.abs(p.y - ty) > .03) moving = true; else { p.x = tx; p.y = ty; } } else if (phase === 'fall') { if (p.y < ty) { p.v += dt * 34; p.y = Math.min(ty, p.y + p.v * dt); if (p.y >= ty) p.v = 0; else moving = true; } p.x = tx; } });
        bits.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 900 * dt; q.l -= dt; }); bits = bits.filter(q => q.l > 0); msgT -= dt;
        if (moving) return;
        if (phase === 'swap') {
          const h = M3.runs(b);
          if (!h.size && !swap[2]) { const [i, j] = swap; [spr[i], spr[j]] = [spr[j], spr[i]]; [b[i], b[j]] = [b[j], b[i]]; swap[2] = true; Snd.play('bad'); return; }
          if (swap[2]) { phase = 'idle'; swap = null; return; }
          left--; swap = null; combo = 0; phase = 'check';
        }
        if (phase === 'fall') phase = 'check';
        if (phase === 'check') {
          const h = M3.runs(b);
          if (!h.size) {
            if (complete()) { over = true; phase = 'won'; Snd.play('solve'); setTimeout(done, 700); return; }
            if (left <= 0) { over = true; phase = 'idle'; msg = 'Out of moves. Start over?'; msgT = 1e9; Snd.play('wrong'); return; }
            if (!M3.moves(b).length) { b = M3.fresh(); spr = b.map((t, i) => ({ t, x: i % C, y: (i / C | 0) - R, s: 1, v: 0 })); msg = 'No moves left, so the tray reshuffled'; msgT = 1.6; phase = 'fall'; return; }
            phase = 'idle'; return;
          }
          combo++; if (combo > 1) { msg = ['', '', 'Sweet!', 'Sweeter!', 'Sugar rush!', 'Candy storm!'][Math.min(5, combo)]; msgT = 1; }
          h.forEach(i => { const k = goalTypes.indexOf(b[i]); if (k >= 0) got[k]++; spr[i].dead = 1; for (let q = 0; q < 5; q++) bits.push({ x: X0 + (i % C + .5) * S, y: Y0 + ((i / C | 0) + .5) * S, vx: (Math.random() - .5) * 420, vy: -Math.random() * 380, l: .5 + Math.random() * .3, k: CANDY_COL[b[i]] }); });
          Snd.play('pop'); phase = 'clear'; timer = .2; return;
        }
        if (phase === 'clear') {
          timer -= dt; spr.forEach(p => { if (p.dead) p.s = Math.max(0, timer / .2); }); if (timer > 0) return;
          for (let c = 0; c < C; c++) { const col = []; for (let r = R - 1; r >= 0; r--) { const p = spr[r * C + c]; if (!p.dead) col.push(p); } let n = 0; while (col.length < R) col.push({ t: Math.random() * M3.K | 0, x: c, y: -1 - n++, s: 1, v: 0 }); for (let r = R - 1; r >= 0; r--) { const p = col[R - 1 - r]; spr[r * C + c] = p; b[r * C + c] = p.t; } }
          phase = 'fall';
        }
      },
      draw(c, t) {
        rr(c, 0, 0, 900, 860, 28, lin(c, 0, 0, 900, 860, '#c22a48', '#8a1a38', '#5a1230')); rr(c, 14, 14, 872, 832, 20, null, 'rgba(255,220,220,.35)', 3);
        goalTypes.forEach((k, i) => { const x = 40 + i * 200; rr(c, x, 32, 186, 76, 38, '#3a0c20'); candy(c, k, x + 42, 70, 26); const ok = got[i] >= need; text(c, ok ? 'Done' : `${got[i]} of ${need}`, x + 118, 72, 30, ok ? '#9ff0bd' : '#fff6e2'); });
        rr(c, 680, 32, 180, 76, 38, '#ffe08c'); text(c, `${left} moves`, 770, 72, 32, '#5a1230');
        rr(c, X0 - 10, Y0 - 10, C * S + 20, R * S + 20, 18, '#2a0a18', '#e9b654', 6);
        c.save(); c.beginPath(); c.rect(X0, Y0, C * S, R * S); c.clip();
        for (let i = 0; i < C * R; i++) rr(c, X0 + (i % C) * S + 4, Y0 + (i / C | 0) * S + 4, S - 8, S - 8, 14, (i + (i / C | 0)) % 2 ? '#43142a' : '#4e1a32');
        if (sel !== null) rr(c, X0 + (sel % C) * S + 5, Y0 + (sel / C | 0) * S + 5, S - 10, S - 10, 14, 'rgba(255,224,140,.28)', '#ffe08c', 5);
        spr.forEach((p, i) => { if (p.s > .02) candy(c, p.t, X0 + (p.x + .5) * S, Y0 + (p.y + .5) * S, 37 * p.s * (sel === i ? 1.08 + .05 * Math.sin(t * 8) : 1), sel === i ? Math.sin(t * 6) * .1 : 0); });
        bits.forEach(q => { c.globalAlpha = Math.min(1, q.l * 2.5); ell(c, q.x, q.y, 6, 6, q.k); }); c.globalAlpha = 1;
        c.restore();
        if (msgT > 0) { rr(c, 170, 425, 560, 96, 48, 'rgba(42,8,26,.92)', '#ffe08c', 4); text(c, msg, 450, 475, 38, '#fff0b8', msg.length > 18 ? BODY : DISPLAY, 'center', msg.length > 18 ? 700 : 400); }
      },
      cell: (x, y) => inBox(x, y, [X0, Y0, C * S, R * S]) ? ((y - Y0) / S | 0) * C + ((x - X0) / S | 0) : null,
      down(x, y) { const i = P.cell(x, y); if (i === null || over) return; if (sel !== null && sel !== i) { trySwap(sel, i); down = null; return; } down = { i, x, y }; sel = sel === i ? null : i; Snd.play('tap'); },
      move(x, y) { if (!down) return; const dx = x - down.x, dy = y - down.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < S * .42) return; const cx = down.i % C, cy = down.i / C | 0, nx = cx + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0), ny = cy + (Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy)), i = down.i; down = null; if (nx < 0 || ny < 0 || nx >= C || ny >= R) return; trySwap(i, ny * C + nx); },
      up() { down = null; },
    };
    return P;
  },

  /* ---- Machine room: route the syrup ---- */
  pipes(g, done) {
    const jr = g.level === 'junior', C = jr ? 5 : 7, R = jr ? 4 : 5, S = jr ? 150 : 116, X0 = (1020 - C * S) / 2, Y0 = 40, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const SHAPES = { I: [1, 3], L: [0, 1], T: [0, 1, 3] };
    let grid, src, dst, over = false, wet = new Set(), t0 = 0;
    const opens = q => SHAPES[q.k].map(d => (d + q.r) % 4);
    const flow = () => { wet = new Set(); const st = [[0, src]]; if (!opens(grid[src * C]).includes(3)) return false; let ok = false; while (st.length) { const [x, y] = st.pop(), i = y * C + x; if (wet.has(i)) continue; wet.add(i); for (const d of opens(grid[i])) { if (x === C - 1 && y === dst && d === 1) ok = true; const nx = x + D[d][0], ny = y + D[d][1]; if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue; if (opens(grid[ny * C + nx]).includes((d + 2) % 4)) st.push([nx, ny]); } } return ok; };
    const make = () => {
      for (;;) {
        src = Math.random() * R | 0; dst = Math.random() * R | 0; const seen = new Set(), path = [];
        const go = (x, y) => { const i = y * C + x; if (seen.has(i)) return false; seen.add(i); path.push([x, y]); if (x === C - 1 && y === dst && path.length >= C + 3) return true; for (const d of shuffled([0, 1, 2, 3])) { const nx = x + D[d][0], ny = y + D[d][1]; if (nx >= 0 && ny >= 0 && nx < C && ny < R && go(nx, ny)) return true; } path.pop(); return false; };
        if (!go(0, src) || path.length > C * R * .75) continue;
        grid = Array.from({ length: C * R }, () => ({ k: pick(['I', 'L', 'L', 'T']), r: Math.random() * 4 | 0 }));
        path.forEach(([x, y], n) => { const a = n ? D.findIndex(d => d[0] === path[n - 1][0] - x && d[1] === path[n - 1][1] - y) : 3, b = n < path.length - 1 ? D.findIndex(d => d[0] === path[n + 1][0] - x && d[1] === path[n + 1][1] - y) : 1; const k = (a + 2) % 4 === b ? 'I' : 'L'; let r = 0; while (!SHAPES[k].map(d => (d + r) % 4).every(d => d === a || d === b)) r++; grid[y * C + x] = { k, r, want: r }; });
        grid.forEach(q => { q.sol = q.r; q.r = Math.random() * 4 | 0; q.a = q.r; });
        if (!flow()) return;
      }
    };
    make();
    const H0 = Y0 * 2 + R * S;
    const P = {
      title: 'The syrup line', help: 'Turn the pipes so the syrup runs from the tank on the left to the boiler on the right.', w: 1020, h: H0,
      buttons: [], turn(i) { if (over) return; grid[i].r++; Snd.play('turn'); if (flow()) { over = true; t0 = -1; Snd.play('solve'); setTimeout(done, 1100); } }, grid: () => grid, flow,
      solve() { grid.forEach(q => { if (q.want !== undefined) q.r = q.sol; }); },
      step(dt) { grid.forEach(q => q.a += (q.r - q.a) * Math.min(1, dt * 16)); },
      draw(c, t) {
        rr(c, 0, 0, 1020, H0, 26, lin(c, 0, 0, 1020, H0, '#2f8f86', '#1f6d6b', '#0c3438')); rr(c, X0 - 12, Y0 - 12, C * S + 24, R * S + 24, 14, '#1a0a16', '#e9b654', 6);
        const pipeSeg = (d, w, col) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(D[d][0] * S * .5, D[d][1] * S * .5); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'butt'; c.stroke(); };
        for (let i = 0; i < C * R; i++) { const q = grid[i], x = X0 + (i % C + .5) * S, y = Y0 + ((i / C | 0) + .5) * S, on = wet.has(i); rr(c, x - S / 2 + 3, y - S / 2 + 3, S - 6, S - 6, 10, '#341a2c', 'rgba(255,220,200,.08)', 2); at(c, x, y, () => { const w = S * .3; SHAPES[q.k].forEach(d => pipeSeg(d, w + 8, '#4a1a10')); SHAPES[q.k].forEach(d => pipeSeg(d, w, '#c2723a')); SHAPES[q.k].forEach(d => pipeSeg(d, w * .56, on ? '#ffb01f' : '#3a1a1c')); ell(c, 0, 0, w * .66, w * .66, '#d98a4a', '#4a1a10', 3); ell(c, 0, 0, w * .36, w * .36, on ? '#ffd35a' : '#3a1a1c'); SHAPES[q.k].forEach(d => { const ex = D[d][0] * (S * .5 - 11), ey = D[d][1] * (S * .5 - 11), hz = D[d][0] !== 0; rr(c, ex - (hz ? 8 : w * .64), ey - (hz ? w * .64 : 8), hz ? 16 : w * 1.28, hz ? w * 1.28 : 16, 4, '#e59a5a', '#4a1a10', 2.5); }); }, 1, q.a * Math.PI / 2); if (on) glow(c, x, y, S * .6, '#ffb01f', .16 + .05 * Math.sin(t * 5 + i)); }
        const sy = Y0 + (src + .5) * S, ey = Y0 + (dst + .5) * S; for (const [x, y, on] of [[X0 - 12, sy, true], [X0 + C * S + 12, ey, over]]) { const s = x < 500 ? -1 : 1; rr(c, s < 0 ? 0 : x, y - S * .15, s < 0 ? x : 1020 - x, S * .3, 0, '#c2723a'); rr(c, s < 0 ? 0 : x, y - S * .085, s < 0 ? x : 1020 - x, S * .17, 0, on ? '#ffb01f' : '#3a1a1c'); poly(c, [[x + s * 60, y - 60], [x + s * 60, y - 34], [x + s * 60, y - 47]], '#fff'); }
        text(c, 'Tank', Math.max(44, (X0 - 12) / 2), sy - S * .15 - 22, 26, '#fff6e2'); text(c, 'Boiler', Math.min(976, 1020 - (X0 - 12) / 2), ey - S * .15 - 22, 26, '#fff6e2');
      },
      down(x, y) { const cx = Math.floor((x - X0) / S), cy = Math.floor((y - Y0) / S); if (cx >= 0 && cy >= 0 && cx < C && cy < R) P.turn(cy * C + cx); },
    };
    flow(); return P;
  },

  /* ---- Hall: the founder's tune ---- */
  piano(g, done) {
    const tune = TUNES[g.tune], jr = g.level === 'junior', names = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'], midi = [60, 62, 64, 65, 67, 69, 71, 72], cols = ['#e0263f', '#f47a2a', '#f2ac1f', '#2fae74', '#2c8fd6', '#6b5fd0', '#c44bb0', '#e0263f'];
    let at_ = 0, press = {}, shake = 0, over = false; const KX = 60, KW = 110, KY = 390, KH = 280;
    const P = {
      title: 'The founder’s tune', w: 1000, h: 710, help: jr ? 'Play the notes in order, left to right. The letters match the keys.' : 'Read the music and play it. The first key is middle C.',
      buttons: [{ label: 'Hear it once', fn: () => { tune.forEach((n, i) => { Snd.pluck(midi[n], .1 + i * .42, .12, .9); }); } }],
      tune, press(k) { if (over) return; press[k] = 1; Snd.pluck(midi[k], 0, .14, 1.1); if (k === tune[at_]) { at_++; if (at_ === tune.length) { over = true; setTimeout(() => Snd.play('solve'), 450); setTimeout(done, 1300); } } else { at_ = k === tune[0] ? 1 : 0; shake = 1; } },
      solve() { at_ = tune.length; },
      step(dt) { for (const k in press) press[k] = Math.max(0, press[k] - dt * 4); shake = Math.max(0, shake - dt * 3); },
      draw(c) {
        rr(c, 0, 0, 1000, 710, 26, lin(c, 0, 0, 0, 710, '#a32a4c', '#5a1230'));
        at(c, Math.sin(shake * 30) * shake * 8, 0, () => {
          rr(c, 50, 30, 900, 320, 10, lin(c, 0, 30, 900, 350, '#fffaf0', '#f0dcb8'));
          const y0 = 230, gap = 26; for (let i = 0; i < 5; i++) line(c, 90, y0 - i * gap, 910, y0 - i * gap, '#6b3a40', 2.5);
          /* treble clef */
          at(c, 138, y0 - gap, () => strokeP(c, 'M6,4C-10,4 -12,-18 6,-20C30,-22 34,16 6,20C-28,24 -36,-20 -8,-46C16,-68 20,-92 8,-104C-6,-100 -8,-76 -2,-44L12,42C12,62 -12,62 -12,46', '#3a0c20', 6));
          tune.forEach((n, i) => { const x = 230 + i * 98, y = y0 + gap - n * gap / 2, hit = i < at_, col = hit ? '#2f8f68' : '#3a0c20'; if (n === 0) line(c, x - 28, y, x + 28, y, '#6b3a40', 3); at(c, x, y, () => ell(c, 0, 0, 17, 12.5, col), 1, -.35); line(c, x + 15, y - 4, x + 15, y - 76, col, 4); if (jr) text(c, names[n], x, 318, 30, hit ? '#2f8f68' : '#8a1a38'); });
        });
        rr(c, KX - 20, KY - 26, KW * 8 + 40, KH + 52, 14, '#2a0a18', '#e9b654', 5);
        for (let i = 0; i < 8; i++) { const d = (press[i] || 0) * 8; rr(c, KX + i * KW + 2, KY + d, KW - 4, KH - d, [2, 2, 12, 12], lin(c, 0, KY, 0, KY + KH, '#efe2cf', '#fffdf6', '#e2cfc0')); if (jr) { ell(c, KX + i * KW + KW / 2, KY + KH - 46 + d, 26, 26, cols[i]); text(c, names[i], KX + i * KW + KW / 2, KY + KH - 44 + d, 30, '#fff'); } }
        for (const i of [0, 1, 3, 4, 5]) { rr(c, KX + (i + 1) * KW - 32, KY, 64, KH * .58, [2, 2, 8, 8], lin(c, 0, KY, 0, KY + KH * .58, '#4a1c30', '#1a0610')); rr(c, KX + (i + 1) * KW - 24, KY + 4, 48, KH * .5, 6, 'rgba(255,200,210,.1)'); }
      },
      down(x, y) { if (!inBox(x, y, [KX, KY, KW * 8, KH])) return; for (const i of [0, 1, 3, 4, 5]) if (inBox(x, y, [KX + (i + 1) * KW - 32, KY, 64, KH * .58])) { Snd.pluck(midi[i] + 1, 0, .12, .9); at_ = 0; shake = 1; return; } P.press((x - KX) / KW | 0); },
      key(e) { const k = '12345678'.indexOf(e.key); if (k >= 0) P.press(k); },
    };
    return P;
  },

  /* ---- Library: the cipher wheel ---- */
  cipher(g, done) {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', plain = cipherText(g).toUpperCase(), sh = g.shift, enc = plain.replace(/[A-Z]/g, ch => A[(A.indexOf(ch) + sh) % 26]);
    let turn = 0, ang = 0, drag = null, over = false, still = 0; const cx = 500, cy = 610, RO = 262, RI = 196;
    const cur = () => ((Math.round(turn) % 26) + 26) % 26, dec = () => enc.replace(/[A-Z]/g, ch => A[(A.indexOf(ch) - cur() + 26) % 26]);
    const lines = s => { const w = s.split(' '); return [w.slice(0, 4).join(' '), w.slice(4).join(' ')]; };
    const P = {
      title: 'The green book', help: 'Turn the inner ring. The bottom line rewrites the page as you go, so stop when it makes sense.', w: 1000, h: 900,
      buttons: [{ label: 'Turn left', fn: () => P.nudge(-1) }, { label: 'Turn right', fn: () => P.nudge(1) }],
      nudge(d) { if (over) return; turn = Math.round(turn) + d; still = 0; Snd.play('turn'); }, solve() { turn = sh; still = 0; }, shift: sh, cur,
      step(dt) { ang += (turn - ang) * Math.min(1, dt * 14); if (over) return; still += dt; if (!drag && still > .7 && cur() === sh) { over = true; Snd.play('solve'); setTimeout(done, 1500); } },
      draw(c, t) {
        rr(c, 0, 0, 1000, 900, 26, lin(c, 0, 0, 1000, 900, '#2f9a66', '#1f6d4c', '#0f3f30')); rr(c, 16, 16, 968, 868, 18, null, '#f2d28a', 3);
        rr(c, 50, 40, 900, 270, 10, lin(c, 0, 40, 900, 310, '#fffaf0', '#f0dcb8')); line(c, 90, 176, 910, 176, 'rgba(110,60,50,.35)', 2);
        const e = lines(enc), d = lines(dec()); e.forEach((s, i) => text(c, s, 500, 82 + i * 52, 42, '#8a4a3a', '"Courier New", monospace')); d.forEach((s, i) => text(c, s, 500, 216 + i * 52, 42, over ? '#1f7a4c' : '#3a0c20', '"Courier New", monospace'));
        shadow(c, cx, cy + 10, 300, 300, .6); ell(c, cx, cy, RO, RO, brass(c, cx - RO, cx + RO), '#4a2408', 5); ell(c, cx, cy, RO - 8, RO - 8, null, 'rgba(255,250,210,.6)', 3);
        for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; at(c, cx + Math.sin(a) * 230, cy - Math.cos(a) * 230, () => text(c, A[i], 0, 0, 34, '#3a1408'), 1, a); }
        at(c, cx, cy, () => { ell(c, 0, 0, RI, RI, lin(c, -RI, -RI, RI, RI, '#c23a60', '#8a1a38', '#5a1230'), '#f2d28a', 5); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; at(c, Math.sin(a) * 166, -Math.cos(a) * 166, () => text(c, A[i], 0, 0, 31, i === 0 ? '#ffe08c' : '#fff3e6'), 1, a); line(c, Math.sin(a + .1208) * 146, -Math.cos(a + .1208) * 146, Math.sin(a + .1208) * 190, -Math.cos(a + .1208) * 190, 'rgba(255,230,200,.25)', 2); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; candy(c, i, Math.sin(a) * 92, -Math.cos(a) * 92, 27, a); } ell(c, 0, 0, 40, 40, brass(c, -40, 40), '#4a2408', 3); goldenGumdrop(c, 0, 0, 17, t); }, 1, ang / 26 * Math.PI * 2);
        poly(c, [[cx - 18, cy - RO - 26], [cx + 18, cy - RO - 26], [cx, cy - RO + 8]], '#ffe08c', '#4a2408', 3);
      },
      down(x, y) { if (Math.hypot(x - cx, y - cy) < RO + 10 && !over) drag = { a: Math.atan2(y - cy, x - cx), t: turn }; },
      move(x, y) { if (!drag) return; let d = Math.atan2(y - cy, x - cx) - drag.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const o = cur(); turn = drag.t + d / (Math.PI * 2) * 26; drag = { a: Math.atan2(y - cy, x - cx), t: turn }; still = 0; if (cur() !== o) Snd.play('turn'); },
      up() { if (drag) { drag = null; turn = Math.round(turn); still = 0; } }, key(e) { if (e.key === 'ArrowLeft') P.nudge(-1); if (e.key === 'ArrowRight') P.nudge(1); },
    };
    return P;
  },

  /* ---- Conservatory: exactly four cups ---- */
  fountain(g, done) {
    const jr = g.level === 'junior', cap = jr ? [5, 3] : [8, 5, 3], start = jr ? [0, 0] : [8, 0, 0]; let v = [...start], show = [...start], sel = null, n = 0, over = false; const W0 = 1000, base = 560;
    const slots = jr ? [['tap', 120], [0, 390], [1, 640], ['drain', 880]] : [[0, 220], [1, 520], [2, 800]];
    const box = (k, x) => { const w = k === 'tap' || k === 'drain' ? 150 : 130 + cap[k] * 14, h = k === 'tap' || k === 'drain' ? 230 : 120 + cap[k] * 38; return [x - w / 2, base - h, w, h]; };
    const act = (a, b) => { if (a === b || over) return false; if (a === 'tap' && typeof b === 'number') { if (v[b] === cap[b]) return false; v[b] = cap[b]; } else if (b === 'drain' && typeof a === 'number') { if (!v[a]) return false; v[a] = 0; } else if (typeof a === 'number' && typeof b === 'number') { const q = Math.min(v[a], cap[b] - v[b]); if (!q) return false; v[a] -= q; v[b] += q; } else return false; n++; Snd.play('pour'); if (v.includes(4)) { over = true; setTimeout(() => Snd.play('solve'), 500); setTimeout(done, 1500); } return true; };
    const P = {
      title: 'The fussy fountain', help: jr ? 'Get exactly four cups into a jug. Pick where to pour from, then where to pour to. The tap fills, the drain empties.' : 'Get exactly four cups into one jug. Pick a jug to pour from, then one to pour into.', w: W0, h: 700,
      buttons: [{ label: 'Start over', fn: () => { v = [...start]; sel = null; n = 0; Snd.play('page'); } }], act, state: () => [...v], solve() { v = jr ? [4, 0] : [1, 4, 3]; over = true; },
      step(dt) { v.forEach((q, i) => show[i] += (q - show[i]) * Math.min(1, dt * 6)); },
      draw(c, t) {
        rr(c, 0, 0, W0, 700, 26, lin(c, 0, 0, 0, 700, '#235a78', '#5fa6ab')); snowIn(c, 10, 10, W0 - 20, 500, t, 50); rr(c, 0, base, W0, 140, [0, 0, 26, 26], lin(c, 0, base, 0, 700, '#f5e4cf', '#b98f86')); rect(c, 0, base, W0, 8, '#fffaf0');
        for (const [k, x] of slots) {
          const b = box(k, x); if (sel === k) rr(c, b[0] - 16, b[1] - 16, b[2] + 32, b[3] + 26, 18, 'rgba(255,240,170,.35)', '#ffe08c', 5);
          if (k === 'tap') { rr(c, x - 60, base - 40, 120, 40, 8, brass(c, x - 60, x + 60), '#4a2408', 3); rr(c, x - 18, base - 180, 36, 145, 6, brass(c, x - 18, x + 18), '#4a2408', 3); strokeP(c, `M${x},${base - 168}L${x + 56},${base - 168}L${x + 56},${base - 130}`, '#4a2408', 38); strokeP(c, `M${x},${base - 168}L${x + 56},${base - 168}L${x + 56},${base - 130}`, '#e9b654', 30); rr(c, x - 46, base - 222, 92, 22, 11, '#c22a48', '#5a1230', 3); text(c, 'Tap', x, base + 46, 34, '#5a1230'); continue; }
          if (k === 'drain') { ell(c, x, base - 14, 74, 22, '#8f6a70', '#4a2438', 4); for (let i = -2; i < 3; i++) line(c, x + i * 24, base - 28 + Math.abs(i) * 4, x + i * 24, base - 1 - Math.abs(i) * 4, '#2a1220', 8); text(c, 'Drain', x, base + 46, 34, '#5a1230'); continue; }
          const [bx, by, bw, bh] = b, lh = (bh - 34) * show[k] / cap[k], ok = over && v[k] === 4; shadow(c, x, base + 6, bw * .7, 16, .5);
          strokeP(c, `M${bx + bw - 6},${by + 50}C${bx + bw + 56},${by + 50} ${bx + bw + 56},${by + bh - 40} ${bx + bw - 6},${by + bh - 40}`, 'rgba(235,255,255,.75)', 13);
          rr(c, bx, by, bw, bh, [8, 8, 26, 26], 'rgba(235,255,255,.22)'); if (lh > 2) { c.save(); c.beginPath(); c.roundRect(bx + 8, by + 8, bw - 16, bh - 16, [4, 4, 20, 20]); c.clip(); const ly = base - 10 - lh; c.fillStyle = lin(c, bx, 0, bx + bw, 0, '#ffb0cc', '#f0709c', '#b83a70'); c.beginPath(); c.moveTo(bx, base); for (let i = 0; i <= 12; i++) c.lineTo(bx + bw * i / 12, ly + Math.sin(t * 3 + i) * 3); c.lineTo(bx + bw, base); c.fill(); c.restore(); }
          for (let i = 1; i <= cap[k]; i++) line(c, bx + 8, base - 10 - (bh - 34) * i / cap[k], bx + 34, base - 10 - (bh - 34) * i / cap[k], 'rgba(255,255,255,.9)', 3); rr(c, bx, by, bw, bh, [8, 8, 26, 26], null, 'rgba(255,255,255,.85)', 5); rr(c, bx + bw - 34, by + 22, 12, bh - 70, 6, 'rgba(255,255,255,.4)');
          text(c, `${v[k]} of ${cap[k]}`, x, base + 46, 36, ok ? '#1f7a4c' : '#5a1230'); 
        }
        text(c, 'Goal: 4 cups', W0 / 2, base + 104, 32, '#8a1a38'); 
      },
      down(x, y) { if (over) return; const h = slots.find(([k, sx]) => { const b = box(k, sx); return inBox(x, y, [b[0] - 20, b[1] - 20, b[2] + 60, b[3] + 90]); }); if (!h) { sel = null; return; } const k = h[0]; if (sel === null) { if (k === 'drain' || (typeof k === 'number' && !v[k])) { Snd.play('bad'); return; } sel = k; Snd.play('tap'); } else { if (sel !== k && !act(sel, k)) Snd.play('bad'); sel = null; } },
    };
    return P;
  },

  /* ---- Studio: put the window back together ---- */
  glass(g, done) {
    const N = g.level === 'junior' ? 3 : 4, W0 = 740, H0 = 920, X0 = 30, Y0 = 30, pw = 680 / N, ph = 860 / N, art = makeCanvas(1360, 1720); glassArt(art.getContext('2d'), 1360, 1720, g.order);
    let p = [...Array(N * N).keys()], sel = null, over = false, flash = 0; do p = shuffled(p); while (p.filter((v, i) => v === i).length > 1);
    const pos = p.map((_, i) => [i % N, i / N | 0]);
    const P = {
      title: 'The muddled window', help: 'Choose two panes to swap them. Rebuild the picture, and look carefully at the bottom row.', w: W0, h: H0, buttons: [],
      swap(i, j) { if (over) return; [p[i], p[j]] = [p[j], p[i]]; [pos[i], pos[j]] = [pos[j], pos[i]]; Snd.play('swap'); if (p.every((v, k) => v === k)) { over = true; Snd.play('solve'); setTimeout(done, 1700); } }, state: () => [...p], solve() { p = p.map((_, i) => i); },
      step(dt) { pos.forEach((q, i) => { q[0] += (i % N - q[0]) * Math.min(1, dt * 12); q[1] += ((i / N | 0) - q[1]) * Math.min(1, dt * 12); }); if (over) flash += dt; },
      draw(c, t) {
        rr(c, 0, 0, W0, H0, 18, lin(c, 0, 0, W0, H0, '#e9b654', '#8a5313', '#e9b654'), '#4a2408', 4); rr(c, X0 - 8, Y0 - 8, 696, 876, 6, '#1e1020');
        const order = p.map((_, i) => i).sort((a, b) => (Math.hypot(pos[a][0] - a % N, pos[a][1] - (a / N | 0)) > .02) - (Math.hypot(pos[b][0] - b % N, pos[b][1] - (b / N | 0)) > .02));
        for (const i of order) { const v = p[i], x = X0 + pos[i][0] * pw, y = Y0 + pos[i][1] * ph, g0 = over ? 0 : 3; c.drawImage(art, (v % N) * 1360 / N, (v / N | 0) * 1720 / N, 1360 / N, 1720 / N, x + g0, y + g0, pw - g0 * 2, ph - g0 * 2); if (sel === i) rr(c, x + 6, y + 6, pw - 12, ph - 12, 8, 'rgba(255,240,170,.25)', '#fff0b8', 8); }
        if (over) { rect(c, X0, Y0, 680, 860, `rgba(255,250,220,${Math.max(0, .8 - flash)})`); }
      },
      down(x, y) { if (over || !inBox(x, y, [X0, Y0, 680, 860])) return; const i = Math.min(N - 1, (y - Y0) / ph | 0) * N + Math.min(N - 1, (x - X0) / pw | 0); if (sel === null) { sel = i; Snd.play('tap'); } else { if (sel !== i) P.swap(sel, i); sel = null; } },
    };
    return P;
  },

  /* ---- Hall: the grandfather clock ---- */
  clock(g, done) {
    let [h, m] = g.hands, over = false, drag = null, msg = ''; const cx = 400, cy = 400, R = 330;
    const P = {
      title: 'The grandfather clock', w: 800, h: 800, help: 'Drag the hands or use the buttons to set a time, then turn the key.', msg: () => msg,
      buttons: [{ label: 'Next hour', fn: () => P.set(h % 12 + 1, m) }, { label: 'Five minutes on', fn: () => P.set(h, (m + 5) % 60) }, { label: 'Turn the key', main: true, fn: () => P.wind() }],
      set(a, b) { if (over) return; h = a; m = b; g.hands = [h, m]; msg = ''; Snd.play('turn'); },
      wind() { if (over) return; if (!g.items.includes('key')) { P.say('There’s a keyhole in the clock face, but you don’t have a key that fits.'); Snd.play('bad'); return; } if (h % 12 === g.time[0] % 12 && m === g.time[1]) { over = true; Snd.play('door'); P.say('The clock strikes once, and something heavy moves behind it.'); setTimeout(done, 1600); } else { P.say('The key turns, but nothing moves. That can’t be the right time.'); Snd.play('bad'); } },
      solve() { if (!g.items.includes('key')) return false; h = g.time[0]; m = g.time[1]; g.hands = [h, m]; },
      draw(c, t) {
        rr(c, 0, 0, 800, 800, 30, lin(c, 0, 0, 800, 800, '#8a3a34', '#5a1c26', '#2a0a18')); shadow(c, cx, cy + 16, 390, 390, .6); ell(c, cx, cy, R + 40, R + 40, brass(c, cx - R - 40, cx + R + 40), '#3a140a', 6); ell(c, cx, cy, R, R, rad(c, cx - 80, cy - 90, 0, R * 1.4, '#fffdf4', '#f0dcb8'), '#6b360b', 4);
        for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, q = i % 5 ? 312 : 300; line(c, cx + Math.sin(a) * q, cy - Math.cos(a) * q, cx + Math.sin(a) * 320, cy - Math.cos(a) * 320, '#6b1232', i % 5 ? 2.5 : 6); }
        for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; text(c, String(i), cx + Math.sin(a) * 256, cy - Math.cos(a) * 256 + 4, 62, '#5a1230', DISPLAY, 'center', 400); }
        candy(c, 0, cx, cy - 130, 34); ell(c, cx, cy + 120, 24, 24, brass(c, cx - 24, cx + 24), '#4a2408', 3); rr(c, cx - 5, cy + 108, 10, 26, 4, '#1a0610');
        const hand = (a, l, w) => at(c, cx, cy, () => { fillP(c, `M${-w},20L${-w * .7},${-l * .7}L${-w * 1.8},${-l * .74}L0,${-l}L${w * 1.8},${-l * .74}L${w * .7},${-l * .7}L${w},20Z`, '#3a0c20'); }, 1, a);
        c.save(); c.shadowColor = 'rgba(60,10,40,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 6; hand((h % 12 + m / 60) * Math.PI / 6, 168, 11); hand(m * Math.PI / 30, 286, 7); c.restore(); ell(c, cx, cy, 20, 20, brass(c, cx - 20, cx + 20), '#4a2408', 3);
      },
      down(x, y) { if (over) return; const r = Math.hypot(x - cx, y - cy); if (Math.hypot(x - cx, y - cy - 120) < 40) return P.wind(); if (r > R + 30 || r < 26) return; const a = Math.atan2(x - cx, -(y - cy)), da = b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), ha = da((h % 12 + m / 60) * Math.PI / 6), ma = da(m * Math.PI / 30); drag = r < 180 ? (ha < ma + .25 ? 'h' : 'm') : 'm'; P.move(x, y); },
      move(x, y) { if (!drag || over) return; let a = Math.atan2(x - cx, -(y - cy)); if (a < 0) a += Math.PI * 2; if (drag === 'h') { const nh = Math.round(a / (Math.PI / 6) - m / 60); const q = ((nh - 1 + 24) % 12) + 1; if (q !== h) P.set(q, m); } else { const q = Math.round(a / (Math.PI / 30) / 5) * 5 % 60; if (q !== m) P.set(h, q); } },
      up() { drag = null; },
    };
    return P;
  },

  /* ---- Vault dials ---- */
  vault(g, done) {
    let d = [0, 0, 0, 0], spin = [0, 0, 0, 0], over = false, wheel = 0, wt = 0; while (d.every((v, i) => v === g.order[i])) d = d.map(() => Math.random() * 6 | 0);
    const X = i => 95 + i * 210;
    const P = {
      title: 'The vault dials', w: 1020, h: 640, help: 'Set the four dials, then turn the wheel. The dots show which dial comes first.',
      buttons: [{ label: 'Turn the wheel', main: true, fn: () => P.open() }], state: () => [...d],
      roll(i, k) { if (over) return; d[i] = (d[i] + k + 6) % 6; spin[i] = k; Snd.play('turn'); },
      open() { if (over) return; wt += Math.PI * 2 / 3; if (d.every((v, i) => v === g.order[i])) { over = true; wt += Math.PI * 4; Snd.play('door'); setTimeout(done, 1500); } else { P.say('The bolts don’t budge.'); Snd.play('bad'); } },
      solve() { d = [...g.order]; },
      step(dt) { spin = spin.map(s => s * Math.max(0, 1 - dt * 12)); wheel += (wt - wheel) * Math.min(1, dt * 4); },
      draw(c) {
        rr(c, 0, 0, 1020, 640, 26, lin(c, 0, 0, 1020, 640, '#ffe9a3', '#c98a2c', '#7a4310')); rr(c, 22, 22, 976, 596, 16, lin(c, 0, 22, 1020, 618, '#1f7a78', '#0e4446'), '#6b360b', 5);
        for (let i = 0; i < 4; i++) { const x = X(i); poly(c, [[x + 100, 50], [x + 138, 94], [x + 62, 94]], '#ffe08c', '#6b360b', 4); poly(c, [[x + 100, 406], [x + 138, 362], [x + 62, 362]], '#ffe08c', '#6b360b', 4); rr(c, x + 12, 112, 176, 232, 18, '#1c0a18', '#e9b654', 7); c.save(); c.beginPath(); c.roundRect(x + 16, 116, 168, 224, 14); c.clip(); for (const o of [-1, 0, 1]) candy(c, (d[i] + o + 6) % 6, x + 100, 228 + (o + spin[i]) * 176, 58); rect(c, x + 16, 116, 168, 224, lin(c, 0, 116, 0, 340, 'rgba(10,0,14,.85)', [.28, 'rgba(10,0,14,0)'], [.72, 'rgba(10,0,14,0)'], [1, 'rgba(10,0,14,.85)'])); c.restore(); for (let k = 0; k <= i; k++) ell(c, x + 100 - i * 13 + k * 26, 432, 8, 8, '#ffe08c'); }
        at(c, 510, 530, () => { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; line(c, 0, 0, Math.cos(a) * 72, Math.sin(a) * 72, '#6b360b', 20); line(c, 0, 0, Math.cos(a) * 72, Math.sin(a) * 72, '#e9b654', 13); ell(c, Math.cos(a) * 72, Math.sin(a) * 72, 11, 11, '#ffe9a3', '#6b360b', 3); } ell(c, 0, 0, 38, 38, brass(c, -38, 38), '#4a2408', 4); candy(c, 1, 0, 0, 18); }, 1, wheel);
      },
      down(x, y) { if (Math.hypot(x - 510, y - 530) < 90) return P.open(); for (let i = 0; i < 4; i++) if (inBox(x, y, [X(i), 30, 200, 400])) return P.roll(i, y < 228 ? 1 : -1); },
    };
    return P;
  },
};

/* The puzzles. Each one is Puzzle.name(el, api):
   el   an empty panel to build in
   api  { easy, done(), note(text), state } where state is saved with the game */
'use strict';
const h = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v; else if (k === 'style') n.style.cssText = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v === true) n.setAttribute(k, k.startsWith('aria-') ? 'true' : ''); else if (v !== false && v != null) n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter(c => c != null && c !== false)); return n;
};
const Puzzle = {
  /* ---- 1. the clock drive ---- */
  gears(el, api) {
    // peg positions in board units (the board is 3.2 by 2), radii are teeth * .0275
    const R = t => t * .0275, P = [[-1.05, -.3], [-.626, .2056], [-.1755, -.1099], [.2037, .2083], [.772, .0014]], put = [10, null, null, null, 10], rack = [8, 14, 12, 6, 8];
    let hold = null, spin = 0, timer = 0;
    const board = h('div', { class: 'gearboard' }), tray = h('div', { class: 'rack', 'aria-label': 'Spare gears' });
    const pc = (x, y) => [(x + 1.6) / 3.2 * 100, (1 - y) / 2 * 100];
    const sprite = (t, extra = '') => `width:${2 * (R(t) + .05) / 3.2 * 100}%;${extra}`;
    const reach = () => { let n = 1; for (let i = 1; i < 5; i++) { if (!put[i]) return n; const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), s = R(put[i]) + R(put[i - 1]); if (s > d + .012) return -i; if (s < d - .012) return n; n++; } return n; };
    function draw() {
      board.replaceChildren(...P.map(([x, y], i) => {
        const [l, t] = pc(x, y), fixed = i === 0 || i === 4;
        return h('button', { class: 'peg' + (put[i] ? ' full' : ''), style: `left:${l}%;top:${t}%`, 'aria-label': fixed ? (i ? 'Telescope gear' : 'Motor gear') : put[i] ? `Peg ${i}, gear with ${put[i]} teeth. Take it off` : `Empty peg ${i}`, disabled: fixed, onclick: () => tap(i) });
      }), ...P.map(([x, y], i) => { if (!put[i]) return null; const [l, t] = pc(x, y); return h('img', { class: 'gear g' + i, src: `art/pz_gear${put[i]}.webp`, alt: '', style: sprite(put[i], `left:${l}%;top:${t}%;transform:translate(-50%,-50%) rotate(${i % 2 ? 180 / put[i] : 0}deg)`) }); }).filter(Boolean));
      tray.replaceChildren(...rack.map((t, k) => h('button', { class: 'spare' + (hold === k ? ' on' : ''), 'aria-pressed': hold === k, 'aria-label': `Gear with ${t} teeth`, onclick: () => { hold = hold === k ? null : k; Sound.sfx('click'); draw(); } }, h('img', { src: `art/pz_gear${t}.webp`, alt: '', style: `width:${30 + t * 5}%` }), h('small', {}, `${t} teeth`))));
    }
    function tap(i) {
      stop();
      if (hold != null) { const t = rack.splice(hold, 1)[0]; if (put[i]) rack.push(put[i]); put[i] = t; hold = null; Sound.sfx('gear'); }
      else if (put[i]) { rack.push(put[i]); put[i] = null; Sound.sfx('click'); }
      else api.note('Pick a gear from the rack first.');
      draw();
      if (api.easy) { const n = reach(); if (n < 0) api.note('Those two are jammed together. Something is too big.'); else if (put[1] && put[2] && put[3] && n < 5) api.note('There is a gap between two gears. Something is too small.'); }
    }
    const stop = () => { clearInterval(timer); timer = 0; };
    function crank() {
      stop(); const n = reach(); Sound.sfx('ratchet');
      if (n < 0) { api.note('The crank will not turn. Two gears are jammed together.'); board.classList.add('shake'); setTimeout(() => board.classList.remove('shake'), 400); return; }
      const t0 = performance.now(), im = [...board.querySelectorAll('.gear')];
      timer = setInterval(() => {
        const t = (performance.now() - t0) / 1000;
        for (const g of im) { const i = +g.className.match(/g(\d)/)[1]; if (i < n) g.style.transform = `translate(-50%,-50%) rotate(${(i % 2 ? 180 / put[i] : 0) + (i % 2 ? -1 : 1) * t * 700 / put[i]}deg)`; }
        if (t > (n === 5 ? 2 : 1.1)) { stop(); if (n === 5) api.done(); else api.note('The motor turns, but it does not reach the telescope.'); }
      }, 30);
    }
    el.append(h('p', { class: 'lead' }, 'Carry the turn of the copper motor gear, on the left, across to the telescope gear, on the right.'), board, h('div', { class: 'row' }, tray, h('button', { class: 'main', onclick: crank }, 'Turn the crank')));
    draw(); return stop;
  },

  /* ---- 2. the plate cabinet ---- */
  cabinet(el, api) {
    const got = api.state.plates ||= [], want = ['19 October', '22 October'], text = h('p', { class: 'found', 'aria-live': 'polite' }, 'Choose a drawer.');
    const grid = h('div', { class: 'drawers' });
    const draw = () => grid.replaceChildren(...LOG.map(([d, sky, who]) => h('button', { class: 'drawer' + (got.includes(d) ? ' got' : ''), onclick: () => {
      Sound.sfx('drawer');
      if (got.includes(d)) text.textContent = 'Empty now. I have this one.';
      else if (sky !== 'Clear') text.textContent = `${d}: an empty paper sleeve, marked "${sky}. No plate."`;
      else if (d === '12 October') text.textContent = '12 October: solid black. Somebody left a lamp on.';
      else if (!want.includes(d)) text.textContent = `${d}: signed A.T. This is one of Dr Thorne's, not Cordelia's.`;
      else { got.push(d); Sound.sfx('coin'); text.textContent = `${d}: a clear sky, sharp as frost, and signed C.V. in the corner.`; if (got.length === 2) setTimeout(() => api.done(), 1600); }
      draw();
    } }, h('span', {}, d), h('small', {}, '1911'))));
    draw(); el.append(h('p', { class: 'lead' }, "I need two clear nights in October when Cordelia was observing. The observers' log says which."), grid, text);
  },

  /* ---- 3. the blink comparator ---- */
  blink(el, api) {
    if (!api.has('plates')) { el.append(h('p', { class: 'lead' }, 'A blink comparator. It holds two photographs of the same piece of sky, and flips between them. Anything that moved will jump.'), h('p', {}, 'I need two plates to compare.')); return; }
    const at = [[690, 520], [560, 612]]; let k = 0, auto = true, miss = 0, over = false;
    const im = ['a', 'b'].map((c, i) => h('img', { src: `art/plate_${c}.webp`, alt: i ? 'Star plate, 22 October 1911' : 'Star plate, 19 October 1911' })), ring = h('i', { class: 'ring', hidden: true });
    const eye = h('div', { class: 'eyepiece' }, h('div', { class: 'sky' }, ...im, ring)), tag = h('span', { class: 'which' });
    const show = n => { k = n; im[0].style.opacity = 1; im[1].style.opacity = n; tag.textContent = n ? '22 October' : '19 October'; };
    const sky = eye.firstChild; sky.style.cursor = 'crosshair';
    sky.addEventListener('click', ev => {
      if (over) return; const b = sky.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 1200, y = (ev.clientY - b.top) / b.height * 1200;
      if (at.some(p => Math.hypot(p[0] - x, p[1] - y) < 62)) {
        over = true; clearInterval(t); show(0); ring.hidden = false; ring.style.left = at[0][0] / 12 + '%'; ring.style.top = at[0][1] / 12 + '%'; Sound.sfx('success'); el.querySelector('.after').hidden = false;
      } else { Sound.sfx('click'); miss++; api.note(miss > 2 ? 'Watch one part of the sky at a time. Everything stays put except one small smudge, near the middle.' : 'That star is in the same place on both plates.'); }
    });
    const t = setInterval(() => { if (auto) { show(1 - k); Sound.sfx('click', .35); } }, 620); show(0);
    const lever = h('button', { onclick: () => { auto = false; pause.textContent = 'Blink by itself'; show(1 - k); Sound.sfx('click'); } }, 'Flip the plate'), pause = h('button', { onclick: () => { auto = !auto; pause.textContent = auto ? 'Stop blinking' : 'Blink by itself'; } }, 'Stop blinking');
    el.append(h('p', { class: 'lead' }, 'Stars stay still. Comets move. Click the one thing that jumps.'), h('div', { class: 'scope' }, eye, h('div', { class: 'side' }, tag, lever, pause,
      h('div', { class: 'after', hidden: true }, h('p', {}, 'There! A comet, on 19 October 1911. Dr Thorne "discovered" it on 14 November.'), h('p', {}, 'And she scratched a message into the glass: "Set the planets as they stand tonight, and I will tell you the rest."'), h('button', { class: 'main', onclick: () => api.done() }, 'Write it down')))));
    return () => clearInterval(t);
  },

  /* ---- 4. the orrery ---- */
  orrery(el, api) {
    const now = api.state.orrery ||= [2, 5, 1, 10, 0], goal = ALMANAC['19 October'], rows = h('div', { class: 'planets' }); let over = false;
    const dial = h('div', { class: 'orrery' }, h('img', { src: 'art/pz_orrery.webp', alt: 'The orrery, seen from above, with the twelve months around the edge' }), ...PLANETS.map((p, i) => h('img', { class: 'arm', src: `art/pz_arm${i}.webp`, alt: '' })));
    const arms = [...dial.querySelectorAll('.arm')], turn = now.map(m => m * 30 - 90);
    const place = () => { arms.forEach((a, i) => { a.style.transform = `rotate(${turn[i]}deg)`; }); [...rows.children].forEach((r, i) => { r.querySelector('output').textContent = MONTHS[now[i]]; r.classList.toggle('ok', api.easy && now[i] === goal[i]); }); };
    const step = (i, d) => { if (over) return; now[i] = (now[i] + d + 12) % 12; turn[i] += d * 30; Sound.sfx('ratchet', .6); place(); if (now.every((m, k) => m === goal[k])) { over = true; setTimeout(() => { Sound.sfx('success'); Sound.sfx('drawer'); }, 500); setTimeout(() => api.done(), 1700); } };
    rows.append(...PLANETS.map((p, i) => h('div', { class: 'planet p' + i }, h('b', {}, p), h('button', { 'aria-label': `Turn ${p} back a month`, onclick: () => step(i, -1) }, '\u25c0'), h('output', { 'aria-live': 'polite' }), h('button', { 'aria-label': `Turn ${p} on a month`, onclick: () => step(i, 1) }, '\u25b6'))));
    // dragging: whichever arm is nearest to the pointer turns with it
    let drag = -1;
    const ang = ev => { const b = dial.getBoundingClientRect(), x = ev.clientX - b.left - b.width / 2, y = ev.clientY - b.top - b.height / 2; return [((Math.atan2(y, x) * 180 / Math.PI + 90) / 30 + 12) % 12, Math.hypot(x, y) / (b.width / 2.14)]; };
    dial.addEventListener('pointerdown', ev => { const [m, r] = ang(ev), rad = [.16, .29, .42, .55, .71]; let best = .14; rad.forEach((q, i) => { const dm = Math.min((m - now[i] + 12) % 12, (now[i] - m + 12) % 12) * Math.PI / 6 * q, d = Math.hypot(dm, r - q); if (d < best) { best = d; drag = i; } }); if (drag >= 0) { ev.preventDefault(); dial.setPointerCapture(ev.pointerId); } });
    dial.addEventListener('pointermove', ev => { if (drag < 0 || over) return; const m = Math.round(ang(ev)[0]) % 12, d = (m - now[drag] + 18) % 12 - 6; if (d) step(drag, Math.sign(d)); });
    for (const k of ['pointerup', 'pointercancel']) dial.addEventListener(k, () => { drag = -1; });
    place(); el.append(h('p', { class: 'lead' }, 'Five brass planets. Drag each one around the Sun, or use the arrows. There is a keyhole-thin seam around the base, as if something inside could open.'), h('div', { class: 'split' }, dial, rows));
  },

  /* ---- 5. the radio ---- */
  radio(el, api) {
    let f = 620, hold = 0, over = false, line = 0, clk = null; const target = 1110, hiss = Sound.sfx('static', 1), lines = RADIO_LINES;
    if (hiss) hiss.loop = true;
    const out = h('output', { class: 'freq' }), needle = h('i'), says = h('p', { class: 'heard', 'aria-live': 'polite' }, 'Static.'), bars = h('div', { class: 'bars' }, ...Array.from({ length: 12 }, () => h('i')));
    const knob = h('input', { type: 'range', min: 540, max: 1600, step: 5, value: f, 'aria-label': 'Tuning dial, in kilohertz', oninput: () => { f = +knob.value; upd(); } });
    const near = () => Math.max(0, 1 - Math.abs(f - target) / 170);
    function upd() { out.textContent = f + ' kHz'; needle.style.left = (f - 540) / 10.6 + '%'; const n = near(); [...bars.children].forEach((b, i) => b.classList.toggle('on', i / 12 < n)); if (hiss) hiss.volume = Math.max(0, Sound.vol.sfx * (1 - n * .95)); if (!over) says.textContent = n > .9 ? '"She saw it first..."' : n > .55 ? '"...saw... first..."' : n > .15 ? 'Something under the static. A voice?' : 'Static.'; }
    const t = setInterval(() => {
      if (over) return;
      if (near() > .9) { if (!clk) clk = Sound.speak(...VOICE.id('mariah', lines[0][2])); else if (clk() < 0) clk = null; if ((hold += .1) > 2.6) { over = true; Sound.hush(); finish(); } } else { hold = 0; if (clk) { Sound.hush(); clk = null; } }
    }, 100);
    function finish() {
      if (hiss) hiss.pause(); says.textContent = `"${lines[0][2]}"`; const a = Sound.speak(...VOICE.id('mariah', lines[0][2]));
      const w = setInterval(() => { if (a() >= 0) return; clearInterval(w); if (line++) return; says.textContent = `"${lines[1][2]}"`; Sound.speak(...VOICE.id('mariah', lines[1][2])); el.append(h('div', { class: 'after' }, h('p', {}, 'Ghosts do not do retakes. I slide the back off the radio. Taped inside is a small modern speaker, with a sticker that says "After Dark".'), h('button', { class: 'main', onclick: () => api.done() }, 'Make a note'))); }, 120);
    }
    upd(); el.append(h('p', { class: 'lead' }, 'The radio is warm, and humming. Turn the dial slowly and listen.'), h('div', { class: 'radio' }, out, h('div', { class: 'band' }, ...[600, 800, 1000, 1200, 1400, 1600].map(v => h('span', { style: v < 1600 ? `left:${(v - 540) / 10.6}%` : 'left: auto; right: .3em; transform: none' }, v)), needle), knob, bars), says);
    return () => { clearInterval(t); if (hiss) hiss.pause(); Sound.hush(); };
  },

  /* ---- 6. the darkroom ---- */
  develop(el, api) {
    if (api.has('photo')) { el.append(h('p', { class: 'lead' }, 'Four trays, rinsed and drying. I have what I need.')); return; }
    if (!api.has('exposed')) { el.append(h('p', { class: 'lead' }, 'Four trays of chemicals, freshly poured. "Locked for years", Emily said.'), h('p', {}, 'I have nothing to develop yet. What is in the enlarger?')); return; }
    const T = [['wash', 'Blue tray', 'Clean water, trickling'], ['stop', 'White tray', 'Smells of vinegar'], ['dev', 'Brown tray', 'Smells of old pennies'], ['fix', 'Pale tray', 'Labelled "hypo, fixer"']], order = ['dev', 'stop', 'fix', 'wash'], width = api.easy ? 26 : 14;
    let step = 0, t = 0, pos = 0, live = false;
    const paper = h('div', { class: 'paper' }, h('img', { src: 'art/photo.webp', alt: '' })), needle = h('i'), zone = h('b'), meter = h('div', { class: 'meter', hidden: true }, zone, needle), lift = h('button', { class: 'main', hidden: true, onclick: () => up() }, 'Lift the paper');
    const trays = h('div', { class: 'trays' }, ...T.map(([k, name, d]) => h('button', { class: 'tray ' + k, onclick: () => dip(k) }, h('b', {}, name), h('small', {}, d))));
    const look = () => { paper.firstChild.style.filter = `brightness(${[2.6, 1, 1, 1, 1][step]}) contrast(${[.05, .9, .95, 1, 1][step]})`; };
    const reset = why => { live = false; clearInterval(t); meter.hidden = lift.hidden = true; step = 0; look(); Sound.sfx('fail'); api.note(why + ' I will expose a new sheet and start again.'); };
    function dip(k) {
      if (live) return; if (k !== order[step]) return reset(step ? 'That was the wrong tray. The picture is fading away.' : 'Nothing happens in that tray. The paper needs the developer first.');
      Sound.sfx('water'); live = true; pos = 0; needle.style.left = 0; meter.hidden = lift.hidden = false; const z = 48 + Math.random() * 28; zone.style.left = z + '%'; zone.style.width = width + '%'; meter.dataset.z = z; lift.focus();
      t = setInterval(() => { pos += api.easy ? .9 : 1.35; needle.style.left = pos + '%'; if (step === 0) { const q = Math.min(1, pos / z); paper.firstChild.style.filter = `brightness(${2.6 - 1.6 * q}) contrast(${.05 + .85 * q})`; } if (pos >= 100) reset(step ? 'Too long. It has gone cloudy.' : 'Too long. It has gone completely black.'); }, 40);
    }
    function up() {
      if (!live) return; const z = +meter.dataset.z; if (pos < z) return reset('Too soon. The picture is only half made.'); if (pos > z + width) return reset('Too long. The picture is spoiled.');
      live = false; clearInterval(t); step++; look(); Sound.sfx('ding'); meter.hidden = lift.hidden = true;
      if (step === 4) { Sound.sfx('success'); el.append(h('div', { class: 'after' }, h('p', {}, "It is a photograph of a diary page, signed C.V. Emily told me Cordelia's diary was lost. And there is something reflected in the glass over it. An oval brooch, with a face on it."), h('button', { class: 'main', onclick: () => api.done() }, 'Keep the photograph'))); }
    }
    look(); el.append(h('p', { class: 'lead' }, 'Red light, four trays and one blank sheet of paper. The chart on the wall gives the order.'), h('div', { class: 'split dark' }, paper, h('div', {}, trays, meter, lift)));
    return () => clearInterval(t);
  },

  /* ---- 7. the typewriter ---- */
  type(el, api) {
    let text = ''; const page = h('p', { class: 'typed page', 'aria-live': 'off' }), ask = h('div', { class: 'after', hidden: true });
    const draw = () => { page.replaceChildren(...[...text].map(c => h('span', { class: c === 'e' ? 'lo' : '' }, c)), h('i', { class: 'caret' })); };
    const count = () => (text.match(/e/g) || []).length;
    const add = c => { if (text.length > 90) return; text += c; Sound.sfx('type', .8); if (text.length === 60) Sound.sfx('ding'); draw(); if (count() > 1 && text.length > 11) ready(); };
    const key = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if (/^[a-zA-Z0-9 .,'?!]$/.test(ev.key)) { ev.preventDefault(); add(ev.key.toLowerCase()); } else if (ev.key === 'Backspace') { ev.preventDefault(); text = text.slice(0, -1); draw(); } };
    let asked = false, run = 0;
    function ready() {
      if (asked) return; asked = true;
      if (!api.has('threat')) { api.note('One of the letters on this machine sits too low.'); return; }
      ask.hidden = false; ask.append(h('p', {}, 'I hold the threat beside it. Click the letter that falls below the line in both.'), h('div', { class: 'typed page small', html: DOCS.threat().html }));
      for (const box of [page, ask.lastChild]) { box.style.cursor = 'pointer'; box.addEventListener('click', ev => { if (ev.target.classList.contains('lo')) { Sound.sfx('success'); api.done(); } else api.note('Not that one. Look for a letter that hangs lower than its neighbours.'); }); }
    }
    const auto = () => { clearInterval(run); const s = 'the comet belongs to everyone'; let i = 0; text = ''; run = setInterval(() => { if (i < s.length) add(s[i++]); else clearInterval(run); }, 70); };
    document.addEventListener('keydown', key); draw();
    el.append(h('p', { class: 'lead' }, 'The archive typewriter. Type something on your keyboard, or use the button.'), page, h('button', { onclick: auto }, 'Type a test line'), ask);
    return () => { clearInterval(run); document.removeEventListener('keydown', key); };
  },

  /* ---- 8. aiming the telescope ---- */
  dials(el, api) {
    if (!api.has('drive')) { el.append(h('p', { class: 'lead' }, 'Two brass dials that aim the telescope. They turn, but the telescope does not. The clock drive has to be running first.')); return; }
    let ra = 0, dec = 0, n = 0, busy = false; const lamps = h('div', { class: 'lamps', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), view = h('canvas', { width: 420, height: 420, class: 'finder' }), says = h('p', { class: 'heard', 'aria-live': 'polite' }, 'Clouds, and a gap full of stars.');
    const dial = (name, unit, get, set, min, max, big) => {
      const face = h('div', { class: 'dial' }, h('img', { src: `art/dial_${big ? 'dec' : 'ra'}.webp`, alt: '' }), h('i')), out = h('output', { 'aria-live': 'polite' });
      const upd = () => { out.textContent = unit(get()); face.lastChild.style.transform = `rotate(${big ? (get() - min) / (max - min) * 300 - 150 : get() * 15}deg)`; };
      const go = d => { let v = get() + d; if (big) v = Math.max(min, Math.min(max, v)); else v = (v + 24) % 24; set(v); Sound.sfx('click', .6); upd(); };
      face.addEventListener('wheel', ev => { ev.preventDefault(); go(ev.deltaY < 0 ? 1 : -1); }, { passive: false });
      upd(); return h('div', { class: 'dialbox' }, h('b', {}, name), face, out, h('div', { class: 'row' }, big && h('button', { onclick: () => go(-10), 'aria-label': name + ' down ten' }, '\u221210'), h('button', { onclick: () => go(-1), 'aria-label': name + ' down one' }, '\u22121'), h('button', { onclick: () => go(1), 'aria-label': name + ' up one' }, '+1'), big && h('button', { onclick: () => go(10), 'aria-label': name + ' up ten' }, '+10')));
    };
    function sky(star) {
      const c = view.getContext('2d'); c.fillStyle = '#070b16'; c.fillRect(0, 0, 420, 420); let s = ra * 977 + (dec + 90) * 131 + 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) rnd();
      for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(230,236,255,${.2 + rnd() * .7})`; c.beginPath(); c.arc(rnd() * 420, rnd() * 420, .4 + rnd() ** 4 * 2.2, 0, 7); c.fill(); }
      if (star) { const col = { Betelgeuse: '255,150,90', Arcturus: '255,190,120', Capella: '255,236,190' }[star[0]] || '200,220,255', g = c.createRadialGradient(210, 210, 0, 210, 210, 90); g.addColorStop(0, '#fff'); g.addColorStop(.07, `rgb(${col})`); g.addColorStop(.25, `rgba(${col},.28)`); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, 420, 420); c.strokeStyle = `rgba(${col},.5)`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(110, 210); c.lineTo(310, 210); c.moveTo(210, 110); c.lineTo(210, 310); c.stroke(); }
    }
    function aim() {
      if (busy) return; busy = true; Sound.sfx('stone', .4); view.classList.add('slew'); says.textContent = 'The telescope swings round...';
      setTimeout(() => {
        busy = false; view.classList.remove('slew'); const star = STARS.find(q => q[2] === ra && q[3] === dec); sky(star);
        if (!star) { says.textContent = 'Nothing bright here. Only the dark between stars.'; return; }
        if (star[0] === STAR_ORDER[n]) { n++; Sound.sfx('ding'); says.textContent = `${star[0]}, ${star[1]}. Something clicks inside the pier.`; }
        else { says.textContent = `${star[0]}, ${star[1]}. ${n ? 'The clicks unwind. That was not the next one.' : 'Beautiful, but nothing happens.'}`; n = star[0] === STAR_ORDER[0] ? 1 : 0; }
        [...lamps.children].forEach((l, i) => l.classList.toggle('on', i < n)); if (n === 3) { busy = true; setTimeout(() => { Sound.sfx('stone'); api.done(); }, 1300); }
      }, 1100);
    }
    sky(); const sign = v => (v < 0 ? '\u2212' : '+') + Math.abs(v) + '\u00b0';
    el.append(h('div', { class: 'aim' }, dial('Right ascension', v => v + ' h', () => ra, v => { ra = v; }, 0, 23), dial('Declination', sign, () => dec, v => { dec = v; }, -30, 90, true), h('div', { class: 'eye' }, view, lamps)), says, h('button', { class: 'main', onclick: aim }, 'Swing the telescope'));
  },

  /* ---- 9. the great scale ---- */
  scale(el, api) {
    const W = [2, 3, 5, 7, 11], at = api.state.scale ||= [0, 0, 0, 0, 0], block = 4; let hold = null, over = false;   // 0 floor, -1 left pan, 1 right pan
    const beam = h('div', { class: 'beam' }), pans = [-1, 1].map(s => h('button', { class: 'pan ' + (s < 0 ? 'l' : 'r'), 'aria-label': s < 0 ? 'Left pan' : 'Right pan', onclick: () => drop(s) })), floor = h('button', { class: 'floor', 'aria-label': 'Floor', onclick: () => drop(0) }), sum = h('p', { class: 'found', 'aria-live': 'polite' });
    const chip = i => h('button', { class: 'weight' + (hold === i ? ' on' : ''), 'aria-label': `Weight ${W[i]}`, onclick: ev => { ev.stopPropagation(); hold = hold === i ? null : i; Sound.sfx('coin'); draw(); } }, h('img', { src: `art/pz_w${W[i]}.webp`, alt: '' }), h('b', {}, W[i]));
    const total = s => W.reduce((a, w, i) => a + (at[i] === s ? w : 0), s < 0 ? block : 0);
    function draw() {
      const l = total(-1), r = total(1), tilt = Math.max(-11, Math.min(11, (r - l) * .9)); beam.style.transform = `rotate(${tilt}deg)`; const dy = Math.sin(tilt * Math.PI / 180) * 31;
      pans[0].style.transform = `translateY(${-dy * 1}cqw)`; pans[1].style.transform = `translateY(${dy}cqw)`;
      pans[0].replaceChildren(h('span', { class: 'iron' }, block), ...W.map((_, i) => at[i] === -1 && chip(i)).filter(Boolean)); pans[1].replaceChildren(...W.map((_, i) => at[i] === 1 && chip(i)).filter(Boolean)); floor.replaceChildren(...W.map((_, i) => at[i] === 0 && chip(i)).filter(Boolean));
      sum.textContent = api.easy ? `Left: ${l}. Right: ${r}.${at.includes(0) ? ' There are still weights on the floor.' : ''}` : l === r ? 'The beam is level.' : 'The beam is leaning.';
    }
    function drop(s) { if (over) return; if (hold == null) return api.note('Pick up a weight first.'); at[hold] = s; hold = null; Sound.sfx('gear', .7); draw(); if (!at.includes(0) && total(-1) === total(1)) { over = true; Sound.sfx('stone'); setTimeout(() => api.done(), 1500); } else if (total(-1) === total(1)) api.note('Level, but the chain does not move. The inscription says to leave nothing on the floor.'); }
    draw(); el.append(h('p', { class: 'lead' }, 'Cut into the base: "Leave nothing on the floor. Keep the beam level. The door will know." An iron block is fixed to the left pan.'), h('div', { class: 'balance' }, h('div', { class: 'post' }), beam, ...pans, floor), sum);
  },
};

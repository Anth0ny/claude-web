/* The game: state, rooms, conversations, panels and the render loop. */
{
const $ = id => document.getElementById(id), app = $('app'), view = $('view'), ctx = view.getContext('2d'), KEY = 'candy-drew-1';
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const tallQ = matchMedia('(max-aspect-ratio: 5/4)');
let g = null, mode = 'title', puzzle = null, lastCulprit = null;

/* ---------- saving ---------- */
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { /* private mode: play on without saving */ } } };
const save = () => { if (g) store.set(g); };

/* ---------- stage ---------- */
const st = () => g ? { clockOpen: g.f.clock, time: g.hands, won: g.f.won, sorterDone: g.f.sorter, fountainDone: g.f.fountain, pipesDone: g.f.pipes, glassDone: g.f.glass, vaultOpen: g.f.vault, order: g.order, tread: CAST[g.culprit].tread } : {};
let still = { key: '' }, close = { key: '' };
const layer = fn => { const q = makeCanvas(W, H); fn(q.getContext('2d')); return q; };
function stills(room) {
  const s = st(), key = room + JSON.stringify(s);
  if (still.key !== key) still = { key, back: layer(c => SCENES[room].back(c, s)), front: layer(c => SCENES[room].front(c, s)) };
  return still;
}
/* Conversation close-up: the same room, repainted larger so it stays sharp. */
const CLOSE = 1.36;
const closeSpot = () => [tallQ.matches ? 960 : 640, 420];
const closeCam = ch => { const z = CLOSE / ch.s, [x, y] = closeSpot(), hold = (v, size) => Math.min(0, Math.max(size - size * z, v)); return { z, tx: hold(x - ch.x * z, W), ty: hold(y - ch.y * z, H) }; };
function closeStill(room, ch) {
  const s = st(), cam = closeCam(ch), key = room + tallQ.matches + JSON.stringify(s);
  if (close.key !== key) close = { key, q: layer(c => { c.setTransform(cam.z, 0, 0, cam.z, cam.tx, cam.ty); SCENES[room].back(c, s); }) };
  return close.q;
}
let zoom = 0, speaker = null, talking = false, mood = 'calm', fade = 1, last = 0, clockT = 0, titleStill = null, crowdStill = null, crowdMood = {};
function frame_(now) {
  requestAnimationFrame(frame_);
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clockT += dt; const t = calm.matches ? 2 : clockT;
  if (g && mode !== 'title' && !g.f.won && !document.hidden) g.secs += dt;
  if (puzzle) { drawPuzzle(dt, clockT); return; }
  if (!$('modal').hidden && fade <= 0 && mode !== 'end') return;
  const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0);
  if (mode === 'title') { titleStill = titleStill || layer(titleArt); c.drawImage(titleStill, 0, 0); titleFx(c, t); castNames(c); }
  else if (mode === 'lineup' || mode === 'end') {
    const k = 'crowd' + JSON.stringify(st()); if (!crowdStill || crowdStill.key !== k) crowdStill = { key: k, q: layer(q => { q.setTransform(1.5, 0, 0, 1.5, -480, -90); SCENES.hall.back(q, st()); q.setTransform(1, 0, 0, 1, 0, 0); rect(q, 0, 0, W, H, 'rgba(48,3,28,.42)'); }) };
    c.drawImage(crowdStill.q, 0, 0);
    if (mode === 'end') { goldenGumdrop(c, 960, 118, 74, t); for (let i = 0; i < 46; i++) { const [a, b, q, v, p] = SNOW[i], y = ((b + t * v * 1.6) % 1) * 1240 - 80; candy(c, i % 6, a * W + Math.sin(t + p) * 30, y, 13 + q * 4, t * (i % 2 ? 1 : -1) + p); } }
    IDS_LINE.forEach((id, i) => { shadow(c, CAST_X[i], 1000, 260, 90, .4); drawCast(c, id, CAST_X[i], [500, 500, 470, 470, 456, 470][i], .9, t, { mood: crowdMood[id] || (mode === 'end' ? 'happy' : ['calm', 'worried', 'sly', 'calm', 'worried', 'stern'][i]), lx: CAST_X[i] < 960 ? .4 : -.4 }); });
    rect(c, 0, 700, W, 380, lin(c, 0, 700, 0, 1080, 'rgba(58,6,32,0)', [.7, 'rgba(58,6,32,.9)'], [1, '#3a0620']));
  } else if (g) {
    const S = SCENES[g.room], ch = speaker ? (speaker === (S.char || {}).id ? S.char : { id: speaker, x: 960, y: 450, s: .84 }) : S.char, want = speaker && mode === 'talk' ? 1 : 0;
    zoom = calm.matches ? want : zoom + (want - zoom) * Math.min(1, dt * 9); if (Math.abs(zoom - want) < .004) zoom = want;
    const s = st(), L = stills(g.room);
    if (zoom === 1 && ch) { const cam = closeCam(ch); c.drawImage(closeStill(g.room, ch), 0, 0); c.setTransform(cam.z, 0, 0, cam.z, cam.tx, cam.ty); S.fx(c, t, s); c.setTransform(1, 0, 0, 1, 0, 0); shade(c, 1); drawCast(c, ch.id, ...closeSpot(), CLOSE, t, { mood, talk: talking }); }
    else {
      const cam = ch && zoom > 0 ? closeCam(ch) : { z: 1, tx: 0, ty: 0 }, z = 1 + (cam.z - 1) * zoom, view_ = () => c.setTransform(z, 0, 0, z, cam.tx * zoom, cam.ty * zoom);
      view_(); c.drawImage(L.back, 0, 0); S.fx(c, t, s); c.setTransform(1, 0, 0, 1, 0, 0);
      if (ch && (S.char || zoom > 0)) {
        if (zoom) shade(c, zoom);
        const [sx, sy] = closeSpot(), x = ch.x + (sx - ch.x) * zoom, y = ch.y + (sy - ch.y) * zoom, k = ch.s + (CLOSE - ch.s) * zoom;
        c.save(); if (!zoom && ch.cut) { c.beginPath(); c.rect(0, 0, W, ch.cut); c.clip(); }
        c.translate(x, y); c.scale(k / ch.s, k / ch.s); drawCast(c, ch.id, 0, 0, ch.s, t, { mood: zoom ? mood : idleMood(ch.id), talk: talking && zoom > .5 }); c.restore();
      }
      view_(); c.globalAlpha = 1 - zoom; c.drawImage(L.front, 0, 0); c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  if (fade > 0) { rect(c, 0, 0, W, H, `rgba(42,3,24,${Math.min(1, fade)})`); fade -= dt * 2.6; }
}
const IDS_LINE = ['emily', 'olivia', 'mariah', 'anthony', 'kayla', 'julie'];
const idleMood = id => ({ kayla: 'happy', julie: 'stern', mariah: 'sly' }[id] || 'calm');
const shade = (c, k) => rect(c, 0, 0, W, H, lin(c, 0, 0, W, 0, `rgba(48,3,28,${.34 * k})`, [.42, `rgba(48,3,28,${.22 * k})`], [1, `rgba(48,3,28,${.74 * k})`]));
function castNames(c) { IDS_LINE.forEach((id, i) => { c.save(); c.shadowColor = '#1d0618'; c.shadowBlur = 14; text(c, CAST[id].name, CAST_X[i], 1022, 46, '#ffe08c', DISPLAY, 'center', 400); c.restore(); }); }

/* ---------- modes and layout ---------- */
function setMode(m) { mode = m; app.dataset.mode = m; if (m !== 'talk') { talking = false; } if (m === 'play') { speaker = null; refresh(); } }
function size() { const r = app.getBoundingClientRect(); app.style.setProperty('--fs', Math.max(12.5, r.width / 1920 * 24) + 'px'); if (puzzle) fitPuzzle(); }
const ro = new ResizeObserver(size); ro.observe(document.documentElement);

let toastT; function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2600); }

function refresh() {
  if (!g) return; const S = SCENES[g.room]; app.classList.toggle('junior', g.level === 'junior');
  $('place').textContent = S.name; $('goal').textContent = goalFor(g); $('gather').hidden = !g.f.vault || g.f.won; view.setAttribute('aria-label', S.name);
  $('spots').innerHTML = ''; for (const s of spotsFor(g.room)) { const b = document.createElement('button'), [x, y, w, h] = s.r; b.className = `spot${s.talk ? ' talk' : ''}${fresh(s) ? ' fresh' : ''}${x + w > 1700 ? ' edge' : ''}`; b.id = 'spot-' + s.id; b.setAttribute('aria-label', s.label); b.innerHTML = `<span>${esc(s.label)}</span>`; b.style.cssText = `left:${x / 19.2}%;top:${y / 10.8}%;width:${w / 19.2}%;height:${h / 10.8}%`; b.onclick = () => { Snd.start(); s.go(); }; $('spots').append(b); }
  $('tray').innerHTML = ''; for (const k of [...g.clues, ...g.items]) { const b = document.createElement('button'), q = makeCanvas(150, 150), info = CLUES[k] || ITEMS[k]; b.setAttribute('aria-label', info.title); b.title = info.title; const c = q.getContext('2d'); c.scale(150 / 420, 150 / 420); c.translate(-110, 0); evidenceArt(c, k); b.append(q); b.onclick = () => card(k, false); $('tray').append(b); }
  save();
}
const fresh = s => s.talk ? !g.met[s.talk] || topicsFor(s.talk).some(k => isNew(s.talk, k)) : !!(s.key && s.key());

/* ---------- talking ---------- */
let queue = [], after = null, typed = 0, full = '', typer = null;
const NAME = id => id === 'you' ? 'Candy Drew' : CAST[id].name;
function say(lines, then) { queue = lines.slice(); after = then; $('topics').innerHTML = ''; setMode(lines.some(l => l.who !== 'you') || speaker ? 'talk' : 'line'); advance(true); }
function advance(first) {
  if (!first && typed < full.length) { typed = full.length; $('line').textContent = full; talking = false; clearInterval(typer); return; }
  const l = queue.shift();
  if (!l) { const f = after; after = null; talking = false; if (f) f(); return; }
  if (l.who !== 'you') { if (speaker !== l.who) zoom = Math.min(zoom, .3); speaker = l.who; mood = l.mood || 'calm'; }
  $('who').innerHTML = esc(NAME(l.who)) + (l.who === 'you' ? '' : `<small>${esc(CAST[l.who].role)}</small>`);
  full = l.text; typed = 0; clearInterval(typer); $('next').hidden = false; $('line').textContent = '';
  if (calm.matches) { typed = full.length; $('line').textContent = full; return; }
  talking = l.who !== 'you';
  typer = setInterval(() => { typed = Math.min(full.length, typed + 1); $('line').textContent = full.slice(0, typed); talking = l.who !== 'you' && full[typed - 1] !== '.' && typed < full.length; if (typed >= full.length) { clearInterval(typer); talking = false; } }, 21);
}
$('dlg').onclick = () => { Snd.start(); if (queue.length || after || typed < full.length) advance(); };
$('stage').addEventListener('click', e => { if ((mode === 'talk' || mode === 'line') && !e.target.closest('.spot')) $('dlg').onclick(); });

const note = s => [{ who: 'you', text: s }];
const look = s => say(note(s), () => setMode('play'));

const DONE_KEY = { kitchen: 'sorter', machine: 'pipes', conservatory: 'fountain', studio: 'glass', library: 'cipher', hall: 'piano' };
const ROOM_DONE = {
  julie: ['The tray is running beautifully again. A wrapper, of all things. We don’t unwrap sweets in my kitchen.', 'happy'],
  anthony: ['Listen to that boiler purr! The tape’s all yours. The recorder never lies. It hasn’t got the imagination.', 'happy'],
  olivia: ['Four cups. Honestly. Six winters of staring at it, and all it wanted was four cups.', 'happy'],
  kayla: ['It’s so pretty now it’s whole! I’d forgotten the sweets along the bottom. What do you think the dots are for?', 'happy'],
  emily: ['It must mean the old clock in the Hall. The founder never did anything the simple way.', 'sly'],
  mariah: ['You found the drawer! I’ve sat on this bench for years and never heard it click.', 'shock'],
};
function topicsFor(id) {
  const c = g.clues, t = ['alibi', 'gumdrop', 'theory', 'room'];
  if (c.includes('smudge')) t.push('sign'); if (c.includes('wrapper')) t.push('candy'); if (c.includes('print')) t.push('shoes'); if (c.includes('tape') && g.doors.includes(id)) t.push('door');
  return t;
}
const roomKey = id => g.f[DONE_KEY[CAST[id].room]] ? 'room2' : id === 'emily' && g.items.includes('wheel') ? 'room1' : 'room';
const isNew = (id, k) => !(g.asked[id] || {})[k === 'room' ? roomKey(id) : k];
function reply(id, k) {
  if (k === 'door') return TALK[id][id === g.culprit ? 'guilty' : 'decoy'];
  if (k === 'room') { const r = roomKey(id); return r === 'room2' ? ROOM_DONE[id] : r === 'room1' ? ['Is that the cipher wheel? Six years I’ve looked for that. Well, go on. The green book is right there.', 'shock'] : TALK[id].room; }
  return TALK[id][k];
}
const LEARN = { sign: id => `${CAST[id].name} is ${CAST[id].hand}-handed`, candy: id => `${CAST[id].name} likes ${SWEET[CAST[id].candy]}`, shoes: id => `${CAST[id].name}’s soles have ${TREAD[CAST[id].tread]}`, door: id => `${CAST[id].name} left during the blackout` };
function talk(id) {
  speaker = id; const [text_, m] = TALK[id][g.met[id] ? 'again' : 'greet']; g.met[id] = 1; Snd.play('page');
  say([{ who: id, text: text_, mood: m }], () => menu(id));
}
function menu(id) {
  setMode('talk'); $('next').hidden = true; const box = $('topics'); box.innerHTML = '';
  for (const k of topicsFor(id)) { const b = document.createElement('button'); b.id = 'ask-' + k; b.textContent = TOPICS[k]; b.className = isNew(id, k) ? (['sign', 'candy', 'shoes', 'door'].includes(k) ? 'new' : '') : 'asked'; b.onclick = () => ask(id, k); box.append(b); }
  const bye = document.createElement('button'); bye.className = 'bye'; bye.id = 'bye'; bye.textContent = 'That’s all for now'; bye.onclick = () => { Snd.play('tap'); setMode('play'); }; box.append(bye);
}
function ask(id, k) {
  Snd.play('tap'); const [text_, m] = reply(id, k), was = isNew(id, k); (g.asked[id] = g.asked[id] || {})[k === 'room' ? roomKey(id) : k] = 1; save();
  say([{ who: id, text: text_, mood: m }], () => menu(id));
  if (LEARN[k] && was) { Snd.play('clue'); toast(`Noted: ${LEARN[k](id)}`); }
}

/* ---------- rooms ---------- */
function goTo(room) { if (g.room !== room) { g.room = room; Snd.play('page'); fade = 1; } zoom = 0; speaker = null; hideModal(); setMode('play'); }
const addClue = k => { if (!g.clues.includes(k)) { g.clues.push(k); card(k, true); } else card(k, false); };
const addItem = k => { if (!g.items.includes(k)) g.items.push(k); card(k, true); };
function spotsFor(room) {
  const f = g.f, S = SCENES[room], L = [];
  if (S.char) { const c = S.char; L.push({ id: c.id, talk: c.id, label: `Talk to ${CAST[c.id].name}`, r: [c.x - 130, c.y - 135, 260, Math.min(330, c.cut - c.y + 100)], go: () => talk(c.id) }); }
  const add = (id, label, r, go, key) => L.push({ id, label, r, go, key }), t = (id, label, r, s) => add(id, label, r, () => look(s));
  if (room === 'hall') {
    add('dome', 'The glass dome', [850, 440, 220, 300], () => addClue('smudge'), () => !g.clues.includes('smudge'));
    add('piano', 'The piano', [1195, 690, 700, 150], () => f.piano ? look('The hidden drawer is still open. Nothing else inside but dust and one very old toffee.') : openPuzzle('piano'), () => !f.piano);
    add('sheet', 'Sheet music', [1240, 535, 175, 130], () => f.piano ? look('The founder’s tune. You can hum it by heart now.') : openPuzzle('piano'));
    add('clock', 'The grandfather clock', f.clock ? [400, 130, 240, 750] : [150, 130, 240, 750], () => f.clock ? look('The clock slid aside on hidden rails. A hundred years old, and it didn’t even squeak.') : openPuzzle('clock'), () => !f.clock && f.cipher && f.fountain);
    if (f.clock) add('passage', 'The secret passage', [143, 240, 250, 610], () => goTo('vault'), () => !f.vault); else t('portrait', 'The founder’s portrait', [440, 188, 194, 280], 'The founder of Peppermint Manor, wearing the Gumdrop like a brooch. The eyes look straight at the grandfather clock.');
    t('window', 'The window', [800, 130, 320, 300], 'Fresh snow, and not one footprint in it. Whoever took the Gumdrop is still in this house.');
  } else if (room === 'kitchen') {
    add('sorter', 'The sorting machine', [1450, 280, 400, 600], () => f.sorter ? look('The sorter hums along happily. Six neat trays, no wrappers.') : openPuzzle('sorter'), () => !f.sorter);
    t('oven', 'The brick oven', [40, 360, 320, 350], 'Hot, bright and smelling of caramel. Nobody hid a gumdrop in here, not in one piece.');
    t('pots', 'Copper pots', [480, 160, 260, 200], 'Polished so well you can see your own face. You look like someone with a hunch.');
    t('jars', 'Sweet jars', [465, 450, 260, 130], 'Peppermints, gumdrops and sugar stars. All ordinary. You check twice.');
    t('truffles', 'Truffles', [1035, 670, 210, 60], 'A tray for the fair. One is missing. That’s a different case.');
  } else if (room === 'library') {
    add('book', 'The green book', [1055, 535, 145, 165], () => f.cipher ? card('time', false) : g.items.includes('wheel') ? openPuzzle('cipher') : look('Pages of letters that spell nothing at all. There’s a round hollow in the cover, as if a wheel belongs there.'), () => !f.cipher && g.items.includes('wheel'));
    t('globe', 'The candy globe', [50, 580, 220, 350], 'A globe of the sweet-making world. Somebody has circled Peppermint Manor in red ink.');
    t('map', 'The founder’s map', [640, 75, 360, 230], 'An old map of the grounds. The red line starts at the Hall and stops somewhere underneath it.');
    t('chair', 'The reading chair', [1510, 560, 380, 340], 'Still warm. There are three butterscotch wrappers folded into tiny boats.');
    t('shelves', 'Bookshelves', [1110, 90, 380, 420], '“Boiled Sugar and Its Moods”, volumes one to forty. The last one is overdue.');
  } else if (room === 'conservatory') {
    add('fountain', 'The fountain', [1180, 420, 540, 540], () => f.fountain ? look('The basin has drained away and the little hatch stands open. Empty now.') : openPuzzle('fountain'), () => !f.fountain);
    t('tree', 'The sugarplum tree', [20, 150, 400, 540], 'The last sugarplum tree. It’s heavy with fruit, but the lower leaves are curling at the edges.');
    t('lollies', 'Lollipop flowers', [960, 510, 190, 330], 'They turn to follow the moon. You try not to find that unsettling.');
    t('moon', 'The night sky', [1230, 90, 220, 170], 'The storm is thinning out. Dawn isn’t far off.');
  } else if (room === 'machine') {
    add('panel', 'The syrup pipes', [1460, 300, 420, 440], () => f.pipes ? look('Syrup glows through every pipe on the panel. Very satisfying.') : openPuzzle('pipes'), () => !f.pipes);
    add('recorder', 'The door recorder', [500, 370, 180, 300], () => f.pipes ? card('tape', false) : look('It logs every private door in the manor. The lamps are dark and the paper slot is empty. No steam, no printout.'));
    t('boiler', 'The boiler', [30, 250, 370, 600], f.pipes ? 'Roaring away. The needle is nearly in the red, which Anthony says is “the fun part”.' : 'Stone cold. The needle hasn’t moved since the lights went out.');
    t('gears', 'The gears', [1090, 270, 190, 310], 'They mesh perfectly. Someone cares about this machine a great deal.');
  } else if (room === 'studio') {
    add('window', 'The stained glass', [1385, 220, 410, 510], () => f.glass ? card('glass', false) : openPuzzle('glass'), () => !f.glass);
    t('swan', 'The sugar swan', [350, 460, 260, 250], 'Every feather is pulled sugar. One is missing, and the swan looks as if it knows.');
    t('castle', 'The sugar castle', [225, 140, 220, 200], 'A tiny drawbridge, tiny flags, and a tiny sign that says “Please don’t eat”.');
    t('pot', 'Melted sugar', [925, 570, 210, 140], 'Bright red syrup at a slow bubble. It would set hard in under a minute.');
    t('sky', 'The skylight', [470, 0, 720, 140], 'Snow is piling up on the glass. Nobody came in this way.');
  } else {
    add('door', f.vault ? 'The open vault' : 'The vault door', [650, 210, 620, 620], () => f.vault ? look('The Golden Gumdrop, safe on its cushion. It can stay right here until you know who hid it.') : openPuzzle('vault'), () => !f.vault);
    add('print', 'Spilled sugar', [430, 912, 355, 122], () => addClue('print'), () => !g.clues.includes('print'));
    t('crystals', 'Rock candy', [1570, 570, 340, 340], 'Rock candy, grown down here in the dark for a century. It rings when you tap it.');
    t('lantern', 'A lantern', [f.vault ? 1470 : 1280, 780, 110, 190], 'Lit tonight. The oil is barely touched, so whoever left it wasn’t here for long.');
    add('back', 'Back to the Hall', [20, 560, 330, 340], () => goTo('hall'));
  }
  return L;
}

/* ---------- panels ---------- */
let onClose = null, opener = null;
function modal(cls, html, close_ = true, back = null) {
  $('sheet').className = cls; $('sheet').innerHTML = (close_ ? '<button class="x" id="x" aria-label="Close">×</button>' : '') + html; if ($('modal').hidden) opener = document.activeElement;
  $('modal').hidden = false; onClose = back; if (close_) $('x').onclick = hideModal; $('sheet').scrollTop = 0; $('sheet').focus({ preventScroll: true });
}
function hideModal() { if ($('modal').hidden) return; const f = onClose; onClose = null; puzzle = null; $('modal').hidden = true; $('sheet').innerHTML = ''; if (opener && opener.isConnected) opener.focus({ preventScroll: true }); if (f) f(); }

function card(k, isFresh) {
  const info = CLUES[k] || ITEMS[k], a = info.ask, more = CLUES[k] && g.level === 'junior' ? `<p><b>${esc(typeof a === 'function' ? a(g) : a)}</b></p>` : '';
  modal('card', `<h2>${esc(info.title)}</h2><canvas id="ev" width="1280" height="840"></canvas><p>${esc(info.body(g))}</p>${more}<div class="row"><button class="btn main" id="ok">${isFresh ? 'Into the notebook' : 'Put it away'}</button></div>`, false, () => setMode('play'));
  const c = $('ev').getContext('2d'); c.scale(2, 2); evidenceArt(c, k); $('ok').onclick = hideModal; if (isFresh) Snd.play('clue');
}
/* 640 x 420 picture for every clue and item */
function evidenceArt(c, k) {
  const T = CAST[g.culprit], bg = (a, b) => rect(c, 0, 0, 640, 420, lin(c, 0, 0, 640, 420, a, b));
  if (k === 'smudge') {
    bg('#2a7a80', '#123f52'); fillP(c, 'M0,420C60,120 240,20 420,0L640,0L640,420Z', 'rgba(200,240,245,.2)'); strokeP(c, 'M0,420C60,120 240,20 420,0', 'rgba(255,255,255,.7)', 6);
    const s = T.hand === 'left' ? -1 : 1; rr(c, 280, 90, 80, 240, 14, brass(c, 280, 360), '#5a2c0a', 4); ell(c, 320, 150, 15, 15, '#5a2c0a'); rr(c, 296, 220, 48, 70, 10, '#8a5313');
    at(c, 320 + s * 78, 226, () => { ell(c, 0, 0, 62, 84, 'rgba(255,224,200,.6)'); for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(0, 10, 6 + i * 7.4, 9 + i * 9.6, 0, .5 + (i % 3) * .3, 6 - (i % 2) * .4); c.strokeStyle = 'rgba(110,40,60,.75)'; c.lineWidth = 3.4; c.stroke(); } }, 1, s * .35);
    strokeP(c, `M${320 + s * 250},226L${320 + s * 170},226M${320 + s * 196},204L${320 + s * 170},226L${320 + s * 196},248`, '#ffe08c', 9);
  } else if (k === 'wrapper') {
    bg('#5a1230', '#2a0a18'); at(c, 320, 210, () => { const d = 'M-210,-96L-160,-124L-90,-102L-20,-130L70,-106L150,-126L214,-88L198,-20L216,60L176,118L96,102L20,126L-70,104L-150,122L-212,84L-196,10Z'; at(c, 10, 16, () => fillP(c, d, 'rgba(10,0,10,.5)')); fillP(c, d, lin(c, -200, -120, 200, 120, '#fffaf0', '#f0dcc8')); const col = CANDY_COL[T.candy]; clipP(c, d, () => { for (let i = -6; i < 9; i++) poly(c, [[i * 62, -140], [i * 62 + 26, -140], [i * 62 - 34, 140], [i * 62 - 60, 140]], alpha(col, .3)); }); strokeP(c, 'M-90,-102L-60,0L-70,104M70,-106L40,10L96,102M-196,10L198,-20', 'rgba(120,70,70,.35)', 4); ell(c, 0, 0, 84, 84, '#fffaf0', col, 7); candy(c, T.candy, 0, 0, 54); }, 1, -.08);
  } else if (k === 'print') {
    bg('#5a4054', '#33202f'); fillP(c, 'M50,220C30,90 210,30 330,44C470,30 610,110 594,230C590,340 460,398 320,384C180,398 60,340 50,220Z', '#fffaf4'); fillP(c, 'M80,222C70,110 220,58 330,70C450,58 572,124 562,230C556,322 440,366 320,356C190,366 86,320 80,222Z', '#f3dfe4'); at(c, 320, 212, () => printArt(c, T.tread, 1), .92, 1.35);
  } else if (k === 'tape') {
    bg('#1f6d6b', '#0c3438'); fillP(c, 'M120,-10L520,-10L520,360C480,384 450,344 410,372C370,396 330,350 280,376C230,398 170,354 120,380Z', '#fffaf0'); for (let i = 0; i < 9; i++) { ell(c, 142, 24 + i * 40, 7, 7, '#0c3438'); ell(c, 498, 24 + i * 40, 7, 7, '#0c3438'); }
    text(c, 'Doors opened', 320, 56, 36, '#8a1a38', DISPLAY, 'center', 400); line(c, 180, 88, 460, 88, '#d8b48f', 3); g.doors.forEach((d, i) => { text(c, ['9:02', '9:04'][i], 226, 146 + i * 84, 38, '#3a0c20'); text(c, CAST[d].door, 372, 146 + i * 84, 38, '#3a0c20'); }); text(c, 'Lights back 9:10', 320, 300, 28, '#7d5f66');
  } else if (k === 'wheel') {
    bg('#5a1230', '#2a0a18'); at(c, 320, 210, () => { ell(c, 0, 0, 180, 180, brass(c, -180, 180), '#4a2408', 5); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; at(c, Math.sin(a) * 157, -Math.cos(a) * 157, () => text(c, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i], 0, 0, 24, '#3a1408'), 1, a); } ell(c, 0, 0, 132, 132, lin(c, -130, -130, 130, 130, '#c23a60', '#5a1230'), '#f2d28a', 5); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + .5; at(c, Math.sin(a) * 110, -Math.cos(a) * 110, () => text(c, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i], 0, 0, 21, '#fff3e6'), 1, a); } for (let i = 0; i < 6; i++) candy(c, i, Math.sin(i * 1.047) * 62, -Math.cos(i * 1.047) * 62, 18); ell(c, 0, 0, 24, 24, brass(c, -24, 24), '#4a2408', 3); });
  } else if (k === 'key') {
    bg('#c2487a', '#6b1232'); at(c, 320, 210, () => { at(c, 8, 14, () => { rr(c, -10, -20, 20, 190, 6, 'rgba(30,0,20,.4)'); }); const b = brass(c, -90, 90); rr(c, -11, -20, 22, 190, 6, b, '#5a2c0a', 3); rr(c, 8, 112, 46, 20, 4, b, '#5a2c0a', 3); rr(c, 8, 146, 34, 20, 4, b, '#5a2c0a', 3); ell(c, 0, -80, 84, 84, b, '#5a2c0a', 4); ell(c, 0, -80, 62, 62, '#fffaf0', '#5a2c0a', 3); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, Math.sin(a) * 50, -80 - Math.cos(a) * 50, Math.sin(a) * 57, -80 - Math.cos(a) * 57, '#5a1230', 4); } line(c, 0, -80, 0, -118, '#3a0c20', 6); line(c, 0, -80, 26, -66, '#3a0c20', 6); ell(c, 0, -80, 6, 6, '#c22a48'); }, 1.05, .5);
  } else if (k === 'time') {
    bg('#2f9a66', '#0f3f30'); rr(c, 60, 50, 520, 320, 10, lin(c, 60, 50, 580, 370, '#fffaf0', '#f0dcb8')); const w = cipherText(g).split(' '); text(c, w.slice(0, 4).join(' '), 320, 160, 50, '#3a0c20', DISPLAY, 'center', 400); text(c, w.slice(4).join(' '), 320, 236, 50, '#8a1a38', DISPLAY, 'center', 400); candy(c, 4, 320, 312, 24);
  } else if (k === 'glass') {
    bg('#a35a6a', '#5a1230'); rr(c, 36, 90, 568, 240, 14, '#1e1020', '#e9b654', 7); g.order.forEach((q, i) => { const x = 110 + i * 140; rr(c, x - 62, 104, 124, 212, 6, lin(c, 0, 104, 0, 316, '#fffaf0', ['#bfe8ff', '#ffd9e4', '#d8f5d0', '#ffe9b8'][i])); candy(c, q, x, 194, 46); for (let d = 0; d <= i; d++) ell(c, x - i * 11 + d * 22, 284, 8, 8, '#1e1020'); });
  } else { bg('#7d1a40', '#2a0a18'); goldenGumdrop(c, 320, 220, 104, 1.2); }
}

function showMap() {
  const rooms = ['hall', 'kitchen', 'library', 'machine', 'conservatory', 'studio', ...(g.f.clock ? ['vault'] : [])];
  modal(rooms.length > 6 ? 'map wide' : 'map', `<h2>Peppermint Manor</h2><div class="rooms">${rooms.map(r => { const c = SCENES[r].char; return `<button id="go-${r}" class="${r === g.room ? 'here' : ''}"><canvas id="th-${r}" width="640" height="360"></canvas><b>${SCENES[r].name}</b><i>${r === g.room ? 'You are here' : c ? CAST[c.id].name : 'Behind the clock'}</i></button>`; }).join('')}</div>`);
  const s = st(); for (const r of rooms) { const S = SCENES[r], c = $('th-' + r).getContext('2d'); c.scale(1 / 3, 1 / 3); S.back(c, s); S.fx(c, 2, s); if (S.char) { c.save(); c.beginPath(); c.rect(0, 0, W, S.char.cut); c.clip(); const q = makeCanvas(620, 700), k = q.getContext('2d'); drawCast(k, S.char.id, 310, 300, S.char.s, 1, { blink: false }); c.drawImage(q, S.char.x - 310, S.char.y - 300); c.restore(); } S.front(c, s); $('go-' + r).onclick = () => goTo(r); }
  Snd.play('page');
}

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg>', CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
function factLine(id, clue) {
  const C = CAST[id], known = knows(g, id, clue), label = { smudge: `${C.hand === 'left' ? 'Left' : 'Right'}-handed`, wrapper: `Likes ${SWEET[C.candy]}`, print: `Soles have ${TREAD[C.tread]}`, tape: g.doors.includes(id) ? 'Left during the blackout' : 'Door stayed shut' }[clue];
  if (!known) return `<li class="none">${{ smudge: 'Which hand?', wrapper: 'Favourite sweet?', print: 'What shoes?', tape: 'Door log?' }[clue]}</li>`;
  if (g.level !== 'junior' || !g.clues.includes(clue)) return `<li>${label}</li>`;
  return fits(g, id, clue) ? `<li class="yes">${TICK}${label}</li>` : `<li class="no">${CROSS}${label}</li>`;
}
let tab = 'people';
function showBook() {
  const tabs = [['people', 'Suspects'], ['clues', 'Clues'], ['letter', 'The letter']];
  const body = tab === 'people'
    ? `<div class="known">${g.clues.length ? g.clues.map(k => `<span>${esc(CLUES[k].short(g))}</span>`).join('') : '<span>No clues yet. Start with the glass dome in the Hall.</span>'}</div><div class="people">${IDS.map(id => `<article class="person ${{ x: 'out', '!': 'hot' }[g.marks[id]] || ''}" id="p-${id}"><canvas id="pic-${id}" width="260" height="390"></canvas><div><h3>${CAST[id].name}<small>${CAST[id].role}</small></h3><ul>${['smudge', 'wrapper', 'print', 'tape'].map(k => factLine(id, k)).join('')}</ul></div><div class="marks"><button id="hot-${id}" aria-pressed="${g.marks[id] === '!'}">Suspicious</button><button id="out-${id}" aria-pressed="${g.marks[id] === 'x'}">Cleared</button></div></article>`).join('')}</div>`
    : tab === 'clues'
      ? (g.clues.length + g.items.length ? `<div class="clues">${[...g.clues, ...g.items].map(k => { const i = CLUES[k] || ITEMS[k]; return `<article class="clue"><canvas id="cl-${k}" width="420" height="420"></canvas><div><h3>${esc(i.title)}</h3><p>${esc(i.body(g))}</p>${i.ask ? `<em>${esc(typeof i.ask === 'function' ? i.ask(g) : i.ask)}</em>` : ''}</div></article>`; }).join('')}</div>` : '<p class="empty">Nothing here yet. Look around the Grand Hall.</p>')
      : `<div class="empty">${LETTER.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
  const y = $('sheet').querySelector('.pagein')?.scrollTop || 0;
  modal('book', `<h2>Case notebook</h2><div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" id="tab-${k}" aria-selected="${tab === k}">${n}</button>`).join('')}</div><div class="pagein">${body}</div>`);
  $('sheet').querySelector('.pagein').scrollTop = y;
  tabs.forEach(([k]) => $('tab-' + k).onclick = () => { tab = k; Snd.play('page'); showBook(); });
  if (tab === 'people') IDS.forEach(id => { const c = $('pic-' + id).getContext('2d'); drawCast(c, id, 130, 205, .86, 1, { blink: false, mood: idleMood(id) }); for (const [b, m] of [['hot-', '!'], ['out-', 'x']]) $(b + id).onclick = () => { g.marks[id] = g.marks[id] === m ? '' : m; save(); Snd.play('tap'); showBook(); $(b + id).focus({ preventScroll: true }); }; });
  if (tab === 'clues') [...g.clues, ...g.items].forEach(k => { const c = $('cl-' + k).getContext('2d'); c.translate(-110, 0); evidenceArt(c, k); });
}

function showHint(deep = false) {
  const [a, b] = hintFor(g); if (deep) g.hints++;
  modal('hint', `<h2>The hint line</h2><p>${esc(a)}</p>${deep ? `<p><b>${esc(b)}</b></p>` : ''}<div class="row">${deep ? '' : '<button class="btn main" id="more">Tell me exactly</button>'}<button class="btn quiet" id="ok">Thanks</button></div>`);
  $('ok').onclick = hideModal; if (!deep) $('more').onclick = () => showHint(true); Snd.play('page'); save();
}

/* ---------- puzzles ---------- */
const PRIZE = { sorter: () => { g.f.sorter = 1; addClue('wrapper'); }, pipes: () => { g.f.pipes = 1; addClue('tape'); }, piano: () => { g.f.piano = 1; addItem('wheel'); }, cipher: () => { g.f.cipher = 1; addItem('time'); }, fountain: () => { g.f.fountain = 1; addItem('key'); }, glass: () => { g.f.glass = 1; addItem('glass'); }, clock: () => { g.f.clock = 1; hideModal(); fade = .8; setMode('play'); look('The clock slides aside. Behind it, a stone stair goes down into the dark.'); }, vault: () => { g.f.vault = 1; fade = .6; addItem('gumdrop'); } };
function openPuzzle(kind) {
  let finished = false; const finish = () => { if (finished) return; finished = true; if (puzzle && puzzle.kind === kind) { onClose = null; puzzle = null; PRIZE[kind](); save(); } };
  const P = PZ[kind](g, finish); P.kind = kind; P.say = s => { const m = $('pmsg'); if (m) m.textContent = s; };
  modal('puzzle', `<canvas id="pz" aria-label="${esc(P.title)}"></canvas><h2>${esc(P.title)}</h2><p>${esc(P.help)}</p><p class="msg" id="pmsg" role="status"></p><div class="row" id="pbtn"></div>`, true, () => { save(); setMode('play'); });
  P.buttons.forEach((b, i) => { const e = document.createElement('button'); e.className = 'btn' + (b.main ? ' main' : ''); e.id = 'pb-' + i; e.textContent = b.label; e.onclick = () => { Snd.start(); b.fn(); }; $('pbtn').append(e); });
  const skip = document.createElement('button'); skip.className = 'btn quiet'; skip.id = 'skip'; skip.textContent = 'Solve it for me'; skip.onclick = () => { if (P.solve && P.solve() === false) { P.say('You need the winding key first. Try the fountain in the Conservatory.'); return; } g.hints += 2; Snd.play('solve'); skip.disabled = true; setTimeout(finish, 900); }; $('pbtn').append(skip);
  P.cv = $('pz'); P.cx = P.cv.getContext('2d'); puzzle = P; window.__puzzle = P; fitPuzzle(); Snd.play('page');
  const pos = e => { const r = P.cv.getBoundingClientRect(); return [(e.clientX - r.left) * P.w / r.width, (e.clientY - r.top) * P.h / r.height]; };
  P.cv.onpointerdown = e => { Snd.start(); try { P.cv.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ } P.down && P.down(...pos(e)); };
  P.cv.onpointermove = e => { P.move && P.move(...pos(e)); }; P.cv.onpointerup = P.cv.onpointercancel = () => { P.up && P.up(); };
}
function fitPuzzle() {
  const P = puzzle; if (!P || !P.cv) return; const r = $('modal').getBoundingClientRect(), fs = parseFloat(getComputedStyle(app).fontSize), tall = tallQ.matches;
  const aw = tall ? r.width - 56 : r.width - fs * 25, ah = tall ? r.height * .68 : r.height - fs * 4.4, k = Math.min(aw / P.w, ah / P.h), d = Math.min(3, devicePixelRatio || 1);
  P.cv.style.width = P.w * k + 'px'; P.cv.style.height = P.h * k + 'px'; P.cv.width = Math.round(P.w * k * d); P.cv.height = Math.round(P.h * k * d); P.k = k * d;
}
function drawPuzzle(dt, t) { const P = puzzle; if (P.step) P.step(dt); if (puzzle !== P) return; P.cx.setTransform(P.k, 0, 0, P.k, 0, 0); P.cx.clearRect(0, 0, P.w, P.h); P.draw(P.cx, t); }

/* ---------- the accusation ---------- */
function gather() {
  Snd.play('door'); g.room = 'hall'; fade = 1; setMode('lineup'); crowdMood = {};
  $('lineup').innerHTML = `<p class="ask">Who took the Golden Gumdrop?</p><div class="names">${IDS_LINE.map((id, i) => `<button class="btn" id="acc-${id}" style="left:${CAST_X[i] / 19.2}%">${CAST[id].name}<small>${g.marks[id] === 'x' ? 'Cleared' : g.marks[id] === '!' ? 'Suspicious' : CAST[id].role}</small></button>`).join('')}</div><button class="btn quiet" id="notyet">Not yet</button>`;
  IDS_LINE.forEach(id => $('acc-' + id).onclick = () => confirmAcc(id)); $('notyet').onclick = () => { fade = .6; setMode('play'); };
}
function confirmAcc(id) {
  Snd.play('tap'); crowdMood = { [id]: 'shock' }; const n = g.clues.length;
  modal('hint', `<h2>Accuse ${CAST[id].name}?</h2><p>${n < 4 ? `You’ve found ${n} of 4 clues. You can still go back and look for more.` : 'You’ve found every clue. This is the moment.'}</p><div class="row"><button class="btn main" id="yes">Yes, it was ${CAST[id].name}</button><button class="btn quiet" id="ok">Let me think</button></div>`, false);
  $('ok').onclick = () => { crowdMood = {}; hideModal(); }; $('yes').onclick = () => { hideModal(); verdict(id); };
}
function verdict(id) {
  zoom = 0; speaker = id; mood = 'shock'; fade = .7;
  if (id !== g.culprit) {
    g.wrong.push(id); g.marks[id] = 'x'; Snd.play('wrong'); const [a, m] = TALK[id].wrong;
    say([{ who: id, text: a, mood: m }, { who: 'you', text: `It wasn’t ${CAST[id].name}. The lights flicker, and everyone slips back to their rooms. The fair hasn’t opened yet, so there’s time for a second chance.` }], () => setMode('play')); save(); return;
  }
  Snd.play('door'); say(TALK[id].confess.map(([a, m]) => ({ who: id, text: a, mood: m })), finale);
}
function finale() {
  g.f.won = 1; lastCulprit = g.culprit; Snd.play('win'); fade = 1; speaker = null; setMode('end'); crowdMood = {}; save();
  const m = Math.max(1, Math.round(g.secs / 60)), bad = g.hints + g.wrong.length * 2, rank = bad === 0 ? 'Master sleuth' : bad <= 3 ? 'Sharp detective' : 'Rising detective';
  modal('end', `<h2>Case closed</h2><p>${esc(TALK[g.culprit].ending)}</p><dl><div><dd>${rank}</dd><dt>${g.level === 'junior' ? 'Junior' : 'Senior'} rank</dt></div><div><dd>${m} min</dd><dt>Time</dt></div><div><dd>${g.wrong.length}</dd><dt>Wrong guesses</dt></div></dl><p>Next time, someone else will have a secret.</p><div class="row"><button class="btn main" id="again">New case</button><button class="btn quiet" id="home">Title screen</button></div>`, false);
  $('again').onclick = () => { onClose = null; hideModal(); begin(g.level); }; $('home').onclick = () => { onClose = null; hideModal(); toTitle(); };
}

/* ---------- start ---------- */
function begin(level) {
  Snd.start(); g = newCase(level, lastCulprit); tab = 'people'; zoom = 0; fade = 1; still = { key: '' }; close = { key: '' }; setMode('play');
  modal('letter', LETTER.map((p, i) => `<p class="${i === 4 ? 'sign' : ''}">${esc(p)}</p>`).join('') + '<button class="btn main" id="ok">Take the case</button>', false, () => look('The Grand Hall. The dome is empty, the clock is ticking, and somebody at that piano is pretending not to watch me.'));
  $('ok').onclick = hideModal; Snd.play('page'); 
}
function resume(s) { g = s; zoom = 0; fade = 1; setMode('play'); }
function toTitle() { g = null; const s = store.get(), ok = s && s.v === 1 && !s.f.won; $('resume').hidden = !ok; $('junior').classList.toggle('main', !ok); if (s && s.f && s.f.won) lastCulprit = s.culprit; view.setAttribute('aria-label', 'Peppermint Manor on a snowy night, with the six suspects in front'); $('spots').innerHTML = ''; app.classList.remove('junior'); fade = .6; setMode('title'); }
$('junior').onclick = () => begin('junior'); $('senior').onclick = () => begin('senior'); $('resume').onclick = () => { Snd.start(); const s = store.get(); if (s) resume(s); };
$('b-map').onclick = showMap; $('b-book').onclick = () => { Snd.play('page'); showBook(); }; $('b-hint').onclick = () => showHint(); $('gather').onclick = gather;
$('b-sound').onclick = () => { Snd.start(); app.classList.toggle('muted', !Snd.toggle()); };
$('b-full').onclick = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : (d.documentElement.requestFullscreen || (() => Promise.reject())).call(d.documentElement))?.catch?.(() => toast('Full screen isn’t available here')); };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('modal').hidden && $('x')) hideModal(); else if (mode === 'talk' && $('bye')) $('bye').click(); return; }
  if (puzzle) { if (puzzle.key) puzzle.key(e); return; }
  if (!$('modal').hidden) return;
  if ((mode === 'talk' || mode === 'line') && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('#topics')) { e.preventDefault(); $('dlg').onclick(); return; }
  if (mode === 'play') { const k = e.key.toLowerCase(); if (k === 'm') showMap(); if (k === 'n') showBook(); if (k === 'h') showHint(); }
});
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
setInterval(save, 15000);

/* test hooks */
window.__game = { get g() { return g; }, set(v) { g = v; still = { key: '' }; }, setMode, refresh, spotsFor, openPuzzle, goTo, gather, verdict, talk, card, get mode() { return mode; } };

function boot(data) {
  size(); toTitle(); if (data && data.g && data.g.v === 1 && !data.g.f.won) resume(data.g);
  Promise.all(['400 40px Limelight', '700 30px "Alegreya Sans"'].map(f => document.fonts.load(f))).catch(() => {}).finally(() => size());
  requestAnimationFrame(frame_);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ g })); hot?.ready ? hot.ready(boot) : boot(hot?.data);
}

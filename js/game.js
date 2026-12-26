/* The game: moving around, talking, the journal, the phone, saving and the finale. */
'use strict';
(() => {
const $ = id => document.getElementById(id), KEY = 'vesper-observatory-1', wait = ms => new Promise(r => setTimeout(r, ms));
const fresh = () => ({ name: 'Riley Quill', easy: true, view: 'exterior', flags: {}, items: [], asked: {}, puzzles: {}, hints: 0, misses: 0, secs: 0 });
let S = fresh(), busy = false, talkTo = null, cleanup = null, panelBack = null, thief = null, timer = null, playing = false;
const s = { has: f => !!S.flags[f] };
VOICE.id = (who, text) => { const v = VOICE[who + '|' + text]; return v ? [v[0], v[1].length * .08 + .1] : [null, Math.max(1.6, text.length * .062)]; };
const lipsOf = (who, text) => VOICE[who + '|' + text]?.[1] || text.replace(/[^a-z ]/gi, '').split('').map(c => c === ' ' ? '0' : 'aeiou'.includes(c) ? '2' : '1').join('');

/* ---------- saving ---------- */
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window: play on without saves */ } }, opts(v) { try { if (v) localStorage.setItem(KEY + '-opts', JSON.stringify(v)); return JSON.parse(localStorage.getItem(KEY + '-opts')) || {}; } catch { return {}; } } };
const save = () => { if (playing) store.set(S); };
setInterval(() => { if (playing && !document.hidden) { S.secs++; if (S.secs % 20 === 0) save(); } }, 1000);

/* ---------- notices ---------- */
let toastT = 0;
function toast(text, icon) { const t = $('toast'); t.replaceChildren(icon ? h('img', { src: `art/ic_${icon}.webp`, alt: '' }) : '', h('span', {}, text)); t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, 3600); }
function set(flags) {
  for (const f of flags.trim().split(/\s+/)) {
    if (!f) continue;
    if (f[0] === '+') { const k = f.slice(1); if (!S.items.includes(k)) { S.items.push(k); toast(ITEMS[k].name, ITEMS[k].icon); Sound.sfx('coin', .7); } S.flags[k] = 1; }
    else if (f[0] === '-') S.items = S.items.filter(i => i !== f.slice(1));
    else if (!S.flags[f]) { S.flags[f] = 1; if (CLUES[f]) { setTimeout(() => toast('New clue in the journal: ' + CLUES[f].t, 'journal'), S.items.includes(f) ? 1900 : 300); $('bJournal').classList.add('new'); } }
  }
  save();
}

/* ---------- views ---------- */
const src = v => `art/${v}.webp`, loaded = {};
const preload = v => loaded[v] ||= new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = src(v); });
let front = 'viewA';
async function show(view, how = 'fade') {
  const V = VIEWS[view]; busy = true; hover(); $('spots').replaceChildren(); ['turnL', 'turnR', 'turnB'].forEach(i => { $(i).hidden = true; });
  await Promise.race([preload(view), wait(8000)]);
  const a = $(front), b = $(front === 'viewA' ? 'viewB' : 'viewA'); front = b.id; b.src = src(view); try { await b.decode(); } catch { /* shown when ready */ }
  a.className = 'view out ' + how; b.className = 'view in ' + how; S.view = view;
  Sound.music(V.music || VIEWS[V.close]?.music); Sound.amb(V.amb || VIEWS[V.close]?.amb || null); Fx.set(V.fx); $('place').textContent = V.place;
  await wait(how === 'cut' ? 60 : 520); busy = false; place(); if (V.enter && !s.has(V.enter)) { set(V.enter); }
  save(); for (const t of near(V)) preload(t);
}
const near = V => [V.left, V.right, V.back, V.close, ...V.spots.map(q => q[3]).filter(q => q.startsWith('go:')).map(q => q.slice(3))].filter(Boolean);
function place() {
  const V = VIEWS[S.view], B = BOXES[S.view] || {}, box = $('spots');
  box.replaceChildren(...V.spots.map(([b, label, cur, act]) => {
    let r = Array.isArray(b) ? b : B[b]; if (!r) return null;
    let [x, y, w, hh] = r; const mw = 3.4, mh = 6; if (w < mw) { x -= (mw - w) / 2; w = mw; } if (hh < mh) { y -= (mh - hh) / 2; hh = mh; }
    const n = h('button', { class: 'spot c-' + cur, 'aria-label': label, style: `left:${x}%;top:${y}%;width:${w}%;height:${hh}%;z-index:${Math.round(9000 - w * hh)}`, onclick: () => act_(act) });
    n.addEventListener('pointerenter', () => hover(label)); n.addEventListener('pointerleave', () => hover()); n.addEventListener('focus', () => hover(label)); n.addEventListener('blur', () => hover()); return n;
  }).filter(Boolean));
  const L = (id, to, text) => { const b = $(id); b.hidden = !to; if (to) { b.onclick = () => { if (busy || talkTo) return; Sound.sfx('page', .4); show(to, id === 'turnL' ? 'left' : id === 'turnR' ? 'right' : 'back'); }; b.title = text; } };
  L('turnL', V.left, 'Turn left'); L('turnR', V.right, 'Turn right'); L('turnB', V.back || V.close, V.close ? 'Step back' : 'Leave');
  $('turnB').setAttribute('aria-label', V.close ? 'Step back' : 'Leave the room');
}
function hover(t) { $('hover').textContent = t || ''; $('hover').className = t ? 'on' : ''; }
const DOORS = ['dome', 'library', 'lounge', 'hall', 'workshop'];
function act_(a) {
  if (busy || talkTo) return; const i = a.indexOf(':'), kind = a.slice(0, i), v = a.slice(i + 1); hush();
  if (kind === 'go') { const door = !VIEWS[v].close; Sound.sfx(door ? 'door' : 'click'); show(v, door && DOORS.includes(v) ? 'door' : 'zoom'); }
  else if (kind === 'talk') talk(v); else if (kind === 'doc') openDoc(v); else if (kind === 'puzzle') openPuzzle(v);
  else if (kind === 'look') { const L = LOOKS[v]; think(typeof L === 'function' ? L(s) : L); } else DO[v]();
}

/* ---------- things that happen ---------- */
const DO = {
  async enter() { Sound.sfx('door'); await show('hall', 'door'); think("Warm at last. That must be Julie, behind the desk."); },
  bench() { think(s.has('drive') ? 'What is left of the spare gears.' : s.has('gears') ? 'I have what I need from here. The clock drive is up in the dome.' : s.has('drivelook') ? 'Gears of every size. Exactly what the clock drive needs, but I should ask Anthony first.' : 'Brass gears of every size, sorted into a box.'); },
  darkroom() { if (!s.has('darkkey')) { Sound.sfx('click'); think('Locked. But the red lamp is on, and there is a strong smell of fresh chemicals. "Locked for years"?'); if (!s.has('darkasked')) set('darkseen'); return; } Sound.sfx('door'); show('darkroom', 'door'); },
  enlarger() { if (s.has('photo')) return think('The enlarger. Somebody uses this often. There is not a speck of dust on it.'); if (s.has('exposed')) return think('The sheet of paper is exposed. Now it needs developing, in the trays.'); set('exposed'); Sound.sfx('ding'); think("There is still a negative in the enlarger. I switch it on for ten seconds over a fresh sheet of paper. Now the picture is in there, waiting. It needs developing."); },
  phone() { openPhone(); },
  hatchview() { show(s.has('open') ? 'c_hatch_open' : 'c_hatch', 'zoom'); },
  hatch() {
    if (s.has('open')) return show('c_hatch_open');
    if (!s.has('hatch')) { Sound.sfx('slam', .3); return think(s.has('key') ? 'The star key fits, but it will not turn. Something inside is holding the bolt.' : 'An iron door in the base of the pier, with a keyhole shaped like a star. It does not move at all.'); }
    if (!s.has('key')) return think('I heard the bolt move, but it still needs a key.');
    Sound.sfx('ratchet'); setTimeout(() => Sound.sfx('stone'), 500); set('open'); show('c_hatch_open'); setTimeout(() => think('The star key turns. Cold air rolls out, and a ladder goes down into the dark. The one place in the building that never shakes.'), 1300);
  },
  async descend() { if (s.has('escaped')) return think('I have seen everything there is to see down there.'); Sound.sfx('ratchet'); await show(s.has('robbed') ? 'chamber0' : 'chamber', 'door'); if (s.has('robbed')) startClock(); else if (!s.has('letter')) think("A round brick room, right inside the pier. A desk, a lantern with blue glass, and on the shelf... it's glowing."); },
  climb() { think('Not yet. I came all this way to see what is on that shelf.'); },
  stone() { if (!s.has('letter')) think('The Vesper Stone. Two million dollars of golden light. There is a letter beside it. I should read that before I touch anything.'); else robbery(); },
  letter() { set('letter +proof'); openDoc('proof', () => { think('She never stole it. She left it here as bait for the truth. I had better take the Stone up to Julie.'); }); },
};
async function robbery() {
  busy = true; hush(); Sound.music('danger'); Sound.sfx('slam'); $('shade').className = 'on'; await wait(900); await show('hood', 'cut'); $('spots').replaceChildren(); $('shade').className = ''; busy = true;
  await wait(500); await caption('', 'The lantern goes out. Someone is on the ladder.', 3400); $('shade').className = 'on'; Sound.sfx('slam'); await wait(1000);
  set('robbed'); busy = false; await show('chamber0', 'cut'); $('shade').className = ''; startClock();
  think('The Stone is gone, and the iron door is bolted. That chain is still sliding. When it stops, the door will be stuck until morning. The great scale controls it!');
}
VIEWS.hood = { place: 'Inside the pier', music: 'danger', spots: [] };

/* ---------- the race to get out ---------- */
function startClock() {
  if (timer) return; let left = S.easy ? 300 : 150; const el = $('timer'); el.hidden = false;
  const tick = () => { el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; el.className = left < 31 ? 'low' : ''; if (left < 31) Sound.sfx('click', .8); if (left-- <= 0) { stopClock(); again('The chain stops. The door is stuck until morning, and by then the thief will be long gone.', () => { S.puzzles.scale = {}; show('chamber0', 'cut').then(startClock); }); } };
  tick(); timer = setInterval(tick, 1000);
}
function stopClock() { clearInterval(timer); timer = null; $('timer').hidden = true; }
function again(text, retry) {
  S.misses++; Sound.sfx('fail'); close(true);
  panel('A dead end', h('div', { class: 'again' }, h('p', { class: 'lead' }, text), h('p', {}, 'Luckily, this is only one way the night could have gone.'), h('button', { class: 'main', onclick: () => { close(true); retry(); } }, 'Turn back the clock')), { lock: true });
}

/* ---------- captions ---------- */
let sayT = 0, sayDone = null;
function hush() { clearTimeout(sayT); $('say').hidden = true; if (sayDone) { const d = sayDone; sayDone = null; d(); } }
function caption(who, text, ms) {
  hush(); $('sayWho').textContent = who; $('sayText').textContent = text; $('say').className = who ? '' : 'thought'; $('say').hidden = false;
  return new Promise(ok => { sayDone = ok; if (ms) sayT = setTimeout(hush, ms); });
}
const think = text => caption('', text, Math.max(3600, text.length * 75));
$('sayNext').onclick = () => { Sound.hush(); Actor.quiet(); hush(); };
/* one spoken line, with the voice, the face and the words together */
async function speak(who, mood, text, silentFace) {
  const [id, secs] = VOICE.id(who, text), clk = Sound.speak(id, secs); if (!silentFace) Actor.say(mood, lipsOf(who, text), clk);
  let over = false; caption(PEOPLE[who].name, text).then(() => { over = true; }); Sound.duck(true);
  while (!over && clk() >= 0) await wait(50); if (!over) await wait(260); Sound.hush(); Actor.quiet(); Sound.duck(false); hush();
}

/* ---------- talking ---------- */
async function actor(who) { $('stage').classList.add('talking'); const a = $(front), b = $(front === 'viewA' ? 'viewB' : 'viewA'); front = b.id; b.src = `art/t_${who}_bg.webp`; try { await b.decode(); } catch { /* fine */ } a.className = 'view out fade'; b.className = 'view in fade'; await Actor.show($('actor'), who); $('actor').hidden = false; }
function actorOff() { Actor.hide(); $('actor').hidden = true; $('stage').classList.remove('talking'); }
async function talk(who) {
  if (busy) return; busy = true; talkTo = who; hush(); hover(); $('spots').replaceChildren(); ['turnL', 'turnR', 'turnB'].forEach(i => { $(i).hidden = true; }); Fx.set(null);
  await actor(who); const T = TALK[who], first = !s.has('met:' + who); if (first) S.flags['met:' + who] = 1;
  for (const l of first ? T.first : T.again) await speak(who, ...l);
  topics(who);
}
function topics(who) {
  const T = TALK[who], done = S.asked[who] ||= [], open = T.topics.filter(t => !t.if || t.if(s)), box = $('ask');
  const list = open.sort((a, b) => done.includes(a.id) - done.includes(b.id));
  box.replaceChildren(...list.map(t => h('button', { class: done.includes(t.id) ? 'asked' : '', onclick: () => ask(who, t) }, t.q)), h('button', { class: 'bye', onclick: () => bye(who) }, 'Goodbye.')); box.hidden = false;
}
async function ask(who, t) {
  $('ask').hidden = true;
  if (t.act === 'finale' && GOOD_PROOF.filter(p => s.has(p)).length < 2) { await think('Not yet. I should have at least two solid pieces of evidence about the thief before I do this.'); return topics(who); }
  for (const l of t.lines) await speak(who, ...l); if (!S.asked[who].includes(t.id)) S.asked[who].push(t.id); if (t.do) set(t.do);
  if (t.act === 'finale') { leave(); return finale(); }
  topics(who);
}
async function bye(who) { $('ask').hidden = true; if (!s.has('bye:' + who)) { S.flags['bye:' + who] = 1; for (const l of TALK[who].bye) await speak(who, ...l); } leave(); show(S.view); }
function leave() { talkTo = null; busy = false; $('ask').hidden = true; actorOff(); save(); }

/* ---------- panels ---------- */
let lastFocus = null;
function panel(title, body, o = {}) {
  close(true); lastFocus = document.activeElement; const p = $('panel');
  p.className = o.cls || ''; p.replaceChildren(h('div', { class: 'sheet' }, h('header', {}, h('h2', {}, title), !o.lock && h('button', { class: 'x', 'aria-label': 'Close', onclick: () => close() }, o.back || 'Step back')), h('div', { class: 'body' }, body), h('p', { class: 'note', 'aria-live': 'polite' })));
  p.setAttribute('aria-label', title); p.hidden = false; p.dataset.lock = o.lock ? 1 : ''; cleanup = o.clean || null; panelBack = o.then || null; (p.querySelector('.body button:not(:disabled), .body input') || p.querySelector('button'))?.focus({ preventScroll: true }); return p;
}
function close(quiet) { const p = $('panel'); if (p.hidden) return; p.hidden = true; p.replaceChildren(); const c = cleanup, t = panelBack; cleanup = panelBack = null; if (typeof c === 'function') c(); if (!quiet && t) t(); lastFocus?.focus?.({ preventScroll: true }); save(); }
let noteT = 0; const note = t => { const n = $('panel').querySelector('.note'); if (n) { n.textContent = t; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 5200); } };
const TITLES = { gears: 'The clock drive', cabinet: 'The plate cabinet', blink: 'The blink comparator', orrery: 'The orrery', radio: 'The old radio', develop: 'The darkroom trays', type: 'The archive typewriter', dials: 'Aiming the telescope', scale: 'The great scale' };
const WON = {
  gears() { set('drive +glove'); Sound.sfx('success'); think('The drive runs! And look at this. A scrap of clean white cotton, torn off on one of the pegs. Whoever took the gears was wearing gloves.'); },
  cabinet() { set('+plates'); think('Two plates by Cordelia, three nights apart. That brass machine on the table is for comparing them.'); },
  blink() { set('first'); think('She saw it first. She really did. "Set the planets as they stand tonight." There is an orrery in the hall, and an almanac here on the table.'); },
  orrery() { set('orrery +key +diary'); think("A drawer slides out of the base. Inside: a brass key shaped like a star, and Cordelia's diary. The very one that was \"lost\"."); },
  radio() { set('radio'); think('The ghost is a recording. I know exactly who owns that much sound equipment.'); },
  develop() { set('+photo'); openDoc('photo'); },
  type() { set('type'); think('A dropped letter E, every single time. The threat was typed right here, in the library.'); },
  dials() { set('hatch'); think('Betelgeuse, Vega, Polaris. Deep in the pier, a bolt slides back. The iron door!'); },
  scale() { stopClock(); set('escaped'); $('shade').className = 'on'; Sound.sfx('slam'); setTimeout(async () => { await show('dome', 'cut'); $('shade').className = ''; think('Out! Snow has blocked every road, so the thief is still in the building. I should get everyone together. Julie can do that, at the front desk.'); }, 900); },
};
const SOLVED = { gears: 'drive', cabinet: 'plates', blink: 'first', orrery: 'diary', radio: 'radio', type: 'type', dials: 'hatch', scale: 'escaped' };
const AFTER = { gears: 'The clock drive ticks over smoothly. Better not touch it.', cabinet: "Forty drawers of sky. I have Cordelia's two plates already.", blink: 'The comet jumps from one plate to the other. Nineteenth of October, 1911.', orrery: 'The planets stand where they stood on 19 October 1911. The little drawer is empty.', radio: "Just static now. The ghost has been switched off.", type: 'The typewriter with the faulty letter E.', dials: 'The telescope is resting on the North Star.', scale: 'The beam is level.' };
function openPuzzle(id) {
  if (SOLVED[id] && s.has(SOLVED[id])) return think(AFTER[id]);
  if (id === 'gears' && !s.has('gears')) return think('Three gears have been pulled off their pegs, and they are not lying around here. I need some spares. Anthony, in the workshop, looks after the machines.');
  if (id === 'cabinet' && !s.has('platehint')) return think("Hundreds of glass photographs, filed by date. I would need to know which night to look for.");
  const el = h('div', { class: 'puzzle pz-' + id }); let won = false; const api = { easy: S.easy, has: s.has, state: S.puzzles[id] ||= {}, note, done() { if (won) return; won = true; close(true); WON[id](); } };
  const p = panel(TITLES[id], el, { cls: 'wide', clean: () => c && c() }); const c = Puzzle[id](el, api); (p.querySelector('.body button:not(:disabled)') || p.querySelector('.x')).focus({ preventScroll: true });
}
function openDoc(id, then) {
  Sound.sfx('page'); if (id === 'photo') return panel('Developed photograph', h('figure', { class: 'print' }, h('img', { src: 'art/photo.webp', alt: "A photograph of a page from Cordelia's diary, under glass. In the glass there is a faint reflection of an oval cameo brooch." }), h('figcaption', {}, "Cordelia's \"lost\" diary, photographed in secret. In the glass, somebody's oval brooch.")), { then });
  const d = DOCS[id](S.name); panel({ invite: "Julie's letter", threat: 'Typed threat', offer: 'Anonymous letter', diary: "Cordelia's diary", proof: "Cordelia's last letter", log: 'Found on the desk', almanac: 'Found on the table', chart: 'Over the fireplace', magazine: 'On the coffee table', darkchart: 'On the wall' }[id] || '', h('article', { class: 'doc ' + d.cls, html: d.html }), { back: 'Put it down', then });
}

/* ---------- bag, journal, phone, menu ---------- */
function openBag() { Sound.sfx('click'); const text = h('p', { class: 'found', 'aria-live': 'polite' }, S.items.length ? 'Choose something to look at.' : 'Empty, for now.'); panel('Bag', [h('div', { class: 'bag' }, S.items.map(k => h('button', { onclick: () => { const i = ITEMS[k]; if (i.doc) openDoc(i.doc, openBag); else text.textContent = i.look; } }, h('img', { src: `art/ic_${ITEMS[k].icon}.webp`, alt: '' }), h('span', {}, ITEMS[k].name)))), text], { back: 'Close' }); }
function openJournal(tab = 'clues') {
  Sound.sfx('page'); $('bJournal').classList.remove('new'); const clues = Object.keys(CLUES).filter(k => s.has(k)), B = h('div', { class: 'journal' });
  const draw = t => { B.replaceChildren(h('div', { class: 'tabs', role: 'tablist' }, [['clues', 'Clues'], ['people', 'People'], ['tasks', 'To do']].map(([k, n]) => h('button', { role: 'tab', 'aria-selected': k === t, onclick: () => { Sound.sfx('page', .5); draw(k); } }, n))),
    t === 'clues' ? h('ul', { class: 'clues' }, clues.length ? clues.map(k => h('li', {}, h('b', {}, CLUES[k].t), h('span', {}, CLUES[k].d))) : h('li', {}, 'Nothing yet. I should ask some questions.'))
    : t === 'people' ? h('div', { class: 'people' }, Object.keys(PEOPLE).filter(p => s.has('met:' + p)).map(p => h('section', {}, h('img', { src: `art/p_${p}.webp`, alt: '' }), h('div', {}, h('h3', {}, PEOPLE[p].name), h('small', {}, PEOPLE[p].job), h('ul', {}, FACTS[p].filter(([f]) => s.has(f)).map(([, x]) => h('li', {}, x)))))), !Object.keys(PEOPLE).some(p => s.has('met:' + p)) && h('p', {}, 'I have not met anybody yet.'))
    : S.easy ? h('ul', { class: 'tasks' }, TASKS.filter(([, d, on]) => d(s) || !on || on(s)).map(([x, d]) => h('li', { class: d(s) ? 'done' : '' }, x))) : h('p', { class: 'lead' }, 'Astronomers do not get a list. Think about who knows what, and what you have not looked at yet.')); };
  draw(tab); panel('Journal', B, { back: 'Close' });
}
function openPhone() {
  Sound.sfx('click'); if (timer) return think('No signal down here. Brick on every side.');
  panel('Phone', h('div', { class: 'phone' }, h('p', { class: 'lead' }, 'The lines inside the building still work.'), h('button', { class: 'main', onclick: () => call('julie') }, 'Julie', h('small', {}, 'Ask for a hint')), ...Object.keys(CALLS).filter(p => s.has('met:' + p)).map(p => h('button', { onclick: () => call(p) }, PEOPLE[p].name, h('small', {}, VIEWS[PEOPLE[p].room].place)))), { back: 'Hang up' });
}
async function call(who) {
  close(true); busy = true; Sound.sfx('ring'); await wait(1500);
  if (who === 'julie') { const q = HINTS.find(([t]) => t(s))[1]; if (S.hint !== q) { S.hint = q; S.hints++; } await speak('julie', 'n', q, true); } else for (const l of CALLS[who]) await speak(l[0], l[1], l[2], true);
  busy = false; save();
}
const opts = Object.assign({ music: 45, voice: 100, sfx: 70, big: false }, store.opts());
function applyOpts() { Sound.vol.music = opts.music / 100; Sound.vol.voice = opts.voice / 100; Sound.vol.sfx = opts.sfx / 100; Sound.refresh(); document.documentElement.classList.toggle('big', opts.big); }
function openMenu() {
  Sound.sfx('click'); const range = (k, n) => h('label', {}, n, h('input', { type: 'range', min: 0, max: 100, value: opts[k], oninput: ev => { opts[k] = +ev.target.value; store.opts(opts); applyOpts(); }, onchange: () => Sound.sfx('coin') }));
  let sure = false; const quit = h('button', { onclick: () => { if (!sure) { sure = true; quit.textContent = 'Really start over? Click again.'; return; } close(true); newCase(); } }, 'Start a new case');
  panel('Menu', h('div', { class: 'menu' }, range('music', 'Music'), range('voice', 'Voices'), range('sfx', 'Sounds'),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: opts.big, onchange: ev => { opts.big = ev.target.checked; store.opts(opts); applyOpts(); } }), 'Larger text'),
    playing && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: S.easy, onchange: ev => { S.easy = ev.target.checked; save(); } }), 'Stargazer mode (checklist, gentler puzzles)'),
    h('button', { onclick: () => { const d = document; try { (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen())?.catch?.(() => note('Full screen is not available here.')); } catch { note('Full screen is not available here.'); } } }, 'Full screen'),
    playing && h('button', { onclick: () => { save(); close(true); titleScreen(); } }, 'Save and go to the title'), playing && quit), { back: 'Close' });
}
$('bBag').onclick = () => { if (!busy && !talkTo) { hush(); openBag(); } }; $('bJournal').onclick = () => { if (!busy || talkTo) { hush(); openJournal(); } }; $('bPhone').onclick = () => { if (!busy && !talkTo) { hush(); openPhone(); } }; $('bMenu').onclick = () => openMenu();
let spotsT = 0; $('bLook').onclick = () => { $('stage').classList.add('reveal'); clearTimeout(spotsT); spotsT = setTimeout(() => $('stage').classList.remove('reveal'), 2600); };
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !$('panel').hidden && !$('panel').dataset.lock) { ev.preventDefault(); return close(); }
  if (ev.key === 'Tab' && !$('panel').hidden) { const f = [...$('panel').querySelectorAll('button:not(:disabled),input')].filter(n => n.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } return; }
  if (!$('panel').hidden || !playing || ev.target.tagName === 'INPUT') return;
  if ((ev.key === ' ' || ev.key === 'Enter') && !$('say').hidden && !(ev.target.closest && ev.target.closest('#ask'))) { ev.preventDefault(); $('sayNext').click(); }
  else if (ev.key === 'ArrowLeft') $('turnL').hidden || $('turnL').click(); else if (ev.key === 'ArrowRight') $('turnR').hidden || $('turnR').click(); else if (ev.key === 'ArrowDown') $('turnB').hidden || $('turnB').click();
  else if (ev.key === 'j') $('bJournal').click(); else if (ev.key === 'b') $('bBag').click(); else if (ev.key === 'h') $('bLook').click();
});

/* ---------- weather and firelight ---------- */
const Fx = (() => {
  const c = $('fx'), x = c.getContext('2d'); let kind = null, P = [], on = false, last = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function loop(t) {
    if (!kind) { x.clearRect(0, 0, 960, 540); on = false; return; } requestAnimationFrame(loop); if (t - last < 30) return; last = t; x.clearRect(0, 0, 960, 540);
    if (kind === 'snow') { for (const p of P) { p.y += p.v; p.x += Math.sin(t / 1400 + p.k) * .5 - p.v * .35; if (p.y > 545) { p.y = -5; p.x = Math.random() * 1150; } x.fillStyle = `rgba(235,242,255,${p.a})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } }
    else { const b = BOXES.lounge.fireplace, cx = (b[0] + b[2] / 2) * 9.6, cy = (b[1] + b[3] / 2) * 5.4, f = .13 + .05 * Math.sin(t / 90) + .04 * Math.sin(t / 37 + 1) + .03 * Math.sin(t / 211), g = x.createRadialGradient(cx, cy, 4, cx, cy, 330); g.addColorStop(0, `rgba(255,150,60,${f * 1.7})`); g.addColorStop(.35, `rgba(255,120,40,${f * .6})`); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 960, 540); }
  }
  return { set(k) { kind = calm.matches ? null : k || null; if (kind === 'snow') P = Array.from({ length: 170 }, () => { const r = .5 + Math.random() ** 3 * 3; return { x: Math.random() * 1150, y: Math.random() * 540, r, v: .6 + r * .9, k: Math.random() * 7, a: .35 + Math.random() * .5 }; }); if (kind && !on) { on = true; requestAnimationFrame(loop); } else if (!kind) x.clearRect(0, 0, 960, 540); } };
})();

/* ---------- the finale ---------- */
async function finale() {
  busy = true; $('bar').hidden = true; hush(); await show('gather', 'fade'); busy = true; S.view = 'hall'; Sound.music('danger'); ['turnL', 'turnR', 'turnB'].forEach(i => { $(i).hidden = true; });
  await wait(900); for (const l of FINALE.open) { await actor(l[0]); await speak(...l); } accuse(0);
}
VIEWS.gather = { place: 'Great Hall', music: 'danger', spots: [] };
function accuse(wrong) {
  actorOff(); show('gather', 'fade').then(() => { busy = true; });
  panel('Who took the Vesper Stone?', h('div', { class: 'suspects' }, Object.entries(PEOPLE).map(([k, p]) => h('button', { onclick: async () => {
    close(true); await actor(k); if (k === 'emily') { for (const l of FINALE.deny) await speak(...l); return prove([], 0); }
    for (const l of FINALE.wrong[k]) await speak(...l); if (wrong) return lost(); accuse(wrong + 1);
  } }, h('img', { src: `art/p_${k}.webp`, alt: '' }), h('b', {}, p.name), h('small', {}, p.job)))), { lock: true, cls: 'wide' });
}
function prove(used, bad) {
  const list = Object.keys(CLUES).filter(k => s.has(k) && !used.includes(k)), good = used.filter(k => GOOD_PROOF.includes(k)).length;
  panel(good ? 'One more piece of proof' : 'Show your proof', h('div', { class: 'proofs' }, list.map(k => h('button', { onclick: async () => {
    close(true); used = [...used, k]; if (!GOOD_PROOF.includes(k)) { for (const l of FINALE.weak) await speak(...l); if (++bad > 1) return lost(); return prove(used, bad); }
    Sound.sfx('success', .7); for (const l of FINALE.proof[k]) await speak(...l); if (good) return confess(); prove(used, bad);
  } }, h('b', {}, CLUES[k].t), h('span', {}, CLUES[k].d)))), { lock: true, cls: 'wide' });
}
async function lost() { await actor('julie'); for (const l of FINALE.lost) await speak(...l); actorOff(); again('The thief got away while everybody was arguing.', finale); }
async function confess() { Sound.music('hall'); let at = 'emily'; for (const l of FINALE.confess) { if (l[0] !== at) { if (l[0] === 'anthony') Sound.music('finale'); await actor(l[0]); at = l[0]; } await speak(...l); } set('solved'); ending(); }
function ending() {
  actorOff(); const m = Math.floor(S.secs / 60), clues = Object.keys(CLUES).filter(k => s.has(k)).length, all = Object.keys(CLUES).length, score = S.hints + S.misses * 2 + (all - clues);
  const rank = score <= 1 ? 'Comet Finder' : score <= 5 ? 'Keeper of the Stars' : score <= 10 ? 'Night Watch' : 'Friend of the Observatory'; show('exterior', 'fade').then(() => { busy = true; Sound.music('finale'); });
  const d = DOCS.ending(S.name);
  panel('Case closed', h('div', { class: 'ending' }, h('article', { class: 'doc ' + d.cls, html: d.html }), h('div', { class: 'rank' }, h('img', { src: 'art/pz_stone.webp', alt: 'The Vesper Stone, full of golden crystals', class: 'prize' }), h('small', {}, 'Your rank'), h('h3', {}, rank), h('dl', {}, h('dt', {}, 'Time'), h('dd', {}, m + ' min'), h('dt', {}, 'Clues'), h('dd', {}, `${clues} of ${all}`), h('dt', {}, 'Hints'), h('dd', {}, S.hints), h('dt', {}, 'Dead ends'), h('dd', {}, S.misses)), h('button', { class: 'main', onclick: () => { close(true); store.set(null); playing = false; busy = false; titleScreen(); } }, 'Back to the title')),
    h('p', { class: 'credits' }, 'With Julie, Kayla, Emily, Anthony, Olivia and Mariah. An original mystery. The story, rooms, puzzles and music were made for this game.')), { lock: true, cls: 'wide' });
}

/* ---------- title and new case ---------- */
function titleScreen() {
  playing = false; busy = false; talkTo = null; stopClock(); hush(); actorOff(); $('bar').hidden = true; const old = store.get(), T = $('title');
  show('exterior', 'cut').then(() => { $('spots').replaceChildren(); });
  T.replaceChildren(h('div', { class: 'logo' }, h('small', {}, 'An original mystery'), h('h1', {}, h('span', {}, 'Midnight at'), 'Vesper Observatory')), h('div', { class: 'choices' }, old?.view && h('button', { class: 'main', onclick: () => { Sound.start(); S = Object.assign(fresh(), old); begin(); } }, 'Continue', h('small', {}, old.name)), h('button', { class: old?.view ? '' : 'main', onclick: () => { Sound.start(); newCase(); } }, 'New case'), h('button', { onclick: () => { Sound.start(); openMenu(); } }, 'Sound and text')));
  T.hidden = false;
}
function newCase() {
  $('title').hidden = true; stopClock(); hush(); actorOff(); const name = h('input', { type: 'text', maxlength: 24, placeholder: 'Riley Quill', autocomplete: 'off', 'aria-label': "Detective's name" });
  const go = easy => { S = fresh(); S.name = name.value.trim().replace(/[<>&]/g, '') || 'Riley Quill'; S.easy = easy; S.items = ['invite']; close(true); openDoc('invite', begin); };
  panel('A new case', h('div', { class: 'newcase' }, h('label', {}, "Detective's name", name), h('div', { class: 'modes' }, h('button', { onclick: () => go(true) }, h('b', {}, 'Stargazer'), h('span', {}, 'A to-do list, gentler puzzles and more time.')), h('button', { onclick: () => go(false) }, h('b', {}, 'Astronomer'), h('span', {}, 'No list, no nudges and a faster clock.')))), { back: 'Cancel', then: titleScreen }); name.focus();
}
async function begin() {
  $('title').hidden = true; playing = true; busy = false; $('bar').hidden = false; const v = VIEWS[S.view] ? S.view : 'hall'; Object.keys(PEOPLE).forEach(Actor.preload); await show(v, 'fade');
  if (v === 'exterior') think('Vesper Observatory. The road closed behind me ten minutes ago. Nobody else is coming up tonight.');
  if (s.has('robbed') && !s.has('escaped')) { if (!['chamber0', 'c_scale'].includes(v)) await show('chamber0', 'cut'); startClock(); }
}

/* ---------- fitting the screen ---------- */
function fit() { const w = innerWidth, hh = innerHeight, k = Math.min(w / 16, hh / 9), st = $('stage'); st.style.width = Math.round(k * 16) + 'px'; st.style.height = Math.round(k * 9) + 'px'; document.documentElement.style.setProperty('--u', k * 9 / 1080 + 'px'); document.documentElement.classList.toggle('tall', hh > w * 1.05); document.documentElement.style.setProperty('--below', 64 + Math.round(k * 9) + 'px'); }
addEventListener('resize', fit); fit(); applyOpts();
/* When a new version of the page loads, carry on from the same place. */
const boot = d => { if (d?.playing && d.S?.view) { S = Object.assign(fresh(), d.S); addEventListener('pointerdown', () => Sound.start(), { once: true }); begin(); } else titleScreen(); };
const hot = window.claude?.hot; try { hot?.snapshot?.(() => ({ S, playing })); } catch { /* not running as an artifact */ }
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
window.Vesper = { get state() { return S; }, set, show, s };       // used by tools/play.js
})();

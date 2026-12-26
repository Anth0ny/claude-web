/* The six suspects. To change how someone looks, edit their entry in LOOKS. */
const LOOKS = {
  kayla:   { skin: '#a8683f', lip: '#b8433f', eye: '#5a3216', brow: '#24130f', hair: '#3a1d18', shine: '#8a4a34', lash: 1.15, jaw: 0,  main: '#f0705a', trim: '#5fc9b8', wide: .94 },
  emily:   { skin: '#f3c9ab', lip: '#c9645c', eye: '#3f7f6d', brow: '#8a3f1e', hair: '#a8451d', shine: '#f09a4e', lash: .9,  jaw: -3, main: '#1f7a78', trim: '#f6ead2', wide: .9 },
  mariah:  { skin: '#cf9468', lip: '#a81f3c', eye: '#4a2a16', brow: '#1a0f16', hair: '#1f1420', shine: '#6a3f6c', lash: 1.35, jaw: -4, main: '#a5163c', trim: '#2a0f22', wide: .92 },
  olivia:  { skin: '#e9b48c', lip: '#c4574f', eye: '#3c78a8', brow: '#9a6c2c', hair: '#d9a441', shine: '#fff0ae', lash: 1,   jaw: 0,  main: '#3f8f5a', trim: '#f5ecd8', wide: .94 },
  anthony: { skin: '#c98d62', lip: '#a85a48', eye: '#4d3a1c', brow: '#1f1412', hair: '#2a1a18', shine: '#80543c', lash: .35, jaw: 9,  main: '#e3a52c', trim: '#6b3a1e', wide: 1.14 },
  julie:   { skin: '#d9a27a', lip: '#b4473f', eye: '#5b3a20', brow: '#4a3430', hair: '#54383a', shine: '#d8ccd0', lash: .95, jaw: 2,  main: '#fbf6ee', trim: '#3aa596', wide: .98 },
};

const headPath = j => `M-91,-30C-96,-118 -52,-140 0,-140C52,-140 96,-118 91,-30C${92 + j},${26 + j} ${76 + j * 1.6},${72 + j} ${44 + j * 1.6},${103 + j * .6}C27,120 14,127 0,127C-14,127 -27,120 ${-44 - j * 1.6},${103 + j * .6}C${-76 - j * 1.6},${72 + j} ${-92 - j},${26 + j} -91,-30Z`;
const TORSO = 'M-50,146C-96,174 -160,180 -192,230C-222,290 -232,430 -240,760L240,760C232,430 222,290 192,230C160,180 96,174 50,146C34,192 -34,192 -50,146Z';

function strands(c, d, n, seed, col, gen, w = 3, o = .5) {
  clipP(c, d, () => {
    const R = rng(seed);
    for (let i = 0; i < n; i++) { c.globalAlpha = o * (.25 + R() * .75); c.strokeStyle = typeof col === 'function' ? col(i / n, R) : col; c.lineWidth = w * (.4 + R()); c.lineCap = 'round'; c.beginPath(); gen(c, i / (n - 1), R); c.stroke(); }
    c.globalAlpha = 1;
  });
}
function curlCloud(c, blobs, L, seed) {
  const R = rng(seed);
  for (const [x, y, r] of blobs) ell(c, x + 5, y + 7, r, r, dark(L.hair, .45));
  for (const [x, y, r] of blobs) {
    ell(c, x, y, r, r, rad(c, x - r * .35, y - r * .45, 0, r * 1.25, mix(L.hair, L.shine, .55), L.hair, dark(L.hair, .4)));
    for (let k = 0; k < 3; k++) { c.beginPath(); const a = R() * 6; c.arc(x + (R() - .5) * r * .4, y + (R() - .5) * r * .4, r * (.3 + k * .22), a, a + 2.4); c.strokeStyle = alpha(k % 2 ? L.shine : dark(L.hair, .5), .5); c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); }
  }
}
function folds(c, col, list) { for (const d of list) { strokeP(c, d, alpha(dark(col, .55), .4), 7); strokeP(c, d, alpha(dark(col, .7), .5), 2.5); } }

/* ---- layer 1: back hair, neck, clothes ---- */
function drawBody(c, id) {
  const L = LOOKS[id], sk = L.skin, wd = L.wide;
  /* back hair */
  if (id === 'mariah') {
    const d = 'M-100,-60C-128,40 -168,120 -150,220C-172,300 -140,380 -96,410C-60,380 -40,300 0,260C40,300 66,390 104,408C146,376 170,300 150,220C170,120 128,40 100,-60C60,-170 -60,-170 -100,-60Z';
    fillP(c, d, lin(c, 0, -120, 0, 400, L.hair, dark(L.hair, .2), mix(L.hair, L.shine, .25)));
    strands(c, d, 70, 5, (t, R) => R() > .5 ? L.shine : dark(L.hair, .5), (c, t) => { const x = -160 + t * 320; c.moveTo(x * .55, -120); c.bezierCurveTo(x * 1.1, 0, x * .8 + 30, 130, x * 1.06, 220); c.bezierCurveTo(x * 1.2, 290, x * .8, 330, x * .85, 420); }, 4, .55);
  } else if (id === 'emily') {
    const d = 'M-104,-50C-134,30 -138,90 -112,142C-80,164 -46,150 -30,120L30,120C46,150 80,164 112,142C138,90 134,30 104,-50C70,-170 -70,-170 -104,-50Z';
    fillP(c, d, lin(c, 0, -100, 0, 160, L.hair, dark(L.hair, .4)));
    strands(c, d, 40, 8, (t, R) => R() > .6 ? L.shine : dark(L.hair, .5), (c, t) => { const x = -130 + t * 260; c.moveTo(x * .6, -120); c.bezierCurveTo(x * 1.05, -20, x * 1.1, 60, x * .92, 156); }, 4, .5);
  } else if (id === 'olivia') {
    const d = 'M-100,-50C-118,10 -118,70 -100,104C-86,128 -60,124 -44,104L44,96C66,100 88,76 98,40C108,10 108,-20 100,-50C70,-168 -70,-168 -100,-50Z';
    fillP(c, d, lin(c, 0, -100, 0, 140, dark(L.hair, .12), dark(L.hair, .45)));
  } else if (id === 'kayla') {
    curlCloud(c, [[-104, -70, 46], [104, -70, 46], [-114, -14, 38], [114, -14, 38], [-108, 40, 30], [108, 40, 30], [-120, -128, 50], [120, -128, 50], [-84, -190, 58], [84, -190, 58], [-20, -226, 62], [40, -222, 60], [0, -170, 70]], L, 4);
  } else if (id === 'julie') {
    ell(c, 0, 112, 58, 40, dark(L.hair, .35));
    fillP(c, 'M-98,-60C-110,-6 -106,34 -92,52C-70,84 -50,100 0,104C50,100 70,84 92,52C106,34 110,-6 98,-60Z', dark(L.hair, .2));
  } else fillP(c, 'M-94,-60C-100,-20 -98,20 -90,44L90,44C98,20 100,-20 94,-60Z', dark(L.hair, .2));

  /* neck */
  const nw = id === 'anthony' ? 1.24 : 1;
  c.save(); c.scale(nw, 1);
  const neck = 'M-40,60C-38,110 -40,140 -64,164C-40,200 40,200 64,164C40,140 38,110 40,60Z';
  fillP(c, neck, lin(c, -50, 0, 60, 0, sk, sk, dark(mix(sk, '#b0443a', .25), .28)));
  clipP(c, neck, () => { ell(c, 6, 92, 78, 50, alpha(dark(mix(sk, '#8a2a3a', .35), .35), .75)); });
  strokeP(c, 'M-16,146C-14,160 -8,170 -2,174M18,146C16,160 10,170 4,174', alpha(dark(sk, .5), .35), 3);
  c.restore();

  /* torso */
  c.save(); c.scale(wd, 1);
  const m = L.main;
  const cloth = (col, d = TORSO) => {
    fillP(c, d, lin(c, -200, 160, 210, 520, lite(col, .2), col, dark(col, .42)));
    clipP(c, d, () => {
      fillP(c, 'M-240,760C-226,560 -196,420 -150,330C-160,480 -160,640 -154,760Z', alpha(dark(col, .5), .32));
      fillP(c, 'M240,760C226,560 196,420 142,320C156,480 150,640 146,760Z', alpha(dark(col, .6), .5));
      fillP(c, 'M-60,150C-110,176 -168,186 -196,236L-184,240C-150,200 -104,190 -52,164Z', 'rgba(255,255,255,.28)');
    });
    strokeP(c, 'M-150,330C-160,480 -160,640 -154,760M142,320C156,480 150,640 146,760', alpha(dark(col, .65), .55), 4);
  };
  if (id === 'kayla') {
    cloth('#f7efe2');
    for (let i = 0; i < 9; i++) clipP(c, TORSO, () => strokeP(c, `M-260,${214 + i * 54}C-120,${244 + i * 54} 120,${244 + i * 54} 260,${214 + i * 54}`, alpha(L.trim, .85), 15));
    clipP(c, TORSO, () => { fillP(c, 'M142,320C156,480 150,640 146,760L260,760L230,300Z', 'rgba(70,20,50,.28)'); });
    fillP(c, 'M-62,158C-40,206 40,206 62,158C44,186 -44,186 -62,158Z', '#e6d6c0');
    const bib = 'M-104,330C-60,316 60,316 104,330L116,520L150,760L-150,760L-116,520Z';
    fillP(c, bib, lin(c, -110, 320, 130, 700, lite(m, .25), m, dark(m, .32)));
    strokeP(c, 'M-94,344C-56,332 56,332 94,344L106,520M-94,344L-106,520', alpha('#fff2dc', .7), 3);
    fillP(c, 'M-120,176L-84,166L-70,334L-104,336ZM120,176L84,166L70,334L104,336Z', lin(c, -100, 170, 120, 330, lite(m, .2), dark(m, .15)));
    for (const x of [-86, 86]) { ell(c, x, 340, 15, 15, brass(c, x - 15, x + 15), '#7a4310', 2); ell(c, x, 340, 5, 5, '#8a5313'); }
    fillP(c, 'M-58,410L58,410L52,500C20,512 -20,512 -52,500Z', dark(m, .12)); strokeP(c, 'M-58,410L58,410L52,500C20,512 -20,512 -52,500Z', alpha('#fff2dc', .7), 3);
    strokeP(c, 'M-24,424L-30,360', '#c9a06a', 9); strokeP(c, 'M4,424L10,350', '#5fc9b8', 8); ell(c, 10, 346, 9, 14, '#f7efe2');
  } else if (id === 'emily') {
    cloth(m);
    fillP(c, 'M-46,150C-30,260 -14,420 0,760C14,420 30,260 46,150C20,190 -20,190 -46,150Z', lin(c, 0, 150, 0, 600, L.trim, dark(L.trim, .12)));
    strokeP(c, 'M-50,156C-36,280 -18,460 -8,760M50,156C36,280 18,460 8,760', dark(m, .4), 7);
    for (let i = 0; i < 26; i++) clipP(c, TORSO, () => { strokeP(c, `M${-250 + i * 20},200L${-252 + i * 20},760`, alpha(dark(m, .5), .16), 5); });
    fillP(c, 'M-62,146C-96,170 -110,206 -96,232C-60,226 -26,206 0,184C26,206 60,226 96,232C110,206 96,170 62,146C40,176 20,184 0,184C-20,184 -40,176 -62,146Z', lin(c, 0, 150, 0, 232, '#fffaf0', '#e6d6bd'));
    strokeP(c, 'M-94,224C-60,218 -28,200 0,180C28,200 60,218 94,224', alpha('#b99a78', .7), 3);
    fillP(c, 'M0,190C-26,170 -52,178 -54,196C-52,214 -24,214 0,198C24,214 52,214 54,196C52,178 26,170 0,190Z', '#8c2140'); ell(c, 0, 195, 9, 10, '#b23558');
    fillP(c, 'M-4,204L-26,266L-8,258L0,210L8,258L26,266L4,204Z', '#7a1836');
    for (const y of [330, 420, 510]) ell(c, 24, y, 9, 9, '#f2d28a', '#8a5313', 2);
  } else if (id === 'mariah') {
    cloth(m);
    fillP(c, 'M-54,150C-40,250 -16,350 0,400C16,350 40,250 54,150C24,186 -24,186 -54,150Z', lin(c, 0, 150, 0, 400, '#3a1630', '#1c0a18'));
    ell(c, 0, 172, 54, 24, sk); fillP(c, 'M-54,164C-30,250 -8,280 0,290C8,280 30,250 54,164C30,190 -30,190 -54,164Z', lin(c, 0, 160, 20, 280, sk, dark(mix(sk, '#b0443a', .2), .18)));
    fillP(c, 'M-60,146C-100,176 -118,230 -122,300L-78,330L-92,352C-60,400 -24,440 0,470L6,430C-24,350 -46,240 -52,156Z', lin(c, -110, 160, 0, 440, '#54203f', L.trim));
    fillP(c, 'M60,146C100,176 118,230 122,300L78,330L92,352C60,400 24,440 0,470L-6,430C24,350 46,240 52,156Z', lin(c, 110, 160, 0, 440, '#3a142d', '#160611'));
    strokeP(c, 'M-60,150C-98,178 -114,230 -118,298L-74,330L-88,352C-58,398 -24,436 0,466', alpha('#d88aa8', .6), 2.5);
    c.save(); clipP(c, TORSO, () => { const R = rng(9); for (let i = 0; i < 60; i++) { const x = -220 + R() * 440, y = 210 + R() * 540; if (Math.abs(x) > 100 || y > 460) sparkle(c, x, y, 3 + R() * 5, 'rgba(255,214,190,.75)'); } }); c.restore();
    ell(c, 0, 520, 13, 13, brass(c, -13, 13), '#6b360b', 2); ell(c, 0, 620, 13, 13, brass(c, -13, 13), '#6b360b', 2);
    strokeP(c, 'M-44,128C-20,146 20,146 44,128', '#1c0a18', 11); ell(c, 0, 146, 9, 11, '#ffd977', '#8a5313', 2);
  } else if (id === 'olivia') {
    cloth(L.trim);
    clipP(c, TORSO, () => { for (let i = 0; i < 24; i++) strokeP(c, `M${-240 + i * 21},190q8,40 0,80t0,80t0,80t0,80t0,80t0,80t0,80`, 'rgba(150,110,70,.22)', 5); });
    fillP(c, 'M-54,132C-40,166 40,166 54,132C70,146 76,176 70,204C40,238 -40,238 -70,204C-76,176 -70,146 -54,132Z', lin(c, 0, 140, 0, 230, '#fffaf0', '#dcc9a8')); clipP(c, 'M-54,132C-40,166 40,166 54,132C70,146 76,176 70,204C40,238 -40,238 -70,204C-76,176 -70,146 -54,132Z', () => { for (let i = 0; i < 15; i++) strokeP(c, `M${-70 + i * 10},130L${-74 + i * 10.6},236`, 'rgba(150,110,70,.28)', 3); });
    const ap = 'M-88,340C-50,330 50,330 88,340L104,480C140,520 158,640 162,760L-162,760C-158,640 -140,520 -104,480Z';
    fillP(c, ap, lin(c, -100, 330, 140, 720, lite(m, .22), m, dark(m, .38)));
    fillP(c, 'M-122,176L-92,168L-70,344L-88,346ZM122,176L92,168L70,344L88,346Z', lin(c, -100, 0, 110, 0, lite(m, .1), dark(m, .25)));
    strokeP(c, 'M-80,350C-46,342 46,342 80,350', '#cfe8b8', 3.5); strokeP(c, 'M-104,484C-50,500 50,500 104,484', alpha(dark(m, .6), .5), 5);
    fillP(c, 'M-60,560L60,560L56,660L-56,660Z', dark(m, .16)); strokeP(c, 'M-60,560L60,560L56,660L-56,660Z', '#cfe8b8', 3);
    for (const [x, r] of [[-30, -.5], [0, 0], [28, .5]]) at(c, x, 560, () => { fillP(c, 'M0,10C-24,-14 -20,-50 0,-72C20,-50 24,-14 0,10Z', lin(c, -20, 0, 20, 0, '#a8e6a0', '#4aa66a')); strokeP(c, 'M0,6L0,-58', '#2f7a4c', 2.5); }, .85, r);
  } else if (id === 'anthony') {
    cloth(m);
    fillP(c, 'M-52,150C-40,210 -16,262 0,284C16,262 40,210 52,150C24,184 -24,184 -52,150Z', '#f5ead8');
    clipP(c, 'M-52,150C-40,210 -16,262 0,284C16,262 40,210 52,150C24,184 -24,184 -52,150Z', () => ell(c, 10, 152, 58, 34, 'rgba(100,50,40,.35)'));
    fillP(c, 'M-58,144C-92,168 -100,214 -88,254C-54,246 -20,268 0,292C-22,240 -44,200 -50,160Z', lin(c, -90, 150, 0, 280, lite(m, .4), m)); fillP(c, 'M58,144C92,168 100,214 88,254C54,246 20,268 0,292C22,240 44,200 50,160Z', lin(c, 90, 150, 0, 280, dark(m, .08), dark(m, .25)));
    strokeP(c, 'M0,292L0,440', alpha(dark(m, .6), .5), 4);
    const ap = 'M-96,390L96,390L112,540C146,570 160,660 164,760L-164,760C-160,660 -146,570 -112,540Z';
    fillP(c, ap, lin(c, -120, 390, 140, 720, lite(L.trim, .22), L.trim, dark(L.trim, .4)));
    strokeP(c, 'M-86,400L86,400L100,540M-86,400L-100,540', alpha('#f0c890', .6), 3);
    fillP(c, 'M-128,186L-98,176L-72,394L-96,396ZM128,186L98,176L72,394L96,396Z', lin(c, -110, 0, 120, 0, lite(L.trim, .15), dark(L.trim, .3)));
    for (const x of [-84, 84]) ell(c, x, 404, 10, 10, brass(c, x - 10, x + 10), '#5a2c0a', 2);
    fillP(c, 'M-56,470L56,470L50,560L-50,560Z', dark(L.trim, .2)); strokeP(c, 'M-56,470L56,470L50,560L-50,560Z', alpha('#f0c890', .6), 3);
    strokeP(c, 'M-26,474L-26,420', '#c3ccd0', 11); ell(c, -26, 414, 15, 13, null, '#c3ccd0', 8); strokeP(c, 'M16,474L22,416', '#c22a48', 12); strokeP(c, 'M22,414L24,396', '#c3ccd0', 6);
    strokeP(c, 'M44,250L60,330', alpha(dark(m, .6), .3), 6);
  } else {
    cloth(m);
    const flap = 'M-52,158C-30,220 60,236 120,214L104,760L-104,760L-112,300C-100,240 -80,190 -52,158Z';
    fillP(c, flap, lin(c, -110, 170, 120, 700, '#ffffff', '#f3e9df', '#cdb9b4'));
    strokeP(c, 'M120,214L104,760', alpha('#8a6a70', .7), 4); strokeP(c, 'M-112,300L-104,760', alpha('#8a6a70', .4), 3);
    for (let i = 0; i < 5; i++) for (const x of [-66, 66]) { ell(c, x + 2, 312 + i * 88, 13, 13, 'rgba(80,30,50,.3)'); ell(c, x, 308 + i * 88, 12, 12, rad(c, x - 4, 303 + i * 88, 0, 15, '#a86a48', '#5a2a1c')); }
    fillP(c, 'M-66,144C-80,168 -78,196 -60,206C-20,224 20,224 60,206C78,196 80,168 66,144C40,182 -40,182 -66,144Z', lin(c, -70, 150, 70, 210, lite(L.trim, .35), L.trim, dark(L.trim, .35)));
    fillP(c, 'M-10,204C-34,226 -44,260 -40,286C-22,276 -8,250 0,222C10,250 26,272 44,280C46,252 34,224 10,204Z', lin(c, -40, 200, 40, 290, L.trim, dark(L.trim, .3))); ell(c, 0, 210, 16, 13, lite(L.trim, .15), dark(L.trim, .4), 2);
    strokeP(c, 'M-136,300L-176,300L-176,350', alpha(L.trim, .9), 5); ell(c, -156, 346, 0, 0, '#fff');
  }
  folds(c, id === 'kayla' ? '#c9b8a0' : id === 'olivia' ? '#d9c9a8' : m, ['M-176,300C-168,330 -166,350 -168,380', 'M176,300C166,336 162,360 164,392']);
  c.restore();

  /* front locks that fall over the shoulders */
  if (id === 'mariah') for (const s of [-1, 1]) {
    const d = s < 0 ? 'M-96,20C-128,90 -136,150 -120,220C-140,280 -124,340 -92,372C-80,320 -76,260 -88,214C-72,150 -78,80 -84,30Z' : 'M96,20C128,90 136,150 120,220C140,280 124,340 92,372C80,320 76,260 88,214C72,150 78,80 84,30Z';
    fillP(c, d, lin(c, 0, 0, 0, 370, L.hair, mix(L.hair, L.shine, .35), dark(L.hair, .1)));
    strands(c, d, 24, 12 + s, (t, R) => R() > .45 ? L.shine : dark(L.hair, .5), (c, t) => { const x = s * (78 + t * 60); c.moveTo(s * 90, 10); c.bezierCurveTo(x * 1.2, 90, x * .8, 160, x, 220); c.bezierCurveTo(x * 1.16, 270, x * .9, 320, s * 94, 376); }, 3.4, .7);
  }
  if (id === 'olivia') {
    let y = 120; for (let i = 0; i < 8; i++) { const w = 34 - i * 1.8, x = -96 - Math.sin(i * .5) * 12; for (const s of [-1, 1]) { const d = `M${x},${y}C${x + s * w},${y - 4} ${x + s * w * 1.1},${y + 30} ${x + s * 2},${y + 46}C${x - s * 8},${y + 30} ${x - s * 6},${y + 12} ${x},${y}Z`; fillP(c, d, lin(c, x - w, y, x + w, y + 40, lite(L.hair, .45), L.hair, dark(L.hair, .35))); strokeP(c, d, alpha(dark(L.hair, .6), .5), 2); strokeP(c, `M${x + s * 6},${y + 6}C${x + s * w * .7},${y + 6} ${x + s * w * .7},${y + 24} ${x + s * 6},${y + 36}`, alpha(L.shine, .7), 2); } y += 32; }
    rr(c, -108 - 12, y + 8, 28, 14, 5, '#3f8f5a'); fillP(c, `M-108,${y + 20}C-126,${y + 50} -116,${y + 74} -102,${y + 84}C-92,${y + 66} -90,${y + 40} -98,${y + 20}Z`, L.hair);
  }
}

/* ---- layer 2: the face without its moving parts ---- */
function drawHead(c, id) {
  const L = LOOKS[id], sk = L.skin, sh = dark(mix(sk, '#b03a44', .3), .22), hp = headPath(L.jaw);
  if (id !== 'emily') for (const s of [-1, 1]) { fillP(c, s < 0 ? 'M-86,-22C-112,-34 -114,8 -104,28C-98,40 -88,40 -84,30Z' : 'M86,-22C112,-34 114,8 104,28C98,40 88,40 84,30Z', s < 0 ? sk : sh); strokeP(c, s < 0 ? 'M-92,-12C-104,-14 -104,8 -96,20' : 'M92,-12C104,-14 104,8 96,20', alpha(dark(sh, .4), .5), 3); }
  fillP(c, hp, lin(c, -80, -110, 90, 110, lite(sk, .2), sk, mix(sk, sh, .55)));
  clipP(c, hp, () => {
    fillP(c, 'M100,-140C60,-90 74,-30 66,20C60,70 30,104 -10,130L110,140Z', lin(c, 30, 0, 100, 20, alpha(sh, 0), alpha(sh, .75)));
    ell(c, 0, 138, 60, 22, alpha(sh, .55));
    for (const [x, o] of [[-54, .5], [54, .55]]) { c.fillStyle = rad(c, x, 36, 0, 38, alpha(mix(sk, '#e0405a', .6), o), alpha(mix(sk, '#e0405a', .6), 0)); c.fillRect(x - 40, -4, 80, 80); }
    for (const x of [-40, 40]) { c.fillStyle = rad(c, x, -12, 6, 40, alpha(sh, .42), alpha(sh, 0)); c.fillRect(x - 42, -54, 84, 84); }
    c.fillStyle = rad(c, -26, -84, 0, 60, 'rgba(255,240,215,.4)', 'rgba(255,240,215,0)'); c.fillRect(-90, -140, 130, 120);
  });
  /* nose */
  fillP(c, 'M8,-20C12,6 24,28 20,42C14,52 4,50 0,48C6,30 4,4 8,-20Z', alpha(sh, .55));
  strokeP(c, 'M-17,38C-19,47 -10,50 -5,46C-2,52 6,52 8,46C13,50 21,47 18,38', alpha(dark(sh, .35), .75), 3.2);
  ell(c, -3, 30, 5.5, 10, 'rgba(255,245,225,.42)');
  strokeP(c, 'M-4,58L-5,64M4,58L5,64', alpha(sh, .4), 3);
  if (id === 'emily') { const R = rng(21); for (let i = 0; i < 34; i++) { const x = -66 + R() * 132, y = 14 + R() * 32 - Math.abs(x) * .06; ell(c, x, y, 1.4 + R() * 1.5, 1.3 + R(), 'rgba(170,84,44,.5)'); } }
  if (id === 'kayla') { for (const [x, y, r, k] of [[58, 26, 5, '#ffe08c'], [68, 36, 4, '#5fc9b8'], [52, 40, 3.5, '#ffb0c8'], [64, 48, 3, '#ffe08c']]) sparkle(c, x, y, r * 2, k); }
  if (id === 'anthony') {
    const b = 'M-93,-6C-100,40 -92,86 -58,112C-34,134 34,134 58,112C92,86 100,40 93,-6C88,24 78,46 58,54C36,46 18,56 0,56C-18,56 -36,46 -58,54C-78,46 -88,24 -93,-6ZM-31,72C-16,64 16,64 31,72C26,96 -26,96 -31,72Z';
    c.save(); c.clip(pth(hp)); c.fillStyle = alpha(L.hair, .78); c.fill(pth(b), 'evenodd'); c.restore();
    c.save(); c.clip(pth(b), 'evenodd'); const R = rng(31); for (let i = 0; i < 170; i++) { const x = -96 + R() * 192, y = -6 + R() * 136; line(c, x, y, x + x * .05, y + 8 + R() * 6, R() > .7 ? alpha(L.shine, .6) : alpha(dark(L.hair, .5), .6), 2); } c.restore();
  }
}

/* ---- live parts: eyes, brows, mouth ---- */
const MOODS = { calm: [0, 5, 1], happy: [-3, 11, .92], worried: [-9, -4, 1.04], sly: [5, 7, .72], stern: [10, -3, .86], shock: [-13, -2, 1.22] };
function drawFace(c, id, o = {}) {
  const L = LOOKS[id], [bi, smile, open] = MOODS[o.mood || 'calm'], lid = (o.blink ? .07 : 1) * open, lx = o.lx || 0, ly = o.ly || 0, talk = o.talk || 0;
  const ink = dark(L.brow, .35);
  for (const s of [-1, 1]) at(c, s * 41, -8, () => {
    c.save(); c.scale(s, 1);
    const top = -17 * lid, bot = 13 * Math.min(1, lid * 1.1);
    const e = new Path2D(`M-23,4C-15,${top} 10,${top - 2} 25,-2C15,${bot} -11,${bot + 1} -23,4Z`);
    c.fillStyle = '#fffaf3'; c.fill(e);
    if (!o.blink) {
      c.save(); c.clip(e); const ix = s * lx * 6 + 1, iy = ly * 4 - 2;
      ell(c, ix, iy, 14.5, 15, rad(c, ix, iy + 5, 2, 16, lite(L.eye, .45), L.eye, dark(L.eye, .55))); ell(c, ix, iy, 6.6, 7, '#170a10');
      ell(c, ix - 5 * s, iy - 5.5, 4.2, 4.6, '#fff'); ell(c, ix + 5 * s, iy + 6, 2, 2, 'rgba(255,255,255,.7)');
      c.fillStyle = 'rgba(60,15,40,.26)'; c.fillRect(-30, -24, 60, 24 + top * .55); c.restore();
    }
    c.beginPath(); c.moveTo(-24, 5); c.bezierCurveTo(-15, top - 1, 10, top - 3, 27, -3); c.strokeStyle = ink; c.lineWidth = 3.6 + L.lash * 1.3; c.lineCap = 'round'; c.stroke();
    if (L.lash > .5) for (let k = 0; k < 2; k++) fillP(c, `M${26 - k * 8},${-5 + (top + 4) * k * .2}L${31 - k * 7 + 5 * L.lash},${-10 - k * 3 + (top + 4) * k * .2 + (o.blink ? 13 : 0)}L${19 - k * 8},${-8 + (top + 4) * k * .3}Z`, ink);
    if (!o.blink) strokeP(c, `M-17,${top - 6}C-6,${top - 10} 10,${top - 10} 22,${top + 1}`, alpha(dark(L.skin, .5), .5), 2.4);
    strokeP(c, `M-17,${bot * .75}C-6,${bot + 2} 8,${bot + 1} 19,${bot * .4}`, alpha(dark(L.skin, .5), .4), 2);
    const th = id === 'anthony' ? 1.45 : id === 'mariah' ? 1.05 : .95;
    fillP(c, `M-22,${-33 + bi}C-8,${-44 + bi * .4} 14,${-49} 34,${-35}C16,${-42 + 2 * th} -4,${-36 + bi * .4 + 4 * th} -21,${-26 + bi + 2 * th}C-25,${-27 + bi} -25,${-31 + bi} -22,${-33 + bi}Z`, L.brow);
    c.restore();
  });
  /* mouth */
  const w = 27 + smile * .5 - talk * 5, y0 = 79 - smile, g = talk * 17, up = lin(c, 0, 66, 0, 84, dark(L.lip, .12), L.lip), lo = lin(c, 0, 78, 0, 98 + g, lite(L.lip, .2), L.lip);
  if (g > 1.5) { const m = new Path2D(`M${-w},${y0}C-12,${74} 12,${74} ${w},${y0}C16,${86 + g} -16,${86 + g} ${-w},${y0}Z`); c.fillStyle = '#4a0d1c'; c.fill(m); c.save(); c.clip(m); rr(c, -18, 70, 36, 10 + g * .15, 4, '#fffaf0'); ell(c, 0, 90 + g, 14, 8, '#c4505c'); c.restore(); }
  fillP(c, `M${-w},${y0}C-14,${67} -7,${65} 0,${69}C7,${65} 14,${67} ${w},${y0}C14,${77 - (g ? 1 : 0)} -14,${77 - (g ? 1 : 0)} ${-w},${y0}Z`, up);
  fillP(c, `M${-w + 3},${y0 + 1}C-14,${77 + g * .85} 14,${77 + g * .85} ${w - 3},${y0 + 1}C14,${91 + g} -14,${91 + g} ${-w + 3},${y0 + 1}Z`, lo);
  strokeP(c, g > 1.5 ? `M${-w},${y0}L${-w - 1},${y0 - 1}M${w},${y0}L${w + 1},${y0 - 1}` : `M${-w - 1},${y0 - 1}C-14,${79} 14,${79} ${w + 1},${y0 - 1}`, alpha('#4a0d1c', .85), 3);
  ell(c, -6, 85 + g * .9, 9, 2.6, 'rgba(255,255,255,.38)');
}

/* ---- layer 3: front hair, hats, glasses ---- */
function drawFront(c, id) {
  const L = LOOKS[id], H1 = L.hair;
  if (id === 'kayla') {
    curlCloud(c, [[-84, -112, 26], [-60, -132, 28], [-28, -146, 28], [8, -148, 28], [42, -142, 28], [72, -124, 27], [90, -98, 22]], L, 14);
    const b = 'M-98,-74C-70,-130 70,-130 98,-74L101,-104C74,-166 -74,-166 -101,-104Z';
    fillP(c, b, lin(c, -90, -140, 90, -90, '#ffe08c', '#f7b92c', '#c97a12')); clipP(c, b, () => { for (let i = 0; i < 15; i++) ell(c, -92 + i * 13, -112 - Math.sin(i / 14 * Math.PI) * 24 + (i % 2) * 16, 4, 4, '#fffaf0'); });
    fillP(c, 'M66,-146C70,-190 112,-196 104,-160C140,-176 146,-136 104,-134C92,-130 72,-134 66,-146Z', lin(c, 70, -180, 120, -130, '#ffe08c', '#e79a1c')); ell(c, 90, -146, 12, 10, '#d98512');
    for (const s of [-1, 1]) { ell(c, s * 104, 44, 10, 10, null, '#f7c948', 5); }
    curlCloud(c, [[-94, -50, 14], [-98, -26, 11], [95, -48, 13], [99, -24, 10]], L, 24);
  } else if (id === 'emily') {
    const d = 'M-106,60C-122,0 -118,-70 -84,-118C-40,-168 46,-166 86,-116C118,-70 122,0 106,60C98,40 92,-6 84,-44C80,-58 74,-64 66,-60C40,-46 -30,-44 -66,-58C-76,-62 -82,-56 -84,-44C-92,-6 -98,40 -106,60Z';
    fillP(c, d, lin(c, -80, -150, 90, 20, mix(H1, L.shine, .45), H1, dark(H1, .32)));
    strands(c, d, 60, 6, (t, R) => R() > .5 ? L.shine : dark(H1, .55), (c, t) => { const x = -112 + t * 224, q = Math.abs(x) / 112; c.moveTo(x * .22, -152); c.bezierCurveTo(x * .8, -140, x * 1.02, -90, q > .72 ? x * 1.02 : x * .9, q > .72 ? 60 : -46); }, 3.2, .65);
    clipP(c, d, () => { c.fillStyle = rad(c, -20, -122, 0, 74, 'rgba(255,205,130,.55)', 'rgba(255,205,130,0)'); c.fillRect(-110, -170, 200, 110); });
    for (const s of [-1, 1]) { ell(c, s * 41, -6, 34, 32, 'rgba(210,245,250,.13)', '#4a2412', 5.5); c.beginPath(); c.arc(s * 41, -6, 34, 3.5, 4.6); c.strokeStyle = 'rgba(255,225,180,.75)'; c.lineWidth = 2; c.stroke(); }
    strokeP(c, 'M-8,-10C-4,-16 4,-16 8,-10', '#4a2412', 5.5); strokeP(c, 'M-75,-12L-96,-16M75,-12L96,-16', '#4a2412', 5);
    strokeP(c, 'M-56,-24L-44,-32M28,-24L40,-32', 'rgba(255,255,255,.55)', 4);
  } else if (id === 'mariah') {
    const d = 'M-100,60C-124,-10 -122,-80 -80,-126C-40,-168 44,-170 84,-124C124,-78 122,-10 100,62C96,10 92,-34 70,-64C44,-92 14,-104 -22,-114C-34,-84 -66,-60 -80,-34C-92,-10 -96,24 -100,60Z';
    fillP(c, d, lin(c, -80, -150, 90, 40, mix(H1, L.shine, .4), H1, dark(H1, .3)));
    strands(c, d, 60, 9, (t, R) => R() > .5 ? L.shine : dark(H1, .55), (c, t) => { const s = t < .38 ? -1 : 1, q = s < 0 ? t / .38 : (t - .38) / .62; c.moveTo(-22, -152 + q * 34); s < 0 ? c.bezierCurveTo(-60 - q * -10, -140 + q * 40, -118 + q * 30, -70 + q * 20, -114 + q * 14, 66) : c.bezierCurveTo(50, -160 + q * 60, 118 - q * 26, -70 + q * 10, 116 - q * 16, 66); }, 3.2, .6);
    clipP(c, d, () => { c.fillStyle = rad(c, 40, -120, 0, 70, 'rgba(214,160,220,.42)', 'rgba(214,160,220,0)'); c.fillRect(-60, -170, 180, 120); });
    for (const s of [-1, 1]) { line(c, s * 102, 34, s * 104, 48, '#ffd977', 3); at(c, s * 105, 62, () => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? 6.5 : 15, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(q * Math.cos(a), q * Math.sin(a)); } c.closePath(); c.fillStyle = lin(c, -12, -12, 12, 12, '#fff3b8', '#e6a01f'); c.fill(); c.strokeStyle = '#8a5313'; c.lineWidth = 1.5; c.stroke(); }); }
  } else if (id === 'olivia') {
    const d = 'M-98,50C-118,-10 -118,-76 -82,-120C-42,-164 44,-164 84,-120C118,-76 118,-10 98,50C96,6 88,-36 74,-62C48,-78 18,-94 4,-112C-16,-88 -56,-70 -76,-58C-88,-36 -96,6 -98,50Z';
    fillP(c, d, lin(c, -80, -150, 90, 30, lite(H1, .4), H1, dark(H1, .3)));
    strands(c, d, 60, 13, (t, R) => R() > .45 ? L.shine : dark(H1, .5), (c, t) => { const s = t < .5 ? -1 : 1, q = s < 0 ? t * 2 : t * 2 - 1; c.moveTo(4, -152 + q * 34); c.bezierCurveTo(s * (50), -152 + q * 50, s * (116 - q * 24), -70, s * (112 - q * 14), 56); }, 3.2, .65);
    const b = 'M-103,-66C-74,-134 74,-134 103,-66L106,-92C76,-160 -76,-160 -106,-92Z';
    fillP(c, b, lin(c, -100, -140, 100, -80, '#8fd6a0', '#3f8f5a', '#235f3c'));
    for (const [x, y, r] of [[70, -128, -.6], [88, -112, .5], [80, -140, .1]]) at(c, x, y, () => { fillP(c, 'M0,10C-20,-8 -16,-36 0,-50C16,-36 20,-8 0,10Z', lin(c, -14, 0, 14, 0, '#c8f5bc', '#5cbf7c')); strokeP(c, 'M0,6L0,-40', '#2f7a4c', 2); }, .9, r);
    candy(c, 0, 80, -112, 11);
  } else if (id === 'anthony') {
    const d = 'M-96,2C-108,-40 -106,-92 -78,-124C-70,-152 -24,-170 10,-162C52,-172 98,-140 100,-100C112,-70 106,-30 96,2C92,-24 90,-46 80,-66C70,-84 56,-86 40,-82C10,-74 -30,-78 -58,-88C-76,-80 -88,-46 -96,2Z';
    fillP(c, d, lin(c, -80, -160, 90, 0, mix(H1, L.shine, .45), H1, dark(H1, .3)));
    strands(c, d, 70, 17, (t, R) => R() > .55 ? L.shine : dark(H1, .55), (c, t) => { const x = -100 + t * 200; c.moveTo(x * .8 - 20, -166); c.bezierCurveTo(x * .9 + 10, -140, x + 14, -110, x + (Math.abs(x) > 70 ? 0 : 26), Math.abs(x) > 74 ? 0 : -74); }, 4, .6);
    strokeP(c, 'M-104,-92C-70,-140 70,-140 104,-92', '#3a1d10', 17); strokeP(c, 'M-104,-95C-70,-143 70,-143 104,-95', '#7a4a26', 6);
    for (const s of [-1, 1]) { ell(c, s * 38, -122, 36, 30, brass(c, s * 38 - 36, s * 38 + 36), '#5a2c0a', 3, s * .16); ell(c, s * 38, -122, 26, 21, rad(c, s * 38 - 8, -130, 0, 34, '#d6fff6', '#4fb3a8', '#1c5a62'), '#5a2c0a', 3, s * .16); ell(c, s * 38 - 9, -130, 9, 5, 'rgba(255,255,255,.8)', null, 0, -.5); }
    rr(c, -8, -128, 16, 12, 4, '#c98a2c', '#5a2c0a', 2);
  } else {
    const d = 'M-100,40C-112,-10 -108,-70 -88,-134L88,-134C108,-70 112,-10 100,40C98,0 92,-32 78,-54C50,-76 12,-80 -10,-84C-34,-74 -62,-64 -78,-50C-92,-30 -98,0 -100,40Z';
    fillP(c, d, lin(c, -90, -100, 90, 20, mix(H1, L.shine, .4), H1, dark(H1, .25)));
    strands(c, d, 56, 23, (t, R) => R() > .4 ? L.shine : dark(H1, .5), (c, t) => { const s = t < .42 ? -1 : 1, q = s < 0 ? t / .42 : (t - .42) / .58; c.moveTo(-10, -136 + q * 52); c.bezierCurveTo(s * 50, -130 + q * 66, s * (108 - q * 20), -60, s * (106 - q * 10), 44); }, 3.2, .75);
    const hat = 'M-98,-92C-104,-130 -100,-150 -96,-164C-150,-190 -140,-262 -84,-258C-66,-306 0,-312 22,-276C62,-312 128,-290 118,-240C158,-220 146,-172 98,-162C100,-140 104,-122 98,-92C60,-116 -60,-116 -98,-92Z';
    fillP(c, hat, lin(c, -110, -280, 120, -110, '#ffffff', '#fbf4ea', '#cbb6b8'));
    clipP(c, hat, () => { for (const p of ['M-84,-258C-70,-236 -60,-200 -56,-166', 'M22,-276C10,-250 4,-210 6,-168', 'M118,-240C90,-224 66,-196 58,-164', 'M-30,-292C-34,-250 -28,-210 -24,-166']) strokeP(c, p, 'rgba(130,90,110,.35)', 7); fillP(c, 'M60,-300L170,-300L170,-90L90,-90C110,-150 90,-230 60,-300Z', 'rgba(120,70,100,.2)'); });
    fillP(c, 'M-98,-92C-103,-122 -101,-146 -96,-164C-40,-182 40,-182 98,-162C101,-142 103,-120 98,-92C60,-116 -60,-116 -98,-92Z', lin(c, -100, 0, 100, 0, '#ffffff', '#f3e9e2', '#c4aeb4')); strokeP(c, 'M-97,-160C-40,-178 40,-178 98,-159', 'rgba(130,90,110,.5)', 3.5);
    candy(c, 0, 0, -140, 17);
    for (const s of [-1, 1]) ell(c, s * 102, 40, 7, 7, rad(c, s * 102 - 2, 38, 0, 8, '#fff', '#d9c4c0'));
  }
}

/* Cached layers per suspect and scale; only the eyes, brows and mouth are painted live. */
const layerCache = new Map();
function castLayers(id, s) {
  const k = id + '@' + s.toFixed(3);
  if (layerCache.has(k)) return layerCache.get(k);
  const mk = (w, h, ox, oy, fn) => { const q = makeCanvas(w * s, h * s), c = q.getContext('2d'); c.scale(s, s); c.translate(ox, oy); fn(c); return { q, w, h, ox, oy }; };
  const r = {
    body: mk(620, 1020, 310, 320, c => drawBody(c, id)),
    head: mk(300, 340, 150, 160, c => drawHead(c, id)),
    front: mk(360, 480, 180, 330, c => drawFront(c, id)),
  };
  if (layerCache.size > 14) layerCache.delete(layerCache.keys().next().value);
  layerCache.set(k, r); return r;
}
function drawCast(c, id, x, y, s, t = 0, o = {}) {
  const L = castLayers(id, s), seed = id.length * 1.7 + id.charCodeAt(1), br = Math.sin(t * 1.5 + seed) * 2.2;
  const cyc = (t + seed) % 4.3, blink = o.blink !== undefined ? o.blink : cyc < .13 || (cyc > .3 && cyc < .4 && seed % 2 > 1);
  const nod = Math.sin(t * .7 + seed) * .012 + (o.talk ? Math.sin(t * 5) * .008 : 0) + (o.tilt || 0);
  const lx = o.lx !== undefined ? o.lx : Math.sin(t * .45 + seed) > .75 ? .7 : 0;
  const put = l => c.drawImage(l.q, -l.ox, -l.oy, l.w, l.h);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.translate(0, br * .6); put(L.body); c.restore();
  c.translate(0, br + 100); c.rotate(nod); c.translate(0, -100);
  put(L.head);
  const amp = o.talk ? Math.max(0, Math.sin(t * 17) * .5 + Math.sin(t * 11.3) * .5) : 0;
  drawFace(c, id, { mood: o.mood, blink, lx, ly: o.ly || 0, talk: amp });
  put(L.front);
  c.restore();
}

"""Turns the raw renders into the files the game loads, and writes js/data.js.
usage: python pack_art.py <render folder> <texture folder> <voice folder> <lines.json> <game folder> [preview folder]
Anything not rendered yet is filled in from the preview folder, scaled up."""
import glob, json, os, sys
import numpy as np
from PIL import Image
OUT, TEX, VO, LINES, GAME = sys.argv[1:6]; PV = sys.argv[6] if len(sys.argv) > 6 else None
ART = os.path.join(GAME, 'art'); os.makedirs(ART, exist_ok=True); CAST = 'emily julie kayla mariah olivia anthony'.split(); missing = []
VIEWS = '''exterior hall hall_w library library_w library_e lounge lounge_e dome workshop darkroom chamber chamber0 gather hood c_portrait c_chalk c_desk c_orrery
c_comparator c_typewriter c_cabinet c_radio c_camera c_drive c_dials c_hatch c_hatch_open c_laptop c_bench c_photo c_trays c_trunk c_shelf c_shelf0 c_scale'''.split()
def newer(src, dst): return not os.path.exists(dst) or os.path.getmtime(src) > os.path.getmtime(dst)
DARK = dict(c_trunk=.68, c_hatch_open=.74, c_hatch=.84, c_drive=.8)      # pictures that need their shadows opened up, as a gamma
def put(src, name, size=None, q=88, mode=None):
    dst = os.path.join(ART, name + '.webp')
    if not newer(src, dst): return
    im = Image.open(src); im = im.convert(mode or ('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'))
    if size and im.size != size: im = im.resize(size, Image.LANCZOS)
    if name in DARK: im = im.point([round(255 * (v / 255) ** DARK[name]) for v in range(256)] * len(im.getbands()))
    im.save(dst, quality=q, method=5, alpha_quality=92); os.utime(dst, (os.path.getmtime(src),) * 2)
def lift(src, name, gain, gamma, trim=False):
    """Brighten the loose pieces, which are lit by a dark room, and trim icons to fill their slot."""
    dst = os.path.join(ART, name + '.webp'); im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float) / 255
    a[..., :3] = np.clip(a[..., :3] * gain, 0, None) ** gamma; a[..., :3] = np.where(a[..., :3] > .8, .8 + .2 * np.tanh((a[..., :3] - .8) / .2), a[..., :3]); im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))
    if trim:
        x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox(); n = int(max(x1 - x0, y1 - y0) * 1.06); c = Image.new('RGBA', (n, n)); c.paste(im.crop((x0, y0, x1, y1)), ((n - x1 + x0) // 2, (n - y1 + y0) // 2)); im = c.resize((256, 256), Image.LANCZOS)
    im.save(dst, quality=90, method=5, alpha_quality=92)
boxes, faces = {}, {}
for v in VIEWS:
    a, b = f'{OUT}/{v}.png', f'{PV}/{v}.png'
    src = a if os.path.exists(a) else b if PV and os.path.exists(b) else None
    if src != a: missing.append(v)
    if src: put(src, v, (1920, 1080), 88, 'RGB')
    if os.path.exists(f'{OUT}/{v}.json'): boxes[v] = json.load(open(f'{OUT}/{v}.json'))
if 'chamber0' not in boxes and 'chamber' in boxes: boxes['chamber0'] = {k: v for k, v in boxes['chamber'].items() if k in ('scale', 'ladder')}
for n in CAST:
    done = os.path.exists(f'{OUT}/f_{n}_sb.png')
    for k in ('bg', 'ch'):
        a, b = f'{OUT}/t_{n}_{k}.png', f'{PV}/t_{n}_{k}.png'; src = a if os.path.exists(a) else b
        if src != a: missing.append(f'{n} {k}')
        if os.path.exists(src): put(src, f't_{n}_{k}', (1920, 1080), 90, 'RGB' if k == 'bg' else 'RGBA')
    if done:
        f = json.load(open(f'{OUT}/t_{n}.json')); faces[n] = dict(box=f['box'], eye=[round(q) for q in f['eye']]); x0, y0, x1, y1 = f['box']; w, h = x1 - x0, y1 - y0; dst = f'{ART}/f_{n}.webp'
        if newer(f'{OUT}/f_{n}_sb.png', dst):
            s = Image.new('RGBA', (w * 6, h * 4))
            for r, m in enumerate('nhws'):
                for c, v in enumerate('01234b'):
                    im = Image.open(f'{OUT}/f_{n}_{m}{v}.png').convert('RGBA'); assert im.size == (w, h), (n, m, v, im.size, (w, h)); s.paste(im, (c * w, r * h))
            s.save(dst, quality=90, method=5, alpha_quality=92)
    else: missing.append(n + ' faces'); faces[n] = dict(box=[800, 100, 1120, 560], eye=[960, 320])
    # the small portrait for the journal and the finale
    bg, ch = f'{ART}/t_{n}_bg.webp', f'{ART}/t_{n}_ch.webp'
    if os.path.exists(ch):
        a = Image.open(bg).convert('RGB').resize((1920, 1080)); b = Image.open(ch).convert('RGBA').resize((1920, 1080)); a.paste(b, (0, 0), b); ex, ey = faces[n]['eye']
        a.crop((ex - 260, ey - 290, ex + 260, ey + 360)).resize((320, 400), Image.LANCZOS).save(f'{ART}/p_{n}.webp', quality=88)
for f in glob.glob(f'{OUT}/pz_*.png') + glob.glob(f'{OUT}/ic_*.png'):
    n = os.path.basename(f)[:-4]
    if n.startswith('ic_'): lift(f, n, *((2.1, .62) if n in ('ic_gear', 'ic_key') else (1.7, .8) if n not in ('ic_phone', 'ic_letter', 'ic_typed') else (1.45, .85)), trim=True)
    elif n[3:7] in ('gear', 'arm0', 'arm1', 'arm2', 'arm3', 'arm4') and n != 'pz_gearboard' or n[3] == 'w': lift(f, n, 2.5, .6)
    else: put(f, n, None, 88)
for c in 'ab': put(f'{OUT}/plate_{c}.jpg', f'plate_{c}', None, 82)
if os.path.exists(f'{OUT}/photo.png'): put(f'{OUT}/photo.png', 'photo', None, 88)
for k in ('dial_ra', 'dial_dec'): put(f'{OUT}/{k}.png', k, None, 88)
box = None                                              # weights share one crop, so the heavier ones still look bigger
for w in (11, 7, 5, 3, 2):
    f = f'{ART}/pz_w{w}.webp'
    if os.path.exists(f):
        im = Image.open(f).convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox(); box = box or b; h = box[3] - box[1]; c = (b[0] + b[2]) // 2; wd = box[2] - box[0]
        im.crop((c - wd // 2 - 2, b[3] - h - 2, c + wd // 2 + 2, b[3] + 2)).save(f, quality=92, method=5)
lips = json.load(open(f'{VO}/lips.json')); voice = {f"{l['who']}|{l['text']}": [l['id'], lips[l['id']]] for l in json.load(open(LINES))}
with open(f'{GAME}/js/data.js', 'w') as f:
    f.write("/* Made by tools/pack_art.py. Hotspot boxes measured in the 3D scenes, face positions, and the lip-sync track of every line. */\n'use strict';\n")
    f.write('const BOXES = ' + json.dumps(boxes, separators=(',', ':')).replace('},"', '},\n"') + ';\nconst FACES = ' + json.dumps(faces, separators=(',', ':')) + ';\nconst VOICE = ' + json.dumps(voice, separators=(',', ':'), ensure_ascii=False).replace('],"', '],\n"') + ';\n')
size = sum(os.path.getsize(p) for p in glob.glob(ART + '/*')); print(len(glob.glob(ART + '/*')), 'files', round(size / 1e6, 1), 'MB; not final yet:', ', '.join(missing) or 'nothing')

"""Sound effects, all synthesised. usage: python sfx.py <output folder>"""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
OUT = sys.argv[1]; SR = 44100; r = np.random.default_rng(4)
T = lambda d: np.arange(int(SR * d)) / SR
def band(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def low(x, f, o=2): return sosfilt(butter(o, f, fs=SR, output='sos'), x)
noise = lambda d: r.standard_normal(int(SR * d))
def put(a, b, t):
    i = int(t * SR); n = max(len(a), i + len(b)); y = np.zeros(n); y[:len(a)] = a; y[i:i + len(b)] += b; return y
def bell(f, d, parts=((1, 1), (2.76, .5), (5.4, .25), (8.9, .1)), k=3): t = T(d); return sum(a * np.sin(2 * np.pi * f * q * t) * np.exp(-t * k * (1 + .5 * q)) for q, a in parts)
def thud(f, d, k=18): t = T(d); return np.sin(2 * np.pi * f * t * (1 + .6 * np.exp(-t * 40))) * np.exp(-t * k)
def tick(f=2600, d=.05, k=120): t = T(d); return band(noise(d), f * .6, f * 1.6) * np.exp(-t * k)
def save(name, x, peak=.7, rate='64k'):
    x = x / np.abs(x).max() * peak
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, f'{OUT}/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
def loop(x, f=.5): n = int(f * SR); w = np.linspace(0, 1, n); y = x[:-n].copy(); y[:n] = y[:n] * np.sqrt(w) + x[-n:] * np.sqrt(1 - w); return y
os.makedirs(OUT, exist_ok=True)
save('click', put(tick(3000, .05, 140), .3 * thud(300, .05, 80), 0), .35)
t = T(.45); save('page', band(noise(.45), 1800, 9000) * (np.exp(-((t - .1) / .05) ** 2) + .7 * np.exp(-((t - .27) / .07) ** 2)), .35)
x = put(tick(1800, .08, 60), .5 * tick(1300, .08, 60), .09); cre = T(.7); creak = np.sign(np.sin(2 * np.pi * np.cumsum(70 + 40 * np.sin(cre * 7)) / SR)) * np.sin(np.pi * cre / .7) ** 2
x = put(x, .25 * band(creak, 400, 1800), .2); save('door', put(x, 1.2 * thud(75, .4), .95), .6)
t = T(.5); save('drawer', put(band(noise(.5), 300, 1600) * np.sin(np.pi * t / .5) ** 2 * .5, thud(120, .2, 25), .42), .5)
save('gear', put(put(bell(1150, .5, k=9), tick(3200), 0), .5 * bell(1720, .4, k=11), .05), .45)
x = np.zeros(1)
for i in range(6): x = put(x, put(tick(2300 + 90 * i, .05, 110), .4 * bell(900, .08, k=40), 0), i * .075)
save('ratchet', x, .45)
x = np.zeros(1)
for i in range(3): x = put(x, bell(294, 3.2, k=.9), i * 1.15)
save('chime', x, .5)
t = T(4.5); save('static', loop(band(noise(4.5), 500, 5200) * (.7 + .3 * np.sin(t * 5) * np.sin(t * 1.3)) + .12 * np.sin(2 * np.pi * (900 + 300 * np.sin(t * 1.1)) * t)), .22)
t = T(.8); dr = sum(np.roll(np.sin(2 * np.pi * (500 + 900 * i / 9) * t * (1 + t)) * np.exp(-t * 26), int(i * .06 * SR)) for i in range(9)); save('water', dr + .3 * band(noise(.8), 600, 3000) * np.exp(-t * 4), .4)
x = np.zeros(1)
for i, f in enumerate((523.3, 659.3, 784, 1046.5, 1318.5)): x = put(x, bell(f, 1.6, ((1, 1), (2, .3), (3, .1)), 2.2), i * .1)
save('success', x, .5)
x = np.zeros(1)
for i, f in enumerate((392, 370, 311)): x = put(x, bell(f / 2, 1.1, ((1, 1), (2, .5), (3, .2)), 3), i * .22)
save('fail', x, .45)
t = T(2.6); save('stone', (low(noise(2.6), 170) * 3 + band(noise(2.6), 200, 900) * .3 * (np.sin(t * 60) > .2)) * np.sin(np.pi * np.minimum(1, t / 2.6)) ** .6, .65)
t = T(2); save('ring', (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * (t % 2 < 1) * .5 * (1 - np.exp(-t * 60)), .22)
save('type', put(put(tick(2400, .05, 90), thud(180, .08, 50), 0), .4 * tick(1500, .05, 90), .045), .45)
save('ding', bell(2100, 1.2, k=3), .35)
t = T(9); save('wind', loop(low(noise(9), 420) * (1 + .7 * np.sin(2 * np.pi * t / 4.25) + .3 * np.sin(2 * np.pi * t / 1.7)) + .25 * band(noise(9), 500, 800) * (1 + np.sin(2 * np.pi * t / 4.25)) ** 2, .5), .5)
x = low(noise(7), 300) * .8
for _ in range(90): x = put(x, r.uniform(.5, 3.5) * tick(r.uniform(900, 3500), .03, 200), r.uniform(0, 6.8))[:len(x)]
save('fire', loop(x, .5), .35)
x = np.zeros(int(4 * SR))
for i in range(4): x = put(x, .8 * tick(2600 if i % 2 else 2000, .04, 150), i + .05)[:len(x)]; x = put(x, .35 * tick(3600, .03, 180), i + .42)[:len(x)]; x = put(x, .3 * tick(3300, .03, 180), i + .80)[:len(x)]
save('clocks', x, .3)
save('slam', put(thud(52, 1.1, 5) + .5 * low(noise(1.1), 400) * np.exp(-T(1.1) * 9), .4 * bell(180, 1.4, k=3), .02), .8)
save('coin', put(bell(1500, .5, k=8), tick(4000), 0), .3)

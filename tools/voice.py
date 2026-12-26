"""Records every spoken line and works out a mouth-shape track for lip-sync.

usage: python voice.py <supertonic model folder> <lines.json> <output folder> [threads]
lines.json (from tools/lines.js) is a list of {id, who, mood, text, radio?}.
Writes <id>.mp3 and lips.json, where each character of a track is one mouth
shape (0 closed, 1 slightly open, 2 wide, 3 ee, 4 oo) lasting 80 ms.
"""
import json, os, subprocess, sys
import numpy as np, sherpa_onnx as so

model, lines, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
threads = int(sys.argv[4]) if len(sys.argv) > 4 else 2
SPEAKER = dict(julie=(4, .98), kayla=(1, 1.06), emily=(3, 1.02), anthony=(6, 1.0), olivia=(2, 1.0), mariah=(0, 1.0))
p = lambda n: os.path.join(model, n)
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(
    p('duration_predictor.onnx'), p('text_encoder.onnx'), p('vector_estimator.onnx'), p('vocoder.onnx'),
    p('tts.json'), p('unicode_indexer.bin'), p('voice.bin')), num_threads=threads)))


def lips(x, sr, step=.08):
    n = int(sr * step)
    k = max(1, int(np.ceil(len(x) / n)))
    x = np.pad(x, (0, k * n - len(x)))
    level = np.array([np.sqrt((x[i * n:(i + 1) * n] ** 2).mean()) for i in range(k)])
    top = np.percentile(level, 92) + 1e-6
    track = []
    for i in range(k):
        q = level[i] / top
        if q < .13:
            track.append('0')
            continue
        s = np.abs(np.fft.rfft(x[i * n:(i + 1) * n] * np.hanning(n))) ** 2
        f = np.fft.rfftfreq(n, 1 / sr)
        low, mid, high = (s[(f >= a) & (f < b)].sum() for a, b in ((200, 900), (900, 2600), (2600, 9000)))
        t = low + mid + high + 1e-9
        if high / t > .45: track.append('3')       # s, sh, ee
        elif q < .38: track.append('1')
        elif mid / t < .10: track.append('4')      # oo, oh
        elif q > .8: track.append('2')             # ah
        elif mid / t > .38: track.append('3')
        else: track.append('1' if q < .55 else '2')
    return ''.join(track)


os.makedirs(out, exist_ok=True)
done = os.path.join(out, 'lips.json')
tracks = json.load(open(done)) if os.path.exists(done) else {}      # lines already recorded are kept
tracks = {l['id']: tracks[l['id']] for l in lines if l['id'] in tracks}
for l in lines:
    if l['id'] in tracks and os.path.exists(os.path.join(out, l['id'] + '.mp3')):
        continue
    sid, speed = SPEAKER[l['who']]
    a = tts.generate(l['text'], sid=sid, speed=speed)
    x, sr = np.array(a.samples, dtype=np.float32), a.sample_rate
    hot = np.where(np.abs(x) > .012)[0]
    x = x[max(0, hot[0] - int(.04 * sr)):hot[-1] + int(.12 * sr)]
    x = x * min(.9 / np.abs(x).max(), .105 / np.sqrt((x ** 2).mean()))
    x[-200:] *= np.linspace(1, 0, 200)
    chain = ['-af', 'highpass=f=420,lowpass=f=2700,aecho=0.8:0.6:60:0.25,volume=1.4'] if l.get('radio') else []
    tracks[l['id']] = lips(x, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', *chain,
                    '-c:a', 'libmp3lame', '-b:a', '64k', os.path.join(out, l['id'] + '.mp3')], input=x.tobytes(), check=True)
json.dump(tracks, open(done, 'w'))
print(len(tracks), 'lines recorded', flush=True)

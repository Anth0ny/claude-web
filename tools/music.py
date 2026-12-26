"""Original music for the game, written note by note and rendered with fluidsynth.
usage: python music.py <soundfont.sf2> <output folder>"""
import os, random, struct, subprocess, sys, tempfile
SF, OUT = sys.argv[1], sys.argv[2]
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def note(s):
    p = N[s[0]] + (s[1:2] == '#') - (s[1:2] == 'b'); return p + 12 * (int(s[-1]) + 1)

class Song:
    def __init__(self, bpm, seed=1): self.bpm, self.ev, self.pr, self.r = bpm, [], {}, random.Random(seed)
    def inst(self, ch, prog, vol=90, pan=64, rev=70): self.pr[ch] = (prog, vol, pan, rev)
    def n(self, ch, t, p, d, v=70):
        p = note(p) if isinstance(p, str) else p; t = max(0, t + self.r.uniform(-.012, .018)); v = max(1, min(127, int(v + self.r.uniform(-5, 5))))
        self.ev += [(t, 1, 0x90 | ch, p, v), (t + d * .97, 0, 0x80 | ch, p, 0)]
    def line(self, ch, t, text, v=70):
        """'D5:1 F5:.5 -:1' = notes and rests with lengths in beats"""
        for w in text.split():
            p, d = w.split(':'); d = float(d)
            if p != '-': self.n(ch, t, p, d, v)
            t += d
        return t
    def chord(self, ch, t, ps, d, v=55, roll=0):
        for i, p in enumerate(ps.split()): self.n(ch, t + i * roll, p, d - i * roll, v)
    def save(self, name, beats, fade=0):
        TPQ = 480; data = bytearray(b'\x00\xff\x51\x03' + struct.pack('>I', int(6e7 / self.bpm))[1:])
        for c, (p, vol, pan, rev) in self.pr.items(): data += bytes([0, 0xC0 | c, p, 0, 0xB0 | c, 7, vol, 0, 0xB0 | c, 10, pan, 0, 0xB0 | c, 91, rev])
        last = 0
        def vlq(x):
            b = [x & 127]
            while x > 127: x >>= 7; b.append(x & 127 | 128)
            return bytes(reversed(b))
        for t, _, s, a, v in sorted(self.ev): k = int(t * TPQ); data += vlq(max(0, k - last)) + bytes([s, a, v]); last = max(k, last)
        data += b'\x00\xff\x2f\x00'; mid = b'MThd' + struct.pack('>IHHH', 6, 0, 1, TPQ) + b'MTrk' + struct.pack('>I', len(data)) + data
        with tempfile.TemporaryDirectory() as d:
            m, w = d + '/a.mid', d + '/a.wav'; open(m, 'wb').write(mid)
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.7', '-r', '44100', '-o', 'synth.reverb.room-size=.8', '-o', 'synth.reverb.level=.7', '-F', w, SF, m], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            sec = beats * 60 / self.bpm
            # a loop: the reverb tail after the last bar is folded back over the start
            f = f'[0]atrim=0:{sec},asetpts=PTS-STARTPTS[a];[0]atrim={sec}:{sec + 4},asetpts=PTS-STARTPTS,apad=whole_dur={sec}[b];[a][b]amix=inputs=2:normalize=0,loudnorm=I=-19:TP=-2:LRA=9' if not fade else f'[0]loudnorm=I=-18:TP=-2,afade=t=out:st={sec}:d=3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-filter_complex', f, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', os.path.join(OUT, name + '.mp3')], check=True); print(name, round(sec), 's')

def theme():
    s = Song(88, 3); s.inst(0, 8, 96, 74, 90); s.inst(1, 48, 78, 50, 80); s.inst(2, 46, 84, 40, 90); s.inst(3, 43, 88, 64, 50); s.inst(4, 68, 84, 80, 80)
    P = [('D2', 'D3 A3 F4', 'D3 F3 A3'), ('Bb1', 'D3 Bb3 F4', 'D3 F3 Bb3'), ('G1', 'G3 Bb3 D4', 'D3 G3 Bb3'), ('A1', 'E3 A3 C#4', 'C#3 E3 A3'), ('D2', 'D3 A3 F4', 'D3 F3 A3'), ('F1', 'F3 A3 C4', 'C3 F3 A3'), ('E2', 'E3 G3 Bb3', 'D3 E3 Bb3'), ('A1', 'E3 G3 C#4', 'C#3 E3 G3')]
    A = 'D5:1.5 E5:.5 F5:1 A5:2 F5:1 G5:1.5 F5:.5 D5:1 E5:3 D5:1.5 E5:.5 F5:1 C6:2 A5:1 Bb5:1.5 G5:.5 E5:1 A5:3'
    B = 'F5:2 E5:1 D5:2 Bb4:1 D5:1.5 C#5:.5 D5:1 C#5:3 A4:1 D5:1 F5:1 A5:2 G5:1 Bb5:1 A5:1 G5:1 A5:3'
    for r in range(3):
        for i, (b, h, st) in enumerate(P):
            t = (r * 8 + i) * 3; s.n(3, t, b, 2.8, 62)
            for k, p in enumerate(h.split()): s.n(2, t + k, p, 2, 54); s.n(2, t + k + .5, note(p) + 12, 1, 40)
            if r: s.chord(1, t, st, 3, 46 + 8 * r)
    s.line(0, 0, A, 74); s.line(4, 24, B, 72); s.line(0, 48, A, 80); s.line(4, 48, B, 50); s.save('theme', 72)

def hall():
    s = Song(66, 5); s.inst(0, 0, 88, 58, 90); s.inst(1, 49, 66, 70, 90); s.inst(2, 11, 60, 84, 100); s.inst(3, 32, 74, 60, 40)
    P = [('G1', 'G3 Bb3 D4 A4'), ('Eb2', 'G3 Bb3 D4 F4'), ('C2', 'G3 Bb3 C4 Eb4'), ('D2', 'F#3 A3 C4 Eb4')] * 2 + [('Bb1', 'F3 A3 D4 F4'), ('Eb2', 'G3 Bb3 D4 G4'), ('A1', 'G3 A3 C4 Eb4'), ('D2', 'F#3 A3 C4 D4')] * 1 + [('G1', 'G3 Bb3 D4 A4'), ('Eb2', 'G3 Bb3 D4 F4'), ('C2', 'G3 Bb3 C4 Eb4'), ('D2', 'F#3 A3 C4 Eb4')]
    M = {0: 'A4:1 -:1 D5:1.5 Bb4:.5', 1: '-:2 F4:1 G4:1', 2: 'Eb5:2 D5:1 C5:1', 3: 'A4:3 -:1', 4: 'D5:1 -:.5 Eb5:.5 D5:1 Bb4:1', 6: 'C5:1 Eb5:1 G5:2', 7: 'F#5:2 Eb5:1 D5:1', 8: 'F5:2 D5:1 A4:1', 9: 'G4:1 Bb4:1 D5:2', 10: 'C5:1.5 Bb4:.5 A4:2', 11: 'D5:4', 12: 'A4:1 -:1 D5:1.5 Bb4:.5', 14: 'Eb5:2 C5:2', 15: 'F#4:4'}
    for i, (b, c) in enumerate(P):
        t = i * 4; s.n(3, t, b, 3.6, 62); s.chord(1, t, c, 4, 42); q = c.split(); [s.n(0, t + .5 + k * .75, q[k % 4], 1.6, 40) for k in range(4)]
        if i in M: s.line(0, t, M[i], 66)
        if i % 4 == 3: [s.n(2, t + 2 + k * .5, p, 2, 44) for k, p in enumerate(('A5', 'D6', 'F#6'))]
    s.save('hall', 64)

def library():
    s = Song(76, 7); s.inst(0, 6, 72, 48, 80); s.inst(1, 71, 88, 74, 90); s.inst(2, 42, 80, 60, 70); s.inst(3, 48, 56, 64, 90)
    P = [('A2', 'A3 C4 E4'), ('G2', 'G3 B3 E4'), ('F2', 'A3 C4 F4'), ('E2', 'G#3 B3 E4'), ('D2', 'A3 D4 F4'), ('A2', 'A3 C4 E4'), ('B2', 'A3 D4 F4'), ('E2', 'G#3 B3 D4')]
    M = ['E5:2 A4:1 C5:1 B4:3 -:1 C5:1 D5:1 E5:1 F5:1 E5:3 -:1 F5:2 E5:1 D5:1 E5:2 C5:2 D5:1 C5:1 B4:1 A4:1 G#4:4', 'A4:1 B4:1 C5:1 E5:1 G5:3 E5:1 F5:2 E5:1 C5:1 B4:4 A5:2 F5:1 D5:1 C5:1 E5:1 A5:2 F5:1 D5:1 B4:1 G#4:1 A4:4']
    for r in range(2):
        for i, (b, c) in enumerate(P):
            t = (r * 8 + i) * 4; s.n(2, t, b, 3.8, 56); q = c.split(); [s.n(0, t + k * .5, q[(0, 1, 2, 1, 2, 1, 2, 1)[k]], .5, 46) for k in range(8)]; s.chord(3, t, c, 4, 34)
        s.line(1, r * 32, M[r], 64)
    s.save('library', 64)

def lounge():
    s = Song(92, 9); s.inst(0, 11, 92, 76, 70); s.inst(1, 32, 98, 60, 30); s.inst(2, 0, 74, 48, 60); s.inst(9, 40, 62, 64, 40)
    P = [('D2 F2 A2 C3', 'F3 C4 E4'), ('G1 B1 D2 F2', 'F3 B3 E4'), ('C2 E2 G2 B2', 'E3 B3 D4'), ('A1 C#2 E2 G2', 'G3 C#4 Bb3'), ('D2 A2 F2 D2', 'F3 C4 E4'), ('E2 G2 Bb2 D3', 'G3 Bb3 D4'), ('A1 E2 A2 G2', 'G3 C#4 F4'), ('D2 A1 D2 C2', 'F3 A3 E4')]
    M = ['-:.5 A4:.5 C5:.67 E5:.33 D5:2 -:.5 B4:.5 D5:.67 F5:.33 E5:2 G5:.67 E5:.33 B4:1 D5:2 -:.5 Bb4:.5 C#5:.67 E5:.33 A5:2 F5:1.5 E5:.5 C5:1 A4:1 G4:.67 Bb4:.33 D5:1 E5:2 F5:.67 E5:.33 C#5:1 Bb4:2 A4:3 -:1', 'A5:1 F5:.67 E5:.33 D5:2 B5:1 F5:.67 E5:.33 D5:2 B4:.67 D5:.33 G5:1 E5:2 C#5:.67 E5:.33 G5:1 Bb5:2 A5:1.5 F5:.5 D5:2 D5:.67 E5:.33 G5:1 Bb5:2 A5:1 G5:.67 E5:.33 C#5:2 D5:3 -:1']
    for r in range(2):
        for i, (b, c) in enumerate(P):
            t = (r * 8 + i) * 4; [s.n(1, t + k, p, .9, 72) for k, p in enumerate(b.split())]; s.chord(2, t + .67, c, .4, 44); s.chord(2, t + 2.67, c, 1, 38)
            for k in range(4): s.n(9, t + k, 51, .2, 40); s.n(9, t + k + .67, 51, .2, 26) if k % 2 else 0; s.n(9, t + k, 44, .1, 34) if k % 2 else 0
        s.line(0, r * 32, M[r], 66)
    s.save('lounge', 64)

def dome():
    s = Song(56, 11); s.inst(0, 8, 84, 80, 120); s.inst(1, 89, 82, 60, 110); s.inst(2, 14, 50, 44, 120); s.inst(3, 52, 52, 64, 110)
    P = ['E3 B3 F#4 G4', 'C3 G3 E4 B4', 'A2 E3 C4 G4', 'B2 F#3 D4 A4', 'E3 B3 G4 D5', 'C3 G3 D4 F#4', 'A2 E3 B3 C4', 'B2 F#3 A3 E4']; H = [('B5', 'F#6', 'G6'), ('E6', 'B5'), ('G5', 'C6', 'E6'), ('D6', 'A5', 'F#5'), ('G6', 'E6', 'B5'), ('F#6', 'D6'), ('C6', 'B5', 'E5'), ('A5', 'E6')]
    for r in range(2):
        for i, c in enumerate(P):
            t = (r * 8 + i) * 4; s.chord(1, t, c, 4.3, 52)
            for k, p in enumerate(H[i]): s.n(0, t + (.5, 1.5, 2.75)[k] + .25 * r, p, 2, 56 - k * 6)
            if r: s.chord(3, t, ' '.join(c.split()[2:]), 4, 40)
            if i % 4 == 0: s.n(2, t, 'E4', 4, 34)
    s.save('dome', 64)

def workshop():
    s = Song(104, 13); s.inst(0, 45, 92, 54, 60); s.inst(1, 70, 84, 74, 60); s.inst(2, 9, 58, 84, 80); s.inst(9, 0, 74, 64, 40)
    P = [('C3', 'Eb4 G4'), ('G2', 'D4 G4'), ('Ab2', 'C4 Eb4'), ('G2', 'B3 F4'), ('C3', 'Eb4 G4'), ('F2', 'C4 Ab4'), ('D3', 'C4 F4'), ('G2', 'B3 D4')]
    M = 'C3:.5 -:.5 G3:.5 Eb3:.5 C4:1 -:1 B3:.5 -:.5 G3:1 D3:1 -:1 C4:.5 Bb3:.5 Ab3:.5 G3:.5 F3:1 -:1 G3:3 -:1 Eb4:.5 -:.5 D4:.5 C4:.5 G3:1 -:1 Ab3:1 C4:1 F4:1 -:1 Eb4:.5 D4:.5 C4:.5 B3:.5 D4:1 -:1 C4:.5 -:.5 G3:.5 -:.5 C3:1 -:1'
    for r in range(3):
        for i, (b, c) in enumerate(P):
            t = (r * 8 + i) * 4; s.n(0, t, b, .4, 74); s.chord(0, t + 1, c, .3, 52); s.n(0, t + 2, note(b) + 7, .4, 62); s.chord(0, t + 3, c, .3, 52)
            for k in range(4): s.n(9, t + k, 76 + (k % 2), .1, 40)
            if r == 1 and i % 2: s.line(2, t + 2, 'G5:.5 C6:.5 Eb6:1', 50)
        if r != 1: s.line(1, r * 32, M, 72)
    s.save('workshop', 96)

def danger():
    s = Song(126, 15); s.inst(0, 48, 92, 54, 60); s.inst(1, 43, 98, 64, 40); s.inst(2, 47, 96, 64, 80); s.inst(3, 60, 78, 78, 80); s.inst(9, 0, 66, 64, 50)
    P = ['D', 'D', 'Bb', 'A', 'D', 'F', 'G', 'A']; T = {'D': 'D3 A3 F4', 'Bb': 'D3 Bb3 F4', 'A': 'C#3 A3 E4', 'F': 'C3 A3 F4', 'G': 'D3 Bb3 G4'}; S = {0: 'D5:2 Eb5:2', 2: 'F5:3 E5:1', 3: 'C#5:4', 4: 'A5:2 G#5:1 A5:1', 5: 'C6:4', 6: 'Bb5:2 G5:2', 7: 'E5:2 C#5:2'}
    for r in range(3):
        for i, c in enumerate(P):
            t = (r * 8 + i) * 4; q = T[c].split(); [s.n(0, t + k * .5, q[(0, 1, 0, 2, 0, 1, 2, 1)[k]], .3, 66 + (k % 4 == 0) * 16) for k in range(8)]; s.n(1, t, c + '2', 1.8, 82); s.n(1, t + 2.5, c + '2', 1.2, 70); s.n(2, t, c + '2', 1, 78) if i % 2 == 0 else [s.n(2, t + 3 + k * .25, c + '2', .25, 54 + k * 8) for k in range(4)]
            [s.n(9, t + k, 76, .1, 50) for k in range(4)]
            if r and i in S: s.line(3, t, S[i], 60 + r * 8)
    s.save('danger', 96)

def finale():
    s = Song(80, 17); s.inst(0, 0, 90, 58, 80); s.inst(1, 48, 80, 60, 90); s.inst(2, 60, 74, 76, 90); s.inst(3, 8, 76, 84, 100); s.inst(4, 43, 84, 64, 50)
    P = [('D2', 'D3 A3 F#4'), ('B1', 'D3 B3 F#4'), ('G1', 'D3 B3 G4'), ('A1', 'E3 A3 C#4'), ('D2', 'D3 A3 F#4'), ('F#1', 'C#3 A3 F#4'), ('G1', 'D3 B3 G4'), ('A1', 'E3 A3 D4')]
    A = 'D5:1.5 E5:.5 F#5:1 A5:2 F#5:1 G5:1.5 F#5:.5 D5:1 E5:3 D5:1.5 E5:.5 F#5:1 C#6:2 A5:1 B5:1.5 G5:.5 E5:1 A5:3'; B = 'F#5:2 E5:1 D5:2 B4:1 D5:1.5 C#5:.5 D5:1 C#5:3 A4:1 D5:1 F#5:1 A5:2 G5:1 B5:1 A5:1 G5:1 D5:3'
    for r in range(3):
        for i, (b, c) in enumerate(P):
            t = (r * 8 + i) * 3; s.n(4, t, b, 2.8, 60); q = c.split(); [s.n(0, t + k * .5, note(q[(0, 1, 2, 1, 2, 1)[k]]), 1, 46) for k in range(6)]; s.chord(1, t, c, 3, 40 + 10 * r)
    s.line(3, 0, A, 74); s.line(2, 24, B, 66); s.line(3, 48, A, 74); s.line(2, 48, B, 60); s.chord(1, 72, 'D3 A3 D4 F#4', 3, 50); s.n(4, 72, 'D2', 3, 60); s.save('finale', 72)

os.makedirs(OUT, exist_ok=True)
for f in (theme, hall, library, lounge, dome, workshop, danger, finale): f()

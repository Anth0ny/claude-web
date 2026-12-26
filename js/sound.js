/* All sound is synthesised: a music-box waltz, effects and the piano. */
const Snd = {
  on: true, ac: null, out: null, timer: null,
  start() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume().catch(() => {}); return; }
    try { const AC = window.AudioContext || window.webkitAudioContext; this.ac = new AC(); this.out = this.ac.createGain(); this.out.gain.value = this.on ? 1 : 0; this.out.connect(this.ac.destination); this.music(); } catch (e) { this.ac = null; }
  },
  toggle() { this.on = !this.on; if (this.out) this.out.gain.setTargetAtTime(this.on ? 1 : 0, this.ac.currentTime, .05); return this.on; },
  tone(f, when, dur, type = 'triangle', vol = .1, to) {
    if (!this.ac) return; const t = this.ac.currentTime + when, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + .05);
  },
  midi: n => 440 * Math.pow(2, (n - 69) / 12),
  pluck(n, when, vol = .05, dur = 1.3) { this.tone(this.midi(n), when, dur, 'triangle', vol); this.tone(this.midi(n + 12), when, dur * .5, 'sine', vol * .35); },
  play(name) {
    if (!this.ac) return;
    const seq = (a, d, type, v) => a.forEach((n, i) => this.tone(this.midi(n), i * d, d * 2.4, type, v));
    ({
      tap: () => this.tone(520, 0, .06, 'triangle', .06), hover: () => 0, page: () => this.tone(240, 0, .1, 'triangle', .06, 420),
      clue: () => seq([69, 72, 76, 81], .1, 'triangle', .1), solve: () => seq([72, 76, 79, 84, 88], .09, 'triangle', .11), bad: () => { this.tone(180, 0, .22, 'sawtooth', .04, 110); },
      swap: () => this.tone(380, 0, .09, 'sine', .08, 560), pop: () => this.tone(620 + Math.random() * 260, 0, .14, 'sine', .1, 1200), turn: () => this.tone(300, 0, .07, 'square', .03, 220),
      pour: () => { for (let i = 0; i < 6; i++) this.tone(300 + i * 60 + Math.random() * 40, i * .06, .09, 'sine', .06); }, door: () => { this.tone(90, 0, .9, 'sawtooth', .06, 50); seq([57, 60, 64, 69], .16, 'triangle', .08); },
      win: () => seq([72, 76, 79, 84, 79, 84, 88, 91], .12, 'triangle', .11), wrong: () => seq([64, 60, 57, 52], .18, 'triangle', .1),
    }[name] || (() => 0))();
  },
  music() {
    const beat = .47, bass = [45, 45, 50, 45, 40, 40, 45, 40, 41, 48, 50, 45, 47, 40, 45, 45],
      ch = [[60, 64], [60, 64], [62, 65], [60, 64], [59, 62], [59, 62], [60, 64], [59, 62], [60, 65], [60, 64], [62, 65], [60, 64], [59, 65], [59, 62], [60, 64], [60, 64]],
      mel = [[76, 0, 75], [76, 0, 72], [74, 0, 73], [74, 0, 69], [71, 0, 72], [74, 0, 71], [72, 0, 69], [71, 68, 0], [77, 0, 76], [79, 0, 76], [77, 74, 0], [76, 72, 0], [74, 0, 71], [72, 0, 68], [69, 0, 0], [0, 0, 0]];
    let bar = 0, next = this.ac.currentTime + .3;
    const tick = () => {
      if (document.hidden) { next = Math.max(next, this.ac.currentTime + .3); return; }
      while (next < this.ac.currentTime + 1.6) {
        const w = Math.max(0, next - this.ac.currentTime), i = bar % 16;
        this.pluck(bass[i], w, .05, 1.2); for (const b of [1, 2]) ch[i].forEach(n => this.pluck(n, w + b * beat, .017, .5));
        if (bar % 32 < 16 || bar % 32 > 23) mel[i].forEach((n, b) => n && this.pluck(n, w + b * beat, .04));
        next += beat * 3; bar++;
      }
    };
    tick(); this.timer = setInterval(tick, 500);
  }
};

/* Music, voices and sound effects. Nothing plays until the player has clicked. */
'use strict';
const Sound = (() => {
  const vol = { music: .45, voice: 1, sfx: .7 };
  const cache = {}, loops = {};
  let track = null, trackName = '', ready = false, duck = 1, voice = null;
  const make = (src, loop) => { const a = new Audio(src); a.loop = !!loop; a.preload = 'auto'; return a; };
  const play = a => { try { const p = a.play(); if (p) p.catch(() => {}); } catch { /* blocked: the captions carry the game */ } };
  function fade(a, to, ms, stop) {
    const from = a.volume, t0 = performance.now(); clearInterval(a._f);
    a._f = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k === 1) { clearInterval(a._f); if (stop) a.pause(); } }, 40);
  }
  const level = () => vol.music * duck;
  return {
    vol,
    start() { ready = true; if (trackName) { const n = trackName; trackName = ''; this.music(n); } },
    music(name) {
      if (name === trackName) return;
      trackName = name; if (!ready) return;
      if (track) fade(track, 0, 1200, true);
      track = name ? make(`music/${name}.mp3`, true) : null;
      if (track) { track.volume = 0; play(track); fade(track, level(), 1600); }
    },
    amb(name) {
      if (!ready) { this._amb = name; return; }
      for (const k in loops) if (k !== name && !loops[k].paused) fade(loops[k], 0, 700, true);
      if (name) { const a = loops[name] ||= make(`sfx/${name}.mp3`, true); if (a.paused) { a.volume = 0; play(a); } fade(a, vol.sfx * .5, 900); }
    },
    refresh() { if (track) { clearInterval(track._f); track.volume = level(); } if (voice) voice.volume = vol.voice; for (const k in loops) if (!loops[k].paused) { clearInterval(loops[k]._f); loops[k].volume = vol.sfx * .5; } },
    duck(on) { duck = on ? .4 : 1; if (track) fade(track, level(), 300); },
    sfx(name, v = 1) { if (!ready || !vol.sfx) return; const a = (cache[name] ||= make(`sfx/${name}.mp3`)).cloneNode(); a.volume = Math.min(1, vol.sfx * v); play(a); return a; },
    /* Speaks a line. Resolves to a clock: seconds since the line began, or -1 when it has ended. */
    speak(id, seconds) {
      this.hush(); const t0 = performance.now(); let started = false, ended = false, a = null;
      if (id && ready) {
        a = voice = make(`voice/${id}.mp3`); a.volume = vol.voice;
        a.onplaying = () => { started = true; }; a.onended = () => { ended = true; }; play(a);
      }
      return () => {
        if (ended) return -1;
        if (started) return a.currentTime;
        const t = (performance.now() - t0) / 1000;            // no sound: keep time from the lip track
        return t > seconds ? -1 : a && t < 1.2 ? 0 : t;
      };
    },
    hush() { if (voice) { voice.pause(); voice.onended = voice.onplaying = null; voice = null; } },
  };
})();

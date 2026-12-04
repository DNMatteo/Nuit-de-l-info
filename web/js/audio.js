// Effets sonores : vrai "NOOT NOOT" de Pingu + sons synthétisés légers.
const Sfx = {
  ctx: null, muted: false, nootClip: null,
  audio() { const a = Sfx.ctx ??= new AudioContext(); if (a.state === 'suspended') a.resume(); return a; },
  tone(type, f0, f1, at, len, vol = .15, filter = 0) {
    if (Sfx.muted) return;
    try {
      const a = Sfx.audio(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .025); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      let out = o;
      if (filter) { out = a.createBiquadFilter(); out.type = 'bandpass'; out.frequency.value = filter; out.Q.value = 2.5; o.connect(out); }
      out.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + len + .05);
    } catch { /* audio indisponible */ }
  },
  nootSynth() {
    for (const [at, len] of [[0, .2], [.27, .42]]) {
      Sfx.tone('sawtooth', 290, 345, at, len, .5, 720);
      Sfx.tone('square', 292, 340, at, len, .25, 1250);
    }
  },
  noot() {
    if (Sfx.muted) return;
    try {
      if (!Sfx.nootClip) {
        Sfx.nootClip = new Audio('audio/noot.mp3');
        Sfx.nootClip.preload = 'auto';
      }
      Sfx.nootClip.currentTime = 0;
      Sfx.nootClip.volume = .9;
      const p = Sfx.nootClip.play();
      if (p) p.catch(() => Sfx.nootSynth());
    } catch {
      Sfx.nootSynth();
    }
  },
  pick() { Sfx.tone('sine', 520, 880, 0, .13); },
  cash() { Sfx.tone('triangle', 780, 780, 0, .09); Sfx.tone('triangle', 1170, 1170, .08, .2); },
  build() { [262, 330, 392, 523].forEach((f, i) => Sfx.tone('triangle', f, f, i * .1, .3)); },
  hiss() { for (let i = 0; i < 4; i++) Sfx.tone('sawtooth', 3800 + i * 500, 5200, i * .05, .12, .12, 4800); },
  bite() { Sfx.tone('square', 220, 60, 0, .3, .2); },
  bad() { Sfx.tone('triangle', 260, 150, 0, .3); },
};

// Préchargement du cri de Pingu dès le chargement de la page.
try {
  Sfx.nootClip = new Audio('audio/noot.mp3');
  Sfx.nootClip.preload = 'auto';
} catch { /* audio indisponible */ }

// Musique de fond : ambiance calme d'oasis au camp, rythme d'aventure dans le désert.
// Crédits (CC BY 4.0) : "Desert City" & "Ibn Al-Noor" — Kevin MacLeod (incompetech.com)
const Music = {
  on: true, started: false, tracks: null, timer: null, hStep: 0, hNext: 0,

  init() {
    if (Music.tracks) return;
    const make = (src, maxVol) => {
      const el = new Audio(src);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      return { el, maxVol };
    };
    Music.tracks = {
      camp: make('audio/camp.mp3', .36),
      desert: make('audio/desert.mp3', .32),
    };
  },

  start() {
    Music.started = true;
    try {
      Music.init();
      const key = World.scene === 'desert' ? 'desert' : 'camp';
      if (Music.on && !Sfx.muted && !document.hidden) {
        const t = Music.tracks[key];
        t.el.volume = Math.max(t.el.volume, .05);
        t.el.play().catch(() => {});
      }
      if (!Music.timer) {
        Music.timer = setInterval(Music.sync, 80);
        document.addEventListener('visibilitychange', Music.sync);
      }
    } catch { /* audio indisponible */ }
  },

  halluProfile() {
    const h = typeof Game !== 'undefined' && typeof S !== 'undefined' && S ? Game.activeHallu() : null;
    if (!h?.meta?.music) return null;
    const k = clamp(h.left / h.total, .15, 1), t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const mode = h.meta.music;
    if (mode === 'dream') return { mode, k, rate: 1 - (.13 + Math.sin(t * 1.6) * .05) * k, vol: 1 - .3 * k };
    if (mode === 'psy') return { mode, k, rate: 1 + (.22 + Math.sin(t * 3.4) * .09) * k, vol: 1 - .38 * k };
    if (mode === 'toxic') return { mode, k, rate: 1 - (.28 + Math.sin(t * 2.2) * .05) * k, vol: 1 - .55 * k };
    if (mode === 'nightmare') return { mode, k, rate: 1 - (.38 + Math.sin(t * 1.1) * .04) * k, vol: 1 - .75 * k };
    return null;
  },

  halluLayer(prof) { // nappe musicale adaptée à chaque hallucination
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now < Music.hNext) return;
    const s = Music.hStep++, k = prof.k;
    if (prof.mode === 'dream') {
      const notes = [293.66, 349.23, 440, 523.25, 659.25, 587.33];
      const f = notes[(s * 2 + (s >> 2)) % notes.length];
      Sfx.tone('sine', f, f * 1.03, 0, .9, .08 * k, 1200);
      Sfx.tone('triangle', f * .5, f * .49, .05, 1.1, .05 * k);
      Music.hNext = now + 480;
    } else if (prof.mode === 'psy') {
      const notes = [330, 415.3, 493.88, 622.25, 740, 554.37, 440];
      const f = notes[s % notes.length] * (s % 4 === 0 ? 1.5 : 1);
      Sfx.tone('triangle', f, f * .92, 0, .28, .09 * k, 1800);
      if (s % 2 === 0) Sfx.tone('sawtooth', f * .5, f * .54, .03, .22, .04 * k, 900);
      Music.hNext = now + 230;
    } else if (prof.mode === 'toxic') {
      const base = s % 4 < 2 ? 110 : 103.83;
      Sfx.tone('sawtooth', base, base * .95, 0, .65, .07 * k, 380);
      if (s % 3 === 0) Sfx.tone('square', 880 + (s % 5) * 170, 520, .06, .16, .04 * k, 1600);
      Music.hNext = now + 420;
    } else if (prof.mode === 'nightmare') {
      // battement de cœur sourd + dissonance angoissante
      Sfx.tone('sine', 72, 38, 0, .22, .22 * k);
      Sfx.tone('sine', 64, 34, .19, .24, .17 * k);
      if (s % 2 === 0) {
        const f = s % 4 === 0 ? 146.83 : 155.56;
        Sfx.tone('sawtooth', f, f * .96, .08, .7, .055 * k, 520);
        Sfx.tone('triangle', f * 1.414, f * 1.38, .12, .65, .045 * k, 800); // triton
      }
      Music.hNext = now + 680;
    }
  },

  sync() {
    if (!Music.tracks) return;
    if (Sfx.muted && Sfx.nootClip && !Sfx.nootClip.paused) {
      Sfx.nootClip.pause();
      Sfx.nootClip.currentTime = 0;
    }
    const active = Music.started && Music.on && !Sfx.muted && !document.hidden;
    const want = World.scene === 'desert' ? 'desert' : 'camp';
    const prof = active ? Music.halluProfile() : null;
    const step = active ? .025 : .09; // fondu enchaîné doux entre scènes, coupure rapide si muet

    if (active && prof) Music.halluLayer(prof);

    for (const [key, t] of Object.entries(Music.tracks)) {
      const target = active && key === want ? t.maxVol * (prof ? prof.vol : 1) : 0;
      const wantRate = prof ? clamp(prof.rate, .5, 1.5) : 1;
      try {
        if ('preservesPitch' in t.el) t.el.preservesPitch = !prof;
        t.el.playbackRate = t.el.playbackRate + (wantRate - t.el.playbackRate) * .25;
      } catch { /* navigateur ne supporte pas playbackRate */ }
      if (target > 0 && t.el.paused) {
        t.el.play().catch(() => {});
      }
      if (Math.abs(t.el.volume - target) <= step) {
        t.el.volume = target;
      } else {
        t.el.volume = Math.max(0, Math.min(1, t.el.volume + (t.el.volume < target ? step : -step)));
      }
      if (target === 0 && t.el.volume === 0 && !t.el.paused) {
        t.el.pause();
      }
    }
  },
};

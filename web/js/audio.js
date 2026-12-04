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
  on: true, started: false, tracks: null, timer: null,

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

  sync() {
    if (!Music.tracks) return;
    if (Sfx.muted && Sfx.nootClip && !Sfx.nootClip.paused) {
      Sfx.nootClip.pause();
      Sfx.nootClip.currentTime = 0;
    }
    const active = Music.started && Music.on && !Sfx.muted && !document.hidden;
    const want = World.scene === 'desert' ? 'desert' : 'camp';
    const step = active ? .025 : .09; // fondu enchaîné doux entre scènes, coupure rapide si muet

    for (const [key, t] of Object.entries(Music.tracks)) {
      const target = active && key === want ? t.maxVol : 0;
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

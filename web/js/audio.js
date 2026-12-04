// Sons synthétisés : aucun fichier audio à charger.
const Sfx = {
  ctx: null, muted: false,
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
  noot() { for (const [at, len] of [[0, .2], [.27, .42]]) { Sfx.tone('sawtooth', 290, 345, at, len, .5, 720); Sfx.tone('square', 292, 340, at, len, .25, 1250); } },
  pick() { Sfx.tone('sine', 520, 880, 0, .13); },
  cash() { Sfx.tone('triangle', 780, 780, 0, .09); Sfx.tone('triangle', 1170, 1170, .08, .2); },
  build() { [262, 330, 392, 523].forEach((f, i) => Sfx.tone('triangle', f, f, i * .1, .3)); },
  hiss() { for (let i = 0; i < 4; i++) Sfx.tone('sawtooth', 3800 + i * 500, 5200, i * .05, .12, .12, 4800); },
  bite() { Sfx.tone('square', 220, 60, 0, .3, .2); },
  bad() { Sfx.tone('triangle', 260, 150, 0, .3); },
};

// Musique de fond jouée en direct : calme au camp, rythmée dans le désert.
// Une mélodie = 4 mesures de 8 croches. Chiffre = degré de la gamme, point = silence.
const Music = {
  on: true, bus: null, next: 0, step: 0,
  SCALE: [0, 1, 4, 5, 7, 8, 10, 12], // ré hijaz, en demi-tons
  BASS: [0, 5, 1, 0],
  CAMP: ['7.654...5.421.0.2.4.542.121.0...', '0.2.4.546.5.4...7.6.5.4.24210...'],
  DESERT: ['00.12.1.4.210...44.56.5.45421.0.', '4.5.6.7.6.542...2.4.5.4.21.10...'],
  DRUM: 'D.T.DDT.',

  start() {
    if (Music.bus) return;
    try {
      const a = Sfx.audio(), echo = a.createDelay(), back = a.createGain();
      Music.bus = a.createGain(); Music.bus.gain.value = 1; Music.bus.connect(a.destination);
      echo.delayTime.value = .42; back.gain.value = .3;
      Music.bus.connect(echo); echo.connect(back); back.connect(echo); back.connect(a.destination);
      setInterval(Music.tick, 100);
    } catch { /* audio indisponible */ }
  },
  tick() {
    const now = Sfx.ctx.currentTime;
    if (!Music.on || Sfx.muted || document.hidden) { Music.next = 0; return; }
    if (Music.next < now) Music.next = now + .05;
    while (Music.next < now + .3) {
      const desert = World.scene === 'desert';
      Music.play(Music.step++, Music.next, desert);
      Music.next += desert ? .27 : .37;
    }
  },
  note(type, semi, at, len, vol, filter = 2000, slide = 1) {
    const a = Sfx.ctx, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(), hz = 146.83 * 2 ** (semi / 12);
    o.type = type; o.frequency.setValueAtTime(hz, at); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(hz * slide, at + len);
    f.frequency.value = filter;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .015); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(f); f.connect(g); g.connect(Music.bus); o.start(at); o.stop(at + len + .05);
  },
  play(step, at, desert) {
    const tunes = desert ? Music.DESERT : Music.CAMP, i = step % 32, bar = i >> 3, n = tunes[(step >> 6) % tunes.length][i];
    if (n !== '.') { const semi = Music.SCALE[+n] + 12; Music.note('triangle', semi, at, 1, .16); Music.note('sawtooth', semi, at, .35, .05, 1400); }
    if (i % 8 === 0) { Music.note('sine', Music.BASS[bar] - 12, at, 2.4, .22); if (!desert) Music.note('triangle', Music.BASS[bar] + 7, at, 2.8, .05, 700); }
    if (!desert && S.machines.length > 4 && i % 8 === 4) Music.note('sine', Music.BASS[bar] + 31, at, 1.4, .05); // l'oasis enrichit la musique
    if (desert) {
      const d = Music.DRUM[i % 8];
      if (d === 'D') Music.note('sine', -5, at, .22, .4, 2000, .5);
      if (d === 'T') Music.note('square', 38, at, .05, .05, 3500, .6);
    }
  },
};

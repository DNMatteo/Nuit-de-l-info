// Dessins du jeu (canvas). Chaque objet est dessiné avec ses pieds en (0, 0).
const TAU = Math.PI * 2;
const CYAN = '#5ff0d6';
const FONT = 'Bahnschrift, "DIN Alternate", "Trebuchet MS", sans-serif';

const el = (c, x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const ring = (c, x, y, a, b, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.stroke(); };
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const line = (c, s, w, ...p) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const shade = (c, w, h = w * .35, x = 6) => el(c, x, 0, w, h, 'rgba(70,35,30,.26)');
const seeded = s => () => { s = (s * 16807) % 2147483647; return (s & 0xfffffff) / 0x10000000; };

const Art = {
  // dir : 0 bas, 1 haut, 2 gauche, 3 droite
  scientist(c, dir, walk, sick, style = S?.style) {
    const s = Math.sin(walk), side = dir === 2 ? -1 : dir === 3 ? 1 : 0;
    const o = OUTFITS[style?.outfit] || OUTFITS.lab;
    const skin = (SKINS[style?.skin] || SKINS[2]).color;
    const scarf = (SCARVES[style?.scarf] || SCARVES[0]).color;
    const visor = (VISORS[style?.visor] || VISORS[0]).color;
    const hat = style?.hat || 'explorer';
    shade(c, 17, 6, 3);
    box(c, -8, -10 - Math.max(0, s) * 4, 6, 11, 2, o.legs);
    box(c, 2, -10 - Math.max(0, -s) * 4, 6, 11, 2, o.legs);
    c.translate(0, -Math.abs(s) * 2);
    if (o.cape && dir !== 1) poly(c, o.cape, -11, -33, 11, -33, 15, -5, -15, -5);
    if (side) box(c, side > 0 ? -16 : 7, -32, 9, 18, 3, o.pack);
    poly(c, sick ? '#dcebb5' : o.coat, -10, -33, 10, -33, 13, -7, -13, -7);
    if (o.cape && dir === 1) poly(c, o.cape, -12, -33, 12, -33, 15, -6, -15, -6);
    if (dir === 1) box(c, -8, -32, 16, 19, 4, o.pack);
    else if (!side) {
      if (o.belly) el(c, 0, -18, 7.5, 9.5, o.belly);
      else { line(c, o.line, 1.5, 0, -30, 0, -8); box(c, 4, -22, 4, 5, 1, o.trim); }
    }
    box(c, -14, -30 + s * 2, 5, 15, 2.5, o.sleeve);
    box(c, 9, -30 - s * 2, 5, 15, 2.5, o.sleeve);
    box(c, -8, -35, 16, 6, 3, scarf);
    el(c, side * 2, -42, 9, 9, skin);
    if (dir !== 1) {
      box(c, side * 5 - (side ? 4.5 : 7), -44, side ? 9 : 14, 5, 2.5, '#24414d');
      box(c, side * 5 - 3, -43, 4, 2, 1, visor);
    }
    if (hat === 'explorer') {
      el(c, 0, -47, 17, 6, '#d9b36c'); el(c, 0, -51, 9, 7, '#ebc983'); box(c, -9, -50, 18, 3, 1, '#8f4a36');
    } else if (hat === 'cap') {
      el(c, side, -48, 10, 6, scarf);
      if (dir !== 1) el(c, side * 6, -46, side ? 9 : 11, 3.2, '#24414d');
    } else if (hat === 'turban') {
      el(c, 0, -49, 12, 8, o.coat === '#24457d' ? '#24457d' : '#f0e6d2');
      box(c, -10, -49, 20, 3, 1.5, o.trim);
      if (dir !== 0) box(c, -6, -44, 5, 10, 2, o.coat === '#24457d' ? '#24457d' : '#f0e6d2');
    } else {
      el(c, side, -48, 9.5, 5.5, style?.outfit === 'pingu' ? '#22354a' : '#3a2b28');
      if (style?.outfit === 'pingu') { el(c, 0, -55, 2.5, 2.5, CYAN); line(c, '#8da3b5', 1.5, 0, -51, 0, -55); }
    }
  },

  penguin(c, dir, walk, broken, t, style = S?.nootStyle, level = S?.robot?.level || 1) {
    const body = NOOT_BODIES[style?.body] || NOOT_BODIES[0];
    const beak = (NOOT_BEAKS[style?.beak] || NOOT_BEAKS[0]).color;
    const led = (NOOT_LEDS[style?.led] || NOOT_LEDS[0]).color;
    const acc = level >= NOOT_CUSTOM_LEVEL ? (style?.acc || 'none') : 'none';
    const skin = level >= NOOT_CUSTOM_LEVEL ? (style?.skin || 'classic') : 'classic';
    const o = dir === 2 ? -4 : dir === 3 ? 4 : 0;
    const rusty = level <= 1;
    shade(c, 14, 5, 3);
    c.save();
    c.rotate(broken ? .9 : Math.sin(walk) * .13);
    // Niveau 6 : réacteur dorsal énergétique (derrière)
    if (level >= 6 && dir !== 1) {
      box(c, -15, -26, 6, 15, 2, '#3d5568'); box(c, 9, -26, 6, 15, 2, '#3d5568');
      const fl = 5 + Math.sin(t * 24) * 3;
      poly(c, '#5ff0d6', -14, -11, -10, -11, -12, -11 + fl); poly(c, '#5ff0d6', 10, -11, 14, -11, 12, -11 + fl);
    }
    if (skin === 'royal' && dir !== 1) poly(c, '#7c3eb8', -11, -26, 11, -26, 15, -2, -15, -2);
    el(c, -6, -1, 6, 3, beak); el(c, 6, -1, 6, 3, beak);
    el(c, -13, -16, 4, 10, rusty ? '#3b3738' : body.wing); el(c, 13, -16, 4, 10, rusty ? '#3b3738' : body.wing);
    el(c, 0, -18, 13, 18, rusty ? '#475059' : body.color);
    // Niveau 1 : robot tout cabossé / rouillé + étincelles !
    if (rusty) {
      el(c, -6, -14, 4, 3, '#8c5334'); el(c, 7, -23, 3.5, 2.5, '#7a462b');
      box(c, -9, -19, 6, 5, 1, '#6f7c85');
      line(c, '#1c2329', 1.4, -3, -29, 2, -24, -1, -20);
    }
    if (skin === 'royal' && dir === 1) { poly(c, '#7c3eb8', -12, -26, 12, -26, 15, -3, -15, -3); line(c, '#ffc04a', 2, -12, -25, 12, -25); }
    if (level >= 6 && dir === 1) {
      box(c, -9, -27, 18, 15, 4, '#2c4152'); box(c, -6, -24, 12, 8, 2, '#13252e'); el(c, 0, -20, 3, 3, CYAN);
      const fl = 6 + Math.sin(t * 24) * 3;
      poly(c, CYAN, -7, -12, -2, -12, -4.5, -12 + fl); poly(c, CYAN, 2, -12, 7, -12, 4.5, -12 + fl);
    }
    if (skin === 'explorer') box(c, dir === 3 ? -14 : 7, -20, 7, 10, 2, '#9e6238');
    if (skin === 'classic') {
      if (rusty) {
        line(c, '#8c6b54', 1.5, 0, -35, 5, -40, 3, -44); // antenne tordue
        el(c, 3, -45, 2.5, 2.5, Math.sin(t * 15) > .2 ? '#ffc04a' : '#703d2a');
      } else {
        line(c, '#8da3b5', 1.5, 0, -35, 0, -43);
        el(c, 0, -44, 2.5, 2.5, broken ? '#ff5a4d' : Math.sin(t * 4) > 0 ? led : '#2a8f80');
      }
    }
    if (dir !== 1) {
      el(c, o, -13, 8.5, 11, rusty ? '#d8d4c8' : '#f7f7f0');
      for (const k of [-4, 4]) { el(c, o + k, -26, 3.8, 4, '#f7f7f0'); el(c, o + k * .85, -26, 1.6, 2, '#111'); }
      if (skin === 'pirate') { line(c, '#15151a', 1.6, o - 9, -29, o + 8, -24); el(c, o + 4, -26, 4.2, 4, '#15151a'); }
      if (skin === 'cyber') { box(c, o - 8.5, -28.5, 17, 5, 2.5, '#142430'); box(c, o - 6.5, -27.2, 13, 2.2, 1, broken ? '#ff5a4d' : led); }
      poly(c, beak, o - 4, -23, o + 4, -23, o * 2, -17);
      box(c, o - 3, -11, 6, 3, 1, broken ? '#ff5a4d' : rusty ? '#ffc04a' : led);
      if (acc === 'bow') { poly(c, led, o, -19, o - 6, -22, o - 6, -16); poly(c, led, o, -19, o + 6, -22, o + 6, -16); el(c, o, -19, 2, 2, '#fff'); }
      if (acc === 'scarf' || skin === 'chef') { box(c, -9, -21, 18, 4.5, 2, skin === 'chef' ? '#e0483e' : led); box(c, o + 4, -18, 4, 8, 1.5, skin === 'chef' ? '#e0483e' : led); }
    } else if (acc === 'scarf' || skin === 'chef') box(c, -9, -21, 18, 4.5, 2, skin === 'chef' ? '#e0483e' : led);
    // Niveau 4+ : Bouclier énergétique sur l'aile gauche
    if (level >= 4) {
      poly(c, level >= 6 ? 'rgba(255,208,90,.85)' : 'rgba(95,240,214,.78)', -16, -24, -10, -22, -10, -10, -16, -6, -21, -11, -21, -21);
      line(c, '#fff', 1.4, -16, -22, -16, -9);
    }
    // Niveau 5+ : Épée plasma dans l'aile droite
    if (level >= 5) {
      line(c, '#ffc04a', 3, 14, -14, 17, -18);
      line(c, level >= 6 ? '#ffd24a' : CYAN, 3.2, 17, -18, 25, -34);
      line(c, '#fff', 1.3, 18, -19, 24, -32);
    }
    if (skin === 'explorer') { el(c, 0, -34, 15, 4.5, '#d9b36c'); el(c, 0, -38, 8.5, 5.5, '#ebc983'); box(c, -8, -37, 16, 2.5, 1, '#8f4a36'); }
    else if (skin === 'cyber') { ring(c, 0, -39, 10 + Math.sin(t * 4) * 1.5, 3.5, broken ? '#ff5a4d' : led, 2); }
    else if (skin === 'chef') { box(c, -8, -41, 16, 8, 2, '#fbf8ef'); el(c, -5, -43, 5.5, 5, '#fbf8ef'); el(c, 0, -45, 6, 5.5, '#fff'); el(c, 5, -43, 5.5, 5, '#fbf8ef'); }
    else if (skin === 'pirate') { poly(c, '#1e1b24', -14, -33, 14, -33, 9, -43, 0, -41, -9, -43); line(c, '#ffd24a', 1.8, -12, -34, 12, -34); el(c, 0, -38, 2.5, 2.5, '#fff'); }
    else if (skin === 'royal') { poly(c, '#ffc04a', -8, -34, 8, -34, 9, -43, 4, -38, 0, -45, -4, -38, -9, -43); el(c, 0, -37, 2.2, 2.2, led); }
    else if (acc === 'cap') { el(c, o * .4, -34, 9.5, 5, led); if (dir !== 1) el(c, o * 1.4, -32.5, o ? 8 : 10, 2.6, '#1a2c38'); }
    c.restore();
    if (rusty && !broken && Math.sin(t * 14) > .78) {
      line(c, '#ffd24a', 1.8, 4, -44, 9, -48); line(c, '#fff', 1.5, 2, -45, -2, -50);
    }
    if (broken) for (let i = 0; i < 3; i++) {
      const p = (t * .5 + i / 3) % 1;
      el(c, Math.sin(p * 5 + i) * 6, -20 - p * 34, 4 + p * 7, 4 + p * 7, `rgba(60,55,65,${.4 * (1 - p)})`);
    }
  },

  snake(c, s, t) {
    const k = SNAKES[s.type], alert = s.mode === 'warn' || s.mode === 'attack';
    if (k.ai === 'ambush' && !alert && s.mode !== 'tired') { // presque invisible sous le sable
      el(c, s.x, s.y, 15, 6, 'rgba(60,25,30,.22)'); el(c, s.x - 4, s.y - 2, 2, 2, '#ffe14a'); el(c, s.x + 4, s.y - 2, 2, 2, '#ffe14a');
      return;
    }
    c.lineCap = c.lineJoin = 'round';
    for (const [w, col] of [[11, 'rgba(60,25,35,.25)'], [8, k.color], [3, k.back]]) {
      c.strokeStyle = col; c.lineWidth = w * k.size; c.beginPath();
      for (const p of s.trail) c.lineTo(p.x, p.y + (w === 11 ? 4 * k.size : 0));
      c.stroke();
    }
    const z = k.size;
    if (k.ai === 'spit' && alert) el(c, s.x, s.y - 3, 15, 13, k.color);
    el(c, s.x, s.y, 7 * z, 6 * z, k.color);
    for (const e of [-2.5, 2.5]) el(c, s.x + e * z, s.y - 2 * z, 1.5 * z, 1.5 * z, '#ffe14a');
    if (k.ai === 'spit' && alert) el(c, s.x, s.y + 5, 3, 3, k.back);
    if (alert) {
      c.font = `800 32px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.fillStyle = '#d3271e';
      const y = s.y - 16 * z + Math.sin(t * 18) * 2;
      c.strokeText('!', s.x, y); c.fillText('!', s.x, y);
    }
  },

  // --- Nature ---
  tuft(c, x, y, col = '#4ea65f') { line(c, col, 2.5, x - 4, y - 9, x, y, x, y - 13); line(c, col, 2.5, x, y, x + 5, y - 10); },
  palm(c, t, k = 1) {
    c.scale(k, k); shade(c, 34, 12, 12);
    c.strokeStyle = '#8a5a3a'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -35, 8, -68); c.stroke();
    c.translate(8, -68);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + .2 + Math.sin(t + i) * .04, x = Math.cos(a) * 44, y = Math.sin(a) * 24;
      c.fillStyle = i % 2 ? '#2f9457' : '#46b267'; c.beginPath(); c.moveTo(0, 0);
      c.quadraticCurveTo(x * .5, y * .5 - 20, x, y + 10); c.quadraticCurveTo(x * .45, y * .5 - 2, 0, 0); c.fill();
    }
    el(c, 0, 2, 4, 4, '#b5652c'); el(c, 6, 4, 4, 4, '#cf7a35');
  },
  bush(c, k = 1, flower) {
    c.scale(k, k); shade(c, 17, 6);
    el(c, -8, -8, 11, 10, '#2c8752'); el(c, 8, -8, 11, 10, '#35975c'); el(c, 0, -14, 12, 11, '#4cb56d');
    if (flower) for (const [x, y] of [[-8, -11], [5, -17], [10, -7]]) el(c, x, y, 3, 3, flower);
  },
  rock(c, k, col = '#a8795a') {
    c.scale(k, k); shade(c, 34, 13, 10);
    poly(c, col, -32, -2, -26, -27, -5, -40, 20, -31, 32, -6, 18, 5, -18, 5);
    poly(c, 'rgba(255,225,180,.35)', -26, -27, -5, -40, 20, -31, 2, -22, -14, -18);
    poly(c, 'rgba(60,25,40,.2)', 2, -22, 20, -31, 32, -6, 18, 5, 4, 5);
  },
  cactus(c, full) {
    shade(c, 15, 5);
    box(c, -7, -44, 14, 45, 7, '#4b8f58'); box(c, -20, -33, 8, 20, 4, '#4b8f58'); box(c, -20, -20, 18, 8, 4, '#4b8f58');
    box(c, 12, -38, 8, 18, 4, '#3f7d4c'); box(c, 4, -27, 16, 8, 4, '#3f7d4c'); line(c, '#7dbb7c', 2, -2, -38, -2, -5);
    if (full) { el(c, 0, -46, 5, 6, '#e8456b'); el(c, -16, -35, 4, 5, '#e8456b'); el(c, 16, -40, 4, 5, '#e8456b'); }
  },
  herb(c, t, a = '#c78bff', b = '#fff') {
    shade(c, 12, 4);
    for (let i = -2; i < 3; i++) {
      c.strokeStyle = '#3d9a6c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0);
      c.quadraticCurveTo(i * 4, -12, i * 8 + Math.sin(t * 2 + i), -20 + Math.abs(i) * 4); c.stroke();
      el(c, i * 8, -21 + Math.abs(i) * 4, 4, 4, i % 2 ? b : a);
    }
  },
  fruit(c, type, t) {
    if (type === 'shroom') {
      shade(c, 16, 5);
      for (const [x, y, s] of [[-9, 0, .8], [9, 2, .75], [0, -2, 1.05]]) {
        box(c, x - 3 * s, y - 15 * s, 6 * s, 15 * s, 2, '#f0e6d8');
        el(c, x, y - 16 * s, 11 * s, 7 * s, '#b84dff');
        el(c, x - 4 * s, y - 18 * s, 2.2 * s, 2 * s, '#fff0b8');
        el(c, x + 4 * s, y - 15 * s, 2 * s, 2 * s, CYAN);
      }
      el(c, 0, -22 + Math.sin(t * 4) * 2, 3, 3, 'rgba(220,140,255,.7)');
      return;
    }
    if (type === 'nectar') {
      shade(c, 15, 5);
      el(c, 0, -9, 13, 10, '#c97830'); el(c, 0, -14, 10, 5, '#ffd24a');
      el(c, 0, -14, 7, 3, '#fff0a8');
      for (let i = 0; i < 3; i++) { const p = (t * .8 + i / 3) % 1; el(c, Math.sin(t * 3 + i) * 6, -18 - p * 12, 2.2, 2.2, `rgba(255,220,110,${1 - p})`); }
      return;
    }
    if (type === 'truffle') {
      shade(c, 14, 5);
      el(c, -6, -4, 7, 6, '#593b2a'); el(c, 6, -5, 8, 6.5, '#6e4730'); el(c, 0, -10, 6.5, 5.5, '#85583a');
      el(c, 2, -12, 2.5, 2.5, Math.sin(t * 5) > 0 ? '#ffd24a' : '#d074ff');
      return;
    }
    const [a, b] = { pepper: ['#ff4b2b', '#ffb02e'], melon: ['#35b98c', '#c9f29b'], star: ['#ffd84a', '#fff6c2'] }[type];
    shade(c, 18, 6); line(c, '#2f7d56', 4, -14, 0, 0, -12, 14, -2);
    for (const [x, y] of [[-11, -9], [10, -10], [0, -20]]) {
      if (type === 'star') { c.fillStyle = a; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10, k = i / 10 * TAU - TAU / 4 + Math.sin(t + x) * .15; c.lineTo(x + Math.cos(k) * r, y + Math.sin(k) * r); } c.fill(); el(c, x, y, 2.5, 2.5, b); }
      else if (type === 'melon') { el(c, x, y, 9, 8, a); line(c, b, 2, x - 3, y - 7, x - 3, y + 7); line(c, b, 2, x + 3, y - 7, x + 3, y + 7); }
      else { poly(c, a, x - 5, y - 6, x + 5, y - 6, x + 2, y + 10); el(c, x, y - 7, 4, 3, '#3d9a4c'); }
    }
  },
  spring(c, t, full) {
    el(c, 0, 0, 38, 20, '#a9804f'); el(c, 0, 0, 32, 16, full ? '#2aa5b5' : '#b98f5c');
    if (full) { el(c, -4, -2, 24, 10, '#4fd0d2'); const p = t % 1; ring(c, 0, -1, 26 * p, 12 * p, `rgba(255,255,255,${.7 * (1 - p)})`, 2); }
    Art.tuft(c, -34, 2); Art.tuft(c, 33, 4);
  },
  gem(c, id, t) {
    const g = GEMS[id].color;
    shade(c, 14, 5);
    poly(c, '#8a6150', -16, 2, -13, -9, 0, -13, 14, -8, 17, 2);
    poly(c, g, -9, -7, -6, -24, -1, -29, 4, -22, 4, -7); poly(c, g, 3, -6, 8, -17, 12, -5);
    poly(c, 'rgba(255,255,255,.5)', -6, -24, -1, -29, -1, -9, -5, -9);
    const p = (t * .7 + id.length * .3) % 1;
    if (p < .35) { const k = Math.sin(p / .35 * Math.PI) * 8; line(c, '#fff', 2, 5 - k, -27, 5 + k, -27); line(c, '#fff', 2, 5, -27 - k, 5, -27 + k); }
  },

  // --- Campement ---
  jeep(c, level = 0) { // la voiture change d'allure à chaque amélioration
    shade(c, 56, 20, 8);
    const r = level ? 16 : 12;
    if (level > 1) { box(c, -66, -34, 14, 22, 4, '#1c2c36'); el(c, -62, -23, 4, 7, CYAN); }
    if (level > 2) { line(c, '#e8eaf2', 4, -44, -2, 44, -2); for (const x of [-34, 32]) ring(c, x, -6, 20, 18, '#e8eaf2', 3); }
    for (const x of [-34, 32]) { el(c, x, -6, r, r, '#2d2733'); el(c, x, -6, r * .42, r * .42, level > 1 ? CYAN : '#a59a8d'); }
    box(c, -52, -36, 104, 29, 7, '#23907f'); box(c, -30, -62, 60, 30, 8, '#2bab97');
    box(c, -24, -57, 23, 19, 3, '#bdeee6'); box(c, 4, -57, 20, 19, 3, '#bdeee6');
    box(c, -34, -67, 66, 6, 2, '#6b4a3c'); box(c, -22, -77, 20, 11, 2, '#c9783f'); box(c, 2, -75, 22, 9, 2, '#8f4a36');
    el(c, 48, -25, 4, 5, '#ffe9a0'); line(c, '#174f49', 2, 2, -35, 2, -10);
  },
  computer(c, t, lv = 1) {
    shade(c, 62, 18); box(c, -64, -32, 128, 34, 5, lv >= 3 ? '#2c3d4f' : '#6e4b3b'); box(c, -64, -37, 128, 10, 4, lv >= 3 ? '#3f586e' : '#966a4e');
    box(c, -38, -92, 76, 50, 5, '#1c2c36'); box(c, -33, -87, 66, 40, 2, lv >= 3 ? '#182b4a' : '#0d4a4c');
    c.strokeStyle = lv >= 3 ? '#ffc04a' : CYAN; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 30; i++) c.lineTo(-29 + i * 2, -67 + Math.sin(i * .6 + t * 4) * 8 * Math.sin(i * .2));
    c.stroke();
    box(c, -62, -72, 20, 34, 3, '#1c2c36'); box(c, 42, -72, 20, 34, 3, '#1c2c36');
    for (let i = 0; i < 4; i++) {
      box(c, -58, -67 + i * 6, 12, 2.5, 1, (t * 3 + i | 0) % 3 ? '#ffc04a' : '#5a4a30');
      box(c, 46, -67 + i * 6, 12, 2.5, 1, (t * 2 + i | 0) % 3 ? CYAN : '#24554e');
    }
    if (lv >= 2) {
      box(c, -60, -96, 18, 22, 2, '#1c2c36'); box(c, -57, -93, 12, 16, 1, '#125e5c');
      line(c, '#8da3b5', 2, 52, -72, 52, -94); el(c, 52, -96, 4, 4, CYAN);
    }
    if (lv >= 3) {
      ring(c, 0, -104 + Math.sin(t * 3) * 2, 16, 5, '#ffc04a', 2);
      el(c, 0, -104 + Math.sin(t * 3) * 2, 5, 5, CYAN);
    }
    box(c, -6, -43, 12, 7, 1, '#1c2c36'); box(c, -24, -35, 48, 6, 2, '#d8d5ca');
  },
  bed(c, lv = 1) {
    shade(c, 40, 14); box(c, -38, -42, 76, 44, 6, lv >= 3 ? '#2c4a58' : '#7a5341'); box(c, -34, -46, 68, 42, 6, '#f3ead6');
    box(c, -8, -46, 42, 42, 6, lv >= 3 ? '#1f7a8c' : lv === 2 ? '#298a7a' : '#c85c41');
    box(c, 2, -46, 7, 42, 0, '#eec06b'); box(c, -30, -39, 18, 27, 6, '#fff');
    if (lv >= 2) { box(c, -26, -34, 10, 17, 4, '#d9f2ee'); line(c, '#ffc04a', 2, -8, -44, -8, -6); }
    if (lv >= 3) { ring(c, 0, -48, 34, 10, CYAN, 2.5); }
  },
  wardrobe(c, lv = 1) {
    shade(c, 28, 10);
    box(c, -26, -58, 52, 58, 5, lv >= 3 ? '#4d3a2c' : '#7a5341'); box(c, -22, -54, 44, 50, 3, lv >= 3 ? '#6b4f3a' : '#966a4e');
    box(c, -17, -49, 16, 34, 2, '#9ce8e0'); line(c, '#fff', 2, -14, -44, -6, -34);
    box(c, 3, -49, 15, 34, 2, '#825940'); el(c, 7, -32, 2, 2, '#eec06b');
    box(c, -28, -62, 56, 7, 3, lv >= 3 ? '#ffc04a' : '#634132');
    if (lv >= 2) { box(c, 24, -40, 8, 26, 2, '#5e6f7b'); el(c, 28, -36, 3, 3, CYAN); }
    if (lv >= 3) line(c, CYAN, 2.5, -20, -56, 20, -56);
  },
  dock(c, t, state = 'ready', lv = 1) {
    const col = state === 'broken' ? '#ff6a5c' : state === 'recover' ? '#6be88b' : state === 'away' ? '#ffc04a' : CYAN;
    el(c, 0, 0, 38, 19, lv >= 3 ? '#4d5d6b' : '#37505c'); el(c, 0, -3, 31, 15, '#1e3440');
    c.globalAlpha = .55 + Math.sin(t * (state === 'recover' ? 6 : 3)) * .35;
    ring(c, 0, -3, 22, 10, col, state === 'recover' ? 4 : 3);
    if (lv >= 2) ring(c, 0, -3, 29, 13, '#ffc04a', 1.8);
    c.globalAlpha = 1;
    c.font = `700 10px ${FONT}`; c.textAlign = 'center'; c.fillStyle = col; c.fillText('NOOT', 0, 0);
    box(c, 31, -48, 14, 48, 3, '#37505c'); box(c, 34, -43, 8, 16, 1.5, '#13252e');
    const h = state === 'recover' ? 4 + ((t * 10) % 10) : state === 'away' ? 5 : 13;
    box(c, 35, -28 - h, 6, h, 1, col);
    el(c, 38, -51, 3, 3, col);
    if (lv >= 3) { line(c, '#ffc04a', 3, -34, -4, -34, -52, 34, -52); el(c, 0, -52, 4, 4, CYAN); }
  },
  tentRoof(c, t, theme = TENT_THEMES.classic) { // toit complet de la tente quand le joueur est dehors
    const { x, y, w, h, door } = TENT;
    const hw = w / 2, top = -(h - 2) - 42, bot = 4, midY = top + (bot - top) * .46;
    const d0 = door[0] - (x + hw), d1 = door[1] - (x + hw);
    line(c, theme.pole, 2.5, -hw - 4, top + 12, -hw - 42, top + 58);
    line(c, theme.pole, 2.5, hw + 4, top + 12, hw + 42, top + 58);
    line(c, theme.pole, 2.5, -hw - 4, bot - 8, -hw - 36, bot + 18);
    line(c, theme.pole, 2.5, hw + 4, bot - 8, hw + 36, bot + 18);
    box(c, -hw - 10, top, w + 20, bot - top, 12, theme.a);
    c.save();
    c.beginPath(); c.roundRect(-hw - 10, top, w + 20, bot - top, 12); c.clip();
    for (let i = 0; i < w + 26; i += 28) {
      box(c, -hw - 10 + i, top, 28, bot - top, 0, (i / 28 | 0) % 2 ? theme.b : theme.a);
    }
    box(c, -hw - 10, top, w + 20, midY - top, 0, 'rgba(70,30,38,.16)');
    box(c, -hw - 10, midY, w + 20, bot - midY, 0, 'rgba(255,245,215,.08)');
    box(c, -hw - 10, bot - 28, w + 20, 28, 0, 'rgba(65,28,35,.22)');
    c.restore();
    box(c, -hw - 14, midY - 6, w + 28, 12, 6, theme.pole);
    line(c, 'rgba(255,255,255,.25)', 2, -hw - 10, midY - 2, hw + 10, midY - 2);
    el(c, -hw - 14, midY, 6, 6, theme.pole); el(c, hw + 14, midY, 6, 6, theme.pole);
    box(c, -hw - 12, bot - 6, w + 24, 9, 4, theme.pole);
    poly(c, '#1c1824', d0 + 6, bot + 2, d1 - 6, bot + 2, (d0 + d1) / 2, bot - 54);
    poly(c, theme.a, d0 - 6, bot + 2, d0 + 14, bot + 2, (d0 + d1) / 2 - 4, bot - 54);
    poly(c, theme.a, d1 + 6, bot + 2, d1 - 14, bot + 2, (d0 + d1) / 2 + 4, bot - 54);
    el(c, (d0 + d1) / 2, bot - 56, 6, 4, '#eec06b');
  },
  slot(c, t, ready) {
    c.setLineDash([9, 7]); c.lineDashOffset = -t * 8;
    ring(c, 0, -2, 48, 24, ready ? '#128374' : 'rgba(110,65,45,.55)', ready ? 4 : 2.5); c.setLineDash([]);
    line(c, '#8a5a3a', 4, 0, 2, 0, -26); box(c, -17, -42, 34, 20, 3, ready ? '#128374' : '#a5714c');
    line(c, '#fff', 3, -6, -32, 6, -32); line(c, '#fff', 3, 0, -38, 0, -26);
  },
  building(c, t, pct, leftSec) {
    c.setLineDash([8, 6]); c.lineDashOffset = -t * 14;
    ring(c, 0, -2, 48, 24, '#ffc04a', 3.5); c.setLineDash([]);
    shade(c, 36, 12);
    // échafaudage + caisse de chantier
    box(c, -30, -14, 60, 16, 4, '#51636b');
    box(c, -22, -28, 22, 16, 3, '#c9883c'); box(c, 4, -24, 18, 12, 3, '#8f5936');
    line(c, '#9a6b48', 4, -26, 0, -26, -56); line(c, '#9a6b48', 4, 26, 0, 26, -56);
    line(c, '#9a6b48', 3.5, -28, -46, 28, -46);
    line(c, '#b37e54', 2, -26, -12, 26, -46); line(c, '#b37e54', 2, 26, -12, -26, -46);
    // gyrophare ambre
    el(c, 0, -52, 6, 6, Math.sin(t * 7) > 0 ? '#ffc04a' : '#8a5822');
    // barre d'avancement + temps restant
    box(c, -28, -72, 56, 9, 4, '#10242b');
    box(c, -27, -71, 54 * clamp(pct, 0, 1), 7, 3, '#ffc04a');
    const sec = Math.max(0, Math.ceil(leftSec));
    const txt = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    c.font = `700 13px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#10242b'; c.lineWidth = 4;
    c.strokeText(txt, 0, -78); c.fillText(txt, 0, -78);
  },

  machines: {
    windmill(c, t) {
      shade(c, 26, 10); poly(c, '#eef1ec', -7, 0, 7, 0, 3, -104, -3, -104);
      for (let i = 0; i < 3; i++) { const a = t * 2.4 + i * TAU / 3, x = Math.cos(a), y = Math.sin(a); poly(c, '#fff', 0, -104, x * 18 - y * 6, -104 + y * 18 + x * 6, x * 50, -104 + y * 50); }
      el(c, 0, -104, 6, 6, '#ef6a4c');
    },
    geo(c, t) {
      shade(c, 46, 16); box(c, -42, -30, 84, 32, 6, '#c9603c'); box(c, -36, -24, 34, 12, 2, '#5b2430'); poly(c, '#e6e2d6', 6, -30, 34, -30, 28, -74, 12, -74); box(c, -34, -44, 24, 16, 4, '#e6e2d6');
      ring(c, -22, -36, 4 + Math.sin(t * 6) * 2, 4 + Math.sin(t * 6) * 2, '#c9603c', 2);
      for (let i = 0; i < 4; i++) { const p = (t * .4 + i / 4) % 1; el(c, 20 + Math.sin(p * 4 + i) * 8, -76 - p * 44, 7 + p * 11, 6 + p * 8, `rgba(255,255,255,${.6 * (1 - p)})`); }
    },
    biogen(c, t) {
      shade(c, 44, 15);
      box(c, -38, -18, 76, 20, 6, '#3b4f54');
      poly(c, '#c9883c', -36, -18, -20, -18, -16, -42, -42, -42); // trémie à nourriture
      el(c, -29, -43, 12, 4, '#5fa858');
      box(c, -18, -66, 44, 50, 12, '#2d5952');
      box(c, -12, -56, 32, 30, 6, '#1a3833');
      box(c, -10, -48, 28, 20, 4, '#6ec962');
      for (let i = 0; i < 4; i++) {
        const p = (t * .7 + i / 4) % 1;
        el(c, -4 + i * 6, -30 - p * 22, 2.5, 2.5, `rgba(210,255,170,${1 - p})`);
      }
      box(c, 24, -52, 12, 36, 4, '#8c6142');
      el(c, 4, -74, 14, 7, '#e6e2d6');
      el(c, 4, -84, 7, 7, Math.sin(t * 7) > 0 ? '#ffc04a' : CYAN);
      ring(c, 4, -84, 11 + Math.sin(t * 4) * 3, 5, 'rgba(95,240,214,.6)', 2);
    },
    reactor(c, t) {
      shade(c, 40, 15); box(c, -36, -16, 72, 18, 6, '#33425a'); poly(c, '#4a5d7a', -30, -16, 30, -16, 22, -28, -22, -28);
      const y = -58 + Math.sin(t * 2) * 4;
      poly(c, '#a774f0', 0, y - 34, 17, y - 6, 0, y + 24, -17, y - 6); poly(c, '#d9bcff', 0, y - 34, 0, y + 24, -17, y - 6);
      ring(c, 0, y, 30, 9, CYAN, 3); ring(c, 0, y, 24 + Math.sin(t * 3) * 6, 16, '#ff9af0', 2);
    },
    condenser(c, t) {
      shade(c, 34, 13); box(c, -24, -26, 48, 28, 6, '#d8dde0'); box(c, -24, -12, 48, 6, 0, '#2fc7ae');
      poly(c, '#73929b', -19, -26, 19, -26, 28, -92, -28, -92);
      for (let i = 1; i < 6; i++) line(c, '#b9dcdf', 2, -19 - i * 1.5, -26 - i * 11, 19 + i * 1.5, -26 - i * 11);
      el(c, 0, -92, 28, 8, '#eef6f5'); el(c, 0, -92, 20, 5, '#2a5a66');
      for (let i = 0; i < 3; i++) { const p = (t * .6 + i / 3) % 1; el(c, -12 + i * 12, -80 + p * 52, 3, 4, `rgba(150,245,255,${1 - p})`); }
    },
    solar(c, t) {
      for (const [x, y] of [[-26, -24], [26, 0]]) {
        c.save(); c.translate(x, y); shade(c, 32, 11); line(c, '#69757c', 6, 0, 0, 0, -25);
        poly(c, '#e8edee', -34, -18, 20, -18, 36, -55, -18, -55); poly(c, '#1c4f8c', -29, -21, 18, -21, 31, -52, -16, -52);
        for (let i = 1; i < 4; i++) line(c, '#79b5ea', 1.5, -29 + i * 12, -21, -16 + i * 12, -52);
        line(c, '#79b5ea', 1.5, -23, -36, 25, -36);
        const g = (t * .3 % 1) * 34; poly(c, 'rgba(255,255,255,.3)', -24 + g, -21, -18 + g, -21, -5 + g, -52, -11 + g, -52);
        c.restore();
      }
    },
    weather(c, t) {
      shade(c, 24, 9); box(c, -18, -20, 36, 21, 4, '#e8e6dc'); box(c, -12, -15, 14, 10, 1, '#145a5c'); line(c, '#8b979b', 5, 0, -20, 0, -100);
      for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3, x = Math.cos(a) * 20, y = -100 + Math.sin(a) * 6; line(c, '#566b73', 2, 0, -100, x, y); el(c, x, y, 5, 5, '#ef6a4c'); }
      c.translate(0, -62); c.rotate(-.5); el(c, 14, 0, 7, 17, '#f5f3ea'); el(c, 16, 0, 4, 12, '#b7c5c9');
    },
    greenhouse(c) {
      shade(c, 58, 20); box(c, -54, -14, 108, 18, 8, '#e1e6e2');
      c.fillStyle = 'rgba(160,240,220,.45)'; c.beginPath(); c.ellipse(0, -12, 50, 64, 0, Math.PI, TAU); c.fill();
      for (let i = -3; i < 4; i++) { c.save(); c.translate(i * 13, -13); Art.bush(c, .55, i % 2 ? '#ff6d5a' : '#ffd24a'); c.restore(); }
      c.strokeStyle = '#f5fffb'; c.lineWidth = 3;
      for (const k of [50, 25]) { c.beginPath(); c.ellipse(0, -12, k, 64, 0, Math.PI, TAU); c.stroke(); }
      line(c, '#f5fffb', 3, -43, -44, 43, -44); line(c, '#e26bff', 4, -22, -50, 22, -50);
    },
    sonic(c, t) {
      shade(c, 22, 8); box(c, -16, -12, 32, 14, 4, '#43515c'); poly(c, '#5e6f7b', -9, -12, 9, -12, 5, -76, -5, -76);
      el(c, 0, -80, 12, 12, '#ffb52e'); el(c, -2, -83, 5, 5, '#fff0b8');
      for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; ring(c, 0, -80, 14 + p * 46, 8 + p * 26, `rgba(255,181,46,${.6 * (1 - p)})`, 2.5); }
    },
    garden(c, t) {
      shade(c, 50, 18); box(c, -48, -16, 96, 20, 6, '#8a5f46'); box(c, -44, -19, 88, 12, 5, '#513b32');
      for (let i = -3; i < 4; i++) { c.save(); c.translate(i * 12, -11); c.scale(.85, .85); Art.herb(c, t + i); c.restore(); }
      const x = Math.sin(t) * 32, y = -66 + Math.sin(t * 2.3) * 5;
      box(c, x - 10, y, 20, 9, 4, '#f2f4ef'); el(c, x, y + 8, 3, 3, CYAN);
      for (const k of [-16, 16]) el(c, x + k, y - 1, 10 * Math.abs(Math.sin(t * 25)) + 2, 2, 'rgba(40,60,70,.6)');
    },
    pump(c, t) {
      el(c, 0, 8, 92, 42, '#b69059'); el(c, 0, 8, 84, 36, '#1d8fa3'); el(c, -6, 4, 70, 26, '#39bcc3');
      for (let i = 0; i < 3; i++) { const p = (t * .35 + i / 3) % 1; ring(c, 0, 6, 15 + 62 * p, 7 + 25 * p, `rgba(230,255,250,${.6 * (1 - p)})`, 2); }
      line(c, '#e9ebe4', 6, -24, 10, 0, -86, 24, 10); line(c, '#b5bfc0', 4, -16, -18, 16, -18); line(c, '#b5bfc0', 4, -9, -48, 9, -48);
      box(c, -5, -80 + Math.sin(t * 3) * 8, 10, 70, 3, '#ef8b3a');
    },
    server(c, t) {
      shade(c, 48, 16);
      for (let i = 0; i < 3; i++) {
        const x = -44 + i * 31; box(c, x, -78, 27, 80, 4, '#1d2c3b'); box(c, x, -82, 27, 9, 4, '#3d5568');
        for (let j = 0; j < 7; j++) { box(c, x + 4, -68 + j * 9, 13, 3, 1, '#375064'); el(c, x + 21, -66 + j * 9, 2, 2, Math.sin(t * 5 + i * 3 + j * 2) > 0 ? CYAN : '#e26bff'); }
      }
    },
    heart(c, t) {
      shade(c, 74, 26); el(c, 0, 0, 70, 28, '#cfd8d5'); el(c, 0, -5, 60, 22, '#1b4650'); ring(c, 0, -5, 46, 16, CYAN, 3);
      poly(c, '#e9eee8', -20, -2, 20, -2, 9, -70, 26, -104, 2, -88, -24, -108, -9, -68); line(c, CYAN, 4, 0, -6, 0, -84);
      for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 14 + i * 4.6; el(c, Math.cos(a) * r, -108 + Math.sin(a) * r * .5 + Math.sin(t * 1.5 + i) * 2, 21, 16, ['#28a886', '#4fd6a0', '#1f8f86'][i % 3]); }
      for (let i = 0; i < 9; i++) { const a = t * .5 + i * .7; el(c, Math.cos(a) * 68, -104 + Math.sin(a) * 32, 3, 3, i % 2 ? '#fff3a8' : CYAN); }
    },
  },

  // --- Sols ---
  sand(c, w, h, cols, rand) {
    c.fillStyle = cols[0]; c.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 70000; i++) {
      const x = rand() * w, y = rand() * h, r = 90 + rand() * 190;
      c.globalAlpha = .3; c.fillStyle = cols[1]; c.beginPath(); c.moveTo(x - r, y);
      c.quadraticCurveTo(x, y - r * .55, x + r, y); c.quadraticCurveTo(x + r * .2, y - r * .08, x - r, y); c.fill();
      c.globalAlpha = .22; c.fillStyle = cols[2]; c.beginPath(); c.moveTo(x - r, y);
      c.quadraticCurveTo(x + r * .2, y - r * .08, x + r, y); c.quadraticCurveTo(x + r * .1, y + r * .24, x - r, y); c.fill();
    }
    c.globalAlpha = .3; c.lineWidth = 2;
    for (let i = 0; i < w * h / 4200; i++) {
      const x = rand() * w, y = rand() * h, l = 14 + rand() * 34;
      c.strokeStyle = cols[rand() < .5 ? 1 : 2]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 6, x + l, y); c.stroke();
    }
    c.globalAlpha = 1;
  },
  blob(c, x, y, r, f, seed) {
    c.fillStyle = f; c.beginPath();
    for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = r * (1 + .09 * Math.sin(a * 3 + seed) + .06 * Math.sin(a * 7 + seed * 2)); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k * .72); }
    c.fill();
  },
};

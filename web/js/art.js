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
  scientist(c, dir, walk, sick) {
    const s = Math.sin(walk), side = dir === 2 ? -1 : dir === 3 ? 1 : 0;
    shade(c, 17, 6, 3);
    box(c, -8, -10 - Math.max(0, s) * 4, 6, 11, 2, '#3b3346');
    box(c, 2, -10 - Math.max(0, -s) * 4, 6, 11, 2, '#3b3346');
    c.translate(0, -Math.abs(s) * 2);
    if (side) box(c, side > 0 ? -16 : 7, -32, 9, 18, 3, '#b5563c');
    poly(c, sick ? '#dcebb5' : '#fbf8ef', -10, -33, 10, -33, 13, -7, -13, -7);
    if (dir === 1) box(c, -8, -32, 16, 19, 4, '#b5563c');
    else if (!side) { line(c, '#cfc9ba', 1.5, 0, -30, 0, -8); box(c, 4, -22, 4, 5, 1, '#3aa99a'); }
    box(c, -14, -30 + s * 2, 5, 15, 2.5, '#e9e4d6');
    box(c, 9, -30 - s * 2, 5, 15, 2.5, '#e9e4d6');
    box(c, -8, -35, 16, 6, 3, '#1f9c8c');
    el(c, side * 2, -42, 9, 9, '#c98a63');
    if (dir !== 1) {
      box(c, side * 5 - (side ? 4.5 : 7), -44, side ? 9 : 14, 5, 2.5, '#24414d');
      box(c, side * 5 - 3, -43, 4, 2, 1, CYAN);
    }
    el(c, 0, -47, 17, 6, '#d9b36c'); el(c, 0, -51, 9, 7, '#ebc983'); box(c, -9, -50, 18, 3, 1, '#8f4a36');
  },

  penguin(c, dir, walk, broken, t) {
    shade(c, 14, 5, 3);
    c.save();
    c.rotate(broken ? .9 : Math.sin(walk) * .13);
    el(c, -6, -1, 6, 3, '#ff9a2e'); el(c, 6, -1, 6, 3, '#ff9a2e');
    el(c, -13, -16, 4, 10, '#16222f'); el(c, 13, -16, 4, 10, '#16222f');
    el(c, 0, -18, 13, 18, '#22354a');
    line(c, '#8da3b5', 1.5, 0, -35, 0, -43);
    el(c, 0, -44, 2.5, 2.5, broken ? '#ff5a4d' : Math.sin(t * 4) > 0 ? CYAN : '#2a8f80');
    if (dir !== 1) {
      const o = dir === 2 ? -4 : dir === 3 ? 4 : 0;
      el(c, o, -13, 8.5, 11, '#f7f7f0');
      for (const k of [-4, 4]) { el(c, o + k, -26, 3.8, 4, '#f7f7f0'); el(c, o + k * .85, -26, 1.6, 2, '#111'); }
      poly(c, '#ff9a2e', o - 4, -23, o + 4, -23, o * 2, -17);
      box(c, o - 3, -11, 6, 3, 1, broken ? '#ff5a4d' : '#2fc7ae');
    }
    c.restore();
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
  computer(c, t) {
    shade(c, 62, 18); box(c, -64, -32, 128, 34, 5, '#6e4b3b'); box(c, -64, -37, 128, 10, 4, '#966a4e');
    box(c, -38, -92, 76, 50, 5, '#1c2c36'); box(c, -33, -87, 66, 40, 2, '#0d4a4c');
    c.strokeStyle = CYAN; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 30; i++) c.lineTo(-29 + i * 2, -67 + Math.sin(i * .6 + t * 4) * 8 * Math.sin(i * .2));
    c.stroke();
    box(c, -62, -72, 20, 34, 3, '#1c2c36'); box(c, 42, -72, 20, 34, 3, '#1c2c36');
    for (let i = 0; i < 4; i++) {
      box(c, -58, -67 + i * 6, 12, 2.5, 1, (t * 3 + i | 0) % 3 ? '#ffc04a' : '#5a4a30');
      box(c, 46, -67 + i * 6, 12, 2.5, 1, (t * 2 + i | 0) % 3 ? CYAN : '#24554e');
    }
    box(c, -6, -43, 12, 7, 1, '#1c2c36'); box(c, -24, -35, 48, 6, 2, '#d8d5ca');
  },
  bed(c) {
    shade(c, 40, 14); box(c, -38, -42, 76, 44, 6, '#7a5341'); box(c, -34, -46, 68, 42, 6, '#f3ead6');
    box(c, -8, -46, 42, 42, 6, '#c85c41'); box(c, 2, -46, 7, 42, 0, '#eec06b'); box(c, -30, -39, 18, 27, 6, '#fff');
  },
  dock(c, t, on) {
    const col = on ? CYAN : '#ffc04a';
    el(c, 0, 0, 36, 18, '#37505c'); el(c, 0, -3, 30, 14, '#1e3440');
    c.globalAlpha = .6 + Math.sin(t * 3) * .4; ring(c, 0, -3, 22, 10, col, 3); c.globalAlpha = 1;
    box(c, 30, -44, 12, 44, 3, '#37505c'); box(c, 33, -39, 6, 13, 1, col);
  },
  slot(c, t, ready) {
    c.setLineDash([9, 7]); c.lineDashOffset = -t * 8;
    ring(c, 0, -2, 48, 24, ready ? '#128374' : 'rgba(110,65,45,.55)', ready ? 4 : 2.5); c.setLineDash([]);
    line(c, '#8a5a3a', 4, 0, 2, 0, -26); box(c, -17, -42, 34, 20, 3, ready ? '#128374' : '#a5714c');
    line(c, '#fff', 3, -6, -32, 6, -32); line(c, '#fff', 3, 0, -38, 0, -26);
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

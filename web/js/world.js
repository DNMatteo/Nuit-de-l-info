// Monde jouable vu de dessus : déplacement, campement, expéditions, serpents.
const TENT = { x: 540, y: 250, w: 520, h: 360, door: [735, 865] };
const JEEP = { x: 800, y: 1010 };

const World = {
  cv: null, c: null, scene: 'camp', w: 1600, h: 1100, t: 0, hour: DAY_START,
  cam: { x: 800, y: 500, s: 1, vw: 1, vh: 1 },
  me: { x: 800, y: 480, dir: 0, walk: 0 },
  bot: { x: 850, y: 490, dir: 0, walk: 0, path: [], repath: 0, following: false, leaving: null },
  keys: {}, mouse: { sx: 0, sy: 0, seen: false }, path: [], wantTo: null, solids: [], props: [], nodes: [], snakes: [], shots: [], floats: [],
  ground: null, bubble: null, run: null, invuln: 0, shake: 0, snap: true, roof: 0,

  init(cv) {
    World.cv = cv; World.c = cv.getContext('2d');
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = innerWidth * d; cv.height = innerHeight * d; };
    addEventListener('resize', size); size();
    addEventListener('pointermove', e => { World.mouse.sx = e.clientX; World.mouse.sy = e.clientY; World.mouse.seen = true; });
    cv.addEventListener('pointerdown', e => {
      if (UI.blocked()) return;
      const { cam, me } = World;
      const x = e.clientX / innerWidth * cam.vw + cam.x - cam.vw / 2, y = e.clientY / innerHeight * cam.vh + cam.y - cam.vh / 2;
      const hit = World.targets().map(o => [Math.hypot(o.x - x, o.y - 25 - y), o]).sort((a, b) => a[0] - b[0])[0];
      const o = hit && hit[0] < 60 ? hit[1] : null;
      World.wantTo = o?.id ?? null;
      World.path = World.findPath(me.x, me.y, o ? o.x : x, o ? o.y + 10 : y);
    });
  },

  // --- Collisions et chemins ---
  blocked(x, y, p = 10) {
    if (x < 28 || y < 48 || x > World.w - 28 || y > World.h - 18) return true;
    return World.solids.some(s => s.r
      ? (x - s.x) ** 2 + ((y - s.y) * 1.5) ** 2 < (s.r + p) ** 2
      : x > s.x - p && x < s.x + s.w + p && y > s.y - p && y < s.y + s.h + p);
  },
  resolve(e, p = 10) { // repousse hors des obstacles : glisse le long des murs et évite tout blocage
    for (let pass = 0; pass < 3; pass++) {
      e.x = clamp(e.x, 28, World.w - 28);
      e.y = clamp(e.y, 48, World.h - 18);
      for (const s of World.solids) {
        if (s.r) {
          const ux = e.x - s.x, uy = (e.y - s.y) * 1.5, d = Math.hypot(ux, uy), min = s.r + p;
          if (d < min) {
            if (d < .001) e.y += min / 1.5;
            else { const k = (min - d) / d; e.x += ux * k; e.y += uy * k / 1.5; }
          }
        } else {
          const cx = clamp(e.x, s.x, s.x + s.w), cy = clamp(e.y, s.y, s.y + s.h);
          const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy);
          if (d < p) {
            if (d > .001) { const k = (p - d) / d; e.x += dx * k; e.y += dy * k; }
            else {
              const dl = e.x - s.x, dr = s.x + s.w - e.x, dt = e.y - s.y, db = s.y + s.h - e.y;
              const m = Math.min(dl, dr, dt, db);
              if (m === dl) e.x = s.x - p; else if (m === dr) e.x = s.x + s.w + p;
              else if (m === dt) e.y = s.y - p; else e.y = s.y + s.h + p;
            }
          }
        }
      }
    }
  },
  move(e, dx, dy) {
    const ox = e.x, oy = e.y;
    e.x += dx; e.y += dy;
    World.resolve(e, 10);
    return Math.hypot(e.x - ox, e.y - oy) > .05;
  },
  clearLine(ax, ay, bx, by, p = 11) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 10);
    for (let i = 1; i <= n; i++) if (World.blocked(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, p)) return false;
    return true;
  },
  findPath(ax, ay, bx, by) { // parcours en largeur, puis lissage en lignes droites
    const C = 32, nx = Math.ceil(World.w / C), ny = Math.ceil(World.h / C), from = new Int32Array(nx * ny).fill(-1);
    const mid = i => ({ x: (i % nx + .5) * C, y: ((i / nx | 0) + .5) * C });
    let start = clamp(ay / C | 0, 0, ny - 1) * nx + clamp(ax / C | 0, 0, nx - 1);
    if (World.blocked(mid(start).x, mid(start).y, 11)) {
      let bestS = start, bestSD = Infinity;
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        const cx = clamp((ax / C | 0) + ox, 0, nx - 1), cy = clamp((ay / C | 0) + oy, 0, ny - 1), idx = cy * nx + cx, m = mid(idx);
        if (!World.blocked(m.x, m.y, 11)) { const d = Math.hypot(m.x - ax, m.y - ay); if (d < bestSD) { bestSD = d; bestS = idx; } }
      }
      start = bestS;
    }
    const queue = [start];
    from[start] = start;
    let best = start, bestD = Infinity;
    for (let k = 0; k < queue.length; k++) {
      const i = queue[k], p = mid(i), d = Math.hypot(p.x - bx, p.y - by), x = i % nx;
      if (d < bestD) { bestD = d; best = i; }
      for (const j of [x > 0 ? i - 1 : -1, x < nx - 1 ? i + 1 : -1, i - nx, i + nx]) {
        if (j < 0 || j >= nx * ny || from[j] >= 0) continue;
        const m = mid(j);
        if (!World.blocked(m.x, m.y, 11)) { from[j] = i; queue.push(j); }
      }
    }
    const raw = [], out = [];
    for (let i = best; i !== start; i = from[i]) raw.unshift(mid(i));
    if (!World.blocked(bx, by, 10) && bestD < C * 1.5) raw.push({ x: bx, y: by });
    let cur = { x: ax, y: ay };
    while (raw.length) {
      let k = raw.length - 1;
      while (k > 0 && !World.clearLine(cur.x, cur.y, raw[k].x, raw[k].y)) k--;
      cur = raw[k]; out.push(cur); raw.splice(0, k + 1);
    }
    return out;
  },

  // --- Campement ---
  newCanvas(w, h) { const g = document.createElement('canvas'); g.width = w; g.height = h; return g; },
  inTent() {
    if (World.scene !== 'camp') return false;
    const { x, y, w, h } = TENT, { me } = World;
    return me.x > x && me.x < x + w && me.y > y && me.y < y + h - 4;
  },
  enterCamp() {
    Object.assign(World, { scene: 'camp', w: 1600, h: 1100, run: null, nodes: [], snakes: [], shots: [], floats: [], path: [], wantTo: null, hour: S.hour, snap: true, invuln: 0, shake: 0 });
    Object.assign(World.me, { x: 800, y: 480, dir: 0 });
    Object.assign(World.bot, { leaving: null, path: [], repath: 0, following: false }, (S.robot.broken || S.robot.recover > 0) ? { x: 970, y: 382, dir: 0, walk: 0 } : { x: 850, y: 490 });
    World.roof = World.inTent() ? 0 : 1;
    World.buildCamp();
  },
  buildCamp() { // le sol verdit autour de chaque machine installée
    const { x, y, w, h, door } = TENT, r = seeded(42), g = World.newCanvas(World.w, World.h), c = g.getContext('2d'), n = S.machines.length;
    const mRad = { pump: 68, heart: 52, greenhouse: 44, garden: 44, geo: 34, server: 34, biogen: 34, reactor: 34, condenser: 28, solar: 28, windmill: 18, weather: 18, sonic: 18 };
    World.solids = [
      { x, y: y - 6, w, h: 46 }, { x, y, w: 12, h }, { x: x + w - 12, y, w: 12, h },
      { x, y: y + h - 10, w: door[0] - x, h: 10 }, { x: door[1], y: y + h - 10, w: x + w - door[1], h: 10 },
      { x: 740, y: 315, w: 120, h: 30 }, { x: 590, y: 355, w: 70, h: 40 }, { x: 581, y: 522, w: 48, h: 24 },
      { x: JEEP.x - 50, y: JEEP.y - 30, w: 100, h: 30 },
    ];
    for (const id of S.machines) World.solids.push({ x: MACHINES[id].pos[0], y: MACHINES[id].pos[1], r: mRad[id] || 32 });

    Art.sand(c, World.w, World.h, ['#e6bd80', '#f1d09a', '#cb9a5d'], r);
    c.strokeStyle = 'rgba(190,135,80,.35)'; c.lineCap = 'round'; c.lineWidth = 46;
    c.beginPath(); c.moveTo(800, 600); c.quadraticCurveTo(780, 800, 800, 1100); c.stroke();

    const spots = S.machines.map(id => [...MACHINES[id].pos, id === 'heart' ? 430 : 130 + n * 15]);
    if (n > 3) spots.push([800, 720, 90 + n * 18]);
    for (const [grow, col] of [[22, '#c5a862'], [0, '#93b763'], [-40, '#6fa95a']]) spots.forEach((s, i) => Art.blob(c, s[0], s[1], s[2] + grow, col, i));

    World.props = [];
    for (const [px, py, k] of [[180, 250, 1.3], [1440, 240, 1], [130, 900, 1], [1470, 930, 1.4]]) {
      World.props.push({ x: px, y: py, d: c => Art.rock(c, k) });
      World.solids.push({ x: px, y: py, r: 24 * k });
    }
    for (const s of spots) {
      for (let i = 0; i < s[2] * .5; i++) {
        const a = r() * TAU, d = Math.sqrt(r()) * s[2] * .9;
        Art.tuft(c, s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d * .7, r() > .5 ? '#4e9452' : '#8cc46a');
      }
      for (let i = 0; i < 7; i++) {
        const a = r() * TAU, d = (.6 + r() * .35) * s[2], px = s[0] + Math.cos(a) * d, py = s[1] + Math.sin(a) * d * .7;
        const k = .75 + r() * .4, palm = i < 3, flower = ['#ffd24a', '#ff7d8f', '#fff'][r() * 3 | 0];
        const onTent = px > x - 60 && px < x + w + 60 && py > y - 60 && py < y + h + (palm ? 110 : 30);
        const onPath = Math.abs(px - 800) < 80 && py > 600;
        const onSlot = Object.values(MACHINES).some(m => Math.hypot(px - m.pos[0], py - m.pos[1]) < 90);
        if (onTent || onPath || onSlot || py < 60 || py > World.h - 20 || px < 40 || px > World.w - 40) continue;
        World.props.push({ x: px, y: py, d: c => palm ? Art.palm(c, World.t, k) : Art.bush(c, k, flower) });
        if (palm) World.solids.push({ x: px, y: py, r: 8 });
      }
    }

    // plancher et tapis de la tente (personnalisables)
    const fl = TENT_FLOORS[S?.tent?.floor || 0] || TENT_FLOORS[0];
    const rg = TENT_RUGS[S?.tent?.rug || 0] || TENT_RUGS[0];
    box(c, x - 10, y + 12, w + 34, h + 8, 14, 'rgba(70,35,30,.25)'); box(c, x, y, w, h, 8, fl.base);
    for (let i = 0; i < 9; i++) box(c, x + 10, y + 12 + i * 38, w - 20, 36, 2, i % 2 ? fl.a : fl.b);
    box(c, 690, 440, 220, 118, 8, rg.a); box(c, 700, 450, 200, 98, 4, rg.b); box(c, 712, 462, 176, 74, 2, rg.c);
    for (let i = 0; i < 4; i++) poly(c, rg.d, 734 + i * 44, 476, 750 + i * 44, 499, 734 + i * 44, 522, 718 + i * 44, 499);
    World.ground = g;
  },

  // --- Désert ---
  enterDesert() {
    const z = ZONES[S.out.zone], r = Math.random, w = 2600, h = 1900, home = { x: w / 2, y: h - 170 };
    Object.assign(World, { scene: 'desert', w, h, home, hour: DAY_START, path: [], wantTo: null, props: [], nodes: [], snakes: [], shots: [], floats: [], snap: true, invuln: 0,
      run: { time: 0, bag: [], used: 0, met: false, warned: false }, solids: [{ x: home.x - 50, y: home.y - 30, w: 100, h: 30 }] });
    Object.assign(World.me, { x: home.x, y: home.y + 42, dir: 1 });
    const place = (minDist, gap) => { // position libre, à minDist au moins de la jeep
      let p;
      for (let i = 0; i < 200; i++) {
        p = { x: 100 + r() * (w - 200), y: 110 + r() * (h - 200) };
        if (Math.hypot(p.x - home.x, p.y - home.y) > minDist && !World.solids.some(s => Math.hypot((s.x + (s.w || 0) / 2) - p.x, (s.y + (s.h || 0) / 2) - p.y) < (s.r || 50) + gap)) break;
      }
      return p;
    };
    for (let i = 0; i < 34; i++) {
      const p = place(200, 90), k = .7 + r() * 1.5, col = z.rock;
      World.solids.push({ ...p, r: 24 * k }); World.props.push({ ...p, d: c => Art.rock(c, k, col) });
    }
    for (const type in z.nodes) for (let i = 0; i < z.nodes[type]; i++) {
      const n = { ...place(260, 60), type, left: NODES[type].charges, prog: 0 };
      // plus on s'éloigne, plus les pierres sont rares
      if (type === 'gem') n.gem = Game.randomGem(S.out.zone, Math.hypot(n.x - home.x, n.y - home.y) / 1900);
      World.nodes.push(n); World.solids.push({ x: n.x, y: n.y, r: type === 'spring' ? 30 : 10, node: n });
    }
    for (const type of S.out.snakes) World.snakes.push({ ...place(480, 30), type, mode: 'wander', a: r() * TAU, timer: 0, trail: [] });
    const m = S.robot.mission;
    World.botHere = !!m && m.zone === S.out.zone;
    if (World.botHere) Object.assign(World.bot, place(420, 40), { leaving: null, path: [], repath: 0, following: false, a: 0 });
    World.ground = World.newCanvas(w, h);
    Art.sand(World.ground.getContext('2d'), w, h, z.sand, seeded(1 + (r() * 1e6 | 0)));
  },

  // --- Interactions ---
  targets() {
    if (World.scene === 'desert') return [{ id: 'home', ...World.home, r: 105, label: 'Rentrer au camp' }];
    const l = [{ id: 'jeep', ...JEEP, r: 105, label: 'Partir en expédition' }];
    if (World.inTent()) {
      const dockLabel = S.robot.mission
        ? 'Socle de Noot (en mission)'
        : S.robot.recover > 0
          ? `Socle de Noot (${Math.ceil(S.robot.recover)} s)`
          : S.robot.broken ? 'Réparer Noot' : 'Socle de Noot';
      l.push(
        { id: 'computer', x: 800, y: 345, r: 105, label: "Utiliser l'ordinateur" },
        { id: 'bed', x: 625, y: 385, r: 90, label: S.acted ? 'Dormir' : 'Se reposer' },
        { id: 'wardrobe', x: 605, y: 540, r: 80, label: 'Personnaliser' },
        { id: 'dock', x: 970, y: 395, r: 90, label: dockLabel },
      );
    }
    for (const id of Game.machineIds()) {
      const b = S.building?.[id];
      const label = Game.has(id)
        ? MACHINES[id].name
        : b ? `Chantier : ${MACHINES[id].name}` : `Installer : ${MACHINES[id].name}`;
      l.push({ id: 'm:' + id, x: MACHINES[id].pos[0], y: MACHINES[id].pos[1], r: id === 'pump' ? 105 : 88, label });
    }
    return l;
  },
  near() {
    const { x, y } = World.me;
    return World.targets().map(o => [Math.hypot(o.x - x, o.y - y) / o.r, o]).filter(o => o[0] < 1).sort((a, b) => a[0] - b[0])[0]?.[1];
  },
  say(text, sec = 2.6) { World.bubble = { text, until: World.t + sec }; },
  float(text, color = '#fff') { World.floats.push({ x: World.me.x, y: World.me.y - 62 - World.floats.length * 20, text, color, t: 0 }); },
  robotLeaves() {
    const b = World.bot;
    Sfx.noot(); World.say('NOOT NOOT !');
    b.leaving = World.findPath(b.x, b.y, 900, World.h - 25); b.wait = 1.1; b.dir = 0;
  },
  botVisible() { return World.scene === 'desert' ? World.botHere : !S.robot.mission || !!World.bot.leaving; },

  // --- Simulation ---
  face(e, dx, dy) { e.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; },
  go(e, p, v, dt) { // avance vers p, renvoie true à l'arrivée
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
    if (d < v * dt + 2) return true;
    e.x += dx / d * v * dt; e.y += dy / d * v * dt; e.walk += dt * 13; World.face(e, dx, dy);
    return false;
  },
  update(dt) {
    World.t += dt;
    if (World.scene === 'camp') {
      World.hour = Math.abs(S.hour - World.hour) < .1 ? S.hour : World.hour + (S.hour - World.hour) * Math.min(1, dt * 1.6);
      const wantRoof = World.inTent() ? 0 : 1;
      World.roof += (wantRoof - World.roof) * Math.min(1, dt * 7);
      if (Math.abs(wantRoof - World.roof) < .01) World.roof = wantRoof;
    }
    if (S && $('title').hidden) {
      Game.tickEffects(dt);
      if (S.me.effects?.burn && World.scene === 'desert') S.me.water = Math.max(0, S.me.water - dt * .9);
      if (Game.tickRobot(dt)) {
        if (World.scene === 'camp') { Sfx.noot(); World.say('Noot noot !'); }
        UI.toast('Noot a récupéré sur son socle et est prêt !');
        Game.save();
      }
      const beforeLv = Game.campLevel();
      const finished = Game.tickBuilding(dt);
      if (finished.length) {
        if (World.scene === 'camp') World.buildCamp();
        Sfx.build();
        for (const id of finished) {
          UI.toast(S.off.includes(id)
            ? `${MACHINES[id].name} terminée (${MACHINES[id].fuel ? 'manque de ressources' : "manque d'énergie"}, éteinte).`
            : `${MACHINES[id].name} : construction terminée !`, S.off.includes(id) ? 'bad' : '');
          if (id === 'heart') {
            S.won = true;
            setTimeout(() => UI.modal(`<h2>L'oasis est vivante</h2><p>En ${S.day} jours, ta tente perdue dans le sable est devenue un refuge qui vit tout seul. Noot est très fier.</p><div class="btns">${btn('close', "Profiter de l'oasis", '', 'main')}${btn('new', 'Nouvelle partie')}</div>`, false) || (UI.closable = true), 1200);
          }
        }
        if (Game.campLevel() > beforeLv) setTimeout(UI.levelUp, 1200);
        Game.save();
      }
    }
    const free = !UI.blocked();
    if (free) {
      World.updatePlayer(dt);
      if (S && $('title').hidden && !S.over) {
        const empty = S.me.food <= 0 || S.me.water <= 0;
        if (empty) {
          if (Game.ensureClearIfStarving()) UI.toast('Le ciel se dégage : tu peux partir chercher des vivres !');
          if (S.me.starve == null) {
            S.me.starve = STARVE_TIMER;
            Sfx.bad();
            UI.toast(S.me.water <= 0 && S.me.food <= 0 ? 'Urgence ! Mange et bois dans les 120 s !' : S.me.water <= 0 ? 'Déshydraté ! Bois dans les 120 s !' : 'Affamé ! Mange dans les 120 s !', 'bad');
          }
          S.me.starve = Math.max(0, S.me.starve - dt);
          if (S.me.starve <= 0) {
            S.me.health = 0;
            S.over = S.me.water <= 0 && S.me.food <= 0 ? 'Tu es mort de faim et de soif.' : S.me.water <= 0 ? 'Tu es mort de soif.' : 'Tu es mort de faim.';
            World.run = null; UI.gameOver(); return;
          }
        } else if (S.me.starve != null) {
          S.me.starve = null;
        }
      }
    }
    if (World.scene === 'camp') World.updateBot(dt); else if (free && World.run) World.updateDesert(dt);
    World.floats = World.floats.filter(f => (f.t += dt) < 1.4);
  },
  updatePlayer(dt) {
    const { me, keys: k, cam, mouse } = World;
    const held = a => {
      const c = Settings.keys[a];
      if (k[c]) return true;
      if ((c === 'ShiftLeft' || c === 'ShiftRight') && (k.ShiftLeft || k.ShiftRight)) return true;
      const fb = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[a];
      return !!(fb && k[fb] && !Object.values(Settings.keys).includes(fb));
    };
    const up = held('up'), down = held('down'), left = held('left'), right = held('right');
    let dx = (right ? 1 : 0) - (left ? 1 : 0), dy = (down ? 1 : 0) - (up ? 1 : 0);
    const steering = Settings.mouseSteer && up && !down && !left && !right && mouse.seen;
    if (steering) {
      const wx = mouse.sx / innerWidth * cam.vw + cam.x - cam.vw / 2;
      const wy = mouse.sy / innerHeight * cam.vh + cam.y - cam.vh / 2;
      const mx = wx - me.x, my = wy - me.y;
      if (Math.hypot(mx, my) > 16) { dx = mx; dy = my; } else { dx = 0; dy = 0; }
    }
    const run = held('run') && S.me.water > 0;
    const v = (run ? 300 : 195) * Game.speed();
    const hInfo = Game.activeHallu(), inv = hInfo?.meta?.invert;
    if (dx || dy || steering) {
      if (inv === 'full') { dx = -dx; dy = -dy; }
      else if (inv === 'x') { dx = -dx; }
      World.path = []; World.wantTo = null;
    }
    else if (World.path.length) {
      dx = World.path[0].x - me.x; dy = World.path[0].y - me.y;
      if (Math.hypot(dx, dy) < v * dt + 3) { World.path.shift(); dx = dy = 0; }
    }
    if (dx || dy) {
      const d = Math.hypot(dx, dy);
      let vx = dx / d, vy = dy / d;
      if (S.me.effects?.drunk) {
        const sway = Math.sin(World.t * 4.5) * .42;
        const nx = vx * Math.cos(sway) - vy * Math.sin(sway), ny = vx * Math.sin(sway) + vy * Math.cos(sway);
        vx = nx; vy = ny;
      }
      World.face(me, vx, vy);
      if (!World.move(me, vx * v * dt, vy * v * dt)) World.path = [];
      me.walk += dt * (run ? 19 : 12);
      if (run && World.scene === 'desert') S.me.water = Math.max(0, S.me.water - dt * (Game.today().type === 'heat' ? 4 : 2.5));
    } else if (!World.path.length) me.walk = 0;
    if (World.wantTo && !World.path.length) {
      const id = World.wantTo;
      World.wantTo = null;
      if (World.near()?.id === id) UI.interact(id);
    }
  },
  updateBot(dt) {
    const b = World.bot, me = World.me;
    if (b.leaving) {
      if ((b.wait -= dt) > 0) return;
      if (!b.leaving.length) b.leaving = null; else if (World.go(b, b.leaving[0], 190, dt)) b.leaving.shift();
      return;
    }
    if (S.robot.mission || S.robot.broken) return;
    if (S.robot.recover > 0) { Object.assign(b, { x: 970, y: 382, dir: 0, walk: 0, path: [], following: false }); return; }
    const dist = Math.hypot(b.x - me.x, b.y - me.y);
    if (dist > 78) b.following = true;
    else if (dist < 58) { b.following = false; b.path = []; }
    if (!b.following) { b.walk = 0; return; }
    const speed = clamp(160 + (dist - 60) * 1.2, 175, 290);
    if (World.clearLine(b.x, b.y, me.x, me.y, 10)) {
      b.path = [];
      const dx = me.x - b.x, dy = me.y - b.y;
      World.face(b, dx, dy);
      World.move(b, dx / dist * speed * dt, dy / dist * speed * dt);
      b.walk += dt * 12;
      return;
    }
    b.repath -= dt;
    if (b.repath <= 0 || !b.path.length) {
      b.path = World.findPath(b.x, b.y, me.x, me.y);
      b.repath = .28;
    }
    if (b.path.length) {
      const target = b.path[0], dx = target.x - b.x, dy = target.y - b.y, d = Math.hypot(dx, dy);
      if (d < speed * dt + 6) { b.path.shift(); return; }
      World.face(b, dx, dy);
      if (!World.move(b, dx / d * speed * dt, dy / d * speed * dt)) b.repath = 0;
      b.walk += dt * 12;
    } else b.walk = 0;
  },
  updateDesert(dt) {
    const { run: r, me } = World;
    r.time += dt; World.hour = DAY_START + r.time / EXPEDITION_SECONDS * (DAY_END - DAY_START);
    S.me.water = Math.max(0, S.me.water - dt * (Game.today().type === 'heat' ? .75 : .45));
    S.me.food = Math.max(0, S.me.food - dt * .3);
    World.invuln -= dt; World.shake = Math.max(0, World.shake - dt);
    if (World.hour > 17.5 && !r.warned) { r.warned = true; UI.toast('Le soleil se couche : rentre à la jeep !', 'bad'); Sfx.bad(); }
    if (World.hour >= DAY_END) return UI.endExpedition(true);
    World.gather(dt);
    for (const s of World.snakes) if (World.updateSnake(s, dt)) return UI.endExpedition(false);
    if (World.updateShots(dt)) return UI.endExpedition(false);
    if (World.botHere) {
      const b = World.bot;
      b.a += rnd(-1, 1) * dt * 4;
      const nx = b.x + Math.cos(b.a) * 60 * dt, ny = b.y + Math.sin(b.a) * 60 * dt;
      if (World.blocked(nx, ny)) b.a += 2; else { World.face(b, nx - b.x, ny - b.y); b.x = nx; b.y = ny; b.walk += dt * 9; }
      if (!r.met && Math.hypot(b.x - me.x, b.y - me.y) < 130) { r.met = true; Sfx.noot(); World.say('Noot noot !'); }
    }
  },
  gather(dt) { // récolte automatique quand on est à côté
    const { run: r, me } = World;
    let n = null, best = 62;
    for (const o of World.nodes) { const d = Math.hypot(o.x - me.x, o.y - me.y); if (o.left && d < best) { best = d; n = o; } }
    for (const o of World.nodes) if (o !== n) { o.prog = 0; o.full = false; }
    if (!n) return;
    const t = NODES[n.type];
    if (r.used + t.slots > Game.bagSize()) { if (!n.full) { n.full = true; World.float('Sac plein', '#ffd24a'); } return; }
    if ((n.prog += dt / t.time) < 1) return;
    n.prog = 0; n.left--; r.used += t.slots;
    const got = t.n + (['water', 'food'].includes(t.give) ? ZONES[S.out.zone].rich : 0);
    r.bag.push(n.gem ? { gem: n.gem } : { give: t.give, n: got });
    World.float(n.gem ? GEMS[n.gem].name : `${t.name} +${got}`, n.gem ? GEMS[n.gem].color : '#fff');
    Sfx.pick();
    if (!n.left && !t.stays) World.solids = World.solids.filter(s => s.node !== n);
  },
  hit(type) { // renvoie true si le joueur succombe
    World.invuln = 1.5; World.shake = .35;
    const p = Game.bite(type);
    if (p) {
      World.float(POISONS[p].name + ' !', '#ff8a78');
      const h = SNAKES[type].hallu;
      if (h) World.float(SIDE_EFFECTS[h.id].name + ' !', SIDE_EFFECTS[h.id].color);
      Sfx.bite();
    } else World.float('Attaque bloquée', CYAN);
    return !!S.over;
  },
  updateShots(dt) { // crachats de cobra
    const { me } = World;
    let dead = false;
    World.shots = World.shots.filter(s => {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if ((s.life -= dt) < 0 || World.blocked(s.x, s.y, 2)) return false;
      if (World.invuln > 0 || Math.hypot(s.x - me.x, s.y - me.y + 14) > 20) return true;
      dead = World.hit(s.type) || dead;
      return false;
    });
    return dead;
  },
  updateSnake(s, dt) { // repos -> alerte -> attaque -> fatigue. Réglages dans SNAKES (data.js)
    const { me, home } = World, k = SNAKES[s.type], d = Math.hypot(s.x - me.x, s.y - me.y), toMe = Math.atan2(me.y - s.y, me.x - s.x);
    const safe = Math.hypot(me.x - home.x, me.y - home.y) < 170, tire = () => { s.mode = 'tired'; s.timer = k.rest; };
    let v = k.ai === 'ambush' ? 0 : 45, dead = false;
    s.timer -= dt;
    if (s.mode === 'wander') {
      if (s.timer < 0) { s.timer = 1 + Math.random() * 2; s.a += rnd(-1.2, 1.2); }
      if (d < k.sight && !safe) { s.mode = 'warn'; s.timer = k.warn; Sfx.hiss(); }
    } else if (s.mode === 'warn') {
      v = 0;
      if (s.timer < 0) {
        s.a = toMe;
        if (k.ai === 'spit') {
          World.shots.push({ x: s.x, y: s.y - 8, vx: Math.cos(toMe) * k.speed, vy: Math.sin(toMe) * k.speed, life: 1.4, type: s.type });
          tire(); s.a += Math.PI;
        } else { s.mode = 'attack'; s.timer = k.attack; }
      }
    } else if (s.mode === 'attack') {
      v = k.speed;
      if (k.ai === 'chase') s.a = toMe;
      if (s.timer < 0 || safe) tire();
      if (d < 18 + 6 * k.size && World.invuln <= 0) { dead = World.hit(s.type); tire(); s.a += Math.PI; }
    } else { v = k.ai === 'ambush' ? 0 : 60; if (s.timer < 0) { s.mode = 'wander'; s.timer = 1; } }
    const a = s.a + (s.mode === 'attack' && k.ai !== 'chase' ? 0 : Math.sin(World.t * 9) * .45), nx = s.x + Math.cos(a) * v * dt, ny = s.y + Math.sin(a) * v * dt;
    if (!World.blocked(nx, ny, 6)) { s.x = nx; s.y = ny; }
    else if (s.mode === 'attack' && k.ai === 'dash') tire(); // assommé contre un rocher
    else s.a += 1.9;
    const l = s.trail.at(-1);
    if (!l || Math.hypot(l.x - s.x, l.y - s.y) > 4 * k.size) s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 13) s.trail.shift();
    return dead;
  },

  // --- Rendu ---
  draw() {
    const { c, cam, cv, me, bot } = World;
    cam.s = Math.max(cv.width / 1250, cv.height / 720); cam.vw = cv.width / cam.s; cam.vh = cv.height / cam.s;
    const f = World.snap ? 1 : .12;
    World.snap = false;
    cam.x = clamp(cam.x + (me.x - cam.x) * f, cam.vw / 2, World.w - cam.vw / 2);
    cam.y = clamp(cam.y + (me.y - 25 - cam.y) * f, cam.vh / 2, World.h - cam.vh / 2);
    const jolt = World.shake ? 5 : 0;
    const fx = S?.me?.effects || {};
    const hObj = Game.activeHallu(), hId = hObj?.id, hPow = hObj ? hObj.left / hObj.total : 0;
    const drunk = fx.drunk ? fx.drunk.left / fx.drunk.total : 0;
    const swayAmp = hId === 'truffle_trip' ? 18 : hId === 'venom_nightmare' ? 16 : hId === 'venom_mirror' ? 11 : hId === 'hallucination' ? 13 : 0;
    const swayX = (hPow ? Math.sin(World.t * (hId === 'truffle_trip' ? 3.8 : 2.6)) * swayAmp * hPow : 0) + (drunk ? Math.sin(World.t * 2.1) * 10 * drunk : 0);
    const swayY = (hPow ? Math.cos(World.t * (hId === 'venom_nightmare' ? 3.2 : 2.2)) * (swayAmp * .7) * hPow : 0) + (drunk ? Math.cos(World.t * 1.8) * 7 * drunk : 0);
    if (cv.style) {
      const filters = [];
      if (hId === 'hallucination') filters.push(`hue-rotate(${Math.round(Math.sin(World.t * 1.9) * 140 * hPow)}deg) saturate(${(1 + hPow * 1.1).toFixed(2)})`);
      else if (hId === 'truffle_trip') filters.push(`hue-rotate(${Math.round((World.t * 110) % 360)}deg) saturate(${(1 + hPow * 1.5).toFixed(2)}) contrast(${(1 + hPow * .2).toFixed(2)})`);
      else if (hId === 'venom_mirror') filters.push(`sepia(${(.55 * hPow).toFixed(2)}) hue-rotate(${Math.round(62 * hPow)}deg) saturate(${(1 + hPow * 1.1).toFixed(2)}) contrast(${(1 + hPow * .18).toFixed(2)})`);
      else if (hId === 'venom_nightmare') filters.push(`contrast(${(1 + hPow * .48).toFixed(2)}) saturate(${(1 + hPow * .8).toFixed(2)}) hue-rotate(${Math.round(-36 * hPow)}deg) brightness(${(1 - hPow * .18).toFixed(2)})`);
      if (drunk > 0) filters.push(`blur(${(drunk * 1.6).toFixed(2)}px)`);
      if (fx.burn) filters.push('contrast(1.08) saturate(1.25)');
      cv.style.filter = filters.join(' ');
    }
    const ox = cam.vw / 2 - cam.x + rnd(-jolt, jolt) + swayX, oy = cam.vh / 2 - cam.y + rnd(-jolt, jolt) + swayY;
    c.setTransform(cam.s, 0, 0, cam.s, ox * cam.s, oy * cam.s);
    c.drawImage(World.ground, 0, 0);

    const list = [];
    const add = (x, y, d) => { if (Math.abs(x - cam.x) < cam.vw / 2 + 300 && Math.abs(y - cam.y - 60) < cam.vh / 2 + 150) list.push({ x, y, d }); };
    for (const p of World.props) add(p.x, p.y, p.d);
    if (World.scene === 'camp') World.listCamp(add); else World.listDesert(add);
    add(me.x, me.y, c => { if (World.invuln > 0 && Math.sin(World.t * 40) > 0) c.globalAlpha = .5; Art.scientist(c, me.dir, me.walk, Object.keys(S.me.poisons).length); });
    if (World.botVisible()) add(bot.x, bot.y, c => {
      Art.penguin(c, bot.dir, bot.walk, S.robot.broken, World.t);
      if (S.robot.recover > 0 && World.scene === 'camp') {
        const pct = clamp(S.robot.health / 100, 0, 1);
        ring(c, 0, -18, 22 + Math.sin(World.t * 5) * 2, 10, 'rgba(107,232,139,.75)', 2.5);
        box(c, -18, -56, 36, 7, 3, '#0e2228');
        box(c, -17, -55, 34 * pct, 5, 2, '#6be88b');
      }
    });
    list.sort((a, b) => a.y - b.y);
    for (const o of list) { c.save(); c.translate(o.x, o.y); o.d(c); c.restore(); }

    World.drawLight(c);
    if (hId === 'hallucination' && hPow > 0) {
      for (let i = 0; i < 12; i++) {
        const a = World.t * (.8 + i * .12) + i * 1.1, r = 90 + (i % 4) * 70;
        el(c, me.x + Math.cos(a) * r, me.y - 20 + Math.sin(a * 1.3) * r * .6, 8 + Math.sin(World.t * 3 + i) * 4, 8 + Math.sin(World.t * 3 + i) * 4, `hsla(${(World.t * 90 + i * 35) % 360},90%,70%,${(.28 * hPow).toFixed(2)})`);
      }
    } else if (hId === 'truffle_trip' && hPow > 0) {
      for (let i = 0; i < 6; i++) {
        const a = World.t * 1.7 + i * TAU / 6, r = 80 + (i % 3) * 85;
        ring(c, me.x + Math.cos(a) * r, me.y - 20 + Math.sin(a) * r * .65, 22 + Math.sin(World.t * 5 + i) * 8, 14, `hsla(${(World.t * 140 + i * 60) % 360},95%,68%,${(.42 * hPow).toFixed(2)})`, 3);
      }
    } else if (hId === 'venom_mirror' && hPow > 0) {
      // Vignette vert toxique + faux yeux jaunes de serpents dans l'ombre
      const vg = c.createRadialGradient(me.x, me.y - 15, 110, me.x, me.y - 15, 420);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(18,52,14,${(.72 * hPow).toFixed(2)})`);
      c.fillStyle = vg; c.fillRect(cam.x - cam.vw / 2 - 20, cam.y - cam.vh / 2 - 20, cam.vw + 40, cam.vh + 40);
      for (let i = 0; i < 6; i++) {
        const blink = Math.sin(World.t * 2.5 + i * 1.9) > -.2;
        if (!blink) continue;
        const a = i * TAU / 6 + Math.sin(World.t * .5 + i) * .25, r = 210 + (i % 2) * 70;
        const ex = me.x + Math.cos(a) * r, ey = me.y - 20 + Math.sin(a) * r * .62;
        el(c, ex - 6, ey, 4, 2.5, `rgba(215,255,65,${(.85 * hPow).toFixed(2)})`);
        el(c, ex + 6, ey, 4, 2.5, `rgba(215,255,65,${(.85 * hPow).toFixed(2)})`);
      }
    } else if (hId === 'venom_nightmare' && hPow > 0) {
      // Vignette cramoisie pulsante + serpents fantômes qui rampent autour
      const pulse = .55 + Math.sin(World.t * 6) * .18;
      const vg = c.createRadialGradient(me.x, me.y - 15, 90, me.x, me.y - 15, 390);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(72,6,18,${(pulse * hPow).toFixed(2)})`);
      c.fillStyle = vg; c.fillRect(cam.x - cam.vw / 2 - 20, cam.y - cam.vh / 2 - 20, cam.vw + 40, cam.vh + 40);
      c.strokeStyle = `rgba(18,4,14,${(.72 * hPow).toFixed(2)})`; c.lineWidth = 7; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const baseA = World.t * (i % 2 ? .6 : -.5) + i * Math.PI / 2, r = 180 + (i % 2) * 65;
        c.beginPath();
        for (let j = 0; j < 10; j++) {
          const a = baseA + j * .14, rr = r + Math.sin(World.t * 7 + j + i) * 14;
          const sx = me.x + Math.cos(a) * rr, sy = me.y - 20 + Math.sin(a) * rr * .62;
          if (j === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
        }
        c.stroke();
      }
    }
    if (fx.euphoria) {
      const k = fx.euphoria.left / fx.euphoria.total;
      for (let i = 0; i < 6; i++) {
        const a = World.t * 2 + i * TAU / 6;
        el(c, me.x + Math.cos(a) * 34, me.y - 24 + Math.sin(a) * 18, 3, 3, `rgba(255,235,140,${(.75 * k).toFixed(2)})`);
      }
    }
    c.textAlign = 'center'; c.lineJoin = 'round'; c.font = `700 19px ${FONT}`;
    for (const f of World.floats) {
      c.globalAlpha = Math.min(1, (1.4 - f.t) * 2);
      c.strokeStyle = '#1b2733'; c.lineWidth = 5; c.strokeText(f.text, f.x, f.y - f.t * 34);
      c.fillStyle = f.color; c.fillText(f.text, f.x, f.y - f.t * 34);
    }
    c.globalAlpha = 1;
    if (World.bubble?.until > World.t && World.botVisible()) {
      c.font = `800 20px ${FONT}`;
      const w = c.measureText(World.bubble.text).width + 28;
      box(c, bot.x - w / 2, bot.y - 96, w, 36, 12, '#fff'); poly(c, '#fff', bot.x - 7, bot.y - 62, bot.x + 7, bot.y - 62, bot.x, bot.y - 51);
      c.fillStyle = '#1b2c3b'; c.fillText(World.bubble.text, bot.x, bot.y - 71);
    }
    if (World.scene === 'desert') { c.setTransform(cam.s, 0, 0, cam.s, 0, 0); World.drawWayHome(c, World.home.x + ox, World.home.y + oy); }
  },
  listCamp(add) {
    const { x, y, w, h, door } = TENT, t = World.t;
    const theme = TENT_THEMES[S?.tent?.theme] || TENT_THEMES.classic;
    const stripes = (c, len, top, hh) => { for (let i = 0; i < len; i += 26) box(c, i, top, Math.min(26, len - i), hh, 0, i / 26 % 2 ? theme.b : theme.a); };
    for (const id of Game.machineIds()) add(...MACHINES[id].pos, c => {
      if (Game.isBuilding(id)) {
        const b = S.building[id];
        return Art.building(c, t, 1 - b.left / b.total, b.left);
      }
      if (!Game.has(id)) return Art.slot(c, t, !Game.why.install(id));
      const on = MACHINES[id].power ? Game.powerOf(id) > 0 : Game.running(id);
      c.save(); Art.machines[id](c, on ? t : 1); c.restore();
      if (!on) { el(c, 0, -56, 17, 17, '#1b2733'); ring(c, 0, -56, 8, 8, '#ff8a78', 3); line(c, '#1b2733', 8, 0, -68, 0, -58); line(c, '#ff8a78', 3, 0, -67, 0, -57); }
    });
    add(JEEP.x, JEEP.y, c => Art.jeep(c, S.car));
    add(x + w / 2, y + 42, c => { // fond de la tente et côtés
      c.translate(-w / 2, -42);
      box(c, 0, 0, 12, h, 0, theme.a); box(c, w - 12, 0, 12, h, 0, theme.a);
      stripes(c, w, -34, 70); box(c, 0, 24, w, 14, 0, 'rgba(70,30,40,.22)'); box(c, -8, -40, w + 16, 10, 5, theme.pole);
      line(c, theme.pole, 3, 0, -34, -44, 18); line(c, theme.pole, 3, w, -34, w + 44, 18);
    });
    for (const [a, b] of [[x, door[0]], [door[1], x + w]]) add((a + b) / 2, y + h, c => {
      c.translate(-(b - a) / 2, 0); stripes(c, b - a, -26, 28); box(c, -4, -31, b - a + 8, 8, 4, theme.pole);
    });
    const dockState = S.robot.broken ? 'broken' : S.robot.recover > 0 ? 'recover' : S.robot.mission || S.robot.battery <= 50 ? 'away' : 'ready';
    add(800, 345, c => Art.computer(c, t, Game.tentLv('computer')));
    add(625, 395, c => Art.bed(c, Game.tentLv('bed')));
    add(605, 545, c => Art.wardrobe(c, Game.tentLv('wardrobe')));
    add(970, 385, c => Art.dock(c, t, dockState, Game.tentLv('dock')));
    if (World.roof > .01) add(x + w / 2, y + h + 1, c => { c.globalAlpha = World.roof; Art.tentRoof(c, t, theme); c.globalAlpha = 1; });
  },
  listDesert(add) {
    const t = World.t;
    add(World.home.x, World.home.y, c => Art.jeep(c, S.car));
    for (const n of World.nodes) {
      if (!n.left && !NODES[n.type].stays) continue;
      add(n.x, n.type === 'spring' ? n.y - 20 : n.y, c => { // la source reste sous les pieds du joueur
        c.save();
        if (n.type === 'spring') { c.translate(0, 20); Art.spring(c, t, n.left); }
        else if (n.type === 'datepalm') { c.save(); Art.palm(c, t, .95); c.restore(); if (n.left) for (const x of [-4, 6, 16]) el(c, x, -56, 5, 7, '#d2691e'); }
        else if (n.type === 'fig') Art.cactus(c, n.left);
        else if (n.type === 'herb') Art.herb(c, t);
        else if (n.type === 'sage') Art.herb(c, t, '#ff3d4f', '#ffc2a8');
        else if (n.type === 'lotus') Art.herb(c, t, '#f06bff', '#fff3a8');
        else if (n.type !== 'gem') Art.fruit(c, n.type, t);
        else Art.gem(c, n.gem, t);
        c.restore();
        if (n.prog > 0) { ring(c, 0, -52, 13, 13, 'rgba(20,35,45,.6)', 7); c.strokeStyle = CYAN; c.lineWidth = 5; c.beginPath(); c.arc(0, -52, 13, -TAU / 4, -TAU / 4 + n.prog * TAU); c.stroke(); }
      });
    }
    for (const s of World.snakes) if (s.trail.length) add(s.x, s.y, c => { c.translate(-s.x, -s.y); Art.snake(c, s, t); });
    for (const s of World.shots) add(s.x, s.y, c => { el(c, 0, 14, 6, 3, 'rgba(60,25,35,.3)'); el(c, 0, 0, 7, 7, '#8de05a'); el(c, -2, -2, 3, 3, '#e6ffd0'); });
  },
  drawLight(c) {
    const { hour, t, me, home } = World, { x, y, vw, vh } = World.cam, L = x - vw / 2 - 10, T = y - vh / 2 - 10, desert = World.scene === 'desert';
    const stops = [[8, 255, 236, 208], [11, 255, 255, 250], [16, 255, 240, 215], [18, 255, 190, 140], [19, 205, 135, 140], [20, 118, 112, 172]];
    let i = 0;
    while (i < stops.length - 2 && hour > stops[i + 1][0]) i++;
    const a = stops[i], b = stops[i + 1], k = clamp((hour - a[0]) / (b[0] - a[0]), 0, 1), mix = j => a[j] + (b[j] - a[j]) * k | 0;
    c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${mix(1)},${mix(2)},${mix(3)})`; c.fillRect(L, T, vw + 20, vh + 20);

    const night = clamp((hour - 18) / 2, 0, 1);
    if (night) {
      c.globalCompositeOperation = 'lighter';
      const glow = (x, y, r, rgb) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${rgb},${.42 * night})`); g.addColorStop(1, `rgba(${rgb},0)`);
        c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
      };
      if (desert) { glow(me.x, me.y - 20, 230, '255,200,120'); glow(home.x, home.y - 20, 180, '255,190,90'); }
      else {
        if (World.roof < .95) { glow(800, 420, 330 * (1 - World.roof * .7), '255,170,80'); glow(800, 280, 120 * (1 - World.roof), '80,230,210'); }
        if (World.roof > .1) glow(800, 612, 170 * World.roof, '255,175,90');
        for (const id of S.machines) glow(MACHINES[id].pos[0], MACHINES[id].pos[1] - 40, id === 'heart' ? 340 : 150, { server: '200,90,240', greenhouse: '200,90,240', sonic: '255,170,60', biogen: '130,230,110' }[id] || '70,225,205');
      }
    }
    c.globalCompositeOperation = 'source-over';

    if (Game.today().type === 'rain') {
      c.fillStyle = 'rgba(50,80,120,.18)'; c.fillRect(L, T, vw + 20, vh + 20);
      c.strokeStyle = 'rgba(205,232,255,.6)'; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 110; i++) { const px = L + (i * 131.7) % (vw + 40), py = T + (i * 83.7 + t * (650 + i % 5 * 80)) % (vh + 40) - 20; c.moveTo(px, py); c.lineTo(px - 5, py + 20); }
      c.stroke();
    }
    const sand = { storm: .5, wind: .2 }[Game.today().type];
    if (!sand) return;
    c.fillStyle = `rgba(214,155,90,${sand})`;
    if (desert) { const g = c.createRadialGradient(me.x, me.y, 130, me.x, me.y, 560); const dust = ZONES[S.out?.zone]?.sand[0] || '#deaa69'; g.addColorStop(0, dust + '00'); g.addColorStop(1, dust + 'ee'); c.fillStyle = g; }
    c.fillRect(L, T, vw + 20, vh + 20);
    c.strokeStyle = 'rgba(255,232,190,.5)'; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < sand * 240; i++) {
      const px = L + (i * 197.3 + t * (700 + i % 7 * 90)) % (vw + 160) - 80, py = T + (i * 83.7 + Math.sin(t + i) * 20 + 20) % vh;
      c.moveTo(px, py); c.lineTo(px + 46, py + 5);
    }
    c.stroke();
  },
  drawWayHome(c, x, y) { // flèche vers la jeep quand elle est hors écran
    const { vw, vh } = World.cam;
    if (x > 0 && x < vw && y > 0 && y < vh + 40) return;
    c.translate(clamp(x, 60, vw - 60), clamp(y, 90, vh - 110));
    el(c, 0, 0, 25, 25, '#ffc04a'); c.rotate(Math.atan2(y - vh / 2, x - vw / 2)); poly(c, '#1b2c3b', 14, 0, -7, -11, -2, 0, -7, 11);
  },

  // --- Cartes du téléphone et de l'ordinateur ---
  drawRegion(cv) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, P = p => [p[0] * w, p[1] * h], home = P([.52, .6]), small = w < 600, fs = small ? 27 : 20;
    box(c, 0, 0, w, h, 0, '#0c2a30');
    for (let i = 0; i < 9; i++) { const p = []; for (let j = 0; j <= 40; j++) p.push(j / 40 * w, h * (i / 8) + Math.sin(j * .22 + i * 1.3) * h * .06); line(c, 'rgba(95,240,214,.14)', 1.5, ...p); }
    c.font = `600 ${fs}px ${FONT}`; c.textAlign = 'center';
    for (const id in ZONES) {
      const [x, y] = P(ZONES[id].map), name = small ? ZONES[id].name.split(' ')[0] : ZONES[id].name, half = c.measureText(name).width / 2 + 10;
      const open = ZONES[id].tier <= S.car;
      if (open) el(c, x, y, 13, 13, ZONES[id].sand[0]); else ring(c, x, y, 13, 13, '#4c777d', 3);
      c.fillStyle = open ? '#d5eae6' : '#7fa3a6'; c.fillText(name, clamp(x, half, w - half), y + 18 + fs);
    }
    let bot = [home[0] + 34, home[1]];
    if (S.robot.mission) {
      const z = P(ZONES[S.robot.mission.zone].map), k = Game.missionTrip();
      c.setLineDash([8, 7]); line(c, '#ff9a2e', 3, ...home, ...z); c.setLineDash([]);
      bot = [home[0] + (z[0] - home[0]) * k, home[1] + (z[1] - home[1]) * k];
      if (k < .12) bot[0] += 34;
    }
    el(c, ...home, 10, 10, '#ffc04a'); c.fillStyle = '#ffc04a'; c.fillText('Camp', home[0], home[1] + fs * 1.7);
    el(c, ...bot, 8, 8, CYAN); c.fillStyle = CYAN; c.fillText('Noot', bot[0] + fs, bot[1] - fs * .8);
  },
  drawRadar(cv) {
    if (World.scene === 'camp') return World.drawRegion(cv);
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, R = Math.min(w, h) / 2, k = R / (S.gear.radar ? 1000 : 500), { me, t } = World;
    box(c, 0, 0, w, h, 0, '#0c2a30');
    c.save(); c.translate(w / 2, h / 2);
    for (const r of [.33, .66, 1]) ring(c, 0, 0, R * r - 2, R * r - 2, 'rgba(95,240,214,.25)', 2);
    c.fillStyle = 'rgba(95,240,214,.13)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, t * 2, t * 2 + .6); c.fill();
    const dot = (o, col, r, always) => {
      const x = (o.x - me.x) * k, y = (o.y - me.y) * k, d = Math.hypot(x, y), m = R - 14, f = d > m ? m / d : 1;
      if (f === 1 || always) el(c, x * f, y * f, r, r, col);
    };
    dot(World.home, '#ffc04a', 11, true);
    if (World.botHere) dot(World.bot, CYAN, 10, true);
    for (const s of World.snakes) dot(s, '#ff5a4d', (9 + Math.sin(t * 8) * 2) * SNAKES[s.type].size);
    el(c, 0, 0, 7, 7, '#fff'); c.restore();
  },
  drawSnakeCam(cv, zone, list) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, r = seeded(zone.length * 991 + S.day * 37), t = World.t;
    box(c, 0, 0, w, h, 0, '#173a22');
    for (let i = 0; i < 16; i++) el(c, r() * w, r() * h, 10 + r() * 40, 4 + r() * 12, 'rgba(130,220,120,.1)');
    c.lineCap = 'round';
    for (let i = 0; i < list.length; i++) {
      const n = list.length, k = SNAKES[list[i]], x = (r() * w + t * (8 + r() * 12)) % (w + 60) - 50, y = h * (.14 + .74 * (i + .5) / n), p = [];
      for (let j = 0; j < 14; j++) p.push(x + j * 3, y + Math.sin(j * .7 + t * 5 + i) * 5);
      line(c, k.back, 5 * k.size, ...p);
    }
    c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
    c.fillStyle = 'rgba(200,255,190,.12)'; c.fillRect(0, (t * 60) % h, w, 8);
  },
};

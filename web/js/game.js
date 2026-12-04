// Règles du jeu. Aucun affichage ici : ce fichier peut tourner sans navigateur.
// Les fonctions Game.why.* renvoient la raison d'un blocage, ou null si l'action est possible.

const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const weighted = o => { let r = Math.random() * Object.values(o).reduce((a, b) => a + b, 0); for (const k in o) if ((r -= o[k]) < 0) return k; return Object.keys(o)[0]; };
const SAVE_KEY = 'noot-oasis-v2';
const SETTINGS_KEY = 'noot-oasis-settings-v1';

const DEFAULT_KEYS = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', run: 'ShiftLeft', interact: 'KeyE', phone: 'KeyT' };
const DEFAULT_LABELS = { up: 'Z', down: 'S', left: 'Q', right: 'D', run: 'Maj', interact: 'E', phone: 'T' };

const Settings = {
  keys: { ...DEFAULT_KEYS },
  labels: { ...DEFAULT_LABELS },
  mouseSteer: false,
  keyName(code, key = '') {
    const map = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Espace', ShiftLeft: 'Maj', ShiftRight: 'Maj', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', Enter: 'Entrée', Tab: 'Tab', Backspace: 'Retour' };
    if (map[code]) return map[code];
    if (key && key.length === 1 && key !== ' ') return key.toUpperCase();
    return code.replace(/^(Key|Digit)/, '');
  },
  label: a => Settings.labels[a] || Settings.keyName(Settings.keys[a] || ''),
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (!d) return;
      Settings.keys = Object.assign({ ...DEFAULT_KEYS }, d.keys || {});
      Settings.labels = Object.assign({ ...DEFAULT_LABELS }, d.labels || {});
      Settings.mouseSteer = !!d.mouseSteer;
    } catch { /* stockage indisponible */ }
  },
  save() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ keys: Settings.keys, labels: Settings.labels, mouseSteer: Settings.mouseSteer }));
    } catch { /* stockage indisponible */ }
  },
  bind(action, code, key = '') {
    if (!DEFAULT_KEYS[action]) return;
    const prevCode = Settings.keys[action], prevLabel = Settings.labels[action];
    const other = Object.keys(Settings.keys).find(a => a !== action && Settings.keys[a] === code);
    if (other) { Settings.keys[other] = prevCode; Settings.labels[other] = prevLabel; }
    Settings.keys[action] = code;
    Settings.labels[action] = Settings.keyName(code, key);
    Settings.save();
  },
  preset(kind) {
    const p = {
      azerty: { up: ['KeyW', 'Z'], down: ['KeyS', 'S'], left: ['KeyA', 'Q'], right: ['KeyD', 'D'] },
      qwerty: { up: ['KeyW', 'W'], down: ['KeyS', 'S'], left: ['KeyA', 'A'], right: ['KeyD', 'D'] },
      arrows: { up: ['ArrowUp', '↑'], down: ['ArrowDown', '↓'], left: ['ArrowLeft', '←'], right: ['ArrowRight', '→'] },
    }[kind];
    if (!p) return;
    for (const [a, [c, l]] of Object.entries(p)) { Settings.keys[a] = c; Settings.labels[a] = l; }
    Settings.save();
  },
  reset() {
    Settings.keys = { ...DEFAULT_KEYS };
    Settings.labels = { ...DEFAULT_LABELS };
    Settings.mouseSteer = false;
    Settings.save();
  },
};
Settings.load();

let S = null; // état de la partie

const Game = {
  defaultStyle: () => ({ skin: 2, scarf: 0, hat: 'explorer', visor: 0, outfit: 'lab', owned: Object.keys(OUTFITS).filter(id => !OUTFITS[id].cost) }),
  defaultNootStyle: () => ({ body: 0, beak: 0, led: 0, acc: 'none', skin: 'classic', owned: Object.keys(NOOT_SKINS).filter(id => !NOOT_SKINS[id].cost) }),
  defaultTent: () => ({ theme: 'classic', owned: ['classic'], floor: 0, rug: 0, up: { bed: 1, computer: 1, dock: 1, wardrobe: 1 } }),
  ensureStyle() {
    const d = Game.defaultStyle();
    S.style = Object.assign(d, S.style || {});
    if (!Array.isArray(S.style.owned)) S.style.owned = d.owned;
    for (const id of d.owned) if (!S.style.owned.includes(id)) S.style.owned.push(id);
    if (!OUTFITS[S.style.outfit] || !S.style.owned.includes(S.style.outfit)) S.style.outfit = 'lab';
    if (!HATS[S.style.hat]) S.style.hat = 'explorer';
    const nd = Game.defaultNootStyle();
    S.nootStyle = Object.assign(nd, S.nootStyle || {});
    if (!Array.isArray(S.nootStyle.owned)) S.nootStyle.owned = nd.owned;
    for (const id of nd.owned) if (!S.nootStyle.owned.includes(id)) S.nootStyle.owned.push(id);
    if (!NOOT_SKINS[S.nootStyle.skin] || !S.nootStyle.owned.includes(S.nootStyle.skin)) S.nootStyle.skin = 'classic';
    if (!NOOT_ACC[S.nootStyle.acc]) S.nootStyle.acc = 'none';
    if (typeof S.robot.health !== 'number') S.robot.health = S.robot.broken ? 0 : 100;
    if (typeof S.robot.recover !== 'number') S.robot.recover = 0;
    if (typeof S.robot.level !== 'number') S.robot.level = S.nootStyle.owned.length > 1 ? NOOT_CUSTOM_LEVEL : 1;
    if (typeof S.robot.done !== 'number') S.robot.done = 0;
    if (!Array.isArray(S.robot.offers) || !S.robot.offers.length) Game.rollRobotMissions();
    if (S.me.starve === undefined) S.me.starve = null;
    if (!S.me.effects || typeof S.me.effects !== 'object') S.me.effects = {};
    for (const k of [...Object.keys(ITEMS), 'kit']) if (typeof S.res[k] !== 'number') S.res[k] = 0;
    if (!S.mActed) S.mActed = {};
    if (!S.building) S.building = {};
    const td = Game.defaultTent();
    S.tent = Object.assign(td, S.tent || {});
    if (!Array.isArray(S.tent.owned)) S.tent.owned = td.owned;
    if (!S.tent.owned.includes('classic')) S.tent.owned.push('classic');
    S.tent.up = Object.assign(td.up, S.tent.up || {});
  },
  fresh() {
    S = {
      day: 1, hour: DAY_START, acted: false, out: null, over: null, won: false,
      credits: START.credits, casino: { level: 0, plays: 0 },
      res: Object.fromEntries([...Object.keys(ITEMS), 'kit'].map(k => [k, START[k] || 0])),
      gems: Object.fromEntries(Object.keys(GEMS).map(k => [k, 0])), seen: {},
      me: { health: 100, food: 80, water: 80, focus: 80, poisons: {}, fast: false, starve: null, effects: {} },
      robot: { battery: 80, health: 100, recover: 0, broken: false, acted: false, mission: null, offers: [], level: 1, done: 0 },
      up: {}, gear: {}, car: 0, machines: [], off: [], building: {}, mActed: {}, weather: [], snakes: {}, quests: [],
      style: Game.defaultStyle(), nootStyle: Game.defaultNootStyle(), tent: Game.defaultTent(),
    };
    S.weather = ['clear', 'clear', 'heat'].map(Game.makeWeather);
    while (S.weather.length < 6) S.weather.push(Game.nextWeather());
    Game.newSnakes();
    Game.newQuests();
    Game.rollRobotMissions();
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch { /* stockage indisponible */ } },
  load() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!s || s.over) return false;
      S = s;
      Game.ensureStyle();
      if (S.out) { S.out = null; S.hour = DAY_END; } // page rechargée en pleine expédition
      return true;
    } catch { return false; }
  },

  has: id => S.machines.includes(id),
  isBuilding: id => !!(S.building && S.building[id]),
  tentLv: k => S?.tent?.up?.[k] || 1,
  price: n => Math.round(n * (1 - (Game.tentLv('computer') - 1) * .1)),
  recoverTime: () => [30, 30, 15, 8][Game.tentLv('dock')] || NOOT_RECOVER_SECONDS,
  healCost: () => Game.tentLv('dock') >= 3 ? Math.round(NOOT_HEAL_COST / 2) : NOOT_HEAL_COST,
  nootLvl: () => NOOT_LEVELS[S?.robot?.level || 1] || NOOT_LEVELS[1],
  nootCanCustomize: () => (S?.robot?.level || 1) >= NOOT_CUSTOM_LEVEL,
  buildTime: id => Math.round((BUILD_SECONDS[MACHINES[id]?.level || 1] || 60) * (1 - (Game.tentLv('wardrobe') - 1) * .15)),
  ensureClearIfStarving() {
    const urgent = S.me.food <= 0 || S.me.water <= 0 || S.me.starve != null || (S.me.food < 35 && !S.res.food) || (S.me.water < 35 && !S.res.water);
    if (urgent && S.weather[0] && S.weather[0].type !== 'clear') {
      S.weather[0] = Game.makeWeather('clear');
      return true;
    }
    return false;
  },
  campLevel: () => CAMP_LEVELS.filter(n => S.machines.length >= n).length,
  nextLevelIn: () => (CAMP_LEVELS[Game.campLevel()] ?? S.machines.length) - S.machines.length,
  machineIds: () => Object.keys(MACHINES).filter(id => MACHINES[id].level <= Game.campLevel()),
  shopIds: () => Object.keys(SHOP).filter(id => {
    const i = SHOP[id];
    return i.level <= Game.campLevel() && (!i.car || i.car === S.car + 1) && (!i.after || S.up[i.after]);
  }),
  bagSize: () => 8 + (S.gear.bag ? 4 : 0) + S.car * 2 + (Game.tentLv('wardrobe') - 1) * 2,
  speed: () => (S.gear.shoes ? 1.15 : 1) * (S.me.fast ? 1.25 : 1) * (S.me.poisons.slow ? .68 : 1)
    * (S.me.effects?.burn ? 1.35 : 1) * (S.me.effects?.euphoria ? 1.2 : 1) * (S.me.effects?.tingle ? .86 : 1),
  tickEffects(dt) {
    const fx = S?.me?.effects;
    if (!fx) return;
    for (const id of Object.keys(fx)) {
      fx[id].left -= dt;
      if (fx[id].left <= 0) delete fx[id];
    }
  },
  activeHallu() {
    const fx = S?.me?.effects || {};
    for (const id of ['venom_nightmare', 'venom_mirror', 'truffle_trip', 'hallucination']) {
      if (fx[id]) return { id, ...fx[id], meta: SIDE_EFFECTS[id] };
    }
    return null;
  },
  forecastDays: () => Game.running('weather') ? 5 : 2,
  today: () => S.weather[0],
  add(kind, n) { if (kind === 'credits') Game.earn(n); else S.res[kind] += n; },
  earn(n) { S.credits += n; if (!S.casino.level && S.credits >= CASINO_UNLOCK) S.casino.level = 1; },
  gain(o) {
    for (const k in o) S.me[k] = clamp(S.me[k] + o[k], 0, 100);
    if (S.me.food > 0 && S.me.water > 0) S.me.starve = null;
  },
  hurt(n, cause) {
    S.me.health = clamp(S.me.health - n, 0, 100);
    if (S.me.health <= 0 && !S.over) S.over = cause;
  },

  // --- Énergie : 1 au départ, plus les sources. Chaque autre machine allumée consomme 1. ---
  hasFuel: id => Object.entries(MACHINES[id].fuel || {}).every(([k, n]) => S.res[k] >= n),
  powerOf: (id, type = Game.today().type, checkFuel = true) => {
    const m = MACHINES[id];
    if (!m.power || !Game.has(id) || S.off.includes(id)) return 0;
    if (checkFuel && !Game.hasFuel(id)) return 0;
    return m.power[type] || 0;
  },
  supply: (type = Game.today().type, checkFuel = true) => 1 + S.machines.reduce((a, id) => a + Game.powerOf(id, type, checkFuel), 0),
  demand: () => S.machines.filter(id => !MACHINES[id].power && !S.off.includes(id)).length,
  blackout: () => Game.demand() > Game.supply(),
  running: id => Game.has(id) && !S.off.includes(id) && !Game.blackout(),
  machineOnline: id => Game.has(id) && (MACHINES[id].power ? Game.powerOf(id) > 0 : Game.running(id)),
  useMachine(id) {
    if (!Game.has(id) || S.mActed[id]) return null;
    const online = Game.machineOnline(id);
    if (!online && id !== 'solar' && id !== 'weather') return null;
    S.mActed[id] = true;
    const nootHome = !S.robot.mission && !S.robot.broken;
    if (id === 'condenser' || id === 'pump') { Game.gain({ water: 35 }); return { msg: "Eau fraîche bue directement à la machine (+35 soif) !", sfx: 'pick' }; }
    if (id === 'greenhouse') { Game.gain({ food: 35 }); return { msg: 'Récolte fraîche grignotée dans la serre (+35 faim) !', sfx: 'pick' }; }
    if (id === 'garden') { Game.gain({ food: 35, health: 10 }); return { msg: 'Fruits et plantes du jardin dégustés (+35 faim, +10 santé) !', sfx: 'pick' }; }
    if (id === 'solar') { Game.earn(15); Game.gain({ focus: 10 }); return { msg: 'Panneaux dépoussiérés : +15 crédits et +10 concentration !', sfx: 'cash' }; }
    if (id === 'windmill') { Game.gain({ focus: 15, water: 10 }); return { msg: 'Brise fraîche sous les pales (+15 concentration, +10 soif) !', sfx: 'pick' }; }
    if (id === 'sonic') { return { msg: 'Impulsion ultrasonique envoyée : les serpents reculent !', sfx: 'hiss', say: 'Noot ?!' }; }
    if (id === 'biogen') {
      if (nootHome) { S.robot.battery = clamp(S.robot.battery + 20, 0, 100); return { msg: 'Surplus bio-électrique transféré à Noot (+20 % batterie) !', sfx: 'pick', say: 'Noot !' }; }
      Game.gain({ focus: 15 }); return { msg: 'Bio-générateur calibré (+15 concentration) !', sfx: 'pick' };
    }
    if (id === 'geo') { Game.gain({ health: 20, focus: 15 }); return { msg: 'Bain de vapeur géothermique relaxant (+20 santé, +15 concentration) !', sfx: 'pick' }; }
    if (id === 'server') { Game.earn(35); return { msg: 'Calcul quantique optimisé : +35 crédits bonus !', sfx: 'cash' }; }
    if (id === 'reactor') {
      if (nootHome) { S.robot.battery = clamp(S.robot.battery + 35, 0, 100); return { msg: 'Cristal harmonisé : Noot gagne +35 % de batterie !', sfx: 'build', say: 'Noot noot !' }; }
      Game.gain({ focus: 20 }); return { msg: 'Cristal harmonisé (+20 concentration) !', sfx: 'build' };
    }
    if (id === 'heart') { Game.gain({ health: 100, food: 100, water: 100, focus: 100 }); return { msg: "L'énergie de l'oasis te régénère complètement !", sfx: 'noot', say: 'NOOT NOOT !' }; }
    return null;
  },
  toggle(id) {
    if (Game.why.toggle(id)) return false;
    S.off = S.off.includes(id) ? S.off.filter(o => o !== id) : [...S.off, id];
    return true;
  },

  makeWeather: type => ({ type, temp: irnd(...WEATHER[type].temp) }),
  nextWeather() {
    const last = S.weather.at(-1).type;
    let type;
    do type = weighted(Object.fromEntries(Object.entries(WEATHER).map(([k, w]) => [k, w.odds]))); while (type === 'storm' && last === 'storm');
    return Game.makeWeather(type);
  },
  newSnakes() {
    for (const [id, z] of Object.entries(ZONES)) S.snakes[id] = Array.from({ length: Math.max(1, z.count + irnd(-1, 1)) }, () => z.snakes[irnd(0, z.snakes.length - 1)]);
  },
  snakesIn: id => S.snakes[id].slice(0, Game.running('sonic') ? Math.max(1, S.snakes[id].length - 2) : undefined),
  newQuests() {
    const week = Math.ceil(S.day / 7);
    const pool = QUESTS.filter(q => q.track !== 'machine' || S.machines.length < Object.keys(MACHINES).length).sort(() => Math.random() - .5);
    S.quests = pool.slice(0, 3).map(q => ({ ...q, reward: Math.round(q.reward * (1 + (week - 1) * .25) / 5) * 5, done: 0, paid: false }));
  },
  track(kind, n = 1) { for (const q of S.quests) if (q.track === kind || (q.track === 'plant' && ['sage', 'lotus'].includes(kind))) q.done = Math.min(q.n, q.done + n); },
  daysLeftInWeek: () => 7 - (S.day - 1) % 7,

  randomGem(zone, luck = 0) { // luck de 0 à 1 : favorise les pierres rares de la zone
    return weighted(Object.fromEntries(Object.entries(ZONES[zone].gems).map(([id, o], i) => [id, o * (1 + luck * i * .7)])));
  },
  addGem(id) { S.gems[id]++; S.seen[id] = true; Game.track('gem'); },

  why: {
    act: () => S.acted ? 'Ton action du jour est déjà faite.' : null,
    expedition(zone) {
      const z = ZONES[zone], urgent = zone === 'springs' && (S.me.starve != null || S.me.food <= 0 || S.me.water <= 0);
      if (S.car < z.tier) return `Voiture de niveau ${z.tier} requise.`;
      if (S.acted && !urgent) return Game.why.act();
      if (Game.today().type === 'storm' && !urgent) return 'Tempête de sable : sortie impossible.';
      if (S.me.focus < 10 && !urgent) return 'Il faut 10 de concentration. Repose-toi.';
      // La zone de ravitaillement reste ouverte sans provisions, sinon la partie serait bloquée.
      if (zone !== 'springs' && (S.res.water < z.cost || S.res.food < z.cost)) return `Il faut ${z.cost} eau et ${z.cost} nourriture pour partir.`;
      return null;
    },
    install(id) {
      const m = MACHINES[id], cost = Game.price(m.cost);
      if (Game.has(id)) return 'Déjà installée.';
      if (Game.isBuilding(id)) return 'En cours de construction.';
      if (m.level > Game.campLevel()) return `Camp de niveau ${m.level} requis.`;
      if (S.credits < cost) return `Il manque ${cost - S.credits} crédits.`;
      if (S.me.focus < m.focus) return `Il faut ${m.focus} de concentration. Repose-toi.`;
      return null;
    },
    toggle(id) {
      const m = MACHINES[id];
      if (m.power) {
        if (!m.fuel) return null;
        if (S.off.includes(id) && !Game.hasFuel(id)) {
          const need = Object.entries(m.fuel).map(([k, n]) => `${n} ${ITEMS[k].name.toLowerCase()}`).join(', ');
          return `Il faut ${need} en réserve.`;
        }
        return null;
      }
      if (S.off.includes(id)) return Game.demand() >= Game.supply() ? "Pas assez d'énergie." : null;
      return id === 'sonic' && S.acted && !Game.blackout() ? "La balise reste allumée jusqu'à demain." : null;
    },
    repair() {
      if (!S.robot.broken) return 'Noot fonctionne très bien.';
      if (S.acted) return Game.why.act();
      return S.me.focus < 30 ? 'Il faut 30 de concentration. Repose-toi.' : null;
    },
    robot() {
      const r = S.robot;
      if (r.mission) return 'Noot est en mission.';
      if (r.recover > 0) return `Noot récupère sur son socle (${Math.ceil(r.recover)} s).`;
      if (r.broken) return 'Noot est en panne.';
      return r.acted ? "Noot a déjà fait son action aujourd'hui." : null;
    },
    mission(idx) {
      const r = Game.why.robot();
      if (r) return r;
      if (Game.today().type === 'storm') return 'Tempête de sable : sortie impossible.';
      const m = Game.missionOffer(idx);
      if (!m) return 'Mission indisponible.';
      return S.robot.battery < m.battery ? `Il faut ${m.battery} % de batterie.` : null;
    },
    charge: () => Game.why.robot() || (S.robot.battery >= 100 ? 'Batterie pleine.' : null),
    healRobot() {
      const r = S.robot, cost = Game.healCost();
      if (r.mission) return 'Noot est en mission.';
      if (r.recover > 0) return `Noot récupère sur son socle (${Math.ceil(r.recover)} s).`;
      if (r.health >= 100 && !r.broken) return 'Coque de Noot déjà en parfait état.';
      if (S.credits < cost) return `Il manque ${cost - S.credits} crédits.`;
      if (S.me.focus < NOOT_HEAL_FOCUS) return `Il faut ${NOOT_HEAL_FOCUS} de concentration. Repose-toi.`;
      return null;
    },
    evolveNoot() {
      const r = S.robot, next = NOOT_LEVELS[(r.level || 1) + 1];
      if (!next) return 'Niveau maximum atteint.';
      if (r.mission) return 'Noot est en mission.';
      if (r.recover > 0) return 'Noot récupère sur son socle.';
      if (r.done < next.missions) return `Critère : ${r.done}/${next.missions} mission${next.missions > 1 ? 's' : ''} terminée${next.missions > 1 ? 's' : ''}.`;
      const cost = Game.price(next.cost);
      if (S.credits < cost) return `Il manque ${cost - S.credits} crédits.`;
      return null;
    },
    tentTheme(id) {
      const t = TENT_THEMES[id];
      if (!t || S.tent.owned.includes(id)) return null;
      const cost = Game.price(t.cost);
      return S.credits < cost ? `Il manque ${cost - S.credits} crédits.` : null;
    },
    tentUp(id) {
      const u = TENT_UPGRADES[id], next = u?.levels[Game.tentLv(id) + 1];
      if (!next) return 'Niveau maximum.';
      const cost = Game.price(next.cost);
      return S.credits < cost ? `Il manque ${cost - S.credits} crédits.` : null;
    },
    feed() {
      if (S.robot.mission) return 'Noot est en mission.';
      if (S.robot.recover > 0) return `Noot récupère sur son socle (${Math.ceil(S.robot.recover)} s).`;
      if (S.robot.battery >= 100) return 'Batterie pleine.';
      return S.res.food < 1 ? 'Aucune nourriture en réserve.' : null;
    },
    buy(id) {
      const i = SHOP[id], cost = Game.price(i.cost);
      if ((i.gear && S.gear[i.gear]) || (i.up && S.up[i.up])) return 'Déjà acheté.';
      return S.credits < cost ? `Il manque ${cost - S.credits} crédits.` : null;
    },
    outfit(id) {
      const o = OUTFITS[id];
      if (!o || S.style.owned.includes(id)) return null;
      return S.credits < o.cost ? `Il manque ${o.cost - S.credits} crédits.` : null;
    },
    nootSkin(id) {
      const o = NOOT_SKINS[id];
      if (!o || S.nootStyle.owned.includes(id)) return null;
      return S.credits < o.cost ? `Il manque ${o.cost - S.credits} crédits.` : null;
    },
    use(id) {
      const i = ITEMS[id];
      if (!S.res[id]) return 'Aucun en réserve.';
      const useful = Object.keys(i.gain).some(k => S.me[k] < 100) || (i.cures || []).some(p => S.me.poisons[p]) || (i.speed && !S.me.fast) || !!i.effect;
      return useful ? null : 'Inutile pour le moment.';
    },
  },

  // --- Actions du scientifique ---
  startExpedition(zone, kit) {
    if (Game.why.expedition(zone)) return false;
    const c = ZONES[zone].cost;
    if (S.res.water >= c && S.res.food >= c) { S.res.water -= c; S.res.food -= c; }
    else { S.me.water = Math.max(0, S.me.water - 15); S.me.food = Math.max(0, S.me.food - 10); }
    if (kit && S.res.kit > 0) S.res.kit--; else kit = false;
    S.me.focus = Math.max(0, S.me.focus - 10);
    S.out = { zone, kit, bites: 0, snakes: Game.snakesIn(zone) };
    S.acted = true;
    return true;
  },
  bite(type) { // renvoie le poison reçu, ou null si les guêtres ont bloqué l'attaque
    if (S.out.kit) { S.out.kit = false; return null; }
    const k = SNAKES[type];
    S.out.bites++;
    S.me.poisons[k.poison] = 3;
    if (k.hallu) S.me.effects[k.hallu.id] = { left: k.hallu.dur, total: k.hallu.dur };
    Game.gain(POISONS[k.poison].hit || {});
    Game.hurt(k.dmg, `${k.name} : la morsure de trop.`);
    return k.poison;
  },
  finishExpedition(haul, late) {
    if (late) {
      haul = haul.filter((_, i) => i % 2 === 0);
      Game.hurt(15, "La nuit t'a surpris loin du camp.");
    }
    const sum = {};
    for (const h of haul) {
      if (h.gem) { Game.addGem(h.gem); sum[h.gem] = (sum[h.gem] || 0) + 1; }
      else { Game.add(h.give, h.n); Game.track(h.give, h.n); sum[h.give] = (sum[h.give] || 0) + h.n; }
    }
    if (!S.out.bites && haul.length) Game.track('safe');
    S.hour = DAY_END;
    S.out = null;
    return sum;
  },
  install(id) {
    if (Game.why.install(id)) return false;
    const m = MACHINES[id], total = Game.buildTime(id);
    S.credits -= Game.price(m.cost); S.me.focus -= m.focus;
    S.building[id] = { left: total, total };
    return true;
  },
  completeBuild(id) {
    if (!S.building[id]) return false;
    delete S.building[id];
    if (Game.has(id)) return false;
    const m = MACHINES[id];
    const full = !m.power ? Game.demand() >= Game.supply() : (m.fuel && !Game.hasFuel(id));
    S.machines.push(id);
    if (full) S.off.push(id); // pas assez d'énergie ou de carburant : livrée éteinte
    Game.track('machine');
    return true;
  },
  tickBuilding(dt) {
    const done = [];
    for (const [id, b] of Object.entries(S.building || {})) {
      b.left = Math.max(0, b.left - dt);
      if (b.left <= 0 && Game.completeBuild(id)) done.push(id);
    }
    return done;
  },
  repair() {
    if (Game.why.repair()) return false;
    S.me.focus -= 30; S.acted = true; S.hour = DAY_END;
    S.robot.broken = false;
    S.robot.recover = 0;
    S.robot.health = 100;
    S.robot.battery = Math.max(S.robot.battery, 40);
    return true;
  },
  use(id) {
    if (Game.why.use(id)) return false;
    const i = ITEMS[id];
    S.res[id]--;
    Game.gain(i.gain);
    for (const p of i.cures || []) delete S.me.poisons[p];
    if (id === 'lotus') for (const e of Object.keys(S.me.effects)) if (SIDE_EFFECTS[e]?.venom) delete S.me.effects[e];
    if (i.speed) S.me.fast = true;
    if (i.effect) S.me.effects[i.effect.id] = { left: i.effect.dur, total: i.effect.dur };
    return true;
  },

  // --- Actions du robot ---
  rollRobotMissions() {
    const prev = (S.robot.offers || []).map(o => o.id);
    const avail = NOOT_MISSION_POOL.filter(m => m.tier <= S.car);
    const fresh = avail.filter(m => !prev.includes(m.id)).sort(() => Math.random() - .5);
    const rest = avail.filter(m => prev.includes(m.id)).sort(() => Math.random() - .5);
    S.robot.offers = [...fresh, ...rest].slice(0, 3).map(m => {
      const loot = {};
      for (const [k, n] of Object.entries(m.loot)) {
        loot[k] = k === 'credits' ? Math.round(n * rnd(.9, 1.2) / 5) * 5 : Math.max(1, n + (Math.random() < .3 ? 1 : 0));
      }
      return { ...m, loot };
    });
  },
  missionOffer(idx) {
    if (typeof idx === 'object' && idx) return idx;
    const offers = S.robot.offers || [];
    if (offers[+idx]) return offers[+idx];
    return offers.find(o => o.id === idx) || ROBOT_MISSIONS[idx] || null;
  },
  missionIds: () => (S.robot.offers || []).map((_, i) => String(i)),
  missionDays(m) {
    const o = Game.missionOffer(m);
    return o ? Math.max(1, o.days - (S.up.speed1 ? 1 : 0) - (S.up.speed2 ? 1 : 0)) : 1;
  },
  missionSuccess(m) {
    const o = Game.missionOffer(m);
    if (!o) return 50;
    const wPen = { clear: 0, rain: -3, heat: -5, wind: -10, storm: -20 }[Game.today().type] || 0;
    const hpPen = -Math.round((100 - S.robot.health) * .35);
    const armBon = S.up.armor ? 12 : 0;
    const lvlBon = Game.nootLvl().rate + (Game.tentLv('computer') >= 3 ? 5 : 0);
    return clamp(Math.round((o.base ?? 75) + hpPen + armBon + lvlBon + wPen), 18, 98);
  },
  missionLootList(m, scale = 1) {
    const o = Game.missionOffer(m), mult = (S.up.belly ? 1.5 : 1) * Game.nootLvl().bonus * scale;
    const names = { water: 'eau', food: 'nourriture', plant: 'aloès', sage: 'sauge rouge', lotus: 'lotus', pepper: 'piment', melon: 'melon', star: 'fruit étoile', gem: 'pierres', credits: 'crédits', kit: 'guêtre' };
    return Object.entries(o?.loot || {}).map(([k, n]) => {
      const q = k === 'credits' ? Math.round(n * mult / 5) * 5 : Math.max(scale < 1 ? 0 : 1, Math.round(n * mult));
      return [k, q, `${q} ${names[k] || k}`];
    }).filter(([, q]) => q > 0);
  },
  sendRobot(idx) {
    if (Game.why.mission(idx)) return false;
    const m = Game.missionOffer(idx);
    S.robot.battery -= m.battery;
    S.robot.acted = true;
    const rate = Game.missionSuccess(m);
    S.robot.mission = {
      id: m.id, name: m.name, zone: m.zone, icon: m.icon, loot: { ...m.loot }, rate,
      start: S.day * 24 + S.hour, end: (S.day + Game.missionDays(m)) * 24 + DAY_START,
    };
    return true;
  },
  chargeRobot() {
    if (Game.why.charge()) return false;
    S.robot.acted = true;
    const extra = Game.tentLv('dock') >= 2 ? 15 : 0;
    S.robot.battery = clamp(S.robot.battery + 60 + extra, 0, 100);
    S.robot.health = clamp(S.robot.health + 5, 0, 100);
    return true;
  },
  healRobot() {
    if (Game.why.healRobot()) return false;
    S.credits -= Game.healCost();
    S.me.focus -= NOOT_HEAL_FOCUS;
    S.robot.broken = false;
    S.robot.health = clamp(S.robot.health + 45, 0, 100);
    return true;
  },
  feedRobot() {
    if (Game.why.feed()) return false;
    S.res.food--;
    S.robot.battery = clamp(S.robot.battery + 30, 0, 100);
    S.robot.health = clamp(S.robot.health + 5, 0, 100);
    return true;
  },
  evolveNoot() {
    if (Game.why.evolveNoot()) return false;
    const next = NOOT_LEVELS[S.robot.level + 1];
    S.credits -= Game.price(next.cost);
    S.robot.level++;
    S.robot.broken = false;
    S.robot.health = 100;
    return S.robot.level;
  },
  tickRobot(dt) { // récupération progressive de Noot sur son socle après un K.O.
    const r = S?.robot;
    if (!r || r.recover <= 0) return false;
    const total = r.recoverTotal || Game.recoverTime();
    r.recover = Math.max(0, r.recover - dt);
    r.health = Math.round((1 - r.recover / total) * 100);
    if (r.recover <= 0) {
      r.recover = 0;
      r.health = 100;
      r.broken = false;
      r.acted = false;
      return true;
    }
    return false;
  },
  missionHours: () => S.robot.mission ? Math.max(0, S.robot.mission.end - S.day * 24 - S.hour) : 0,
  missionTrip() { // 0 = au camp, 1 = sur zone
    const m = S.robot.mission;
    return m ? 1 - Math.abs(2 * clamp((S.day * 24 + S.hour - m.start) / (m.end - m.start), 0, 1) - 1) : 0;
  },

  // --- Économie ---
  buy(id) {
    if (Game.why.buy(id)) return false;
    const i = SHOP[id];
    S.credits -= Game.price(i.cost);
    for (const k in i.stock || {}) S.res[k] += i.stock[k];
    if (i.gear) S.gear[i.gear] = true;
    if (i.up) S.up[i.up] = true;
    if (i.car) S.car = i.car;
    return true;
  },
  buyTentTheme(id) {
    const t = TENT_THEMES[id];
    if (!t) return false;
    if (S.tent.owned.includes(id)) { S.tent.theme = id; return 'equip'; }
    if (Game.why.tentTheme(id)) return false;
    S.credits -= Game.price(t.cost);
    S.tent.owned.push(id);
    S.tent.theme = id;
    return 'buy';
  },
  setTentLook(part, val) {
    if (part === 'floor' && TENT_FLOORS[+val]) S.tent.floor = +val;
    else if (part === 'rug' && TENT_RUGS[+val]) S.tent.rug = +val;
  },
  upgradeTent(id) {
    if (Game.why.tentUp(id)) return false;
    const next = TENT_UPGRADES[id].levels[Game.tentLv(id) + 1];
    S.credits -= Game.price(next.cost);
    S.tent.up[id] = Game.tentLv(id) + 1;
    return S.tent.up[id];
  },
  buyOutfit(id) {
    const o = OUTFITS[id];
    if (!o) return false;
    if (S.style.owned.includes(id)) { S.style.outfit = id; return 'equip'; }
    if (Game.why.outfit(id)) return false;
    S.credits -= o.cost;
    S.style.owned.push(id);
    S.style.outfit = id;
    return 'buy';
  },
  setStyle(part, val) {
    if (part === 'skin' && SKINS[+val]) S.style.skin = +val;
    else if (part === 'scarf' && SCARVES[+val]) S.style.scarf = +val;
    else if (part === 'visor' && VISORS[+val]) S.style.visor = +val;
    else if (part === 'hat' && HATS[val]) S.style.hat = val;
  },
  buyNootSkin(id) {
    const o = NOOT_SKINS[id];
    if (!o) return false;
    if (S.nootStyle.owned.includes(id)) { S.nootStyle.skin = id; return 'equip'; }
    if (Game.why.nootSkin(id)) return false;
    S.credits -= o.cost;
    S.nootStyle.owned.push(id);
    S.nootStyle.skin = id;
    return 'buy';
  },
  setNootStyle(part, val) {
    if (part === 'body' && NOOT_BODIES[+val]) S.nootStyle.body = +val;
    else if (part === 'beak' && NOOT_BEAKS[+val]) S.nootStyle.beak = +val;
    else if (part === 'led' && NOOT_LEDS[+val]) S.nootStyle.led = +val;
    else if (part === 'acc' && NOOT_ACC[val]) S.nootStyle.acc = val;
  },
  sellGems(id) {
    const mult = 1 + (Game.tentLv('computer') - 1) * .1;
    const n = Math.round(S.gems[id] * GEMS[id].price * mult);
    S.gems[id] = 0;
    Game.earn(n);
    return n;
  },
  claim(i) {
    const q = S.quests[i];
    if (!q || q.paid || q.done < q.n) return 0;
    q.paid = true;
    Game.earn(q.reward);
    return q.reward;
  },

  // --- Nuit : renvoie le rapport du matin, liste de [icône, texte, gravité] ---
  endDay() {
    const r = [], me = S.me, bot = S.robot, rested = !S.acted, type = Game.today().type;

    // production de la journée, avant le repas du soir
    const powered = !Game.blackout();
    const activeFuel = S.machines.filter(id => MACHINES[id].fuel && Game.powerOf(id) > 0);
    const activeMachines = S.machines.filter(id => !MACHINES[id].power && !S.off.includes(id));
    if (!powered) r.push(['energy', "Panne de courant : aucune machine n'a tourné.", 'bad']);
    else {
      for (const id of activeFuel) {
        const m = MACHINES[id];
        for (const [k, n] of Object.entries(m.fuel)) {
          S.res[k] = Math.max(0, S.res[k] - n);
          r.push([k, `${m.name} : -${n} ${ITEMS[k].name.toLowerCase()}`]);
        }
      }
      for (const id of activeMachines) for (const [k, n] of Object.entries(MACHINES[id].daily || {})) {
        Game.add(k, n);
        r.push([k === 'credits' ? 'credit' : k, `${MACHINES[id].name} : +${n}`, 'good']);
      }
    }
    if (type === 'rain') { S.res.water += 4; r.push(['rain', 'Eau de pluie : +4', 'good']); }
    if (S.up.sun) bot.battery = clamp(bot.battery + WEATHER[type].robot, 0, 100);

    const bedBonus = (Game.tentLv('bed') - 1) * 15, bedHeal = (Game.tentLv('bed') - 1) * 10;
    Game.gain({ focus: (rested ? 65 : 15) + bedBonus, health: bedHeal, food: -HUNGER, water: -THIRST - (type === 'heat' ? 15 : 0) });
    if (rested) r.push(['focus', 'Journée de repos : ta concentration remonte.', 'good']);
    for (const p in me.poisons) {
      const { health, ...rest } = POISONS[p].night || {};
      Game.gain(rest);
      if (health) Game.hurt(-health, "Le venin t'a emporté pendant la nuit.");
      r.push(['snake', `${POISONS[p].name} : ${POISONS[p].desc}.`, 'bad']);
      if (--me.poisons[p] <= 0) delete me.poisons[p];
    }
    let ate = 0, drank = 0;
    while (me.food <= 100 - MEAL && S.res.food > 0) { S.res.food--; ate++; me.food += MEAL; }
    while (me.water <= 100 - MEAL && S.res.water > 0) { S.res.water--; drank++; me.water += MEAL; }
    if (ate || drank) r.push(['food', `Repas du soir : ${ate} nourriture, ${drank} eau.`]);
    if (me.food > 0 && me.water > 0) me.starve = null;
    else {
      if (me.starve == null) me.starve = STARVE_TIMER;
      r.push([me.water <= 0 ? 'water' : 'food', `Urgence : tu as ${Math.ceil(me.starve)} s pour ${me.food <= 0 && me.water <= 0 ? 'manger et boire' : me.water <= 0 ? 'boire' : 'manger'} !`, 'bad']);
    }
    if (!me.poisons.venom && me.food > 40 && me.water > 40) Game.gain({ health: 10 });
    if (S.over) return r;

    S.day++; S.hour = DAY_START; S.acted = false; S.casino.plays = 0; me.fast = false; S.mActed = {};
    // Les constructions en cours se terminent en passant au jour suivant
    const builtIds = Object.keys(S.building || {});
    for (const id of builtIds) {
      if (Game.completeBuild(id)) {
        r.push(['build', `${MACHINES[id].name} : construction terminée !`, 'good']);
        if (id === 'heart') S.won = true;
      }
    }
    S.weather.shift(); S.weather.push(Game.nextWeather());
    Game.ensureClearIfStarving();
    Game.newSnakes();

    const storm = Game.today().type === 'storm', lvl = Game.nootLvl();
    if (bot.mission) {
      const m = bot.mission;
      const tier = ZONES[m.zone]?.tier || 0;
      const risk = clamp((.34 + tier * .12 + (storm ? .25 : 0)) * lvl.risk * (S.up.armor ? .65 : 1), .08, .9);
      if (Math.random() < risk) {
        const rawDmg = irnd(20 + tier * 7, 36 + tier * 9) + (storm ? 10 : 0);
        const dmg = Math.max(6, Math.round(rawDmg * lvl.dmg * (S.up.armor ? .5 : 1)));
        bot.health = clamp(bot.health - dmg, 0, 100);
        if (bot.health <= 0) {
          bot.mission = null;
          bot.health = 0;
          bot.recover = bot.recoverTotal = Game.recoverTime();
          bot.acted = false;
          Game.rollRobotMissions();
          r.push(['robot', `Noot a perdu toute sa vie en mission ! Il est rentré d'urgence sur son socle (${bot.recover} s).`, 'bad']);
        } else {
          r.push(['robot', `Noot s'est blessé en mission (-${dmg} vie, ${bot.health} % restants).`, 'bad']);
        }
      }
      if (bot.mission) {
        if (storm) { m.end += 24; r.push(['robot', "La tempête retarde Noot d'un jour.", 'bad']); }
        if (Game.missionHours() <= 0) {
          const rate = m.rate ?? 80;
          const ok = Math.random() * 100 < rate;
          const ref = m.loot ? m : ROBOT_MISSIONS[m.id] || { name: 'Mission', loot: { water: 3 } };
          const items = Game.missionLootList(ref, ok ? 1 : lvl.salvage);
          for (const [k, q] of items) {
            if (k === 'gem') for (let i = 0; i < q; i++) Game.addGem(Game.randomGem(m.zone || 'stones'));
            else { Game.add(k, q); Game.track(k, q); }
          }
          bot.done = (bot.done || 0) + 1;
          const txt = items.map(([,, label]) => label).join(', ');
          if (ok) {
            Game.track('robot');
            r.push(['robot', `Mission « ${m.name || ref.name} » réussie (${rate} %) : Noot rapporte ${txt || 'rien'}.`, 'good']);
          } else {
            r.push(['robot', `Mission « ${m.name || ref.name} » échouée (${rate} %) : ${txt ? `il sauve ${txt}` : 'Noot rentre bredouille'}.`, 'bad']);
          }
          bot.mission = null;
          Game.rollRobotMissions();
        }
      }
    } else if (bot.recover > 0) {
      bot.recover = 0;
      bot.health = 100;
      bot.broken = false;
      Game.rollRobotMissions();
      r.push(['robot', 'Noot a fini de récupérer sur son socle et est prêt !', 'good']);
    } else if (!bot.broken) {
      const dockLv = Game.tentLv('dock');
      bot.battery = clamp(bot.battery + [10, 10, 20, 35][dockLv], 0, 100);
      if (bot.health < 100) bot.health = clamp(bot.health + (dockLv >= 3 ? 25 : 10), 0, 100);
      Game.rollRobotMissions();
    }
    bot.acted = !!bot.mission;

    if ((S.day - 1) % 7 === 0) {
      S.quests.forEach((_, i) => { const n = Game.claim(i); if (n) r.push(['credit', `Objectif du QG réussi : +${n} crédits`, 'good']); });
      Game.newQuests();
      r.push(['quest', 'Le QG a envoyé de nouveaux objectifs.']);
    }
    if (storm) r.push(['storm', "Tempête de sable : impossible de sortir aujourd'hui.", 'bad']);
    if (Game.blackout()) r.push(['energy', `Énergie insuffisante : ${Game.supply()} produite pour ${Game.demand()} demandée. Choisis quoi éteindre.`, 'bad']);
    return r;
  },
};

// Règles du jeu. Aucun affichage ici : ce fichier peut tourner sans navigateur.
// Les fonctions Game.why.* renvoient la raison d'un blocage, ou null si l'action est possible.

const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const weighted = o => { let r = Math.random() * Object.values(o).reduce((a, b) => a + b, 0); for (const k in o) if ((r -= o[k]) < 0) return k; return Object.keys(o)[0]; };
const SAVE_KEY = 'noot-oasis-v2';

let S = null; // état de la partie

const Game = {
  fresh() {
    S = {
      day: 1, hour: DAY_START, acted: false, out: null, over: null, won: false,
      credits: START.credits, casino: { level: 0, plays: 0 },
      res: Object.fromEntries([...Object.keys(ITEMS), 'kit'].map(k => [k, START[k] || 0])),
      gems: Object.fromEntries(Object.keys(GEMS).map(k => [k, 0])), seen: {},
      me: { health: 100, food: 80, water: 80, focus: 80, poisons: {}, fast: false },
      robot: { battery: 80, broken: false, acted: false, mission: null },
      up: {}, gear: {}, car: 0, machines: [], off: [], weather: [], snakes: {}, quests: [],
    };
    S.weather = ['clear', 'clear', 'heat'].map(Game.makeWeather);
    while (S.weather.length < 6) S.weather.push(Game.nextWeather());
    Game.newSnakes();
    Game.newQuests();
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch { /* stockage indisponible */ } },
  load() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!s || s.over) return false;
      S = s;
      if (S.out) { S.out = null; S.hour = DAY_END; } // page rechargée en pleine expédition
      return true;
    } catch { return false; }
  },

  has: id => S.machines.includes(id),
  campLevel: () => CAMP_LEVELS.filter(n => S.machines.length >= n).length,
  nextLevelIn: () => (CAMP_LEVELS[Game.campLevel()] ?? S.machines.length) - S.machines.length,
  machineIds: () => Object.keys(MACHINES).filter(id => MACHINES[id].level <= Game.campLevel()),
  shopIds: () => Object.keys(SHOP).filter(id => {
    const i = SHOP[id];
    return i.level <= Game.campLevel() && (!i.car || i.car === S.car + 1) && (!i.after || S.up[i.after]);
  }),
  bagSize: () => 8 + (S.gear.bag ? 4 : 0) + S.car * 2,
  speed: () => (S.gear.shoes ? 1.15 : 1) * (S.me.fast ? 1.25 : 1) * (S.me.poisons.slow ? .68 : 1),
  forecastDays: () => Game.running('weather') ? 5 : 2,
  today: () => S.weather[0],
  add(kind, n) { if (kind === 'credits') Game.earn(n); else S.res[kind] += n; },
  earn(n) { S.credits += n; if (!S.casino.level && S.credits >= CASINO_UNLOCK) S.casino.level = 1; },
  gain(o) { for (const k in o) S.me[k] = clamp(S.me[k] + o[k], 0, 100); },
  hurt(n, cause) {
    S.me.health = clamp(S.me.health - n, 0, 100);
    if (S.me.health <= 0 && !S.over) S.over = cause;
  },

  // --- Énergie : 1 au départ, plus les sources. Chaque autre machine allumée consomme 1. ---
  supply: (type = Game.today().type) => 1 + S.machines.reduce((a, id) => a + (MACHINES[id].power?.[type] || 0), 0),
  demand: () => S.machines.filter(id => !MACHINES[id].power && !S.off.includes(id)).length,
  blackout: () => Game.demand() > Game.supply(),
  running: id => Game.has(id) && !S.off.includes(id) && !Game.blackout(),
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
      const z = ZONES[zone];
      if (S.car < z.tier) return `Voiture de niveau ${z.tier} requise.`;
      if (S.acted) return Game.why.act();
      if (Game.today().type === 'storm') return 'Tempête de sable : sortie impossible.';
      if (S.me.focus < 10) return 'Il faut 10 de concentration. Repose-toi.';
      // La zone de ravitaillement reste ouverte sans provisions, sinon la partie serait bloquée.
      if (zone !== 'springs' && (S.res.water < z.cost || S.res.food < z.cost)) return `Il faut ${z.cost} eau et ${z.cost} nourriture pour partir.`;
      return null;
    },
    install(id) {
      const m = MACHINES[id];
      if (Game.has(id)) return 'Déjà installée.';
      if (m.level > Game.campLevel()) return `Camp de niveau ${m.level} requis.`;
      if (S.credits < m.cost) return `Il manque ${m.cost - S.credits} crédits.`;
      if (S.acted) return Game.why.act();
      if (S.me.focus < m.focus) return `Il faut ${m.focus} de concentration. Repose-toi.`;
      return null;
    },
    toggle(id) {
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
      if (r.broken) return 'Noot est en panne.';
      return r.acted ? "Noot a déjà fait son action aujourd'hui." : null;
    },
    mission(id) {
      const r = Game.why.robot();
      if (r) return r;
      if (Game.today().type === 'storm') return 'Tempête de sable : sortie impossible.';
      const b = ROBOT_MISSIONS[id].battery;
      return S.robot.battery < b ? `Il faut ${b} % de batterie.` : null;
    },
    charge: () => Game.why.robot() || (S.robot.battery >= 100 ? 'Batterie pleine.' : null),
    feed() {
      if (S.robot.mission) return 'Noot est en mission.';
      if (S.robot.battery >= 100) return 'Batterie pleine.';
      return S.res.food < 1 ? 'Aucune nourriture en réserve.' : null;
    },
    buy(id) {
      const i = SHOP[id];
      if ((i.gear && S.gear[i.gear]) || (i.up && S.up[i.up])) return 'Déjà acheté.';
      return S.credits < i.cost ? `Il manque ${i.cost - S.credits} crédits.` : null;
    },
    use(id) {
      const i = ITEMS[id];
      if (!S.res[id]) return 'Aucun en réserve.';
      const useful = Object.keys(i.gain).some(k => S.me[k] < 100) || (i.cures || []).some(p => S.me.poisons[p]) || (i.speed && !S.me.fast);
      return useful ? null : 'Inutile pour le moment.';
    },
  },

  // --- Actions du scientifique ---
  startExpedition(zone, kit) {
    if (Game.why.expedition(zone)) return false;
    const c = ZONES[zone].cost;
    if (S.res.water >= c && S.res.food >= c) { S.res.water -= c; S.res.food -= c; }
    else { S.me.water = Math.max(5, S.me.water - 15); S.me.food = Math.max(5, S.me.food - 10); }
    if (kit && S.res.kit > 0) S.res.kit--; else kit = false;
    S.me.focus -= 10;
    S.out = { zone, kit, bites: 0, snakes: Game.snakesIn(zone) };
    S.acted = true;
    return true;
  },
  bite(type) { // renvoie le poison reçu, ou null si les guêtres ont bloqué l'attaque
    if (S.out.kit) { S.out.kit = false; return null; }
    const k = SNAKES[type];
    S.out.bites++;
    S.me.poisons[k.poison] = 3;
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
    const m = MACHINES[id];
    S.credits -= m.cost; S.me.focus -= m.focus; S.acted = true; S.hour = DAY_END;
    const full = !m.power && Game.demand() >= Game.supply();
    S.machines.push(id);
    if (full) S.off.push(id); // pas assez d'énergie : livrée éteinte
    Game.track('machine');
    return true;
  },
  repair() {
    if (Game.why.repair()) return false;
    S.me.focus -= 30; S.acted = true; S.hour = DAY_END;
    S.robot.broken = false;
    S.robot.battery = Math.max(S.robot.battery, 40);
    return true;
  },
  use(id) {
    if (Game.why.use(id)) return false;
    const i = ITEMS[id];
    S.res[id]--;
    Game.gain(i.gain);
    for (const p of i.cures || []) delete S.me.poisons[p];
    if (i.speed) S.me.fast = true;
    return true;
  },

  // --- Actions du robot ---
  missionIds: () => Object.keys(ROBOT_MISSIONS).filter(id => !ROBOT_MISSIONS[id].far || S.car > 0),
  missionDays: id => Math.max(1, ROBOT_MISSIONS[id].days - (S.up.speed1 ? 1 : 0) - (S.up.speed2 ? 1 : 0)),
  missionLoot: id => Math.ceil(ROBOT_MISSIONS[id].n * (S.up.belly ? 1.5 : 1)),
  sendRobot(id) {
    if (Game.why.mission(id)) return false;
    const m = ROBOT_MISSIONS[id];
    S.robot.battery -= m.battery;
    S.robot.acted = true;
    const zone = m.zone || Object.keys(ZONES).find(z => ZONES[z].tier === S.car);
    S.robot.mission = { id, zone, start: S.day * 24 + S.hour, end: (S.day + Game.missionDays(id)) * 24 + DAY_START };
    return true;
  },
  chargeRobot() {
    if (Game.why.charge()) return false;
    S.robot.acted = true;
    S.robot.battery = clamp(S.robot.battery + 60, 0, 100);
    return true;
  },
  feedRobot() {
    if (Game.why.feed()) return false;
    S.res.food--;
    S.robot.battery = clamp(S.robot.battery + 30, 0, 100);
    return true;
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
    S.credits -= i.cost;
    for (const k in i.stock || {}) S.res[k] += i.stock[k];
    if (i.gear) S.gear[i.gear] = true;
    if (i.up) S.up[i.up] = true;
    if (i.car) S.car = i.car;
    return true;
  },
  sellGems(id) {
    const n = S.gems[id] * GEMS[id].price;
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
    if (Game.blackout()) r.push(['energy', "Panne de courant : aucune machine n'a tourné.", 'bad']);
    else for (const id of S.machines) if (Game.running(id)) for (const [k, n] of Object.entries(MACHINES[id].daily || {})) {
      Game.add(k, n);
      r.push([k === 'credits' ? 'credit' : k, `${MACHINES[id].name} : +${n}`, 'good']);
    }
    if (type === 'rain') { S.res.water += 4; r.push(['rain', 'Eau de pluie : +4', 'good']); }
    if (S.up.sun) bot.battery = clamp(bot.battery + WEATHER[type].robot, 0, 100);

    Game.gain({ focus: rested ? 65 : 15, food: -HUNGER, water: -THIRST - (type === 'heat' ? 15 : 0) });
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
    if (me.food <= 0) { Game.hurt(20, 'Tu es mort de faim.'); r.push(['food', 'Tu meurs de faim !', 'bad']); }
    if (me.water <= 0) { Game.hurt(30, 'Tu es mort de soif.'); r.push(['water', 'Tu es déshydraté !', 'bad']); }
    if (!me.poisons.venom && me.food > 40 && me.water > 40) Game.gain({ health: 10 });
    if (S.over) return r;

    S.day++; S.hour = DAY_START; S.acted = false; S.casino.plays = 0; me.fast = false;
    S.weather.shift(); S.weather.push(Game.nextWeather());
    Game.newSnakes();

    const storm = Game.today().type === 'storm';
    if (bot.mission) {
      const m = bot.mission;
      if (Math.random() < (storm ? .25 : .05) * (S.up.armor ? .5 : 1)) m.damaged = true;
      if (storm) { m.end += 24; r.push(['robot', 'La tempête retarde Noot d\'un jour.', 'bad']); }
      if (Game.missionHours() <= 0) {
        const n = Math.ceil(Game.missionLoot(m.id) * (m.damaged ? .5 : 1)), gems = m.id === 'gems' || m.id === 'far';
        if (gems) for (let i = 0; i < n; i++) Game.addGem(Game.randomGem(m.zone));
        else { Game.add(m.id, n); Game.track(m.id, n); }
        Game.track('robot');
        r.push(['robot', `Noot est rentré avec ${n} ${gems ? 'pierres' : m.id === 'water' ? "rations d'eau" : 'rations de nourriture'}.`, 'good']);
        if (m.damaged) { bot.broken = true; r.push(['robot', 'Il est en panne : il faut le réparer.', 'bad']); }
        bot.mission = null;
      }
    } else if (!bot.broken) bot.battery = clamp(bot.battery + 10, 0, 100);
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

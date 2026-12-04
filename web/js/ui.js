// Interface : bandeau, téléphone, ordinateur central, fenêtres.
const $ = id => document.getElementById(id);
const ICONS = {
  water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', food: 'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 21V3c-2 2-3 5-3 9h3',
  plant: 'M12 21V11M12 14c-5 0-7-3-7-7 5 0 7 3 7 7zM12 11c0-4 2-7 7-7 0 5-2 7-7 7', gem: 'M7 4h10l4 6-9 11L3 10zM3 10h18M9 10l3 11 3-11',
  credit: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9.5a4 4 0 1 0 0 5', health: 'M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z',
  focus: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', battery: 'M3 8h15v8H3zM21 11v2M6.5 11v2M10 11v2',
  clear: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  heat: 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM17 6h3M17 10h3', wind: 'M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6',
  storm: 'M4 5h16M6 9h13M8 13h9M10 17h5M12 21h1', snake: 'M4 19h9a3.5 3.5 0 0 0 0-7h-3a3.5 3.5 0 0 1 0-7h8M18 5l3-2M18 5l3 2',
  kit: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', bag: 'M6 8h12v12H6zM9 8V6a3 3 0 0 1 6 0v2M9 13h6', quest: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',
  robot: 'M12 3a6 6 0 0 0-6 6v6a6 6 0 0 0 12 0V9a6 6 0 0 0-6-6zM10 9v.1M14 9v.1M10.5 12h3L12 14z', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  build: 'M14 6a4 4 0 0 1 5-3l-2 3 1 1 3-2a4 4 0 0 1-5 5L8 18l-3-3z', me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 4-7 8-7s8 2 8 7', check: 'M5 12l5 5 9-10',
  energy: 'M13 3L5 14h6l-1 7 8-11h-6z', rain: 'M7 15a4 4 0 0 1 0-8 5 5 0 0 1 10 1 3.5 3.5 0 0 1 0 7zM8 18l-1 3M12 18l-1 3M16 18l-1 3',
  car: 'M3 16v-4l3-1 2-4h7l3 4 3 1v4zM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', fruit: 'M12 8c-5-3-8 1-7 6 1 4 4 7 7 5 3 2 6-1 7-5 1-5-2-9-7-6zM12 8c0-3 1-4 3-5',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const btn = (a, label, v = '', cls = '', off = false) => `<button class="${cls}" data-a="${a}" data-v="${v}" ${off ? 'disabled' : ''}>${label}</button>`;
const bar = (icon, name, v, warn = 30) => `<div class="stat"><span>${ic(icon)}${name}</span><b>${Math.round(v)}</b><div class="bar ${v < warn ? 'low' : ''}"><i style="width:${v}%"></i></div></div>`;
// Une ligne avec un bouton ; si l'action est bloquée, la raison est affichée.
const row = (icon, name, desc, a, label, v = '', why = null) => `<div class="row">${ic(icon)}<div><b>${name}</b><p>${desc}</p>${why ? `<p class="why">${why}</p>` : ''}</div>${a ? btn(a, label, v, why ? '' : 'main', !!why) : ''}</div>`;
const clock = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`;

const TABS = { env: ['map', 'Environnement'], cams: ['snake', 'Caméras'], shop: ['bag', 'Boutique'], power: ['energy', 'Énergie'], build: ['build', 'Machines'], quests: ['quest', 'Objectifs'], gems: ['gem', 'Pierres'], robot: ['robot', 'Noot'], casino: ['credit', 'Casino'] };

const UI = {
  tab: 'env', phoneTab: 'me', useKit: true, busy: false, closable: true, cache: {},

  blocked: () => UI.busy || !$('modal').hidden || !$('computer').hidden || !$('title').hidden,
  set(id, html) { // ne touche au DOM que si le contenu change, et conserve le focus clavier
    if (UI.cache[id] === html) return;
    const n = $(id), f = n.contains(document.activeElement) ? document.activeElement.dataset : null, key = f && [f.a, f.v];
    n.innerHTML = UI.cache[id] = html;
    if (key) [...n.querySelectorAll('button')].find(b => b.dataset.a === key[0] && b.dataset.v === key[1])?.focus();
  },
  toast(text, kind = '') {
    const d = document.createElement('div');
    d.className = 'toast ' + kind; d.textContent = text; $('toasts').append(d);
    setTimeout(() => d.remove(), 3400);
  },
  modal(html, closable = true) {
    UI.closable = closable; UI.cache.modalBox = null;
    UI.set('modalBox', html + (closable ? btn('close', 'Fermer', '', 'ghost') : ''));
    $('modal').hidden = false; $('modalBox').scrollTop = 0;
    $('modalBox').querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  },
  close() { if (!$('modal').hidden) { if (UI.closable) $('modal').hidden = true; } else $('computer').hidden = true; World.keys = {}; },

  // --- Bandeau et téléphone ---
  hint() {
    const cure = ['plant', 'sage', 'lotus'].find(i => S.res[i] && ITEMS[i].cures.some(p => S.me.poisons[p]));
    if (cure) return `Empoisonné ! Utilise : ${ITEMS[cure].name} (téléphone, onglet Sac).`;
    if (Game.blackout()) return "Panne de courant ! Choisis quoi éteindre sur l'ordinateur, onglet Énergie.";
    if (S.robot.broken && !S.acted) return 'Noot est en panne. Répare-le sur son socle.';
    if (Object.values(S.gems).some(n => n)) return "Vends tes pierres au QG, depuis l'ordinateur.";
    if (Game.missionIds().some(id => !Game.why.mission(id))) return "Envoie Noot en mission depuis l'ordinateur ou son socle.";
    if (S.acted) return 'Ta journée est faite. Va dormir dans la tente.';
    if (Game.today().type === 'storm') return "Tempête : bricole ou repose-toi à l'abri.";
    if (S.off.some(id => !Game.why.toggle(id))) return "Tu as de l'énergie en trop : rallume une machine.";
    const ready = Game.machineIds().find(id => !Game.why.install(id));
    if (ready) return `Tu peux installer : ${MACHINES[ready].name}.`;
    if (S.me.focus < 30) return 'Concentration basse. Repose-toi.';
    if (S.res.water < 3 || S.res.food < 3) return 'Réserves basses. Pars à la Vallée des sources.';
    return S.won ? "L'oasis est vivante. Continue tant que tu veux." : 'Rapporte des pierres pour financer la prochaine machine.';
  },
  refresh() {
    const w = Game.today(), desert = World.scene === 'desert', run = World.run;
    UI.set('day', `<div class="when"><b>Jour ${S.day}</b><span>Camp niv. ${Game.campLevel()}</span><span>${clock(World.hour)}</span><span>${ic(w.type)}${w.temp} °C</span></div>` + (desert ? '' : `<p>${UI.hint()}</p>`));
    UI.set('res', [['credit', S.credits, 'Crédits'], ['water', S.res.water, 'Eau'], ['food', S.res.food, 'Nourriture'], ['energy', `${Game.demand()}/${Game.supply()}`, 'Énergie demandée / produite']]
      .map(([i, n, t]) => `<span class="${i === 'energy' && Game.blackout() ? 'bad' : ''}" title="${t}" aria-label="${t} : ${n}">${ic(i)}${n}</span>`).join(''));
    const near = UI.blocked() ? null : World.near();
    UI.set('prompt', near ? btn('interact', `<kbd>E</kbd>${near.label}`, near.id) : '');
    UI.set('run', desert && run ? `<span>${ic('bag')}${run.used} / ${Game.bagSize()}</span><div class="bar ${World.hour > 17.5 ? 'low' : ''}"><i style="width:${(DAY_END - World.hour) / 12 * 100}%"></i></div><span>Nuit à 20:00</span>` : '');
    UI.renderPhone();
    if (!$('computer').hidden) UI.renderComputer();
  },
  renderPhone() {
    const t = UI.phoneTab, me = S.me, r = S.robot;
    $('gps').hidden = t !== 'gps';
    UI.set('phoneNav', [['me', 'Moi'], ['bag', 'Sac'], ['robot', 'Noot'], ['gps', 'GPS']].map(([id, n]) => btn('phoneTab', (id === 'gps' ? ic('map') : ic(id)) + n, id, t === id ? 'on' : '')).join(''));
    if (t === 'me') UI.set('phoneBody', bar('health', 'Santé', me.health) + bar('food', 'Faim', me.food) + bar('water', 'Soif', me.water) + bar('focus', 'Concentration', me.focus)
      + (Object.entries(me.poisons).map(([p, n]) => `<p class="state bad">${POISONS[p].name}<small>${POISONS[p].desc}, encore ${n} nuit${n > 1 ? 's' : ''}</small></p>`).join('') || `<p class="state">${me.health < 60 ? 'Blessé' : 'En forme'}${me.fast ? ', plein de piment' : ''}</p>`));
    else if (t === 'bag') UI.set('phoneBody', Object.entries(ITEMS).filter(([id]) => S.res[id]).map(([id, i]) => btn('use', `${ic(i.icon)}<span>${i.name} ×${S.res[id]}<small>${i.desc}</small></span>`, id, 'item', !!Game.why.use(id))).join('') + `<p class="dim">${ic('kit')} Guêtres anti-morsure : ${S.res.kit}</p>`);
    else if (t === 'robot') UI.set('phoneBody', bar('battery', 'Batterie', r.battery, 35) + `<p class="state ${r.broken ? 'bad' : ''}">${UI.robotState()}</p><p class="dim">Améliorations, à acheter au QG</p><ul>`
      + Object.entries(SHOP).filter(([id, i]) => i.up && (S.up[id] || Game.shopIds().includes(id))).map(([u, i]) => `<li class="${S.up[u] ? 'done' : ''}">${ic(S.up[u] ? 'check' : i.icon)}${i.name}</li>`).join('') + '</ul>');
    else UI.set('phoneBody', World.scene === 'desert' ? '<p class="dim">Rouge : serpents. Jaune : jeep. Cyan : Noot.</p>' : `<p class="dim">${UI.robotState()}</p>`);
  },
  robotState() {
    const r = S.robot, h = Math.ceil(Game.missionHours());
    if (r.mission) return `${ROBOT_MISSIONS[r.mission.id].name}. Retour dans ${[h >= 24 ? Math.floor(h / 24) + ' j' : '', h % 24 ? h % 24 + ' h' : ''].join(' ').trim()}.`;
    return r.broken ? 'En panne' : r.acted ? 'A fini sa journée' : 'Disponible';
  },

  // --- Ordinateur ---
  openComputer(tab) { if (tab) UI.tab = tab; $('modal').hidden = true; $('computer').hidden = false; World.path = []; UI.refresh(); $('compBody').scrollTop = 0; },
  renderComputer() {
    UI.set('compNav', Object.entries(TABS).map(([id, [i, n]]) => btn('tab', ic(i) + `<span>${n}</span>`, id, UI.tab === id ? 'on' : '')).join('') + btn('close', 'Quitter', '', 'quit'));
    UI.set('compBody', UI.pages[UI.tab]());
  },
  robotPanel() {
    const r = S.robot;
    return `<h2>Noot, robot pingouin</h2>${bar('battery', 'Batterie', r.battery, 35)}<p class="state ${r.broken ? 'bad' : ''}">${UI.robotState()}</p>`
      + (r.broken ? row('build', 'Réparer Noot', 'Utilise ton action du jour et 30 de concentration.', 'repair', 'Réparer', '', Game.why.repair()) : '')
      + Game.missionIds().map(id => [id, ROBOT_MISSIONS[id], Game.missionDays(id)]).map(([id, m, d]) => row(m.icon, m.name, `${d} jour${d > 1 ? 's' : ''}, ${m.battery} % de batterie, rapporte ${Game.missionLoot(id)}${m.far ? ' pierres rares' : ''}.`, 'send', 'Envoyer', id, Game.why.mission(id))).join('')
      + row('battery', 'Recharger', 'Noot reste au camp : +60 % de batterie.', 'charge', 'Recharger', '', Game.why.charge())
      + (S.up.recycle ? row('food', 'Nourrir Noot', '1 nourriture : +30 % de batterie. Ne prend pas son action.', 'feed', 'Nourrir', '', Game.why.feed()) : '');
  },
  pages: {
    env() {
      return `<h2>Environnement</h2><canvas id="region" width="900" height="400" aria-label="Carte de la région"></canvas>
        <p class="dim">Position 23°41′ N, 5°12′ E. ${S.robot.mission ? 'Itinéraire de Noot en pointillés.' : 'Noot est au camp.'}</p>
        <div class="forecast">${S.weather.slice(0, Game.forecastDays() + 1).map((w, i) => `<div>${ic(w.type)}<b>${i ? i === 1 ? 'Demain' : 'Jour ' + (S.day + i) : "Aujourd'hui"}</b><span>${WEATHER[w.type].name}</span><span>${w.temp} °C</span><span>Énergie ${Game.supply(w.type)}</span></div>`).join('')}</div>
        <p>${WEATHER[Game.today().type].note}</p>`;
    },
    power() {
      const t = Game.today().type, mine = S.machines.map(id => [id, MACHINES[id]]), users = mine.filter(([, m]) => !m.power);
      return `<h2>Énergie</h2><p class="big ${Game.blackout() ? 'bad' : ''}">${Game.demand()} demandée sur ${Game.supply()} produite</p>
        <p>${Game.blackout() ? 'Panne : plus rien ne tourne. Éteins des machines pour relancer les autres.' : "Chaque machine allumée consomme 1. Si la demande dépasse la production, tout s'arrête."}</p>
        <h3>Production, ${WEATHER[t].name.toLowerCase()}</h3>` + row('energy', 'Générateur du camp', 'Produit 1.') + mine.filter(([, m]) => m.power).map(([, m]) => row('energy', m.name, `Produit ${m.power[t]} aujourd'hui.`)).join('')
        + '<h3>Machines</h3>' + (users.map(([id, m]) => row(S.off.includes(id) ? 'storm' : 'check', m.name, `${m.desc} ${S.off.includes(id) ? 'Éteinte.' : Game.blackout() ? 'En panne.' : 'En marche.'}`, 'toggle', S.off.includes(id) ? 'Allumer' : 'Éteindre', id, Game.why.toggle(id))).join('') || '<p>Aucune machine installée.</p>');
    },
    cams: () => `<h2>Caméras à serpents</h2><p>Regarde avant de partir : les serpents changent de zone chaque nuit.</p><div class="cams">${UI.zones().map(([id, z]) => `<figure><canvas id="cam-${id}" width="320" height="200"></canvas><figcaption><b>${z.name}</b>${UI.snakeList(id)}</figcaption></figure>`).join('')}</div>`,
    shop: () => '<h2>Boutique du QG</h2>' + ['Réserves', 'Voiture', 'Équipement', 'Améliorations de Noot'].map(g => [g, Game.shopIds().map(id => [id, SHOP[id]]).filter(([, i]) => i.group === g)]).filter(([, l]) => l.length).map(([g, l]) => `<h3>${g}</h3>` + l.map(([id, i]) => row(i.icon, i.name, i.desc, 'buy', `${i.cost} crédits`, id, Game.why.buy(id))).join('')).join(''),
    build: () => `<h2>Machines</h2><p>Camp niveau ${Game.campLevel()}. ${UI.nextLevel()}</p>` + Game.machineIds().map(id => [id, MACHINES[id]]).map(([id, m]) => Game.has(id) ? row('check', m.name, m.desc) : row('build', m.name, `${m.desc} Concentration : ${m.focus}.`, 'install', `${m.cost} crédits`, id, Game.why.install(id))).join(''),
    quests: () => `<h2>Objectifs du QG</h2><p>Nouveaux objectifs dans ${Game.daysLeftInWeek()} jour${Game.daysLeftInWeek() > 1 ? 's' : ''}.</p>` + S.quests.map((q, i) => row(q.paid ? 'check' : 'quest', q.text, `${q.done} sur ${q.n}`, 'claim', q.paid ? 'Encaissé' : `${q.reward} crédits`, i, q.paid ? 'Récompense reçue.' : q.done < q.n ? 'En cours.' : null)).join(''),
    gems: () => '<h2>Registre des pierres</h2><p>Déclare tes trouvailles au QG contre des crédits. Les plus rares sont loin de la jeep.</p>' + Object.entries(GEMS).map(([id, g]) => `<div class="row"><span class="ic" style="color:${S.seen[id] ? g.color : '#55727a'}">${ic('gem')}</span><div><b>${S.seen[id] ? g.name : 'Pierre inconnue'}</b><p>${S.seen[id] ? `${g.price} crédits pièce. En stock : ${S.gems[id]}.` : "Trouve-la pour l'identifier."}</p></div>${S.seen[id] ? btn('sell', `Vendre · ${S.gems[id] * g.price}`, id, S.gems[id] ? 'main' : '', !S.gems[id]) : ''}</div>`).join(''),
    robot: () => UI.robotPanel(),
    casino: () => Casino.html(),
  },

  // --- Fenêtres du camp ---
  interact(id) {
    World.path = []; World.keys = {};
    if (id === 'home') UI.endExpedition(false);
    else if (id === 'computer') UI.openComputer();
    else if (id === 'dock') UI.modal(UI.robotPanel());
    else if (id === 'jeep') UI.expeditionModal();
    else if (id === 'bed') UI.modal(`<h2>${S.acted ? 'Dormir' : 'Se reposer'}</h2><p>${S.acted ? 'Passer au jour suivant. Concentration +15.' : "Tu n'as rien fait aujourd'hui : te reposer utilise ton action. Concentration +65."}</p>${Game.why.robot() ? '' : "<p class=\"why\">Noot n'a pas encore reçu d'ordre aujourd'hui.</p>"}${Game.blackout() ? '<p class="why">Panne de courant : aucune machine ne produira.</p>' : ''}<div class="btns">${btn('sleep', 'Jusqu\'à demain', '', 'main')}</div>`);
    else if (id.startsWith('m:')) { const k = id.slice(2), m = MACHINES[k]; UI.modal(`<h2>${m.name}</h2><p>${m.desc}</p>` + row('build', `${m.cost} crédits`, `${m.focus} de concentration et ton action du jour.`, 'install', 'Installer', k, Game.why.install(k))); }
  },
  zones: () => Object.entries(ZONES).filter(([, z]) => z.tier <= S.car),
  snakeList(id) {
    const n = {};
    for (const s of Game.snakesIn(id)) n[s] = (n[s] || 0) + 1;
    return Object.entries(n).map(([s, k]) => `${SNAKES[s].name} ×${k}`).join(', ');
  },
  nextLevel() {
    const n = Game.nextLevelIn();
    return n > 0 ? `Encore ${n} machine${n > 1 ? 's' : ''} à installer pour le niveau ${Game.campLevel() + 1}.` : S.won ? 'Le camp est au maximum.' : 'Dernier niveau : le Cœur d\'oasis est à portée.';
  },
  levelUp() {
    const l = Game.campLevel(), list = o => Object.values(o).filter(i => i.level === l).map(i => `<li class="good">${ic(i.icon || 'build')}${i.name}</li>`).join('');
    Sfx.build();
    UI.modal(`<h2>Camp niveau ${l}</h2><p>Nouveautés débloquées :</p><ul class="report">${list(MACHINES)}${list(SHOP)}</ul>`);
  },
  expeditionModal() {
    const kit = S.res.kit > 0, car = Game.shopIds().find(id => SHOP[id].car), far = Object.values(ZONES).find(z => z.tier === S.car + 1);
    UI.modal(`<h2>Partir en expédition</h2><p>Une sortie coûte aussi 10 de concentration. Reviens à la jeep avant la nuit.</p>`
      + UI.zones().map(([id, z]) => row(z.icon, z.name, `${z.goal}. Coût : ${z.cost} eau, ${z.cost} nourriture.<br>${UI.snakeList(id)}`, 'go', 'Partir', id, Game.why.expedition(id))).join('')
      + (car ? row('car', `${far.name} : trop loin`, `${SHOP[car].name}. ${SHOP[car].desc}`, 'buy', `${SHOP[car].cost} crédits`, car, Game.why.buy(car)) : far ? row('car', `${far.name} : trop loin`, `Amélioration de voiture disponible quand le camp atteint le niveau ${SHOP['car' + far.tier].level}.`) : '')
      + `<div class="btns">${btn('kit', kit ? `${ic('kit')}Guêtres anti-morsure : ${UI.useKit ? 'oui' : 'non'}` : 'Aucune guêtre en réserve', '', kit && UI.useKit ? 'on' : '', !kit)}</div>`);
  },
  endExpedition(late) {
    if (!World.run) return;
    const bites = S.out.bites, sum = S.over ? {} : Game.finishExpedition(World.run.bag, late);
    World.run = null;
    if (S.over) return UI.gameOver();
    World.enterCamp(); World.hour = 18; Game.save();
    UI.modal(`<h2>${late ? 'Surpris par la nuit' : 'De retour au camp'}</h2>${late ? '<p class="why">Tu as perdu la moitié de ton sac et tu es blessé.</p>' : ''}<ul class="report">`
      + (Object.entries(sum).map(([k, n]) => `<li>${ic(ITEMS[k]?.icon || 'gem')}${(ITEMS[k] || GEMS[k]).name} ×${n}</li>`).join('') || '<li>Le sac est vide.</li>')
      + (bites ? `<li class="bad">${ic('snake')}${bites} morsure${bites > 1 ? 's' : ''}${Object.keys(S.me.poisons).length ? ' : soigne-toi avant de dormir' : ''}</li>` : '') + '</ul>');
    UI.refresh();
  },
  sleep() {
    if (UI.busy) return;
    UI.busy = true; $('modal').hidden = true; $('fade').classList.add('on');
    setTimeout(() => {
      const report = Game.endDay();
      UI.busy = false; $('fade').classList.remove('on');
      if (S.over) return UI.gameOver();
      World.enterCamp(); Game.save();
      UI.modal(`<h2>Jour ${S.day}</h2><ul class="report">${report.map(([i, t, k = '']) => `<li class="${k}">${ic(i)}${t}</li>`).join('')}</ul><div class="btns">${btn('close', 'Commencer la journée', '', 'main')}</div>`, false);
      UI.closable = true; UI.refresh();
    }, 900);
  },
  gameOver() {
    Game.save(); Sfx.bad(); $('computer').hidden = true;
    UI.modal(`<h2>Le désert a gagné</h2><p>${S.over}</p><p>Tu as tenu ${S.day} jour${S.day > 1 ? 's' : ''} et installé ${S.machines.length} machine${S.machines.length > 1 ? 's' : ''}.</p><div class="btns">${btn('new', 'Recommencer', '', 'main')}</div>`, false);
  },
  start(fresh) {
    if (fresh || !Game.load()) Game.fresh();
    Object.assign(Casino, { hand: null, deal: null, msg: '', bet: 10, game: 'bj' });
    $('title').hidden = $('modal').hidden = $('computer').hidden = true;
    document.body.classList.remove('intro');
    World.enterCamp(); Game.save(); UI.refresh(); Music.start();
    if (fresh) { Sfx.noot(); World.say('Noot noot !'); }
  },

  // --- Boutons ---
  actions: {
    close: () => UI.close(), new: () => UI.start(true), continue: () => UI.start(false),
    interact: v => UI.interact(v), tab: v => { UI.tab = v; $('compBody').scrollTop = 0; }, phoneTab: v => { UI.phoneTab = v; },
    phone: () => document.body.classList.toggle('nophone'),
    mute: () => { Sfx.muted = !Sfx.muted; document.querySelectorAll('.mute').forEach(b => { b.textContent = Sfx.muted ? 'Sans son' : 'Son'; }); },
    kit: () => { UI.useKit = !UI.useKit; UI.expeditionModal(); },
    go: v => { if (Game.startExpedition(v, UI.useKit)) { Game.save(); $('modal').hidden = true; UI.phoneTab = 'gps'; World.enterDesert(); } },
    sleep: () => UI.sleep(),
    music: () => { Music.on = !Music.on; document.querySelectorAll('.music').forEach(b => { b.textContent = Music.on ? 'Musique' : 'Sans musique'; }); },
    use: v => { if (Game.use(v)) { Sfx.pick(); UI.toast(`${ITEMS[v].name} : ${ITEMS[v].desc.toLowerCase()}`); } },
    toggle: v => { if (Game.toggle(v)) Sfx.pick(); },
    feed: () => { if (Game.feedRobot()) { Sfx.noot(); if (!$('modal').hidden) UI.modal(UI.robotPanel()); } },
    send: v => { if (Game.sendRobot(v)) { $('modal').hidden = $('computer').hidden = true; World.robotLeaves(); } },
    charge: () => { if (Game.chargeRobot()) { Sfx.pick(); UI.toast('Noot se recharge : +60 % de batterie.'); if (!$('modal').hidden) UI.modal(UI.robotPanel()); } },
    repair: () => { if (Game.repair()) { $('modal').hidden = $('computer').hidden = true; Sfx.build(); setTimeout(Sfx.noot, 500); World.say('Noot noot !'); } },
    buy: v => { if (Game.buy(v)) { Sfx.cash(); UI.toast(`${SHOP[v].name} : livré.`); if (!$('modal').hidden) UI.expeditionModal(); } },
    sell: v => { if (S.gems[v]) { UI.toast(`+${Game.sellGems(v)} crédits`); Sfx.cash(); } },
    claim: v => { const n = Game.claim(+v); if (n) { UI.toast(`+${n} crédits`); Sfx.cash(); } },
    install: v => {
      const before = Game.campLevel();
      if (!Game.install(v)) return;
      $('modal').hidden = $('computer').hidden = true; World.buildCamp(); Sfx.build();
      Object.assign(World.me, { x: MACHINES[v].pos[0], y: MACHINES[v].pos[1] + (v === 'pump' ? 78 : 62), dir: 1 }); World.bot.trail = [];
      if (!S.robot.mission && !S.robot.broken) Object.assign(World.bot, { x: World.me.x + 45, y: World.me.y + 8 });
      UI.toast(S.off.includes(v) ? `${MACHINES[v].name} : pas assez d'énergie, elle reste éteinte.` : `${MACHINES[v].name} : en service !`, S.off.includes(v) ? 'bad' : '');
      if (Game.campLevel() > before) setTimeout(UI.levelUp, 1800);
      if (v === 'heart') { S.won = true; setTimeout(() => UI.modal(`<h2>L'oasis est vivante</h2><p>En ${S.day} jours, ta tente perdue dans le sable est devenue un refuge qui vit tout seul. Noot est très fier.</p><div class="btns">${btn('close', "Profiter de l'oasis", '', 'main')}${btn('new', 'Nouvelle partie')}</div>`, false) || (UI.closable = true), 2600); }
    },
  },
  init() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-a]');
      if (!b || b.disabled || UI.busy) return;
      const [a, sub] = b.dataset.a.split(':');
      if (a === 'casino') Casino.act(sub, b.dataset.v); else UI.actions[a](b.dataset.v);
      if (S && $('title').hidden) { UI.refresh(); if (!S.out && !S.over) Game.save(); }
      if (!UI.blocked()) document.activeElement?.blur(); // rend le clavier au jeu
    });
    addEventListener('keydown', e => {
      if (!$('title').hidden) return;
      if (e.code === 'Escape') return UI.close();
      if (UI.blocked() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code.startsWith('Arrow')) e.preventDefault();
      World.keys[e.code] = true;
      if (e.repeat) return;
      if (e.code === 'KeyE') { const n = World.near(); if (n) { e.preventDefault(); UI.interact(n.id); } }
      if (e.code === 'KeyT') UI.actions.phone();
    });
    addEventListener('keyup', e => { World.keys[e.code] = false; });
    addEventListener('blur', () => { World.keys = {}; });
  },
  frame() { // cartes et caméras animées
    if (!$('gps').hidden) World.drawRadar($('gps'));
    if ($('computer').hidden) return;
    if ($('region')) World.drawRegion($('region'));
    for (const id in ZONES) if ($('cam-' + id)) World.drawSnakeCam($('cam-' + id), id, Game.snakesIn(id));
  },
};

// --- Démarrage ---
{
  const saved = Game.load();
  if (!saved) Game.fresh();
  World.init($('game')); UI.init(); World.enterCamp(); UI.refresh();
  $('continue').hidden = !saved;
  document.body.classList.toggle('nophone', innerWidth < 760);
  let last = performance.now(), ui = 0;
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    World.update(dt); World.draw(); UI.frame();
    if ((ui += dt) > .12) { ui = 0; UI.refresh(); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

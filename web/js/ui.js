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
  style: 'M8 4l4 2 4-2 5 3-2 4-3-1v10H8V10l-3 1-2-4z',
  tent: 'M3 20L12 4l9 16H3zM12 12v8',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 .92-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 .92 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51.92H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51.92z',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const btn = (a, label, v = '', cls = '', off = false) => `<button class="${cls}" data-a="${a}" data-v="${v}" ${off ? 'disabled' : ''}>${label}</button>`;
const bar = (icon, name, v, warn = 30, tag = null) => `<div class="stat"><span>${ic(icon)}${name}</span><b class="${v < warn ? 'bad' : ''}">${tag ?? Math.round(v)}</b><div class="bar ${v < warn ? 'low' : ''}"><i style="width:${clamp(v, 0, 100)}%"></i></div></div>`;
// Une ligne avec un bouton ; si l'action est bloquée, la raison est affichée.
const row = (icon, name, desc, a, label, v = '', why = null) => `<div class="row">${ic(icon)}<div><b>${name}</b><p>${desc}</p>${why ? `<p class="why">${why}</p>` : ''}</div>${a ? btn(a, label, v, why ? '' : 'main', !!why) : ''}</div>`;
const clock = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`;
const fmtSec = s => { const n = Math.max(0, Math.ceil(s)); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };

const TABS = { env: ['map', 'Environnement'], cams: ['snake', 'Caméras'], shop: ['bag', 'Achat'], power: ['energy', 'Énergie'], tent: ['tent', 'Tente'], quests: ['quest', 'Objectifs'], gems: ['gem', 'Pierres'], robot: ['robot', 'Noot'], style: ['style', 'Style'], casino: ['credit', 'Casino'] };
const SHOP_TAGS = [['all', 'Tout'], ['machine', 'Machine'], ['reserve', 'Réserve'], ['equip', 'Équipement'], ['noot', 'Noot']];

const UI = {
  tab: 'env', phoneTab: 'me', shopTag: 'all', previewDir: 0, nootDir: 0, binding: null, useKit: true, busy: false, closable: true, cache: {},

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
  close() { UI.binding = null; if (!$('modal').hidden) { if (UI.closable) $('modal').hidden = true; } else $('computer').hidden = true; World.keys = {}; },

  // --- Bandeau et téléphone ---
  hint() {
    const cure = ['plant', 'sage', 'lotus'].find(i => S.res[i] && ITEMS[i].cures.some(p => S.me.poisons[p]));
    if (cure) return `Empoisonné ! Utilise : ${ITEMS[cure].name} (téléphone, onglet Sac).`;
    if (S.me.water <= 0 || S.me.food <= 0) {
      const k = S.me.water <= 0 ? 'water' : 'food';
      return S.res[k]
        ? `${k === 'water' ? 'Déshydraté' : 'Affamé'} ! Clique sur ta jauge en haut ou dans le Sac pour ${k === 'water' ? 'boire' : 'manger'}.`
        : `${k === 'water' ? 'Plus d\'eau' : 'Plus de nourriture'} ! Pars en expédition (Vallée des sources) pour en récolter, ou achète un colis.`;
    }
    if (S.me.water < 35 && S.res.water) return 'Tu as très soif : clique sur ta jauge d\'eau en haut (ou dans le Sac) pour boire.';
    if (S.me.food < 35 && S.res.food) return 'Tu as faim : clique sur ta jauge de nourriture en haut (ou dans le Sac) pour manger.';
    if (Game.blackout()) return "Panne de courant ! Choisis quoi éteindre sur l'ordinateur, onglet Énergie.";
    if (S.robot.broken && !S.acted) return 'Noot est en panne. Répare-le sur son socle.';
    if (Object.values(S.gems).some(n => n)) return "Vends tes pierres au QG, depuis l'ordinateur.";
    if (Game.missionIds().some(id => !Game.why.mission(id))) return "Envoie Noot en mission depuis l'ordinateur ou son socle.";
    if (S.acted) return 'Ta journée est faite. Va dormir dans la tente.';
    if (Game.today().type === 'storm') return "Tempête : bricole ou repose-toi à l'abri.";
    if (S.off.some(id => !MACHINES[id].power && !Game.why.toggle(id))) return "Tu as de l'énergie en trop : rallume une machine.";
    const ready = Game.machineIds().find(id => !Game.why.install(id));
    if (ready) return `Tu peux installer : ${MACHINES[ready].name}.`;
    if (S.me.focus < 30) return 'Concentration basse. Repose-toi.';
    if (S.res.water < 3 || S.res.food < 3) return 'Réserves basses : récolte eau et nourriture à la Vallée des sources.';
    return S.won ? "L'oasis est vivante. Continue tant que tu veux." : 'Rapporte des pierres pour financer la prochaine machine.';
  },
  refresh() {
    const w = Game.today(), desert = World.scene === 'desert', run = World.run, me = S.me;
    UI.set('day', `<div class="when"><b>Jour ${S.day}</b><span>Camp niv. ${Game.campLevel()}</span><span>${clock(World.hour)}</span><span>${ic(w.type)}${w.temp} °C</span></div>` + (desert ? '' : `<p>${UI.hint()}</p>`));
    if ($('effects')) {
      const fxHtml = Object.entries(me.effects || {}).map(([id, e]) => {
        const meta = SIDE_EFFECTS[id] || { name: id, color: '#ffc04a' };
        const pct = clamp(e.left / e.total * 100, 0, 100);
        return `<div class="fx-pill" title="${meta.desc || ''}"><div class="fx-top"><b style="color:${meta.color}">${meta.name}</b><span>${Math.ceil(e.left)} s</span></div>${meta.badge ? `<small class="fx-warn">${meta.badge}</small>` : ''}<div class="bar"><i style="width:${pct}%;background:${meta.color}"></i></div></div>`;
      }).join('');
      UI.set('effects', fxHtml);
    }
    const gauge = (kind, val, stock, tip) => {
      const low = val < 35, zero = val <= 0;
      return `<button class="hud-gauge ${low ? 'low' : ''} ${zero ? 'zero' : ''}" data-a="quickEat" data-v="${kind}" title="${tip}" aria-label="${tip}">${ic(kind)}<span class="gbar"><i style="width:${clamp(val, 0, 100)}%"></i></span><small class="${stock ? '' : 'bad'}">×${stock}</small></button>`;
    };
    const starveHud = me.starve != null
      ? `<span class="starve-timer" title="Mange et bois avant la fin du chrono !">${ic(me.water <= 0 ? 'water' : 'food')}${me.food <= 0 && me.water <= 0 ? 'Manger & boire' : me.water <= 0 ? 'Boire' : 'Manger'} · ${fmtSec(me.starve)}</span>`
      : '';
    UI.set('res',
      starveHud
      + `<span title="Crédits" aria-label="Crédits : ${S.credits}">${ic('credit')}${S.credits}</span>`
      + gauge('water', me.water, S.res.water, `Soif — Clique pour boire 1 ration (+${MEAL}). En réserve : ${S.res.water}.`)
      + gauge('food', me.food, S.res.food, `Faim — Clique pour manger 1 ration (+${MEAL}). En réserve : ${S.res.food}.`)
      + `<span class="${Game.blackout() ? 'bad' : ''}" title="Énergie demandée / produite">${ic('energy')}${Game.demand()}/${Game.supply()}</span>`);
    const near = UI.blocked() ? null : World.near();
    UI.set('prompt', near ? btn('interact', `<kbd>${Settings.label('interact')}</kbd>${near.label}`, near.id) : '');
    UI.set('run', desert && run ? `<span>${ic('bag')}${run.used} / ${Game.bagSize()}</span><div class="bar ${World.hour > 17.5 ? 'low' : ''}"><i style="width:${(DAY_END - World.hour) / 12 * 100}%"></i></div><span>Nuit à 20:00</span>` : '');
    UI.renderPhone();
    if (!$('computer').hidden) UI.renderComputer();
    if (!$('modal').hidden && $('modalBox').querySelector('.noot-dock')) UI.set('modalBox', UI.robotPanel() + btn('close', 'Fermer', '', 'ghost'));
    const bm = !$('modal').hidden ? $('modalBox').querySelector('.build-modal') : null;
    if (bm) {
      const k = bm.dataset.m;
      UI.set('modalBox', (Game.isBuilding(k) ? UI.buildingModal(k) : UI.machineModal(k)) + btn('close', 'Fermer', '', 'ghost'));
    }
  },
  updateTitleKeys() {
    const el = $('titleKeys');
    if (!el) return;
    const mv = Settings.mouseSteer
      ? `<kbd>${Settings.label('up')}</kbd> + souris pour avancer`
      : `<kbd>${Settings.label('up')}${Settings.label('left')}${Settings.label('down')}${Settings.label('right')}</kbd> ou clic pour marcher`;
    el.innerHTML = `${mv} <kbd>${Settings.label('interact')}</kbd> pour agir <kbd>${Settings.label('run')}</kbd> pour courir <kbd>${Settings.label('phone')}</kbd> pour le téléphone`;
  },
  renderPhone() {
    const t = UI.phoneTab, me = S.me, r = S.robot;
    if ($('phoneClock')) $('phoneClock').textContent = clock(World.hour);
    if ($('phoneSig')) {
      const bars = Game.today().type === 'storm' ? 1 : World.scene === 'desert' ? 2 : 3;
      const bat = Math.round(r.battery);
      UI.set('phoneSig', `<span class="sig">${[1, 2, 3].map(n => `<i class="${n <= bars ? 'on' : ''}"></i>`).join('')}</span><span class="bat" title="Batterie de Noot : ${bat} %"><i style="width:${bat}%"></i></span>`);
    }
    $('phoneBtn')?.classList.toggle('alert', Object.keys(me.poisons).length > 0 || me.water < 35 || me.food < 35);
    $('gps').hidden = t !== 'gps';
    UI.set('phoneNav', [['me', 'Moi'], ['bag', 'Sac'], ['robot', 'Noot'], ['gps', 'GPS']].map(([id, n]) => btn('phoneTab', (id === 'gps' ? ic('map') : ic(id)) + n, id, t === id ? 'on' : '')).join(''));
    const foodTag = me.food <= 0 ? (me.starve != null ? `Urgence ${fmtSec(me.starve)}` : 'Affamé !') : me.food < 35 ? 'Affamé !' : me.food < 70 ? 'Petit creux' : 'Rassasié';
    const waterTag = me.water <= 0 ? (me.starve != null ? `Urgence ${fmtSec(me.starve)}` : 'Déshydraté !') : me.water < 35 ? 'Très soif !' : me.water < 70 ? 'Soif' : 'Hydraté';
    if (t === 'me') UI.set('phoneBody',
      bar('health', 'Santé', me.health, 35)
      + bar('food', 'Faim', me.food, 35, foodTag)
      + bar('water', 'Soif', me.water, 35, waterTag)
      + bar('focus', 'Concentration', me.focus)
      + ((me.food < 75 && S.res.food) || (me.water < 75 && S.res.water)
        ? `<div class="quick-eat">${me.food < 75 && S.res.food ? btn('use', `${ic('food')}Manger (×${S.res.food})`, 'food', 'main') : ''}${me.water < 75 && S.res.water ? btn('use', `${ic('water')}Boire (×${S.res.water})`, 'water', 'main') : ''}</div>`
        : (me.food < 45 || me.water < 45) ? '<p class="why">Récolte eau et dattes en expédition (Vallée des sources) pour te nourrir !</p>' : '')
      + (Object.entries(me.poisons).map(([p, n]) => `<p class="state bad">${POISONS[p].name}<small>${POISONS[p].desc}, encore ${n} nuit${n > 1 ? 's' : ''}</small></p>`).join('') || `<p class="state">${me.health < 60 ? 'Blessé' : 'En forme'}${me.fast ? ', plein de piment' : ''}</p>`)
      + (World.scene === 'camp' ? btn('openStyle', `${ic('style')}<span>Personnaliser</span>`, '', 'item') : ''));
    else if (t === 'bag') UI.set('phoneBody',
      '<p class="dim bag-tip">Clique pour manger, boire ou te soigner. Récolte eau et nourriture en expédition (sources, dattes, figues) — elles servent aussi au repas du soir.</p>'
      + (Object.entries(ITEMS).filter(([id]) => S.res[id]).map(([id, i]) => btn('use', `${ic(i.icon)}<span>${i.name} ×${S.res[id]}<small>${i.desc}</small></span>`, id, 'item', !!Game.why.use(id))).join('') || '<p class="why">Sac vide : pars récolter à la Vallée des sources !</p>')
      + `<p class="dim">${ic('kit')} Guêtres anti-morsure : ${S.res.kit}</p>`);
    else if (t === 'robot') UI.set('phoneBody', bar('health', 'Vie', r.health, 35) + bar('battery', 'Batterie', r.battery, 35) + `<p class="state ${r.broken || r.recover > 0 ? 'bad' : ''}">${UI.robotState()}</p><p class="dim">Améliorations, à acheter au QG</p><ul>`
      + Object.entries(SHOP).filter(([id, i]) => i.up && (S.up[id] || Game.shopIds().includes(id))).map(([u, i]) => `<li class="${S.up[u] ? 'done' : ''}">${ic(S.up[u] ? 'check' : i.icon)}${i.name}</li>`).join('') + '</ul>');
    else UI.set('phoneBody', World.scene === 'desert' ? '<p class="dim">Rouge : serpents. Jaune : jeep. Cyan : Noot.</p>' : `<p class="dim">${UI.robotState()}</p>`);
  },
  robotState() {
    const r = S.robot, h = Math.ceil(Game.missionHours());
    if (r.mission) {
      const mName = r.mission.name || ROBOT_MISSIONS[r.mission.id]?.name || 'En mission';
      const rate = r.mission.rate ? ` (${r.mission.rate} % réussite)` : '';
      return `${mName}${rate}. Retour dans ${[h >= 24 ? Math.floor(h / 24) + ' j' : '', h % 24 ? h % 24 + ' h' : ''].join(' ').trim()}.`;
    }
    if (r.recover > 0) return `K.O. — Récupère sur son socle (${Math.ceil(r.recover)} s).`;
    if (r.broken) return 'En panne';
    if (r.health < 50) return r.acted ? 'Blessé — A fini sa journée' : 'Blessé — Disponible';
    return r.acted ? 'A fini sa journée' : 'Disponible';
  },

  // --- Ordinateur ---
  openComputer(tab) { if (tab) UI.tab = tab; $('modal').hidden = true; $('computer').hidden = false; World.path = []; UI.refresh(); $('compBody').scrollTop = 0; },
  renderComputer() {
    UI.set('compNav', Object.entries(TABS).map(([id, [i, n]]) => btn('tab', ic(i) + `<span>${n}</span>`, id, UI.tab === id ? 'on' : '')).join('') + btn('settings', ic('settings') + '<span>Paramètres</span>', '', 'sep') + btn('close', 'Quitter', '', 'quit'));
    UI.set('compBody', UI.pages[UI.tab]());
  },
  settingsPanel() {
    const controls = [
      ['up', 'Avancer (Haut)'],
      ['down', 'Reculer (Bas)'],
      ['left', 'Gauche'],
      ['right', 'Droite'],
      ['run', 'Courir'],
      ['interact', 'Interagir'],
      ['phone', 'Téléphone'],
    ];
    return `<h2>Paramètres</h2>
      <h3>Déplacement</h3>
      <div class="row">
        ${ic('map')}
        <div>
          <b>Avancer vers la souris</b>
          <p>En maintenant <kbd>${Settings.label('up')}</kbd>, ton personnage avance directement vers le curseur de la souris.</p>
        </div>
        ${btn('mouseSteer', Settings.mouseSteer ? 'Activé' : 'Désactivé', '', Settings.mouseSteer ? 'on' : '')}
      </div>
      <h3>Contrôles clavier</h3>
      <div class="seg tags">
        ${btn('preset', 'ZQSD', 'azerty')}
        ${btn('preset', 'WASD', 'qwerty')}
        ${btn('preset', 'Flèches', 'arrows')}
        ${btn('resetKeys', 'Réinitialiser')}
      </div>
      <p class="dim">${UI.binding ? 'Appuie sur la nouvelle touche (Échap pour annuler)…' : 'Clique sur une touche pour la modifier.'}</p>
      ${controls.map(([id, name]) => `<div class="row key-row"><div><b>${name}</b></div>${btn('rebind', UI.binding === id ? 'Appuie…' : Settings.label(id), id, UI.binding === id ? 'on key-cap' : 'key-cap')}</div>`).join('')}`;
  },
  refreshSettingsModal() {
    if (!$('modal').hidden && $('modalBox').querySelector('.key-row')) {
      UI.set('modalBox', UI.settingsPanel() + btn('close', 'Fermer', '', 'ghost'));
    }
  },
  robotPanel() {
    const r = S.robot, lvl = Game.nootLvl(), next = NOOT_LEVELS[(r.level || 1) + 1];
    const offers = (r.offers || []).map((m, i) => {
      const d = Game.missionDays(m), rate = Game.missionSuccess(m);
      const cls = rate >= 75 ? 'good' : rate >= 50 ? 'mid' : 'bad';
      const loot = Game.missionLootList(m).map(([,, label]) => label).join(', ');
      const zName = ZONES[m.zone]?.name || '';
      const desc = `${zName} · ${d} jour${d > 1 ? 's' : ''}, ${m.battery} % batterie · Rapporte : ${loot}.<br><span class="rate ${cls}">Réussite : ${rate} %</span>`;
      return row(m.icon, m.name, desc, 'send', 'Envoyer', String(i), Game.why.mission(i));
    }).join('');
    const customRow = Game.nootCanCustomize()
      ? row('style', 'Personnaliser Noot', 'Couleurs, accessoires et skins achetables pour Noot.', 'openNootStyle', 'Personnaliser')
      : row('style', 'Personnaliser Noot (verrouillé)', `Débloqué au niveau ${NOOT_CUSTOM_LEVEL} de Noot (actuellement niveau ${r.level}). Fais-le évoluer ci-dessous !`, 'openNootStyle', `Niv. ${NOOT_CUSTOM_LEVEL}`, '', `Atteins le niveau ${NOOT_CUSTOM_LEVEL} de Noot.`);
    const evoRow = next
      ? row('build', `Évoluer → Niv. ${r.level + 1} · ${next.name}`, `${next.desc}<br>Pièce : <b>${next.gear}</b> · Critère : ${r.done}/${next.missions} missions terminées.`, 'evolveNoot', `${Game.price(next.cost)} crédits`, '', Game.why.evolveNoot())
      : row('check', `Niveau ${r.level} · ${lvl.name}`, `Noot est au niveau maximum (${lvl.gear}) !`);
    const healCost = Game.healCost();
    const intro = r.level === 1
      ? '<p class="why">Noot est un vieux robot cabossé et fragile : répare-le et fais-le évoluer en ajoutant de nouvelles pièces !</p>'
      : `<p class="dim">Niveau ${r.level} · <b>${lvl.name}</b> (${lvl.gear}) · ${r.done} mission${r.done > 1 ? 's' : ''} accomplie${r.done > 1 ? 's' : ''}</p>`;
    return `<h2 class="noot-dock">Noot, robot pingouin · Niv. ${r.level}</h2>${intro}${bar('health', 'Vie', r.health, 35)}${bar('battery', 'Batterie', r.battery, 35)}<p class="state ${r.broken || r.recover > 0 ? 'bad' : ''}">${UI.robotState()}</p>`
      + '<h3>Évolution & Pièces</h3>' + evoRow + customRow
      + (r.broken ? row('build', 'Réparer Noot', 'Utilise ton action du jour et 30 de concentration.', 'repair', 'Réparer', '', Game.why.repair()) : '')
      + '<h3>Missions disponibles (3 aléatoires)</h3>'
      + offers
      + '<h3>Entretien</h3>'
      + row('battery', 'Recharger', `Noot reste au camp : +${Game.tentLv('dock') >= 2 ? 75 : 60} % batterie (+5 % vie).`, 'charge', 'Recharger', '', Game.why.charge())
      + row('health', 'Réparer la coque', `Restaure +45 % vie à Noot. Coûte ${healCost} crédits et ${NOOT_HEAL_FOCUS} concentration (ne prend pas son action).`, 'healRobot', `${healCost} crédits`, '', Game.why.healRobot())
      + (S.up.recycle ? row('food', 'Nourrir Noot', '1 nourriture : +30 % batterie (+5 % vie). Ne prend pas son action.', 'feed', 'Nourrir', '', Game.why.feed()) : '');
  },
  tentPanel() {
    const t = S.tent;
    const sw = (part, list, cur) => `<div class="swatches">${list.map((x, i) => `<button class="swatch ${cur === i ? 'on' : ''}" style="background:${x.a}" title="${x.name}" aria-label="${x.name}" data-a="tentLook:${part}" data-v="${i}"></button>`).join('')}</div>`;
    const themes = Object.entries(TENT_THEMES).map(([id, th]) => {
      const owned = t.owned.includes(id), worn = t.theme === id, why = Game.why.tentTheme(id), cost = Game.price(th.cost);
      const act = worn ? btn('tentTheme', 'Équipé', id, 'on', true)
        : owned ? btn('tentTheme', 'Appliquer', id, 'main')
          : btn('tentTheme', `${cost} crédits`, id, why ? '' : 'main', !!why);
      return `<div class="row"><span class="badge" style="background:${th.a};border-color:${th.b}"></span><div><b>${th.name}</b><p>${th.desc}</p>${!owned && why ? `<p class="why">${why}</p>` : ''}</div>${act}</div>`;
    }).join('');
    const ups = Object.entries(TENT_UPGRADES).map(([id, u]) => {
      const lv = Game.tentLv(id), cur = u.levels[lv], next = u.levels[lv + 1];
      if (!next) return row('check', `${u.name} · Niv. ${lv} (max)`, `${cur.name} — ${cur.desc}`);
      return row(u.icon, `${u.name} · Niv. ${lv} → ${lv + 1} (${next.name})`, `Actuel : ${cur.name}. Prochain : ${next.desc}`, 'tentUp', `${Game.price(next.cost)} crédits`, id, Game.why.tentUp(id));
    }).join('');
    return `<h2 class="tent-panel">Ma tente</h2>
      <p class="dim">Personnalise l'esthétique de ta tente et améliore ses équipements intérieurs.</p>
      <h3>Améliorations de l'intérieur</h3>${ups}
      <h3>Sol & Tapis (gratuits)</h3>
      <div class="style-opts">
        <div class="opt-row"><span class="dim">Plancher</span>${sw('floor', TENT_FLOORS, t.floor)}</div>
        <div class="opt-row"><span class="dim">Tapis</span>${sw('rug', TENT_RUGS, t.rug)}</div>
      </div>
      <h3>Toile & Couleurs de la tente</h3>${themes}`;
  },
  nootStylePanel() {
    const st = S.nootStyle;
    const swatches = (part, list, cur) => `<div class="swatches">${list.map((x, i) => `<button class="swatch ${cur === i ? 'on' : ''}" style="background:${x.color}" title="${x.name}" aria-label="${x.name}" data-a="nootStyle:${part}" data-v="${i}"></button>`).join('')}</div>`;
    const skins = Object.entries(NOOT_SKINS).map(([id, o]) => {
      const owned = st.owned.includes(id), worn = st.skin === id, why = Game.why.nootSkin(id);
      const act = worn
        ? btn('nootSkin', 'Équipé', id, 'on', true)
        : owned
          ? btn('nootSkin', 'Équiper', id, 'main')
          : btn('nootSkin', `${o.cost} crédits`, id, why ? '' : 'main', !!why);
      return `<div class="row"><span class="badge" style="background:${o.badge};border-color:${o.trim}"></span><div><b>${o.name}</b><p>${o.desc}</p>${!owned && why ? `<p class="why">${why}</p>` : ''}</div>${act}</div>`;
    }).join('');
    return `<h2>Personnaliser Noot</h2>
      <div class="style-top">
        <div class="preview-wrap"><canvas id="nootPreview" width="180" height="170" aria-label="Aperçu de Noot"></canvas><div class="seg">${btn('turnNoot', 'Tourner')}${btn('testNoot', 'Noot !')}</div></div>
        <div class="style-opts">
          <div class="opt-row"><span class="dim">Plumage</span>${swatches('body', NOOT_BODIES, st.body)}</div>
          <div class="opt-row"><span class="dim">Bec & pattes</span>${swatches('beak', NOOT_BEAKS, st.beak)}</div>
          <div class="opt-row"><span class="dim">LED & détails</span>${swatches('led', NOOT_LEDS, st.led)}</div>
          <div class="opt-row"><span class="dim">Accessoire</span><div class="seg">${Object.entries(NOOT_ACC).map(([id, h]) => btn('nootStyle:acc', h.name, id, st.acc === id ? 'on' : '')).join('')}</div></div>
        </div>
      </div>
      <h3>Skins de Noot</h3>${skins}
      <div class="btns">${btn('openDock', 'Retour au socle')}</div>`;
  },
  drawNootPreview(cv) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height;
    box(c, 0, 0, w, h, 10, '#0c2a30');
    el(c, w / 2, h - 26, 54, 18, '#29505a');
    el(c, w / 2, h - 28, 46, 13, '#37505c');
    ring(c, w / 2, h - 28, 34, 9, (NOOT_LEDS[S.nootStyle?.led] || NOOT_LEDS[0]).color, 2.5);
    c.save();
    c.translate(w / 2, h - 28);
    c.scale(2.3, 2.3);
    Art.penguin(c, UI.nootDir, World.t * 4, false, World.t, S.nootStyle);
    c.restore();
  },
  stylePanel() {
    const st = S.style;
    const swatches = (part, list, cur) => `<div class="swatches">${list.map((x, i) => `<button class="swatch ${cur === i ? 'on' : ''}" style="background:${x.color}" title="${x.name}" aria-label="${x.name}" data-a="style:${part}" data-v="${i}"></button>`).join('')}</div>`;
    const outfits = Object.entries(OUTFITS).map(([id, o]) => {
      const owned = st.owned.includes(id), worn = st.outfit === id, why = Game.why.outfit(id);
      const act = worn
        ? btn('outfit', 'Portée', id, 'on', true)
        : owned
          ? btn('outfit', 'Équiper', id, 'main')
          : btn('outfit', `${o.cost} crédits`, id, why ? '' : 'main', !!why);
      return `<div class="row"><span class="badge" style="background:${o.coat};border-color:${o.trim}"></span><div><b>${o.name}</b><p>${o.desc}</p>${!owned && why ? `<p class="why">${why}</p>` : ''}</div>${act}</div>`;
    }).join('');
    return `<h2>Personnalisation</h2>
      <div class="style-top">
        <div class="preview-wrap"><canvas id="preview" width="180" height="170" aria-label="Aperçu du scientifique"></canvas>${btn('turnPreview', 'Tourner')}</div>
        <div class="style-opts">
          <div class="opt-row"><span class="dim">Peau</span>${swatches('skin', SKINS, st.skin)}</div>
          <div class="opt-row"><span class="dim">Écharpe</span>${swatches('scarf', SCARVES, st.scarf)}</div>
          <div class="opt-row"><span class="dim">Visière</span>${swatches('visor', VISORS, st.visor)}</div>
          <div class="opt-row"><span class="dim">Couvre-chef</span><div class="seg">${Object.entries(HATS).map(([id, h]) => btn('style:hat', h.name, id, st.hat === id ? 'on' : '')).join('')}</div></div>
        </div>
      </div>
      <h3>Tenues</h3>${outfits}`;
  },
  drawPreview(cv) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height;
    box(c, 0, 0, w, h, 10, '#0c2a30');
    el(c, w / 2, h - 26, 54, 18, '#29505a');
    el(c, w / 2, h - 28, 46, 13, '#d9b378');
    c.save();
    c.translate(w / 2, h - 28);
    c.scale(2.1, 2.1);
    Art.scientist(c, UI.previewDir, World.t * 4, false, S.style);
    c.restore();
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
      const gens = mine.filter(([, m]) => m.power).map(([id, m]) => {
        if (!m.fuel) return row('energy', m.name, `Produit ${m.power[t]} aujourd'hui.`);
        const off = S.off.includes(id), ok = Game.hasFuel(id);
        const fuelTxt = Object.entries(m.fuel).map(([k, n]) => `${n} ${ITEMS[k].name.toLowerCase()}`).join(', ');
        const desc = off
          ? `Éteinte. Consomme ${fuelTxt}/jour pour +${m.power[t]} énergie.`
          : ok
            ? `Produit ${m.power[t]} aujourd'hui. Consomme ${fuelTxt}/jour.`
            : `À sec : il faut ${fuelTxt} en réserve (0 énergie).`;
        return row(off || !ok ? 'storm' : 'energy', m.name, desc, 'toggle', off ? 'Allumer' : 'Éteindre', id, Game.why.toggle(id));
      }).join('');
      return `<h2>Énergie</h2><p class="big ${Game.blackout() ? 'bad' : ''}">${Game.demand()} demandée sur ${Game.supply()} produite</p>
        <p>${Game.blackout() ? 'Panne : plus rien ne tourne. Éteins des machines pour relancer les autres.' : "Chaque machine allumée consomme 1. Si la demande dépasse la production, tout s'arrête."}</p>
        <h3>Production, ${WEATHER[t].name.toLowerCase()}</h3>` + row('energy', 'Générateur du camp', 'Produit 1.') + gens
        + '<h3>Machines</h3>' + (users.map(([id, m]) => row(S.off.includes(id) ? 'storm' : 'check', m.name, `${m.desc} ${S.off.includes(id) ? 'Éteinte.' : Game.blackout() ? 'En panne.' : 'En marche.'}`, 'toggle', S.off.includes(id) ? 'Allumer' : 'Éteindre', id, Game.why.toggle(id))).join('') || '<p>Aucune machine installée.</p>');
    },
    cams: () => `<h2>Caméras à serpents</h2><p>Regarde avant de partir : les serpents changent de zone chaque nuit.</p><div class="cams">${UI.zones().map(([id, z]) => `<figure><canvas id="cam-${id}" width="320" height="200"></canvas><figcaption><b>${z.name}</b>${UI.snakeList(id)}</figcaption></figure>`).join('')}</div>`,
    shop() {
      const tag = UI.shopTag;
      const ids = Game.shopIds().map(id => [id, SHOP[id]]);
      const shopRows = list => list.map(([id, i]) => row(i.icon, i.name, i.desc, 'buy', `${Game.price(i.cost)} crédits`, id, Game.why.buy(id))).join('');
      const blocks = [];
      if (tag === 'all' || tag === 'machine') {
        blocks.push(`<h3>Machines</h3><p class="dim">Camp niveau ${Game.campLevel()}. ${UI.nextLevel()}</p>`
          + Game.machineIds().map(id => [id, MACHINES[id]]).map(([id, m]) => {
            if (Game.has(id)) return row('check', m.name, m.desc);
            if (Game.isBuilding(id)) return row('build', m.name, `En construction : ${fmtSec(S.building[id].left)} restantes (ou dors jusqu'au lendemain).`, 'install', 'En chantier', id, 'En cours de construction.');
            return row('build', m.name, `${m.desc} Concentration : ${m.focus}. Construction : ${fmtSec(Game.buildTime(id))}.`, 'install', `${Game.price(m.cost)} crédits`, id, Game.why.install(id));
          }).join(''));
      }
      if (tag === 'all' || tag === 'reserve') {
        const l = ids.filter(([, i]) => i.group === 'Réserves');
        if (l.length) blocks.push('<h3>Réserves</h3>' + shopRows(l));
      }
      if (tag === 'all' || tag === 'equip') {
        const l = ids.filter(([, i]) => i.group === 'Équipement' || i.group === 'Voiture');
        if (l.length) blocks.push('<h3>Équipement</h3>' + shopRows(l));
      }
      if (tag === 'all' || tag === 'noot') {
        const l = ids.filter(([, i]) => i.group === 'Améliorations de Noot');
        if (l.length) blocks.push('<h3>Noot</h3>' + shopRows(l));
      }
      return `<h2>Achat</h2><div class="seg tags">${SHOP_TAGS.map(([id, n]) => btn('shopTag', n, id, tag === id ? 'on' : '')).join('')}</div>`
        + (blocks.join('') || '<p class="dim">Rien de disponible dans cette catégorie pour le moment.</p>');
    },
    tent: () => UI.tentPanel(),
    quests: () => `<h2>Objectifs du QG</h2><p>Nouveaux objectifs dans ${Game.daysLeftInWeek()} jour${Game.daysLeftInWeek() > 1 ? 's' : ''}.</p>` + S.quests.map((q, i) => row(q.paid ? 'check' : 'quest', q.text, `${q.done} sur ${q.n}`, 'claim', q.paid ? 'Encaissé' : `${q.reward} crédits`, i, q.paid ? 'Récompense reçue.' : q.done < q.n ? 'En cours.' : null)).join(''),
    gems: () => { const m = 1 + (Game.tentLv('computer') - 1) * .1; return '<h2>Registre des pierres</h2><p>Déclare tes trouvailles au QG contre des crédits. Les plus rares sont loin de la jeep.</p>' + Object.entries(GEMS).map(([id, g]) => `<div class="row"><span class="ic" style="color:${S.seen[id] ? g.color : '#55727a'}">${ic('gem')}</span><div><b>${S.seen[id] ? g.name : 'Pierre inconnue'}</b><p>${S.seen[id] ? `${Math.round(g.price * m)} crédits pièce. En stock : ${S.gems[id]}.` : "Trouve-la pour l'identifier."}</p></div>${S.seen[id] ? btn('sell', `Vendre · ${Math.round(S.gems[id] * g.price * m)}`, id, S.gems[id] ? 'main' : '', !S.gems[id]) : ''}</div>`).join(''); },
    robot: () => UI.robotPanel(),
    style: () => UI.stylePanel(),
    casino: () => Casino.html(),
  },

  // --- Fenêtres du camp ---
  interact(id) {
    World.path = []; World.keys = {};
    if (id === 'home') UI.endExpedition(false);
    else if (id === 'computer') UI.openComputer();
    else if (id === 'wardrobe') UI.modal(UI.stylePanel());
    else if (id === 'dock') UI.modal(UI.robotPanel());
    else if (id === 'jeep') UI.expeditionModal();
    else if (id === 'bed') UI.modal(`<h2>${S.acted ? 'Dormir' : 'Se reposer'}</h2><p>${S.acted ? 'Passer au jour suivant. Concentration +15.' : "Tu n'as rien fait aujourd'hui : te reposer utilise ton action. Concentration +65."}</p>${Game.why.robot() ? '' : "<p class=\"why\">Noot n'a pas encore reçu d'ordre aujourd'hui.</p>"}${Game.blackout() ? '<p class="why">Panne de courant : aucune machine ne produira.</p>' : ''}<div class="btns">${btn('sleep', 'Jusqu\'à demain', '', 'main')}</div>`);
    else if (id.startsWith('m:')) {
      const k = id.slice(2), m = MACHINES[k];
      if (Game.isBuilding(k)) UI.modal(UI.buildingModal(k));
      else if (!Game.has(k)) UI.modal(`<h2>${m.name}</h2><p>${m.desc}</p>` + row('build', `${m.cost} crédits`, `${m.focus} de concentration · Temps de construction : ${fmtSec(Game.buildTime(k))} (ou dors pour terminer).`, 'install', 'Construire', k, Game.why.install(k)));
      else UI.modal(UI.machineModal(k));
    }
  },
  buildingModal(k) {
    const m = MACHINES[k], b = S.building[k], pct = b ? Math.round((1 - b.left / b.total) * 100) : 100;
    return `<h2 class="build-modal" data-m="${k}">${m.name}</h2>
      <p>${m.desc}</p>
      ${bar('build', 'Construction en cours', pct, 0, b ? fmtSec(b.left) : 'Terminé')}
      <p class="dim">Le chantier avance pendant que tu joues. Tu peux aussi dormir dans la tente pour terminer la construction au jour suivant.</p>`;
  },
  machineModal(k) {
    const m = MACHINES[k], t = Game.today().type, off = S.off.includes(k), online = Game.machineOnline(k), done = !!S.mActed[k];
    const canToggle = !m.power || !!m.fuel;
    const status = off
      ? 'Éteinte manuellement.'
      : m.power
        ? (m.fuel && !Game.hasFuel(k) ? 'À sec : pas assez de ressources en réserve.' : online ? `En marche : produit ${Game.powerOf(k)} énergie aujourd'hui.` : `À l'arrêt aujourd'hui (${WEATHER[t].name.toLowerCase()}).`)
        : (Game.blackout() ? 'En panne de courant.' : 'En marche.');
    const powerRow = canToggle
      ? row(off ? 'storm' : 'energy', 'Alimentation', status, 'toggleMachine', off ? 'Allumer' : 'Éteindre', k, Game.why.toggle(k))
      : `<p class="state">${status}</p>`;
    const acts = {
      condenser: ['water', 'Boire un verre frais', '+35 soif gratuitement sur place (1×/jour).', 'Boire'],
      pump:      ['water', 'Boire à la source', '+35 soif gratuitement sur place (1×/jour).', 'Boire'],
      greenhouse:['food', 'Grignoter une récolte', '+35 faim gratuitement dans la serre (1×/jour).', 'Grignoter'],
      garden:    ['food', 'Déguster fruits & plantes', '+35 faim et +10 santé (1×/jour).', 'Déguster'],
      solar:     ['clear', 'Nettoyer le sable', 'Dépoussière les panneaux : +15 crédits et +10 concentration (1×/jour).', 'Nettoyer'],
      windmill:  ['wind', 'Profiter de la brise', 'Prends le frais sous les pales : +15 concentration, +10 soif (1×/jour).', 'Se rafraîchir'],
      sonic:     ['snake', 'Impulsion test', 'Teste les ultrasons sur les serpents des environs (1×/jour).', 'Tester'],
      biogen:    ['energy', 'Suralimenter', 'Transfère un surplus à Noot (+20 % batterie) ou +15 concentration (1×/jour).', 'Transférer'],
      geo:       ['heat', 'Bain de vapeur', 'Détente près des conduits chauds : +20 santé et +15 concentration (1×/jour).', 'Se détendre'],
      server:    ['credit', 'Optimiser le calcul', 'Lance une tâche express pour le QG : +35 crédits (1×/jour).', 'Optimiser'],
      reactor:   ['gem', 'Harmoniser le cristal', 'Recharge +35 % la batterie de Noot (ou +20 concentration) (1×/jour).', 'Harmoniser'],
      heart:     ['plant', "Se ressourcer sous l'oasis", 'Restaure santé, faim, soif et concentration à 100 % (1×/jour).', 'Se ressourcer'],
    };
    let extra = '';
    if (k === 'weather') {
      extra = `<h3>Prévisions (${Game.forecastDays()} jours)</h3><div class="forecast">${S.weather.slice(0, Game.forecastDays() + 1).map((w, i) => `<div>${ic(w.type)}<b>${i ? i === 1 ? 'Demain' : 'Jour ' + (S.day + i) : "Aujourd'hui"}</b><span>${WEATHER[w.type].name}</span><span>${w.temp} °C</span></div>`).join('')}</div>`;
    } else if (acts[k]) {
      const [ico, title, desc, label] = acts[k];
      const why = done ? "Déjà fait aujourd'hui." : (!online && k !== 'solar' ? 'La machine doit être en marche.' : null);
      extra = row(ico, title, desc, 'machineAct', done ? 'Fait' : label, k, why);
    }
    return `<h2>${m.name}</h2><p>${m.desc}</p>${powerRow}${extra}`;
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
    const hasNutr = sum.water || sum.food || sum.cactus_fig || sum.shroom || sum.nectar || sum.truffle || sum.pepper || sum.melon || sum.star;
    UI.modal(`<h2>${late ? 'Surpris par la nuit' : 'De retour au camp'}</h2>${late ? '<p class="why">Tu as perdu la moitié de ton sac et tu es blessé.</p>' : ''}<ul class="report">`
      + (Object.entries(sum).map(([k, n]) => `<li>${ic(ITEMS[k]?.icon || 'gem')}${(ITEMS[k] || GEMS[k]).name} ×${n}</li>`).join('') || '<li>Le sac est vide.</li>')
      + (bites ? `<li class="bad">${ic('snake')}${bites} morsure${bites > 1 ? 's' : ''}${Object.keys(S.me.poisons).length ? ' : soigne-toi avant de dormir' : ''}</li>` : '') + '</ul>'
      + (hasNutr ? '<p class="dim">Tes rations sont dans le Sac du téléphone : clique dessus (ou sur tes jauges en haut) pour manger/boire, elles servent aussi automatiquement au repas du soir.</p>' : ''));
    UI.refresh();
  },
  sleep() {
    if (UI.busy) return;
    const oldDay = S.day, newDay = oldDay + 1, fade = $('fade');
    UI.busy = true; $('modal').hidden = true;
    fade.innerHTML = `<div class="day-anim"><span class="day-label">JOUR</span><span class="day-roller"><b class="day-old">${oldDay}</b><b class="day-new">${newDay}</b></span></div>`;
    fade.classList.remove('roll');
    fade.classList.add('on');
    setTimeout(() => {
      fade.classList.add('roll');
      Sfx.pick();
    }, 460);
    setTimeout(() => {
      const beforeLv = Game.campLevel(), wasWon = S.won;
      const report = Game.endDay();
      UI.busy = false; fade.classList.remove('on');
      setTimeout(() => { fade.classList.remove('roll'); fade.innerHTML = ''; }, 460);
      if (S.over) return UI.gameOver();
      World.enterCamp(); Game.save();
      UI.modal(`<h2>Jour ${S.day}</h2><ul class="report">${report.map(([i, t, k = '']) => `<li class="${k}">${ic(i)}${t}</li>`).join('')}</ul><div class="btns">${btn('close', 'Commencer la journée', '', 'main')}</div>`, false);
      UI.closable = true; UI.refresh();
      if (!wasWon && S.won) setTimeout(() => UI.toast("L'oasis est vivante ! Noot est très fier."), 900);
      else if (Game.campLevel() > beforeLv) setTimeout(() => UI.toast(`Camp niveau ${Game.campLevel()} débloqué !`), 900);
    }, 1350);
  },
  gameOver() {
    Game.save(); Sfx.bad(); $('computer').hidden = true;
    UI.modal(`<h2>Le désert a gagné</h2><p>${S.over}</p><p>Tu as tenu ${S.day} jour${S.day > 1 ? 's' : ''} et installé ${S.machines.length} machine${S.machines.length > 1 ? 's' : ''}.</p><div class="btns">${btn('new', 'Recommencer', '', 'main')}</div>`, false);
  },
  start(fresh) {
    if (fresh || !Game.load()) Game.fresh();
    Casino.reset();
    $('title').hidden = $('modal').hidden = $('computer').hidden = true;
    document.body.classList.remove('intro');
    World.enterCamp(); Game.save(); UI.refresh(); Music.start();
    if (fresh) { Sfx.noot(); World.say('Noot noot !'); }
  },

  // --- Boutons ---
  actions: {
    close: () => UI.close(), new: () => UI.start(true), continue: () => UI.start(false),
    interact: v => UI.interact(v), tab: v => { UI.tab = v; $('compBody').scrollTop = 0; }, phoneTab: v => { UI.phoneTab = v; },
    shopTag: v => { UI.shopTag = v; $('compBody').scrollTop = 0; },
    openStyle: () => UI.modal(UI.stylePanel() + `<div class="btns">${btn('openTent', 'Personnaliser la tente')}</div>`),
    openTent: () => UI.modal(UI.tentPanel()),
    openDock: () => UI.modal(UI.robotPanel()),
    openNootStyle: () => { if (Game.nootCanCustomize()) UI.modal(UI.nootStylePanel()); },
    evolveNoot: () => {
      const lv = Game.evolveNoot();
      if (!lv) return;
      Sfx.build(); Sfx.noot(); World.say('NOOT NOOT !');
      const info = NOOT_LEVELS[lv];
      UI.toast(`Noot niveau ${lv} (${info.name}) : ${info.gear} !`);
      if (!$('modal').hidden) UI.modal(UI.robotPanel());
    },
    tentTheme: v => {
      const res = Game.buyTentTheme(v);
      if (!res) return;
      if (res === 'buy') { Sfx.cash(); UI.toast(`${TENT_THEMES[v].name} : appliqué à ta tente !`); } else Sfx.pick();
      if (World.scene === 'camp') World.buildCamp();
      if (!$('modal').hidden && $('modalBox').querySelector('.tent-panel')) UI.set('modalBox', UI.tentPanel() + btn('close', 'Fermer', '', 'ghost'));
    },
    tentLook: (v, sub) => {
      Game.setTentLook(sub, v); Sfx.pick();
      if (World.scene === 'camp') World.buildCamp();
      if (!$('modal').hidden && $('modalBox').querySelector('.tent-panel')) UI.set('modalBox', UI.tentPanel() + btn('close', 'Fermer', '', 'ghost'));
    },
    tentUp: v => {
      const lv = Game.upgradeTent(v);
      if (!lv) return;
      Sfx.build();
      UI.toast(`${TENT_UPGRADES[v].name} niveau ${lv} : ${TENT_UPGRADES[v].levels[lv].name} !`);
      if (!$('modal').hidden && $('modalBox').querySelector('.tent-panel')) UI.set('modalBox', UI.tentPanel() + btn('close', 'Fermer', '', 'ghost'));
    },
    turnNoot: () => { UI.nootDir = [0, 3, 1, 2][([0, 3, 1, 2].indexOf(UI.nootDir) + 1) % 4]; },
    testNoot: () => Sfx.noot(),
    nootStyle: (v, sub) => { Game.setNootStyle(sub, v); Sfx.pick(); if (!$('modal').hidden && $('nootPreview')) UI.set('modalBox', UI.nootStylePanel() + btn('close', 'Fermer', '', 'ghost')); },
    nootSkin: v => {
      const res = Game.buyNootSkin(v);
      if (!res) return;
      if (res === 'buy') { Sfx.cash(); Sfx.noot(); UI.toast(`${NOOT_SKINS[v].name} : acheté et équipé !`); } else Sfx.pick();
      if (!$('modal').hidden && $('nootPreview')) UI.set('modalBox', UI.nootStylePanel() + btn('close', 'Fermer', '', 'ghost'));
    },
    settings: () => { UI.binding = null; UI.modal(UI.settingsPanel()); },
    mouseSteer: () => { Settings.mouseSteer = !Settings.mouseSteer; Settings.save(); Sfx.pick(); UI.updateTitleKeys(); UI.refreshSettingsModal(); },
    rebind: v => { UI.binding = UI.binding === v ? null : v; UI.refreshSettingsModal(); },
    preset: v => { UI.binding = null; Settings.preset(v); Sfx.pick(); UI.updateTitleKeys(); UI.refreshSettingsModal(); },
    resetKeys: () => { UI.binding = null; Settings.reset(); Sfx.pick(); UI.updateTitleKeys(); UI.refreshSettingsModal(); },
    turnPreview: () => { UI.previewDir = [0, 3, 1, 2][([0, 3, 1, 2].indexOf(UI.previewDir) + 1) % 4]; },
    style: (v, sub) => { Game.setStyle(sub, v); Sfx.pick(); if (!$('modal').hidden && $('preview')) UI.set('modalBox', UI.stylePanel() + btn('close', 'Fermer', '', 'ghost')); },
    outfit: v => {
      const res = Game.buyOutfit(v);
      if (!res) return;
      if (res === 'buy') { Sfx.cash(); UI.toast(`${OUTFITS[v].name} : achetée et équipée !`); } else Sfx.pick();
      if (!$('modal').hidden && $('preview')) UI.set('modalBox', UI.stylePanel() + btn('close', 'Fermer', '', 'ghost'));
    },
    phone: () => document.body.classList.toggle('nophone'),
    mute: () => { Sfx.muted = !Sfx.muted; document.querySelectorAll('.mute').forEach(b => { b.textContent = Sfx.muted ? 'Sans son' : 'Son'; }); Music.sync(); },
    kit: () => { UI.useKit = !UI.useKit; UI.expeditionModal(); },
    go: v => { if (Game.startExpedition(v, UI.useKit)) { Game.save(); $('modal').hidden = true; UI.phoneTab = 'gps'; World.enterDesert(); Music.sync(); } },
    sleep: () => UI.sleep(),
    music: () => { Music.on = !Music.on; document.querySelectorAll('.music').forEach(b => { b.textContent = Music.on ? 'Musique' : 'Sans musique'; }); Music.sync(); },
    use: v => {
      if (Game.use(v)) {
        const it = ITEMS[v];
        Sfx.pick();
        UI.toast(it.effect ? `${it.name} : effet ${SIDE_EFFECTS[it.effect.id].name} (${it.effect.dur} s) !` : `${it.name} : ${it.desc.toLowerCase()}`);
      }
    },
    quickEat: v => {
      if (!S.res[v]) {
        UI.toast(v === 'water'
          ? "Aucune eau en réserve ! Récolte-en aux sources en expédition (Vallée des sources) ou achète un colis."
          : "Aucune nourriture en réserve ! Récolte dattes et figues en expédition (Vallée des sources) ou achète un colis.", 'bad');
        return;
      }
      if (Game.use(v)) {
        Sfx.pick();
        UI.toast(v === 'water' ? `Eau bue (+${MEAL} soif)` : `Nourriture mangée (+${MEAL} faim)`);
      } else {
        UI.toast(v === 'water' ? 'Tu es déjà bien hydraté !' : 'Tu es déjà rassasié !');
      }
    },
    toggle: v => { if (Game.toggle(v)) Sfx.pick(); },
    toggleMachine: v => { if (Game.toggle(v)) { Sfx.pick(); UI.set('modalBox', UI.machineModal(v) + btn('close', 'Fermer', '', 'ghost')); } },
    machineAct: v => {
      const res = Game.useMachine(v);
      if (!res) return;
      if (Sfx[res.sfx]) Sfx[res.sfx]();
      if (res.say) World.say(res.say);
      UI.toast(res.msg);
      UI.set('modalBox', UI.machineModal(v) + btn('close', 'Fermer', '', 'ghost'));
    },
    feed: () => { if (Game.feedRobot()) { Sfx.noot(); if (!$('modal').hidden) UI.modal(UI.robotPanel()); } },
    send: v => { if (Game.sendRobot(v)) { $('modal').hidden = $('computer').hidden = true; World.robotLeaves(); } },
    charge: () => { if (Game.chargeRobot()) { Sfx.pick(); UI.toast('Noot se recharge : +60 % batterie (+5 % vie).'); if (!$('modal').hidden) UI.modal(UI.robotPanel()); } },
    healRobot: () => { if (Game.healRobot()) { Sfx.build(); World.say('Noot !'); UI.toast('Coque de Noot réparée : +45 % vie !'); if (!$('modal').hidden) UI.modal(UI.robotPanel()); } },
    repair: () => { if (Game.repair()) { $('modal').hidden = $('computer').hidden = true; Sfx.build(); setTimeout(Sfx.noot, 500); World.say('Noot noot !'); } },
    buy: v => { if (Game.buy(v)) { Sfx.cash(); UI.toast(`${SHOP[v].name} : livré.`); if (!$('modal').hidden) UI.expeditionModal(); } },
    sell: v => { if (S.gems[v]) { UI.toast(`+${Game.sellGems(v)} crédits`); Sfx.cash(); } },
    claim: v => { const n = Game.claim(+v); if (n) { UI.toast(`+${n} crédits`); Sfx.cash(); } },
    install: v => {
      if (!Game.install(v)) return;
      $('modal').hidden = $('computer').hidden = true; Sfx.build();
      UI.toast(`${MACHINES[v].name} : chantier lancé (${fmtSec(Game.buildTime(v))}) — dors pour finir plus vite !`);
    },
  },
  init() {
    let downOn = null;
    document.addEventListener('pointerdown', e => { downOn = e.target; });
    document.addEventListener('click', e => {
      if (!UI.busy && e.target === downOn && (e.target === $('modal') || e.target === $('computer'))) { UI.close(); if (S) UI.refresh(); return; }
      const b = e.target.closest('[data-a]');
      if (!b || b.disabled || UI.busy) return;
      const [a, sub] = b.dataset.a.split(':');
      if (a === 'casino') Casino.act(sub, b.dataset.v); else UI.actions[a](b.dataset.v, sub);
      if (S && $('title').hidden) { UI.refresh(); if (!S.out && !S.over) Game.save(); }
      if (!UI.blocked()) document.activeElement?.blur(); // rend le clavier au jeu
    });
    addEventListener('keydown', e => {
      if (UI.binding) {
        e.preventDefault();
        if (e.code !== 'Escape') { Settings.bind(UI.binding, e.code, e.key); Sfx.pick(); }
        UI.binding = null;
        UI.updateTitleKeys();
        UI.refreshSettingsModal();
        return;
      }
      if (e.code === 'Escape' && !$('modal').hidden) return UI.close();
      if (!$('title').hidden) return;
      if (e.code === 'Escape') return UI.close();
      if (UI.blocked() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code.startsWith('Arrow') || Object.values(Settings.keys).includes(e.code)) {
        if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      }
      World.keys[e.code] = true;
      if (e.repeat) return;
      if (e.code === Settings.keys.interact) { const n = World.near(); if (n) { e.preventDefault(); UI.interact(n.id); } }
      if (e.code === Settings.keys.phone) UI.actions.phone();
    });
    addEventListener('keyup', e => { World.keys[e.code] = false; });
    addEventListener('blur', () => { World.keys = {}; });
  },
  frame() { // cartes, aperçu et caméras animées
    if (!$('gps').hidden) World.drawRadar($('gps'));
    if ($('preview')) UI.drawPreview($('preview'));
    if ($('nootPreview')) UI.drawNootPreview($('nootPreview'));
    if ($('computer').hidden) return;
    if ($('region')) World.drawRegion($('region'));
    if ($('wheel')) Casino.drawWheel($('wheel'));
    for (const id in ZONES) if ($('cam-' + id)) World.drawSnakeCam($('cam-' + id), id, Game.snakesIn(id));
  },
};

// --- Démarrage ---
{
  const saved = Game.load();
  if (!saved) Game.fresh();
  World.init($('game')); UI.init(); World.enterCamp(); UI.updateTitleKeys(); UI.refresh();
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

// Toutes les valeurs d'équilibrage et les textes du jeu sont ici.
// Modifiez ce fichier pour régler la difficulté ou ajouter du contenu.

const DAY_START = 8;          // heure de début de journée
const DAY_END = 20;           // tombée de la nuit
const EXPEDITION_SECONDS = 60; // durée réelle d'une journée d'expédition
const CASINO_UNLOCK = 800;    // crédits à posséder pour débloquer le casino
const CASINO_PLAYS = 10;      // parties par jour
const NOOT_RECOVER_SECONDS = 30; // temps de récupération de Noot sur son socle après K.O.
const STARVE_TIMER = 120;        // secondes pour manger/boire quand faim ou soif atteint 0
const BUILD_SECONDS = [0, 45, 65, 85, 105, 120]; // durée de construction (s) selon le niveau de la machine
const NOOT_HEAL_COST = 40;       // crédits pour réparer la coque de Noot (+45 % vie)
const NOOT_HEAL_FOCUS = 15;      // concentration pour réparer la coque de Noot

const START = { credits: 60, water: 3, food: 3, plant: 1, kit: 1 };
const HUNGER = 40;            // faim perdue chaque nuit
const THIRST = 55;            // soif perdue chaque nuit (+15 en canicule)
const MEAL = 30;              // ce que rend une ration

// Nombre de machines à installer pour atteindre chaque niveau de camp.
const CAMP_LEVELS = [0, 2, 5, 8, 11];

// odds : fréquence. robot : batterie gagnée par Noot s'il a un panneau solaire.
const WEATHER = {
  clear: { name: 'Ciel dégagé', temp: [31, 37], odds: 42, robot: 20, note: 'Conditions idéales pour sortir.' },
  heat:  { name: 'Canicule', temp: [43, 49], odds: 18, robot: 35, note: 'Plein soleil pour les panneaux, pas un souffle pour l\'éolienne. Tu bois davantage.' },
  wind:  { name: 'Vent de sable', temp: [29, 34], odds: 17, robot: 5, note: "L'éolienne tourne à fond, les panneaux sont couverts de sable. On y voit mal dehors." },
  rain:  { name: 'Pluie', temp: [22, 27], odds: 9, robot: 0, note: 'Un miracle : +4 eau ce soir. Aucun soleil pour les panneaux.' },
  storm: { name: 'Tempête de sable', temp: [26, 30], odds: 14, robot: 0, note: 'Impossible de sortir du camp. Noot est retardé s\'il est dehors.' },
};

const GEMS = {
  amethyst: { name: 'Améthyste', price: 25, color: '#a774f0' },
  topaz:    { name: 'Topaze', price: 45, color: '#ffb52e' },
  emerald:  { name: 'Émeraude', price: 80, color: '#2fd08a' },
  ruby:     { name: 'Rubis', price: 130, color: '#ff4161' },
  sapphire: { name: 'Saphir', price: 200, color: '#3f7dff' },
  diamond:  { name: 'Diamant', price: 320, color: '#a8ecff' },
};

// Poisons : hit = effet immédiat, night = effet chaque nuit. Ils disparaissent après 3 nuits.
const POISONS = {
  venom:  { name: 'Venin', desc: 'ta santé baisse chaque nuit', night: { health: -12 } },
  hunger: { name: 'Poison de faim', desc: 'ton ventre se vide', hit: { food: -25 }, night: { food: -18 } },
  thirst: { name: 'Poison de soif', desc: 'ta gorge se dessèche', hit: { water: -25 }, night: { water: -18 } },
  slow:   { name: 'Poison engourdissant', desc: 'tu marches au ralenti' },
  daze:   { name: 'Poison de vertige', desc: 'ta concentration fond', hit: { focus: -20 }, night: { focus: -20 } },
};

// ai : chase = poursuit, dash = charge en ligne droite, ambush = caché sous le sable, spit = crache de loin.
// sight : distance de repérage. warn / attack / rest : durées en secondes.
const SNAKES = {
  viper:  { name: 'Vipère', ai: 'chase', color: '#5d7034', back: '#c5c25a', size: 1, sight: 165, speed: 238, warn: .55, attack: 2.3, rest: 3, dmg: 12, poison: 'venom' },
  racer:  { name: 'Serpent-éclair', ai: 'dash', color: '#c2571f', back: '#ffd24a', size: .8, sight: 250, speed: 520, warn: .7, attack: .75, rest: 1.8, dmg: 8, poison: 'hunger' },
  lurker: { name: 'Céraste cachée', ai: 'ambush', color: '#8a6238', back: '#d9b178', size: .9, sight: 95, speed: 400, warn: .4, attack: .4, rest: 2.5, dmg: 10, poison: 'slow', hallu: { id: 'venom_mirror', dur: 12 } },
  spitter:{ name: 'Cobra cracheur', ai: 'spit', color: '#313a63', back: '#8de05a', size: 1.1, sight: 300, speed: 340, warn: .75, attack: 0, rest: 2, dmg: 5, poison: 'thirst', hallu: { id: 'venom_mirror', dur: 16 } },
  king:   { name: 'Python royal', ai: 'chase', color: '#5b3a7d', back: '#f2e6ff', size: 2, sight: 330, speed: 180, warn: .8, attack: 8, rest: 3, dmg: 28, poison: 'daze', hallu: { id: 'venom_nightmare', dur: 24 } },
};

// tier : niveau de voiture requis. cost : eau ET nourriture pour partir. rich : bonus par récolte d'eau et de nourriture.
// snakes : types possibles (répéter un type le rend plus fréquent). map : position sur la carte régionale (0 à 1).
const ZONES = {
  springs: {
    name: 'Vallée des sources', goal: "Eau, nourriture et figues sauvages", icon: 'water', tier: 0, cost: 1, rich: 0, map: [.36, .42],
    sand: ['#e6bd80', '#f1d09a', '#cb9a5d'], rock: '#a8795a', count: 2, snakes: ['viper'],
    nodes: { spring: 4, datepalm: 3, fig: 4, shroom: 2 }, gems: { amethyst: 1 },
  },
  herbs: {
    name: 'Oued aux herbes', goal: 'Aloès et champignons mirage', icon: 'plant', tier: 0, cost: 1, rich: 0, map: [.34, .84],
    sand: ['#d9b77f', '#e8cb98', '#b8935a'], rock: '#a8795a', count: 2, snakes: ['viper', 'racer'],
    nodes: { herb: 6, spring: 1, fig: 3, shroom: 3, gem: 2 }, gems: { amethyst: 3, topaz: 1 },
  },
  stones: {
    name: 'Plaine des cailloux', goal: 'Petites pierres et champignons', icon: 'gem', tier: 0, cost: 1, rich: 0, map: [.68, .84],
    sand: ['#dcae74', '#ebc48e', '#bb8a55'], rock: '#957057', count: 3, snakes: ['viper', 'racer'],
    nodes: { gem: 10, fig: 1, shroom: 2 }, gems: { amethyst: 55, topaz: 33, emerald: 12 },
  },
  red: {
    name: 'Canyon rouge', goal: 'Rubis, sauge, piments et nectar', icon: 'gem', tier: 1, cost: 2, rich: 1, map: [.8, .5],
    sand: ['#c9573a', '#dd7350', '#9e3d2c'], rock: '#7c2f2a', count: 5, snakes: ['viper', 'racer', 'lurker'],
    nodes: { gem: 12, spring: 3, datepalm: 2, sage: 3, pepper: 3, nectar: 2 }, gems: { topaz: 35, emerald: 40, ruby: 25 },
  },
  violet: {
    name: 'Dunes violettes', goal: 'Saphirs, lotus, melons et truffes', icon: 'gem', tier: 2, cost: 2, rich: 2, map: [.18, .16],
    sand: ['#8a63ad', '#a680c6', '#684689'], rock: '#4c3270', count: 7, snakes: ['racer', 'lurker', 'spitter'],
    nodes: { gem: 13, spring: 4, datepalm: 3, sage: 2, lotus: 3, melon: 4, truffle: 2 }, gems: { emerald: 35, ruby: 40, sapphire: 25 },
  },
  white: {
    name: 'Désert blanc', goal: 'Diamants, truffes et fruits étoiles', icon: 'gem', tier: 3, cost: 3, rich: 3, map: [.82, .12],
    sand: ['#f0f4ff', '#ffffff', '#c6cfe6'], rock: '#8d93a8', count: 9, snakes: ['lurker', 'lurker', 'spitter', 'spitter', 'racer', 'racer', 'king'],
    nodes: { gem: 15, spring: 4, datepalm: 4, lotus: 4, star: 5, truffle: 3 }, gems: { ruby: 35, sapphire: 40, diamond: 25 },
  },
};

// slots : place dans le sac. time : secondes de récolte. stays : reste visible une fois vidé.
const NODES = {
  spring:   { name: 'Eau', give: 'water', n: 1, charges: 2, slots: 1, time: .7, stays: true },
  datepalm: { name: 'Dattes', give: 'food', n: 1, charges: 2, slots: 1, time: .7, stays: true },
  fig:      { name: 'Figue sauvage', give: 'cactus_fig', n: 1, charges: 1, slots: 1, time: .5, stays: true },
  shroom:   { name: 'Champignon mirage', give: 'shroom', n: 1, charges: 1, slots: 1, time: .6 },
  nectar:   { name: "Nectar d'oasis", give: 'nectar', n: 1, charges: 1, slots: 1, time: .7 },
  truffle:  { name: 'Truffe des sables', give: 'truffle', n: 1, charges: 1, slots: 1, time: .9 },
  herb:     { name: 'Aloès', give: 'plant', n: 1, charges: 1, slots: 1, time: .8 },
  sage:     { name: 'Sauge rouge', give: 'sage', n: 1, charges: 1, slots: 1, time: .8 },
  lotus:    { name: 'Lotus violet', give: 'lotus', n: 1, charges: 1, slots: 1, time: .8 },
  pepper:   { name: 'Piment', give: 'pepper', n: 1, charges: 1, slots: 1, time: .6 },
  melon:    { name: 'Melon des dunes', give: 'melon', n: 1, charges: 1, slots: 1, time: .6 },
  star:     { name: 'Fruit étoile', give: 'star', n: 1, charges: 1, slots: 1, time: .6 },
  gem:      { name: 'Pierre', give: 'gem', n: 1, charges: 1, slots: 2, time: 1.3 },
};

// Effets secondaires temporaires (nourriture & morsures de serpents venimeux).
const SIDE_EFFECTS = {
  hallucination:   { name: 'Mirage psychédélique', color: '#d074ff', desc: 'Mirages arc-en-ciel et ambiance planante.', music: 'dream' },
  truffle_trip:    { name: 'Mirage inversé', color: '#ff66d9', desc: 'Forte hallucination : contrôles inversés !', badge: 'Contrôles inversés !', invert: 'full', music: 'psy' },
  venom_mirror:    { name: 'Venin désorientant', color: '#7ee64c', desc: 'Venin de serpent : gauche et droite inversés !', badge: 'Gauche ↔ Droite !', invert: 'x', music: 'toxic', venom: true },
  venom_nightmare: { name: 'Cauchemar du Python', color: '#ff3b52', desc: 'Venin royal : contrôles inversés et ombres !', badge: 'Contrôles inversés !', invert: 'full', music: 'nightmare', venom: true },
  drunk:           { name: 'Ivresse des dunes', color: '#ff9a4a', desc: 'Démarche chancelante et vue floue.' },
  burn:            { name: 'Coup de chaud', color: '#ff5247', desc: 'Vitesse +35 %, soif accélérée.' },
  tingle:          { name: 'Picotements', color: '#ffd24a', desc: 'Petits frissons, marche légèrement ralentie.' },
  euphoria:        { name: 'Euphorie stellaire', color: '#5ff0d6', desc: 'Énergie dorée, vitesse +20 %.' },
};

// Objets utilisables depuis l'onglet Sac du téléphone, au camp comme en expédition.
const ITEMS = {
  water:      { name: 'Eau', desc: `Soif +${MEAL}`, gain: { water: MEAL }, icon: 'water' },
  food:       { name: 'Ration sèche', desc: `Faim +${MEAL}, santé +5`, gain: { food: MEAL, health: 5 }, icon: 'food' },
  jerky:      { name: 'Ration protéinée', desc: 'Faim +50, santé +22 (sans effet secondaire)', gain: { food: 50, health: 22 }, icon: 'food' },
  cactus_fig: { name: 'Figue sauvage', desc: 'Faim +35, santé +12 · Picotements (12 s)', gain: { food: 35, health: 12 }, effect: { id: 'tingle', dur: 12 }, icon: 'fruit' },
  shroom:     { name: 'Champignon mirage', desc: 'Faim +45, santé +25 · Hallucination (28 s)', gain: { food: 45, health: 25 }, effect: { id: 'hallucination', dur: 28 }, icon: 'fruit' },
  nectar:     { name: "Nectar fermenté", desc: 'Faim +35, soif +35, santé +32 · Ivresse (22 s)', gain: { food: 35, water: 35, health: 32 }, effect: { id: 'drunk', dur: 22 }, icon: 'water' },
  truffle:    { name: 'Truffe des sables', desc: 'Faim +60, santé +48 · Mirage inversé (35 s, contrôles inversés !)', gain: { food: 60, health: 48 }, effect: { id: 'truffle_trip', dur: 35 }, icon: 'fruit' },
  plant:      { name: 'Aloès', desc: 'Soigne le venin, santé +20', gain: { health: 20 }, cures: ['venom'], icon: 'plant' },
  sage:       { name: 'Sauge rouge', desc: 'Soigne venin, faim et soif, santé +35', gain: { health: 35 }, cures: ['venom', 'hunger', 'thirst'], icon: 'plant' },
  lotus:      { name: 'Lotus violet', desc: 'Soigne tous les poisons, santé +60', gain: { health: 60 }, cures: Object.keys(POISONS), icon: 'plant' },
  pepper:     { name: 'Piment rouge', desc: 'Faim +25, santé +8 · Coup de chaud (18 s, vitesse +35 %)', gain: { food: 25, health: 8 }, effect: { id: 'burn', dur: 18 }, icon: 'fruit' },
  melon:      { name: 'Melon des dunes', desc: 'Faim +40, soif +60, santé +16', gain: { food: 40, water: 60, health: 16 }, icon: 'fruit' },
  star:       { name: 'Fruit étoile', desc: 'Faim +55, santé +30, concentration +40 · Euphorie (24 s)', gain: { food: 55, health: 30, focus: 40 }, effect: { id: 'euphoria', dur: 24 }, icon: 'fruit' },
};

// level : niveau de camp requis. power : énergie produite selon la météo (sinon la machine consomme 1 énergie).
// fuel : ressources consommées chaque jour pour fonctionner. daily : production de la journée. pos : emplacement dans le camp.
const MACHINES = {
  condenser: { level: 1, name: "Condenseur d'air", desc: '+2 eau par jour.', cost: 110, focus: 25, pos: [400, 350], daily: { water: 2 } },
  greenhouse:{ level: 1, name: 'Serre hydroponique', desc: '+2 nourriture par jour.', cost: 150, focus: 25, pos: [1310, 560], daily: { food: 2 } },
  solar:     { level: 1, name: 'Panneaux solaires', desc: "1 énergie par beau temps, 2 en canicule, 0 sans soleil.", cost: 130, focus: 25, pos: [1200, 350], power: { clear: 1, heat: 2, wind: 0, rain: 0, storm: 0 } },
  windmill:  { level: 2, name: 'Éolienne', desc: "1 énergie d'habitude, 2 par grand vent, 0 en canicule.", cost: 230, focus: 30, pos: [520, 150], power: { clear: 1, heat: 0, wind: 2, rain: 1, storm: 2 } },
  weather:   { level: 2, name: 'Station météo', desc: 'Prévisions sur 5 jours au lieu de 2.', cost: 160, focus: 20, pos: [290, 560] },
  sonic:     { level: 2, name: 'Balise à ultrasons', desc: '2 serpents de moins pendant tes expéditions.', cost: 240, focus: 30, pos: [400, 770] },
  pump:      { level: 3, name: 'Forage profond', desc: "Un vrai point d'eau : +4 eau par jour.", cost: 420, focus: 40, pos: [600, 890], daily: { water: 4 } },
  garden:    { level: 3, name: 'Jardin à drones', desc: '+2 nourriture et +1 aloès par jour.', cost: 360, focus: 35, pos: [1200, 770], daily: { food: 2, plant: 1 } },
  biogen:    { level: 3, name: 'Bio-générateur', desc: '2 énergie par tous les temps. Consomme 2 nourriture par jour.', cost: 380, focus: 35, pos: [210, 760], power: { clear: 2, heat: 2, wind: 2, rain: 2, storm: 2 }, fuel: { food: 2 } },
  geo:       { level: 3, name: 'Turbine géothermique', desc: '2 énergie par tous les temps. Consomme 2 eau par jour.', cost: 450, focus: 40, pos: [1090, 150], power: { clear: 2, heat: 2, wind: 2, rain: 2, storm: 2 }, fuel: { water: 2 } },
  server:    { level: 4, name: 'Serveur quantique', desc: 'Loue son calcul au QG : +120 crédits par jour.', cost: 700, focus: 50, pos: [1010, 890], daily: { credits: 120 } },
  reactor:   { level: 4, name: 'Réacteur à cristaux', desc: '1 énergie par tous les temps.', cost: 900, focus: 50, pos: [1410, 780], power: { clear: 1, heat: 1, wind: 1, rain: 1, storm: 1 } },
  heart:     { level: 5, name: "Cœur d'oasis", desc: "L'arbre-machine : +4 énergie et une oasis autonome. Objectif final.", cost: 2400, focus: 70, pos: [800, 150], power: { clear: 4, heat: 4, wind: 4, rain: 4, storm: 4 } },
};

// stock : s'ajoute aux réserves. gear : achat unique. up : amélioration du robot. car : niveau de voiture.
const SHOP = {
  ration:  { level: 1, group: 'Réserves', name: 'Colis de survie', desc: 'Dépannage : +2 eau et +2 nourriture (tu peux aussi en récolter gratuitement en expédition).', cost: 75, stock: { water: 2, food: 2 }, icon: 'food' },
  jerky:   { level: 1, group: 'Réserves', name: 'Ration protéinée', desc: '+1 ration protéinée (Faim +50, santé +22, aucun effet secondaire).', cost: 65, stock: { jerky: 1 }, icon: 'food' },
  nectar:  { level: 2, group: 'Réserves', name: 'Nectar fermenté', desc: '+1 nectar (+35 faim/soif, +32 santé · attention à l\'ivresse !).', cost: 80, stock: { nectar: 1 }, icon: 'water' },
  kit:     { level: 1, group: 'Réserves', name: 'Guêtres anti-morsure', desc: 'Bloquent une attaque de serpent pendant une expédition.', cost: 45, stock: { kit: 1 }, icon: 'kit' },
  antidote:{ level: 1, group: 'Réserves', name: 'Aloès', desc: 'Livré par drone. Soigne le venin.', cost: 55, stock: { plant: 1 }, icon: 'plant' },
  car1:    { level: 1, group: 'Voiture', name: 'Pneus larges', desc: 'Atteint le Canyon rouge. Sac +2.', cost: 220, car: 1, icon: 'car' },
  car2:    { level: 2, group: 'Voiture', name: 'Moteur électrique', desc: 'Atteint les Dunes violettes. Sac +2.', cost: 600, car: 2, icon: 'car' },
  car3:    { level: 3, group: 'Voiture', name: 'Suspension lunaire', desc: 'Atteint le Désert blanc. Sac +2.', cost: 1200, car: 3, icon: 'car' },
  bag:     { level: 1, group: 'Équipement', name: 'Grand sac', desc: '4 places de plus en expédition.', cost: 180, gear: 'bag', icon: 'bag' },
  radar:   { level: 2, group: 'Équipement', name: 'Radar longue portée', desc: 'Repère les serpents de deux fois plus loin.', cost: 140, gear: 'radar', icon: 'snake' },
  shoes:   { level: 2, group: 'Équipement', name: 'Chaussures de dune', desc: 'Tu marches 15 % plus vite.', cost: 240, gear: 'shoes', icon: 'wind' },
  speed1:  { level: 1, group: 'Améliorations de Noot', name: 'Patins à sable', desc: 'Ses missions durent 1 jour de moins.', cost: 160, up: 'speed1', icon: 'wind' },
  speed2:  { level: 3, group: 'Améliorations de Noot', name: 'Réacteur dorsal', desc: 'Encore 1 jour de moins par mission.', cost: 450, up: 'speed2', after: 'speed1', icon: 'wind' },
  sun:     { level: 2, group: 'Améliorations de Noot', name: 'Panneau solaire dorsal', desc: 'Se recharge au soleil chaque jour, même en mission.', cost: 170, up: 'sun', icon: 'clear' },
  recycle: { level: 2, group: 'Améliorations de Noot', name: 'Estomac recycleur', desc: 'Donne-lui 1 nourriture : +30 % de batterie.', cost: 150, up: 'recycle', icon: 'food' },
  belly:   { level: 2, group: 'Améliorations de Noot', name: 'Ventre extensible', desc: 'Rapporte 50 % de plus.', cost: 240, up: 'belly', icon: 'bag' },
  armor:   { level: 3, group: 'Améliorations de Noot', name: 'Blindage anti-sable', desc: 'Deux fois moins de pannes.', cost: 220, up: 'armor', icon: 'kit' },
};

// Missions de secours pour anciennes sauvegardes.
const ROBOT_MISSIONS = {
  water: { name: "Chercher de l'eau", zone: 'springs', days: 2, battery: 40, base: 85, icon: 'water', loot: { water: 4 } },
  food:  { name: 'Chercher à manger', zone: 'springs', days: 2, battery: 40, base: 85, icon: 'food', loot: { food: 3 } },
  gems:  { name: 'Chercher des pierres', zone: 'stones', days: 3, battery: 50, base: 74, icon: 'gem', loot: { gem: 4 } },
  far:   { name: 'Explorer au loin', zone: 'red', days: 4, battery: 75, base: 62, icon: 'map', loot: { gem: 4 } },
};

// Pool varié de missions aléatoires pour Noot (3 tirées au sort à chaque renouvellement).
const NOOT_MISSION_POOL = [
  { id: 'spring_run',   tier: 0, zone: 'springs', name: 'Source souterraine',     icon: 'water',  days: 2, battery: 35, base: 88, loot: { water: 4 } },
  { id: 'palm_raid',    tier: 0, zone: 'springs', name: 'Palmeraie oubliée',      icon: 'food',   days: 2, battery: 35, base: 86, loot: { food: 4 } },
  { id: 'supply_mix',   tier: 0, zone: 'springs', name: 'Ravitaillement express', icon: 'bag',    days: 1, battery: 40, base: 84, loot: { water: 2, food: 2 } },
  { id: 'aloe_pick',    tier: 0, zone: 'herbs',   name: "Cueillette d'aloès",     icon: 'plant',  days: 2, battery: 35, base: 82, loot: { plant: 3 } },
  { id: 'amethyst_dig', tier: 0, zone: 'stones',  name: "Carrière d'améthystes",  icon: 'gem',    days: 2, battery: 45, base: 76, loot: { gem: 4 } },
  { id: 'drone_wreck',  tier: 0, zone: 'stones',  name: 'Épave de drone du QG',   icon: 'credit', days: 2, battery: 45, base: 74, loot: { credits: 95, kit: 1 } },
  { id: 'airdrop',      tier: 0, zone: 'herbs',   name: 'Caisse parachutée',      icon: 'bag',    days: 2, battery: 50, base: 72, loot: { water: 2, food: 2, credits: 65 } },
  { id: 'snake_nest',   tier: 0, zone: 'stones',  name: 'Nid de serpents désert', icon: 'snake',  days: 3, battery: 55, base: 62, loot: { gem: 5, plant: 2 } },
  { id: 'red_vein',     tier: 1, zone: 'red',     name: 'Filon du Canyon rouge',  icon: 'gem',    days: 3, battery: 55, base: 68, loot: { gem: 5, pepper: 2 } },
  { id: 'sage_harvest', tier: 1, zone: 'red',     name: 'Cueillette de sauge',    icon: 'plant',  days: 2, battery: 45, base: 74, loot: { sage: 3, pepper: 2 } },
  { id: 'ghost_convoy', tier: 1, zone: 'red',     name: 'Convoi fantôme',         icon: 'credit', days: 3, battery: 60, base: 60, loot: { credits: 220 } },
  { id: 'violet_exp',   tier: 2, zone: 'violet',  name: 'Dunes violettes',        icon: 'gem',    days: 3, battery: 65, base: 62, loot: { gem: 5, lotus: 2, melon: 2 } },
  { id: 'ice_well',     tier: 3, zone: 'white',   name: 'Puits du Désert blanc',  icon: 'fruit',  days: 3, battery: 65, base: 66, loot: { water: 5, star: 2 } },
  { id: 'white_core',   tier: 3, zone: 'white',   name: 'Cœur de cristal blanc',  icon: 'gem',    days: 4, battery: 75, base: 54, loot: { gem: 6 } },
];

// Objectifs hebdomadaires du QG : trois sont tirés au sort chaque semaine.
const QUESTS = [
  { track: 'water', n: 12, text: "Rapporter 12 rations d'eau", reward: 110 },
  { track: 'food', n: 10, text: 'Rapporter 10 rations de nourriture', reward: 110 },
  { track: 'gem', n: 8, text: 'Extraire 8 pierres précieuses', reward: 150 },
  { track: 'plant', n: 4, text: 'Cueillir 4 plantes médicinales', reward: 120 },
  { track: 'robot', n: 2, text: 'Terminer 2 missions avec Noot', reward: 130 },
  { track: 'machine', n: 1, text: 'Installer une machine', reward: 110 },
  { track: 'safe', n: 2, text: 'Rentrer 2 fois sans morsure', reward: 120 },
];

const CASINO_LEVELS = [
  null,
  { max: 50, text: 'Blackjack' },
  { max: 100, cost: 300, text: 'Machine à sous, et « Doubler » au blackjack' },
  { max: 250, cost: 600, text: 'Roulette, et « Abandonner » au blackjack' },
];

// Personnalisation du scientifique : couleurs libres + tenues achetables.
const SKINS = [
  { name: 'Clair', color: '#f2c9a8' },
  { name: 'Doré', color: '#dfb08a' },
  { name: 'Hâlé', color: '#c98a63' },
  { name: 'Ambré', color: '#9b6240' },
  { name: 'Ébène', color: '#69402a' },
];
const SCARVES = [
  { name: 'Turquoise', color: '#1f9c8c' },
  { name: 'Corail', color: '#d8573b' },
  { name: 'Safran', color: '#e6a82e' },
  { name: 'Améthyste', color: '#8c5ce6' },
  { name: 'Cobalt', color: '#3b7de8' },
  { name: 'Ivoire', color: '#ece9dd' },
];
const VISORS = [
  { name: 'Cyan', color: '#5ff0d6' },
  { name: 'Ambre', color: '#ffc04a' },
  { name: 'Rubis', color: '#ff5e8a' },
  { name: 'Émeraude', color: '#7ef07a' },
];
const HATS = {
  explorer: { name: 'Chapeau', cost: 0 },
  cap:      { name: 'Casquette', cost: 0 },
  turban:   { name: 'Chèche', cost: 0 },
  none:     { name: 'Aucun', cost: 0 },
};
const OUTFITS = {
  lab:    { name: 'Blouse scientifique', desc: 'La tenue réglementaire du QG.', cost: 0, coat: '#fbf8ef', sleeve: '#e9e4d6', legs: '#3b3346', pack: '#b5563c', trim: '#3aa99a', line: '#cfc9ba' },
  nomad:  { name: 'Tunique nomade', desc: 'Légère et taillée pour le sable.', cost: 0, coat: '#d99b5e', sleeve: '#c9894c', legs: '#5b3f31', pack: '#7d4a34', trim: '#f0c06a', line: '#b57840' },
  ranger: { name: "Veste d'éclaireur", desc: 'Robuste, pleine de poches utiles.', cost: 120, coat: '#4f7a5a', sleeve: '#3f684a', legs: '#3b352d', pack: '#8c5a36', trim: '#e6b84c', line: '#31523a' },
  cyber:  { name: 'Combinaison néon', desc: 'Tissu thermique haute technologie.', cost: 280, coat: '#1e2c42', sleeve: '#283c59', legs: '#141e2e', pack: '#2a4a5e', trim: '#5ff0d6', line: '#5ff0d6' },
  tuareg: { name: 'Manteau des dunes', desc: 'Indigo profond brodé de fil doré.', cost: 400, coat: '#24457d', sleeve: '#1c3766', legs: '#1a243d', pack: '#9e6238', trim: '#ffd24a', line: '#ffd24a' },
  pingu:  { name: 'Combinaison Noot', desc: 'Pour assortir ton style à celui de Noot !', cost: 550, coat: '#22354a', sleeve: '#16222f', legs: '#ff9a2e', pack: '#16222f', trim: '#ff9a2e', line: '#f7f7f0', belly: '#f7f7f0' },
  royal:  { name: "Tenue d'oasis royale", desc: "Blanche et dorée, digne du maître de l'oasis.", cost: 900, coat: '#f7f4e8', sleeve: '#ebe5d0', legs: '#2b4a42', pack: '#1f7a68', trim: '#ffc04a', line: '#e0a938', cape: '#1f9c8c' },
};

// Personnalisation de Noot : couleurs libres + skins achetables au socle.
const NOOT_BODIES = [
  { name: 'Bleu nuit', color: '#22354a', wing: '#16222f' },
  { name: 'Obsidienne', color: '#1b2028', wing: '#0f1217' },
  { name: 'Glacier', color: '#3b6e8c', wing: '#264d63' },
  { name: 'Émeraude', color: '#1e6b58', wing: '#134a3c' },
  { name: 'Prune', color: '#53306b', wing: '#381e4a' },
  { name: 'Sable doré', color: '#8c6239', wing: '#634324' },
];
const NOOT_BEAKS = [
  { name: 'Orange', color: '#ff9a2e' },
  { name: 'Or', color: '#ffd24a' },
  { name: 'Corail', color: '#ff5e5b' },
  { name: 'Cyan', color: '#4fd0d2' },
  { name: 'Rose', color: '#ff7eb6' },
];
const NOOT_LEDS = [
  { name: 'Cyan', color: '#5ff0d6' },
  { name: 'Ambre', color: '#ffc04a' },
  { name: 'Rubis', color: '#ff4f79' },
  { name: 'Néon', color: '#7ef07a' },
  { name: 'Violet', color: '#c77dff' },
];
const NOOT_ACC = {
  none:  { name: 'Aucun' },
  bow:   { name: 'Nœud' },
  scarf: { name: 'Écharpe' },
  cap:   { name: 'Casquette' },
};
const NOOT_SKINS = {
  classic:  { name: 'Noot classique', desc: 'Le fidèle robot pingouin du QG.', cost: 0, badge: '#22354a', trim: '#5ff0d6' },
  explorer: { name: 'Noot explorateur', desc: 'Chapeau de sable et sacoche de terrain.', cost: 150, badge: '#d9b36c', trim: '#8f4a36' },
  cyber:    { name: 'Noot Cyber-3000', desc: 'Visière holographique et anneau néon.', cost: 300, badge: '#1a2638', trim: '#5ff0d6' },
  chef:     { name: 'Chef Noot', desc: 'Toque de grand chef et foulard rouge.', cost: 360, badge: '#fbf8ef', trim: '#e0483e' },
  pirate:   { name: 'Capitaine Noot', desc: 'Tricorne de pirate et cache-œil intrépide.', cost: 420, badge: '#242029', trim: '#ffd24a' },
  royal:    { name: "Roi Noot d'Oasis", desc: 'Couronne dorée et cape royale majestueuse.', cost: 750, badge: '#ffc04a', trim: '#a774f0' },
};

// Évolution de Noot (niveau 1 = vieux robot cabossé -> niveau 6 = gardien légendaire).
// La personnalisation de Noot se débloque au niveau 3 !
const NOOT_CUSTOM_LEVEL = 3;
const NOOT_LEVELS = [
  null,
  { name: 'Prototype cabossé', desc: 'Vieux robot rouillé avec quelques étincelles. Subit beaucoup de dégâts en mission.', missions: 0, cost: 0, risk: 1.25, dmg: 1.45, rate: -6, salvage: .2, bonus: 1, gear: 'Carcasse rouillée' },
  { name: 'Châssis renforcé', desc: 'Plaques remplacées, rouille nettoyée. Moins fragile et plus fiable.', missions: 1, cost: 120, risk: 1.0, dmg: 1.05, rate: 2, salvage: .35, bonus: 1, gear: 'Plaques neuves' },
  { name: 'Unité restaurée', desc: 'Remis à neuf ! Débloque la personnalisation de Noot (couleurs & skins).', missions: 3, cost: 250, risk: .85, dmg: .85, rate: 8, salvage: .5, bonus: 1, gear: 'Débloque la personnalisation' },
  { name: 'Éclaireur armé', desc: 'Ajoute un bouclier énergétique ! Encaisse bien mieux les coups.', missions: 5, cost: 420, risk: .70, dmg: .68, rate: 14, salvage: .65, bonus: 1.1, gear: 'Bouclier énergétique' },
  { name: 'Chevalier des dunes', desc: 'Ajoute une épée plasma ! Taux de réussite élevé et sauve 80 % en cas d\'échec.', missions: 8, cost: 680, risk: .55, dmg: .52, rate: 20, salvage: .8, bonus: 1.2, gear: 'Épée plasma + Bouclier' },
  { name: 'Gardien légendaire', desc: 'Ajoute un réacteur dorsal holographique ! Quasi indestructible et très efficace.', missions: 12, cost: 1100, risk: .38, dmg: .38, rate: 26, salvage: .9, bonus: 1.35, gear: 'Jetpack + Épée + Bouclier' },
];

// Customisation esthétique de la tente + améliorations des meubles intérieurs.
const TENT_THEMES = {
  classic: { name: 'Terracotta classique', desc: 'Rayures chaudes du désert.', cost: 0, a: '#d8603f', b: '#f5e8cd', pole: '#8a5a3a' },
  oasis:   { name: 'Oasis émeraude', desc: 'Toile fraîche aux couleurs de la palmeraie.', cost: 140, a: '#1f8f7a', b: '#e7f5ee', pole: '#5b4b3a' },
  night:   { name: 'Nuit étoilée', desc: 'Bleu indigo profond bordé de sable doré.', cost: 240, a: '#263a66', b: '#e2cc8a', pole: '#3c4a6b' },
  royal:   { name: 'Pavillon royal', desc: 'Velours pourpre et galons dorés.', cost: 450, a: '#7a2e58', b: '#f7d67e', pole: '#b8862e' },
  cyber:   { name: 'Dôme néon', desc: 'Toile composite sombre à bandes cyan.', cost: 520, a: '#192b38', b: '#4fd6c2', pole: '#355063' },
};
const TENT_FLOORS = [
  { name: 'Bois chaud', a: '#cfa778', b: '#c79e70', base: '#b98f61' },
  { name: 'Pierre claire', a: '#d6ccb8', b: '#cbc0aa', base: '#b5aa95' },
  { name: 'Ardoise', a: '#495a66', b: '#40505c', base: '#33414b' },
  { name: 'Cèdre sombre', a: '#7a543c', b: '#6e4a34', base: '#593b29' },
];
const TENT_RUGS = [
  { name: 'Terracotta', a: '#a8442f', b: '#d7803f', c: '#8f3a35', d: '#f0c06a' },
  { name: 'Émeraude', a: '#1b6e5e', b: '#35a892', c: '#124f44', d: '#b7f5e6' },
  { name: 'Indigo', a: '#253c73', b: '#476ab5', c: '#1a2b54', d: '#ffd24a' },
  { name: 'Royal', a: '#6e254b', b: '#b84274', c: '#4d1935', d: '#ffe07a' },
];
const TENT_UPGRADES = {
  bed: {
    name: 'Lit', icon: 'focus',
    levels: [
      null,
      { name: 'Lit de camp', desc: 'Confort de base.' },
      { name: 'Matelas ergonomique', desc: '+15 concentration et +10 santé chaque nuit.', cost: 160 },
      { name: 'Capsule de sommeil', desc: '+30 concentration et +20 santé chaque nuit.', cost: 380 },
    ],
  },
  computer: {
    name: 'Ordinateur central', icon: 'energy',
    levels: [
      null,
      { name: 'Terminal standard', desc: 'Gestion du campement.' },
      { name: 'Processeur optimisé', desc: '-10 % sur les achats et +10 % à la vente des pierres.', cost: 220 },
      { name: 'Supercalculateur IA', desc: '-20 % sur les achats, +20 % vente des pierres et +5 % réussite missions Noot.', cost: 480 },
    ],
  },
  dock: {
    name: 'Socle de Noot', icon: 'robot',
    levels: [
      null,
      { name: 'Socle basique', desc: 'Récupération K.O. en 30 s, +10 % batterie/nuit.' },
      { name: 'Chargeur rapide', desc: 'Récupération K.O. en 15 s, +20 % batterie/nuit et +15 % en recharge.', cost: 180 },
      { name: 'Station de maintenance', desc: 'Récupération K.O. en 8 s, +35 % batterie & +20 % vie/nuit, réparation coque -50 %.', cost: 420 },
    ],
  },
  wardrobe: {
    name: 'Armoire & Atelier', icon: 'bag',
    levels: [
      null,
      { name: 'Armoire simple', desc: 'Rangement de tes tenues.' },
      { name: 'Établi de terrain', desc: '+2 places dans le sac et -15 % temps de construction.', cost: 180 },
      { name: 'Atelier de maître', desc: '+4 places dans le sac et -30 % temps de construction.', cost: 400 },
    ],
  },
};

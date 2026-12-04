// Toutes les valeurs d'équilibrage et les textes du jeu sont ici.
// Modifiez ce fichier pour régler la difficulté ou ajouter du contenu.

const DAY_START = 8;          // heure de début de journée
const DAY_END = 20;           // tombée de la nuit
const EXPEDITION_SECONDS = 60; // durée réelle d'une journée d'expédition
const CASINO_UNLOCK = 800;    // crédits à posséder pour débloquer le casino
const CASINO_PLAYS = 10;      // parties par jour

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
  lurker: { name: 'Céraste cachée', ai: 'ambush', color: '#8a6238', back: '#d9b178', size: .9, sight: 95, speed: 400, warn: .4, attack: .4, rest: 2.5, dmg: 10, poison: 'slow' },
  spitter:{ name: 'Cobra cracheur', ai: 'spit', color: '#313a63', back: '#8de05a', size: 1.1, sight: 300, speed: 340, warn: .75, attack: 0, rest: 2, dmg: 5, poison: 'thirst' },
  king:   { name: 'Python royal', ai: 'chase', color: '#5b3a7d', back: '#f2e6ff', size: 2, sight: 330, speed: 180, warn: .8, attack: 8, rest: 3, dmg: 28, poison: 'daze' },
};

// tier : niveau de voiture requis. cost : eau ET nourriture pour partir. rich : bonus par récolte d'eau et de nourriture.
// snakes : types possibles (répéter un type le rend plus fréquent). map : position sur la carte régionale (0 à 1).
const ZONES = {
  springs: {
    name: 'Vallée des sources', goal: "Un peu d'eau et de nourriture", icon: 'water', tier: 0, cost: 1, rich: 0, map: [.36, .42],
    sand: ['#e6bd80', '#f1d09a', '#cb9a5d'], rock: '#a8795a', count: 2, snakes: ['viper'],
    nodes: { spring: 4, datepalm: 3, fig: 4 }, gems: { amethyst: 1 },
  },
  herbs: {
    name: 'Oued aux herbes', goal: 'Aloès contre le venin', icon: 'plant', tier: 0, cost: 1, rich: 0, map: [.34, .84],
    sand: ['#d9b77f', '#e8cb98', '#b8935a'], rock: '#a8795a', count: 2, snakes: ['viper', 'racer'],
    nodes: { herb: 6, spring: 1, fig: 3, gem: 2 }, gems: { amethyst: 3, topaz: 1 },
  },
  stones: {
    name: 'Plaine des cailloux', goal: 'Petites pierres à vendre', icon: 'gem', tier: 0, cost: 1, rich: 0, map: [.68, .84],
    sand: ['#dcae74', '#ebc48e', '#bb8a55'], rock: '#957057', count: 3, snakes: ['viper', 'racer'],
    nodes: { gem: 10, fig: 1 }, gems: { amethyst: 55, topaz: 33, emerald: 12 },
  },
  red: {
    name: 'Canyon rouge', goal: 'Rubis, sauge rouge et piments', icon: 'gem', tier: 1, cost: 2, rich: 1, map: [.8, .5],
    sand: ['#c9573a', '#dd7350', '#9e3d2c'], rock: '#7c2f2a', count: 5, snakes: ['viper', 'racer', 'lurker'],
    nodes: { gem: 12, spring: 3, datepalm: 2, sage: 3, pepper: 3 }, gems: { topaz: 35, emerald: 40, ruby: 25 },
  },
  violet: {
    name: 'Dunes violettes', goal: 'Saphirs, lotus et melons', icon: 'gem', tier: 2, cost: 2, rich: 2, map: [.18, .16],
    sand: ['#8a63ad', '#a680c6', '#684689'], rock: '#4c3270', count: 7, snakes: ['racer', 'lurker', 'spitter'],
    nodes: { gem: 13, spring: 4, datepalm: 3, sage: 2, lotus: 3, melon: 4 }, gems: { emerald: 35, ruby: 40, sapphire: 25 },
  },
  white: {
    name: 'Désert blanc', goal: 'Diamants et fruits étoiles', icon: 'gem', tier: 3, cost: 3, rich: 3, map: [.82, .12],
    sand: ['#f0f4ff', '#ffffff', '#c6cfe6'], rock: '#8d93a8', count: 9, snakes: ['lurker', 'lurker', 'spitter', 'spitter', 'racer', 'racer', 'king'],
    nodes: { gem: 15, spring: 4, datepalm: 4, lotus: 4, star: 5 }, gems: { ruby: 35, sapphire: 40, diamond: 25 },
  },
};

// slots : place dans le sac. time : secondes de récolte. stays : reste visible une fois vidé.
const NODES = {
  spring:   { name: 'Eau', give: 'water', n: 1, charges: 2, slots: 1, time: .7, stays: true },
  datepalm: { name: 'Dattes', give: 'food', n: 1, charges: 2, slots: 1, time: .7, stays: true },
  fig:      { name: 'Figue', give: 'food', n: 1, charges: 1, slots: 1, time: .5, stays: true },
  herb:     { name: 'Aloès', give: 'plant', n: 1, charges: 1, slots: 1, time: .8 },
  sage:     { name: 'Sauge rouge', give: 'sage', n: 1, charges: 1, slots: 1, time: .8 },
  lotus:    { name: 'Lotus violet', give: 'lotus', n: 1, charges: 1, slots: 1, time: .8 },
  pepper:   { name: 'Piment', give: 'pepper', n: 1, charges: 1, slots: 1, time: .6 },
  melon:    { name: 'Melon des dunes', give: 'melon', n: 1, charges: 1, slots: 1, time: .6 },
  star:     { name: 'Fruit étoile', give: 'star', n: 1, charges: 1, slots: 1, time: .6 },
  gem:      { name: 'Pierre', give: 'gem', n: 1, charges: 1, slots: 2, time: 1.3 },
};

// Objets utilisables depuis l'onglet Sac du téléphone, au camp comme en expédition.
const ITEMS = {
  water:  { name: 'Eau', desc: `Soif +${MEAL}`, gain: { water: MEAL }, icon: 'water' },
  food:   { name: 'Nourriture', desc: `Faim +${MEAL}`, gain: { food: MEAL }, icon: 'food' },
  plant:  { name: 'Aloès', desc: 'Soigne le venin, santé +20', gain: { health: 20 }, cures: ['venom'], icon: 'plant' },
  sage:   { name: 'Sauge rouge', desc: 'Soigne venin, faim et soif, santé +35', gain: { health: 35 }, cures: ['venom', 'hunger', 'thirst'], icon: 'plant' },
  lotus:  { name: 'Lotus violet', desc: 'Soigne tous les poisons, santé +60', gain: { health: 60 }, cures: Object.keys(POISONS), icon: 'plant' },
  pepper: { name: 'Piment', desc: "Faim +30, vitesse +25 % aujourd'hui", gain: { food: 30 }, speed: true, icon: 'fruit' },
  melon:  { name: 'Melon des dunes', desc: 'Faim +40, soif +60', gain: { food: 40, water: 60 }, icon: 'fruit' },
  star:   { name: 'Fruit étoile', desc: 'Faim +60, concentration +40', gain: { food: 60, focus: 40 }, icon: 'fruit' },
};

// level : niveau de camp requis. power : énergie produite selon la météo (sinon la machine consomme 1 énergie).
// daily : production de la journée. pos : emplacement dans le camp.
const MACHINES = {
  condenser: { level: 1, name: "Condenseur d'air", desc: '+2 eau par jour.', cost: 110, focus: 25, pos: [400, 350], daily: { water: 2 } },
  greenhouse:{ level: 1, name: 'Serre hydroponique', desc: '+2 nourriture par jour.', cost: 150, focus: 25, pos: [1310, 560], daily: { food: 2 } },
  solar:     { level: 1, name: 'Panneaux solaires', desc: "1 énergie par beau temps, 2 en canicule, 0 sans soleil.", cost: 130, focus: 25, pos: [1200, 350], power: { clear: 1, heat: 2, wind: 0, rain: 0, storm: 0 } },
  windmill:  { level: 2, name: 'Éolienne', desc: "1 énergie d'habitude, 2 par grand vent, 0 en canicule.", cost: 230, focus: 30, pos: [520, 150], power: { clear: 1, heat: 0, wind: 2, rain: 1, storm: 2 } },
  weather:   { level: 2, name: 'Station météo', desc: 'Prévisions sur 5 jours au lieu de 2.', cost: 160, focus: 20, pos: [290, 560] },
  sonic:     { level: 2, name: 'Balise à ultrasons', desc: '2 serpents de moins pendant tes expéditions.', cost: 240, focus: 30, pos: [400, 770] },
  pump:      { level: 3, name: 'Forage profond', desc: "Un vrai point d'eau : +4 eau par jour.", cost: 420, focus: 40, pos: [600, 890], daily: { water: 4 } },
  garden:    { level: 3, name: 'Jardin à drones', desc: '+2 nourriture et +1 aloès par jour.', cost: 360, focus: 35, pos: [1200, 770], daily: { food: 2, plant: 1 } },
  geo:       { level: 3, name: 'Turbine géothermique', desc: '1 énergie par tous les temps.', cost: 450, focus: 40, pos: [1090, 150], power: { clear: 1, heat: 1, wind: 1, rain: 1, storm: 1 } },
  server:    { level: 4, name: 'Serveur quantique', desc: 'Loue son calcul au QG : +120 crédits par jour.', cost: 700, focus: 50, pos: [1010, 890], daily: { credits: 120 } },
  reactor:   { level: 4, name: 'Réacteur à cristaux', desc: '1 énergie par tous les temps.', cost: 900, focus: 50, pos: [1410, 780], power: { clear: 1, heat: 1, wind: 1, rain: 1, storm: 1 } },
  heart:     { level: 5, name: "Cœur d'oasis", desc: "L'arbre-machine : +4 énergie et une oasis autonome. Objectif final.", cost: 2400, focus: 70, pos: [800, 150], power: { clear: 4, heat: 4, wind: 4, rain: 4, storm: 4 } },
};

// stock : s'ajoute aux réserves. gear : achat unique. up : amélioration du robot. car : niveau de voiture.
const SHOP = {
  ration:  { level: 1, group: 'Réserves', name: 'Colis de survie', desc: '2 eau et 2 nourriture.', cost: 75, stock: { water: 2, food: 2 }, icon: 'food' },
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

// Durée en jours avant les améliorations de vitesse (minimum 1). far : va dans la zone la plus lointaine accessible.
const ROBOT_MISSIONS = {
  water: { name: "Chercher de l'eau", zone: 'springs', days: 2, battery: 40, n: 4, icon: 'water' },
  food:  { name: 'Chercher à manger', zone: 'springs', days: 2, battery: 40, n: 3, icon: 'food' },
  gems:  { name: 'Chercher des pierres', zone: 'stones', days: 3, battery: 50, n: 4, icon: 'gem' },
  far:   { name: 'Explorer au loin', far: true, days: 4, battery: 75, n: 4, icon: 'map' },
};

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

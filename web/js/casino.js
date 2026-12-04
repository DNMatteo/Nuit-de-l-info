// Casino : blackjack, machine à sous, roulette. Se débloque par niveaux.
const Casino = {
  bet: 10, game: 'bj', hand: null, deal: null, msg: '', reels: ['robot', 'robot', 'robot'], spin: null,
  SYMBOLS: { water: 5, plant: 8, clear: 10, gem: 15, credit: 25, robot: 50 },

  draw: () => ({ r: irnd(1, 13), s: irnd(0, 3) }),
  value(h) {
    let v = h.reduce((a, k) => a + Math.min(10, k.r), 0);
    if (h.some(k => k.r === 1) && v <= 11) v += 10;
    return v;
  },
  why(bet = Casino.bet) {
    if (S.casino.plays >= CASINO_PLAYS) return 'Le casino ferme. Reviens demain.';
    return S.credits < bet ? 'Pas assez de crédits.' : null;
  },
  stake() { if (Casino.why()) return false; S.credits -= Casino.bet; S.casino.plays++; return true; },
  win(n, msg) { Game.earn(n); Casino.msg = msg; if (n) Sfx.cash(); else Sfx.bad(); },

  act(a, v) {
    const C = Casino, level = S.casino.level;
    if (a === 'game') { if (!C.hand) { C.game = v; C.msg = ''; } }
    else if (a === 'bet') { if (!C.hand) C.bet = Math.min(+v, CASINO_LEVELS[level].max); }
    else if (a === 'upgrade') {
      const next = CASINO_LEVELS[level + 1];
      if (next && S.credits >= next.cost) { S.credits -= next.cost; S.casino.level++; Sfx.build(); }
    }
    else if (a === 'deal') {
      if (C.hand || !C.stake()) return;
      C.hand = { me: [C.draw(), C.draw()], bank: [C.draw(), C.draw()], bet: C.bet }; C.deal = C.hand; C.msg = '';
      if (C.value(C.hand.me) === 21) C.end();
    }
    else if (!C.hand && ['hit', 'stand', 'double', 'fold'].includes(a)) return;
    else if (a === 'hit') { C.hand.me.push(C.draw()); if (C.value(C.hand.me) >= 21) C.end(); }
    else if (a === 'stand') C.end();
    else if (a === 'double') {
      if (level < 2 || C.hand.me.length > 2 || S.credits < C.hand.bet) return;
      S.credits -= C.hand.bet; C.hand.bet *= 2; C.hand.me.push(C.draw()); C.end();
    }
    else if (a === 'fold') {
      if (level < 3 || C.hand.me.length > 2) return;
      const back = Math.floor(C.hand.bet / 2);
      C.hand = null; C.win(back, `Abandon : tu récupères ${back} crédits.`);
    }
    else if (a === 'slots') {
      if (level < 2 || !C.stake()) return;
      const k = Object.keys(C.SYMBOLS), r = C.reels = [0, 1, 2].map(() => k[irnd(0, 5)]), same = new Set(r).size;
      if (same === 1) C.win(C.bet * C.SYMBOLS[r[0]], `Trois identiques : +${C.bet * C.SYMBOLS[r[0]]} crédits !`);
      else if (same === 2) C.win(C.bet, 'Une paire : mise remboursée.');
      else C.win(0, 'Perdu.');
    }
    else if (a === 'roulette') {
      if (level < 3 || !C.stake()) return;
      const n = C.spin = irnd(0, 36), col = n === 0 ? 'green' : n % 2 ? 'red' : 'black';
      const gain = col !== v ? 0 : v === 'green' ? C.bet * 35 : C.bet * 2;
      C.win(gain, gain ? `Le ${n} sort : +${gain} crédits !` : `Le ${n} sort. Perdu.`);
    }
  },
  end() {
    const C = Casino, h = C.hand, me = C.value(h.me);
    C.hand = null;
    if (me > 21) return C.win(0, `${me} : tu dépasses 21. Perdu.`);
    const natural = k => k.length === 2 && C.value(k) === 21;
    if (natural(h.me) && !natural(h.bank)) return C.win(Math.floor(h.bet * 2.5), `Blackjack ! +${Math.floor(h.bet * 2.5)} crédits`);
    while (C.value(h.bank) < 17) h.bank.push(C.draw());
    const bank = C.value(h.bank), tie = me === bank && natural(h.me) === natural(h.bank);
    if (tie) C.win(h.bet, `Égalité à ${me} : mise remboursée.`);
    else if (bank > 21 || me > bank) C.win(h.bet * 2, `Gagné, ${me} contre ${bank} : +${h.bet * 2} crédits`);
    else C.win(0, `Perdu, ${me} contre ${bank}.`);
  },

  html() {
    const C = Casino, L = S.casino.level, b = (a, t, v = '', off = false, cls = '') => `<button class="${cls}" data-a="casino:${a}" data-v="${v}" ${off ? 'disabled' : ''}>${t}</button>`;
    if (!L) return `<h2>Casino</h2><p>Accès réservé aux clients sérieux : possède <b>${CASINO_UNLOCK} crédits</b> en même temps pour ouvrir les portes.</p>
      <div class="bar"><i style="width:${Math.min(100, S.credits / CASINO_UNLOCK * 100)}%"></i></div><p class="dim">${S.credits} sur ${CASINO_UNLOCK}</p>`;
    const card = (k, hide) => hide ? '<span class="card back"></span>' : `<span class="card ${k.s < 2 ? 'red' : ''}">${{ 1: 'A', 11: 'V', 12: 'D', 13: 'R' }[k.r] || k.r}<small>${'♥♦♠♣'[k.s]}</small></span>`;
    const off = !!C.why(), games = [['bj', 'Blackjack', 1], ['slots', 'Machine à sous', 2], ['roulette', 'Roulette', 3]];
    let table = '';
    if (C.game === 'bj') {
      const h = C.deal;
      table = h ? `<p class="dim">Banque ${C.hand ? '' : C.value(h.bank)}</p><div class="cards">${h.bank.map((k, i) => card(k, C.hand && i === 1)).join('')}</div><p class="dim">Toi ${C.value(h.me)}</p><div class="cards">${h.me.map(k => card(k)).join('')}</div>` : '<p>Approche-toi de 21 sans dépasser. La banque tire jusqu\'à 17.</p>';
      const first = C.hand?.me.length === 2;
      table += `<div class="btns">${C.hand ? b('hit', 'Tirer', '', false, 'main') + b('stand', 'Rester') + (L > 1 ? b('double', 'Doubler', '', !first || S.credits < C.hand.bet) : '') + (L > 2 ? b('fold', 'Abandonner', '', !first) : '') : b('deal', `Miser ${C.bet}`, '', off, 'main')}</div>`;
    } else if (C.game === 'slots') {
      table = `<div class="reels">${C.reels.map(r => `<span>${ic(r)}</span>`).join('')}</div><div class="btns">${b('slots', `Lancer pour ${C.bet}`, '', off, 'main')}</div><p class="dim">Trois Noot rapportent 50 fois la mise.</p>`;
    } else {
      table = `<div class="reels"><span>${C.spin ?? '?'}</span></div><div class="btns">${b('roulette', 'Rouge (impair) ×2', 'red', off, 'red')}${b('roulette', 'Noir (pair) ×2', 'black', off)}${b('roulette', 'Zéro ×35', 'green', off)}</div>`;
    }
    const next = CASINO_LEVELS[L + 1];
    return `<h2>Casino</h2><div class="seg">${games.map(([id, n, l]) => b('game', l > L ? `${n} (niv. ${l})` : n, id, l > L || !!C.hand, C.game === id ? 'on' : '')).join('')}</div>
      <div class="table">${table}<p class="msg" role="status">${C.msg || C.why() || ''}</p></div>
      <div class="seg">${[10, 25, 50, 100, 250].filter(n => n <= CASINO_LEVELS[L].max).map(n => b('bet', n, n, !!C.hand, C.bet === n ? 'on' : '')).join('')}</div>
      <p class="dim">${CASINO_PLAYS - S.casino.plays} parties restantes aujourd'hui</p>
      ${next ? `<div class="row">${ic('credit')}<div><b>Casino niveau ${L + 1}</b><p>${next.text}. Mise max ${next.max}.</p></div>${b('upgrade', `Améliorer · ${next.cost}`, '', S.credits < next.cost)}</div>` : ''}`;
  },
};

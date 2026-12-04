// Casino VIP de l'Oasis : blackjack animé, machine à sous à rouleaux et roulette animée sur canvas.
const Casino = {
  bet: 10, game: 'bj', hand: null, deal: null, msg: '', flash: '', busy: false,
  reels: ['robot', 'robot', 'robot'], spinning: [false, false, false], locked: [false, false, false],
  spin: null, wheel: { angle: 0, from: 0, to: 0, start: 0, dur: 2100, active: false, ball: 0 },
  SYMBOLS: { water: 5, plant: 8, clear: 10, gem: 15, credit: 25, robot: 50 },
  ORDER: [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26],

  draw: () => ({ r: irnd(1, 13), s: irnd(0, 3) }),
  value(h) {
    let v = h.reduce((a, k) => a + Math.min(10, k.r), 0);
    if (h.some(k => k.r === 1) && v <= 11) v += 10;
    return v;
  },
  why(bet = Casino.bet) {
    if (Casino.busy) return '';
    if (S.casino.plays >= CASINO_PLAYS) return 'Le casino ferme. Reviens demain.';
    return S.credits < bet ? 'Pas assez de crédits.' : null;
  },
  stake() { if (Casino.why()) return false; S.credits -= Casino.bet; S.casino.plays++; return true; },
  win(n, msg, jackpot = false) {
    Game.earn(n);
    Casino.msg = msg;
    Casino.flash = jackpot ? 'jackpot' : n ? 'win' : 'lose';
    if (jackpot) { Sfx.noot(); Sfx.cash(); }
    else if (n) Sfx.cash();
    else Sfx.bad();
    if (typeof UI !== 'undefined' && S) { UI.refresh(); Game.save(); }
  },
  reset() {
    Object.assign(Casino, { hand: null, deal: null, msg: '', flash: '', busy: false, bet: 10, game: 'bj', spin: null, spinning: [false, false, false], locked: [false, false, false] });
    Casino.wheel.active = false;
  },

  act(a, v) {
    const C = Casino, level = S.casino.level;
    if (C.busy) return;
    if (a === 'game') { if (!C.hand) { C.game = v; C.msg = ''; C.flash = ''; } }
    else if (a === 'bet') { if (!C.hand) C.bet = Math.min(+v, CASINO_LEVELS[level].max); }
    else if (a === 'upgrade') {
      const next = CASINO_LEVELS[level + 1];
      if (next && S.credits >= next.cost) { S.credits -= next.cost; S.casino.level++; Sfx.build(); C.flash = 'win'; C.msg = `Casino niveau ${S.casino.level} débloqué !`; }
    }
    else if (a === 'deal') {
      if (C.hand || !C.stake()) return;
      C.hand = { me: [C.draw(), C.draw()], bank: [C.draw(), C.draw()], bet: C.bet };
      C.deal = C.hand; C.msg = ''; C.flash = ''; Sfx.pick();
      if (C.value(C.hand.me) === 21) C.end();
    }
    else if (!C.hand && ['hit', 'stand', 'double', 'fold'].includes(a)) return;
    else if (a === 'hit') {
      C.hand.me.push(C.draw()); Sfx.pick();
      if (C.value(C.hand.me) >= 21) C.end();
    }
    else if (a === 'stand') C.end();
    else if (a === 'double') {
      if (level < 2 || C.hand.me.length > 2 || S.credits < C.hand.bet) return;
      S.credits -= C.hand.bet; C.hand.bet *= 2; C.hand.me.push(C.draw()); Sfx.pick(); C.end();
    }
    else if (a === 'fold') {
      if (level < 3 || C.hand.me.length > 2) return;
      const back = Math.floor(C.hand.bet / 2);
      C.hand = null; C.win(back, `Abandon : tu récupères ${back} crédits.`);
    }
    else if (a === 'slots') {
      if (level < 2 || !C.stake()) return;
      C.spinSlots();
    }
    else if (a === 'roulette') {
      if (level < 3 || !C.stake()) return;
      C.spinRoulette(v);
    }
  },

  end() {
    const C = Casino, h = C.hand, me = C.value(h.me);
    C.hand = null;
    if (me > 21) return C.win(0, `${me} : tu dépasses 21. Perdu.`);
    const natural = k => k.length === 2 && C.value(k) === 21;
    if (natural(h.me) && !natural(h.bank)) return C.win(Math.floor(h.bet * 2.5), `BLACKJACK ! +${Math.floor(h.bet * 2.5)} crédits !`, true);
    // Révélation progressive de la banque carte par carte
    C.busy = true; C.msg = 'La banque joue…'; C.flash = '';
    const step = () => {
      if (C.value(h.bank) < 17) {
        h.bank.push(C.draw()); Sfx.pick();
        if (typeof UI !== 'undefined') UI.refresh();
        setTimeout(step, 360);
      } else {
        C.busy = false;
        const bank = C.value(h.bank), tie = me === bank && natural(h.me) === natural(h.bank);
        if (tie) C.win(h.bet, `Égalité à ${me} : mise remboursée.`);
        else if (bank > 21 || me > bank) C.win(h.bet * 2, `Gagné, ${me} contre ${bank} : +${h.bet * 2} crédits !`);
        else C.win(0, `Perdu, ${me} contre ${bank}.`);
      }
    };
    setTimeout(step, 360);
  },

  spinSlots() {
    const C = Casino, keys = Object.keys(C.SYMBOLS), final = [0, 1, 2].map(() => keys[irnd(0, keys.length - 1)]);
    const bet = C.bet;
    C.busy = true; C.msg = 'Les rouleaux tournent…'; C.flash = '';
    C.spinning = [true, true, true]; C.locked = [false, false, false];
    const iv = setInterval(() => {
      for (let i = 0; i < 3; i++) if (C.spinning[i]) C.reels[i] = keys[irnd(0, keys.length - 1)];
      if (typeof UI !== 'undefined') UI.refresh();
    }, 75);
    [460, 860, 1280].forEach((ms, i) => setTimeout(() => {
      C.spinning[i] = false; C.locked[i] = true; C.reels[i] = final[i]; Sfx.pick();
      if (i === 2) {
        clearInterval(iv);
        C.busy = false;
        const same = new Set(final).size;
        if (same === 1) C.win(bet * C.SYMBOLS[final[0]], `JACKPOT ! Trois identiques : +${bet * C.SYMBOLS[final[0]]} crédits !`, true);
        else if (same === 2) C.win(bet, 'Une paire : mise remboursée.');
        else C.win(0, 'Perdu. Retente ta chance !');
      } else if (typeof UI !== 'undefined') UI.refresh();
    }, ms));
  },

  spinRoulette(pick) {
    const C = Casino, bet = C.bet, n = irnd(0, 36), idx = C.ORDER.indexOf(n);
    const slice = TAU / 37, targetAngle = -(idx + .5) * slice - Math.PI / 2;
    const w = C.wheel, cur = w.angle % TAU;
    const turns = TAU * 5;
    C.busy = true; C.msg = 'Rien ne va plus…'; C.flash = ''; C.spin = null;
    Object.assign(w, { from: cur, to: cur - turns + ((targetAngle - cur) % TAU - TAU) % TAU, start: performance.now(), dur: 2100, active: true, target: n, betCol: pick, bet });
    Sfx.pick();
    setTimeout(() => {
      if (!w.active) return;
      w.active = false; w.angle = w.to; C.busy = false; C.spin = n;
      const col = n === 0 ? 'green' : n % 2 ? 'red' : 'black';
      const gain = col !== pick ? 0 : pick === 'green' ? bet * 35 : bet * 2;
      const colTxt = col === 'green' ? 'vert' : col === 'red' ? 'rouge' : 'noir';
      C.win(gain, gain ? `Le ${n} (${colTxt}) sort : +${gain} crédits !` : `Le ${n} (${colTxt}) sort. Perdu.`, pick === 'green' && gain > 0);
    }, w.dur + 40);
  },

  drawWheel(cv) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, cx = w / 2, cy = h / 2, R = w / 2 - 10;
    const W = Casino.wheel, slice = TAU / 37;
    let p = 1;
    if (W.active) {
      p = clamp((performance.now() - W.start) / W.dur, 0, 1);
      const ease = 1 - (1 - p) ** 3;
      W.angle = W.from + (W.to - W.from) * ease;
    }
    c.clearRect(0, 0, w, h);
    // Cadre bois acajou + anneau doré
    el(c, cx, cy, R + 7, R + 7, '#4a251a');
    ring(c, cx, cy, R + 4, R + 4, '#e6b84c', 3);
    c.save(); c.translate(cx, cy); c.rotate(W.angle);
    for (let i = 0; i < 37; i++) {
      const n = Casino.ORDER[i], a0 = i * slice, a1 = a0 + slice;
      c.fillStyle = n === 0 ? '#1b8a5a' : n % 2 ? '#c43238' : '#1b2029';
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,220,140,.35)'; c.lineWidth = 1; c.stroke();
      c.save(); c.rotate(a0 + slice / 2);
      c.fillStyle = '#fff'; c.font = `700 9px ${FONT}`; c.textAlign = 'center';
      c.fillText(String(n), R - 13, 3);
      c.restore();
    }
    // Moyeu central doré
    el(c, 0, 0, R * .48, R * .48, '#133b32');
    ring(c, 0, 0, R * .48, R * .48, '#e6b84c', 3);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      line(c, '#ffd24a', 3, Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * R * .36, Math.sin(a) * R * .36);
    }
    el(c, 0, 0, 10, 10, '#ffd24a');
    c.restore();
    // Bille ivoire qui tourne puis se pose dans la case gagnante en haut
    const ballR = W.active ? R - 6 - p * 18 : R - 24;
    const ballA = W.active ? -Math.PI / 2 + (1 - p) ** 2 * TAU * 4 : -Math.PI / 2;
    el(c, cx + Math.cos(ballA) * ballR, cy + Math.sin(ballA) * ballR, 5.5, 5.5, '#fbf8ef');
    ring(c, cx + Math.cos(ballA) * ballR, cy + Math.sin(ballA) * ballR, 5.5, 5.5, 'rgba(0,0,0,.35)', 1);
    // Flèche dorée en haut
    poly(c, '#ffd24a', cx - 8, 2, cx + 8, 2, cx, 16);
  },

  html() {
    const C = Casino, L = S.casino.level, b = (a, t, v = '', off = false, cls = '') => `<button class="${cls}" data-a="casino:${a}" data-v="${v}" ${off ? 'disabled' : ''}>${t}</button>`;
    if (!L) return `<h2>Casino de l'Oasis</h2><p>Accès VIP réservé aux clients fortunés : possède <b>${CASINO_UNLOCK} crédits</b> en même temps pour ouvrir les portes.</p>
      <div class="bar"><i style="width:${Math.min(100, S.credits / CASINO_UNLOCK * 100)}%"></i></div><p class="dim">${S.credits} sur ${CASINO_UNLOCK}</p>`;
    const card = (k, hide) => hide
      ? '<span class="card back deal"></span>'
      : `<span class="card deal ${k.s < 2 ? 'red' : ''}"><b>${{ 1: 'A', 11: 'V', 12: 'D', 13: 'R' }[k.r] || k.r}</b><small>${'♥♦♠♣'[k.s]}</small></span>`;
    const off = C.busy || !!C.why(), games = [['bj', 'Blackjack', 1], ['slots', 'Machine à sous', 2], ['roulette', 'Roulette', 3]];
    let table = '';
    if (C.game === 'bj') {
      const h = C.deal, myVal = h ? C.value(h.me) : 0, bkVal = h && !C.hand ? C.value(h.bank) : null;
      table = h
        ? `<div class="bj-zone"><p class="dim">Banque ${bkVal != null ? `<span class="score">${bkVal}</span>` : ''}</p><div class="cards">${h.bank.map((k, i) => card(k, C.hand && i === 1)).join('')}</div>
           <p class="dim">Ta main <span class="score ${myVal === 21 ? 'ok' : myVal > 21 ? 'ko' : ''}">${myVal}</span></p><div class="cards">${h.me.map(k => card(k)).join('')}</div></div>`
        : '<p class="dim">Approche-toi de 21 sans dépasser. La banque tire jusqu\'à 17.</p>';
      const first = C.hand?.me.length === 2;
      table += `<div class="btns">${C.hand
        ? b('hit', 'Tirer', '', C.busy, 'main') + b('stand', 'Rester', '', C.busy) + (L > 1 ? b('double', 'Doubler', '', C.busy || !first || S.credits < C.hand.bet) : '') + (L > 2 ? b('fold', 'Abandonner', '', C.busy || !first) : '')
        : b('deal', `Distribuer · ${C.bet}`, '', off, 'main')}</div>`;
    } else if (C.game === 'slots') {
      table = `<div class="slot-machine"><div class="slot-lights">${'<i></i>'.repeat(9)}</div>
        <div class="reels">${C.reels.map((r, i) => `<span class="reel ${C.spinning[i] ? 'spin' : C.locked[i] ? 'lock' : ''}">${ic(r)}</span>`).join('')}</div></div>
        <div class="btns">${b('slots', C.busy ? 'En cours…' : `Tirer le levier · ${C.bet}`, '', off, 'main')}</div>
        <p class="dim">Paire : remboursé · 3 identiques : ×5 à ×25 · 3× Noot : ×50 !</p>`;
    } else {
      const colCls = C.spin == null ? '' : C.spin === 0 ? 'green' : C.spin % 2 ? 'red' : 'black';
      table = `<div class="roulette-wrap"><canvas id="wheel" width="230" height="230" aria-label="Roulette du casino"></canvas>
        <div class="roulette-side"><div class="spin-badge ${colCls}">${C.spin ?? '?'}</div>
        <div class="btns">${b('roulette', 'Rouge (impair) ×2', 'red', off, 'chip-red')}${b('roulette', 'Noir (pair) ×2', 'black', off, 'chip-blk')}${b('roulette', 'Zéro ×35', 'green', off, 'chip-grn')}</div></div></div>`;
    }
    const next = CASINO_LEVELS[L + 1];
    return `<div class="casino-head"><h2>Casino de l'Oasis</h2><span class="vip-tag">VIP niv. ${L}</span></div>
      <div class="seg">${games.map(([id, n, l]) => b('game', l > L ? `${n} (niv. ${l})` : n, id, l > L || !!C.hand || C.busy, C.game === id ? 'on' : '')).join('')}</div>
      <div class="table ${C.flash}">${table}<p class="msg" role="status">${C.msg || C.why() || ''}</p></div>
      <div class="chips">${[10, 25, 50, 100, 250].filter(n => n <= CASINO_LEVELS[L].max).map(n => b('bet', n, n, !!C.hand || C.busy, `chip c${n} ${C.bet === n ? 'on' : ''}`)).join('')}</div>
      <p class="dim">${CASINO_PLAYS - S.casino.plays} parties restantes aujourd'hui</p>
      ${next ? `<div class="row">${ic('credit')}<div><b>Casino niveau ${L + 1}</b><p>${next.text}. Mise max ${next.max}.</p></div>${b('upgrade', `Améliorer · ${next.cost}`, '', S.credits < next.cost || C.busy)}</div>` : ''}`;
  },
};

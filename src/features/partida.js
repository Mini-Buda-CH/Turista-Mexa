// Estado de la partida
let G = {};

let timerId = null;

// Crea una partida nueva
function initGame(names, limiteMin) {
  G = {
    players: names.map((nm, i) => ({
      id: i,
      name: nm,
      ficha: FICHAS[i],
      color: COLORS[i],
      money: DINERO_INICIAL,
      pos: 0,
      props: [],
      inJail: false,
      jailTurns: 0,
      inIslas: false,
      islasTurns: 0,
      skipTurns: 0,
      bankrupt: false,
      cartaLibre: null,
      cartaExprop: null
    })),
    board: BOARD_TEMPLATE.map(c => ({
      ...c,
      pd: c.t === 'prop' ? PROPS[c.n] : null,
      owner: null,
      houses: 0,
      hotel: false,
      mortgaged: false,
      heredadaTurno: -1
    })),
    turn: 0,
    turnNumber: 0,
    diceRolled: false,
    extraTurn: false,
    doubles: 0,
    lastDiceSum: 0,
    pendingBuy: null,
    auction: null,
    auctionQueue: [],
    casasBanco: CASAS_BANCO,
    hotelesBanco: HOTELES_BANCO,
    mazos: { carta: barajar(CARTAS.length), llamada: barajar(LLAMADAS.length) },
    endsAt: limiteMin ? Date.now() + limiteMin * 60000 : null,
    over: false,
    animando: null,
    resalta: null
  };
}

// Baraja un mazo
function barajar(n) {
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Formatea cantidades
function fmt(n) {
  return Number(n).toLocaleString('es-MX');
}

// Escapa texto para mostrarlo en HTML
function esc(s) {
  return String(s).replace(
    /[&<>"']/g,
    ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
  );
}

// Jugador en turno
function cp() {
  return G.players[G.turn];
}

// Jugador por id
function byId(id) {
  return id === null ? null : G.players[id];
}

// Inicia el turno
function startTurn() {
  const p = cp();
  document.getElementById('dice-display').textContent = '🎲 🎲';
  log(`── Turno de ${p.name} ${p.ficha} ──`, 'turn');

  if (p.inIslas) {
    p.islasTurns++;
    G.diceRolled = true;
    if (p.islasTurns >= TURNOS_CASTIGO) {
      p.inIslas = false;
      p.islasTurns = 0;
      log(
        `${p.name} cumplió su condena en las Islas Marías. En su próximo turno vuelve a jugar`,
        'good'
      );
    } else {
      log(`${p.name} sigue "en la sombra" en las Islas Marías (${p.islasTurns}/3)`, 'warn');
    }
    refreshAll();
    return;
  }

  if (p.inJail) {
    refreshAll();
    showJailModal(p);
    return;
  }
  refreshAll();
}

// Termina el turno y pasa al siguiente jugador
function endTurn() {
  if (document.getElementById('btn-pass').disabled) {
    return;
  }
  G.turnNumber++;
  G.diceRolled = false;
  G.extraTurn = false;
  G.doubles = 0;
  G.pendingBuy = null;

  let next = G.turn;
  for (let guard = 0; guard < 1000; guard++) {
    next = (next + 1) % G.players.length;
    const p = G.players[next];
    if (p.bankrupt) {
      continue;
    }
    if (p.skipTurns > 0) {
      p.skipTurns--;
      log(`${p.name} ${p.ficha} pierde este turno (${p.skipTurns} restantes)`, 'warn');
      continue;
    }
    break;
  }
  G.turn = next;
  startTurn();
}

// Dinero más el valor de propiedades y edificios
function patrimonio(p) {
  return (
    p.money +
    p.props.reduce((s, i) => {
      const c = G.board[i];
      return s + (c.mortgaged ? c.pd.precio - c.pd.hipoteca : c.pd.precio) + valorEdificios(c);
    }, 0)
  );
}

// Muestra al ganador
function finishGame(msg) {
  G.over = true;
  clearInterval(timerId);
  closeModal();
  const ranking = G.players.filter(p => !p.bankrupt).sort((a, b) => patrimonio(b) - patrimonio(a));
  const w = ranking[0];
  document.getElementById('win-msg').textContent =
    `${w.name} ${w.ficha} ${msg} con un patrimonio de $${fmt(patrimonio(w))} dolaramas 🎉`;
  document.getElementById('win-rank').innerHTML = ranking
    .map((p, i) => `<li>${i + 1}. ${esc(p.name)} ${p.ficha} — $${fmt(patrimonio(p))}</li>`)
    .join('');
  document.getElementById('screen-win').classList.add('show');
  updateButtons();
}

// Revisa si queda un solo jugador
function checkWin() {
  if (G.over) {
    return true;
  }
  const alive = G.players.filter(p => !p.bankrupt);
  if (alive.length === 1) {
    finishGame('es el único que no quebró y gana');
    return true;
  }
  return false;
}

// Sortea quién empieza
function sortearInicio() {
  let candidatos = G.players.map(p => p.id);
  const F = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  while (candidatos.length > 1) {
    const tiros = candidatos.map(id => ({ id, v: Math.ceil(Math.random() * 6) }));
    log(
      'Sorteo de inicio: ' + tiros.map(t => `${G.players[t.id].name} ${F[t.v - 1]}`).join(', '),
      'info'
    );
    const max = Math.max(...tiros.map(t => t.v));
    candidatos = tiros.filter(t => t.v === max).map(t => t.id);
    if (candidatos.length > 1) {
      log('Empate: vuelven a tirar', 'info');
    }
  }
  return candidatos[0];
}

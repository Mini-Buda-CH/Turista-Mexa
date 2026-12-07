// Pruebas de las reglas del juego
const { abrirJuego } = require('./abrir');

let fallas = 0;
let aciertos = 0;
function ok(cond, msg) {
  if (cond) {
    aciertos++;
  } else {
    fallas++;
    console.log('FALLA:', msg);
  }
}

(async () => {
  const { navegador, pagina: pg, errores } = await abrirJuego();

  // Partida nueva sin animación y con dados controlados
  const setup = (n = 3) =>
    pg.evaluate(n => {
      ANIMACION = false;
      document.getElementById('num-players').value = String(n);
      updatePInputs();
      document.getElementById('game-mode').value = 'largo';
      updateModeInputs();
      document.getElementById('log-area').innerHTML = '';
      document.getElementById('screen-win').classList.remove('show');
      startGame();
      closeModal();
      G.turn = 0;
      G.diceRolled = false;
      G.extraTurn = false;
      G.doubles = 0;
      G.pendingBuy = null;
      window.dice = (a, b) => {
        const q = [(a - 0.5) / 6, (b - 0.5) / 6];
        const orig = Math.random;
        Math.random = () => {
          const v = q.shift();
          if (!q.length) {
            Math.random = orig;
          }
          return v;
        };
        rollDice();
      };
      window.dis = id => document.getElementById(id).disabled;
      refreshAll();
    }, n);
  const ev = f => pg.evaluate(f);
  let r;

  // Inicio
  await setup(3);
  ok(
    await ev(() => G.players.every(p => p.money === 150000 && p.pos === 0)),
    'dinero inicial 150,000'
  );

  // Sueldo
  await setup(3);
  r = await ev(() => {
    const p = cp();
    p.pos = 38;
    dice(1, 3);
    return [p.pos, p.money];
  });
  ok(r[0] === 2 && r[1] === 170000, 'sueldo al pasar salida ' + r);
  await setup(3);
  r = await ev(() => {
    const p = cp();
    p.pos = 36;
    dice(1, 3);
    return [p.pos, p.money];
  });
  ok(r[0] === 0 && r[1] === 170000, 'sueldo al caer en salida ' + r);

  // Dobles
  await setup(3);
  r = await ev(() => {
    const p = cp();
    dice(2, 2);
    closeModal();
    G.pendingBuy = null;
    refreshAll();
    const a = [p.pos, dis('btn-roll'), dis('btn-pass')];
    dice(1, 1);
    closeModal();
    G.pendingBuy = null;
    refreshAll();
    dice(3, 3);
    return a.concat([p.pos, p.inJail, dis('btn-roll'), dis('btn-pass')]);
  });
  ok(r[0] === 4 && r[1] === false && r[2] === true, 'dobles dan turno extra ' + r);
  ok(r[3] === 10 && r[4] === true && r[5] === true && r[6] === false, '3 dobles -> detenido ' + r);

  // Detenido
  await setup(3);
  r = await ev(() => {
    const p = cp();
    p.pos = 6;
    dice(1, 3);
    return [p.pos, p.inJail];
  });
  ok(r[0] === 10 && r[1] === true, 'caer en Detenido detiene ' + r);
  r = await ev(() => {
    for (let k = 0; k < 3; k++) {
      G.diceRolled = true;
      refreshAll();
      endTurn();
    }
    const open = modalAbierto();
    const t = document.getElementById('mtitle').textContent;
    payJail();
    const p = cp();
    return [open, t, p.pos, p.money, p.inJail, dis('btn-roll')];
  });
  ok(
    r[0] &&
      r[1].includes('Detenido') &&
      r[2] === 0 &&
      r[3] === 145000 &&
      r[4] === false &&
      r[5] === false,
    'fianza 5000, a SALIDA sin sueldo, puede tirar ' + r
  );
  await setup(2);
  r = await ev(() => {
    const p = G.players[0];
    sendToJail(p);
    G.diceRolled = true;
    refreshAll();
    const res = [];
    for (let k = 0; k < 3; k++) {
      endTurn();
      G.diceRolled = true;
      refreshAll();
      endTurn();
      seguirDetenido();
      closeModal();
      res.push([p.inJail, p.jailTurns, p.pos]);
    }
    return [res, p.money];
  });
  ok(
    JSON.stringify(r[0]) ===
      JSON.stringify([
        [true, 1, 10],
        [true, 2, 10],
        [false, 0, 0]
      ]) && r[1] === 150000,
    'detenido 3 turnos y sale a SALIDA ' + JSON.stringify(r)
  );

  // Islas Marías
  await setup(2);
  r = await ev(() => {
    const p = cp();
    p.pos = 26;
    dice(1, 3);
    const a = [p.pos, p.money, p.inIslas];
    const turns = [];
    for (let k = 0; k < 4; k++) {
      endTurn();
      G.diceRolled = true;
      G.pendingBuy = null;
      refreshAll();
      endTurn();
      turns.push([dis('btn-roll'), p.inIslas]);
    }
    return [a, turns];
  });
  ok(
    r[0][0] === 30 && r[0][1] === 140000 && r[0][2] === true,
    'islas: paga 10000 ' + JSON.stringify(r)
  );
  ok(
    JSON.stringify(r[1]) ===
      JSON.stringify([
        [true, true],
        [true, true],
        [true, false],
        [false, false]
      ]),
    'islas: 3 turnos perdidos ' + JSON.stringify(r[1])
  );
  await setup(2);
  r = await ev(() => {
    const [a, b] = G.players;
    darPropiedad(b, 1);
    b.inIslas = true;
    G.lastDiceSum = 1;
    cobrarAlquiler(a, 1);
    return [a.money, b.money];
  });
  ok(r[0] === 150000 && r[1] === 150000, 'dueño en islas no cobra ' + r);

  // Alquiler
  await setup(2);
  r = await ev(() => {
    const [a, b] = G.players;
    const res = [];
    darPropiedad(b, 1);
    cobrarAlquiler(a, 1);
    res.push(150000 - a.money);
    darPropiedad(b, 2);
    darPropiedad(b, 4);
    a.money = 150000;
    cobrarAlquiler(a, 1);
    res.push(150000 - a.money);
    G.board[1].houses = 2;
    a.money = 150000;
    cobrarAlquiler(a, 1);
    res.push(150000 - a.money);
    G.board[1].houses = 0;
    G.board[1].hotel = true;
    a.money = 150000;
    cobrarAlquiler(a, 1);
    res.push(150000 - a.money);
    G.board[1].hotel = false;
    G.board[1].mortgaged = true;
    a.money = 150000;
    cobrarAlquiler(a, 1);
    res.push(150000 - a.money);
    a.money = 150000;
    cobrarAlquiler(a, 2);
    res.push(150000 - a.money);
    darPropiedad(b, 5);
    darPropiedad(b, 15);
    a.money = 150000;
    cobrarAlquiler(a, 5);
    res.push(150000 - a.money);
    darPropiedad(b, 3);
    G.lastDiceSum = 6;
    a.money = 150000;
    cobrarAlquiler(a, 3);
    res.push(150000 - a.money);
    darPropiedad(b, 22);
    a.money = 150000;
    cobrarAlquiler(a, 3);
    res.push(150000 - a.money);
    return res;
  });
  ok(
    JSON.stringify(r) === JSON.stringify([3000, 6000, 29000, 130000, 0, 5000, 5000, 3000, 6000]),
    'alquileres ' + r
  );

  // Construcción
  await setup(2);
  r = await ev(() => {
    const [a] = G.players;
    const res = [];
    darPropiedad(a, 1);
    darPropiedad(a, 2);
    doBuild(1, 0);
    res.push(G.board[1].houses);
    darPropiedad(a, 4);
    G.board[4].mortgaged = true;
    doBuild(1, 0);
    res.push(G.board[1].houses);
    G.board[4].mortgaged = false;
    doBuild(1, 0);
    doBuild(1, 0);
    res.push(G.board[1].houses);
    a.money = 500000;
    doBuild(2, 0);
    doBuild(4, 0);
    for (let k = 0; k < 3; k++) {
      doBuild(1, 0);
      doBuild(2, 0);
      doBuild(4, 0);
    }
    res.push([1, 2, 4].map(i => G.board[i].houses).join());
    doBuild(1, 0);
    res.push(G.board[1].hotel, G.casasBanco, G.hotelesBanco);
    const m = a.money;
    venderEdificiosBloque(1, 0);
    res.push(a.money - m, G.casasBanco, G.hotelesBanco);
    closeModal();
    return res;
  });
  ok(
    JSON.stringify(r) === JSON.stringify([0, 0, 1, '4,4,4', true, 24, 11, 77500, 32, 12]),
    'construcción ' + JSON.stringify(r)
  );

  // Hipoteca
  await setup(2);
  r = await ev(() => {
    const [a] = G.players;
    darPropiedad(a, 1);
    doMortgage(1, 0);
    const m1 = a.money;
    doUnmortgage(1, 0);
    closeModal();
    return [m1, a.money];
  });
  ok(r[0] === 163000 && r[1] === 163000 - 14300, 'hipoteca 13000 y liberar +10% ' + r);

  // Quiebra
  await setup(3);
  r = await ev(() => {
    const [a, b] = G.players;
    darPropiedad(a, 1);
    darPropiedad(a, 2);
    a.money = 1000;
    pay(a, 20000, b);
    const liq = [a.bankrupt, a.money, G.board[1].mortgaged && G.board[2].mortgaged];
    a.money = 0;
    G.board[1].mortgaged = true;
    G.board[2].mortgaged = true;
    const bm = b.money;
    pay(a, 999999, b);
    return [liq, a.bankrupt, G.board[1].owner, G.board[2].owner, b.props.length, bm - b.money];
  });
  ok(
    r[0][0] === false && r[0][1] === 5500 && r[0][2] === true,
    'liquida hipotecando antes de quebrar ' + JSON.stringify(r)
  );
  ok(
    r[1] === true && r[2] === 1 && r[3] === 1 && r[4] === 2 && r[5] === 1300 + 1150,
    'quiebra: acreedor hereda y paga 10% ' + JSON.stringify(r)
  );
  await setup(3);
  await ev(() => {
    const [a] = G.players;
    darPropiedad(a, 1);
    G.board[1].mortgaged = true;
    a.money = 0;
    pay(a, 5000, null);
  });
  await pg.waitForTimeout(50);
  r = await ev(() => {
    const t = document.getElementById('mtitle').textContent;
    document.getElementById('bid-input').value = '13000';
    confirmAuction(1);
    return [t, G.board[1].owner, G.board[1].mortgaged, G.players[1].money];
  });
  ok(
    r[0].includes('Subasta') && r[1] === 1 && r[2] === false && r[3] === 137000,
    'quiebra con banco: subasta ' + r
  );
  await setup(2);
  r = await ev(() => {
    pay(G.players[1], 999999, null);
    return [
      G.over,
      document.getElementById('screen-win').classList.contains('show'),
      document.getElementById('win-msg').textContent
    ];
  });
  ok(r[0] && r[1] && r[2].includes('Jugador 1'), 'ganador ' + r);

  // Compra y subasta
  await setup(2);
  r = await ev(() => {
    const p = cp();
    dice(1, 2);
    const a = [p.pos, dis('btn-buy'), dis('btn-auction'), dis('btn-pass'), dis('btn-roll')];
    buyProp();
    return a.concat([G.board[3].owner, p.money, dis('btn-pass')]);
  });
  ok(
    JSON.stringify(r) === JSON.stringify([3, false, false, true, true, 0, 130000, false]),
    'compra obliga a decidir ' + r
  );
  await setup(2);
  r = await ev(() => {
    dice(1, 2);
    doAuction();
    document.getElementById('bid-input').value = '5000';
    confirmAuction(1);
    const lowBid = G.board[3].owner;
    document.getElementById('bid-input').value = '12000';
    confirmAuction(1);
    return [lowBid, G.board[3].owner, G.players[1].money, dis('btn-pass')];
  });
  ok(r[0] === null && r[1] === 1 && r[2] === 138000 && r[3] === false, 'subasta ' + r);

  // Venta entre jugadores
  await setup(2);
  r = await ev(() => {
    const [a, b] = G.players;
    darPropiedad(a, 1);
    openSellMenu(0);
    document.getElementById('sell-price').value = '30000';
    confirmSale(0);
    return [G.board[1].owner, a.money, b.money, a.props.length, b.props.length];
  });
  ok(JSON.stringify(r) === JSON.stringify([1, 180000, 120000, 0, 1]), 'venta entre jugadores ' + r);

  // Cartas y llamadas
  await setup(2);
  r = await ev(() => {
    const [a, b] = G.players;
    const res = [];
    const run = (tipo, acc) => {
      const lista = tipo === 'carta' ? CARTAS : LLAMADAS;
      const i = lista.findIndex(c => c.acc === acc);
      G.mazos[tipo] = G.mazos[tipo].filter(x => x !== i);
      executeCard(tipo, i);
      closeModal();
    };
    a.pos = 38;
    darPropiedad(b, 1);
    run('carta', 'cobrar_mover');
    res.push(a.pos, a.money, b.money);
    a.money = 150000;
    b.money = 150000;
    run('carta', 'cobrar_todos');
    res.push(a.money, b.money);
    a.money = 150000;
    run('llamada', 'mover_df');
    res.push(a.pos, a.skipTurns);
    a.skipTurns = 0;
    a.money = 150000;
    darPropiedad(b, 17);
    run('llamada', 'pagar_mover');
    res.push(a.money);
    a.money = 150000;
    run('carta', 'pagar_islas');
    res.push(a.pos, a.inIslas, a.money);
    a.inIslas = false;
    run('carta', 'guardar_libre');
    res.push(a.cartaLibre !== null, G.mazos.carta.length);
    return res;
  });
  ok(
    JSON.stringify(r) ===
      JSON.stringify([1, 172500, 147500, 154000, 149000, 20, 1, 163000, 30, true, 139000, true, 7]),
    'cartas ' + JSON.stringify(r)
  );

  // Carta de Expropiación
  await setup(2);
  r = await ev(() => {
    const [a, b] = G.players;
    darPropiedad(a, 1);
    darPropiedad(a, 2);
    darPropiedad(b, 4);
    const i = CARTAS.findIndex(c => c.acc === 'guardar_exprop');
    a.cartaExprop = i;
    G.mazos.carta = G.mazos.carta.filter(x => x !== i);
    a.pos = 0;
    dice(2, 2);
    const t = document.getElementById('mtitle').textContent;
    document.querySelector('#mbtns .mdefault').click();
    return [t, G.board[4].owner, a.money, b.money, a.cartaExprop, G.mazos.carta.includes(i)];
  });
  ok(
    r[0].includes('Expropiación') &&
      r[1] === 0 &&
      r[2] === 147500 &&
      r[3] === 152500 &&
      r[4] === null &&
      r[5],
    'expropiación ' + r
  );

  // Distrito Federal
  await setup(2);
  r = await ev(() => {
    const p = cp();
    p.pos = 16;
    dice(1, 3);
    return [p.pos, p.skipTurns, p.money];
  });
  ok(r[0] === 20 && r[1] === 0 && r[2] === 150000, 'DF solo espera ' + r);

  // Límite de tiempo
  await ev(() => {
    document.getElementById('screen-win').classList.remove('show');
    document.getElementById('num-players').value = '3';
    updatePInputs();
    document.getElementById('game-mode').value = 'tiempo';
    updateModeInputs();
    document.getElementById('time-limit').value = '1';
    startGame();
    closeModal();
    darPropiedad(G.players[2], 39);
    G.endsAt = Date.now() - 1;
  });
  await pg.waitForTimeout(1200);
  r = await ev(() => [
    G.over,
    document.getElementById('win-msg').textContent,
    document.getElementById('win-rank').children.length
  ]);
  ok(r[0] && r[1].includes('Jugador 3') && r[2] === 3, 'fin por tiempo, gana el más rico ' + r);

  // Casilla en turno, resaltado y animación
  await setup(2);
  r = await ev(() => {
    const p = cp();
    p.pos = 5;
    refreshAll();
    const turno = document.getElementById('cell-5').classList.contains('turno');
    const tarjeta = document.querySelector('.pp[data-pid="0"]');
    tarjeta.dispatchEvent(new Event('mouseenter'));
    const resalta = document.getElementById('cell-5').classList.contains('resalta');
    tarjeta.dispatchEvent(new Event('mouseleave'));
    const quita = !document.getElementById('cell-5').classList.contains('resalta');
    return [turno, !tarjeta.textContent.includes('Autobuses del Norte'), resalta, quita];
  });
  ok(r.every(Boolean), 'casilla del turno y posición en tarjetas ' + r);
  // Recorrido con zoom y brinquitos
  await setup(2);
  r = await ev(() => {
    ANIMACION = true;
    dice(1, 3);
    return [!!G.animando, dis('btn-roll'), dis('btn-buy'), dis('btn-pass'), G.pendingBuy];
  });
  ok(r[0] && r[1] && r[2] && r[3] && r[4] === null, 'al tirar todo se bloquea ' + r);
  await pg.waitForTimeout(1300);
  r = await ev(() => [
    document.getElementById('board').style.transform,
    document.querySelectorAll('.ficha-viva').length,
    document.querySelectorAll('.cell .piece').length
  ]);
  ok(
    r[0].includes('scale(2)') && r[1] === 1 && r[2] === 1,
    'la cámara se acerca y la ficha brinca aparte ' + r
  );
  await pg.waitForTimeout(2400);
  r = await ev(() => [
    !!G.animando,
    G.pendingBuy,
    dis('btn-buy'),
    document.querySelector('#cell-4 .piece') !== null,
    document.getElementById('board').style.transform,
    document.querySelectorAll('.ficha-viva').length
  ]);
  ok(
    r[0] === false && r[1] === 4 && r[2] === false && r[3] && r[4] === '' && r[5] === 0,
    'al terminar se aleja y se procesa la casilla ' + r
  );

  // Un clic en el tablero salta la animación
  await setup(2);
  await ev(() => {
    ANIMACION = true;
    dice(1, 3);
  });
  await pg.waitForTimeout(900);
  r = await ev(() => {
    document.getElementById('board-wrap').click();
    return new Promise(res =>
      setTimeout(
        () =>
          res([
            !!G.animando,
            G.pendingBuy,
            modalAbierto(),
            document.getElementById('board').style.transform
          ]),
        80
      )
    );
  });
  ok(
    r[0] === false && r[1] === 4 && r[2] === false && r[3] === '',
    'un clic salta la animación ' + r
  );

  // Sueldo con animación
  await setup(2);
  await ev(() => {
    ANIMACION = true;
    cp().pos = 38;
    refreshAll();
  });
  await pg.waitForTimeout(2500);
  await ev(() => dice(1, 3));
  await pg.waitForTimeout(3600);
  r = await ev(() => [cp().pos, cp().money, !!G.animando]);
  ok(r[0] === 2 && r[1] === 170000 && r[2] === false, 'sueldo con animación ' + r);

  // Salto largo a Detenido
  await setup(2);
  r = await ev(() => {
    ANIMACION = true;
    sendToJail(cp());
    refreshAll();
    return [
      !!(G.animando && G.animando.vuela),
      dis('btn-roll'),
      document.querySelector('#cell-10 .piece') === null
    ];
  });
  ok(r.every(Boolean), 'al ir a Detenido empieza el salto largo ' + r);
  await pg.waitForTimeout(2300);
  r = await ev(() => [!!G.animando, document.querySelector('#cell-10 .piece') !== null]);
  ok(r[0] === false && r[1], 'el salto largo termina en Detenido ' + r);

  // Cifra flotante al cambiar el dinero
  await setup(2);
  r = await ev(() => {
    ANIMACION = true;
    cp().money += 5000;
    refreshAll();
    const cifra = document.querySelector('#flotantes .flotante.cobra');
    return cifra ? cifra.textContent : '';
  });
  ok(r === '+$5,000', 'cifra flotante al cobrar ' + r);

  // Botón para apagar la animación
  await setup(2);
  r = await ev(() => {
    toggleAnimacion(false);
    const apagada = [
      ANIMACION,
      localStorage.getItem('turista-animacion'),
      document.getElementById('btn-animacion').getAttribute('aria-pressed')
    ];
    toggleAnimacion(true);
    const encendida = [ANIMACION, localStorage.getItem('turista-animacion')];
    ANIMACION = false;
    return apagada.concat(encendida);
  });
  ok(
    JSON.stringify(r) === JSON.stringify([false, 'no', 'false', true, 'si']),
    'botón de animación ' + r
  );

  // Panel lateral desplegable
  await setup(2);
  r = await ev(() => {
    const ancho = () => document.getElementById('board').offsetWidth;
    const cols = () =>
      getComputedStyle(document.getElementById('controls')).gridTemplateColumns.split(' ').length;
    const antes = [ancho(), cols()];
    togglePanel(true);
    return new Promise(res =>
      setTimeout(() => {
        const contraido = [
          ancho(),
          cols(),
          getComputedStyle(document.getElementById('log-area')).display
        ];
        togglePanel(false);
        setTimeout(
          () => res([antes, contraido, cols(), document.getElementById('btn-roll').dataset.tip]),
          300
        );
      }, 300)
    );
  });
  ok(
    r[0][1] === 4 &&
      r[1][1] === 1 &&
      r[1][2] === 'none' &&
      r[1][0] >= r[0][0] &&
      r[2] === 4 &&
      r[3] === 'Lanzar dados (D)',
    'panel desplegable y botones de icono ' + JSON.stringify(r)
  );

  console.log(`aciertos=${aciertos} fallas=${fallas} errores=${JSON.stringify(errores)}`);
  await navegador.close();
  process.exit(fallas || errores.length ? 1 : 0);
})();

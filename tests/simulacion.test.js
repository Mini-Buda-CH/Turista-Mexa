// Juega partidas con los botones y revisa que el estado sea coherente
const { abrirJuego } = require('./abrir');

const PARTIDAS = +process.argv[2] || 4;
const LOTES = +process.argv[3] || 60;

(async () => {
  const { navegador, pagina: pg, errores } = await abrirJuego();
  await pg.evaluate(() => {
    ANIMACION = false;
    const click = el => el && !el.disabled && (el.click(), true);

    // Condiciones que siempre deben cumplirse
    window.invariantes = () => {
      const p = [];
      G.players.forEach(pl => {
        if (!pl.bankrupt && pl.money < 0) {
          p.push('dinero negativo ' + pl.name);
        }
        if (pl.bankrupt && pl.props.length) {
          p.push('quebrado con propiedades');
        }
        if (pl.pos < 0 || pl.pos > 39) {
          p.push('posición inválida');
        }
        pl.props.forEach(i => {
          if (G.board[i].owner !== pl.id) {
            p.push('dueño no coincide ' + i);
          }
        });
        if (new Set(pl.props).size !== pl.props.length) {
          p.push('propiedades duplicadas');
        }
      });
      G.board.forEach((c, i) => {
        if (c.owner !== null && !G.players[c.owner].props.includes(i)) {
          p.push('casilla sin registrar ' + i);
        }
        if (c.owner === null && (c.houses || c.hotel || c.mortgaged)) {
          p.push('banco con edificios o hipoteca ' + i);
        }
        if (c.houses && c.hotel) {
          p.push('casas y hotel juntos');
        }
        if (c.houses > 4) {
          p.push('más de 4 casas');
        }
      });
      const casas = G.board.reduce((s, c) => s + c.houses, 0);
      const hoteles = G.board.filter(c => c.hotel).length;
      if (casas + G.casasBanco !== 32) {
        p.push('las casas no cuadran');
      }
      if (hoteles + G.hotelesBanco !== 12) {
        p.push('los hoteles no cuadran');
      }
      const guardadas =
        G.players.filter(x => x.cartaLibre !== null).length +
        G.players.filter(x => x.cartaExprop !== null).length;
      const pendiente =
        modalAbierto() && /executeCard\('carta'/.test(document.getElementById('mbtns').innerHTML)
          ? 1
          : 0;
      if (G.mazos.carta.length + guardadas + pendiente !== CARTAS.length) {
        p.push('el mazo de cartas no cuadra');
      }
      const primarios = document.querySelectorAll('#controls .btn-primary:not(:disabled)').length;
      if (primarios > 1) {
        p.push('más de un botón lima');
      }
      const hayAccion = ['btn-buy', 'btn-roll', 'btn-pass'].some(
        id => !document.getElementById(id).disabled
      );
      if (!G.over && !modalAbierto() && hayAccion && primarios !== 1) {
        p.push('falta el botón lima');
      }
      return p;
    };

    // Un paso al azar
    window.paso = () => {
      if (G.over) {
        return 'fin';
      }
      if (modalAbierto()) {
        const bid = document.getElementById('bid-input');
        if (bid) {
          bid.value = String(Math.round(+bid.min * (1 + Math.random())));
        }
        const btns = [...document.querySelectorAll('#mbtns button:not([disabled])')];
        const t = document.getElementById('mtitle').textContent;
        if (!btns.length) {
          closeModal();
          return 'ventana sin botones: ' + t;
        }
        if (/Construir|Hipoteca|Venta/.test(t)) {
          const acciones = [...document.querySelectorAll('#mbody button:not([disabled])')].filter(
            x => !x.closest('.psel')
          );
          if (acciones.length && Math.random() < 0.7) {
            click(acciones[Math.floor(Math.random() * acciones.length)]);
          } else {
            closeModal();
          }
        } else {
          click(btns[Math.floor(Math.random() * btns.length)]);
        }
        return 'ventana';
      }
      const r = Math.random();
      for (const [id, cond] of [
        ['btn-buy', r < 0.7],
        ['btn-auction', true],
        ['btn-roll', true],
        ['btn-house', r < 0.3],
        ['btn-mort', r < 0.33],
        ['btn-sell', r < 0.34],
        ['btn-pass', true]
      ]) {
        const el = document.getElementById(id);
        if (cond && !el.disabled) {
          el.click();
          return id;
        }
      }
      return 'ATASCADO';
    };
  });

  let fallas = 0;
  for (let g = 0; g < PARTIDAS; g++) {
    const n = 2 + (g % 7);
    await pg.evaluate(n => {
      document.getElementById('screen-win').classList.remove('show');
      document.getElementById('log-area').innerHTML = '';
      document.getElementById('num-players').value = String(n);
      updatePInputs();
      startGame();
      // Poco dinero para provocar quiebras
      if (n % 2 === 0) {
        G.players.forEach(p => (p.money = 15000));
        refreshAll();
      }
    }, n);
    let i;
    let res;
    for (i = 0; i < LOTES; i++) {
      res = await pg.evaluate(() => {
        for (let k = 0; k < 20; k++) {
          const s = paso();
          const inv = invariantes();
          if (inv.length) {
            return { r: 'invariante', inv, s };
          }
          if (s === 'fin' || s === 'ATASCADO' || s.startsWith('ventana sin')) {
            return { r: s };
          }
        }
        return { r: 'ok' };
      });
      if (res.r !== 'ok') {
        break;
      }
    }
    const resumen = await pg.evaluate(() => ({ terminada: G.over, turnos: G.turnNumber }));
    const mal = res.r !== 'ok' && res.r !== 'fin';
    if (mal) {
      fallas++;
    }
    console.log(
      `partida ${g + 1}: ${n} jugadores, ${resumen.turnos} turnos, ${resumen.terminada ? 'terminada' : 'en curso'}${mal ? ' — FALLA ' + JSON.stringify(res) : ''}`
    );
  }
  console.log(`fallas=${fallas} errores=${JSON.stringify(errores)}`);
  await navegador.close();
  process.exit(fallas || errores.length ? 1 : 0);
})();

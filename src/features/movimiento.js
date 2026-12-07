// Sueldo
function cobrarSueldo(p, monto = SUELDO) {
  p.money += monto;
  log(`${p.name} pasa por la SALIDA y cobra $${fmt(monto)} de sueldo 🎉`, 'good');
}

// Tira los dados
function rollDice() {
  const p = cp();
  if (document.getElementById('btn-roll').disabled) {
    return;
  }
  const d1 = Math.ceil(Math.random() * 6);
  const d2 = Math.ceil(Math.random() * 6);
  G.lastDiceSum = d1 + d2;
  G.diceRolled = true;
  G.extraTurn = false;
  if (animacionActiva()) {
    animarDados().then(sigue => {
      if (sigue) {
        aplicarTirada(p, d1, d2);
      }
    });
    return;
  }
  aplicarTirada(p, d1, d2);
}

// Aplica el resultado de los dados
function aplicarTirada(p, d1, d2) {
  const sum = d1 + d2;
  const F = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  document.getElementById('dice-display').textContent = F[d1 - 1] + ' ' + F[d2 - 1];
  log(`${p.name} ${p.ficha} sacó ${d1}+${d2}=${sum}`, 'turn');

  if (d1 === d2) {
    G.doubles++;
    if (G.doubles >= 3) {
      log(`¡3 dobles seguidos! ${p.name} es DETENIDO por sospecha de corrupción 🚔`, 'bad');
      sendToJail(p);
      refreshAll();
      return;
    }
    G.extraTurn = true;
    log(`¡Dobles! ${p.name} tendrá un turno extra 🎉`, 'good');
  } else {
    G.doubles = 0;
  }
  movePlayer(p, sum);
}

// Avanza la ficha
function movePlayer(p, steps) {
  const old = p.pos;
  p.pos = (p.pos + steps) % 40;
  const pasaSalida = p.pos < old;
  if (animacionActiva()) {
    const cobrar = () => {
      cobrarSueldo(p);
      refreshPanels();
    };
    animarRecorrido(p, old, steps, cobrar).then(sigue => {
      if (sigue && !G.over) {
        processCell(p);
      }
    });
    return;
  }
  if (pasaSalida) {
    cobrarSueldo(p);
  }
  refreshAll();
  processCell(p);
}

// Lleva la ficha a una casilla
function moveTo(p, dest) {
  if (dest < p.pos) {
    cobrarSueldo(p);
  }
  p.pos = dest;
}

// Aplica la casilla de llegada
function processCell(p) {
  const cell = G.board[p.pos];
  switch (cell.t) {
    case 'especial':
      log(`${p.name} está en la SALIDA`, 'info');
      break;
    case 'df':
      log(
        `${p.name} llegó al Distrito Federal, la "Ciudad de la esperanza": sólo espera su siguiente turno 🏙️`,
        'info'
      );
      break;
    case 'detenido':
      sendToJail(p);
      break;
    case 'islas':
      sendToIslas(p);
      break;
    case 'carta':
      drawCard(p, 'carta');
      break;
    case 'llamada':
      drawCard(p, 'llamada');
      break;
    case 'prop':
      handleProp(p, p.pos);
      break;
  }
  refreshAll();
}

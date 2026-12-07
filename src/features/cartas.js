// Toma una carta o llamada
function drawCard(p, tipo) {
  const mazo = G.mazos[tipo];
  const lista = tipo === 'carta' ? CARTAS : LLAMADAS;
  if (!mazo.length) {
    log('No quedan cartas en el mazo', 'warn');
    return;
  }
  const idx = mazo.shift();
  const card = lista[idx];
  log(`${tipo === 'carta' ? '✉️' : '📞'} ${card.txt.substring(0, 80)}…`, 'warn');
  showModal(
    tipo === 'carta' ? '✉️ Carta ✉️' : '📞 Llamada 📞',
    esc(card.txt),
    `<button class="btn btn-pass mdefault" onclick="closeModal();executeCard('${tipo}',${idx})">Aceptar</button>`
  );
}

// Aplica la carta
function executeCard(tipo, idx) {
  const p = cp();
  const card = (tipo === 'carta' ? CARTAS : LLAMADAS)[idx];
  let regresa = true;
  switch (card.acc) {
    case 'cobrar':
      p.money += card.val;
      log(`${p.name} cobra $${fmt(card.val)} del Banco`, 'good');
      break;
    case 'pagar':
      if (pay(p, card.val, null)) {
        log(`${p.name} paga $${fmt(card.val)} al Banco`, 'bad');
      }
      break;
    case 'cobrar_todos':
      p.money += card.base;
      log(
        `${p.name} cobra $${fmt(card.base)} del Banco y $${fmt(card.val)} de cada jugador`,
        'good'
      );
      G.players.forEach(op => {
        if (op.id !== p.id && !op.bankrupt) {
          pay(op, card.val, p);
        }
      });
      break;
    case 'cobrar_jugadores':
      log(`${p.name} cobra $${fmt(card.val)} de cada jugador`, 'good');
      G.players.forEach(op => {
        if (op.id !== p.id && !op.bankrupt) {
          pay(op, card.val, p);
        }
      });
      break;
    case 'cobrar_mover': {
      const dest = G.board.findIndex(c => c.n === card.dest);
      moveTo(p, dest);
      const ow = byId(G.board[dest].owner);
      if (ow && ow.id !== p.id) {
        log(`${p.name} llega a ${card.dest} y cobra $${fmt(card.val)} a ${ow.name}`, 'good');
        pay(ow, card.val, p);
      } else {
        p.money += card.val;
        log(`${p.name} llega a ${card.dest} y cobra $${fmt(card.val)} del Banco`, 'good');
      }
      break;
    }
    case 'pagar_mover': {
      const dest = G.board.findIndex(c => c.n === card.dest);
      moveTo(p, dest);
      const cell = G.board[dest];
      const ow = byId(cell.owner);
      if (ow && ow.id === p.id) {
        log(`${p.name} llega a ${card.dest}, que es suya: no paga nada`, 'info');
      } else if (ow && !cell.mortgaged && !ow.inIslas) {
        const renta = cell.pd.rentas[0] * 2;
        if (pay(p, renta, ow)) {
          log(`${p.name} llega a ${card.dest} y paga $${fmt(renta)} a ${ow.name}`, 'bad');
        }
      } else if (pay(p, card.val, null)) {
        log(`${p.name} llega a ${card.dest} y paga $${fmt(card.val)} al Banco`, 'bad');
      }
      break;
    }
    case 'pagar_islas':
      if (pay(p, card.val, null)) {
        log(`${p.name} paga $${fmt(card.val)}`, 'bad');
        sendToIslas(p);
      }
      break;
    case 'mover_df':
      moveTo(
        p,
        G.board.findIndex(c => c.t === 'df')
      );
      p.skipTurns++;
      log(`${p.name} va a manifestarse al Distrito Federal y pierde un turno`, 'warn');
      break;
    case 'mover_salida_doblesueldo':
      p.pos = 0;
      p.money += SUELDO * 2;
      p.skipTurns++;
      log(
        `${p.name} va a SALIDA, cobra $${fmt(SUELDO * 2)} (doble sueldo) y pierde un turno`,
        'good'
      );
      break;
    case 'pagar_o_turnos':
      G.mazos[tipo].push(idx);
      if (valorLiquidable(p) >= card.val) {
        showModal(
          '🏥 Hospital 🏥',
          `¿Pagas $${fmt(card.val)} o prefieres perder ${card.turnos} turnos recuperándote?`,
          `<button class="btn btn-buy mdefault" onclick="closeModal();pagarHospital(${card.val})">Pagar $${fmt(card.val)} 💊</button>
             <button class="btn btn-pass" onclick="closeModal();perderTurnos(${card.turnos})">Perder ${card.turnos} turnos 🛌</button>`
        );
        refreshAll();
        return;
      }
      perderTurnos(card.turnos);
      return;
    case 'cobrar_propiedad_cara': {
      const cara = p.props.map(i => G.board[i]).sort((a, b) => b.pd.precio - a.pd.precio)[0];
      if (!cara) {
        log(`${p.name} no tiene propiedades: no cobra nada`, 'info');
        break;
      }
      const monto = calcRent(cara);
      const hacienda = byId(G.board.find(c => c.n === 'Secretaria de Hacienda').owner);
      if (hacienda && hacienda.id !== p.id) {
        log(
          `${p.name} cobra $${fmt(monto)} (alquiler de ${cara.n}) a ${hacienda.name}, dueño de Hacienda`,
          'good'
        );
        pay(hacienda, monto, p);
      } else {
        p.money += monto;
        log(`${p.name} cobra $${fmt(monto)} (alquiler de ${cara.n}) del Banco`, 'good');
      }
      break;
    }
    case 'guardar_exprop':
      p.cartaExprop = idx;
      regresa = false;
      log(`${p.name} guarda la Carta de Expropiación ⚡`, 'good');
      break;
    case 'guardar_libre':
      p.cartaLibre = idx;
      regresa = false;
      log(`${p.name} guarda la carta de liberación 🔓`, 'good');
      break;
  }
  if (regresa) {
    G.mazos[tipo].push(idx);
  }
  refreshAll();
}

// Paga el hospital
function pagarHospital(val) {
  const p = cp();
  if (pay(p, val, null)) {
    log(`${p.name} paga $${fmt(val)} al hospital`, 'bad');
  }
  refreshAll();
}

// Pierde turnos
function perderTurnos(t) {
  const p = cp();
  p.skipTurns += t;
  log(`${p.name} pierde ${t} turnos en el hospital 🏥`, 'bad');
  refreshAll();
}

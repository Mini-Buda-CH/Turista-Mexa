// Casillas del mismo bloque
function grupoDe(cell) {
  return G.board.filter(c => c.pd && c.pd.grupo === cell.pd.grupo);
}

// Propiedades donde se puede construir
function esConstruible(pd) {
  return pd && !pd.esAutobus && !pd.esSecretaria;
}

// El jugador tiene el bloque completo
function tieneBloque(player, grupo) {
  return G.board.filter(c => c.pd && c.pd.grupo === grupo).every(c => c.owner === player.id);
}

// Esta casilla completa el bloque del jugador
function completaBloque(p, cell) {
  return grupoDe(cell)
    .filter(c => c !== cell)
    .every(c => c.owner === p.id);
}

// El bloque tiene casas u hoteles
function bloqueConEdificios(cell) {
  return grupoDe(cell).some(c => c.houses > 0 || c.hotel);
}

// Dinero que se puede juntar hipotecando y vendiendo edificios
function valorLiquidable(p) {
  let total = p.money;
  p.props.forEach(i => {
    const c = G.board[i];
    if (!c.mortgaged) {
      total += c.pd.hipoteca;
    }
    total += valorEdificios(c) / 2;
  });
  return total;
}

// Lo que se pagó por los edificios
function valorEdificios(c) {
  return c.hotel ? c.pd.hotel + 4 * c.pd.casa : c.houses * c.pd.casa;
}

// Vende edificios e hipoteca hasta cubrir una deuda
function juntarDinero(p, monto) {
  while (p.money < monto) {
    const hipotecable = p.props.find(i => {
      const c = G.board[i];
      return !c.mortgaged && !bloqueConEdificios(c);
    });
    if (hipotecable !== undefined) {
      doMortgage(hipotecable, p.id, true);
      continue;
    }
    const conEdif = p.props.find(i => bloqueConEdificios(G.board[i]));
    if (conEdif !== undefined) {
      venderEdificiosBloque(conEdif, p.id, true);
      continue;
    }
    break;
  }
}

// Paga a un jugador o al Banco y devuelve false si quiebra
function pay(p, monto, acreedor) {
  if (monto <= 0 || p.bankrupt) {
    return true;
  }
  if (p.money < monto) {
    if (valorLiquidable(p) < monto) {
      declareBankruptcy(p, acreedor);
      return false;
    }
    log(
      `${p.name} no tiene efectivo suficiente: vende edificios o hipoteca para pagar $${fmt(monto)}`,
      'warn'
    );
    juntarDinero(p, monto);
  }
  p.money -= monto;
  if (acreedor) {
    acreedor.money += monto;
  }
  return true;
}

// Quiebra
function declareBankruptcy(p, acreedor) {
  p.bankrupt = true;
  if (p.id === G.turn) {
    G.extraTurn = false;
    G.pendingBuy = null;
  }
  let efectivo = p.money;
  const props = [...p.props];
  props.forEach(i => {
    const c = G.board[i];
    efectivo += valorEdificios(c) / 2;
    if (c.hotel) {
      G.hotelesBanco++;
    }
    G.casasBanco += c.houses;
    c.houses = 0;
    c.hotel = false;
  });
  if (p.cartaLibre !== null) {
    G.mazos.carta.push(p.cartaLibre);
    p.cartaLibre = null;
  }
  if (p.cartaExprop !== null) {
    G.mazos.carta.push(p.cartaExprop);
    p.cartaExprop = null;
  }
  p.props = [];
  p.money = 0;
  p.inJail = false;
  p.inIslas = false;
  p.skipTurns = 0;

  if (acreedor) {
    acreedor.money += efectivo;
    log(
      `💀 ${p.name} está en QUIEBRA. Todos sus bienes pasan a ${acreedor.name} ($${fmt(efectivo)} en efectivo)`,
      'bad'
    );
    props.forEach(i => {
      const c = G.board[i];
      c.owner = acreedor.id;
      acreedor.props.push(i);
      if (c.mortgaged) {
        const interes = Math.round(c.pd.hipoteca * 0.1);
        c.heredadaTurno = G.turnNumber;
        log(
          `${acreedor.name} hereda la hipoteca de ${c.n} y paga $${fmt(interes)} de intereses al Banco`,
          'warn'
        );
        pay(acreedor, interes, null);
      }
    });
  } else {
    log(`💀 ${p.name} está en QUIEBRA con el Banco. Sus propiedades se subastarán`, 'bad');
    props.forEach(i => {
      const c = G.board[i];
      c.owner = null;
      c.mortgaged = false;
    });
    G.auctionQueue.push(...props);
  }
  refreshAll();
  if (!checkWin() && !G.auction && G.auctionQueue.length) {
    setTimeout(nextQueuedAuction, 0);
  }
}

// Cobra el alquiler
function cobrarAlquiler(p, idx) {
  const cell = G.board[idx];
  const owner = byId(cell.owner);
  if (cell.mortgaged) {
    log(`${cell.n} está hipotecada: no se paga alquiler`, 'info');
    return;
  }
  if (owner.inIslas) {
    log(`${owner.name} está en las Islas Marías y no puede cobrar alquiler`, 'info');
    return;
  }
  const renta = calcRent(cell);
  if (pay(p, renta, owner)) {
    log(`${p.name} paga $${fmt(renta)} de alquiler a ${owner.name} por ${cell.n}`, 'bad');
  }
}

// Calcula el alquiler
function calcRent(cell) {
  const pd = cell.pd;
  const owner = byId(cell.owner);
  if (pd.esAutobus) {
    const cnt = owner.props.filter(i => G.board[i].pd.esAutobus).length;
    return pd.rentas[cnt - 1];
  }
  if (pd.esSecretaria) {
    const cnt = owner.props.filter(i => G.board[i].pd.esSecretaria).length;
    return G.lastDiceSum * (cnt >= 2 ? 1000 : 500);
  }
  if (cell.hotel) {
    return pd.rentas[5];
  }
  if (cell.houses > 0) {
    return pd.rentas[cell.houses];
  }
  return tieneBloque(owner, pd.grupo) ? pd.rentas[0] * 2 : pd.rentas[0];
}

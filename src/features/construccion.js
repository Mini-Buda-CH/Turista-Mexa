// Construye una casa o un hotel
function doBuild(idx, pid) {
  const p = byId(pid);
  const c = G.board[idx];
  const grupo = grupoDe(c);
  if (p.inIslas || !esConstruible(c.pd) || !tieneBloque(p, c.pd.grupo) || c.hotel) {
    return;
  }
  if (grupo.some(b => b.mortgaged)) {
    log('No se puede construir: hay estados hipotecados en el bloque', 'warn');
    return;
  }

  if (c.houses === 4) {
    if (!grupo.every(b => b.houses === 4 || b.hotel)) {
      log('Necesitas 4 casas en cada estado del bloque antes del hotel', 'warn');
      return;
    }
    if (!G.hotelesBanco) {
      log('El Banco no tiene hoteles disponibles: hay que esperar', 'warn');
      return;
    }
    if (p.money < c.pd.hotel) {
      log('No te alcanza para el hotel', 'bad');
      return;
    }
    p.money -= c.pd.hotel;
    c.houses = 0;
    c.hotel = true;
    G.hotelesBanco--;
    G.casasBanco += 4;
    log(
      `${p.name} construyó un 🏨 hotel en ${c.n} (pagó $${fmt(c.pd.hotel)} y devolvió sus 4 casas)`,
      'good'
    );
  } else {
    const minCasas = Math.min(...grupo.map(b => (b.hotel ? 5 : b.houses)));
    if (c.houses > minCasas) {
      log('Debes construir parejo en todo el bloque', 'warn');
      return;
    }
    if (!G.casasBanco) {
      log('El Banco no tiene casas disponibles: hay que esperar', 'warn');
      return;
    }
    if (p.money < c.pd.casa) {
      log('No te alcanza para la casa', 'bad');
      return;
    }
    p.money -= c.pd.casa;
    c.houses++;
    G.casasBanco--;
    log(`${p.name} puso una 🏠 casa en ${c.n} (${c.houses}/4) por $${fmt(c.pd.casa)}`, 'good');
  }
  refreshAll();
  openBuildMenu(pid);
}

// Vende al Banco los edificios del bloque a mitad de precio
function venderEdificiosBloque(idx, pid, forzado = false) {
  const p = byId(pid);
  if (p.inIslas && !forzado) {
    log(`${p.name} está en las Islas Marías y no puede vender`, 'warn');
    return;
  }
  let total = 0;
  grupoDe(G.board[idx]).forEach(c => {
    total += valorEdificios(c) / 2;
    if (c.hotel) {
      G.hotelesBanco++;
      c.hotel = false;
    }
    G.casasBanco += c.houses;
    c.houses = 0;
  });
  p.money += total;
  log(
    `${p.name} vendió al Banco los edificios del bloque ${G.board[idx].pd.bloque} por $${fmt(total)}`,
    'warn'
  );
  refreshAll();
  if (!forzado) {
    openBuildMenu(pid);
  }
}

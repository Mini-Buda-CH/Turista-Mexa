// Costo para liberar una hipoteca
function costoLiberar(c) {
  return c.heredadaTurno === G.turnNumber ? c.pd.hipoteca : Math.round(c.pd.hipoteca * 1.1);
}

// Hipoteca
function doMortgage(idx, pid, forzado = false) {
  const p = byId(pid);
  const c = G.board[idx];
  if (c.owner !== p.id || c.mortgaged || c.hotel || c.houses > 0 || (p.inIslas && !forzado)) {
    return;
  }
  c.mortgaged = true;
  p.money += c.pd.hipoteca;
  log(`${p.name} hipotecó ${c.n} y recibió $${fmt(c.pd.hipoteca)} 🏦`, 'good');
  refreshAll();
  if (!forzado) {
    openMortgageMenu(pid);
  }
}

// Libera la hipoteca
function doUnmortgage(idx, pid) {
  const p = byId(pid);
  const c = G.board[idx];
  if (c.owner !== p.id || !c.mortgaged) {
    return;
  }
  const costo = costoLiberar(c);
  if (p.money < costo) {
    log(`No te alcanza para liberar esta hipoteca ($${fmt(costo)})`, 'bad');
    return;
  }
  p.money -= costo;
  c.mortgaged = false;
  log(`${p.name} liberó la hipoteca de ${c.n} pagando $${fmt(costo)} 💸`, 'good');
  refreshAll();
  openMortgageMenu(pid);
}

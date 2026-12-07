// Llegada a una propiedad
function handleProp(p, idx) {
  const cell = G.board[idx];

  if (cell.owner === null) {
    G.pendingBuy = idx;
    log(
      `${cell.n} no tiene dueño ($${fmt(cell.pd.precio)}). Cómprala o el Banco la subastará`,
      'info'
    );
    return;
  }
  if (cell.owner === p.id) {
    log(`${p.name} está en su propiedad: ${cell.n}`, 'info');
    return;
  }
  if (p.cartaExprop !== null && completaBloque(p, cell)) {
    const renta = cell.pd.rentas[0];
    showModal(
      '⚡ Carta de Expropiación',
      `${esc(cell.n)} es de ${esc(byId(cell.owner).name)}, pero con tu carta completarías el bloque.<br>¿Expropiarla pagando $${fmt(renta)} de alquiler?`,
      `<button class="btn btn-buy mdefault" onclick="closeModal();expropiar(${idx})">Expropiar ⚡</button>
         <button class="btn btn-pass" onclick="closeModal();cobrarAlquiler(cp(),${idx});refreshAll()">Pagar alquiler normal</button>`
    );
    return;
  }
  cobrarAlquiler(p, idx);
}

// Precio de compra con o sin Carta de Expropiación
function usaExpropEnCompra(p, cell) {
  return p.cartaExprop !== null && completaBloque(p, cell);
}

function precioCompra(p, cell) {
  return usaExpropEnCompra(p, cell) ? cell.pd.precio - 1000 : cell.pd.precio;
}

// Compra
function buyProp() {
  if (document.getElementById('btn-buy').disabled) {
    return;
  }
  const p = cp();
  const idx = G.pendingBuy;
  const cell = G.board[idx];
  if (usaExpropEnCompra(p, cell)) {
    showModal(
      '⚡ Carta de Expropiación',
      `Con tu carta completas el bloque y pagas $1,000 menos: $${fmt(cell.pd.precio - 1000)}.<br>¿Usarla?`,
      `<button class="btn btn-buy mdefault" onclick="closeModal();comprar(true)">Usar carta ($${fmt(cell.pd.precio - 1000)})</button>
         <button class="btn btn-pass" onclick="closeModal();comprar(false)">Pagar precio normal ($${fmt(cell.pd.precio)})</button>`
    );
    return;
  }
  comprar(false);
}

function comprar(conCarta) {
  const p = cp();
  const idx = G.pendingBuy;
  const cell = G.board[idx];
  if (idx === null) {
    return;
  }
  const precio = conCarta ? cell.pd.precio - 1000 : cell.pd.precio;
  if (p.money < precio) {
    log('No te alcanza', 'bad');
    return;
  }
  p.money -= precio;
  darPropiedad(p, idx);
  if (conCarta) {
    devolverExprop(p);
  }
  G.pendingBuy = null;
  log(`${p.name} compró ${cell.n} por $${fmt(precio)} ✅`, 'good');
  refreshAll();
}

// Cambia el dueño de una propiedad
function darPropiedad(p, idx) {
  const cell = G.board[idx];
  const anterior = byId(cell.owner);
  if (anterior) {
    anterior.props = anterior.props.filter(i => i !== idx);
  }
  cell.owner = p.id;
  if (!p.props.includes(idx)) {
    p.props.push(idx);
  }
}

// Regresa la Carta de Expropiación al mazo
function devolverExprop(p) {
  G.mazos.carta.push(p.cartaExprop);
  p.cartaExprop = null;
  log('La Carta de Expropiación regresa al fondo del mazo', 'info');
}

// Expropia una propiedad con dueño
function expropiar(idx) {
  const p = cp();
  const cell = G.board[idx];
  const anterior = byId(cell.owner);
  const renta = cell.pd.rentas[0];
  if (!pay(p, renta, anterior)) {
    refreshAll();
    return;
  }
  darPropiedad(p, idx);
  log(
    `⚡ ${p.name} expropió ${cell.n} pagando $${fmt(renta)} de alquiler a ${anterior.name}`,
    'good'
  );
  devolverExprop(p);
  refreshAll();
}

// Subasta
function doAuction() {
  if (document.getElementById('btn-auction').disabled) {
    return;
  }
  openAuction(G.pendingBuy);
}

function openAuction(idx) {
  const cell = G.board[idx];
  const minimo = Math.round(cell.pd.precio * 0.5);
  G.auction = { idx, minimo };
  const postores = G.players.filter(p => !p.bankrupt && !p.inIslas);
  showModal(
    `🔨 Subasta: ${cell.n}`,
    `Precio original: $${fmt(cell.pd.precio)}. El Banco abre la subasta en $${fmt(minimo)}.<br>${desc('Pujen de viva voz, escriban la oferta que nadie superó y elijan al ganador:')}
       <input id="bid-input" type="number" min="${minimo}" step="500" value="${minimo}" class="minput">`,
    `${postores.map(p => `<button class="btn btn-buy" onclick="confirmAuction(${p.id})">${esc(p.name)} ${p.ficha}<br><small>$${fmt(p.money)}</small></button>`).join('')}
       <button class="btn btn-pass" onclick="confirmAuction(null)">Nadie puja</button>`
  );
}

// Cierra la subasta
function confirmAuction(winnerId) {
  const a = G.auction;
  if (!a) {
    return;
  }
  const cell = G.board[a.idx];
  if (winnerId !== null) {
    const bid = parseInt(document.getElementById('bid-input').value, 10) || 0;
    const winner = byId(winnerId);
    if (bid < a.minimo) {
      log(`La oferta mínima es $${fmt(a.minimo)}`, 'warn');
      return;
    }
    if (winner.money < bid) {
      log(`${winner.name} no tiene $${fmt(bid)} en efectivo`, 'warn');
      return;
    }
    winner.money -= bid;
    darPropiedad(winner, a.idx);
    log(`🔨 ${winner.name} ganó la subasta de ${cell.n} por $${fmt(bid)}`, 'good');
  } else {
    log(`Nadie pujó por ${cell.n}; sigue siendo del Banco`, 'warn');
  }
  if (G.pendingBuy === a.idx) {
    G.pendingBuy = null;
  }
  G.auction = null;
  closeModal();
  refreshAll();
  nextQueuedAuction();
}

// Siguiente subasta pendiente
function nextQueuedAuction() {
  if (G.over || G.auction) {
    return;
  }
  const idx = G.auctionQueue.shift();
  if (idx !== undefined) {
    openAuction(idx);
  }
}

// Venta entre jugadores
function confirmSale(pid) {
  const p = byId(pid);
  const idx = parseInt(document.getElementById('sell-prop').value, 10);
  const buyer = byId(parseInt(document.getElementById('sell-buyer').value, 10));
  const price = parseInt(document.getElementById('sell-price').value, 10) || 0;
  const c = G.board[idx];
  if (!c || c.owner !== p.id || bloqueConEdificios(c) || price < 0) {
    return;
  }
  if (buyer.money < price) {
    log(`${buyer.name} no tiene $${fmt(price)}`, 'warn');
    return;
  }
  buyer.money -= price;
  p.money += price;
  darPropiedad(buyer, idx);
  log(`🤝 ${p.name} vendió ${c.n} a ${buyer.name} por $${fmt(price)}`, 'good');
  closeModal();
  refreshAll();
}

// Habilita los botones según el turno
function updateButtons() {
  const p = cp();
  const libre = !p.bankrupt && !p.inJail && !p.inIslas;
  const pend = G.pendingBuy !== null;
  const canRoll = !G.over && !pend && libre && (!G.diceRolled || G.extraTurn);
  const canEnd = !G.over && !pend && (G.diceRolled || p.bankrupt) && !(G.extraTurn && libre);
  const precio = pend ? precioCompra(p, G.board[G.pendingBuy]) : 0;
  const quieto = !G.animando;
  const set = (id, on) => (document.getElementById(id).disabled = !(on && quieto));
  set('btn-roll', canRoll);
  set('btn-buy', !G.over && pend && p.money >= precio);
  set('btn-auction', !G.over && pend);
  set('btn-house', !G.over);
  set('btn-mort', !G.over);
  set('btn-sell', !G.over);
  set('btn-pass', canEnd);
  const tirar = G.extraTurn && G.diceRolled ? 'Tirar de nuevo (dobles)' : 'Lanzar dados';
  const roll = document.getElementById('btn-roll');
  roll.dataset.tip = tirar + ' (D)';
  roll.setAttribute('aria-label', tirar);
  const principal = ['btn-buy', 'btn-roll', 'btn-pass'].find(
    id => !document.getElementById(id).disabled
  );
  document
    .querySelectorAll('#controls .btn')
    .forEach(b => b.classList.toggle('btn-primary', b.id === principal));
}

// Actualiza toda la pantalla
function refreshAll() {
  refreshBoard();
  refreshPanels();
  updateTurnInfo();
  updateButtons();
  const la = document.getElementById('log-area');
  la.scrollTop = la.scrollHeight;
}

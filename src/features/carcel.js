// Detenido
function sendToJail(p) {
  p.pos = POS_DETENIDO;
  p.inJail = true;
  p.jailTurns = 0;
  if (p.id === G.turn) {
    G.extraTurn = false;
    G.doubles = 0;
  }
  log(`🚔 ${p.name} queda formalmente DETENIDO`, 'bad');
}

// Opciones para salir
function showJailModal(p) {
  const puedePagar = valorLiquidable(p) >= FIANZA;
  showModal(
    '🚔 Detenido',
    `${esc(p.name)} lleva ${p.jailTurns}/3 turnos detenido.<br>Paga $${fmt(FIANZA)} de fianza o cumple 3 turnos completos. Al salir regresa a la SALIDA sin cobrar sueldo.`,
    `${puedePagar ? `<button class="btn btn-buy" onclick="closeModal();payJail()">Pagar fianza $${fmt(FIANZA)}</button>` : ''}
       ${p.cartaLibre !== null ? `<button class="btn btn-mort" onclick="closeModal();usarCartaLibre()">Usar carta de liberación 🔓</button>` : ''}
       <button class="btn btn-pass mdefault" onclick="closeModal();seguirDetenido()">Seguir detenido</button>`
  );
}

// Regresa a la salida sin sueldo
function liberar(p) {
  p.inJail = false;
  p.jailTurns = 0;
  p.pos = 0;
  log(`${p.name} queda libre y regresa a la SALIDA sin goce de sueldo`, 'warn');
}

// Paga la fianza
function payJail() {
  const p = cp();
  if (!pay(p, FIANZA, null)) {
    refreshAll();
    return;
  }
  log(`${p.name} pagó $${fmt(FIANZA)} de fianza`, 'warn');
  liberar(p);
  refreshAll();
}

// Usa la carta de liberación
function usarCartaLibre() {
  const p = cp();
  G.mazos.carta.push(p.cartaLibre);
  p.cartaLibre = null;
  log(`${p.name} usó su carta de liberación (regresa al mazo)`, 'good');
  liberar(p);
  refreshAll();
}

// Espera otro turno
function seguirDetenido() {
  const p = cp();
  p.jailTurns++;
  G.diceRolled = true;
  if (p.jailTurns >= TURNOS_CASTIGO) {
    log(`${p.name} cumplió ${TURNOS_CASTIGO} turnos detenido`, 'info');
    liberar(p);
  } else {
    log(`${p.name} sigue detenido (${p.jailTurns}/3)`, 'warn');
  }
  refreshAll();
}

// Islas Marías
function sendToIslas(p) {
  if (p.id === G.turn) {
    G.extraTurn = false;
    G.doubles = 0;
  }
  if (p.cartaLibre !== null) {
    p.pos = POS_ISLAS;
    G.mazos.carta.push(p.cartaLibre);
    p.cartaLibre = null;
    log(
      `${p.name} usó su carta de liberación y se salva de las Islas Marías (la carta regresa al mazo)`,
      'good'
    );
    return;
  }
  p.pos = POS_ISLAS;
  log(`🏝️ ${p.name} va a las Islas Marías: paga $${fmt(MULTA_ISLAS)} y pierde 3 turnos`, 'bad');
  if (!pay(p, MULTA_ISLAS, null)) {
    return;
  }
  p.inIslas = true;
  p.islasTurns = 0;
}

// Último dinero dibujado de cada jugador
let dineroDibujado = [];

// Reinicia el registro al empezar una partida
function reiniciarEfectos() {
  dineroDibujado = [];
}

// Cifra que sube sobre la tarjeta del jugador cuando cambia su dinero
function mostrarCambiosDeDinero() {
  G.players.forEach(p => {
    const antes = dineroDibujado[p.id];
    dineroDibujado[p.id] = p.money;
    if (antes === undefined || antes === p.money || !animacionActiva()) {
      return;
    }
    const tarjeta = document.querySelector(`.pp[data-pid="${p.id}"] .pm`);
    if (!tarjeta) {
      return;
    }
    const caja = tarjeta.getBoundingClientRect();
    const cifra = document.createElement('span');
    const diferencia = p.money - antes;
    cifra.className = 'flotante ' + (diferencia > 0 ? 'cobra' : 'paga');
    cifra.textContent = (diferencia > 0 ? '+$' : '-$') + fmt(Math.abs(diferencia));
    cifra.style.left = `${caja.left + caja.width / 2}px`;
    cifra.style.top = `${caja.top}px`;
    document.getElementById('flotantes').appendChild(cifra);
    cifra.addEventListener('animationend', () => cifra.remove());
    setTimeout(() => cifra.remove(), 1500);
  });
}

// Destello en la casilla de llegada
function destellar(i) {
  const c = document.getElementById(`cell-${i}`);
  if (!c) {
    return;
  }
  c.classList.remove('destello');
  void c.offsetWidth;
  c.classList.add('destello');
  setTimeout(() => c.classList.remove('destello'), 700);
}

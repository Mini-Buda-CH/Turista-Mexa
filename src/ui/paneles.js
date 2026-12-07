// Tarjetas de jugadores
function refreshPanels() {
  document.getElementById('player-panels').innerHTML = G.players
    .map((p, i) => {
      const estado = p.bankrupt
        ? '💀'
        : p.inJail
          ? `🚔 ${p.jailTurns}/3`
          : p.inIslas
            ? `🏝️ ${p.islasTurns}/3`
            : p.skipTurns
              ? `⏸️ ${p.skipTurns}`
              : '';
      const cartas = (p.cartaLibre !== null ? '🔓' : '') + (p.cartaExprop !== null ? '⚡' : '');
      return `<div class="pp ${i === G.turn && !p.bankrupt ? 'active' : ''} ${p.bankrupt ? 'bankrupt' : ''}" data-pid="${p.id}" tabindex="0"
          onmouseenter="resaltar(${p.id})" onmouseleave="resaltar(null)" onfocus="resaltar(${p.id})" onblur="resaltar(null)">
        <div class="pn"><span class="pdot" style="background:${p.color}"></span>${esc(p.name)} ${p.ficha}</div>
        <div class="pm">$${fmt(p.money)}</div>
        <div class="ppr">${p.props.length} propiedades ${estado} ${cartas}</div>
      </div>`;
    })
    .join('');
  mostrarCambiosDeDinero();
}

// Agrega un mensaje a la bitácora
function log(msg, cls = 'info') {
  const la = document.getElementById('log-area');
  const d = document.createElement('div');
  d.className = `le ${cls}`;
  d.textContent = msg;
  la.appendChild(d);
  la.scrollTop = la.scrollHeight;
}

// Jugador en turno
function updateTurnInfo() {
  const p = cp();
  document.getElementById('turn-info').innerHTML =
    `<span class="pdot" style="background:${p.color}"></span><span class="ti-txt">Turno: ${esc(p.name)}</span> <span class="ti-ficha" title="Turno: ${esc(p.name)}">${p.ficha}</span>`;
}

// Temporizador
function tickTimer() {
  if (!G.endsAt || G.over) {
    return;
  }
  const rest = Math.max(0, G.endsAt - Date.now());
  const m = Math.floor(rest / 60000);
  const s = Math.floor(rest / 1000) % 60;
  document.getElementById('timer').textContent =
    `⏱️ ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  if (rest === 0) {
    log('⏱️ ¡Se acabó el tiempo!', 'turn');
    finishGame('es el viajero más "pesudo" y gana');
  }
}

// Contrae o expande el panel
function togglePanel(colapsar) {
  const panel = document.getElementById('side-panel');
  const c = typeof colapsar === 'boolean' ? colapsar : !panel.classList.contains('colapsado');
  panel.classList.toggle('colapsado', c);
  const b = document.getElementById('btn-panel');
  b.querySelector('use').setAttribute('href', c ? '#i-expandir' : '#i-contraer');
  b.dataset.tip = (c ? 'Expandir panel' : 'Contraer panel') + ' (P)';
  b.setAttribute('aria-label', c ? 'Expandir panel' : 'Contraer panel');
  b.setAttribute('aria-expanded', String(!c));
  try {
    localStorage.setItem('turista-panel', c ? 'colapsado' : 'expandido');
  } catch (e) {}
  const la = document.getElementById('log-area');
  la.scrollTop = la.scrollHeight;
}

// Campos de nombres
function updatePInputs() {
  const n = parseInt(document.getElementById('num-players').value, 10);
  const g = document.getElementById('player-grid');
  const prev = [...g.querySelectorAll('input')].map(i => i.value);
  g.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const w = document.createElement('div');
    w.className = 'piw' + (i >= n ? ' hidden' : '');
    w.innerHTML = `<label for="p${i + 1}">Jugador ${i + 1} ${FICHAS[i]}</label><input type="text" id="p${i + 1}" maxlength="16" placeholder="${DNAMES[i]}">`;
    w.querySelector('input').value = prev[i] ?? DNAMES[i];
    g.appendChild(w);
  }
}

// Campo de minutos
function updateModeInputs() {
  document
    .getElementById('time-wrap')
    .classList.toggle('hidden', document.getElementById('game-mode').value !== 'tiempo');
}

// Inicia la partida
function startGame() {
  const n = parseInt(document.getElementById('num-players').value, 10);
  const names = [];
  for (let i = 1; i <= n; i++) {
    let v = (document.getElementById(`p${i}`).value || '').trim() || DNAMES[i - 1];
    while (names.includes(v)) {
      v += ` (${i})`;
    }
    names.push(v);
  }
  const modo = document.getElementById('game-mode').value;
  const minutos = parseInt(document.getElementById('time-limit').value, 10);
  if (modo === 'tiempo' && !(minutos > 0)) {
    alert('Escribe un límite de tiempo válido en minutos');
    return;
  }
  initGame(names, modo === 'tiempo' ? minutos : null);
  reiniciarAnimacion();
  reiniciarEfectos();
  document.getElementById('screen-start').style.display = 'none';
  document.getElementById('screen-game').style.display = 'flex';
  buildBoard();
  log('═ ¡Que inicie el viaje por tierra Azteca! ═', 'turn');
  log(`Jugadores: ${names.join(', ')}`, 'info');
  log(`Cada uno recibe $${fmt(DINERO_INICIAL)} dolaramas.`, 'info');
  log(
    modo === 'tiempo'
      ? `Modo: límite de tiempo (${minutos} min). Al final gana el más rico.`
      : 'Modo: juego largo. Gana el último que no quiebre.',
    'info'
  );
  G.turn = sortearInicio();
  log(`${cp().name} sacó el número más alto y empieza`, 'good');
  if (G.endsAt) {
    tickTimer();
    timerId = setInterval(tickTimer, 1000);
  }
  startTurn();
}

// Arranque
window.onload = () => {
  updatePInputs();
  updateModeInputs();
  let guardado = null;
  try {
    guardado = localStorage.getItem('turista-panel');
  } catch (e) {}
  if (guardado === 'colapsado') {
    togglePanel(true);
  }
  cargarAnimacion();
  // Un clic en el tablero salta la animación
  document.getElementById('board-wrap').addEventListener(
    'click',
    e => {
      if (G.animando) {
        e.stopPropagation();
        saltarAnimacion();
      }
    },
    true
  );
};

// Atajos de teclado
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modalAbierto()) {
    cerrarConEscape();
    return;
  }
  if (e.key === ' ' && G.animando) {
    e.preventDefault();
    saltarAnimacion();
    return;
  }
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(e.target.tagName)) {
    return;
  }
  if (e.key.toUpperCase() === 'A' && G.players && !modalAbierto()) {
    toggleAnimacion();
    return;
  }
  if (!G.players || G.over || G.animando) {
    return;
  }
  if (modalAbierto()) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const def = document.querySelector('#mbtns .mdefault');
      if (def) {
        def.click();
      }
    }
    return;
  }
  switch (e.key.toUpperCase()) {
    case 'D':
      rollDice();
      break;
    case 'C':
      buyProp();
      break;
    case 'S':
      doAuction();
      break;
    case 'B':
      openBuildMenu();
      break;
    case 'H':
      openMortgageMenu();
      break;
    case 'V':
      openSellMenu();
      break;
    case 'T':
      endTurn();
      break;
    case 'P':
      togglePanel();
      break;
  }
});

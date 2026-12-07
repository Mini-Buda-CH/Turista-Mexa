// Selector de jugador
function selectorJugador(fn, pid) {
  return `<div class="mbtns psel">${G.players
    .filter(p => !p.bankrupt)
    .map(
      p =>
        `<button class="btn pill ${p.id === pid ? 'on' : ''}" onclick="${fn}(${p.id})"><span class="pdot" style="display:inline-block;background:${p.color}"></span> ${esc(p.name)} ${p.ficha}</button>`
    )
    .join('')}</div>`;
}

// Botón y texto comunes de las ventanas
const btnCerrar =
  '<button class="btn btn-pass btn-lg mdefault noprimary" onclick="closeModal()">Cerrar</button>';

const desc = t => `<p class="mdesc">${t}</p>`;

// Elemento con foco antes de abrir la ventana
let focoAnterior = null;

// Ventana de mensajes
function showModal(t, b, btns) {
  if (!modalAbierto()) {
    focoAnterior = document.activeElement;
  }
  document.getElementById('mtitle').textContent = t;
  document.getElementById('mbody').innerHTML = b;
  const cont = document.getElementById('mbtns');
  cont.innerHTML = btns;
  if (!cont.querySelector('.btn-primary')) {
    const def = cont.querySelector('.mdefault:not(.noprimary)');
    if (def) {
      def.classList.add('btn-primary');
    }
  }
  document.getElementById('modal-overlay').classList.add('show');
  const foco = cont.querySelector('.mdefault') || cont.querySelector('button:not([disabled])');
  if (foco) {
    foco.focus();
  }
}

// Cierra con Escape las ventanas que tienen Cerrar o Cancelar
function cerrarConEscape() {
  const cerrar = document.querySelector('#mbtns button[onclick="closeModal()"]');
  if (cerrar) {
    cerrar.click();
  }
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('show');
  document.getElementById('mbtns').innerHTML = '';
  if (focoAnterior && document.contains(focoAnterior) && !modalAbierto()) {
    focoAnterior.focus();
  }
  focoAnterior = null;
}

function modalAbierto() {
  return document.getElementById('modal-overlay').classList.contains('show');
}

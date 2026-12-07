// Animación de las fichas; las pruebas la desactivan
let ANIMACION = true;

// Acercamiento de la cámara
const ZOOM = 2;

// Duraciones en milisegundos
const MS_DADOS = 500;
const MS_CAMARA = 350;
const MS_BRINCO = 200;
const MS_SALTO_LARGO = 600;
const MS_PAUSA = 600;

// Última casilla dibujada de cada jugador
let posDibujada = [];

function animacionActiva() {
  return ANIMACION;
}

// Animación en curso, aunque la partida se reinicie
let animActual = null;

// Reinicia el registro al empezar una partida
function reiniciarAnimacion() {
  cortar(animActual);
  animActual = null;
  posDibujada = [];
  camara(null, 0);
  document.querySelectorAll('.ficha-viva').forEach(el => el.remove());
}

// Estado nuevo de una animación
function nuevaAnimacion(datos) {
  animActual = { ...datos, saltar: false, pendientes: [] };
  G.animando = animActual;
  return animActual;
}

// Espera que se puede cortar al saltar la animación
function esperar(anim, ms) {
  return new Promise(resolver => {
    const id = setTimeout(resolver, ms);
    anim.pendientes.push(() => {
      clearTimeout(id);
      resolver();
    });
  });
}

// Corta una animación
function cortar(anim) {
  if (!anim || anim.saltar) {
    return;
  }
  anim.saltar = true;
  document.querySelectorAll('.ficha-viva, .ficha-viva *').forEach(el => {
    el.getAnimations().forEach(a => a.cancel());
  });
  anim.pendientes.forEach(fin => fin());
  anim.pendientes = [];
}

// Termina la animación en curso
function saltarAnimacion() {
  cortar(G.animando);
}

// Mueve la cámara a una casilla, o la regresa con null
function camara(i, ms) {
  const board = document.getElementById('board');
  board.style.transition = ms ? `transform ${ms}ms ease-out` : 'none';
  if (i === null) {
    board.style.transform = '';
    return;
  }
  const c = document.getElementById(`cell-${i}`);
  const lado = board.clientWidth;
  const minimo = lado - ZOOM * lado;
  const tx = Math.min(0, Math.max(minimo, lado / 2 - ZOOM * (c.offsetLeft + c.offsetWidth / 2)));
  const ty = Math.min(0, Math.max(minimo, lado / 2 - ZOOM * (c.offsetTop + c.offsetHeight / 2)));
  board.style.transform = `translate(${tx}px, ${ty}px) scale(${ZOOM})`;
}

// Punto donde se para la ficha dentro de una casilla
function puntoDe(i, ficha) {
  const c = document.getElementById(`cell-${i}`);
  return {
    x: c.offsetLeft + c.offsetWidth / 2 - ficha.offsetWidth / 2,
    y: c.offsetTop + c.offsetHeight * 0.62 - ficha.offsetHeight / 2,
    alto: c.offsetHeight
  };
}

// Ficha que vuela sobre el tablero durante la animación
function crearFichaViva(p) {
  const capa = document.createElement('div');
  capa.className = 'ficha-viva';
  capa.innerHTML = `<span class="sombra"></span><span class="piece activa" style="--pc:${p.color}">${p.ficha}</span>`;
  document.getElementById('board').appendChild(capa);
  return capa;
}

// Coloca la ficha viva en una casilla
function colocarFicha(capa, i) {
  const ficha = capa.querySelector('.piece');
  const sombra = capa.querySelector('.sombra');
  const punto = puntoDe(i, ficha);
  ficha.style.transform = `translate(${punto.x}px, ${punto.y}px)`;
  sombra.style.transform = `translate(${punto.x}px, ${punto.y + ficha.offsetHeight * 0.8}px)`;
}

// Brinco en arco de una casilla a otra
function brincar(capa, desde, hasta, ms, altura) {
  const ficha = capa.querySelector('.piece');
  const sombra = capa.querySelector('.sombra');
  const a = puntoDe(desde, ficha);
  const b = puntoDe(hasta, ficha);
  const cima = Math.min(a.y, b.y) - a.alto * altura;
  const piso = ficha.offsetHeight * 0.8;
  const opciones = { duration: ms, easing: 'ease-in-out', fill: 'forwards' };
  ficha.animate(
    [
      { transform: `translate(${a.x}px, ${a.y}px) scale(1)` },
      { transform: `translate(${(a.x + b.x) / 2}px, ${cima}px) scale(1)`, offset: 0.5 },
      { transform: `translate(${b.x}px, ${b.y}px) scale(1.12, 0.85)`, offset: 0.85 },
      { transform: `translate(${b.x}px, ${b.y}px) scale(1)` }
    ],
    opciones
  );
  sombra.animate(
    [
      { transform: `translate(${a.x}px, ${a.y + piso}px) scale(1)` },
      { transform: `translate(${(a.x + b.x) / 2}px, ${(a.y + b.y) / 2 + piso}px) scale(0.6)` },
      { transform: `translate(${b.x}px, ${b.y + piso}px) scale(1)` }
    ],
    opciones
  );
}

// Quita la ficha viva y regresa la vista completa
function terminarAnimacion(anim, capa, p) {
  if (capa) {
    capa.remove();
  }
  if (G.animando !== anim) {
    return false;
  }
  if (anim.saltar) {
    camara(null, 0);
  }
  posDibujada[p.id] = p.pos;
  G.animando = null;
  animActual = null;
  refreshAll();
  return true;
}

// Dados que ruedan antes de mostrar el resultado
async function animarDados() {
  const anim = nuevaAnimacion({ tipo: 'dados' });
  refreshAll();
  const caras = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  const pantalla = document.getElementById('dice-display');
  const fin = Date.now() + MS_DADOS;
  while (Date.now() < fin && !anim.saltar) {
    const una = caras[Math.floor(Math.random() * 6)];
    const otra = caras[Math.floor(Math.random() * 6)];
    pantalla.textContent = una + ' ' + otra;
    await esperar(anim, 70);
  }
  if (G.animando !== anim) {
    return false;
  }
  G.animando = null;
  animActual = null;
  return true;
}

// Avanza la ficha casilla por casilla
async function animarRecorrido(p, desde, pasos, alPasarSalida) {
  const anim = nuevaAnimacion({ pid: p.id, pos: desde, vuela: true });
  refreshAll();
  const capa = crearFichaViva(p);
  colocarFicha(capa, desde);
  camara(desde, MS_CAMARA);
  await esperar(anim, MS_CAMARA);
  let cobrado = false;
  for (let k = 1; k <= pasos && !anim.saltar; k++) {
    const anterior = (desde + k - 1) % 40;
    const siguiente = (desde + k) % 40;
    brincar(capa, anterior, siguiente, MS_BRINCO, 0.5);
    camara(siguiente, MS_BRINCO);
    await esperar(anim, MS_BRINCO);
    anim.pos = siguiente;
    marcarCasillas();
    if (siguiente === 0 && !cobrado) {
      cobrado = true;
      alPasarSalida();
    }
  }
  if (!cobrado && G.animando === anim && (desde + pasos) % 40 < desde) {
    alPasarSalida();
  }
  if (!anim.saltar) {
    destellar((desde + pasos) % 40);
    await esperar(anim, MS_PAUSA);
  }
  if (!anim.saltar) {
    camara(null, MS_CAMARA);
    await esperar(anim, MS_CAMARA);
  }
  return terminarAnimacion(anim, capa, p);
}

// Salto largo por cartas, Detenido o Islas Marías
async function animarSaltoLargo(p, desde, hasta) {
  const anim = nuevaAnimacion({ pid: p.id, pos: desde, vuela: true });
  await esperar(anim, 0);
  if (anim.saltar) {
    return terminarAnimacion(anim, null, p);
  }
  updateButtons();
  refreshBoard();
  const capa = crearFichaViva(p);
  colocarFicha(capa, desde);
  camara(desde, MS_CAMARA);
  await esperar(anim, MS_CAMARA);
  if (!anim.saltar) {
    brincar(capa, desde, hasta, MS_SALTO_LARGO, 2);
    camara(hasta, MS_SALTO_LARGO);
    await esperar(anim, MS_SALTO_LARGO);
  }
  anim.pos = hasta;
  if (!anim.saltar) {
    marcarCasillas();
    destellar(hasta);
    await esperar(anim, MS_PAUSA);
  }
  if (!anim.saltar) {
    camara(null, MS_CAMARA);
    await esperar(anim, MS_CAMARA);
  }
  return terminarAnimacion(anim, capa, p);
}

// Busca fichas que cambiaron de casilla sin tirar los dados
function detectarSaltos() {
  if (!G.players) {
    return;
  }
  for (const p of G.players) {
    const antes = posDibujada[p.id];
    const cambio = antes !== undefined && antes !== p.pos;
    if (cambio && !p.bankrupt && animacionActiva() && !G.animando && !G.over) {
      animarSaltoLargo(p, antes, p.pos);
      continue;
    }
    if (!G.animando || G.animando.pid !== p.id) {
      posDibujada[p.id] = p.pos;
    }
  }
}

// Enciende o apaga la animación y lo recuerda
function toggleAnimacion(encender) {
  ANIMACION = typeof encender === 'boolean' ? encender : !ANIMACION;
  try {
    localStorage.setItem('turista-animacion', ANIMACION ? 'si' : 'no');
  } catch (e) {}
  const b = document.getElementById('btn-animacion');
  b.setAttribute('aria-pressed', String(ANIMACION));
  b.querySelector('use').setAttribute('href', ANIMACION ? '#i-animacion' : '#i-animacion-off');
  b.dataset.tip = (ANIMACION ? 'Animación encendida' : 'Animación apagada') + ' (A)';
  b.setAttribute('aria-label', ANIMACION ? 'Apagar animación' : 'Encender animación');
}

// Preferencia guardada o, si no hay, la del sistema
function cargarAnimacion() {
  let guardada = null;
  try {
    guardada = localStorage.getItem('turista-animacion');
  } catch (e) {}
  const reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  toggleAnimacion(guardada === null ? !reducir : guardada === 'si');
}

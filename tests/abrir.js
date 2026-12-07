// Abre el juego en Chromium para las pruebas
const path = require('path');

function cargarPlaywright() {
  try {
    return require('playwright');
  } catch (e) {
    // Usa la instalación global si no está en el proyecto
    const global = require('child_process').execSync('npm root -g').toString().trim();
    return require(path.join(global, 'playwright'));
  }
}

const URL_JUEGO = 'file://' + path.resolve(__dirname, '..', 'index.html');

async function abrirJuego(viewport = { width: 1400, height: 850 }) {
  const { chromium } = cargarPlaywright();
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport });
  const errores = [];
  pagina.on('pageerror', e => errores.push(e.message));
  pagina.on('dialog', d => d.dismiss());
  await pagina.goto(URL_JUEGO);
  return { navegador, pagina, errores };
}

module.exports = { abrirJuego, URL_JUEGO };

# Turista Mexicano

Juego de mesa para el navegador inspirado en el clásico Turista: de 2 a 8 jugadores recorren los estados de México, compran propiedades, construyen casas y hoteles y cobran alquiler hasta que sólo queda uno o se acaba el tiempo.

Todo corre en el navegador de un solo equipo: los jugadores se turnan frente a la misma pantalla.

## Cómo jugar

- **En línea:** abre la página publicada en GitHub Pages (ver [Publicar](#publicar-en-github-pages)).
- **En tu equipo:** descarga el proyecto y abre `index.html` con doble clic. No necesita servidor ni instalación.

Las reglas completas están en [docs/reglas.md](docs/reglas.md).

### Atajos de teclado

| Tecla | Acción |
| --- | --- |
| D | Lanzar dados |
| C | Comprar |
| S | Subasta |
| B | Construir casa u hotel |
| H | Hipotecar o liberar |
| V | Vender propiedad |
| T | Terminar turno |
| P | Contraer o expandir el panel |
| A | Encender o apagar la animación |
| Espacio | Saltar la animación en curso |
| Esc | Cerrar la ventana |

## Descargar

El proyecto completo, listo para subir a un repositorio nuevo, está en [dist/turista-mexicano.zip](dist/turista-mexicano.zip).

Para regenerarlo con el estado actual de la rama:

```
npm run zip
```

El ZIP se arma con `git archive` a partir del último commit. Deja fuera `.claude/` y la propia carpeta `dist/`, según `.gitattributes`.

## Tecnologías

- HTML, CSS y JavaScript sin frameworks ni paso de compilación.
- Fuentes Nunito (títulos) e Inter (texto) desde Google Fonts. Sin conexión se usa la fuente del sistema.
- [Playwright](https://playwright.dev) para las pruebas automatizadas.
- [Prettier](https://prettier.io) para el formato del código.

## Estructura

```
index.html              Página del juego
src/
  datos/                Tablero, propiedades, cartas y constantes del reglamento
  features/             Reglas del juego, una por archivo
    partida.js          Estado, turnos y fin del juego
    movimiento.js       Dados, avance y casillas
    economia.js         Pagos, alquiler y quiebra
    compra.js           Compra, subasta y expropiación
    carcel.js           Detenido e Islas Marías
    cartas.js           Cartas y llamadas
    construccion.js     Casas y hoteles
    hipoteca.js         Hipotecas
    venta.js            Venta entre jugadores
  ui/                   Tablero, paneles, controles, ventanas, menús y animación
  styles/               Tokens de diseño y estilos por sección
  main.js               Arranque y atajos de teclado
assets/img/             Logo CH
tests/                  Pruebas de reglas y simulación de partidas
docs/                   Documentación por fase
dist/                   ZIP del proyecto listo para subir
```

Los scripts se cargan en orden desde `index.html`: primero los datos, después las reglas y al final la interfaz. No se usan módulos, para que el juego funcione abriendo el archivo directamente.

## Desarrollo por fases

| Fase | Documento |
| --- | --- |
| Requerimientos | [docs/01-requerimientos.md](docs/01-requerimientos.md) |
| Diseño | [docs/02-diseno.md](docs/02-diseno.md) |
| Codificación | [docs/03-desarrollo.md](docs/03-desarrollo.md) |
| Pruebas | [docs/04-pruebas.md](docs/04-pruebas.md) |
| Mantenimiento | [docs/05-mantenimiento.md](docs/05-mantenimiento.md) |

## Pruebas

Requiere Node.js 18 o más reciente.

```
npm install
npx playwright install chromium
npm test
```

- `npm run test:reglas` revisa cada regla del reglamento.
- `npm run test:sim` juega partidas completas con los botones y revisa que el estado siempre sea coherente.
- `npm run format` da formato al código con Prettier.

## Publicar en GitHub Pages

No se usa GitHub Actions: Pages sirve los archivos directamente desde la rama.

1. Crea un repositorio público y sube el contenido del proyecto a la rama `main`.
2. En el repositorio entra a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. En uno o dos minutos el juego queda en `https://<usuario>.github.io/<repositorio>/`.

El archivo `.nojekyll` evita que Pages procese el sitio con Jekyll.

## Estado de tareas

Hecho:

- [x] Reglas del reglamento, incluidas subasta, expropiación, quiebra e hipotecas.
- [x] Modo juego largo y modo con límite de tiempo.
- [x] Cámara que sigue a la ficha, avance a brinquitos, dados animados y cifras de dinero flotantes.
- [x] Casilla en turno resaltada y panel lateral desplegable.
- [x] Auditoría de diseño y accesibilidad (ver [docs/02-diseno.md](docs/02-diseno.md)).
- [x] Pruebas automatizadas de reglas y simulación.

Pendiente:

- [ ] Recorrer las casillas del tablero con el teclado.
- [ ] Marcar al dueño de una casilla con algo más que su color.
- [ ] Guardar la partida para continuarla después.
- [ ] Alojar las fuentes en el proyecto para no depender de Google Fonts.

## Licencia

Código bajo licencia [MIT](LICENSE). El logo de `assets/img/` pertenece a su autor y no se incluye en la licencia.

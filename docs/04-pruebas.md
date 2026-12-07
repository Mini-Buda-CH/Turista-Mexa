# 4. Pruebas

Las pruebas abren `index.html` en Chromium con Playwright y juegan sobre la página real.

## Cómo correrlas

```
npm install
npx playwright install chromium
npm test
```

## Reglas

`tests/reglas.test.js` arma escenarios con dados controlados y revisa el resultado de cada regla:

- Dinero inicial y sueldo al pasar o caer en Salida.
- Dobles, turno extra y Detenido al tercer doble.
- Detenido: fianza, tres turnos y regreso a Salida sin sueldo.
- Islas Marías: multa, tres turnos y dueño que no cobra.
- Alquileres: base, bloque completo, casas, hotel, hipoteca, autobuses y secretarías.
- Construcción pareja, hoteles, existencias del Banco y venta de edificios.
- Hipoteca y liberación con 10%.
- Quiebra con un jugador y con el Banco, y fin de la partida.
- Compra, subasta, venta entre jugadores, cartas, llamadas y expropiación.
- Distrito Federal y modo con límite de tiempo.
- Interfaz: casilla en turno, resaltado desde las tarjetas y panel desplegable.
- Animación: bloqueo durante la tirada, cámara y ficha en vuelo, salto con clic, sueldo al pasar por Salida, salto largo a Detenido, cifras flotantes y botón para apagarla.

## Simulación

`tests/simulacion.test.js` juega partidas de 2 a 8 jugadores apretando los botones al azar. En cada paso revisa que:

- Nadie activo tenga dinero negativo.
- Cada propiedad tenga un solo dueño y coincida con su lista.
- Las casas, los hoteles y las cartas siempre cuadren.
- Haya un solo botón principal y el juego nunca se atore.

Uso: `node tests/simulacion.test.js [partidas] [lotes de 20 pasos]`.

# 3. Desarrollo

## Organización

El código se agrupa por característica:

- `src/datos/` guarda la información fija del juego: casillas, propiedades, cartas y montos del reglamento.
- `src/features/` guarda las reglas. Cada archivo cubre un tema del reglamento y no dibuja nada por su cuenta, salvo abrir ventanas de decisión.
- `src/ui/` dibuja la pantalla y responde a los botones.
- `src/styles/` tiene un archivo de tokens y uno por sección de la pantalla.

Los scripts comparten el ámbito global y se cargan en el orden de `index.html`. Una función puede usar otra de cualquier archivo, siempre que se llame después de que todo se cargó.

## Estado

Toda la partida vive en el objeto `G` de [src/features/partida.js](../src/features/partida.js). Después de cambiarlo se llama a `refreshAll()` para actualizar la pantalla.

## Convenciones

- Una sentencia, declaración o propiedad por línea.
- Llaves en todos los `if`, `for` y `while`.
- Comentarios cortos y directos, sólo donde ayudan: qué hace una función o qué agrupa una sección.
- Colores, radios, espacios y capas siempre desde los tokens.
- Antes de subir cambios: `npm run format` y `npm test`.

## Agregar una regla

1. Si necesita datos nuevos, agrégalos en `src/datos/`.
2. Escribe la lógica en el archivo de `src/features/` que corresponda, o crea uno nuevo y agrégalo a `index.html` antes de `src/ui/`.
3. Si la regla necesita un botón o menú, agrégalo en `src/ui/`.
4. Agrega una prueba en `tests/reglas.test.js`.

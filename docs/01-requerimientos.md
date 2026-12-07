# 1. Requerimientos

Qué debe hacer el juego. La fuente de verdad es [reglas.md](reglas.md); esta lista la traduce a comportamientos que se pueden probar.

## Partida

- De 2 a 8 jugadores, con nombre y ficha propios.
- Cada jugador empieza con $150,000 en la casilla de Salida.
- Quien saca el número más alto con un dado empieza; si hay empate, se vuelve a tirar.
- Dos modos:
  - Juego largo: gana el último que no quiebra.
  - Límite de tiempo: al acabarse el tiempo gana quien tenga más dinero y propiedades.

## Turno

- El jugador tira dos dados y avanza en sentido contrario a las manecillas del reloj.
- Con dobles tira otra vez. Con el tercer doble seguido va a Detenido.
- Al pasar o caer en Salida cobra $20,000, salvo que esté detenido o en las Islas Marías.

## Casillas

- **Propiedad sin dueño:** se compra al precio marcado. Si no se compra, el Banco la subasta.
- **Propiedad con dueño:** se paga alquiler, excepto si está hipotecada o si el dueño está en las Islas Marías.
- **Carta o llamada:** se toma una del mazo, se aplica y regresa al fondo, salvo las que se guardan.
- **Distrito Federal:** sólo se espera el siguiente turno.
- **Detenido:** se paga una fianza de $5,000 o se esperan 3 turnos. Después se regresa a Salida sin sueldo.
- **Islas Marías:** multa de $10,000 y 3 turnos sin jugar. En ese tiempo no se puede comprar, vender, hipotecar ni cobrar alquiler.

## Alquiler

- Base, o el doble si el dueño tiene el bloque completo sin edificios.
- Con casas u hotel, lo que marca el título.
- Autobuses: según cuántas líneas tenga el dueño.
- Secretarías: lo que salió en los dados por $500, o por $1,000 si el dueño tiene las dos.

## Propiedades

- Sólo se construye con el bloque completo, sin estados hipotecados y de forma pareja.
- Con 4 casas en cada estado del bloque se puede cambiar a hotel; las casas regresan al Banco.
- El Banco tiene un número limitado de casas y hoteles.
- Hipoteca: el Banco presta la mitad del valor. Para liberarla se paga la hipoteca más 10%.
- Venta entre jugadores al precio que acuerden; los edificios se venden antes al Banco.

## Quiebra

- Antes de quebrar, el jugador vende edificios e hipoteca lo necesario.
- Si le debe a un jugador, ese jugador recibe todos sus bienes y paga el 10% de las hipotecas que hereda.
- Si le debe al Banco, sus propiedades se subastan.

## Interfaz

- Funciona en escritorio y celular, con o sin conexión.
- Se juega con ratón, toque o teclado.
- La bitácora registra cada movimiento.

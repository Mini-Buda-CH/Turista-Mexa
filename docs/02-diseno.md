# 2. Diseño

## Sistema visual

El estilo convierte el juego en un mundo de juego nocturno: lienzo índigo cósmico, títulos pesados en mayúsculas y un solo color de acción.

- **Tokens:** todos los colores, radios, sombras, espacios y capas están en [src/styles/tokens.css](../src/styles/tokens.css). Ningún otro archivo usa colores escritos a mano.
- **Fondo:** índigo `#0e0f2d`. Inicio, ganador y el centro del tablero llevan un degradado suave hacia `#1b1d4f`.
- **Superficies:** `#23272a` para encabezado, panel y formularios; `#2c2f33` para casillas, ventanas y tarjetas.
- **Acento:** blurple `#5865f2` sólo en la acción principal. Los indicadores (jugador en turno, casilla en turno, ficha activa y foco) usan `#8891f2`, que contrasta mejor sobre las superficies.
- **Texto:** blanco en títulos y datos clave, fog `#babcd9` en el texto normal y greyple `#99aab5` en el texto secundario.
- **Tipografía:**
  - Nunito 800 en mayúsculas con tracking -0.01em para los títulos de inicio, ganador, ventanas y centro del tablero. Sustituye a ABC Ginto Nord, que es de pago.
  - Inter 400 y 500 para el resto. Las cifras usan números tabulares.
- **Radios:** 12px en botones y campos, 16px en tarjetas y tablero, 24px en ventanas y en la tarjeta de inicio, 104px en píldoras.
- **Elevación:** sin sombras de elevación. Las capas se distinguen por el color de la superficie y un borde fino.
- **Logo:** sólo el monograma CH claro.
- **Iconos:** SVG de línea de un solo color. Las fichas de los jugadores conservan sus emojis porque son piezas del juego.

## Decisiones

| Tema | Decisión |
| --- | --- |
| Botón principal | Sólo uno en blurple por vista: Comprar, Lanzar dados o Terminar turno, según el momento |
| Botones secundarios | Fantasma con borde gris que pasa a blanco al pasar el cursor |
| Tablero | Casillas `#2c2f33`; el color de bloque va en una barra y el del dueño en la esquina inferior derecha |
| Fichas | Círculo con el color del jugador; la del jugador en turno lleva un anillo `#8891f2` |
| Panel lateral | Se contrae a una columna de iconos para dar más espacio al tablero |
| Cámara | Al tirar se acerca 2x a la ficha, la sigue en cada brinco y se aleja tras una pausa de 0.6 s |
| Brinquitos | Arco de 200 ms por casilla con aterrizaje aplastado y sombra en el piso |
| Salto largo | Cartas, Detenido, Islas Marías y liberación llevan la ficha en un arco alto hasta el destino |
| Dados | Ruedan 0.5 s antes de mostrar el resultado |
| Efectos | Destello en la casilla de llegada y cifras de dinero que suben sobre la tarjeta del jugador |
| Control | Un clic en el tablero o Espacio salta la animación. El botón del panel o la tecla A la apagan; si el sistema pide reducir movimiento empieza apagada |
| Ilustraciones | El DESIGN propone personajes 3D; no se usan porque no hay recursos propios |

## Contraste

Medido con la fórmula de WCAG. Texto normal: mínimo 4.5:1. Indicadores y títulos grandes: mínimo 3:1.

| Par | Contraste | Uso |
| --- | --- | --- |
| Fog sobre fondo índigo | 10.03 | Texto normal |
| Fog sobre `#2c2f33` | 7.23 | Texto en casillas y ventanas |
| Greyple sobre `#23272a` | 6.29 | Texto secundario |
| Blanco sobre blurple | 4.61 | Botón principal |
| `#8891f2` sobre `#2c2f33` | 4.73 | Indicadores y foco |
| `#ff8f8f` sobre `#2c2f33` | 6.13 | Texto "Hipotecada" |

Dos colores del DESIGN no alcanzan el mínimo sobre las casillas y se cambiaron para ese uso:
- **Blurple como indicador (2.92):** se usa `#8891f2`.
- **Rojo `#de2761` como texto (2.93):** se usa `#ff8f8f`. El rojo del DESIGN se queda en la marca de la bitácora y en el borde del resumen de venta.

## Auditoría

Los títulos en mayúsculas contradicen la regla de hallmark de no usar etiquetas en mayúsculas, pero el DESIGN las pide de forma explícita y la guía de impeccable indica que el brief manda. Se aplican sólo a títulos, nunca a etiquetas ni botones.

Revisión hecha con las guías de las skills ui-ux-pro-max, impeccable, taste-skill y hallmark. Taste-skill y hallmark están pensadas para páginas de presentación, así que de ellas sólo se tomaron las reglas que aplican a una interfaz de juego.

### Puntuación

Escala de impeccable, de 0 a 4.

| Dimensión | Antes | Después | Nota |
| --- | --- | --- | --- |
| Accesibilidad | 2 | 3 | Falta recorrer el tablero con teclado |
| Rendimiento | 3 | 3 | Sin dependencias; las fuentes vienen de Google Fonts |
| Tokens y tema | 2 | 4 | Todos los colores pasan por tokens |
| Adaptable | 3 | 3 | En celular el texto del tablero queda pequeño |
| Integridad | 3 | 4 | Un solo estilo de botones, iconos y espacios |

### Corregido

| Hallazgo | Corrección |
| --- | --- |
| Emojis como iconos en los botones | Iconos SVG de línea |
| Sin foco visible al usar el teclado | Contorno de 2px con `:focus-visible` |
| La ventana no era un diálogo y su título saltaba de h1 a h3 | `role="dialog"`, título h2, foco al abrir y regreso del foco al cerrar |
| No había forma rápida de salir de una ventana | Escape cierra las ventanas con Cerrar o Cancelar |
| La bitácora no se anunciaba a lectores de pantalla | `role="log"` con `aria-live="polite"` |
| Etiquetas del formulario sin asociar | `for` en cada etiqueta y grupo para los nombres |
| Imágenes sin tamaño, con saltos al cargar | `width` y `height` en cada imagen |
| `overflow-x: hidden` y `100vh` en celular | `overflow-x: clip` y `100dvh` |
| El panel animaba su ancho | Se quitó la animación de ancho |
| Transiciones sin alternativa de movimiento reducido | Se desactivan con `prefers-reduced-motion` |
| Colores de jugadores, bloques y cartas escritos a mano | Tokens en `tokens.css` |
| Capas con z-index sueltos | Escala de capas en tokens |
| Etiqueta de bloque en mayúsculas con espaciado | Texto normal: "Azul claro" |
| Botones deshabilitados con opacidad 0.35 | Opacidad 0.4 |
| Emojis decorativos en "¡A jugar!" y "Nueva partida" | Sólo texto |

### Pendiente

| Hallazgo | Motivo |
| --- | --- |
| Las casillas del tablero no se recorren con el teclado | 40 paradas de tabulador estorban; requiere navegación con flechas |
| El dueño de una casilla se indica sólo con color | Se puede agregar la inicial del jugador en la esquina |
| Texto del tablero pequeño en celular | El tablero es cuadrado; se podría ampliar con zoom |
| Emojis en títulos de cartas y casillas | Son parte del contenido del juego |
| Punto de color junto al nombre del jugador | Identifica al jugador y siempre va con su nombre |

// Orden de los bloques en los menús
const BLOQUE_ORDER = [
  'naranja',
  'rosa',
  'morado',
  'azul-claro',
  'cafe',
  'amarillo',
  'verde-claro',
  'azul-oscuro',
  'verde-oscuro',
  'rojo'
];

// Casillas del tablero en orden de juego
const BOARD_TEMPLATE = [
  // Esquina inferior izquierda
  { n: '🏁 SALIDA 🏁', t: 'especial' },
  // Abajo hacia la derecha
  { n: 'Baja California', t: 'prop' },
  { n: 'Sonora', t: 'prop' },
  { n: 'Secretaria de Hacienda', t: 'prop' },
  { n: 'Sinaloa', t: 'prop' },
  { n: 'Autobuses del Norte', t: 'prop' },
  { n: 'Chihuahua / Coahuila', t: 'prop' },
  { n: 'Nuevo León', t: 'prop' },
  { n: '📞 Llamada 📞', t: 'llamada' },
  { n: 'Tamaulipas', t: 'prop' },
  // Esquina inferior derecha
  { n: '🚔 Detenido 🚔', t: 'detenido' },
  // Derecha subiendo
  { n: 'Veracruz', t: 'prop' },
  { n: 'Tabasco / Chiapas', t: 'prop' },
  { n: '✉️ Carta ✉️', t: 'carta' },
  { n: 'Oaxaca', t: 'prop' },
  { n: 'Autobuses del Sur', t: 'prop' },
  { n: 'Campeche', t: 'prop' },
  { n: 'Yucatán', t: 'prop' },
  { n: '📞 Llamada 📞', t: 'llamada' },
  { n: 'Quintana Roo', t: 'prop' },
  // Esquina superior derecha
  { n: '🏙️ Distrito Federal 🏙️', t: 'df' },
  // Superior a la izquierda
  { n: 'Guerrero', t: 'prop' },
  { n: 'Secretaria de Turismo', t: 'prop' },
  { n: 'Morelos', t: 'prop' },
  { n: 'Puebla / Tlaxcala', t: 'prop' },
  { n: 'Autobuses del Centro', t: 'prop' },
  { n: 'Estado de México', t: 'prop' },
  { n: '✉️ Carta ✉️', t: 'carta' },
  { n: 'Hidalgo / Querétaro', t: 'prop' },
  { n: 'Guanajuato', t: 'prop' },
  // Esquina superior izquierda
  { n: '🏝️ ¡Islas Marías! 🏝️', t: 'islas' },
  // Derecha hacia abajo
  { n: 'Michoacán', t: 'prop' },
  { n: '📞 Llamada 📞', t: 'llamada' },
  { n: 'Nayarit / Colima', t: 'prop' },
  { n: 'Jalisco', t: 'prop' },
  { n: 'Autobuses del Bajío', t: 'prop' },
  { n: 'San Luis Potosí', t: 'prop' },
  { n: '✉️ Carta ✉️', t: 'carta' },
  { n: 'Aguascalientes / Zacatecas', t: 'prop' },
  { n: 'Durango', t: 'prop' }
];

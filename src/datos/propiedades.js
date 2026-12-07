// Propiedades: precio, rentas, hipoteca y costos de construcción
const PROPS = {
  // Naranja
  'Baja California': {
    bloque: 'naranja',
    precio: 26000,
    rentas: [3000, 11000, 29000, 78000, 104000, 130000],
    hipoteca: 13000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_NAR'
  },
  Sonora: {
    bloque: 'naranja',
    precio: 23000,
    rentas: [2500, 9500, 25000, 69000, 92000, 115000],
    hipoteca: 11500,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_NAR'
  },
  Sinaloa: {
    bloque: 'naranja',
    precio: 20000,
    rentas: [2500, 8000, 22000, 60000, 80000, 100000],
    hipoteca: 10000,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_NAR'
  },
  // Rosa
  'Secretaria de Hacienda': {
    bloque: 'rosa',
    precio: 20000,
    rentas: [500, 1000],
    hipoteca: 10000,
    casa: 0,
    hotel: 0,
    grupo: 'G_SEC',
    esSecretaria: true
  },
  'Secretaria de Turismo': {
    bloque: 'rosa',
    precio: 20000,
    rentas: [500, 1000],
    hipoteca: 10000,
    casa: 0,
    hotel: 0,
    grupo: 'G_SEC',
    esSecretaria: true
  },
  // Morado
  'Chihuahua / Coahuila': {
    bloque: 'morado',
    precio: 24000,
    rentas: [3000, 9500, 26000, 72000, 96000, 120000],
    hipoteca: 12000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_MOR'
  },
  'Nuevo León': {
    bloque: 'morado',
    precio: 40000,
    rentas: [5000, 16000, 44000, 120000, 160000, 200000],
    hipoteca: 20000,
    casa: 20000,
    hotel: 20000,
    grupo: 'G_MOR'
  },
  Tamaulipas: {
    bloque: 'morado',
    precio: 37000,
    rentas: [4500, 15500, 40000, 111000, 148000, 185000],
    hipoteca: 18500,
    casa: 20000,
    hotel: 20000,
    grupo: 'G_MOR'
  },
  // Azul Claro
  Veracruz: {
    bloque: 'azul-claro',
    precio: 30000,
    rentas: [4000, 12000, 33000, 90000, 120000, 150000],
    hipoteca: 15000,
    casa: 20000,
    hotel: 20000,
    grupo: 'G_ACL'
  },
  'Tabasco / Chiapas': {
    bloque: 'azul-claro',
    precio: 24000,
    rentas: [3000, 9500, 26000, 72000, 96000, 120000],
    hipoteca: 12000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_ACL'
  },
  Oaxaca: {
    bloque: 'azul-claro',
    precio: 26000,
    rentas: [3000, 11000, 29000, 78000, 104000, 130000],
    hipoteca: 13000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_ACL'
  },
  // Amarillo
  Campeche: {
    bloque: 'amarillo',
    precio: 25000,
    rentas: [3000, 10000, 27500, 75000, 100000, 125000],
    hipoteca: 12500,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_AMA'
  },
  Yucatán: {
    bloque: 'amarillo',
    precio: 28000,
    rentas: [3500, 11500, 30500, 84000, 112000, 140000],
    hipoteca: 14000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_AMA'
  },
  'Quintana Roo': {
    bloque: 'amarillo',
    precio: 36000,
    rentas: [4500, 14500, 39500, 108000, 144000, 180000],
    hipoteca: 18000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_AMA'
  },
  // Verde Claro
  Guerrero: {
    bloque: 'verde-claro',
    precio: 15000,
    rentas: [2000, 6000, 17000, 45000, 60000, 75000],
    hipoteca: 7500,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_VCL'
  },
  Morelos: {
    bloque: 'verde-claro',
    precio: 12000,
    rentas: [1500, 5000, 13000, 36000, 48000, 60000],
    hipoteca: 6000,
    casa: 5000,
    hotel: 5000,
    grupo: 'G_VCL'
  },
  'Puebla / Tlaxcala': {
    bloque: 'verde-claro',
    precio: 10000,
    rentas: [1500, 4000, 11000, 30000, 40000, 50000],
    hipoteca: 5000,
    casa: 5000,
    hotel: 5000,
    grupo: 'G_VCL'
  },
  // Azul Oscuro
  'Estado de México': {
    bloque: 'azul-oscuro',
    precio: 36000,
    rentas: [4500, 14500, 39500, 108000, 144000, 180000],
    hipoteca: 18000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_AOS'
  },
  'Hidalgo / Querétaro': {
    bloque: 'azul-oscuro',
    precio: 20000,
    rentas: [2500, 8000, 22000, 60000, 80000, 100000],
    hipoteca: 10000,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_AOS'
  },
  Guanajuato: {
    bloque: 'azul-oscuro',
    precio: 28000,
    rentas: [3500, 11500, 30500, 84000, 112000, 140000],
    hipoteca: 14000,
    casa: 15000,
    hotel: 15000,
    grupo: 'G_AOS'
  },
  // Verde Oscuro
  Michoacán: {
    bloque: 'verde-oscuro',
    precio: 23000,
    rentas: [2500, 9500, 25000, 69000, 92000, 115000],
    hipoteca: 11500,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_VOS'
  },
  'Nayarit / Colima': {
    bloque: 'verde-oscuro',
    precio: 20000,
    rentas: [2500, 8000, 22000, 60000, 80000, 100000],
    hipoteca: 10000,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_VOS'
  },
  Jalisco: {
    bloque: 'verde-oscuro',
    precio: 35000,
    rentas: [4000, 14000, 39000, 105000, 140000, 175000],
    hipoteca: 17500,
    casa: 20000,
    hotel: 20000,
    grupo: 'G_VOS'
  },
  // Rojo
  'San Luis Potosí': {
    bloque: 'rojo',
    precio: 15000,
    rentas: [2000, 6000, 17000, 45000, 60000, 75000],
    hipoteca: 7500,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_ROJ'
  },
  'Aguascalientes / Zacatecas': {
    bloque: 'rojo',
    precio: 18000,
    rentas: [2000, 7500, 19500, 54000, 72000, 90000],
    hipoteca: 9000,
    casa: 10000,
    hotel: 10000,
    grupo: 'G_ROJ'
  },
  Durango: {
    bloque: 'rojo',
    precio: 12000,
    rentas: [1500, 5000, 13000, 36000, 48000, 60000],
    hipoteca: 6000,
    casa: 5000,
    hotel: 5000,
    grupo: 'G_ROJ'
  },
  // Café
  'Autobuses del Norte': {
    bloque: 'cafe',
    precio: 20000,
    rentas: [2500, 5000, 10000, 20000],
    hipoteca: 10000,
    casa: 0,
    hotel: 0,
    grupo: 'G_BUS',
    esAutobus: true
  },
  'Autobuses del Sur': {
    bloque: 'cafe',
    precio: 20000,
    rentas: [2500, 5000, 10000, 20000],
    hipoteca: 10000,
    casa: 0,
    hotel: 0,
    grupo: 'G_BUS',
    esAutobus: true
  },
  'Autobuses del Centro': {
    bloque: 'cafe',
    precio: 20000,
    rentas: [2500, 5000, 10000, 20000],
    hipoteca: 10000,
    casa: 0,
    hotel: 0,
    grupo: 'G_BUS',
    esAutobus: true
  },
  'Autobuses del Bajío': {
    bloque: 'cafe',
    precio: 20000,
    rentas: [2500, 5000, 10000, 20000],
    hipoteca: 10000,
    casa: 0,
    hotel: 0,
    grupo: 'G_BUS',
    esAutobus: true
  }
};

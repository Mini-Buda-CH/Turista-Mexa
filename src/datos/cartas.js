// Cartas
const CARTAS = [
  {
    txt: 'CARTA DE EXPROPIACIÓN: Con esta carta puedes comprar cualquier propiedad, aunque tenga dueño. SÓLO SI te ayuda a completar un bloque. Paga el costo del alquiler. Si no tiene dueño, paga $1,000 dolaramas menos de su valor.',
    acc: 'guardar_exprop'
  },
  {
    txt: 'En Tijuana ofrecen una recompensa a quien devuelva un burro-cebra perdido, te crees muy chistoso y te entregas vestido con tu pijama de rayas. Dirígete a Baja California y recibe $2,500 dolaramas de parte del dueño de esta propie-dad o del Banco.',
    acc: 'cobrar_mover',
    dest: 'Baja California',
    val: 2500
  },
  {
    txt: 'Conserva esta carta. Si por alguna razón caes en la casilla de cárcel utilízala para poder salir sin pagar fianzas. Sólo es válida una vez.',
    acc: 'guardar_libre'
  },
  {
    txt: 'Por ir jugando cuando paseabas por el cañón del Sumidero en lancha, tu cámara se cayó y los cocodrilos la devoraron. Paga $2,000 dolaramas, recuerda que está prohibido alimentar a los animales y más con comida chatarra.',
    acc: 'pagar',
    val: 2000
  },
  {
    txt: 'Por decir que eres el presidente legítimo del país, el gobierno te quita $1,000 dolaramas y te manda nadando a la casilla de la Cárcel un turno. Ten cuidado con los lagartos que rodean las Islas Marías.',
    acc: 'pagar_islas',
    val: 1000
  },
  {
    txt: 'El gobierno de Guanajuato te paga $5,000 dolaramas por la momia que acabas de donar al museo. Tómalos y desaparece, pues si descubren que es tu suegra envuelta en vendas habrá graves consecuencias.',
    acc: 'cobrar',
    val: 5000
  },
  {
    txt: 'Vas de visita de Papantla y te encuentras con que el volador estrella está lastimado, tú eres tan parecido a él que te atreves a suplirlo. Como recompensa recibe del banco $3,000 dolaramas y $1,000 más de propina por cada jugador.',
    acc: 'cobrar_todos',
    base: 3000,
    val: 1000
  },
  {
    txt: 'En un vagón del Metro, compraste unos discos que hacían falta en tu colección. Al salir, un operativo "antipiratería" te sorprende, multan con $1,500 dolaramas y decomisan la mercancía. "Tenemos un amigo pirata".',
    acc: 'pagar',
    val: 1500
  }
];

// Llamadas
const LLAMADAS = [
  {
    txt: 'Las marchas son el deporte favorito en la ciudad. Dirígete al DISTRITO FEDERAL Y manifiéstate por todo un turno en contra al alza en los precios de los refrescos y botanas.',
    acc: 'mover_df'
  },
  {
    txt: 'Quedaste en ruina después de gastar todo el dinero en limpias en Catemaco. Los demás jugadores se conmueven y deciden darte $1,000 dolaramas cada uno. Ahora corre por un "amarre" no vaya a ser que hasta el dinero huya de ti.',
    acc: 'cobrar_jugadores',
    val: 1000
  },
  {
    txt: 'Por presentar a tiempo tu declaración de impuestos, recibe el equivalente al alquiler de tu propiedad más cara de parte del dueño de la Secretaría de Hacienda. No importa si eres una persona "FÍSICA" O "INMORAL".',
    acc: 'cobrar_propiedad_cara'
  },
  {
    txt: 'No es posible que no conozcas Chichen Itzá, viaja directo sin escalas hasta Yucatán y paga al dueño de esta propiedad el doble del alquiler sin propiedades o al Banco. ¡No te quejes! Recuerda que es una de las nuevas 7 maravillas.',
    acc: 'pagar_mover',
    dest: 'Yucatán',
    val: 7000
  },
  {
    txt: 'Creíste que podrías superar los clavados en la Quebrada y lo único que lograste fue quedar embarrado en una roca, los gastos del hospital ascienden a $10,000 dolaramas, págalos para poder salir o pierde tres turnos en lo que te recuperas.',
    acc: 'pagar_o_turnos',
    val: 10000,
    turnos: 3
  },
  {
    txt: 'El camión en el que viajabas sufrió un desperfecto así que te trasladan a la casilla de SALIDA. Cobra el doble de tu sueldo como recompensa, pero pierde un turno en lo que reparan tu transporte y continúa tu viaje por el país.',
    acc: 'mover_salida_doblesueldo'
  },
  {
    txt: 'Mientras visitabas a tus parientes en el zoológico de Chapultepec decidiste tomarte una foto con tu primo el mandril que no estaba de buenas, así que se enojó y asustó a los turistas. Paga al banco $2,000 dolaramas como cuota de recuperación.',
    acc: 'pagar',
    val: 2000
  }
];

// Textos del juego. La historia: el Sistema aprende de cada guardia y no quiere quedarse solo.
export const CALLS = {
  1: [
    'Hola, soy Marga, de mantenimiento. Bienvenido a La Luna de Queso.',
    'Los muñecos se mueven de noche. Es normal. No dejes que entren en la oficina.',
    'Mira a los lados. Enciende la luz de cada pasillo antes de fiarte.',
    'Si ves a alguien, cierra esa puerta y espera a oír cómo se marcha. Luego ábrela, que gasta.',
    'Tima muerde los cables del trastero y te roba energía. Abre la cámara 4 y ponle el señuelo: va hacia la música. Suerte.',
  ],
  2: [
    'Soy Marga. Una noche entera, enhorabuena. El anterior no llegó.',
    'Hoy se despierta Tiko, en el Rincón Marino. Míralo de vez en cuando por la cámara 3.',
    'Si las cortinas están vacías, ya viene corriendo. Cierra la puerta izquierda.',
  ],
  3: [
    'Tercera noche. Bruno ya se atreve a salir.',
    'Se queda quieto mientras lo miras. En cuanto apartas la cámara, avanza.',
    'Y las cámaras se caen. Si una se queda en nieve, reiníciala y espera. A ciegas no vigilas a nadie.',
    'Una cosa más: algunos hacen como que se van y vuelven. Mira con la luz antes de abrir.',
  ],
  4: [
    'Marga otra vez. ¿Has mirado la fecha de mi contrato en el corcho?',
    'Qué tontería. Da igual. Hoy las puertas se calientan: si cierras mucho rato, se atascan abiertas.',
    'Otto odia la luz: si lo iluminas con la puerta cerrada, se va antes.',
  ],
  5: [
    'Última noche. Quería decirte la verdad.',
    'Marga dejó esta pizzería hace nueve años. Nadie arregla nada aquí.',
    'Llevo cinco noches usando su voz porque a ella sí la escuchabas.',
    'Hoy imitaré pasos y abriré tus puertas. Fíate solo de la luz. Aguanta hasta las 6 y hablamos.',
  ],
  6: ['Me apagaste. Pero alguien ha vuelto a dar la luz.', 'Esta vez no voy a fingir que soy Marga.'],
  '6b': ['Firmaste. Y aun así te sientas a vigilar, como si pudieras irte.', 'Esta vez no voy a fingir que soy Marga.'],
  7: ['Turno a medida. Tú lo has pedido.'],
  // segunda llamada, a las dos de la madrugada: aquí se cuenta quiénes son los muñecos
  '1m': ['Soy Marga. Se me olvidaba. Si oyes al guardia de antes, no le contestes.', 'Me dicen que nunca hubo un guardia de antes.'],
  '2m': ['Ha aparecido la linterna del otro guardia. Estaba dentro de Otto.', 'Seguía encendida.'],
  '3m': ['Los muñecos no andaban de noche. Empezaron cuando instalamos el Sistema.', 'Lo instalé yo. Creo que lo instalé yo.'],
  '4m': ['Dicen que me fui en marzo. No recuerdo haber salido.', 'Mira los brazos de tu silla. Esas marcas de uñas todavía no son tuyas.'],
  '5m': ['Cuatro guardias. Cuatro muñecos. Nunca preguntaste qué llevan dentro.', 'Hay un quinto traje en el taller. Es de tu talla.'],
  '6m': ['Tu traje ya está cosido. Solo falta rellenarlo.'],
};
// Llamadas de la noche a pie: mismas noches, otros consejos
export const CALLS_PIE = {
  t1: [
    'Hola, soy Marga, de mantenimiento. Esto es La Luna de Queso.',
    'Esta noche no te vas a quedar en la silla. Cada hora habrá algo que arreglar, y hay que ir andando.',
    'Los muñecos se mueven y te oyen, también si hablas. Si oyes pasos que no son tuyos, para, agáchate y apaga la linterna.',
    'Otto, el búho, es ciego. Te busca por el olfato y el oído. Si no te mueves, pasa de largo.',
    'Y si te ven, corre hasta perderlos y escóndete. No respires hasta que se vayan. Suerte.',
  ],
  t2: [
    'Soy Marga. Una noche entera, enhorabuena. El anterior no llegó.',
    'Hoy sale Tiko, del Rincón Marino. Es sordo, así que callarte no sirve: te sigue por el olor.',
    'Lávate en los baños y perderá tu rastro. O rompe una botella lejos: la salsa huele más que tú.',
  ],
  t3: [
    'Tercera noche. Bruno ya se atreve a bajar del escenario.',
    'Se queda quieto mientras lo miras. En cuanto te giras, avanza.',
    'Así que camina hacia atrás. Y procura que no haya nadie más detrás.',
  ],
  t4: [
    'Marga otra vez. ¿Has mirado la fecha de mi contrato en el corcho?',
    'Qué tontería. Da igual. Hoy hay dos encargos cada hora y ellos salen antes.',
    'Tima odia la luz. Apúntale a los ojos y se irá, pero solo un rato.',
  ],
  t5: [
    'Última noche. Quería decirte la verdad.',
    'Marga dejó esta pizzería hace nueve años. Nadie arregla nada aquí.',
    'Los encargos los inventaba yo, para que salieras de la oficina.',
    'Quería ver cómo andabas. El traje del taller ya tiene tus medidas. Aguanta hasta las seis y hablamos.',
  ],
};
// noche 4 a pie: algo te llama con la voz de Marga
export const FALSA = ['Ven. Estoy aquí. Ya se han ido.', '¿Me ayudas? No puedo salir.', 'Soy yo, Marga. No enciendas la luz.'];
export const PIE = {
  bruno: 'Quieto mientras lo miras. Avanza en cuanto te giras.',
  tima: 'Ve y oye bien, pero odia la luz: apúntale a los ojos con la linterna y huye un rato.',
  otto: 'Es ciego: ni te ve ni nota la linterna. Caza por el olor, el oído y un sonar. Si no te mueves, no te encuentra.',
  tiko: 'El tiburón es sordo: te sigue por el olor. Lávate en los baños o rompe una botella lejos.',
  quinto: 'El robot de Partes y Servicio, hecho de piezas. Anda las dos últimas noches. Oye y ve; arrastra una pierna.',
};
export const WHY_PIE = {
  bruno: 'Dejaste de mirar a Bruno.',
  tima: 'Tima te descubrió.',
  otto: 'Otto no te vio: te oyó, te olió o te cazó con el sonar.',
  tiko: 'Tiko siguió tu olor.',
  quinto: 'Remiendo se levantó a por ti.',
};
export const TIP_PIE = {
  bruno: 'Camina hacia atrás sin perderlo de vista y pon una esquina de por medio.',
  tima: 'Apúntale a los ojos con la linterna hasta que huya, o tira una botella lejos.',
  otto: 'Es ciego. Cuando oigas su chasquido, no te muevas. Una botella lejos también se lo lleva.',
  tiko: 'No oye nada, pero huele tu rastro. Lávate en los baños y se pierde.',
  quinto: 'Ve y oye bien, pero arrastra una pierna: escucha sus pasos, agáchate y apaga la linterna si pasa cerca.',
  esc: 'Cuando uno se pare ante tu escondite, mantén la respiración hasta que se vaya.',
};
export const BIO = {
  bruno: 'Hacía las pizzas delante de los niños y nunca aceptó un no. Es el jefe: avanza por la derecha, solo cuando no lo miras.',
  tima: 'Tocaba el timple en todos los cumpleaños. Llega por la izquierda, sin prisa y sin pausa. El señuelo la vuelve loca.',
  otto: 'Baterista. Lo oye todo. Viene por la derecha, a veces por la cocina. La luz en los ojos lo espanta.',
  tiko: 'Lo retiraron cuando perdió la funda del brazo. Se asoma en el Rincón Marino y, si nadie lo vigila, corre a la puerta izquierda.',
};
export const HOW = {
  bruno: 'Derecha. Quieto si lo miras por cámara.',
  tima: 'Izquierda. Muerde los cables del trastero: llévatela con el señuelo desde la cámara 4.',
  otto: 'Derecha. Iluminarlo con la puerta cerrada lo echa antes.',
  tiko: 'Izquierda. Corre si no vigilas la cámara 3.',
  quinto: 'Noches 5, 6 y personalizada. Dale cuerda a la cajita en la cámara 8: mientras suene, no se levanta. Si lo rechazas en la puerta, vuelve a su silla. Ya de pie va por cualquier lado, ignora el señuelo y golpea la puerta cerrada: te quita energía.',
};
export const WHY = {
  bruno: 'Berta ha llenado la entrada entera y te ha tragado la luz.',
  tima: 'Jacinta ha asomado el cuello por encima de la mesa.',
  otto: 'Vico ha salido del conducto.',
  tiko: 'Pingo se quedó sin cuerda y vino a que se la dieras.',
  viejo_bruno: 'Uno de Partes y Servicio seguía despierto.',
  viejo_tima: 'Uno de Partes y Servicio seguía despierto.',
  viejo_otto: 'Uno de Partes y Servicio seguía despierto.',
  viejo_tiko: 'El tiburón viejo llegó desde el fondo del pasillo.',
  quinto: 'Remiendo ha entrado por la puerta.',
  dark: 'Te quedaste a oscuras.',
};
export const TIP = {
  bruno: 'Si está en la entrada, ponte la máscara y aguanta hasta que se vaya.',
  tima: 'Ponte la máscara en cuanto la oigas. No la lleves siempre: se empaña.',
  otto: 'Alumbra los conductos. Si está dentro, máscara.',
  tiko: 'Dale cuerda en la cámara 3 antes de que se pare su música.',
  viejo_bruno: 'A los viejos también les engaña la máscara.',
  viejo_tima: 'A los viejos también les engaña la máscara.',
  viejo_otto: 'A los viejos también les engaña la máscara.',
  viejo_tiko: 'La máscara no le engaña: enfoca la entrada con la linterna hasta que se vaya.',
  quinto: 'No dejes que se pare la cajita.',
  dark: 'Las pilas no se recargan: alumbra poco.',
};
export const MEDALS = {
  primera: ['Primer turno', 'Supera la noche 1'],
  contrato: ['Contrato cumplido', 'Supera la noche 5'],
  pesadilla: ['Pesadilla', 'Supera la noche 6'],
  apagon: ['A oscuras', 'Llega a las 6 sin energía'],
  ahorro: ['Factura baja', 'Termina una noche con el 45 % o más'],
  ciego: ['De oído', 'Supera una noche sin abrir las cámaras'],
  manitas: ['Manitas', 'Termina una noche a pie con todos los encargos hechos'],
  sombra: ['Como una sombra', 'Supera una noche a pie sin que te vean'],
  timple: ['Flautista', 'Desvía a diez con el señuelo en una noche'],
  maximo: ['5 × 20', 'Supera la noche personalizada al máximo'],
  finales: ['Las dos salidas', 'Descubre los dos finales'],
  apie: ['Suelas gastadas', 'Supera las cinco noches en modo libre'],
  historia: ['Quién los hizo', 'Termina los cinco capítulos del modo historia'],
  recuerdos: ['Caja de zapatos', 'Lee los quince papeles del modo historia'],
  trajes: ['Cuatro trajes llenos', 'Juega las cuatro cintas de la recreativa. Se encienden cuando te cogen'],
  nervios: ['Nervios de acero', 'Mira los ocho sustos en Extras'],
};
export const END = {
  ask: [
    'Son las 6. Las persianas se levantan solas y entra luz de la calle.',
    'Los cuatro están en la puerta de la oficina. No se mueven. Miran la pantalla central, igual que tú.',
    '«Has aguantado cinco noches. Nadie lo había hecho. Tengo tu contrato listo. Es indefinido.»',
    'Debajo de la mesa está el interruptor general.',
  ],
  off: [
    'Bajas el interruptor. El ventilador se para. La pantalla tarda un segundo de más en apagarse.',
    '«Marga también lo hizo», dice el altavoz, cada vez más bajo.',
    'Sales a la calle. Huele a pan. Detrás de ti, muy flojo, suena un timple.',
  ],
  stay: [
    'Firmas. La silla está más cómoda que el primer día.',
    'El teléfono de la oficina marca solo. Contesta alguien joven, nervioso, en su primera noche.',
    '«Hola», dices, y te sale la voz de Marga. «Soy de mantenimiento. Bienvenido a La Luna de Queso.»',
  ],
  credits: [
    'Noche en el Sistema',
    'Una idea de Lestter Guillen.',
    'Personajes, salas, sonido y código originales. Hecho con Blender y Three.js.',
    'Se ha abierto la noche 6.',
  ],
};
// Papel del corcho: cambia cada noche. Se puede tocar para leerlo.
export const NOTES = {
  1: [
    ['TURNO DE NOCHE', 34],
    ['12 A 6', 60],
    ['', 10],
    ['PREGUNTA POR', 28],
    ['MARGA', 54],
  ],
  2: [
    ['SE BUSCA', 54, '#8f1d12'],
    ['GUARDIA', 44],
    ['', 10],
    ['EL ANTERIOR', 30],
    ['NO SALIÓ', 44],
  ],
  3: [
    ['NO LO', 56],
    ['DEJES DE', 50],
    ['MIRAR', 70, '#8f1d12'],
    ['', 10],
    ['BRUNO', 34],
  ],
  4: [
    ['CONTRATO', 48],
    ['MARGA R.', 38],
    ['12-3-2017', 50, '#8f1d12'],
    ['', 10],
    ['SIN BAJA', 40],
  ],
  5: [
    ['CONTRATO', 48],
    ['TU NOMBRE', 40, '#8f1d12'],
    ['', 10],
    ['DURACIÓN', 32],
    ['SIEMPRE', 58],
  ],
  6: [
    ['HAS VUELTO', 46, '#8f1d12'],
    ['', 10],
    ['HAS VUELTO', 46, '#8f1d12'],
    ['', 10],
    ['HAS VUELTO', 46, '#8f1d12'],
  ],
  '6b': [
    ['EMPLEADO', 46],
    ['DEL MES', 46],
    ['', 10],
    ['TÚ', 90, '#8f1d12'],
    ['', 10],
  ],
};

// Textos del juego. La historia: el Sistema aprende de cada guardia y no quiere quedarse solo.
export const CALLS = {
  pro: [
    'Una noche de agosto, Pizza Cometa cerró con los niños dentro del salón.',
    'Las luces se apagaron. A los animales nadie los apagó.',
    'Hoy vuelves a abrir tú. Solo hasta las seis.',
  ],
  1: [
    'Buenas noches. Soy Tomás. Yo hacía este turno antes que tú.',
    'Aquí no hay puertas. Cuando oigas pasos en la entrada o en un conducto, ponte la máscara y no te muevas.',
    'La máscara se empaña. Quítatela en cuanto se vayan.',
    'La linterna tiene las pilas contadas. No se recargan. Alumbra solo lo justo.',
    'Las salas están a oscuras. En las cámaras, enciéndela un momento y apaga. Suerte.',
  ],
  2: [
    'Tomás otra vez. Has visto a los nuevos. Ahora toca hablar de los que estaban antes.',
    'El tiburón viejo se asoma al pasillo de delante. La máscara no le engaña. Enfócale hasta que se vaya.',
    'Y Pingo tiene cuerda. Dale vueltas desde la cámara 3. Si se para su música, viene a buscarte.',
    'Si oyes arañazos en un conducto, es Trasto. Alúmbralo o te quedas sin pilas.',
  ],
  3: [
    'Tercera noche. Si huele a horno, Berta está en la cocina. Alúmbrala allí por la cámara, o vendrá con hambre.',
    'En Partes y Servicio se ha encendido algo. Yo mismo apagué a esos cuatro.',
    'Si llega uno de los viejos, máscara. Todavía creen que eres de los suyos.',
  ],
  4: [
    'Escucha. El día que cerramos había niños en el salón.',
    'Yo tenía que dar cuerda a Pingo a las nueve. Me entretuve.',
    'Y Risco se ha levantado. Si la ves arrastrarse por una cámara, alúmbrala y volverá a su cuarto.',
    'No dejes que Pingo se pare. Por favor.',
  ],
  5: [
    'Última noche. Te he mentido un poco.',
    'No me fui del turno. Sigo aquí, en la sala de atrás, con los que no funcionan.',
    'Aguanta hasta las seis. Después hablamos de quién se queda con la llave.',
  ],
  6: ['Has vuelto. Ellos se acuerdan de ti.', 'Esta noche no te voy a poder ayudar.'],
  '6b': ['Te quedaste con la llave. Gracias.', 'Ahora dar cuerda es cosa tuya.'],
  7: ['Turno a medida. Tú lo has pedido.'],
  // modo historia: la entrada de cada recuerdo
  r1: ['El día que abrimos. Yo tenía más pelo y menos miedo.', 'A Berta la pagué a plazos. La primera noche horneó cuarenta pizzas de mentira y los niños pidieron probarlas.', 'Jacinta contaba a los niños al entrar y al salir. Nunca se equivocaba. Para eso la hicimos.', 'Vico no veía bien, así que le enseñamos a escuchar. Oía caer una moneda desde la cocina.', 'Aquel año no cerramos ni un día.'],
  r2: ['Mira el rincón. Aquí dormía Pingo.', 'Pingo fue para mi hija Lucía. Ella eligió el color de la pajarita.', 'Cada noche, a las nueve, yo le daba cuerda. Si paraba la música, Lucía decía que Pingo se sentía solo.', 'Puse su rincón lejos del escenario. No le gustaba el ruido.', 'Lucía creció. Pingo siguió esperando las nueve.'],
  r3: ['Este cuarto no lo enseñaba. Entra despacio.', 'Risco hacía reír. Un cumpleaños, unos niños quisieron ver por dónde le salía la risa.', 'Después lo dibujaron así, a trozos. Nadie les riñó. Yo tampoco.', 'Quise arreglarlo y nunca tuve un sábado libre. Lo dejé en el cuarto, sin cortina, para acordarme.', 'Algunas noches se levanta solo. Anda despacio porque le faltan cosas.'],
  r4: ['Agosto. El salón. Mira bien lo que hice mal.', 'Quedaban niños en el salón. Era una fiesta que se alargó.', 'Las nueve y cuarto. Yo estaba al teléfono. No había dado cuerda a Pingo.', 'Saltaron los plomos. Los animales siguieron andando a oscuras, buscando a quién cuidar.', 'Los niños salieron. Los animales no han dejado de buscarlos.'],
  r5: ['La sala de atrás. Aquí sigo.', 'Antes de estos hubo otros cuatro. Los guardé aquí. No quise tirarlos.', 'Cuando cerramos, me quedé a vigilarlos. Dije que solo hasta las seis.', 'Quien se queda la llave, se queda el turno. Ahora la tienes tú.', 'Ahora ya lo sabes. Dale cuerda a Pingo.'],
  // el final jugado
  r6: ['Son las nueve. Los niños siguen escondidos en el recuerdo.', 'Dame la llave. O quédatela. Ya no sé qué es peor.', 'Mi hija ha venido a buscarme. Son las seis.', 'A las nueve, las luces encendidas. Como el primer día.', 'Uno. Dos. Tres. Falta uno.', 'Solo hasta las seis. Eso dije yo.'],
  // segunda llamada, a las dos de la madrugada
  '1m': ['Se me olvidaba. La hiena del cuarto de atrás no anda. Los niños la desmontaron.', 'No sé quién la vuelve a juntar cada noche.'],
  '2m': ['Jacinta asomaba el cuello para contar a los niños antes de cerrar.', 'Sigue contando. Siempre le falta uno.'],
  '3m': ['Vico no ve. Viene por los conductos, tocando las paredes.', 'Si te toca la máscara, cree que eres de los suyos.'],
  '4m': ['Pingo era el favorito de mi hija.', 'Por eso le daba cuerda yo.'],
  '5m': ['Hay cuatro muñecos viejos en Partes y Servicio.', 'Cuéntalos bien. Ahora hay cinco.'],
  '6m': ['Ya casi es de día. Nunca llego a verlo.'],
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
  bruno: 'Berta repartía tartas a los niños. Su boca llena la entrada entera. Con la luz encima no se mueve.',
  tima: 'Jacinta contaba a los niños asomando el cuello por encima de las paredes. Todavía cuenta.',
  otto: 'Vico volaba sobre el salón colgado de un cable. No ve: entra por los conductos, a tientas.',
  tiko: 'Pingo es de cuerda. Mientras suena su música, duerme.',
};
export const HOW = {
  bruno: 'Entra por delante: máscara. Desde la noche 3, si huele a horno, alúmbrala un segundo en la cámara 7 o llegará con hambre y tardará más en irse.',
  tima: 'Entra por delante. Máscara en cuanto la oigas.',
  otto: 'Entra por los conductos. Alumbra y, si está dentro, máscara.',
  tiko: 'Noches 2 en adelante. Dale cuerda en la cámara 3. Si llega a la entrada, deslúmbralo dos segundos.',
  quinto: 'No sale en esta pizzería.',
};
// los que no van en la personalizada uno a uno, también para «Cómo se juega»
export const HOW_OTROS = [
  ['Trasto', 'El mapache. Asoma por un conducto a robarte pilas. Da golpes en la mesa: tres a oscuras, uno si lo tienes alumbrado. Los demás también los oyen.'],
  ['Tiburón viejo', 'Noche 2 en adelante. Sale del fondo del pasillo. La máscara no le engaña: luz a la entrada.'],
  ['Risco', 'Noche 4 en adelante. Se arrastra por las salas. Enfócalo por la cámara un segundo largo y vuelve a su cuarto. Si llega, máscara: pierdes pocas pilas.'],
  ['Toro, cabra y búho viejos', 'Noche 3 en adelante. Entran por delante. Máscara enseguida.'],
  ['Chispazos', 'Noche 3 en adelante. Alumbra esa sala por la cámara: si no, te quedas sin tele, sin pilas y con visita.'],
  ['Risas', 'Noche 4 en adelante. Pon el señuelo en la sala donde suenan: si no, el que se ríe viene y no se cree la máscara.'],
];
export const WHY = {
  bruno: 'Berta ha llenado la entrada entera y te ha tragado la luz.',
  tima: 'Jacinta ha asomado el cuello por encima de la mesa.',
  otto: 'Vico ha salido del conducto.',
  tiko: 'Pingo se quedó sin cuerda y vino a que se la dieras.',
  viejo_bruno: 'Uno de Partes y Servicio seguía despierto.',
  viejo_tima: 'Uno de Partes y Servicio seguía despierto.',
  viejo_otto: 'Uno de Partes y Servicio seguía despierto.',
  viejo_tiko: 'El tiburón viejo llegó desde el fondo del pasillo.',
  risco: 'La hiena rota llegó arrastrándose desde su cuarto.',
  quinto: 'Remiendo ha entrado por la puerta.',
  dark: 'Te quedaste a oscuras.',
};
export const TIP = {
  bruno: 'Si está en la entrada, ponte la máscara y aguanta hasta que se vaya.',
  tima: 'Ponte la máscara en cuanto la oigas. No la lleves siempre: se empaña.',
  otto: 'Alumbra los conductos. Si está dentro, máscara.',
  tiko: 'Dale cuerda en la cámara 3. Si ya está en la entrada, alúmbralo sin parar: cuesta pilas, pero se vuelve a dormir.',
  viejo_bruno: 'A los viejos también les engaña la máscara.',
  viejo_tima: 'A los viejos también les engaña la máscara.',
  viejo_otto: 'A los viejos también les engaña la máscara.',
  risco: 'Es lenta: alúmbrala por la cámara y vuelve a su cuarto. En la entrada, máscara, aunque te morderá las pilas.',
  viejo_tiko: 'La máscara no le engaña: enfoca la entrada con la linterna hasta que se vaya.',
  quinto: 'No dejes que se pare la cajita.',
  dark: 'Las pilas no se recargan: alumbra poco.',
};
export const MEDALS = {
  primera: ['Primer turno', 'Supera la noche 1'],
  memoria: ['Las nueve en punto', 'Termina el modo historia'],
  cierres: ['Las cuatro llaves', 'Descubre los cuatro finales del modo historia'],
  contrato: ['Contrato cumplido', 'Supera la noche 5'],
  pesadilla: ['Pesadilla', 'Supera la noche 6'],
  ahorro: ['Factura baja', 'Termina una noche con el 45 % o más'],
  ciego: ['De oído', 'Supera una noche sin abrir las cámaras'],
  timple: ['Flautista', 'Desvía a diez con el señuelo en una noche'],
  maximo: ['5 × 20', 'Supera la noche personalizada al máximo'],
  finales: ['Las dos salidas', 'Descubre los dos finales'],
  nervios: ['Nervios de acero', 'Mira los dieciocho sustos en Extras'],
};
export const END = {
  ask: [
    'Son las 6. Pingo está sentado en medio de la entrada, parado.',
    'Suena el teléfono de la oficina. Detrás de Pingo, los demás esperan sin moverse.',
    '«Has llegado. Yo nunca llegué. Si sigues dando cuerda, ellos siguen dormidos.»',
    'Debajo de la mesa está el interruptor general.',
  ],
  off: [
    'Bajas el interruptor. Las bombillas de la entrada se apagan una a una.',
    '«Gracias», dice Tomás, muy bajo. «Ya puedo irme a casa.»',
    'Sales a la calle con la llave en la mano. A tu espalda, alguien le da cuerda a una caja de música.',
  ],
  stay: [
    'Coges la llave. Le das tres vueltas a Pingo y él cierra los ojos.',
    'El teléfono suena. Es alguien nuevo, en su primera noche.',
    '«Buenas noches», dices. «Yo hacía este turno antes que tú.»',
  ],
  credits: [
    '5 Noches en el Sistema 2',
    'Una idea de Lestter Guillen.',
    'Personajes, salas, sonido y código originales. Hecho con Blender y Three.js.',
    'Se ha abierto la noche 6.',
  ],
};
// Papel del corcho: cambia cada noche. Se puede tocar para leerlo.
export const NOTES = {
  1: [['TURNO DE NOCHE', 34], ['12 A 6', 60], ['', 10], ['PIZZA', 40], ['COMETA', 48]],
  2: [['DAR CUERDA', 40], ['A PINGO', 50, '#8f1d12'], ['', 10], ['A LAS 9', 40]],
  3: [['NO LO', 56], ['DEJES DE', 50], ['MIRAR', 70, '#8f1d12'], ['', 10], ['TOMÁS', 34]],
  4: [['FIESTA', 54], ['17 DE AGOSTO', 32, '#8f1d12'], ['', 10], ['SALÓN', 44]],
  5: [['LA LLAVE', 50], ['ES TUYA', 50, '#8f1d12'], ['', 10], ['HASTA', 32], ['LAS SEIS', 48]],
  6: [['HAS VUELTO', 46, '#8f1d12'], ['', 10], ['HAS VUELTO', 46, '#8f1d12']],
  '6b': [['LA SILLA', 46], ['ES TUYA', 46], ['', 10], ['TÚ', 90, '#8f1d12']],
};

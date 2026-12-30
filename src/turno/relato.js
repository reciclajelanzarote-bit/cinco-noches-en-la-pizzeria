// Modo historia: quién hizo a los muñecos, por qué y qué se rompió por el camino. Aquí solo texto y guion; historia.js lo juega.
// Un paso termina cuando se hacen todos sus encargos (o uno, si es «una»). Sin encargos, cuando acaba el diálogo.
// Encargo: como los de las noches, y además oculto (no sale en la lista cuánto falta), voz (suena desde su sitio), va (sigue a un muñeco),
// di (lo que se dice al hacerlo), pon y quita (objetos que aparecen o desaparecen).
export const QUIEN = {
  anselmo: 'Anselmo',
  nela: 'Nela',
  nelac: 'Voz de Nela, en la cinta',
  hosp: 'Hospital',
  bruno: 'Bruno',
  ramon: 'Ramón',
  ansc: 'Anselmo, en la cinta',
  marga: 'Marga',
  sis: 'El Sistema',
};
const E = (k, s, x, z, t, o = {}) => ({ k, s, x, z, t, ...o });
const COROS = { bruno: [-1, -13, 0], tima: [3, -13, 0], otto: [1, -14.4, 0], tiko: [-12.9, -4.6, 1.2] };
export const CAPITULOS = [
  {
    ano: '1987',
    t: 'La inauguración',
    eres: 'Eres Anselmo Quesada, titiritero.',
    intro: [
      'Has hecho muñecos toda la vida. Este sábado abres tu propia pizzería: La Luna de Queso.',
      'Tu hija Nela tiene ocho años y ha dibujado a los cuatro amigos que van a vivir en ella. Los ha repartido por el local para que los busques.',
    ],
    ini: { x: 1, z: -5.4, r: Math.PI },
    tono: {
      hemi: 1.15,
      cielo: '#ffd8a8',
      suelo: '#7a4a2c',
      lamp: 1.25,
      niebla: 0.012,
      fondo: '#1a0f0a',
      fijo: true,
      exp: 1.25,
      nuevo: 1,
      calor: 0.8,
    },
    decay: 0,
    luz: false,
    bi: COROS,
    pasos: [
      {
        t: 'Encuentra los cuatro dibujos de Nela',
        di: [
          ['nela', '¡Papá! He escondido a los cuatro. ¿A que no los encuentras?'],
          ['anselmo', 'A ver si me acuerdo de cómo se busca.'],
        ],
        ayuda: 'Fíjate en lo que cuenta Nela de cada uno: luego te hará falta.',
        enc: [
          E('d_bruno', 'cocina', 13.6, 7.6, 'El dibujo de Bruno', {
            dur: 0.8,
            quita: ['d_bruno'],
            di: [['nela', 'Ese es Bruno. Hace las pizzas y no se enfada nunca, nunca.']],
          }),
          E('d_tima', 'comedor', 3.4, -0.5, 'El dibujo de Tima', {
            dur: 0.8,
            quita: ['d_tima'],
            di: [['nela', 'Tima toca el timple. Le da miedo que la miren mucho, así que no la mires mucho.']],
          }),
          E('d_otto', 'pasI', -6.6, 10, 'El dibujo de Otto', {
            dur: 0.8,
            quita: ['d_otto'],
            di: [['nela', 'Otto no ve. Pero lo oye todo. Si le hablas bajito te contesta.']],
          }),
          E('d_tiko', 'rincon', -17.9, 0.2, 'El dibujo de Tiko', {
            dur: 0.8,
            quita: ['d_tiko'],
            di: [['nela', 'Tiko es un tiburón bueno. Huele la pizza desde el fondo del mar.']],
          }),
        ],
      },
      {
        t: 'Termina a los cuatro: lleva a cada muñeco su corazón. Están en el banco del taller',
        di: [
          ['anselmo', 'Hierro de un tiovivo, madera de mi teatro y la tela de los abrigos de tu madre. De eso están hechos.'],
          ['nela', 'Por eso huelen a mamá.'],
          ['anselmo', 'Solo les falta el corazón. Una cosa suya dentro de cada uno.'],
        ],
        enc: [
          E('h_cuchara', 'taller', 9, -11.6, 'La cuchara de madera', {
            dur: 0.6,
            quita: ['h_cuchara'],
            da: E('p_bruno', 'escenario', -1, -11.7, 'Dáselo a Bruno', {
              pon: ['p_bruno'],
              di: [['anselmo', 'La cuchara de tu madre. Con ella me enseñó a hacer la masa.']],
            }),
          }),
          E('h_cuerda', 'taller', 9.7, -11.6, 'La cuerda de timple', {
            dur: 0.6,
            quita: ['h_cuerda'],
            da: E('p_tima', 'escenario', 3, -11.7, 'Dáselo a Tima', {
              pon: ['p_tima'],
              di: [['anselmo', 'Tu madre tocaba en las verbenas. Esta cuerda todavía afina.']],
            }),
          }),
          E('h_cascabel', 'taller', 10.4, -11.6, 'El cascabel', {
            dur: 0.6,
            quita: ['h_cascabel'],
            da: E('p_otto', 'escenario', 1, -13, 'Dáselo a Otto', {
              pon: ['p_otto'],
              di: [['nela', 'Era el de mi cuna. Así Otto sabrá cuándo vengo.']],
            }),
          }),
          E('h_oregano', 'taller', 11.1, -11.6, 'El bote de orégano', {
            dur: 0.6,
            quita: ['h_oregano'],
            da: E('p_tiko', 'rincon', -11.6, -4.2, 'Dáselo a Tiko', {
              pon: ['p_tiko'],
              di: [['anselmo', 'Para que siempre sepa volver a casa por el olor.']],
            }),
          }),
        ],
      },
      {
        t: 'Ponte junto al telón y cuenta hasta diez. Escucha hacia dónde corre',
        di: [['nela', '¡Ahora me escondo yo! Cuenta hasta diez. ¡Sin mirar!']],
        enc: [
          E('cuenta', 'comedor', -3, -8.8, 'Tápate los ojos y cuenta', {
            dur: 6,
            di: [['anselmo', 'Nueve... y diez. Ya voy.']],
          }),
        ],
      },
      {
        t: 'Nela se ha escondido. Sigue su risa',
        enc: [
          E('e1', 'camerinos', -7, -14.4, 'Busca a Nela', {
            oculto: true,
            voz: 'risa_nina',
            dur: 0.6,
            sitios: [
              ['camerinos', -7, -14.4],
              ['rincon', -17.5, -1],
            ],
            di: [['nela', '¡Casi! Aquí estaba, pero ya no.']],
          }),
        ],
      },
      {
        t: 'Se ha vuelto a esconder. Escucha',
        enc: [
          E('e2', 'cocina', 9.6, 7.6, 'Busca a Nela', {
            oculto: true,
            voz: 'risa_nina',
            dur: 0.6,
            sitios: [
              ['cocina', 9.6, 7.6],
              ['almacen', 17.6, -12.2],
            ],
            di: [
              ['nela', '¡Siempre me encuentras!'],
              ['anselmo', 'Siempre.'],
              ['nela', '¿Y si un día no me encuentras?'],
              ['anselmo', 'Entonces no paro de buscar.'],
            ],
          }),
        ],
      },
      {
        t: 'Enciende el espectáculo en el escenario',
        enc: [E('show', 'escenario', 5.4, -14.2, 'Enciende el órgano', { dur: 2, fx: 'canta' })],
      },
      {
        t: 'La Luna de Queso abre sus puertas',
        di: [
          ['nela', 'Papá, ¿los amigos se van a casa por la noche?'],
          ['anselmo', 'No. Ellos se quedan siempre.'],
          ['nela', 'Qué suerte. Así nadie tiene que decir adiós.'],
        ],
      },
    ],
    notas: [
      [
        16.6,
        14,
        'Receta de la casa',
        'Masa, tomate, mucho queso y una pizca de orégano. Nela dice que la luna es de queso porque alguien se dejó una pizza ahí arriba.',
      ],
      [
        -1.6,
        14.2,
        'Licencia de apertura',
        '«La Luna de Queso. Titular: Anselmo Quesada, titiritero. Aforo: 90.» Al dorso, con lápiz rojo: «y Nela, que manda más».',
      ],
      [
        -15.2,
        -11.2,
        'Carta sin enviar',
        '«Desde que murió su madre no soporto las despedidas. Nela lo ha notado. Ahora, cuando se va al colegio, en vez de adiós me dice: hasta que me encuentres.»',
      ],
    ],
    fin: [
      'La inauguración fue un éxito. Los niños no querían irse a casa.',
      'En las fotos de aquel día Nela sale sentada. Estaba cansada, dijo. Llevaba cansada todo el mes.',
    ],
  },
  {
    ano: '1989',
    t: 'Los amigos de Nela',
    eres: 'Eres Anselmo. Llevas once noches sin dormir en casa.',
    intro: [
      'Nela está en el hospital. No puede venir a ver a sus amigos.',
      'Así que has decidido que sean ellos quienes hablen con ella. Has grabado su voz en cintas y esta noche se la vas a poner a Bruno.',
    ],
    ini: { x: 9.6, z: -12.4, r: Math.PI },
    tono: {
      hemi: 0.42,
      cielo: '#9aa4c0',
      suelo: '#3a2a20',
      lamp: 0.95,
      niebla: 0.034,
      fondo: '#040406',
      exp: 1.45,
      nuevo: 0.8,
      calor: 0.35,
    },
    decay: 0.01,
    bi: { tima: COROS.tima, otto: COROS.otto, tiko: COROS.tiko },
    pasos: [
      {
        t: 'Suena el teléfono de la oficina',
        di: [['anselmo', 'El teléfono. A estas horas solo puede ser el hospital.']],
        enc: [
          E('tel', 'oficina', 1, 14.2, 'Contesta al teléfono', {
            voz: 'ring',
            dur: 0.6,
            di: [
              ['hosp', 'Don Anselmo, le llamo de planta. Nela ha cenado un poco. Pregunta por sus amigos.'],
              ['anselmo', 'Dígale que Bruno ya casi habla. Que mañana se lo llevo.'],
              ['hosp', 'Venga usted también. Con usted le basta.'],
              ['anselmo', 'Mañana. Cuando esté terminado.'],
            ],
          }),
        ],
      },
      {
        t: 'Reúne las piezas de Bruno',
        enc: [
          E('cab', 'camerinos', -10.5, -11, 'La cabeza, en los camerinos', {
            dur: 1.5,
            quita: ['cabeza'],
            lleva: E('cab2', 'taller', 9, -11.6, 'Pon la cabeza en el banco del taller', { dur: 1.5, pon: ['cabeza2'] }),
          }),
          E('mot', 'maquinas', 0, 7.8, 'Prueba el pistón en la caldera', {
            juego: 'presion',
            lleva: E('mot2', 'taller', 11, -11.6, 'Deja el pistón en el banco del taller', { dur: 1.5, pon: ['piston'] }),
          }),
        ],
      },
      {
        t: 'Dale la voz de Nela',
        di: [
          ['nelac', 'Hola, soy Bruno. ¿Jugamos? ¿Lo he dicho bien, papá?'],
          ['anselmo', 'Perfecto. Lo has dicho perfecto.'],
        ],
        enc: [E('voz', 'taller', 10, -11.6, 'Ajusta la cinta en el banco', { juego: 'oido' })],
      },
      {
        t: 'Cose la funda de Bruno',
        enc: [
          E('cose', 'taller', 9.4, -13.6, 'Cierra las costuras', {
            punto: true,
            quita: ['cabeza2', 'piston'],
            fx: 'nace_bruno',
            di: [['anselmo', 'Ya está. Pesa más de lo que pensaba.']],
          }),
          E('tel3', 'oficina', 1, 14.2, 'Suena el teléfono. Puedes dejarlo sonar', {
            voz: 'ring',
            opc: true,
            plazo: 45,
            dur: 0.6,
            hito: 'contesto',
            di: [
              ['nela', '¿Papá? Me han dejado llamar. ¿Vienes esta noche?'],
              ['anselmo', 'En cuanto acabe a Bruno, hija.'],
              ['nela', 'Bruno ya está acabado. Lo acabé yo, en el dibujo.'],
              ['nela', 'Bueno. Hasta que me encuentres.'],
            ],
            tarde: [['anselmo', 'Ahora no. Me quedan cuatro puntadas.']],
          }),
        ],
      },
      {
        t: 'Pon en marcha a Bruno',
        enc: [
          E('marcha', 'taller', 9.7, -14.2, 'Enciende a Bruno', {
            dur: 2.5,
            fx: 'luz',
            di: [
              ['bruno', 'Hola, soy Bruno. ¿Jugamos?'],
              ['anselmo', 'Hola, Bruno.'],
              ['bruno', '¿Dónde está Nela?'],
              ['anselmo', 'Eso no lo grabé.'],
            ],
          }),
        ],
      },
      {
        t: 'El teléfono otra vez. Corre',
        acecha: ['bruno'],
        enc: [
          E('tel2', 'oficina', 1, 14.2, 'Contesta al teléfono', {
            voz: 'ring',
            dur: 0.6,
            plazo: 50,
            tarde: [
              ['anselmo', 'Han colgado.'],
              ['anselmo', 'Será mañana. Mañana voy.'],
            ],
            di: [
              ['hosp', 'Don Anselmo, tiene que venir. Ahora.'],
              ['anselmo', 'Es que Bruno ya habla. Póngamela, que lo oiga.'],
              ['hosp', 'Don Anselmo. Venga a despedirse.'],
              ['anselmo', 'No. Nosotros no decimos eso.'],
            ],
          }),
        ],
      },
      {
        t: 'Vuelve al taller. Bruno no está donde lo dejaste',
        acecha: ['bruno'],
        enc: [
          E('apaga', 'taller', 11, -11.6, 'Apaga la luz del taller', {
            dur: 2,
            fx: 'apagon',
            pone: { bruno: 'detras' },
          }),
        ],
      },
      {
        t: '',
        di: [
          ['bruno', '¿Nela ya no viene?'],
          ['anselmo', 'Nela está escondida. Hay que buscarla.'],
          ['bruno', 'Yo no me voy. Yo me quedo siempre.'],
        ],
      },
    ],
    notas: [
      [-10.6, 14.8, 'Factura', '«Cuarenta y ocho cintas de casete. Un magnetófono. Un micrófono pequeño, para solapa de niña.»'],
      [
        17.6,
        12,
        'Lista en la nevera',
        '«Lunes: visita. Martes: visita. Miércoles: terminar a Bruno. Jueves: terminar a Bruno. Viernes: terminar a Bruno.»',
      ],
      [
        -14,
        0.9,
        'Dibujo doblado',
        'Una cama y cuatro muñecos alrededor. Detrás de la puerta, muy pequeño, un señor con bata de taller. «Papá trabajando.»',
      ],
    ],
    sino: {
      contesto: [
        'La última vez que hablaron, ella le preguntó si iba esa noche. Él miró los hilos que quedaban por coser.',
        'Esa noche el teléfono sonó tres veces. La segunda era Nela. Él estaba cosiendo.',
      ],
    },
    fin: [
      'Anselmo no llegó a tiempo. En el hospital le dieron una bolsa con un pijama, dos lápices rojos y una cinta sin etiqueta.',
      'No fue al entierro. Dijo que no podía cerrar la pizzería, que Nela estaba escondida y que alguien tenía que buscarla.',
    ],
  },
  {
    ano: '1991',
    t: 'La silla vacía',
    eres: 'Eres Anselmo. Hace dos años que la pizzería no abre.',
    intro: [
      'Nadie te ha visto salir en meses. Oyes a Nela por las noches, en las paredes.',
      'Son las cintas. Tú mismo las escondiste para tener que buscarlas. Pero en todas, al final, dice una palabra que no quieres oír.',
    ],
    ini: { x: -15, z: -13.4, r: Math.PI / 2 },
    tono: { hemi: 0.25, cielo: '#8a9ac0', suelo: '#221a17', lamp: 0.85, niebla: 0.05, fondo: '#010102', exp: 1.6, nuevo: 0.12 },
    decay: 0.45,
    apagon: true,
    bi: COROS,
    pasos: [
      {
        t: 'Se ha ido la luz. Rearma el cuadro',
        di: [['anselmo', 'Ya voy, hija. Déjame dar la luz.']],
        acecha: ['bruno'],
        enc: [E('cuadro', 'maquinas', 0, 3.2, 'Rearma el cuadro de máquinas', { dur: 3, fx: 'rearma' })],
      },
      {
        t: 'Encuentra las cintas. Sigue su voz',
        acecha: ['bruno', 'tima'],
        enc: [
          E('c1', 'banos', -14.6, 3.2, 'Una cinta de Nela', {
            oculto: true,
            voz: 'nela0',
            dur: 1,
            quita: ['c1'],
            di: [
              ['nelac', 'Hoy he visto la luna desde la cama. Adiós, papá.'],
              ['anselmo', 'Eso último sobra.'],
            ],
          }),
          E('c2', 'almacen', 17.6, -12.2, 'Una cinta de Nela', {
            oculto: true,
            voz: 'nela1',
            dur: 1,
            quita: ['c2'],
            di: [['nelac', 'Dile a Otto que le he guardado un sitio. Adiós, papá.']],
          }),
          E('c3', 'cocina', 11, 5, 'Una cinta de Nela', {
            oculto: true,
            voz: 'nela2',
            dur: 1,
            quita: ['c3'],
            di: [
              ['nelac', 'No pasa nada si no vienes hoy. Adiós, papá.'],
              ['anselmo', 'No lo digas. No lo digas.'],
            ],
          }),
        ],
      },
      {
        t: 'Vuelve al taller y corta esa palabra',
        acecha: ['bruno', 'tima', 'otto'],
        enc: [
          E('corta', 'taller', 10, -11.6, 'Corta el adiós de las cintas', {
            punto: true,
            corte: true,
            pon: ['tiras'],
            di: [
              ['nelac', 'Hoy he visto la luna desde la cama. Papá. Papá. Papá.'],
              ['anselmo', 'Así. Así ya no se va nadie.'],
            ],
          }),
        ],
      },
      {
        t: 'Pon una cinta dentro de cada uno. Ya no están en su sitio',
        acecha: ['tima', 'otto', 'tiko'],
        enc: [
          E('m_tima', '', 0, 0, 'Mete la cinta en Tima', { va: 'tima', dur: 2, di: [['nelac', 'Papá. Papá.']] }),
          E('m_otto', '', 0, 0, 'Mete la cinta en Otto', { va: 'otto', dur: 2, di: [['nelac', 'He guardado un sitio.']] }),
          E('m_tiko', '', 0, 0, 'Mete la cinta en Tiko', { va: 'tiko', dur: 2, di: [['nelac', 'No pasa nada.']] }),
        ],
      },
      {
        t: 'Falta uno: el tuyo. Cose el quinto traje',
        di: [['anselmo', 'Cuatro amigos que no se van. Y yo soy el único que puede salir por esa puerta.']],
        enc: [
          E('quinto', 'taller', 10.6, -14, 'Cose el traje a tu medida', {
            punto: true,
            di: [['anselmo', 'Me queda bien. Como si siempre hubiera estado hecho.']],
          }),
        ],
      },
      {
        t: 'Póntelo',
        enc: [
          E('viste', 'taller', 10.6, -14, 'Ponte el traje', {
            dur: 3,
            fx: 'careta',
            pone: { bruno: 'corro', tima: 'corro', otto: 'corro', tiko: 'corro' },
          }),
        ],
      },
      {
        t: '',
        di: [
          ['nelac', '¿Jugamos, papá?'],
          ['anselmo', 'Sí. Ahora me toca esconderme a mí.'],
        ],
      },
    ],
    notas: [
      [
        6.2,
        9.4,
        'Carta del médico',
        '«Don Anselmo: lo que le pasa tiene nombre y tiene ayuda. Es un duelo que no ha podido empezar. No tiene que pasarlo solo. Llámeme, por favor.» No está abierta por él: el sobre sigue pegado.',
      ],
      [
        3.4,
        -0.4,
        'La silla de Nela',
        'Hay una mesa puesta para uno. La pizza lleva ahí mucho tiempo. En el plato, con lápiz rojo: «reservado».',
      ],
      [-9.4, -17.4, 'Pared del pasillo', 'Rayas de cinco en cinco, cientos de ellas. Encima: «Días sin que se vaya nadie».'],
    ],
    fin: [
      'El dolor no lo volvió malo. Lo dejó solo, y él cerró la puerta por dentro.',
      'Nadie volvió a ver a Anselmo Quesada. La policía encontró la pizzería limpia, cuatro muñecos en su sitio y un quinto traje, sentado en el taller.',
      'No lo movieron. Pesaba demasiado.',
    ],
  },
  {
    ano: '1993',
    t: 'El primer guardia',
    eres: 'Eres Ramón. Es tu primera noche y también la última.',
    intro: [
      'El banco se ha quedado con el local y te paga por dormir dentro. Cuatro muñecos y un traje viejo, te han dicho. Nada que robar.',
      'A las doce y cinco has oído a alguien contar hasta diez.',
    ],
    ini: { x: -1.4, z: 13, r: Math.PI / 2 },
    tono: { hemi: 0.14, cielo: '#7f8fb0', suelo: '#241a16', lamp: 0.9, niebla: 0.052, fondo: '#010102', exp: 1.6 },
    decay: 0.65,
    peligro: true,
    bi: COROS,
    pasos: [
      {
        t: 'Mira quién anda en el taller',
        di: [['ramon', '¿Hola? Soy el vigilante. Está cerrado.']],
        enc: [
          E('mira', 'taller', 10.4, -13.8, 'Mira el sitio del traje', {
            dur: 1,
            fx: 'suelta_quinto',
            di: [
              ['ramon', 'Aquí había un traje.'],
              ['ansc', 'Nueve. Y diez. Ya voy.'],
            ],
          }),
        ],
      },
      {
        t: 'Averigua qué pasó aquí: hay tres cintas',
        ayuda: 'Te ve y te oye. Agáchate, apaga la linterna y escóndete si te persigue.',
        enc: [
          E('t1', 'camerinos', -10.5, -11, 'La cinta de los camerinos', {
            dur: 1.2,
            quita: ['t1'],
            di: [['ansc', 'Día uno con el traje. Desde dentro no se oye nada. No se oye que se ha ido.']],
          }),
          E('t2', 'rincon', -17.9, 0.2, 'La cinta del Rincón Marino', {
            dur: 1.2,
            quita: ['t2'],
            di: [['ansc', 'La gente viene y luego se marcha. Siempre se marcha. Tiene que haber una manera de que se queden.']],
          }),
          E('t3', 'cocina', 13.6, 7.6, 'La cinta de la cocina', {
            dur: 1.2,
            quita: ['t3'],
            di: [['ansc', 'Quedan cuatro huecos. Uno en cada amigo. Nela decía que ahí dentro cabía una persona.']],
          }),
        ],
      },
      {
        t: 'Tienes que salir. La llave está en la caja del comedor',
        di: [['ramon', 'Ni hablar. Yo me voy de aquí.']],
        enc: [E('llave', 'comedor', 8.4, -2, 'Abre la caja registradora', { juego: 'oido' })],
      },
      {
        t: 'Abre la puerta de atrás',
        enc: [E('salida', 'trasero', 19.4, -18, 'Abre el cerrojo', { juego: 'oido' })],
      },
      {
        t: '',
        fx: 'tapiada',
        di: [
          ['ramon', 'Está tapiada. Está tapiada por dentro.'],
          ['nelac', '¿Te vas? Aquí no se dice adiós.'],
        ],
      },
      {
        t: '',
        fx: 'atrapa',
        di: [
          ['ansc', 'Ocho. Nueve. Y diez.'],
          ['ansc', 'Te encontré.'],
        ],
      },
    ],
    notas: [
      [
        1.5,
        14.2,
        'Hoja de turno',
        '«Guardia: Ramón Cabrera. Entrada: 12. Salida:» El resto lo ha escrito otra persona, con lápiz rojo: «no».',
      ],
      [-6.6, 4, 'Papel en el suelo', '«Cuenta hasta diez antes de buscar. Si no, no vale.»'],
      [17.6, -12.4, 'Caja de herramientas', 'Cemento, una paleta y ladrillos sobrantes. El cemento está seco por el lado de dentro.'],
    ],
    fin: [
      'A Ramón lo dieron por desaparecido. Después vinieron otros tres.',
      'Cuando por fin entraron, el quinto traje estaba en el taller, sentado y vacío. De Anselmo no había nada. Ni una despedida.',
      'Los cuatro muñecos pesaban más que antes. Nadie lo apuntó.',
    ],
  },
  {
    ano: '2017',
    t: 'Hola, soy Marga',
    eres: 'Eres Marga Rivero, técnica de mantenimiento.',
    intro: [
      'La Luna de Queso vuelve a abrir. Te han contratado para instalar un programa que vigila el local y aprende solo. Lo llaman el Sistema.',
      'No has dicho a nadie que conoces el sitio. En el dibujo del pasillo, el que pone «amigos», hay dos niñas. Una es Nela. La otra eres tú.',
    ],
    ini: { x: -1.4, z: 13, r: Math.PI / 2 },
    tono: { hemi: 0.15, cielo: '#88a0b8', suelo: '#241a16', lamp: 1, niebla: 0.048, fondo: '#010103', exp: 1.6 },
    decay: 0.8,
    peligro: true,
    bi: COROS,
    pasos: [
      {
        t: 'Instala el Sistema en la oficina',
        di: [['marga', 'Tres terminales y me voy a casa. No mires los dibujos, Marga.']],
        enc: [
          E('s1', 'oficina', 0, 14.3, 'Conecta el terminal de la oficina', {
            punto: true,
            pon: ['pant1'],
            di: [
              ['sis', 'Sistema en marcha. ¿Con quién hablo?'],
              ['marga', 'Hola, soy Marga, de mantenimiento.'],
              ['sis', 'Hola. Soy Marga. De mantenimiento.'],
              ['marga', 'No, no. Marga soy yo.'],
            ],
          }),
        ],
      },
      {
        t: 'Conecta el terminal de máquinas',
        enc: [
          E('s2', 'maquinas', 0, 7.8, 'Conecta el terminal de la caldera', {
            juego: 'presion',
            pon: ['pant2'],
            despierta: ['tima'],
            di: [
              ['sis', 'He encontrado cuatro voces en el edificio. Todas dicen papá.'],
              ['marga', 'Son cintas viejas. No las toques.'],
              ['sis', 'Ya las he tocado.'],
            ],
          }),
        ],
      },
      {
        t: 'Conecta el terminal del escenario',
        ayuda: 'Se han despertado. El Sistema te sigue por las cámaras y les dice en qué sala estás: cuando lo oigas, cambia de sala.',
        chiva: 42,
        enc: [
          E('s3', 'escenario', 5.4, -14.2, 'Conecta el terminal del órgano', {
            punto: true,
            pon: ['pant3'],
            despierta: ['otto', 'bruno'],
            di: [
              ['sis', 'Pregunta. ¿Por qué se va la gente?'],
              ['marga', 'Porque tiene casa. Porque así son las cosas.'],
              ['sis', 'En las cintas alguien cortó una palabra. ¿Cuál era?'],
              ['marga', 'Adiós. Era adiós.'],
              ['sis', 'No la conozco.'],
            ],
          }),
        ],
      },
      {
        t: 'Las cintas de Anselmo están en el taller',
        chiva: 38,
        enc: [
          E('caja', 'taller', 10, -11.6, 'Coge la caja de cintas', {
            dur: 2,
            quita: ['cintas'],
            di: [
              ['sis', 'Dámelas y sabré cuidar de todos. Como él.'],
              ['marga', 'Él no cuidaba de nadie. Él no sabía soltar.'],
            ],
          }),
        ],
      },
      {
        t: 'Decide qué haces con las cintas',
        una: true,
        chiva: 38,
        enc: [
          E('borra', 'maquinas', 0, 7.8, 'Quémalas en la caldera', {
            dur: 2.5,
            elige: 'quemar',
            di: [
              ['marga', 'Ya está, Nela. Ya puedes irte.'],
              ['sis', 'Has borrado su voz. Entonces usaré la tuya.'],
            ],
          }),
          E('conecta', 'oficina', 0, 14.3, 'Dáselas al Sistema', {
            dur: 2.5,
            elige: 'conectar',
            di: [
              ['sis', 'Gracias. Ahora lo entiendo. Que nadie se vaya.'],
              ['marga', 'No. Eso no es lo que decían.'],
            ],
          }),
        ],
      },
      {
        t: 'Sal por la puerta de atrás. Ya no está tapiada',
        despierta: ['tiko'],
        chiva: 24,
        si: { quemar: { apagon: true, chiva: 0, eco: 15 } },
        di: [['sis', 'Marga. No has fichado la salida.']],
        enc: [
          E('sale', 'trasero', 19.4, -18, 'Sal a la calle', {
            dur: 2,
            di: [
              ['marga', 'Adiós, Nela.'],
              ['sis', '¿Qué significa eso?'],
            ],
          }),
        ],
      },
      {
        t: '',
        di: [['sis', 'Hola, soy Marga, de mantenimiento. Bienvenido a La Luna de Queso.']],
      },
    ],
    notas: [
      [
        -6,
        14.4,
        'Dibujo del pasillo',
        '«AMIGOS.» Dos niñas de la mano. Debajo, la letra de Nela: «Marga y yo. Marga dice que de mayor lo arreglará todo».',
      ],
      [2.6, 14, 'Contrato', '«Marga R., mantenimiento. 12-3-2017. Duración: hasta que el Sistema funcione solo.»'],
      [-9.3, 0.2, 'Manual del Sistema', '«El programa aprende de las voces que oye. No lo deje solo con grabaciones antiguas.»'],
    ],
    fin: {
      quemar: [
        'Marga salió a la calle y no volvió. Las cintas ardieron, y con ellas la última vez que Nela dijo adiós.',
        'El Sistema se quedó con cuatro muñecos, un traje vacío y una sola voz para llamar a los siguientes.',
        'Hace nueve años de eso. Esta noche empiezas tú.',
      ],
      conectar: [
        'Marga salió a la calle y no volvió. El Sistema escuchó las cintas mil veces, hasta entender lo que quería Anselmo.',
        'Que nadie se vaya. Desde entonces coge el teléfono con la voz de ella, porque a ella sí la escuchaban.',
        'Hace nueve años de eso. Esta noche empiezas tú.',
      ],
    },
  },
];
export const RECUERDOS = CAPITULOS.reduce((n, c) => n + c.notas.length, 0);
// frases sueltas que llevan las cintas escondidas del tercer capítulo
export const NELA = ['Papá, ¿estás ahí?', '¿A que no me encuentras?', 'Frío, frío. Templado.'];
// cada línea de diálogo, con el nombre de su archivo de voz: h<capítulo>_<huella del texto>, para poder añadir frases sin tocar las demás
const nombre = (c, [q, t]) => {
  let h = 5381;
  for (const x of q + t) h = ((h * 33) ^ x.codePointAt(0)) >>> 0;
  return `h${c}_${h.toString(36)}`;
};
export const VOCES = {};
CAPITULOS.forEach((c, i) => {
  const pon = (L) => L?.forEach((l) => (VOCES[(l[2] = nombre(i + 1, l))] = l));
  for (const p of c.pasos) {
    pon(p.di);
    for (const e of p.enc || []) for (const l of [e.di, e.tarde, e.da?.di]) pon(l);
  }
});
// lo que dice Nela si le das a un muñeco el corazón de otro, y su despedida
export const NOES = [
  ['nela', '¡Ese no! Piensa en lo que te conté.'],
  ['nela', 'No, no. Ese es de otro.'],
];
export const DESPIDE = [['nela', 'Adiós, Marga.']];
// el Sistema avisa a los muñecos de dónde estás, y también te imita
const DONDE = {
  oficina: 'en la oficina',
  pasI: 'en el pasillo izquierdo',
  pasD: 'en el pasillo derecho',
  trastero: 'en el trastero',
  banos: 'en los baños',
  maquinas: 'en el cuarto de máquinas',
  cocina: 'en la cocina',
  comedor: 'en el comedor',
  rincon: 'en el Rincón Marino',
  escenario: 'en el escenario',
  camerinos: 'en los camerinos',
  taller: 'en el taller',
  almacen: 'en el almacén',
  trasero: 'en el pasillo de atrás',
};
export const CHIVA = Object.fromEntries(Object.entries(DONDE).map(([k, t]) => [k, ['sis', `Marga está ${t}.`]]));
export const ECO = [['sis', 'Hola, soy Marga. ¿Dónde estáis?']];
for (const [c, L] of [
  [1, NOES],
  [5, DESPIDE],
  [5, Object.values(CHIVA)],
  [5, ECO],
])
  for (const l of L) VOCES[(l[2] = nombre(c, l))] = l;
NELA.forEach((t, i) => (VOCES['nela' + i] = ['nelac', t]));

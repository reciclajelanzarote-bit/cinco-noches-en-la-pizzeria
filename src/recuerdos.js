// Modo historia de la segunda parte: cinco recuerdos de Tomás. En cada uno se mira una sala a la luz de la linterna,
// y en cada uno se busca de otra manera (modo): a la luz, siguiendo huellas, ordenando dibujos, sin que te vean o vigilando a los demás.
// Cada cosa cuenta un trozo. La voz dice la entrada (CALLS.r1 a r5).
import * as THREE from 'three';
import { final } from './juegos.js';
import { DOBLES } from './juegos2.js';
const JUEGOS = { ...DOBLES, final };
import { brazos } from './brazos.js';
import { elenco, luzucha, suelta } from './gente.js';

// c: cosas que se pueden tocar [x, y, z, nombre, lo que cuenta]; pon: muñecos [nombre, [x, z, giro, postura, altura]]
export const RECUERDOS = [
  {
    t: 'El día que abrimos',
    modo: 'luz',
    rotulos: [[0, '1987. El primer ensayo. Cantaban los tres.'], [3.6, 'Berta siempre empezaba.'], [6, 'Los niños se sabían todas las canciones.'], [8.4, 'Yo también.'], [10.6, 'A las diez se fue la luz. Solo un momento.'], [13, 'Al volver, ya no cantaban. Miraban.'], [15.4, '«¿Por qué nos miran?» Aquel niño lo vio antes que yo.', 'nin_3'], [18.2, 'Les dije que era parte del número.']],
    sala: 'stage',
    nuevos: true,
    pon: [['bruno', [0, -3.75, 0, 'show', 0.45]], ['tima', [-1.2, -3.6, 0.15, 'show', 0.45]], ['otto', [1.32, -3.45, -0.25, 'show', 0.45]]],
    c: [
      [0, 1.9, -3.7, 'Berta', 'A Berta la pagué a plazos. La primera noche horneó cuarenta pizzas de mentira y los niños pidieron probarlas.'],
      [-1.45, 2.15, -3.65, 'Jacinta', 'Jacinta contaba a los niños al entrar y al salir. Nunca se equivocaba. Para eso la hicimos.'],
      [1.32, 1.7, -3.4, 'Vico', 'Vico no veía bien, así que le enseñamos a escuchar. Oía caer una moneda desde la cocina.'],
    ],
    acc: 'Ensayar con ellos', juego: 'ensayo', fin: 'Aquel año no cerramos ni un día.',
  },
  {
    t: 'La caja de Pingo',
    modo: 'huellas',
    busca: 'Hay pisadas mojadas en el suelo. Síguelas con la luz.',
    rotulos: [[0, 'Las nueve de la noche. Pingo sale a saludar.'], [3.8, '«¡Canta, Pingo, canta!» Lucía venía todas las noches.', 'luc_2'], [6.6, 'Él solo cantaba si estaba ella.'], [8.4, 'Lucía creció.'], [10.4, '«Papá, es un muñeco.»', 'luc_0'], [12.2, 'Pingo la siguió con la cabeza hasta la puerta.'], [14.2, 'Siguió saliendo a las nueve. Para nadie.'], [17.6, 'Y yo seguí dándole cuerda. Hasta agosto.']],
    sala: 'reef',
    nuevos: true,
    pon: [['tiko', [0, -4.4, 0, 'show', 0.3]]],
    c: [
      [1.15, 0.75, -4.4, 'La caja de música', 'Cada noche, a las nueve, yo le daba cuerda. Si paraba la música, Lucía decía que Pingo se sentía solo.', 2],
      [-2.1, 0.7, -3.3, 'El rincón', 'Puse su rincón lejos del escenario. No le gustaba el ruido.', 3],
      [0, 1.25, -4.4, 'Pingo', 'Pingo fue para mi hija Lucía. Ella eligió el color de la pajarita.', 1],
    ],
    acc: 'Dar cuerda', juego: 'quieto', fin: 'Lucía creció. Pingo siguió esperando las nueve.',
  },
  {
    t: 'Lo que le hicieron a Risco',
    modo: 'dibujos',
    busca: 'Los niños lo dibujaron. Toca los dibujos en el orden en que pasó.',
    rotulos: [[0, 'El último cumpleaños de Risco.'], [3.4, 'Le tiraron de una oreja. Se rio.'], [5.4, '«¡Otra! ¡Otra vez!»', 'nin_0'], [7.4, '«¡Tira más fuerte!»', 'nin_1'], [10.2, '«¡Corre, que viene!» Nadie recogió las piezas.', 'nin_2'], [12.8, 'Yo había oído las risas. Creí que se lo pasaba bien.'], [15.6, 'Le dije que el sábado lo arreglaba.'], [18.4, 'Me oyó.']],
    sala: 'guarida',
    nuevos: false,
    pon: [['risco', [0.1, -2.9, 0, 'tilt', 0]]],
    c: [
      [-1.7, 1.45, -4.3, 'La fiesta', 'Risco hacía reír. Un cumpleaños, unos niños quisieron ver por dónde le salía la risa.', 1],
      [-0.9, 1.72, -4.3, 'El tirón', 'Uno tiraba y los demás contaban. Las piezas se las llevaron de recuerdo.'],
      [0.95, 1.4, -4.3, 'Los trozos', 'Después lo dibujaron así, a trozos. Nadie les riñó. Yo tampoco.', 2],
      [1.7, 1.66, -4.3, 'El cuarto', 'Quise arreglarlo y nunca tuve un sábado libre. Lo dejé en el cuarto, sin cortina, para acordarme.', 3],
    ],
    acc: 'Repararlo', juego: 'cables', fin: 'Algunas noches se levanta solo. Anda despacio porque le faltan cosas.',
  },
  {
    t: 'La noche de agosto',
    modo: 'sigilo',
    busca: 'Berta está buscando niños. Encuentra las tres cosas, pero no la alumbres a ella.',
    rotulos: [[0, 'Agosto. Una fiesta que se alargó.'], [3, 'Cinco niños. Me acuerdo de los cinco.'], [5, 'Las nueve y cuarto. Yo seguía al teléfono.'], [7, 'Saltaron los plomos.'], [9, '«Calla, que nos oye.» Se escondieron debajo de una mesa.', 'nin_4'], [12, 'Berta salió a contarlos. Como le enseñamos.'], [15.4, '«Uno.»', 'bta_0'], [17.2, '«Dos.»', 'bta_1'], [20, 'Los saqué a todos. Ellos siguen contando.']],
    sala: 'dining',
    nuevos: true,
    oscuro: 0.5,
    pon: [],
    c: [
      [-1.85, 0.85, -3.1, 'Una mesa', 'Quedaban niños en el salón. Era una fiesta que se alargó.'],
      [0.15, 2.02, -4.95, 'El reloj', 'Las nueve y cuarto. Yo estaba al teléfono. No había dado cuerda a Pingo.'],
      [0.2, 0.25, -2.6, 'El suelo', 'Saltaron los plomos. Los animales siguieron andando a oscuras, buscando a quién cuidar.'],
    ],
    acc: 'Buscar los plomos', juego: 'salon', fin: 'Los niños salieron. Los animales no han dejado de buscarlos.',
  },
  {
    t: 'La sala de atrás',
    modo: 'ojos',
    rotulos: [[0, 'Cerramos. Alguien tenía que quedarse con ellos.'], [4, 'Dije que solo hasta las seis.'], [7, 'El toro me oyó respirar.'], [9.2, 'La cabra ya me conocía.'], [11.4, 'El búho no había cerrado los ojos.'], [13.6, 'No tuve miedo. Tuve vergüenza.'], [17, 'Nunca dieron las seis.']],
    sala: 'taller',
    nuevos: false,
    pon: [['viejo_bruno', [-1.0, -3.0, 0.4, 'tilt', 0]], ['viejo_tima', [0.1, -3.7, 0, 'tilt', 0]], ['viejo_otto', [1.1, -3.1, -0.4, 'loom', 0]]],
    c: [
      [-1.0, 1.4, -3.0, 'Los primeros', 'Antes de estos hubo otros cuatro. Los guardé aquí. No quise tirarlos.'],
      [0.1, 1.6, -3.7, 'La silla', 'Cuando cerramos, me quedé a vigilarlos. Dije que solo hasta las seis.'],
      [1.1, 1.4, -3.1, 'La llave', 'Quien se queda la llave, se queda el turno. Ahora la tienes tú.'],
    ],
    acc: 'Quedarse hasta las seis', juego: 'turno', fin: 'Ahora ya lo sabes. Dale cuerda a Pingo.',
  },
];

const v = new THREE.Vector3();
const suave = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
const NINOS = [
  { dib: 2, cara: [1.05, 0.95, 0.02, 0.1, -0.03, 0.2], iris: '#3f5a2c', alto: 1.1, gorro: true, camisa: '#8c2f35', pantalon: '#26344e', pelo: '#3b2415', tira: '#d8a53a' },
  { dib: 1, cara: [0.94, 1.07, 0.1, -0.04, 0.07, 0], alto: 1.25, peinado: 'rizos', pelo: '#171213', camisa: '#2f6a66', pantalon: '#3c3a34', tira: '#b04a50', piel: '#7a5340' },
  { dib: 3, cara: [1.0, 0.98, -0.07, 0.05, 0.03, 1], iris: '#3d6a7a', piel: '#c79a7e', alto: 1.08, peinado: 'melena', camisa: '#b98a34', pantalon: '#4a2c2c', pelo: '#8a4a22', tira: '#3f8a86' },
  { dib: 1, cara: [0.95, 1.03, 0.05, -0.05, 0.1, 0.3], alto: 1.18, camisa: '#445a94', pantalon: '#2c2622', pelo: '#20140e', piel: '#c0906f' },
  { dib: 2, cara: [1.07, 0.94, 0.0, 0.13, -0.02, 0.6], iris: '#6a4a1c', alto: 1.05, peinado: 'rizos', gorro: true, camisa: '#6d7c4a', pantalon: '#33384e', pelo: '#a8753a', tira: '#7a4a9a' },
];
const LUCIA = { dib: 2, cara: [0.97, 1.0, -0.04, 0.02, 0.04, 0.4], iris: '#2c4a3a', alto: 1.02, peinado: 'coletas', camisa: '#b56a2c', pantalon: '#4a2a4a', pelo: '#2a1710', tira: '#d8423a' };
const TOMAS = { dib: 4, cara: [0.97, 1.04, 0.1, -0.05, 0.07, 0], alto: 1.74, camisa: '#4a648c', pantalon: '#22283a', pelo: '#4a4038', tira: '#6a2228' };
const VIEJO = { ...TOMAS, pelo: '#b9b4ac', camisa: '#3c4c66', piel: '#9c7662' };
// Tomas de cine: [segundo, desde, hacia, lente, desde al final, hacia al final, lente al final, caída]. Entre una y otra hay corte.
const tomas = (w, t, L) => {
  if (w.trozos) w.trozos.visible = false;
  let i = L.length - 1;
  while (i > 0 && t < L[i][0]) i--;
  const [t0, de, a, f, de2 = de, a2 = a, f2 = f, cae = 0] = L[i],
    k = suave((t - t0) / ((L[i + 1]?.[0] ?? t0 + 6) - t0)),
    m = (p, q) => p.map((v, n) => v + (q[n] - v) * k);
  w.plano = { de: m(de, de2), a: m(a, a2), fov: f + (f2 - f) * k, cae };
};
const DURA = [21, 22, 21, 24, 22];
const apaga = (w, t, a, b) => t > a && t < b && w.brown(0.1);
// orejas, muelles, tornillos y un ojo: lo que se llevaron de recuerdo
const piezas = () => {
  const G = new THREE.Group(),
    M = (c, metalness = 0, roughness = 0.5) => new THREE.MeshStandardMaterial({ color: c, metalness, roughness }),
    pelo = M('#8a6a3c'),
    hierro = M('#8d8a84', 0.8, 0.35),
    ojo = M('#e8c23a', 0, 0.15),
    muelle = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.9) * 0.035, i * 0.004, Math.sin(i * 0.9) * 0.035))), 120, 0.006, 5);
  for (const [geo, mat] of [
    [new THREE.ConeGeometry(0.07, 0.17, 10).scale(1, 1, 0.35), pelo],
    [new THREE.ConeGeometry(0.06, 0.15, 10).scale(1, 1, 0.35), pelo],
    [muelle, hierro],
    [new THREE.SphereGeometry(0.045, 14, 10), ojo],
    [new THREE.CylinderGeometry(0.018, 0.018, 0.1, 6), hierro],
    [new THREE.TorusGeometry(0.05, 0.014, 6, 9), hierro],
    [muelle, hierro],
    [new THREE.BoxGeometry(0.15, 0.09, 0.02), pelo],
  ]) G.add(new THREE.Mesh(geo, mat));
  return G;
};
// lo que pasó, en planos cortos y largos: (mundo, tiempo, gente)
const ESCENAS = [
  (w, t, g) => {
    // cantan, los niños saltan y Tomás aplaude; se va la luz y al volver ya no cantan: miran
    const canta = t < 10.6,
      tras = t > 12.4,
      paso = t > 18.2 ? 1 : 0;
    apaga(w, t, 10.6, 12.4);
    tomas(w, t, [
      [0, [0.5, 2.3, -0.1], [0, 1.45, -3.4], 50, [-0.35, 2.1, -0.5], [0, 1.5, -3.4], 44],
      [3.6, [-0.5, 1.75, -0.6], [0, 2.1, -3.7], 20, [0.1, 1.75, -0.6], [0, 2.14, -3.7], 17],
      [6, [0.35, 1.2, -0.4], [-0.72, 1.0, -2.1], 24, [0.1, 1.15, -0.4], [-0.72, 1.02, -2.1], 20],
      [8.4, [0.2, 1.55, -0.3], [1.75, 1.55, -2.35], 22, [0.35, 1.55, -0.35], [1.75, 1.58, -2.35], 19],
      [10.6, [0.4, 2.25, -0.1], [0, 1.45, -3.4], 48, [0.3, 2.2, -0.2], [0, 1.45, -3.4], 46],
      [13, [0.35, 1.6, -0.5], [1.14, 2.2, -3.1], 20, [0.5, 1.6, -0.6], [1.14, 2.26, -3.1], 14, 0.05],
      [15.4, [0.1, 1.15, -0.3], [-0.72, 1.1, -2.3], 26, [-0.05, 1.12, -0.4], [-0.72, 1.14, -2.3], 20],
      [18.2, [0, 1.95, -0.1], [0, 1.45, -3.2], 52, [0, 1.8, -0.5], [0, 1.45, -3.2], 46, -0.03],
    ]);
    for (const [k, [x, z, r, , y]] of RECUERDOS[0].pon) {
      const s = canta ? Math.sin(t * 3.6 + x) : 0;
      // mientras cantan, van y vienen por el escenario; luego se agachan hacia la primera fila
      const baila = canta ? Math.sin(t * 0.9 + x * 2) * 0.16 : 0,
        baja = k === 'bruno' ? suave((t - 15.6) / 1.6) : suave((t - 18) / 0.9);
      w.place(k, [x * (tras ? 0.85 : 1) + baila - (k === 'bruno' ? 0.3 * baja * (t < 18.2 ? 1 : 0) : 0), z + (tras ? 0.35 : 0) + paso * 0.45 + (t < 18 ? 0 : 0.15) * baja, r + s * 0.18 + baila, tras ? (baja > 0.3 ? 'ante_' + k : 'loom') : 'show', y + Math.abs(s) * 0.03]);
      if (w.chars[k]) {
        w.chars[k].singing = canta;
        if (tras) w.chars[k].near = 0.2 + 0.6 * baja;
      }
    }
    const vuelta = (t > 6 && t < 8.4) || (t > 15.4 && t < 18.2); // la niña se gira: primero riendo, luego no
    NINOS.forEach((n, i) => {
      const huye = t > 18.6 ? Math.min(1.5, (t - 18.6) * 0.9) : 0;
      g.pon('n' + i, n, -1.5 + i * 0.78 + huye, -2.05 - (i % 2) * 0.35, i === 2 - 1 && vuelta ? 0.35 : huye ? Math.PI / 2 : Math.PI, i === 1 && vuelta ? (canta ? 'saluda' : 'quieto') : huye ? 'corre' : canta ? (i % 3 ? 'salta' : 'aplaude') : 'mira', t, 0, i === 1 && vuelta ? (canta ? 'alegre' : 'miedo') : null);
    });
    g.pon('tomas', TOMAS, 1.95, -2.35, t > 8.4 && t < 10.6 ? -0.75 : -2.4, canta ? 'aplaude' : t > 18 ? 'senala' : 'quieto', t, 0, canta ? 'alegre' : 'serio');
  },
  (w, t, g) => {
    // Lucía pequeña, luego mayor, luego nadie; Pingo sale igual todas las noches
    const k = Math.min(1, t / 3.2),
      mayor = t > 8.4,
      seva = t > 11.4 ? t - 11.4 : 0,
      solo = t > 14.2,
      fin = t > 17.6;
    tomas(w, t, [
      [0, [0.3, 1.9, 0], [0, 1.1, -3.6], 48, [0, 1.6, -0.3], [0, 1.15, -3.6], 40],
      [3.8, [0.35, 1.0, -0.4], [-0.38, 0.92, -2.55], 23, [0.2, 1.0, -0.4], [-0.38, 0.94, -2.55], 18],
      [6.2, [-0.5, 1.5, -0.4], [0.05, 1.75, -4.1], 18, [-0.3, 1.5, -0.5], [0.05, 1.78, -4.1], 15],
      [8.4, [0.5, 1.5, -0.2], [-0.35, 1.25, -3.2], 36, [0.3, 1.4, -0.3], [-0.45, 1.25, -3.2], 30],
      [10.4, [0.2, 1.35, -0.2], [-0.62, 1.38, -2.45], 20],
      [12.2, [0, 1.4, -0.4], [-0.25, 1.75, -4.1], 17, [0, 1.4, -0.4], [-0.1, 1.72, -4.1], 15, 0.04],
      [14.2, [0, 2.1, 0.2], [0, 1.1, -3.8], 34, [0, 2.2, 0.3], [0, 1.1, -3.8], 52],
      [17.6, [-0.4, 1.35, -0.3], [0.95, 1.25, -2.85], 27, [-0.3, 1.35, -0.4], [0.95, 1.38, -2.85], 19],
    ]);
    const triste = solo || seva > 0.8;
    // baila con ella; y cuando ya no viene, pasan las noches: cada parpadeo, otra, y siempre el mismo saludo
    const noche = solo && !fin ? Math.floor((t - 14.4) / 0.62) : -1,
      N = noche >= 0 ? [[0, 0, 'saludo'], [-0.5, 0.3, 'show'], [0.45, -0.4, 'escucha'], [-0.2, 0.9, 'tilt'], [0.3, Math.PI, 'apagado'], [0, 0, 'tilt']][Math.min(5, noche)] : null,
      da = t < 8.4 ? Math.sin(t * 2.6) : 0;
    if (N && (t - 14.4) % 0.62 < 0.09) w.fx.stat = Math.max(w.fx.stat, 0.6);
    w.place('tiko', [N ? N[0] : da * 0.14, -5.05, N ? N[1] : seva && !solo ? Math.min(0.55, seva * 0.3) * -1 : da * 0.42, N ? N[2] : triste ? 'tilt' : t < 2.6 ? 'saludo' : 'show', 0.3 + Math.abs(da) * 0.05]);
    const c = w.chars.tiko;
    if (c) {
      c.root.position.z += k < 1 ? w.pasos(c, k * 0.95, 0.95) : 0.95;
      c.singing = t < 8.4;
    }
    if (!mayor) g.pon('lucia', LUCIA, -0.38, -2.6, t > 3.8 && t < 6.2 ? 0.3 : Math.PI - 0.1, t < 3.8 ? 'saluda' : 'aplaude', t);
    else if (seva < 2.6) g.pon('lucia2', { ...LUCIA, dib: 0, alto: 1.5, peinado: 'melena', camisa: '#4a5a6a' }, -0.62 - seva * 1.05, -2.5, seva ? -Math.PI / 2 : t > 10.4 ? 0.25 : Math.PI - 0.5, seva ? 'anda' : t < 9.9 ? 'saluda' : 'reloj', t, 0, t < 10.4 ? 'alegre' : 'triste');
    apaga(w, t, 8.3, 8.5);
    apaga(w, t, 14.1, 14.4);
    if (!fin) g.pon('tomas', TOMAS, 1.95, -2.5, 2.6, solo ? 'quieto' : 'tira', t, 0, solo ? 'triste' : 'alegre');
    else g.pon('tomas', TOMAS, 0.95, -2.85, -0.35, 'quieto', t, 0, 'triste');
  },
  (w, t, g) => {
    // lo rodean y tiran; se ríe a sacudidas hasta que las patas le fallan. Ellos corren y llega Tomás
    const cae = suave((t - 9.4) / 0.5),
      tiron = Math.max(0, Math.sin(t * 2.1)) ** 6 * (t > 3.4 && t < 9.4 ? 1 : 0),
      ojo = t > 18.4;
    tomas(w, t, [
      [0, [-0.4, 1.9, 0], [0.1, 1.05, -2.8], 50, [0, 1.7, -0.2], [0.1, 1.05, -2.8], 42],
      [3.4, [0.5, 1.45, -0.3], [0.1, 1.55, -2.9], 21, [0.35, 1.45, -0.35], [0.1, 1.58, -2.9], 17],
      [5.8, [0.5, 1.15, -0.2], [-0.5, 1.0, -2.1], 24, [0.4, 1.1, -0.25], [-0.5, 1.05, -2.1], 20],
      [7.6, [-0.3, 0.9, -0.3], [0.1, 1.3, -2.85], 34, [-0.2, 0.9, -0.4], [0.1, 1.25, -2.85], 28, -0.06],
      [9.9, [0, 1.6, 0], [0.1, 0.7, -2.7], 44, [0, 1.3, -0.2], [0.1, 0.75, -2.7], 38],
      [12.8, [-0.5, 1.5, -0.2], [1.05, 1.25, -2.3], 30, [-0.35, 1.5, -0.25], [1.05, 1.35, -2.3], 24],
      [15.6, [0.1, 1.5, -0.3], [0.45, 1.0, -2.6], 40, [0.05, 1.35, -0.4], [0.35, 1.0, -2.6], 33],
      [18.4, [0.2, 0.95, -0.4], [0.05, 1.08, -2.75], 22, [0.1, 0.95, -0.6], [0.05, 1.12, -2.75], 13, 0.07],
    ]);
    w.place('risco', [0.1 + Math.sin(t * 2.1) * 0.06 * (1 - cae), -2.9, Math.sin(t * 9) * 0.06 * (1 - cae), cae > 0.5 && !ojo ? 'tilt' : 'ante_risco', -0.36 * cae, cae > 0.5 ? 'agacha' : undefined]);
    if (w.chars.risco) w.chars.risco.near = cae > 0.5 ? (ojo ? 0.35 + 0.1 * Math.sin(t * 20) : 0.05) : 0.3 + 0.3 * Math.sin(t * 14) + tiron * 0.3;
    if (tiron > 0.97 || (t > 9.4 && t < 9.5)) w.fx.stat = Math.max(w.fx.stat, 0.5);
    // a cada tirón le salta algo, y al caer, todo lo demás
    w.trozos ||= piezas();
    w.trozos.visible = true;
    if (w.trozos.parent !== g.todo) g.todo.add(w.trozos);
    w.trozos.children.forEach((m, i) => {
      const t0 = i < 2 ? 3.75 + i * 2.99 : 9.4 + (i % 4) * 0.06,
        q = t - t0;
      m.visible = q > 0;
      if (q <= 0) return;
      const a = i * 2.4,
        vx = Math.cos(a) * (0.5 + 0.12 * (i % 3)),
        vz = 0.35 + 0.3 * Math.abs(Math.sin(a)),
        y0 = 1.5 - 0.09 * i,
        vy = 1.9,
        cae1 = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (y0 - 0.05))) / 9.8,
        s = Math.min(q, cae1);
      m.position.set(0.1 + vx * s * 1.1, Math.max(0.05, y0 + vy * s - 4.9 * s * s), -2.8 + vz * s);
      m.rotation.set(s * 9 + i, s * 7, i);
    });
    const S = [[-0.85, -2.55, 1.2], [0.95, -2.55, -1.2], [-0.5, -2.1, 2.6], [0.8, -2.05, -2.6]];
    S.forEach(([x, z, r], i) => {
      const f = Math.max(0, t - 10 - i * 0.22),
        l = x < 0 ? -1 : 1,
        mira = i === 2 && t > 5.8 && t < 7.6; // uno se vuelve a por la risa de los demás
      if (f < 1.7) g.pon('n' + i, NINOS[i], x + l * f * 1.6, z, f ? (l * Math.PI) / 2 : mira ? 0.35 : r, f ? 'corre' : mira ? 'aplaude' : t < 3.4 ? 'salta' : i < 2 ? 'tira' : 'aplaude', t, 0, t > 9.4 ? 'miedo' : 'alegre');
    });
    if (t > 11.6) {
      const k = suave((t - 11.6) / 1.5),
        z = suave((t - 15.6) / 1.2);
      g.pon('tomas', TOMAS, 1.9 - 0.85 * k - 0.15 * z, -2.15 - 0.25 * k, t < 15.6 ? -0.5 : -1.9, k < 1 ? 'anda' : t < 15.6 ? 'tapa' : 'quieto', t, 0, 'triste');
    }
  },
  (w, t, g) => {
    // la fiesta; se va la luz y se esconden; Berta cruza contando y uno de ellos no puede callar
    const fiesta = t < 7;
    apaga(w, t, 7, 8.6);
    if (t > 6.9 && t < 7.05) (w.fx.stat = Math.max(w.fx.stat, 0.7)), (w.fx.shake = w.reduced ? 0 : 0.03);
    if (t > 12 && t < 15) w.brownT = Math.max(w.brownT || 0, Math.sin(t * 5) > 0.95 ? 0.12 : 0);
    tomas(w, t, [
      [0, [-0.4, 1.9, 0], [0, 1.0, -4.2], 50, [0.2, 1.7, -0.3], [0, 1.0, -4.2], 42],
      [3, [0.2, 1.1, -0.3], [-0.95, 1.05, -2.6], 23, [0.1, 1.1, -0.35], [-0.95, 1.08, -2.6], 19],
      [5, [-0.2, 1.5, -0.3], [1.25, 1.5, -2.9], 23, [-0.1, 1.5, -0.35], [1.25, 1.52, -2.9], 18],
      [7, [0, 1.75, -0.1], [0, 1.0, -4], 48, [0, 1.65, -0.2], [0, 1.0, -4], 46],
      [9, [0.2, 0.75, -0.2], [-0.55, 0.62, -2.35], 27, [0.05, 0.7, -0.3], [-0.55, 0.64, -2.35], 21],
      [12, [0.3, 1.15, -0.2], [-0.2, 1.3, -4.2], 32, [0.2, 1.05, -0.3], [0.1, 1.35, -4.2], 26, 0.05],
      [15.4, [0.05, 0.7, -0.3], [-0.72, 0.66, -2.35], 15, [0.05, 0.7, -0.3], [-0.72, 0.67, -2.35], 12],
      [17.2, [-0.3, 1.0, -0.3], [0.25, 1.7, -3.4], 24, [-0.25, 0.95, -0.35], [0.25, 1.75, -3.3], 17, -0.07],
      [20, [0.2, 1.7, 0], [0.1, 1.0, -3.2], 50, [0.1, 1.6, -0.1], [0.1, 1.0, -3.2], 46],
    ]);
    const S = [[-1.25, -3.3], [-0.95, -2.6], [1.5, -4.3], [0.6, -4.9], [-1.5, -5.3]],
      salen = t > 20;
    S.forEach(([x, z], i) => {
      const k = suave((t - 7.4 - i * 0.12) / 0.9);
      if (salen) {
        const f = Math.min(1, (t - 20 - i * 0.18) / 2.2);
        if (f > 0 && f < 1) g.pon('n' + i, NINOS[i], -1.3 + f * 3.4, -2.3 - (i % 2) * 0.3, Math.PI / 2, 'corre', t);
      } else if (i < 2 && t > 8.8) g.pon('n' + i, NINOS[i], -0.38 - i * 0.36, -2.3 - i * 0.08, 0.15 - i * 0.25, 'encoge', t);
      else if (k < 1) g.pon('n' + i, NINOS[i], x + (x < 0 ? -1.2 : 1.2) * k, z, fiesta ? (i === 1 && t > 3 && t < 5 ? 0.35 : t * 0.3 + i * 1.3) : x < 0 ? -1.57 : 1.57, fiesta ? (i % 2 ? 'aplaude' : 'salta') : 'corre', t);
    });
    if (t < 7) g.pon('tomas', TOMAS, 1.25, -2.95, -0.35, 'telefono', t, 0, 'serio');
    else if (salen) g.pon('farolero', { ...TOMAS, farol: true }, 1.35, -2.75, -0.9, 'senala', t, 0, 'miedo');
    if (t > 11.4) {
      const k = Math.min(1, (t - 11.4) / 4),
        q = suave((t - 16.6) / 0.6);
      w.place('bruno', [-2.0, -4.1 + q * 0.5, (Math.PI / 2) * (1 - q), q ? 'loom' : 'show']);
      const c = w.chars.bruno;
      if (c) {
        c.root.position.x += k < 1 ? w.pasos(c, k * 2.25, 2.25) : 2.25;
        c.near = q * 0.6;
      }
    }
  },
  (w, t, g) => {
    // Tomás entra con el farol y se queda delante de ellos; se giran de uno en uno, el farol se apaga y ya no está
    const k = Math.min(1, t / 3.2),
      sin = t > 17.4;
    apaga(w, t, 17, 18.2);
    tomas(w, t, [
      [0, [-0.3, 1.8, 0.1], [0, 1.1, -3], 50, [0, 1.65, -0.1], [0, 1.15, -3], 42],
      [4, [-0.35, 1.5, -0.1], [0.35, 1.5, -2.0], 26, [-0.25, 1.5, -0.1], [0.35, 1.53, -2.0], 20],
      [7, [0.3, 1.4, -0.3], [-1.0, 1.55, -3.0], 22, [0.2, 1.4, -0.4], [-0.95, 1.6, -3.0], 16],
      [9.2, [-0.2, 1.4, -0.3], [0.1, 1.75, -3.6], 20, [-0.1, 1.4, -0.4], [0.1, 1.78, -3.6], 15],
      [11.4, [-0.4, 1.4, -0.3], [1.1, 1.5, -3.1], 22, [-0.3, 1.4, -0.4], [1.05, 1.55, -3.1], 15],
      [13.6, [-0.3, 1.5, -0.2], [0.35, 1.5, -2.0], 19, [-0.25, 1.5, -0.2], [0.35, 1.53, -2.0], 14],
      [17, [0, 1.7, 0.1], [0.1, 1.1, -3], 44, [0, 1.55, -0.3], [0.1, 1.15, -3], 34],
    ]);
    if (!sin && !(t > 7 && t < 11.4)) g.pon('farolero', { ...TOMAS, farol: true }, 0.75 - 0.4 * k, -1.2 - 0.8 * k, t < 4 ? Math.PI + 0.35 * (1 - k) : (t > 4 && t < 7) || t > 13.6 ? -0.25 : Math.PI, k < 1 ? 'anda' : 'alumbra', t, 0, t > 13.6 ? 'miedo' : 'triste');
    RECUERDOS[4].pon.forEach(([n, [x, z, r]], i) => {
      const a = suave((t - 7.4 - i * 2.2) / 1);
      w.place(n, [x, z, r + Math.PI * (1 - a), a > 0.9 ? 'loom' : 'tilt']);
      if (a > 0 && a < 1 && w.chars[n]) w.pasos(w.chars[n], a * 0.6, 0.6);
    });
  },
];

// Los cuatro finales: salen todos o no, y qué haces con la llave. [título, sala, muñecos, rótulos, lo que se ve]
export const FINALES = [
  {
    t: 'Las seis', sala: 'reef', dura: 19,
    rotulos: [[0, 'Le devuelves la llave. Tomás la mira un rato.'], [3.6, '«Papá, que son las seis.»', 'luc_1'], [7, 'Ya no hay a quién buscar.'], [10.4, 'Pingo termina la canción solo.'], [14.6, 'Esta vez sí dieron las seis.']],
    ve(w, t, g) {
      const va = suave((t - 7) / 3) * 2.6;
      tomas(w, t, [
        [0, [-0.3, 1.6, -0.3], [0.45, 1.45, -2.5], 26, [-0.2, 1.55, -0.4], [0.45, 1.48, -2.5], 19],
        [3.6, [0.4, 1.5, -0.2], [0.75, 1.4, -2.5], 36, [0.3, 1.5, -0.3], [0.75, 1.42, -2.5], 29],
        [7, [-0.3, 1.9, 0.1], [0.5, 1.1, -3.4], 50, [-0.2, 2.0, 0.1], [0.6, 1.1, -3.4], 54],
        [10.4, [0.2, 1.5, -0.6], [0, 1.65, -4.3], 24, [0, 1.5, -0.8], [0, 1.68, -4.3], 17],
        [14.6, [0, 1.9, -0.2], [0, 1.1, -4], 40, [0, 2.1, 0.3], [0, 1.1, -4], 54, 0.02],
      ]);
      w.place('tiko', [0, -4.4, t < 14.6 ? Math.sin(t * 1.5) * 0.2 : 0, t < 14.6 ? 'show' : 'tilt', 0.3]);
      if (w.chars.tiko) w.chars.tiko.singing = t < 14.4;
      for (const [k, x, r] of [['bruno', -1.35, 0.5], ['otto', 1.3, -0.5]]) t > 7 && w.place(k, [x, -3.75, r, 'tilt']);
      if (t < 10.4) g.pon('viejo', VIEJO, 0.45 + va, -2.5, va > 0 && va < 2.6 ? Math.PI / 2 : t < 3.6 ? -0.15 : 0.9, va > 0 ? 'anda' : 'quieto', t, 0, t < 3.6 ? 'triste' : 'alegre');
      if (t > 3.6 && t < 10.4) g.pon('lucia2', { ...LUCIA, dib: 0, alto: 1.5, peinado: 'melena', camisa: '#4a5a6a' }, 1.15 + va, -2.55, va > 0 ? Math.PI / 2 : -0.8, va > 0 ? 'anda' : 'quieto', t, 0, 'alegre');
      apaga(w, t, 14.4, 15);
    },
  },
  {
    t: 'La función de las nueve', sala: 'stage', dura: 18,
    rotulos: [[0, 'Te quedas la llave. Pero no para vigilarlos.'], [3.8, 'A las nueve se encienden las luces.'], [7.4, 'Cantan como el primer día.'], [10.8, 'Y los niños vuelven porque quieren.'], [14.4, 'Alguien tiene que darles cuerda.']],
    ve(w, t, g) {
      const on = t > 3.8;
      tomas(w, t, [
        [0, [0.3, 1.5, -0.2], [0.9, 1.5, -2.2], 24, [0.4, 1.5, -0.3], [0.9, 1.53, -2.2], 18],
        [3.8, [0, 1.6, -0.3], [0, 1.6, -3.5], 38, [0, 1.9, 0], [0, 1.5, -3.4], 50],
        [7.4, [-0.7, 1.7, -0.6], [-0.2, 2.0, -3.7], 26, [0.6, 1.7, -0.6], [0.2, 2.0, -3.7], 26],
        [10.8, [0.2, 1.1, -0.4], [-0.4, 1.0, -2.2], 30, [-0.1, 1.1, -0.4], [-0.4, 1.05, -2.2], 24],
        [14.4, [0, 1.9, 0], [0, 1.45, -3.2], 48, [0.1, 2.1, 0.3], [0, 1.4, -3.2], 56],
      ]);
      for (const [k, [x, z, r, , y]] of RECUERDOS[0].pon) {
        const s = on ? Math.sin(t * 3.6 + x) : 0;
        w.place(k, [x, z, r + s * 0.18, on ? 'show' : 'tilt', y + Math.abs(s) * 0.03]);
        if (w.chars[k]) w.chars[k].singing = on;
      }
      if (on) NINOS.forEach((n, i) => g.pon('n' + i, n, -1.5 + i * 0.7, -2.05 - (i % 2) * 0.35, t > 10.8 && t < 14.4 && i < 3 ? 0.3 : Math.PI, i % 2 ? 'aplaude' : 'salta', t));
      g.pon('farolero', { ...TOMAS, farol: true }, on ? 1.95 : 0.9, -2.25, on ? -2.5 : -0.2, 'quieto', t, 0, 'alegre');
      apaga(w, t, 3.4, 3.9);
    },
  },
  {
    t: 'Falta uno', sala: 'dining', dura: 18, oscuro: true,
    rotulos: [[0, 'Dejas la llave sobre la mesa y te vas.'], [3.6, 'Detrás de ti, Berta vuelve a contar.'], [5.6, '«Uno.»', 'bta_0'], [7.2, '«Dos.»', 'bta_1'], [8.6, '«Tres.»', 'bta_2'], [10, '«Falta uno.» Siempre le falta uno.', 'bta_3'], [13.4, 'Esa noche, en tu casa, suena una cajita de música.']],
    ve(w, t, g) {
      const va = Math.min(1, t / 6);
      tomas(w, t, [
        [0, [-0.3, 1.7, 0], [0.5, 1.1, -3], 44, [-0.2, 1.6, -0.2], [0.8, 1.1, -3], 36],
        [3.6, [0.2, 1.3, -0.3], [-0.6, 1.5, -4.3], 30, [0.1, 1.3, -0.4], [-0.4, 1.6, -4.2], 22],
        [7, [0, 0.8, -0.3], [-0.8, 0.7, -2.4], 20, [0, 0.8, -0.3], [-0.8, 0.72, -2.4], 15],
        [10, [0, 1.3, -0.2], [0, 1.65, -3], 24, [0, 1.3, -0.4], [0, 1.72, -2.9], 13, 0.06],
        [13.4, [0, 1.6, 0.2], [0, 1.2, -4], 46, [0, 1.6, -0.6], [0, 1.2, -4], 34],
      ]);
      if (t < 6) g.pon('farolero', { ...TOMAS, farol: true }, 0.4 + va * 1.9, -2.6, Math.PI / 2, 'anda', t, 0, 'triste');
      if (t > 3.4 && t < 13.4) w.place('bruno', t < 10 ? [-0.5, -4.2, 0.2 + Math.sin(t * 1.3) * 0.4, 'loom'] : [0, -3.0, 0, 'loom']);
      if (t > 10 && w.chars.bruno) w.chars.bruno.near = 0.5;
      if (t > 7 && t < 10) g.pon('n0', NINOS[1], -0.8, -2.4, 0.2, 'encoge', t);
      if (t > 13.4) for (const [k, x] of [['tima', -1.1], ['otto', 1.1], ['bruno', 0]]) w.place(k, [x, -4.1, -x * 0.15, 'loom']);
      apaga(w, t, 9.7, 10.2);
      apaga(w, t, 13.1, 13.6);
      apaga(w, t, 17, 19);
    },
  },
  {
    t: 'El siguiente turno', sala: 'taller', dura: 18, oscuro: true,
    rotulos: [[0, 'Te quedas la llave. Hay alguien a quien buscar.'], [3.6, 'Solo hasta las seis, piensas.'], [6.8, 'El toro te oye respirar.'], [9.4, 'La cabra ya te conoce.'], [12, 'La gorra te queda bien.'], [15, 'Nunca dan las seis.']],
    ve(w, t, g) {
      tomas(w, t, [
        [0, [-0.3, 1.8, 0.1], [0, 1.1, -3], 50, [0, 1.65, -0.1], [0, 1.15, -3], 42],
        [3.6, [-0.35, 1.5, -0.1], [0.35, 1.5, -2], 26, [-0.25, 1.5, -0.1], [0.35, 1.53, -2], 20],
        [6.8, [0.3, 1.4, -0.3], [-1, 1.55, -3], 22, [0.2, 1.4, -0.4], [-0.95, 1.6, -3], 16],
        [9.4, [-0.2, 1.4, -0.3], [0.1, 1.75, -3.6], 20, [-0.1, 1.4, -0.4], [0.1, 1.78, -3.6], 15],
        [12, [-0.3, 1.5, -0.2], [0.35, 1.55, -2], 17, [-0.25, 1.5, -0.2], [0.35, 1.57, -2], 12, 0.03],
        [15, [0, 1.7, 0.1], [0.1, 1.1, -3], 44, [0, 1.5, -0.4], [0.1, 1.2, -3], 30],
      ]);
      if (t < 6.8 || t > 12) g.pon('farolero', { ...TOMAS, pelo: t > 12 ? '#b9b4ac' : '#2a1c12', farol: true }, 0.35, -2, t < 3.6 || t > 15 ? Math.PI : -0.25, t > 12 ? 'quieto' : 'alumbra', t, 0, t > 12 ? 'triste' : 'serio');
      RECUERDOS[4].pon.forEach(([n, [x, z, r]], i) => w.place(n, [x, z, t > 6.4 + i * 1.5 ? r : r + Math.PI, t > 6.4 + i * 1.5 ? 'loom' : 'tilt']));
      apaga(w, t, 11.7, 12.2);
      apaga(w, t, 17, 19);
    },
  },
];

// los cuatro dibujos de cera de la pared, del primero al último
export function dibujo(n) {
  const c = document.createElement('canvas');
  c.width = 220;
  c.height = 170;
  const g = c.getContext('2d');
  g.fillStyle = '#d9cfb4';
  g.fillRect(0, 0, 220, 170);
  g.lineCap = 'round';
  const cera = (col, a, ...L) => {
    g.strokeStyle = col;
    for (let k = 0; k < 3; k++) {
      g.lineWidth = a * (0.5 + Math.random() * 0.6);
      g.beginPath();
      L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + Math.random() * 3, y + Math.random() * 3));
      g.stroke();
    }
  };
  const bola = (col, x, y, r) => cera(col, 5, ...Array.from({ length: 13 }, (_, i) => [x + Math.cos(i * 0.53) * r, y + Math.sin(i * 0.53) * r]));
  const nino = (x, y, col) => {
    bola(col, x, y, 9);
    cera(col, 5, [x, y + 10], [x, y + 34], [x - 9, y + 50]);
    cera(col, 5, [x, y + 34], [x + 9, y + 50]);
    cera(col, 5, [x - 15, y + 14], [x, y + 20], [x + 15, y + 12]);
  };
  const risco = (x, y, brazo, oreja, cabeza = true) => {
    const q = '#8a6a34';
    if (cabeza) {
      bola(q, x, y, 20);
      cera(q, 6, [x - 14, y - 14], [x - 20, y - 36], [x - 3, y - 19]);
      if (oreja) cera(q, 6, [x + 14, y - 14], [x + 20, y - 36], [x + 3, y - 19]);
      cera('#a8181c', 5, [x - 11, y + 6], [x - 4, y + 12], [x + 5, y + 12], [x + 12, y + 5]);
      g.fillStyle = '#111';
      for (const s of [-7, 7]) g.fillRect(x + s - 2, y - 6, 5, 6);
    }
    cera(q, 9, [x, y + 22], [x, y + 62]);
    cera(q, 7, [x, y + 62], [x - 13, y + 92]);
    cera(q, 7, [x, y + 62], [x + 13, y + 92]);
    cera(q, 7, [x, y + 32], [x - 30, y + 46]);
    if (brazo) cera(q, 7, [x, y + 32], [x + 30, y + 46]);
  };
  cera('#3a7a3a', 5, [6, 158], [214, 157]);
  if (n === 0) {
    risco(110, 52, true, true);
    nino(34, 96, '#1c5f9a');
    nino(188, 98, '#a8181c');
    for (let i = 0; i < 6; i++) bola(['#c9a23a', '#a8181c', '#1c5f9a'][i % 3], 18 + i * 37, 15, 6);
  } else if (n === 1) {
    risco(95, 52, true, false);
    nino(160, 88, '#a8181c');
    nino(192, 92, '#1c5f9a');
    cera('#333', 4, [128, 98], [146, 102]);
  } else if (n === 2) {
    risco(72, 56, false, false, true);
    cera('#8a6a34', 8, [140, 148], [176, 142]);
    cera('#8a6a34', 7, [186, 146], [196, 126], [206, 147]);
    for (let i = 0; i < 9; i++) cera('#a8181c', 5, [100 + i * 3, 86 + i * 7], [103 + i * 4, 92 + i * 7]);
  } else {
    cera('#333', 6, [60, 155], [60, 30], [160, 30], [160, 155]);
    for (let i = 0; i < 26; i++) cera('#222', 7, [66 + Math.random() * 88, 38 + Math.random() * 110], [66 + Math.random() * 88, 38 + Math.random() * 110]);
    g.fillStyle = '#ffd23a';
    g.fillRect(98, 84, 8, 6);
    g.fillRect(118, 84, 8, 6);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function huella() {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  for (const [x, y, a, b] of [[24, 30, 8, 11], [12, 13, 4, 8], [24, 9, 4, 8], [36, 13, 4, 8]]) {
    g.beginPath();
    g.ellipse(x, y, a, b, (x - 24) * 0.03, 0, 7);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}

// d: { world, capa, hechos, elegir(n, voz), acabado(n), salir(), click() }
export function historia(d) {
  const { world, capa } = d;
  let raf = 0,
    cada = null,
    tareas = [],
    ant = 0,
    quieta = false;
  const gente = elenco(world.scene, world.loader, world.base + 'gente.glb');
  const mano = brazos(world.scene, world.cam, world.loader, world.base + 'manos.glb', capa);
  // la boca va con la voz que suena, si es la suya
  gente.voz = (id) => {
    const q = d.nivel?.();
    if (!q) return null;
    const de = /^voz_luc/.test(q.n) ? /^lucia/ : /^voz_nin/.test(q.n) ? /^n\d/ : /^voz_t\d/.test(q.n) ? /^(tomas|farolero|viejo)/ : null;
    return de?.test(id) ? q.v : null;
  };
  // todos miran de reojo al muñeco que tienen más cerca
  const aQuien = new THREE.Vector3();
  gente.mira = (x, z) => {
    let mejor = null,
      d0 = 16;
    for (const c of Object.values(world.chars)) {
      if (!(world.t - c.puestoT < 0.25)) continue;
      const d = (c.root.position.x - x) ** 2 + (c.root.position.z - z) ** 2;
      if (d < d0) (d0 = d), (mejor = c);
    }
    return mejor ? aQuien.set(mejor.root.position.x, mejor.root.position.y + 1.55, mejor.root.position.z) : null;
  };
  if (window.__noche) window.__noche.hist = { gente, mano, luz: (x, y) => ((lx = x), (ly = y)), ESCENAS, FINALES, i: 0, anda: (dt) => cada?.(dt), final: () => (epilogo(), juego(-1, EPI)), juega: (i, parte) => (abrir(i), para(), (RECUERDOS[i].parte = parte), juego(i, RECUERDOS[i])) }; // para las fotos de prueba
  // todo el tiempo de la historia pasa por aquí: así la pausa lo para entero
  const pasa = (ahora) => {
    raf = requestAnimationFrame(pasa);
    const dt = Math.max(0, Math.min(0.1, (ahora - ant) / 1000));
    ant = ahora;
    if (quieta || document.hidden) return;
    for (const q of [...tareas]) {
      if (!tareas.includes(q) || (q.t -= dt) > 0) continue;
      tareas = tareas.filter((z) => z !== q);
      q.f();
    }
    cada?.(dt);
    mano.anda(dt, lx || capa.clientWidth / 2, ly || capa.clientHeight / 3);
  };
  const luego = (f, ms) => tareas.push({ f, t: ms / 1000 });
  const bucle = (f) => (cada = f);
  raf = requestAnimationFrame(pasa);
  let extra = null; // lo que se ha puesto en la sala para buscar
  const quitaExtra = () => {
    if (!extra) return;
    extra.removeFromParent();
    suelta(extra);
    extra = null;
  };
  const q = (s) => capa.querySelector(s);
  // en los juegos de suelo el encargo se aparta cuando ya ha dado tiempo a leerlo
  if (typeof MutationObserver === 'function' && q('p')) {
    let dicho = '',
      reloj = 0;
    new MutationObserver(() => {
      const t = q('p').textContent;
      if (t === dicho) return;
      dicho = t;
      capa.classList.remove('leido');
      clearTimeout(reloj);
      reloj = setTimeout(() => capa.classList.add('leido'), 2400 + t.length * 55);
    }).observe(q('p'), { childList: true, characterData: true, subtree: true });
  }
  const boton = (texto, fn, main) => {
    const b = document.createElement('button');
    b.className = main ? 'btn main' : 'btn';
    b.textContent = texto;
    b.onclick = () => {
      d.click();
      fn();
    };
    return b;
  };
  let limpia = null,
    lx = 0,
    ly = 0;
  const pulsa = new Set();
  const FL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const tecla = (e) => {
    if (quieta || !FL[e.key] || !capa.classList.contains('busca')) return;
    e.preventDefault();
    e.type === 'keydown' ? pulsa.add(e.key) : pulsa.delete(e.key);
  };
  addEventListener('keydown', tecla);
  addEventListener('keyup', tecla);
  // la luz sigue al dedo o al ratón; también se lleva con las flechas o la palanca derecha
  function enLuz() {
    lx ||= capa.clientWidth / 2;
    ly ||= capa.clientHeight / 3;
    d.luz = () => ({ x: lx, y: ly });
    capa.onpointermove = capa.onpointerdown = (e) => {
      lx = e.clientX;
      ly = e.clientY;
    };
  }
  function mueveLuz(dt) {
    world.filo = 1.6; // buscando o jugando: un filo de luz fría recorta a cada uno, aunque la sala esté a oscuras
    const g = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected);
    let x = Math.abs(g?.axes[2] || 0) > 0.15 ? g.axes[2] : 0,
      y = Math.abs(g?.axes[3] || 0) > 0.15 ? g.axes[3] : 0;
    for (const k of pulsa) {
      x += FL[k][0];
      y += FL[k][1];
    }
    const V = capa.clientWidth * 0.55 * dt;
    lx = Math.max(0, Math.min(capa.clientWidth, lx + x * V));
    ly = Math.max(0, Math.min(capa.clientHeight, ly + y * V));
    capa.style.setProperty('--lx', lx + 'px');
    capa.style.setProperty('--ly', ly + 'px');
    if (capa.classList.contains('busca')) world.haz = [(lx / capa.clientWidth) * 2 - 1, 1 - (ly / capa.clientHeight) * 2];
  }
  let asustando = false,
    ofrece = null;
  const para = () => {
    mano.enciende(false);
    asustando = false;
    ofrece = null;
    cada = null;
    tareas = [];
    world.plano = null;
    gente.limpia();
    quitaExtra();
    limpia?.();
    limpia = null;
    capa.querySelector('.r-mira')?.remove();
    capa.classList.remove('fogonazo', 'escena');
  };
  const salir = () => {
    para();
    cancelAnimationFrame(raf);
    mano.fin();
    gente.fin();
    capa.querySelector('.r-pausa')?.remove();
    capa.querySelector('.r-para')?.remove();
    removeEventListener('keydown', tecla);
    removeEventListener('keyup', tecla);
    d.salir();
  };
  function lista() {
    para();
    const hechos = d.hechos();
    capa.classList.remove('busca');
    capa.classList.add('lista');
    q('.r-puntos').replaceChildren();
    q('h2').textContent = 'Modo historia';
    q('p').textContent = 'Cinco recuerdos de Tomás. Mira, toca lo que veas y escucha.';
    const carta = (n, texto, abierta, hecha, fn) => {
      const b = boton('', fn),
        im = new Image(),
        t = document.createElement('span');
      b.className = 'r-carta' + (hecha ? ' hecha' : '');
      im.src = `assets/rec_${n}.webp`;
      im.alt = '';
      t.textContent = texto;
      b.append(im, t);
      b.disabled = !abierta;
      return b;
    };
    const F = d.finales().length;
    q('.r-acc').replaceChildren(
      ...RECUERDOS.map((r, i) => carta(i + 1, `${i + 1}. ${r.t}${hechos.includes(i + 1) ? ' ✓' : ''}`, !i || hechos.includes(i), hechos.includes(i + 1), () => abrir(i))),
      carta(6, hechos.includes(5) ? `Las nueve en punto. Finales: ${F} de ${FINALES.length}` : 'El final', hechos.includes(5), F === FINALES.length, epilogo),
      boton('Volver', salir),
    );
  }
  // el rótulo que toca y, si es de otro, su voz
  const rotula = (L, t) => {
    const [, dice, voz] = L.filter((x) => t >= x[0]).at(-1);
    if (q('p').textContent === dice) return;
    q('p').textContent = dice;
    if (voz) d.dice(voz);
  };
  function abrir(i) {
    const r = RECUERDOS[i],
      vistas = new Set();
    r.parte = 1;
    capa.classList.remove('lista');
    world.setDecay(r.nuevos ? 0 : 0.3);
    if (window.__noche?.hist) window.__noche.hist.i = i;
    world.hideAll();
    world.setView(r.sala, true);
    for (const [k, s] of r.pon) world.chars[k] && world.place(k, s);
    world.on = { C: true };
    world.fx.stat = 0.6;
    d.elegir(i + 1, true);
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    q('h2').textContent = r.t;
    capa.classList.add('escena');
    q('p').textContent = r.rotulos[0][1];
    q('.r-acc').replaceChildren(boton('Saltar', () => busca(i, r, vistas), true));
    // primero se ve lo que pasó; luego se va la luz y te toca buscar
    let t = 0;
    bucle((dt) => {
      t += dt;
      rotula(r.rotulos, t);
      world.hideAll();
      gente.limpia();
      ESCENAS[i](world, t, gente);
      if (t > DURA[i]) busca(i, r, vistas);
    });
  }
  // a oscuras: la linterna va donde está el dedo y las cosas solo aparecen si las alumbras. Cada recuerdo se busca de otra manera
  function busca(i, r, vistas) {
    para();
    d.crujido();
    world.hideAll();
    for (const [k, s] of r.pon) world.chars[k] && world.place(k, s);
    for (const c of Object.values(world.chars)) c.singing = false;
    world.fx.stat = 1;
    capa.classList.add('busca');
    enLuz();
    mano.enciende(true);
    const dice = r.busca || 'Está a oscuras. Alumbra con el dedo, el ratón o las flechas y toca lo que encuentres.';
    q('p').textContent = dice;
    q('.r-acc').replaceChildren(boton('Salir', lista));
    const cual = r.modo === 'sigilo' ? -1 : 1 + Math.floor(Math.random() * r.c.length); // no se sabe en cuál salta el susto
    const rota = (t) => {
      para();
      capa.classList.remove('busca');
      q('.r-puntos').replaceChildren();
      world.fx.stat = 1.5;
      d.susto();
      q('p').textContent = t;
      q('.r-acc').replaceChildren(boton('Volver a intentarlo', () => busca(i, r, new Set()), true), boton('Salir', lista));
    };
    const puntos = r.c.map(([x, y, z, nombre, texto, voz], k) => {
      const b = document.createElement('button');
      b.className = 'r-punto' + (r.modo === 'dibujos' ? ' marco' : '');
      b.textContent = r.modo === 'dibujos' ? '' : nombre;
      b.setAttribute('aria-label', nombre);
      b.onclick = () => {
        if (+b.style.opacity < 0.55 && !vistas.has(k)) return; // a oscuras no vale
        d.click();
        const nueva = !vistas.has(k);
        if (nueva && r.modo === 'dibujos' && k !== vistas.size) {
          // ese no iba ahora: se borra lo hecho y Risco levanta la cabeza
          vistas.clear();
          puntos.forEach((p) => p.b.classList.remove('visto'));
          d.crujido();
          world.fx.stat = 1;
          world.brown(0.6);
          q('p').textContent = 'Así no pasó. Empieza otra vez por el principio.';
          if (M) M.fallo();
          return;
        }
        vistas.add(k);
        if (nueva && vistas.size === cual) susto(r);
        b.classList.add('visto');
        q('p').textContent = texto;
        if (voz !== undefined || r.modo !== 'dibujos') d.voz(i + 1, voz ?? k + 1);
        if (nueva) M?.vista?.(k);
        if (vistas.size === r.c.length) {
          M = null; // ya está todo: que se pueda escuchar en paz
          capa.querySelector('.r-mira')?.remove();
          ofrece = () => q('.r-acc').replaceChildren(boton(r.acc, () => juego(i, r), true), boton('Salir', lista));
          if (!asustando) ofrece(); // con el susto a medias, el botón espera a que acabe
        }
      };
      return { b, x, y, z };
    });
    q('.r-puntos').replaceChildren(...puntos.map((p) => p.b));
    let M = MODOS[r.modo]?.({ r, puntos, vistas, rota, dice }) || null;
    bucle((dt) => {
      mueveLuz(dt);
      puntos.forEach((p, k) => {
        const s = proy(p.x, p.y, p.z),
          ancho = capa.clientWidth;
        const x = Math.max(60, Math.min(ancho - 60, s.x)),
          y = Math.max(60, Math.min(suelo(), s.y));
        p.b.style.left = x + 'px';
        p.b.style.top = y + 'px';
        const calla = r.modo === 'huellas' && k > vistas.size; // las huellas llevan a la primera que falte
        p.b.hidden = calla;
        const cerca = p.b.classList.contains('visto') ? 1 : Math.max(0, Math.min(1, (170 - Math.hypot(x - lx, y - ly)) / 80));
        p.b.style.opacity = document.activeElement === p.b ? 1 : cerca;
      });
      if (!asustando) M?.frame(dt);
    });
  }
  const MODOS = {
    // pisadas mojadas de un sitio a otro: se encienden al pasar la luz
    huellas: ({ r, vistas }) => {
      extra = new THREE.Group();
      world.scene.add(extra);
      world.plano = [0, 0.05, -0.1, 0, -0.27]; // la vista baja hasta el suelo, que es donde está la pista
      const mapa = huella(),
        L = [];
      let de = [-2.5, -2.55];
      r.c.forEach(([x, , z], k) => {
        const hasta = k === 2 ? [0, -3.35] : [x * 0.86, Math.min(-2.62, z + 0.3)],
          n = Math.round(Math.hypot(hasta[0] - de[0], hasta[1] - de[1]) / 0.26),
          a = Math.atan2(hasta[0] - de[0], -(hasta[1] - de[1]));
        for (let j = 1; j < n; j++) {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.27), new THREE.MeshBasicMaterial({ map: mapa, color: '#a8e6ff', transparent: true, depthWrite: false, opacity: 0 }));
          const s = (j % 2 ? 1 : -1) * 0.11;
          m.position.set(de[0] + ((hasta[0] - de[0]) * j) / n + Math.cos(a) * s, 0.015, de[1] + ((hasta[1] - de[1]) * j) / n + Math.sin(a) * s);
          m.rotation.set(-Math.PI / 2, 0, -a);
          extra.add(m);
          L.push({ m, k });
        }
        de = hasta;
      });
      return {
        frame(dt) {
          for (const { m, k } of L) {
            const p = proy(...m.position),
              luz = Math.max(0, 1 - Math.hypot(p.x - lx, p.y - ly) / 190);
            const op = k > vistas.size ? 0 : k < vistas.size ? 0.12 : 0.3 + luz * 0.7;
            m.material.opacity += (op - m.material.opacity) * Math.min(1, dt * 8);
          }
        },
      };
    },
    // los dibujos están clavados en la pared; con cada fallo Risco se incorpora un poco
    dibujos: ({ r, rota }) => {
      extra = new THREE.Group();
      world.scene.add(extra);
      r.c.forEach(([x, y, z], k) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.48), new THREE.MeshStandardMaterial({ map: dibujo(k), roughness: 0.95 }));
        m.position.set(x, y, z);
        m.rotation.z = [0.06, -0.09, 0.05, -0.04][k];
        extra.add(m);
      });
      let fallos = 0;
      return {
        fallo() {
          if (++fallos === 3) return rota('Risco se ha acordado de todo a la vez.');
          world.place('risco', [0.1, -2.9 + fallos * 0.3, 0, fallos > 1 ? 'ante_risco' : 'loom', 0]);
        },
        frame() {},
      };
    },
    // Berta pasea a oscuras entre las mesas: si la luz le da, te ve
    sigilo: ({ r, rota, dice }) => {
      let x = -2.4,
        l = 1,
        ve = 0,
        cerca = 0,
        t = 0;
      return {
        frame(dt) {
          t += dt;
          const z = -4.3 + cerca * 0.95;
          const p = proy(x, 1.35, z),
            da = Math.hypot(p.x - lx, (p.y - ly) * 0.7) < 135;
          ve = Math.max(0, Math.min(1, ve + (da ? dt / 0.75 : -dt * 0.9)));
          if (!da && ve < 0.1) {
            x += l * dt * 0.62;
            if (Math.abs(x) > 2.5) l = -Math.sign(x);
          }
          if (Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6) && !da) d.paso(x / 2.5);
          world.place('bruno', [x, z, ve > 0.2 ? Math.atan2(-x, -z) : (l * Math.PI) / 2, ve > 0.2 ? 'loom' : 'show']);
          const c = world.chars.bruno;
          if (c) {
            c.near = ve;
            if (ve <= 0.2) world.pasos(c, (t * 0.62) % 2.4, 2.4);
          }
          if (da && ve > 0.25) q('p').textContent = 'Te está viendo. Aparta la luz.';
          else if (q('p').textContent === 'Te está viendo. Aparta la luz.') q('p').textContent = dice;
          if (ve >= 1) {
            ve = 0;
            cerca++;
            world.fx.stat = 1;
            d.crujido();
            if (cerca === 3) {
              d.grito('bruno');
              rota('Berta te ha contado. Ya no falta nadie.');
              world.place('bruno', [0, -1.25, 0, 'lunge', -0.25]);
              return;
            }
            x = -Math.sign(lx - capa.clientWidth / 2 || 1) * 2.4;
            l = -Math.sign(x);
            q('p').textContent = cerca === 1 ? 'Ha venido hacia la luz. Ahora está más cerca.' : 'Está muy cerca. Otra vez y te encuentra.';
          }
        },
      };
    },
    // unos ojos se asoman en lo oscuro: o los alumbras a tiempo o vuelta a empezar
    ojos: ({ rota }) => {
      const ojos = document.createElement('div');
      ojos.className = 'r-mira';
      ojos.hidden = true;
      ojos.innerHTML = '<i></i><i></i>';
      capa.append(ojos);
      let reloj = 0,
        queda = 4,
        luz = 0;
      const PLAZO = 2.9;
      return {
        frame(dt) {
          reloj += dt;
          if (ojos.hidden) {
            if (reloj < queda) return;
            reloj = luz = 0;
            ojos.hidden = false;
            ojos.style.left = 12 + Math.random() * 76 + '%';
            ojos.style.top = 16 + Math.random() * 38 + '%';
            d.crujido();
            q('p').textContent = 'Algo te mira. Alúmbralo antes de que se acerque.';
            return;
          }
          ojos.style.setProperty('--k', 1 + reloj / PLAZO);
          const b = ojos.getBoundingClientRect();
          if (Math.hypot(b.left + b.width / 2 - lx, b.top + b.height / 2 - ly) < 95) luz += dt;
          if (luz >= 0.7) {
            ojos.hidden = true;
            reloj = 0;
            queda = 3.4 + Math.random() * 4;
            q('p').textContent = 'Se ha ido. Sigue buscando.';
          } else if (reloj >= PLAZO) rota('Te ha alcanzado. El recuerdo se ha roto.');
        },
      };
    },
  };
  // a mitad del recuerdo se va la luz y alguien aparece pegado a la cara
  function susto(r) {
    asustando = true;
    luego(() => {
      const [n, s] = r.pon.length ? r.pon[Math.floor(Math.random() * r.pon.length)] : ['bruno', [0, -3, 0, 'loom', 0]];
      const modo = (susto.n = ((susto.n ?? Math.floor(Math.random() * 3)) + 1) % 3),
        lado = Math.random() < 0.5 ? 1 : -1,
        pon = (x, z, tuerce = 0, pose = 'lunge') => {
          world.hideAll();
          if (!world.chars[n]) return;
          world.place(n, [x, z, -x * 0.5, pose, -0.25]);
          world.chars[n].root.rotation.z = tuerce;
        };
      capa.classList.add('fogonazo');
      d.crujido();
      // en uno de cada tres se acerca a parpadeos antes de echarse encima
      if (modo === 2)
        [[150, -3.2], [330, -2.3]].forEach(([ms, z]) => {
          luego(() => (pon(lado * 0.4, z, 0, 'loom'), capa.classList.remove('fogonazo', 'busca')), ms);
          luego(() => (capa.classList.add('fogonazo'), d.crujido()), ms + 110);
        });
      luego(() => {
        if (modo === 1) pon(lado * 0.55, -1.35, lado * 0.75); // asoma torcido por un lado
        else pon(0, -1.25);
        capa.classList.remove('fogonazo', 'busca');
        world.fx.stat = 1.3;
        d.susto();
        luego(() => {
          world.hideAll();
          for (const [m, q2] of r.pon) world.chars[m] && world.place(m, q2);
          capa.classList.add('busca');
          asustando = false;
          ofrece?.();
        }, 750);
      }, 700);
    }, 2600);
  }
  // cada recuerdo acaba con un juego distinto (juegos.js)
  function hecho(i) {
    world.fx.stat = 1.4;
    capa.classList.add('fogonazo');
    luego(() => {
      capa.classList.remove('fogonazo');
      for (const [n, q2] of RECUERDOS[i].pon) world.chars[n] && world.place(n, q2);
      fin(i);
    }, 900);
  }
  const proy = (x, y, z) => {
    v.set(x, y, z).project(world.cam);
    return { x: ((v.x + 1) / 2) * capa.clientWidth, y: ((1 - v.y) / 2) * capa.clientHeight };
  };
  // hasta dónde llega lo que se ve por encima del texto
  const suelo = () => q('.r-caja').offsetTop - 30;
  function juego(i, r) {
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    enLuz();
    mano.enciende(r.juego !== 'salon'); // allí se ve al guarda entero: la mano propia sobra
    let vivo = true,
      encargo = '';
    const cosas3 = []; // lo que se toca en la propia sala: [botón, dónde está ahora]
    const acaba = () => {
      vivo = false;
      mano.enciende(false);
      cada = null;
      J?.fin();
      limpia = null;
      q('.r-puntos').replaceChildren();
    };
    const c = {
      // un botón puesto encima de la cosa: se toca la mesa, el vaso o la cadena, no un letrero. sitio() devuelve null si ahora no toca
      situa: (b, sitio) => {
        b.className = 'r-cosa' + (b.classList.contains('main') ? ' main' : '');
        b.style.opacity = 0;
        q('.r-puntos').append(b);
        cosas3.push([b, sitio]);
        return b;
      },
      world, d, r, capa, proy, gente, suelo, luz: d.luz, pausado: () => quieta,
      texto: (t) => ((encargo ||= t), (q('p').textContent = t)),
      pista: (t) => (encargo = t), // lo que cuenta el botón «?»: la explicación entera
      caja: (t, ...cosas) => {
        q('p').textContent = t;
        if (t) encargo = t;
        const otra = boton('?', () => {
          q('p').textContent = '';
          requestAnimationFrame(() => (q('p').textContent = encargo));
        });
        otra.classList.add('r-otra');
        otra.setAttribute('aria-label', 'Volver a leer lo que hay que hacer');
        q('.r-acc').replaceChildren(...cosas, otra, boton('Salir', lista));
      },
      gana: (x) => vivo && (acaba(), (r.fallos = 0), (r.lento = false), r.gana ? r.gana(x) : hecho(i)),
      ninos: NINOS,
      lucia: LUCIA,
      pierde: (quien, t) => {
        if (!vivo) return;
        acaba();
        r.fallos = (r.fallos || 0) + 1;
        d.susto();
        d.grito(quien);
        world.hideAll();
        world.chars[quien] && world.place(quien, [0, -1.25, 0, 'lunge', -0.25]);
        world.fx.stat = 1.3;
        q('p').textContent = t;
        q('.r-acc').replaceChildren();
        luego(() => {
          world.hideAll();
          for (const [n, q2] of r.pon) world.chars[n] && world.place(n, q2);
          // a la segunda que se pierde se ofrece ayuda: más lento, o seguir con la historia
          const ayuda = [];
          if (r.fallos >= 2 && !r.lento && r.juego !== 'salon') ayuda.push(boton('Más despacio', () => ((r.lento = true), juego(i, r))));
          if (r.fallos >= 2 && !r.gana) ayuda.push(boton('Ver cómo acaba', () => ((r.fallos = 0), (r.lento = false), hecho(i))));
          q('.r-acc').replaceChildren(boton('Volver a intentarlo', () => juego(i, r), true), ...ayuda, boton('Salir', lista));
        }, 1100);
      },
    };
    const J = JUEGOS[r.juego](c);
    limpia = () => J.fin();
    bucle((dt) => {
      mueveLuz(dt);
      if (vivo) J.frame(r.lento ? dt * 0.68 : dt);
      if (vivo)
        for (const [b, sitio] of cosas3) {
          const s = sitio(),
            no = !s || b.disabled || b.hidden;
          b.style.opacity = no ? 0 : 1;
          b.style.pointerEvents = no ? 'none' : 'auto';
          if (!s) continue;
          const p = proy(...s);
          b.style.left = Math.max(62, Math.min(capa.clientWidth - 62, p.x)) + 'px';
          b.style.top = Math.max(74, Math.min(capa.classList.contains('arriba') ? capa.clientHeight - 64 : q('.r-caja').offsetTop - 62, p.y)) + 'px';
        }
    });
  }
  function fin(i) {
    para();
    capa.classList.remove('busca');
    q('.r-puntos').replaceChildren();
    q('p').textContent = RECUERDOS[i].fin;
    d.voz(i + 1, 4);
    d.acabado(i + 1);
    const sig = i + 1 < RECUERDOS.length;
    q('.r-acc').replaceChildren(sig ? boton('Siguiente recuerdo', () => abrir(i + 1), true) : boton('Las nueve en punto', epilogo, true), boton('Todos los recuerdos', lista));
  }
  // el final: la cuerda que Tomás no llegó a dar. Se juega, se elige y acaba de cuatro maneras
  const EPI = {
    juego: 'final',
    pon: [['tiko', [0, -4.3, 0, 'tilt', 0.3]]],
    gana: (salvados) => decide(salvados),
  };
  function epilogo() {
    para();
    world.setDecay(0);
    world.hideAll();
    world.setView('reef', true);
    world.place('tiko', [0, -4.3, 0, 'tilt', 0.3]);
    world.on = { C: true };
    world.fx.stat = 0.6;
    capa.classList.remove('busca', 'lista');
    q('.r-puntos').replaceChildren();
    q('h2').textContent = 'Las nueve en punto';
    q('p').textContent = 'Son las nueve. Los cinco niños siguen escondidos en el recuerdo. Con la canción entera podrán salir. Cuéntalos bien.';
    q('.r-acc').replaceChildren(boton('Dar cuerda a Pingo', () => juego(-1, EPI), true), boton('Salir', lista));
    d.elegir(6);
    world.plano = { de: [0.2, 1.7, -0.1], a: [0, 1.2, -3.8], fov: 46, cae: 0 };
  }
  function decide(salvados) {
    para();
    world.hideAll();
    const todos = salvados === 5;
    d.voz(6, 1);
    q('.r-acc').replaceChildren(boton('Devolverle la llave', () => cierra(todos ? 0 : 2), true), boton('Quedarte la llave', () => cierra(todos ? 1 : 3), true));
    let t = 0;
    bucle((dt) => {
      t += dt;
      world.hideAll();
      gente.limpia();
      tomas(world, t, [[0, [0, 1.6, 0], [0.1, 1.25, -2.9], 40, [0, 1.55, -0.3], [0.1, 1.4, -2.7], 27]]);
      world.place('tiko', [-0.75, -4.2, 0.1, 'show', 0.3]);
      gente.pon('viejo', VIEJO, 0.35, -2.6, -0.1, t > 2.5 ? 'senala' : 'quieto', t, 0, todos ? 'alegre' : 'triste');
      q('p').textContent = t < 2.5 ? (todos ? 'Han salido los cinco, y Lucía con ellos. Tomás los ha contado en la puerta.' : `Lucía ha salido. De los cinco, ${salvados}. Tomás mira el rincón y no dice nada.`) : 'Te tiende la mano. Quiere la llave. ¿Qué haces?';
    });
  }
  function cierra(n) {
    para();
    const F = FINALES[n];
    capa.classList.add('fogonazo');
    d.crujido();
    world.hideAll();
    q('.r-acc').replaceChildren();
    q('p').textContent = '';
    d.final(n + 1);
    luego(() => {
      capa.classList.remove('fogonazo');
      capa.classList.add('escena');
      world.setView(F.sala, true);
      world.setDecay(F.oscuro ? 0.3 : 0);
      let t = 0,
        son = 0,
        dicho = false;
      const nombre = () => {
        q('p').textContent = `Final: ${F.t}. Llevas ${d.finales().length} de ${FINALES.length}.`;
        q('.r-acc').replaceChildren(boton('Terminar', lista, true), boton('Repetir el final', epilogo));
      };
      q('.r-acc').replaceChildren(boton('Saltar', () => (t = F.dura), false));
      bucle((dt) => {
        t += dt;
        if (!dicho && n !== 2 && t > (n ? 3.6 : 6.6) && t < F.dura - 3) (dicho = true), d.voz(6, n + 2);
        if (!F.oscuro && t < F.dura - 2 && (son -= dt) < 0) (son = 0.42), d.nota(Math.floor(t / 0.42) % 18, 0.5);
        world.hideAll();
        gente.limpia();
        F.ve(world, Math.min(t, F.dura), gente);
        if (t >= F.dura) return q('.r-acc .main') || nombre();
        rotula(F.rotulos, t);
      });
    }, 900);
  }
  // pausa: se para todo y se elige; si se cambia de pestaña, también
  function pausa() {
    const P = capa.querySelector('.r-pausa');
    if (P) {
      P.remove();
      quieta = false;
      d.calla(false);
      return;
    }
    if (capa.classList.contains('lista')) return salir();
    quieta = true;
    d.calla(true);
    const n = document.createElement('div');
    n.className = 'r-pausa';
    n.setAttribute('role', 'dialog');
    n.setAttribute('aria-label', 'Pausa');
    const t = document.createElement('h2');
    t.textContent = 'Pausa';
    const sigue = boton('Seguir', pausa, true);
    const fuera = (f) => () => {
      pausa();
      f();
    };
    n.append(t, sigue, boton('Todos los recuerdos', fuera(lista)), boton('Salir al menú', fuera(salir)));
    capa.append(n);
    sigue.focus({ preventScroll: true });
  }
  const para2 = boton('Pausa', pausa);
  para2.className = 'r-para';
  para2.textContent = '';
  para2.setAttribute('aria-label', 'Pausa');
  capa.append(para2);
  lista();
  return { lista, para, pausa, quieta: () => quieta };
}

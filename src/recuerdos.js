// Modo historia de la segunda parte: cinco recuerdos de Tomás. En cada uno se mira una sala a la luz de la linterna,
// y en cada uno se busca de otra manera (modo): a la luz, siguiendo huellas, ordenando dibujos, sin que te vean o vigilando a los demás.
// Cada cosa cuenta un trozo. La voz dice la entrada (CALLS.r1 a r5).
import * as THREE from 'three';
import { JUEGOS } from './juegos.js';
import { elenco, luzucha, suelta } from './gente.js';

// c: cosas que se pueden tocar [x, y, z, nombre, lo que cuenta]; pon: muñecos [nombre, [x, z, giro, postura, altura]]
export const RECUERDOS = [
  {
    t: 'El día que abrimos',
    modo: 'luz',
    rotulos: [[0, '1987. El primer ensayo. Cantaban los tres.'], [4.5, 'Los niños se sabían todas las canciones.'], [8.3, 'A las diez se fue la luz. Solo un momento.'], [10.2, 'Al volver, ya no cantaban. Miraban.']],
    sala: 'stage',
    nuevos: true,
    pon: [['bruno', [0, -3.75, 0, 'show', 0.45]], ['tima', [-1.45, -3.7, 0.25, 'show', 0.45]], ['otto', [1.32, -3.45, -0.25, 'show', 0.45]]],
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
    rotulos: [[0, 'Las nueve de la noche. Pingo sale a saludar.'], [4.2, 'Lucía venía todas las noches.'], [7.6, 'Luego, algunas.'], [10.4, 'Luego, ninguna. Pingo siguió saliendo.']],
    sala: 'reef',
    nuevos: true,
    pon: [['tiko', [0, -4.4, 0, 'show', 0.3]]],
    c: [
      [1.78, 0.85, -2.7, 'La manivela', 'Cada noche, a las nueve, yo le daba cuerda. Si paraba la música, Lucía decía que Pingo se sentía solo.', 2],
      [-2.1, 0.7, -3.3, 'El rincón', 'Puse su rincón lejos del escenario. No le gustaba el ruido.', 3],
      [0, 1.25, -4.4, 'Pingo', 'Pingo fue para mi hija Lucía. Ella eligió el color de la pajarita.', 1],
    ],
    acc: 'Dar cuerda', juego: 'quieto', fin: 'Lucía creció. Pingo siguió esperando las nueve.',
  },
  {
    t: 'Lo que le hicieron a Risco',
    modo: 'dibujos',
    busca: 'Los niños lo dibujaron. Toca los dibujos en el orden en que pasó.',
    rotulos: [[0, 'El último cumpleaños de Risco.'], [3.4, 'Primero le tiraron de una oreja.'], [6.4, 'Luego, de lo demás.'], [10, 'Cuando llegué, ya no se reía.']],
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
    rotulos: [[0, 'Agosto. Una fiesta que se alargó.'], [4.4, 'Saltaron los plomos.'], [6.6, 'Los niños se escondieron.'], [9.2, 'Berta salió a contarlos.']],
    sala: 'dining',
    nuevos: true,
    oscuro: 0.5,
    pon: [],
    c: [
      [-1.1, 0.9, -3.2, 'Una mesa', 'Quedaban niños en el salón. Era una fiesta que se alargó.'],
      [0.9, 2.0, -4.2, 'El reloj', 'Las nueve y cuarto. Yo estaba al teléfono. No había dado cuerda a Pingo.'],
      [0.2, 0.25, -2.6, 'El suelo', 'Saltaron los plomos. Los animales siguieron andando a oscuras, buscando a quién cuidar.'],
    ],
    acc: 'Buscar los plomos', juego: 'salon', fin: 'Los niños salieron. Los animales no han dejado de buscarlos.',
  },
  {
    t: 'La sala de atrás',
    modo: 'ojos',
    rotulos: [[0, 'Cerramos. Alguien tenía que quedarse con ellos.'], [4.2, 'Dije que solo hasta las seis.'], [7.4, 'Los primeros siempre saben cuándo ha entrado alguien.']],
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
  { alto: 1.1, gorro: true, camisa: '#8c2f35', pantalon: '#26344e', pelo: '#3b2415', tira: '#d8a53a' },
  { alto: 1.25, gorro: true, pelo: '#171213', camisa: '#2f6a66', pantalon: '#3c3a34', tira: '#b04a50' },
  { alto: 0.98, gorro: true, camisa: '#b98a34', pantalon: '#4a2c2c', pelo: '#6a4522', tira: '#3f8a86' },
  { alto: 1.18, camisa: '#445a94', pantalon: '#2c2622', pelo: '#20140e', piel: '#7a5340' },
  { alto: 1.05, gorro: true, camisa: '#6d7c4a', pantalon: '#33384e', pelo: '#8a5a2c', tira: '#7a4a9a' },
];
const LUCIA = { alto: 1.02, peinado: 'coletas', camisa: '#b56a2c', pantalon: '#4a2a4a', pelo: '#2a1710', tira: '#d8423a' };
const TOMAS = { alto: 1.74, camisa: '#2f4468', pantalon: '#22283a', pelo: '#4a4038', tira: '#6a2228' };
// la cámara va de un sitio a otro: [segundo, x, y, z, giro, cabeceo]
const plano = (w, t, L) => {
  let i = 0;
  while (i < L.length - 2 && t > L[i + 1][0]) i++;
  const a = L[i],
    b = L[i + 1],
    k = suave((t - a[0]) / (b[0] - a[0]));
  w.plano = [1, 2, 3, 4, 5].map((n) => a[n] + (b[n] - a[n]) * k);
};
const DURA = [13.5, 13.5, 13.5, 13, 12];
// lo que pasó, en unos segundos: (mundo, tiempo, gente)
const ESCENAS = [
  (w, t, g) => {
    // cantan y los niños saltan; se va la luz y al volver ya no cantan: miran a los niños, que se han quedado quietos
    const canta = t < 8.3,
      tras = t > 9.6;
    if (t > 8.3 && t < 9.6) w.brown(0.1);
    plano(w, t, [[0, 0, -0.35, -1.5, 0, 0.1], [4, 0, 0, -0.5, 0, -0.06], [9, 0, 0.1, 0.75, 0, -0.1], [13, 0, -0.1, 0.1, 0, -0.08]]);
    for (const [k, [x, z, r, , y]] of RECUERDOS[0].pon) {
      const s = canta ? Math.sin(t * 3.6 + x) : 0;
      w.place(k, [x * (tras ? 0.8 : 1), z + (tras ? 0.4 : 0), r + s * 0.18, tras ? 'loom' : 'show', y + Math.abs(s) * 0.03]);
      if (w.chars[k]) w.chars[k].singing = canta;
    }
    NINOS.forEach((n, i) => g.pon('n' + i, n, -1.5 + i * 0.75, -2.05 - (i % 2) * 0.35, Math.PI + (tras && i === 2 ? Math.PI * suave((t - 10.6) / 0.8) : 0), canta ? 'salta' : 'mira', t));
    g.pon('tomas', TOMAS, 2.35, -2.3, -2.2, canta ? 'quieto' : 'mira', t);
  },
  (w, t, g) => {
    // Lucía pequeña, luego mayor y de lejos, luego nadie; Pingo sale igual las tres veces
    const k = Math.min(1, t / 3.6);
    plano(w, t, [[0, 0, -0.45, -0.5, 0, 0.0], [7, 0, -0.25, -0.1, 0, -0.01], [13, 0, 0, 0.5, 0, -0.03]]);
    w.place('tiko', [0, -5.05, 0, t > 10.8 ? 'tilt' : k < 1 ? 'show' : 'ante_tiko', 0.3]);
    const c = w.chars.tiko;
    if (c) c.root.position.z += w.pasos(c, k * 0.95, 0.95);
    if (t < 7.3) g.pon('lucia', LUCIA, -0.35, -2.75, Math.PI - 0.1, t > 3.4 ? 'salta' : 'mira', t);
    else if (t < 10.2) g.pon('lucia2', { ...LUCIA, alto: 1.5, peinado: 'pelo', camisa: '#4a5a6a' }, -1.5 - Math.max(0, t - 9) * 1.1, -2.35, t > 9 ? -Math.PI / 2 : Math.PI - 0.5, t > 9 ? 'anda' : 'quieto', t);
    if ((t > 7.2 && t < 7.4) || (t > 10.1 && t < 10.3)) w.brown(0.1);
    g.pon('tomas', TOMAS, 1.95, -2.3, 2.9, 'tira', t);
  },
  (w, t, g) => {
    // lo rodean y tiran; se ríe a sacudidas hasta que las patas le fallan. Ellos corren y llega Tomás
    const cae = suave((t - 8) / 0.5),
      tiron = Math.max(0, Math.sin(t * 2.1)) ** 6 * (t > 3 && t < 8 ? 1 : 0);
    plano(w, t, [[0, 0, -0.5, -0.7, 0, 0.06], [7.6, 0, -0.35, -0.2, 0, 0.03], [8.4, 0, -0.9, -0.55, 0, 0.16], [13, 0, -0.3, 0.3, 0, 0]]);
    w.place('risco', [0.1 + Math.sin(t * 2.1) * 0.05 * (1 - cae), -2.9, Math.sin(t * 9) * 0.05 * (1 - cae), cae > 0.5 ? 'tilt' : 'ante_risco', -0.36 * cae, cae > 0.5 ? 'agacha' : undefined]);
    if (w.chars.risco) w.chars.risco.near = cae > 0.5 ? 0.1 : 0.3 + 0.3 * Math.sin(t * 14) + tiron * 0.3;
    if (tiron > 0.97 || (t > 8 && t < 8.1)) w.fx.stat = Math.max(w.fx.stat, 0.5);
    const S = [[-0.85, -2.6, 1.2], [0.95, -2.6, -1.2], [-0.5, -2.05, 2.6], [0.75, -2.0, -2.6]];
    S.forEach(([x, z, r], i) => {
      const f = Math.max(0, t - 8.5 - i * 0.18),
        l = x < 0 ? -1 : 1;
      if (f < 1.5) g.pon('n' + i, NINOS[i], x + l * f * 1.7, z, f ? (l * Math.PI) / 2 : r, f ? 'corre' : t < 3 ? 'salta' : i < 2 ? 'tira' : 'salta', t);
    });
    if (t > 10) {
      const k = suave((t - 10) / 1.6);
      g.pon('tomas', TOMAS, 1.9 - 0.75 * k, -1.95 - 0.1 * k, -2.5, k < 1 ? 'anda' : 'quieto', t);
    }
  },
  (w, t, g) => {
    // la fiesta; se va la luz y se esconden; Berta cruza contando mesas y se para a mirarte
    const fiesta = t < 4.4;
    if (t > 4.4 && t < 5.6) w.brown(0.1);
    plano(w, t, [[0, 0, -0.6, -0.9, 0, 0.1], [4.4, 0, -0.5, -0.5, 0, 0.08], [6.5, 0, -1.25, -0.4, 0, 0.2], [13, 0, -0.9, -0.15, 0, 0.13]]);
    const S = [[-1.25, -3.9], [-0.55, -4.9], [1.05, -4.7], [1.35, -3.5], [-1.5, -5.6]];
    S.forEach(([x, z], i) => {
      const k = suave((t - 5 - i * 0.12) / 0.9);
      if (k < 1) g.pon('n' + i, NINOS[i], x + (x < 0 ? -1.2 : 1.2) * k, z, fiesta ? t * 0.3 + i * 1.3 : x < 0 ? -1.57 : 1.57, fiesta ? 'salta' : k > 0 ? 'corre' : 'quieto', t);
    });
    g.pon('tomas', TOMAS, 2.85, -6.9, 0.4, 'telefono', t);
    if (t > 7.4) {
      const k = Math.min(1, (t - 7.4) / 3.8),
        q = suave((t - 11.2) / 0.7);
      w.place('bruno', [-2.2, -4.1, (Math.PI / 2) * (1 - q), q ? 'loom' : 'show']);
      const c = w.chars.bruno;
      if (c) c.root.position.x += k < 1 ? w.pasos(c, k * 2.4, 2.4) : 2.4;
    }
    if (t > 6 && Math.sin(t * 7) > 0.93) w.brown(0.15);
  },
  (w, t, g) => {
    // Tomás entra con el farol y se queda delante de ellos; se giran de uno en uno y el farol se apaga
    const k = Math.min(1, t / 3);
    plano(w, t, [[0, 0.15, -0.3, 0.35, 0, 0.03], [7, 0, -0.45, -0.25, 0, 0.06], [12, 0, -0.5, -0.9, 0, 0.1]]);
    if (t < 9.4) g.pon('farolero', { ...TOMAS, farol: true }, 0.75 - 0.5 * k, -1.05 - 0.95 * k, Math.PI + 0.35 * (1 - k), k < 1 ? 'anda' : 'quieto', t);
    if (t > 9.2 && t < 9.8) w.brown(0.1);
    RECUERDOS[4].pon.forEach(([n, [x, z, r]], i) => {
      const a = suave((t - 4.4 - i * 1.5) / 1);
      w.place(n, [x, z, r + Math.PI * (1 - a), a > 0.9 ? 'loom' : 'tilt']);
      if (a > 0 && a < 1 && w.chars[n]) w.pasos(w.chars[n], a * 0.6, 0.6);
    });
  },
];

// los cuatro dibujos de cera de la pared, del primero al último
function dibujo(n) {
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
  }
  let asustando = false,
    ofrece = null;
  const para = () => {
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
    q('.r-acc').replaceChildren(
      ...RECUERDOS.map((r, i) => {
        const b = boton(`${i + 1}. ${r.t}${hechos.includes(i + 1) ? ' ✓' : ''}`, () => abrir(i), false);
        b.disabled = i > 0 && !hechos.includes(i);
        return b;
      }),
      boton('Volver', salir),
    );
  }
  function abrir(i) {
    const r = RECUERDOS[i],
      vistas = new Set();
    capa.classList.remove('lista');
    world.setDecay(r.nuevos ? 0 : 0.85);
    world.hideAll();
    world.setView(r.sala, true);
    for (const [k, s] of r.pon) world.chars[k] && world.place(k, s);
    if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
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
      const dice = r.rotulos.filter((x) => t >= x[0]).at(-1)[1];
      if (q('p').textContent !== dice) q('p').textContent = dice;
      world.hideAll();
      gente.limpia();
      ESCENAS[i](world, t, gente);
      if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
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
    if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
    world.fx.stat = 1;
    capa.classList.add('busca');
    enLuz();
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
      world.plano = [0, 0.25, 0.35, 0, -0.27]; // la vista baja hasta el suelo, que es donde está la pista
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
      capa.classList.add('fogonazo');
      d.crujido();
      luego(() => {
        world.chars[n] && world.place(n, [0, -1.25, 0, 'lunge', -0.25]);
        capa.classList.remove('fogonazo', 'busca');
        world.fx.stat = 1.3;
        d.susto();
        luego(() => {
          world.hideAll();
          for (const [m, q2] of r.pon) world.chars[m] && world.place(m, q2);
          if (r.sala === 'taller') world.rooms.taller.sentado.visible = false;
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
    let vivo = true;
    const acaba = () => {
      vivo = false;
      cada = null;
      J?.fin();
      limpia = null;
      q('.r-puntos').replaceChildren();
    };
    const c = {
      world, d, r, capa, proy, gente, suelo, luz: d.luz, pausado: () => quieta,
      texto: (t) => (q('p').textContent = t),
      caja: (t, ...cosas) => {
        q('p').textContent = t;
        q('.r-acc').replaceChildren(...cosas, boton('Salir', lista));
      },
      gana: () => vivo && (acaba(), hecho(i)),
      pierde: (quien, t) => {
        if (!vivo) return;
        acaba();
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
          q('.r-acc').replaceChildren(boton('Volver a intentarlo', () => juego(i, r), true), boton('Salir', lista));
        }, 1100);
      },
    };
    const J = JUEGOS[r.juego](c);
    limpia = () => J.fin();
    bucle((dt) => {
      mueveLuz(dt);
      if (vivo) J.frame(dt);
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
    q('.r-acc').replaceChildren(sig ? boton('Siguiente recuerdo', () => abrir(i + 1), true) : boton('Dar cuerda a Pingo', epilogo, true), boton('Todos los recuerdos', lista));
  }
  // el final: la cuerda que Tomás no llegó a dar
  function epilogo() {
    para();
    world.setDecay(0);
    world.hideAll();
    world.setView('reef', true);
    world.place('tiko', [0, -4.4, 0, 'show', 0.3]);
    world.on = { C: true };
    world.fx.stat = 0.6;
    capa.classList.remove('busca', 'lista');
    q('h2').textContent = 'Las nueve en punto';
    q('p').textContent = 'Son las nueve. Esta vez hay alguien para darle cuerda.';
    let n = 0;
    const b = document.createElement('button');
    b.className = 'btn main';
    b.textContent = 'Dar una vuelta';
    b.onclick = () => {
      d.cuerda(++n);
      world.place('tiko', [0, -4.4 + n * 0.22, Math.sin(n * 2) * 0.25, n < 3 ? 'tilt' : 'show', 0.3]);
      q('p').textContent = [
        'La primera vuelta cuesta. Lleva mucho parado.',
        'Suena la caja. Los animales dejan de andar para escucharla.',
        'Berta apaga el horno. Jacinta termina de contar.',
        'Risco se sienta. Ya no le falta nada que hacer.',
        'Han encontrado a quien cuidar: a ti. Puedes irte a casa, Tomás.',
      ][n - 1];
      if (n === 5) {
        d.terminada();
        q('.r-acc').replaceChildren(boton('Fin', lista, true));
      }
    };
    q('.r-acc').replaceChildren(b, boton('Salir', lista));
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

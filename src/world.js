// Gráficos. Los decorados son panoramas renderizados con Blender y proyectados sobre geometría real:
// calidad de película con el coste de una sola textura. Los personajes son 3D en tiempo real.
import { Rayos, cuerpo, CORRIENTE } from './rayos.js';
import { esNavidad } from './fecha.js';
import { viste, sala as salaNavidad } from './navidad.js';
import * as THREE from 'three';
import { cajaPingo, cajaMueve, pingoSube } from './caja.js';
import { LuzFina } from './luzfina.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CLIPS, REMATE, GAIT, PASO, key } from './clips.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const rad = THREE.MathUtils.degToRad;
const lerp = THREE.MathUtils.lerp,
  clamp = THREE.MathUtils.clamp;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
// luz de cada ataque: [contraluz, luz de arriba, fuerza del contraluz, linterna]
const LUZ_ATAQUE = {
  bruno: ['#ff7a1e', '#ffd2a0', 10, '#ffe6c4'],
  tima: ['#ffd23a', '#fff0c0', 7, '#fff2d8'],
  otto: ['#7a46ff', '#a9b8ff', 13, '#e8e4ff'],
  tiko: ['#35c6ff', '#c4ecff', 11, '#eef8ff'],
  risco: ['#ff2a14', '#ffcfae', 8, '#ffe2c8'],
  viejo_bruno: ['#ff3a10', '#8f5a3a', 9, '#ffd9b4'],
  viejo_tima: ['#8dff5a', '#cfe8b0', 8, '#f0ffdc'],
  viejo_otto: ['#d046ff', '#b0a0d8', 9, '#f4e2ff'],
  viejo_tiko: ['#18e0c0', '#a8e4ff', 10, '#e2fff8'],
};
const DEF = { y: 0, lon: 75, lat: [-62, 26] };

// Cámara y luces de cada sala. Coordenadas de juego: x derecha, y arriba, -z hacia delante.
const V = {
  office: {
    h: 1.5,
    lon: 105,
    lat: [-50, 46],
    fov: 51,
    pitch: -2,
    amb: ['#5a5264', 0.5],
    key: [[0, 2.5, -1.2], '#ffc58a', 9],
    rim: [[0, 2.2, 1], '#6f86c8', 3],
  },
  stage: {
    h: 2.35,
    fov: 52,
    pitch: -12,
    amb: ['#4a3c66', 0.7],
    key: [[0.4, 3.4, -1.9], '#ffb877', 30],
    rim: [[-2.6, 3.2, -5], '#8a5cff', 34],
  },
  dining: {
    h: 2.5,
    fov: 54,
    pitch: -17,
    amb: ['#3c4468', 0.7],
    key: [[-0.6, 2.7, -2.4], '#ffb56a', 16],
    rim: [[1.5, 2.5, -6.5], '#7a8dff', 22],
  },
  reef: {
    h: 2.35,
    fov: 52,
    pitch: -13,
    amb: ['#23465e', 0.8],
    key: [[0.3, 2.9, -1.4], '#6fd2ff', 20],
    rim: [[-1.6, 2.2, -4.2], '#2f8bff', 14],
  },
  hallL: {
    h: 2.35,
    y: 1,
    fov: 52,
    pitch: -15,
    amb: ['#4a4450', 0.6],
    key: [[0, 2.6, -3.6], '#ffdcae', 15],
    rim: [[0, 2.3, -8], '#5fd6e4', 18],
  },
  cornerL: {
    h: 2.2,
    fov: 58,
    pitch: -17,
    amb: ['#443c34', 0.6],
    key: [[0.1, 2.0, -2.0], '#ffc07a', 9],
    rim: [[-1, 2.4, -4], '#6a86c8', 8],
  },
  hallR: {
    h: 2.35,
    y: 1,
    fov: 52,
    pitch: -14,
    amb: ['#3a2a66', 0.9],
    key: [[1.1, 1.5, -2.4], '#ff5a3a', 9],
    rim: [[-1.1, 1.6, -5.4], '#4a8aff', 22],
  },
  kitchen: {
    h: 2.35,
    fov: 54,
    pitch: -15,
    amb: ['#3c4c50', 0.7],
    key: [[0.6, 2.8, -2.4], '#cfeae2', 15],
    rim: [[-1.5, 1.3, -4.4], '#ff5a14', 26],
  },
  // el cuarto de la hiena: una sola bombilla
  guarida: {
    h: 2.2,
    fov: 56,
    pitch: -16,
    amb: ['#3c3428', 0.55],
    key: [[0.2, 2.0, -2.0], '#ffb35c', 10],
    rim: [[-1.4, 2.2, -4], '#5a7ac8', 9],
  },
  // el taller de la cámara 8: la única luz buena es la bombilla; detrás, un frío que recorta las piezas
  taller: {
    h: 2.2,
    fov: 54,
    pitch: -15,
    amb: ['#39424a', 0.6],
    key: [[0.3, 2.46, -2.25], '#ffc178', 20],
    rim: [[-1.9, 2.1, -4.1], '#4f8f7a', 7],
  },
};
// Dónde y cómo se coloca cada personaje: [x, z, giro, postura]
const SPOT = {
  stage: { bruno: [0, -3.75, 0, 'show', 0.45], tima: [-1.45, -3.7, 0.25, 'show', 0.45], otto: [1.32, -3.45, -0.25, 'show', 0.45] },
  dining: { bruno: [0.1, -2.7, 0, 'loom'], tima: [-0.8, -3.5, 0.3, 'tilt'], otto: [1.35, -4.3, -0.3, 'reach'] },
  kitchen: { bruno: [-1.5, -3.75, 0.3, 'loom'], otto: [1.45, -4.35, -0.35, 'tilt'], tima: [0.9, -3.9, -0.2, 'tilt'] },
  hallL: { tima: [0.3, -5.9, -0.1, 'tilt'], bruno: [-0.45, -5.2, 0.1, 'loom'], otto: [0.6, -6.2, -0.1, 'reach'] },
  cornerL: { tima: [0.3, -1.95, -0.15, 'reach'], bruno: [-0.5, -2.6, 0.2, 'loom'], otto: [0.7, -2.9, -0.2, 'tilt'] },
  hallR: { bruno: [0.25, -3.1, -0.05, 'loom'], otto: [-0.5, -4.2, 0.15, 'reach'], tima: [0.4, -5.3, -0.1, 'tilt'] },
  reef: { tima: [-1.55, -2.7, 0.4, 'tilt'], otto: [1.3, -2.6, -0.4, 'reach'], bruno: [0.9, -2.4, -0.3, 'loom'] },
};
SPOT.guarida = { risco: [0.1, -2.7, 0, 'tilt'] };
SPOT.dining.risco = [-1.5, -3.2, 0.4, 'reach'];
SPOT.kitchen.risco = [0.6, -3.2, -0.2, 'reach'];
SPOT.hallR.risco = [-0.2, -3.4, 0.1, 'reach'];
const REEF = [
  [0, -5.05, 0, 'show', 0.3],
  [0.18, -4.12, 0.12, 'tilt', 0.3],
  [0.05, -2.75, -0.05, 'reach', 0],
];
const CAJA = [0, -4.72, 0.3]; // la caja de Pingo: x, z y altura de la meseta
const FOTO = {
  hall: { tima: [-0.62, -3.3, 0.12, 'loom'], bruno: [0.05, -5.0, 0, 'loom'], otto: [0.72, -3.7, -0.12, 'loom'] },
  dining: { tima: [-1.35, -3.5, 0.3, 'loom'], bruno: [0.05, -3.9, 0, 'loom'], otto: [1.45, -3.7, -0.3, 'loom'] },
  kitchen: { bruno: [-1.5, -3.75, 0.3, 'loom'], tima: [0.1, -4.4, 0, 'loom'], otto: [1.5, -3.9, -0.35, 'loom'] },
  cornerL: { tima: [-0.85, -2.5, 0.25, 'loom'], bruno: [0.02, -3.0, 0, 'loom'], otto: [0.92, -2.5, -0.25, 'loom'] },
}; // bien separados, para el juego de memoria
const DOOR = { L: [-3.02, -2.42, 0.9, 'door'], R: [3.02, -2.42, -0.9, 'door'] };
// el quinto traje: [x, z, giro] en cada cámara

// De pie y quietos, cada muñeco tiene tres posturas suyas y pasa de una a otra a tirones, como un motor viejo
const REPOSO = {
  bruno: [
    {
      lean: 0.07,
      head: [0.1, -0.18, 0.1],
      jaw: 0.1,
      armL: [-0.5, 0, 0.22],
      armR: [0.12, 0, -0.1],
      foreL: [-1.15, 0, 0],
      foreR: [-0.25, 0, 0],
    },
    {
      lean: 0.02,
      head: [-0.12, 0.25, -0.16],
      jaw: 0.32,
      armL: [0.1, 0, 0.1],
      armR: [-0.75, 0, -0.2],
      foreL: [-0.2, 0, 0],
      foreR: [-1.3, 0, 0],
    },
    {
      lean: 0.13,
      head: [0.34, 0, 0.04],
      jaw: 0.05,
      armL: [-0.05, 0, 0.2],
      armR: [-0.05, 0, -0.2],
      foreL: [-0.5, 0, 0],
      foreR: [-0.12, 0, 0],
    },
  ],
  tima: [
    {
      lean: 0.04,
      head: [0.06, 0.2, 0.34],
      jaw: 0.18,
      armL: [-0.65, 0, 0.1],
      armR: [-0.4, 0, -0.1],
      foreL: [-0.95, 0, 0],
      foreR: [-0.75, 0, 0],
    },
    {
      lean: 0.1,
      head: [0.3, -0.25, -0.12],
      jaw: 0.04,
      armL: [-0.55, 0, 0.05],
      armR: [0.08, 0, -0.05],
      foreL: [-1.1, 0, 0],
      foreR: [-0.1, 0, 0],
    },
    {
      lean: -0.02,
      head: [-0.24, 0.1, -0.42],
      jaw: 0.4,
      armL: [-0.2, 0, 0.16],
      armR: [-0.85, 0, -0.06],
      foreL: [-0.5, 0, 0],
      foreR: [-1.2, 0, 0],
    },
  ],
  otto: [
    { lean: 0.02, head: [0, 0.55, 0], jaw: 0.05, armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3], foreL: [-0.8, 0, 0], foreR: [-0.8, 0, 0] },
    {
      lean: 0.11,
      head: [0.12, -0.1, 0.5],
      jaw: 0.2,
      armL: [-0.75, 0, 0.12],
      armR: [0.05, 0, -0.16],
      foreL: [-1.3, 0, 0],
      foreR: [-0.3, 0, 0],
    },
    {
      lean: 0.05,
      head: [-0.08, -0.6, -0.08],
      jaw: 0.02,
      armL: [0.05, 0, 0.12],
      armR: [-0.95, 0, -0.1],
      foreL: [-0.3, 0, 0],
      foreR: [-0.9, 0, 0],
    },
  ],
  tiko: [
    {
      lean: 0.09,
      head: [0.1, 0.12, -0.14],
      jaw: 0.35,
      armL: [-0.4, 0, 0.26],
      armR: [0.1, 0, -0.18],
      foreL: [-1.0, 0, 0],
      foreR: [-0.3, 0, 0],
    },
    {
      lean: 0.15,
      head: [-0.2, -0.2, 0.08],
      jaw: 0.62,
      armL: [-0.1, 0, 0.32],
      armR: [-0.1, 0, -0.32],
      foreL: [-0.7, 0, 0],
      foreR: [-0.7, 0, 0],
    },
    {
      lean: 0.04,
      head: [0.26, 0.2, 0.22],
      jaw: 0.12,
      armL: [0.12, 0, 0.1],
      armR: [-0.7, 0, -0.12],
      foreL: [-0.2, 0, 0],
      foreR: [-1.25, 0, 0],
    },
  ],
};
// Lo que estaba haciendo cada uno en cada sitio cuando le pillas: cantar, asomarse, rebuscar, escuchar en la pared, llamar a la puerta…
const P3 = (lean, head, jaw, armL, foreL, armR, foreR) => ({ lean, head, jaw, armL, armR, foreL: [foreL, 0, 0], foreR: [foreR, 0, 0], esc: 1 });
const ESCENA = {
  micro: P3(0.02, [0.14, 0.1, 0.1], 0.3, [0.05, 0, 0.3], -0.35, [-0.95, 0, 0.12], -1.75), // con el puño en la boca, como si aún tuviera el micro
  saludo: P3(0.05, [0.02, -0.2, 0.3], 0.2, [-2.5, 0, 0.5], -0.55, [0.1, 0, -0.1], -0.2), // una mano en alto
  recuento: P3(0.16, [0.42, 0.1, 0], 0.08, [-0.75, 0, -0.1], -1.1, [-0.75, 0, 0.1], -1.1), // mirándose las manos
  mesa: P3(0.34, [-0.2, 0, 0.12], 0.25, [-0.55, 0, 0.28], -0.12, [-0.5, 0, -0.28], -0.16), // volcado hacia delante, apoyado
  rebusca: P3(0.42, [0.24, 0.35, 0], 0.15, [-0.9, 0, 0.1], -0.55, [-1.15, 0, -0.1], -0.3), // doblado, con los brazos dentro de algo
  escucha: P3(0.08, [0, 0.55, 0.42], 0.05, [-1.9, 0, 0.42], -1.5, [0.14, 0, -0.06], -0.15), // la oreja contra la pared
  llama: P3(0.1, [0.1, -0.15, -0.14], 0.12, [0.1, 0, 0.08], -0.2, [-1.75, 0, -0.12], -0.75), // el puño en alto, a punto de llamar
  abrazo: P3(0.06, [0.3, 0.2, 0.2], 0.1, [-0.65, 0, -0.42], -1.5, [-0.6, 0, 0.42], -1.6), // abrazándose a sí mismo
  alas: P3(-0.05, [-0.12, 0.15, 0], 0.4, [-1.0, 0, 1.15], -0.35, [-1.0, 0, -1.15], -0.35), // brazos abiertos
  risa: P3(-0.16, [-0.42, 0, 0.14], 0.95, [-0.6, 0, 0], -1.35, [0.25, 0, -0.3], -0.5), // riéndose hacia el techo
  apagado: P3(0.3, [0.62, 0.05, 0.12], 0.3, [0.28, 0, 0.1], -0.06, [0.3, 0, -0.1], -0.04), // sin corriente: colgando de sí mismo
  arrastra: P3(0.24, [-0.16, 0.1, -0.3], 0.35, [0.45, 0, 0.3], 0, [-0.35, 0, -0.1], -0.4), // un brazo atrás, como si tirase de algo
};
const QUE_HACE = {
  stage: { bruno: ['micro', 'saludo'], tima: ['saludo', 'recuento'], otto: ['alas', 'abrazo'] },
  dining: { bruno: ['mesa', 'saludo', 'arrastra'], tima: ['mesa', 'recuento', 'abrazo'], otto: ['alas', 'rebusca', 'escucha'], risco: ['rebusca', 'risa', 'mesa'] },
  kitchen: { bruno: ['rebusca', 'recuento', 'mesa'], tima: ['recuento', 'rebusca', 'escucha'], otto: ['escucha', 'rebusca', 'alas'], risco: ['rebusca', 'risa', 'arrastra'] },
  hallL: { bruno: ['arrastra', 'llama', 'escucha'], tima: ['escucha', 'saludo', 'arrastra'], otto: ['alas', 'abrazo', 'llama'] },
  cornerL: { bruno: ['llama', 'saludo', 'escucha'], tima: ['llama', 'escucha', 'saludo'], otto: ['escucha', 'alas', 'llama'] },
  hallR: { bruno: ['llama', 'arrastra', 'saludo'], tima: ['arrastra', 'abrazo', 'llama'], otto: ['abrazo', 'alas', 'escucha'], risco: ['risa', 'arrastra', 'llama'] },
  reef: { bruno: ['rebusca', 'saludo', 'mesa'], tima: ['escucha', 'recuento', 'mesa'], otto: ['alas', 'escucha', 'rebusca'] },
  guarida: { risco: ['risa', 'rebusca', 'arrastra'] },
  taller: { bruno: ['recuento'], tima: ['abrazo'], otto: ['arrastra'] },
};
// Desde la una, cada vez que abres la cámara de casa están en otro cuadro: [dx, dz, giro, postura, altura, agachado] sobre su sitio
const TINTE_CAM = { stage: [1.06, 0.92, 1.04], dining: [1.1, 1.0, 0.84], reef: [0.82, 1.0, 1.16], hallL: [1.04, 1.0, 0.92], cornerL: [0.98, 1.05, 0.84], hallR: [1.04, 0.97, 1.0], kitchen: [0.9, 1.04, 1.06], taller: [1.12, 0.95, 0.82], guarida: [1.14, 0.9, 0.84], otra: [0.88, 1.04, 0.98] };
const CUADROS = {
  stage: [
    null,
    { bruno: [-0.1, 0, -0.35, 'apagado'], tima: [0.25, 0.25, 0.95, 'escucha'], otto: [0, 0, 2.75, 'abrazo'] },
    { bruno: [0, 0.8, 0, 'ante_bruno'], tima: [0, 0, 0.5, 'apagado'], otto: [0, 0, -1.0, 'tilt'] },
    { bruno: [0.1, -0.1, 2.7, 'loom'], tima: [0, 0, 0.9, 'recuento'], otto: [-0.75, 0.85, 0.1, 'tilt', -0.36, 'agacha'] },
    { bruno: [0, 0, 0.1, 'apagado'], tima: [0.35, 0.75, 0, 'ante_tima'], otto: [0.1, 0, -0.2, 'apagado'] },
  ],
  reef: [
    null,
    { tiko: [0, 0, 2.85, 'loom'] },
    { tiko: [0.35, 0.1, -0.5, 'apagado', -0.36, 'agacha'] },
    { tiko: [-0.55, 0.2, 1.2, 'apagado'] },
    { tiko: [0.2, 0.3, 0, 'ante_tiko'] },
  ],
};
const queHace = (sala, k, n) => { const q = QUE_HACE[sala]?.[k.replace('viejo_', '')]; return q ? q[n % q.length] : 'tilt'; };
const reposo = (c, t) => (REPOSO[c.kind] || REPOSO.bruno)[Math.floor(t / 7.3) % 3];
const POSE = {
  // giros de cabeza, mandíbula y brazos
  show: {
    lean: 0,
    head: [0, 0, 0],
    jaw: 0.05,
    armL: [-0.12, 0, 0.06],
    armR: [-0.12, 0, -0.06],
    foreL: [-0.35, 0, 0],
    foreR: [-0.35, 0, 0],
  },
  loom: {
    lean: 0.09,
    head: [0.16, 0, 0.05],
    jaw: 0.16,
    armL: [0.06, 0, 0.12],
    armR: [0.02, 0, -0.14],
    foreL: [-0.15, 0, 0],
    foreR: [-0.2, 0, 0],
  },
  tilt: {
    lean: 0.03,
    head: [0.05, 0, 0.36],
    jaw: 0.24,
    armL: [0.1, 0, 0.05],
    armR: [-0.3, 0, -0.05],
    foreL: [-0.1, 0, 0],
    foreR: [-0.8, 0, 0],
  },
  reach: {
    lean: 0.12,
    head: [0.02, 0, -0.18],
    jaw: 0.38,
    armL: [-1.15, 0, 0.1],
    armR: [-0.15, 0, -0.1],
    foreL: [-0.45, 0, 0],
    foreR: [-0.2, 0, 0],
  },
  door: {
    lean: 0.1,
    head: [0.08, 0, 0.12],
    jaw: 0.3,
    armL: [-0.2, 0, 0.08],
    armR: [-0.35, 0, -0.08],
    foreL: [-0.5, 0, 0],
    foreR: [-0.6, 0, 0],
  },
  lunge: {
    lean: 0.32,
    head: [-0.12, 0, 0],
    jaw: 0.72,
    armL: [-1.75, 0.1, 0.45],
    armR: [-1.75, -0.1, -0.45],
    foreL: [-0.5, 0, 0],
    foreR: [-0.5, 0, 0],
  },
  // delante de la mesa, cada uno con su manera de mirarte
  vase: { lean: 0.1, head: [0.18, 0, 0.05], jaw: 0.1, armL: [0.08, 0, 0.1], armR: [0.02, 0, -0.1], foreL: [-0.28, 0, 0], foreR: [-0.2, 0, 0] }, // se marcha, con los brazos colgando
  ducto: { lean: 0.7, head: [-0.5, 0, 0], jaw: 0.4, armL: [-1.5, 0, 0.3], armR: [-1.5, 0, -0.3], foreL: [-0.8, 0, 0], foreR: [-0.8, 0, 0] },
  ante_bruno: { lean: 0.3, head: [-0.22, 0, 0.08], jaw: 0.95, armL: [-0.85, 0.1, 0.2], armR: [-0.55, -0.1, -0.3], foreL: [-1.25, 0, 0], foreR: [-1.45, 0, 0] },
  ante_tima: { lean: 0.42, head: [-0.1, 0, -0.62], jaw: 0.35, armL: [0.25, 0, 0.04], armR: [0.15, 0, -0.04], foreL: [-0.1, 0, 0], foreR: [-0.1, 0, 0] },
  ante_otto: { lean: 0.2, head: [-0.05, 0.2, 0.3], jaw: 0.6, armL: [-2.3, 0, 0.5], armR: [-2.3, 0, -0.5], foreL: [-0.9, 0, 0], foreR: [-0.9, 0, 0] },
  encajado: { lean: -0.06, head: [-0.05, 0, 0.1], jaw: 0.02, armL: [-0.1, 0, -0.12], armR: [-0.1, 0, 0.12], foreL: [-0.5, 0, 0], foreR: [-0.5, 0, 0] },
  ante_tiko: { lean: 0.04, head: [0.12, 0, 0.55], jaw: 0.12, armL: [0.05, 0, 0.5], armR: [0.05, 0, -0.12], foreL: [-0.1, 0, 0], foreR: [-0.1, 0, 0] },
  ante_risco: { lean: 0.3, head: [0.05, 0.15, -0.8], jaw: 0.8, armL: [-1.3, 0, 0.35], armR: [0.3, 0, -0.1], foreL: [-1.1, 0, 0], foreR: [0, 0, 0] },
  ante_viejo_bruno: { lean: 0.26, head: [0.22, 0, 0.3], jaw: 0.7, armL: [-1.5, 0, 0.05], armR: [0.12, 0, -0.06], foreL: [-0.25, 0, 0], foreR: [0, 0, 0] },
  ante_viejo_tima: { lean: -0.3, head: [-0.25, 0, 0.75], jaw: 0.6, armL: [0.5, 0, 0.3], armR: [0.3, 0, -0.7], foreL: [-0.1, 0, 0], foreR: [-0.9, 0, 0] },
  ante_viejo_otto: { lean: 0.1, head: [0.1, 0.5, -0.25], jaw: 0.3, armL: [-1.1, -0.5, -0.25], armR: [-1.3, 0.5, 0.25], foreL: [-1.6, 0, 0], foreR: [-1.5, 0, 0] },
  ante_viejo_tiko: { lean: 0.34, head: [-0.34, 0, 0], jaw: 1.0, armL: [-0.5, 0, 0.45], armR: [-0.9, 0, -0.4], foreL: [-1.7, 0, 0], foreR: [-1.3, 0, 0] },
};
Object.assign(POSE, ESCENA);
// canto del marco de la entrada: [lado, fondo]
const MARCO = [1.16, -3.75];
// dónde acabas tú mientras te ataca cada uno: [segundo, x, y, z, giro de lado, lente]. La cabeza sigue mirándole a la cara
const PUESTA = {
  bruno: [[0, [0, 0, 0, 0, 1]], [0.5, [0, 0, 0, 0, 1]], [0.78, [0.05, -0.28, 0.3, 0.1, 1.55]], [1.2, [0.12, -0.3, 0.3, 0.2, 1.45]], [1.6, [0.05, -0.2, 0.1, 0.05, 1.15]], [2, [0, -0.12, 0, 0, 1]]], // vuelca la silla: la ves desde el suelo
  tima: [[0, [0, -0.25, 0.15, 0, 1.5]], [0.45, [0.1, -0.3, 0.2, 0.05, 1.45]], [0.75, [0.45, -0.1, 0.1, -0.3, 1.25]], [1.25, [-0.35, 0.1, -0.1, 0.45, 0.8]], [2, [0, 0, 0, 0.1, 1]]], // baja el cuello desde el techo y te rodea
  otto: [[0, [0, 0.1, -0.1, 0, 0.9]], [0.35, [0, 0.05, -0.15, 0, 0.72]], [0.62, [0, 0, 0, 0.1, 1.1]], [1, [0, 0.42, 0.1, -0.25, 1.4]], [1.5, [0, 0.5, 0.15, 0.3, 1.35]], [2, [0, 0.3, 0, 0, 1.1]]], // te levanta en volandas
  risco: [[0, [0, 0, 0, 0, 1.2]], [0.5, [0, 0, 0, 0, 1.2]], [0.72, [0.12, -0.12, -0.3, 0.2, 1.3]], [1, [-0.16, -0.2, -0.34, -0.35, 1.3]], [1.35, [0.2, -0.16, -0.3, 0.4, 1.2]], [2, [0, -0.1, -0.1, 0, 1]]], // te arrastra por encima de la mesa a tirones
  tiko: [[0, [0, 0, 0, 0, 1]], [0.6, [0, 0.25, 0.1, 0, 1.25]], [1.1, [0, 0, 0, 0, 1]], [2, [0, 0, 0, 0, 1]]],
  viejo_bruno: [[0, [0, 0, 0, 0, 1.2]], [0.55, [0, 0, 0, 0, 1.2]], [0.72, [0.1, 0.05, 0.6, 0.12, 1.25]], [1.15, [0.15, 0, 0.55, 0.3, 1.1]], [1.5, [0.05, -0.1, 0.1, 0.05, 1.1]], [2, [0, 0, 0, 0, 1]]], // embiste y te manda contra la pared
  viejo_tima: [[0, [0, 0, 0, 0, 1.2]], [0.5, [0, 0, 0, 0, 1.2]], [0.85, [-0.22, -0.26, 0.05, 0.5, 1.28]], [1.5, [-0.2, -0.28, 0, 0.62, 1.2]], [2, [-0.12, -0.22, 0, 0.55, 1]]], // te tumba la cabeza en la mesa
  viejo_otto: [[0, [0, 0, 0.1, 0, 1.3]], [0.5, [0, 0, 0.1, 0, 1.3]], [1.3, [0, 0.1, 0.1, -1.3, 1.35]], [1.75, [0, 0.1, 0.35, -2.6, 1.3]], [2, [0, 0.1, 0.3, -3.1, 1.2]]], // te gira la cabeza como gira la suya
};
export const JUMP = 2.1; // se alarga en los que tienen remate
export const dura = (k) => (REMATE[k] ? 2.8 : k === 'bruno' ? 2.6 : JUMP); // lo que dura el ataque, después de la espera a oscuras
const CAPAS = [0, 6, 12]; // capas de pelo, como mucho, según la calidad; de lejos bastan dos o tres
const EYE = { bruno: ['#ff3a8a', 0.33], tima: ['#c8ff2a', 0.32], otto: ['#b9d8ff', 0.36], tiko: ['#ff8a1a', 0.34], risco: ['#ffcf1a', 0.34], trasto: ['#ffe04a', 0.34] };

const PANO_VERT = `varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
// salas con muebles quitados en una segunda imagen: suelo y paredes se pintan con ella para no ver la mesa dos veces al mover la cámara. [medio ancho, fondo]
const VACIA = { dining: [4.3, 8], taller: [2.9, 4.7] };
const PANO_FRAG = `
precision highp float; varying vec3 vP;
uniform sampler2D tA; uniform vec3 uC; uniform vec4 uR; uniform vec3 uK; uniform float uShift; uniform float uGlow; uniform vec3 uLamp;
#ifdef VACIA
uniform sampler2D tV; uniform vec2 uCaja;
#endif
#ifdef OFFICE
uniform sampler2D tL; uniform sampler2D tR; uniform sampler2D tD; uniform float kL; uniform float kR; uniform float kF; uniform float uDoor; uniform vec2 uShut; uniform vec3 uHaz; uniform float uMiedo;
#endif
vec3 luz(sampler2D t,vec2 p){ return pow(max(texture2D(t,p).rgb,0.),vec3(1.6667)); } // deshace la curva de blender/comprime.py
void main(){
  vec3 d = vP - uC; d.y += uShift; float r = length(d);
  vec2 uv = vec2((atan(d.x,-d.z)-uR.x)/uR.y, (asin(clamp(d.y/r,-1.,1.))-uR.z)/uR.w);
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) { gl_FragColor=vec4(0.,0.,0.,1.); return; }
  #ifdef OFFICE
    vec3 c;
    if(uDoor>.5) c = luz(tD,uv)*uK*1.6;
    else { // con la puerta cerrada, la luz del pasillo solo entra por la mirilla
      float sL = vP.x<-2.3 ? 1. : 1.-.92*uShut.x, sR = vP.x>2.3 ? 1. : 1.-.92*uShut.y;
      float az = atan(d.x,-d.z), el = asin(clamp(d.y/r,-1.,1.));
      float hueco = (1.-smoothstep(.325,.35,abs(az))) * (1.-smoothstep(.245,.265,el)) * smoothstep(-2.9,-3.25,vP.z), F = clamp(kF,0.,1.);
      vec3 b = luz(tA,uv); b = mix(b,min(b,vec3(.3,.33,.33)),step(el,-.3)*.9); float lb = dot(b,vec3(.33)); // las teclas no deslumbran
      // de noche: se quedan las lámparas y sus charcos de luz; las paredes se hunden, y más según avanza la hora
      b *= mix(mix(.5,.24,uMiedo),1.,smoothstep(.03,.34,lb)); b = mix(vec3(dot(b,vec3(.33))),b,mix(.8,.62,uMiedo));
      c = b*uK*(1.-.72*F*(1.-hueco)) + luz(tL,uv)*kL*sL + luz(tR,uv)*kR*sR; // al mirar con la linterna, lo de alrededor se apaga
      // sin linterna, el hueco de la entrada se queda a oscuras: hay que alumbrar para ver
      c *= mix(1.,.05+.3*smoothstep(.25,.9,dot(c,vec3(.33))),hueco);
      if(F>0.){ // un círculo que tiembla en la mano y que se come la distancia: el fondo del pasillo sigue negro
        vec2 q = vec2(az-uHaz.x,(el+.05-uHaz.y)*1.25); float m = dot(q,q);
        float haz = .62*exp(-m*30.)+.5*exp(-m*9.), lejos = max(0.,-vP.z-2.6);
        vec3 p = luz(tD,uv); p = mix(vec3(dot(p,vec3(.33))),p,.7)*vec3(1.1,1.,.84);
        c += min(p,vec3(1.1))*haz*uHaz.z*F*mix(.5,1.5,hueco)/(1.+lejos*lejos*.055);
      }
    }
  #else
    vec3 c;
    #ifdef VACIA
      if(vP.y<.012||abs(vP.x)>uCaja.x-.02||-vP.z>uCaja.y-.02) c = luz(tV,uv)*uK; else
    #endif
    c = luz(tA,uv)*uK;
  #endif
  c += c*c*uGlow; // las luces fuertes vuelven a brillar por encima de 1
  gl_FragColor = vec4(c,1.);
}`;
const POST_FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tS; uniform sampler2D tB; uniform float uT,uCam,uStat,uVig,uAb,uFlash,uFade,uExp,uGrain,uBloom,uNoc,uGar; uniform vec2 uRes; uniform vec3 uTint; uniform sampler2D tBl; uniform float uBl,uBt,uLift; uniform vec4 uBf; uniform sampler2D tF; uniform float uF;
float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 bu=(vUv-.5)*uBf.xy+.5+uBf.zw; vec4 bl=texture2D(tBl,bu); float bm=uBl*smoothstep(.12,.75,bl.r)*smoothstep(bl.g,bl.g+.05,uBt); vec2 bn=vec2(texture2D(tBl,bu+vec2(.0016,0.)).b-texture2D(tBl,bu-vec2(.0016,0.)).b,texture2D(tBl,bu+vec2(0.,.0028)).b-texture2D(tBl,bu-vec2(0.,.0028)).b)*.4;
  vec2 uv=vUv+bn*bm*.12, q=uv-.5; float r2=dot(q,q);
  uv = .5+q*(1.+uCam*(.10*r2+.10*r2*r2)-uCam*.035);
  float tear = step(.985-uStat*.25,h(vec2(floor(uv.y*38.),floor(uT*17.))))*(uStat*.09+uCam*.0025);
  uv.x += (h(vec2(floor(uv.y*90.),floor(uT*24.)))-.5)*tear*2. + uStat*.012*sin(uv.y*9.+uT*31.);
  float a = uAb*(.0007+.0045*r2);
  vec3 c = vec3(texture2D(tS,uv+vec2(a,0.)).r, texture2D(tS,uv).g, texture2D(tS,uv-vec2(a,0.)).b);
  if(uF>.5){ vec4 f=texture2D(tF,uv); c=c*mix(1.,f.a,.92)+f.rgb; }
  if(uCam<.5){ vec2 px=1.3/uRes; vec3 v=(texture2D(tS,uv+vec2(px.x,0.)).rgb+texture2D(tS,uv-vec2(px.x,0.)).rgb+texture2D(tS,uv+vec2(0.,px.y)).rgb+texture2D(tS,uv-vec2(0.,px.y)).rgb)*.25; vec3 o=texture2D(tS,uv).rgb; c*=clamp(1.+.55*(dot(o-v,vec3(.33))/(dot(v,vec3(.33))+.02)),.75,1.3); } // detalle fino: resalta costuras, pelo y grietas sin tocar el brillo general
  c += texture2D(tB,uv).rgb*uBloom;
  c = aces(c*uExp);
  c = pow(c,vec3(1./2.2)); c = mix(c, pow(c,vec3(.74))*vec3(.94,.97,1.05), uLift*(1.-smoothstep(.0,.55,dot(c,vec3(.33))))); // abre solo las sombras, un punto frías
  if(uF>.5){ float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,.9); c=mix(c*vec3(.90,1.0,1.08),c*vec3(1.05,1.,.93),smoothstep(.04,.5,l)); } // sombras frías, luces cálidas
  if(uNoc>.01){ // sin linterna la cámara tira de visión nocturna: gris frío, con grano y el centro más claro. Los ojos, blancos
    float l=dot(c,vec3(.3,.59,.11));
    float m=pow(l,.72)*1.3; m=mix(m,smoothstep(.02,.72,m),.45); m+=(h(floor(uv*uRes*.5)+fract(uT*1.7)*31.)-.5)*.075*(1.-m);
    vec3 g=vec3(.86,1.,.97)*m*(1.02-2.3*r2)+vec3(.008,.014,.016);
    c=mix(c,g,uNoc); }
  if(uCam>.01){
    float l=dot(c,vec3(.3,.59,.11)); c = mix(c, mix(vec3(l),c,.52)*uTint, uCam);
    c *= 1.-uCam*(.10+.06*sin(uv.y*uRes.y*1.6)); c += uCam*.028*smoothstep(.94,1.,sin(uv.y*3.2-uT*.9));
    vec2 e=smoothstep(vec2(0.),vec2(.012),uv)*smoothstep(vec2(0.),vec2(.012),1.-uv); c*=mix(1.,e.x*e.y,uCam);
  }
  if(uGar>0.){ // Berta te traga: la garganta por dentro, con sus anillos mojados pasando de largo y la luz quedándose arriba
    vec2 g=(uv-.5)*vec2(uRes.x/uRes.y,1.); g+=vec2(.05*sin(uGar*7.),.04*cos(uGar*9.)); float an=atan(g.y,g.x), ra=length(g)*(1.+.10*sin(an*3.+uGar*4.)+.05*sin(an*7.-uGar*6.)), pr=.42/(ra+.05)+uGar*4.2;
    float an2=fract(pr*1.15+.07*sin(an*5.)+.05*sin(an*2.+1.)), lo=pow(sin(an2*3.14159),.55), ve=.88+.12*sin(an*9.+sin(pr*2.)*1.6);
    vec3 w=mix(vec3(.06,.005,.01),vec3(.40,.07,.075)*ve,lo); w+=vec3(1.,.62,.55)*pow(lo,22.)*pow(.5+.5*sin(an*4.+pr*2.1),3.)*.42; // la baba brilla en el lomo de cada anillo
    w*=smoothstep(.04,.42,ra)*(1.15-.75*uGar)*(1.-smoothstep(.72,1.15,ra)*.6); c=mix(c,w,smoothstep(0.,.16,uGar)); }
  float n=h(uv*uRes*.5+fract(uT)*91.7); c += (n-.5)*(uGrain+uCam*.05);
  c = mix(c, vec3(h(floor(uv*uRes*.4)+fract(uT*1.3)*57.))*(.25+.55*h(vec2(floor(uv.y*60.),floor(uT*30.)))), clamp(uStat,0.,1.)*.86);
  c *= 1.-uVig*smoothstep(.12,.72,r2*1.55);
  c = mix(c, vec3(.75,.02,.01)*(c.r+.25), uFlash);
  if(bm>.003){ // sangre en la lente: un líquido con grosor. Fina deja ver y tiñe; gruesa casi negra; el canto se oscurece al secarse y la luz resbala por arriba
    float g=smoothstep(.1,.85,bl.b), canto=smoothstep(.62,.18,bl.r)*smoothstep(.1,.2,bl.r);
    vec3 a=exp(-vec3(.55,4.2,4.6)*(.35+1.9*g)); vec3 q=c*a+vec3(.055,.002,.0015)*(1.-.75*g); q*=1.-.45*canto;
    vec3 nn=normalize(vec3(bn*9.,1.)); float br=pow(max(dot(nn,normalize(vec3(-.35,.62,.55))),0.),26.); q+=vec3(.5,.34,.3)*br*(.25+.75*g)*.5;
    c=mix(c,q,clamp(bm*(.55+.75*g),0.,.97)); }
  gl_FragColor=vec4(c*uFade,1.);
}`;
const BLUR_FRAG = `precision highp float; varying vec2 vUv; uniform sampler2D tS; uniform vec2 uD; uniform float uTh;
void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)/9.); vec3 s=min(texture2D(tS,vUv+uD*float(i)).rgb,vec3(6.)); if(uTh>0.){ float l=max(s.r,max(s.g,s.b)); s*=smoothstep(uTh*.6,uTh*1.7,l);} c+=s*k; w+=k;} gl_FragColor=vec4(c/w,1.); }`;
const FS_VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

// Ojo de cristal con fondo: blanco amarillento con venas, iris de fibras con dos tonos, borde oscuro y pupila de raja
function ojoVivo(claro, oscuro, size, raja) {
  const L = 512,
    M = L / 2,
    R = M * size,
    fibras = Array.from({ length: 260 }, () => [Math.random() * 6.283, 0.3 + Math.random() * 0.25, 0.7 + Math.random() * 0.3, Math.random()]),
    venas = Array.from({ length: 46 }, () => [Math.random() * 6.283, Math.random() * 0.5 - 0.25, 0.5 + Math.random() * 0.3, 0.6 + Math.random() * 2.4]);
  const mk = (em) => {
    const c = document.createElement('canvas');
    c.width = c.height = L;
    const g = c.getContext('2d', { willReadFrequently: true });
    const b = g.createRadialGradient(M, M, R * 0.9, M, M, M);
    b.addColorStop(0, em ? '#000' : '#b8a684');
    b.addColorStop(0.45, em ? '#000' : '#8a6a50');
    b.addColorStop(1, em ? '#000' : '#3a100c');
    g.fillStyle = b;
    g.fillRect(0, 0, L, L);
    if (!em)
      for (const [a, t, q, w] of venas) {
        g.strokeStyle = 'rgba(130,16,10,.62)';
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(M + M * Math.cos(a), M + M * Math.sin(a));
        g.bezierCurveTo(M + M * 0.85 * Math.cos(a + t), M + M * 0.85 * Math.sin(a + t), M + M * 0.7 * Math.cos(a - t), M + M * 0.7 * Math.sin(a - t), M + M * q * Math.cos(a + t * 0.4), M + M * q * Math.sin(a + t * 0.4));
        g.stroke();
      }
    const i = g.createRadialGradient(M, M, R * 0.15, M, M, R);
    i.addColorStop(0, claro);
    i.addColorStop(0.5, claro);
    i.addColorStop(0.82, oscuro);
    i.addColorStop(1, '#080302');
    g.fillStyle = i;
    g.beginPath();
    g.arc(M, M, R, 0, 7);
    g.fill();
    for (const [a, q0, q1, k] of fibras) {
      g.strokeStyle = k > 0.45 ? 'rgba(20,4,0,.5)' : em ? 'rgba(255,220,150,.28)' : 'rgba(255,225,160,.4)';
      g.lineWidth = 1 + k * 2;
      g.beginPath();
      g.moveTo(M + R * q0 * Math.cos(a), M + R * q0 * Math.sin(a));
      g.lineTo(M + R * q1 * Math.cos(a + 0.06), M + R * q1 * Math.sin(a + 0.06));
      g.stroke();
    }
    g.fillStyle = '#000';
    g.beginPath();
    g.ellipse(M, M, R * (raja ? 0.17 : 0.34), R * (raja ? 0.78 : 0.34), 0, 0, 7);
    g.fill();
    if (em) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#8a8a8a';
      g.fillRect(0, 0, L, L);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return [mk(false), mk(true)];
}
const OJO_VIVO = {
  otto: ['#ff9a1e', '#a81c04', 0.56, true],
  trasto: ['#ffd23a', '#b85a06', 0.56, false],
  bruno: ['#ff6a4a', '#8e0a12', 0.58, false],
  tima: ['#a8e04a', '#2c5a0c', 0.56, false],
  tiko: ['#7fd0ff', '#123f8e', 0.56, false],
  risco: ['#ffcf3a', '#8a4a06', 0.54, false],
};
function eyeTexture(col, size, ciego) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d', { willReadFrequently: true });
  const mk = (em) => {
    g.fillStyle = em ? '#000' : '#2a1f18';
    g.fillRect(0, 0, 256, 256);
    if (!em) {
      g.globalAlpha = 0.6;
      for (let i = 0; i < 34; i++) {
        const a = Math.random() * 6.28;
        g.strokeStyle = '#8d1f14';
        g.lineWidth = 0.8 + Math.random() * 1.6;
        g.beginPath();
        g.moveTo(128 + 126 * Math.cos(a), 128 + 126 * Math.sin(a));
        g.quadraticCurveTo(
          128 + 95 * Math.cos(a + 0.15),
          128 + 95 * Math.sin(a + 0.15),
          128 + 78 * Math.cos(a - 0.05),
          128 + 78 * Math.sin(a - 0.05),
        );
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    const R = 128 * size,
      gr = g.createRadialGradient(128, 128, R * 0.2, 128, 128, R);
    gr.addColorStop(0, em ? '#ffffff' : col);
    gr.addColorStop(0.45, col);
    gr.addColorStop(0.92, em ? '#000' : '#120a06');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(128, 128, R, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 6.283;
      g.beginPath();
      g.moveTo(128 + R * 0.42 * Math.cos(a), 128 + R * 0.42 * Math.sin(a));
      g.lineTo(128 + R * 0.95 * Math.cos(a), 128 + R * 0.95 * Math.sin(a));
      g.stroke();
    }
    g.fillStyle = '#000';
    g.beginPath();
    g.arc(128, 128, R * 0.4, 0, 7);
    g.fill();
    if (ciego) {
      // ojo muerto: cristal picado y lechoso, casi sin pupila, rayado y con la sangre seca en el borde
      const n = g.createRadialGradient(112, 118, 4, 128, 128, 126);
      n.addColorStop(0, em ? 'rgba(40,44,40,1)' : 'rgba(112,108,92,1)');
      n.addColorStop(0.5, em ? 'rgba(14,16,14,1)' : 'rgba(76,68,54,1)');
      n.addColorStop(0.8, em ? '#000' : 'rgba(44,18,12,1)');
      n.addColorStop(1, em ? '#000' : '#2a0a07');
      g.fillStyle = n;
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * 6.28,
          q = 14 + Math.random() * 96,
          x = 128 + q * Math.cos(a),
          y = 128 + q * Math.sin(a),
          l = 8 + Math.random() * 34;
        g.strokeStyle = i % 3 ? 'rgba(20,12,8,.55)' : em ? 'rgba(0,0,0,.6)' : 'rgba(110,14,8,.7)';
        g.lineWidth = 0.7 + Math.random() * 2.2;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + l * Math.cos(a + 1.1), y + l * Math.sin(a + 1.1));
        g.stroke();
      }
      // ni pupila: una raja que cruza el cristal y venas reventadas que nacen de ella
      g.strokeStyle = 'rgba(8,4,3,.9)';
      for (let i = 0; i < 15; i++) {
        let x = 40 + Math.random() * 176,
          y = 128 + (x - 128) * 0.55 + (Math.random() - 0.5) * 8;
        g.lineWidth = i < 3 ? 4 : 1.4;
        if (i > 8) g.strokeStyle = em ? '#000' : 'rgba(96,10,6,.85)';
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
          x += i < 3 ? 15 : (Math.random() - 0.5) * 26;
          y += i < 3 ? 8 + (Math.random() - 0.5) * 9 : (i % 2 ? 1 : -1) * Math.random() * 20;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    }
    const t = new THREE.Texture(g.getImageData(0, 0, 256, 256));
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return [mk(false), mk(true)];
}

// Mugre, desgaste y aceite sobre los muñecos. Crece con las noches (uG) y se calcula en espacio del modelo en reposo.
// bisagra de la mandíbula, vista desde la cabeza
const BISAGRA = { bruno: [0, 0.06, 0.03], tima: [0, 0.01, -0.02], otto: [0, 0.06, 0.03], tiko: [0, 0.06, 0.03], risco: [0, 0.06, 0.03], trasto: [0, 0.06, 0.03] };
const DECAY = `
float dh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float dn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wet=0.,torn=0.,edge=0.;
void decay(inout vec3 c){
  float g=uG,a=dn(vR*5.)*.55+dn(vR*13.)*.3+dn(vR*37.)*.15,l=dot(c,vec3(.3,.59,.11));
  c=mix(c,vec3(l)*vec3(1.02,.93,.78),.3*g);                                 // color comido por los años
  c*=mix(1.,.34+.8*smoothstep(.3,.6,a),.85*g);                                // roña
  float e=min(length((vR-uE[0])*vec3(1.,.8,1.)),length((vR-uE[1])*vec3(1.,.8,1.)));
  c*=mix(1.,smoothstep(uR*.95,uR*2.0,e+(a-.5)*.05),.92*g);                    // cuencas hundidas
  float dx=min(abs(vR.x-uE[0].x),abs(vR.x-uE[1].x)),y=uE[0].y-vR.y,st=dn(vec3(vR.x*46.,vR.y*2.2,vR.z*9.));
  float tear=smoothstep(uR*.75,uR*.1,dx+(st-.5)*.05)*smoothstep(-.02,.03,y)*smoothstep(.55,.08,y)*step(uE[0].z-.42,vR.z)*smoothstep(.25,.5,st);
  float drip=smoothstep(.66,.74,dn(vec3(vR.x*30.,vR.y*1.6,vR.z*30.)))*smoothstep(.36,.6,dn(vR*3.+4.));
  float mouth=uJ*smoothstep(.42,.6,dn(vR*vec3(18.,6.,18.)));
  // roturas de la funda: asoma el armazón de metal, con el borde deshilachado
  float q=dn(vR*5.1+2.7)*.86+dn(vR*17.)*.14, th=.735-.05*g, aa=max(fwidth(q)*1.2,.012); torn=smoothstep(th,th+aa,q)*step(uR*2.6,e)*(1.-uJ)*step(.6,g); edge=smoothstep(th-.045,th,q)*(1.-torn)*step(uR*2.6,e)*(1.-uJ);
  c=mix(c,c*1.5+.035,edge*g*.8);
  float rib=.5+.5*sin(vR.y*230.+dn(vR*20.)*3.),cab=smoothstep(.35,.5,abs(fract(vR.x*19.+vR.y*4.)-.5)*2.)*smoothstep(.2,.5,dn(vR*40.));
  c=mix(c,mix(vec3(.018,.017,.018),vec3(.16,.15,.15),rib*.7)+vec3(.13,.01,.005)*cab,torn);
  // costura central con puntadas
  float sx=abs(vR.x), seam=smoothstep(.0075,.002,sx)*step(.5,vR.y)*step(vR.y,uE[0].y-.32), sti=smoothstep(.030,.024,sx)*smoothstep(.62,.72,sin(vR.y*150.))*step(.5,vR.y)*step(vR.y,uE[0].y-.32);
  c*=1.-.85*seam*g; c=mix(c,vec3(.045,.038,.03),sti*.8*g);
  // sangre: chorrea de la boca al pecho, empapa los antebrazos y salpica las piernas
  float bz=0.;
  if(uB>.01){
    float my=uE[0].y-uR*2.4-vR.y,fr=smoothstep(-.12,.1,vR.z),ho=dn(vec3(vR.x*24.,vR.y*1.5,vR.z*24.)),gr; vec3 vq=vR+.07*vec3(dn(vR*13.)-.5,0.,dn(vR*13.+5.)-.5); gr=dn(vq*vec3(9.,4.,9.)+9.)*.5+dn(vq*vec3(38.,3.2,38.)+2.)*.28+dn(vR*47.)*.22; // se abre, se deshilacha y cae en regueros: nada de lunares
    float ch=smoothstep(-.03,.05,my)*smoothstep(.2+1.05*ho*ho,.02,my-.05)*smoothstep(.34+.12*gr,.1,abs(vR.x))*fr*smoothstep(.22,.42,ho);
    float an=uW*smoothstep(.43,.58,gr),pi=smoothstep(.95,.35,vR.y)*smoothstep(.56,.62,gr),sp=smoothstep(.69,.74,dn(vq*vec3(44.,15.,44.))*.8+dn(vR*90.)*.2)*smoothstep(.4,.6,dn(vR*4.+3.));
    bz=clamp(max(max(ch,an),max(max(pi*.9,sp),uJ*smoothstep(.36,.54,gr))),0.,1.)*uB;
  }
  wet=clamp(max(max(tear,drip*.8),mouth*.75),0.,1.)*g; c=mix(c,mix(vec3(.012,.008,.006),vec3(.17,.004,.003),max(max(mouth,tear*.85),drip*.7*step(.5,g))),wet*.93);
  float vi=smoothstep(.36,.6,dn(vR*4.3+31.)*.7+dn(vR*17.)*.3); c=mix(c,mix(mix(vec3(.24,.006,.004),vec3(.07,.002,.002),dn(vR*11.)),vec3(.055,.014,.008)*(.5+dn(vR*60.)),vi),bz*mix(.94,.8,vi)); wet=max(wet,bz*(1.-vi)*.8);
}`;
const LEGS = `
uniform mat4 uRest;uniform mat4 uRestI;uniform vec4 uL;uniform vec3 uT;uniform vec3 uCol;uniform vec4 uPan;uniform vec3 uOre;varying vec3 vR;
vec3 gira3(vec3 p,vec3 r){float a=length(r); if(a<1e-4) return p; vec3 k=r/a; return p*cos(a)+cross(k,p)*sin(a)+k*dot(k,p)*(1.-cos(a));}
vec3 carne(vec3 p,inout vec3 n,vec3 q0){ // la espalda se dobla de verdad: las piernas se quedan en su sitio y la tripa y las orejas llegan tarde
  float w=1.-smoothstep(.62,1.12,q0.y); vec3 h=vec3(0.,.74,0.); p=h+gira3(p-h,uCol*w); n=gira3(n,uCol*w); p.y+=.74*(1.-cos(length(uCol.xz)))*w;
  vec3 d=(q0-vec3(0.,.98,.16))/vec3(.30,.24,.26); float g=exp(-dot(d,d)*1.3); p+=(uPan.xyz+n*uPan.w)*g;
  float o=max(0.,q0.y-uOre.z); p.xz+=uOre.xy*o*o*9.; p.y-=dot(uOre.xy,uOre.xy)*o*6.; return p;
}
vec3 leg(vec3 p,inout vec3 n,vec3 q0){ // cadera y rodilla: solo la pieza del cuerpo, por debajo de la cadera
  float H=.74,K=.41,a=q0.x>0.?uL.x:uL.y,k=q0.x>0.?uL.z:uL.w;
  float wk=smoothstep(K+.05,K-.05,q0.y),wh=smoothstep(H+.05,H-.07,q0.y); float x=k*wk,c=cos(x),s=sin(x); p.yz=vec2(K,0.)+mat2(c,s,-s,c)*(p.yz-vec2(K,0.)); n.yz=mat2(c,s,-s,c)*n.yz;
  x=a*wh;c=cos(x);s=sin(x); p.yz=vec2(H,0.)+mat2(c,s,-s,c)*(p.yz-vec2(H,0.)); n.yz=mat2(c,s,-s,c)*n.yz;
  vec3 t=uT*smoothstep(H-.08,H+.16,q0.y),o=vec3(0.,H,0.),co=cos(t),si=sin(t); p-=o; // la cintura: el torso se dobla y se retuerce sobre las piernas
  mat2 rx=mat2(co.x,si.x,-si.x,co.x),ry=mat2(co.y,si.y,-si.y,co.y),rz=mat2(co.z,si.z,-si.z,co.z);
  p.xy=rz*p.xy; p.zx=ry*p.zx; p.yz=rx*p.yz; n.xy=rz*n.xy; n.zx=ry*n.zx; n.yz=rx*n.yz; return carne(p+o,n,q0);
}`;
// lo blando de cada uno: cuánta tripa le bota y cuánto se le van las orejas
const TRIPA = { bruno: 1, tiko: 0.85, tima: 0.3, otto: 0.35, risco: 0.25, trasto: 0.7 },
  OREJAS = { otto: 1, risco: 0.55, trasto: 0.6, tima: 0.35 };
// cada uno con su planta: Bruno ancho, Tima alta y flaca, Otto bajo y redondo, Tiko grande. En el ataque manda el encuadre y van a tamaño natural
const PLANTA = { bruno: [1.08, 0.99, 1.08], tima: [0.96, 0.92, 0.96], otto: [1, 1, 1], tiko: [1.02, 0.96, 1.02], risco: [1, 1, 1], trasto: [1, 1, 1] };
const ROTULO = {
  stage: ['PIZZA COMETA', -0.35, 2.96, -4.95, 1.65, 0.3, '#4af0ff', '#04121c'],
  office: ['PIZZA COMETA', 0, 2.6, -3.3, 1.5, 0.22, '#4af0ff', '#04121c'],
  reef: ['EL RINCÓN DE PINGO', 0, 2.61, -3.46, 2.05, 0.3, '#5fe9ff', '#03141c'],
};
const STAIN = `precision highp float;varying vec2 vUv;uniform float a,k,sd,l;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+sd)*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f4(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*9.1)*.08;}
float blob(vec2 p,float r){return smoothstep(r+.02,r-.03,length(p));}
void main(){vec2 u=vUv;float m=0.,e=smoothstep(0.,.08,u.x)*smoothstep(0.,.08,u.y)*smoothstep(0.,.08,1.-u.x)*smoothstep(0.,.08,1.-u.y);
if(k<.5){float d=length((u-.5)*2.);m=smoothstep(.05,-.05,d-.62+(f4(u*5.+sd)-.5)*1.1);m=max(m,step(.955,n(u*36.))*smoothstep(1.,.5,d));}
else if(k<1.5){float c=.5+(n(vec2(u.y*3.,sd))-.5)*.35;float w=.14+.24*n(vec2(u.y*5.,sd+4.))*smoothstep(1.05,.2,u.y)+.07*n(vec2(u.y*31.,sd+9.));m=smoothstep(w,w-.1,abs(u.x-c)+(n(u*vec2(26.,40.))-.5)*.13)*smoothstep(.34,.74,n(vec2((u.x-c)*22.+sd,u.y*1.7))*.62+n(vec2((u.x-c)*47.,u.y*3.1+3.))*.3+f4(u*vec2(5.,16.))*.3)*smoothstep(0.,.12,u.y);}
else {vec2 p=(u-vec2(.5,.66))*vec2(1.,1.35);m=blob(p*vec2(1.,.9),.13);for(int i=0;i<4;i++){float t=float(i),x=-.105+t*.07;for(int j=0;j<5;j++)m=max(m,blob(p-vec2(x*(1.+float(j)*.07),.14+float(j)*(.036-.004*abs(t-1.5))),.03));}for(int j=0;j<4;j++)m=max(m,blob(p-vec2(.15+float(j)*.03,-.02+float(j)*.03),.032));m*=.55+.6*f4(u*14.);
float dr=smoothstep(.5,.72,n(vec2(u.x*26.,sd)))*smoothstep(.13,.1,abs(u.x-.5))*smoothstep(.62,.6,u.y)*smoothstep(.02+.4*n(vec2(u.x*26.,9.)),.3,u.y+.05);m=max(m,dr*.9);}
if(k>2.5){vec2 c=u-vec2(.36,.62);float an=atan(c.y,c.x),d=length(c*vec2(1.,1.15)); // golpe con rayos desiguales, gotas finas y chorretones que caen con la gravedad
float ray=n(vec2(an*5.+sd,3.))*.6+n(vec2(an*17.+sd,8.))*.4;m=smoothstep(.02,-.02,d-.055-.20*pow(ray,3.)-(f4(u*9.+sd)-.5)*.07);
for(int i=0;i<34;i++){float t=float(i),a2=h(vec2(t,3.))*6.283,q0=.13+.34*pow(h(vec2(t,7.)),1.4);vec2 q=vec2(cos(a2),sin(a2)),p=c-q*q0;p=vec2(dot(p,q)*(1.-1.2*q0),dot(p,vec2(-q.y,q.x)));m=max(m,blob(p,.004+.022*pow(h(vec2(t,11.)),5.)));}
float dx=n(vec2(u.x*34.,sd+2.)),dl=.12+.5*pow(n(vec2(u.x*34.,sd+31.)),2.);m=max(m,smoothstep(.60,.70,dx)*smoothstep(.13,.09,abs(c.x))*step(c.y,.02)*smoothstep(dl,dl-.03,-c.y));}
m*=e*a;float w=pow(clamp(f4(u*24.+3.)*1.5-.45,0.,1.),5.)*m;gl_FragColor=vec4((mix(vec3(.13,.005,.003),vec3(.055,.002,.002),smoothstep(.35,1.,m))*clamp(m*1.4,0.,1.)+vec3(.30,.10,.08)*w)*l,1.-.9*clamp(m*1.3,0.,1.));} // tapa lo que hay debajo y deja rojo húmedo encima`;
const FL = -Math.PI / 2,
  STAINS = {
    // tipo (0 charco, 1 arrastre, 2 mano, 3 salpicadura), sitio, giro, tamaño, desde qué noche, azar
    dining: [
      [1, [0.35, 0.012, -3.3], [FL, 0, 0.5], [0.8, 2.6], 0.25, 3],
      [0, [0.7, 0.014, -2.6], [FL, 0, 0], [1.2, 1.0], 0.5, 5],
    ],
    kitchen: [
      [0, [0.35, 0.012, -2.75], [FL, 0, 0], [1.5, 1.1], 0.25, 8],
      [1, [-0.6, 0.014, -3.4], [FL, 0, 1.1], [0.7, 2.2], 0.5, 2],
    ],
    hallL: [
      [1, [0.1, 0.012, -4.6], [FL, 0, 0.06], [0.95, 4.6], 0.25, 7],
      [0, [-0.1, 0.014, -2.5], [FL, 0, 0], [1.2, 1.1], 0.75, 4],
    ],
    hallR: [[1, [0.05, 0.012, -4.2], [FL, 0, -0.08], [0.85, 3.8], 0.25, 9]],
    cornerL: [[0, [0.1, 0.012, -2.5], [FL, 0, 0], [1.6, 1.3], 0.25, 6]],
    reef: [[1, [0.1, 0.012, -3.1], [FL, 0, 0.12], [0.8, 2.4], 0.5, 1]],
    office: [],
  };
export class World {
  constructor(canvas, base = 'assets/') {
    this.canvas = canvas;
    this.tactil = matchMedia('(pointer:coarse)').matches;
    this.base = base;
    this.t = 0;
    this.rooms = {};
    this.chars = {};
    this.view = null;
    this.quality = 2;
    this.scale = 1;
    this.look = { yaw: 0, pitch: 0, ty: 0, tp: 0 };
    this.doors = { L: 0, R: 0 };
    this.lights = { L: 0, R: 0, F: 0, C: 0 };
    this.on = { L: false, R: false };
    this.power = 1;
    this.powerT = 1;
    this.fx = { stat: 0, flash: 0, fade: 1, fadeT: 1, shake: 0 };
    this.reduced = false;
    this.bright = 1;
    this.gore = true;
    this.jump = null;
    this.eyesOnly = false;
    this.zoom = 1;
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }));
    r.toneMapping = THREE.NoToneMapping;
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.autoClear = false;
    r.info.autoReset = false;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(60, 1, 0.05, 30);
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.scene.environmentIntensity = 0.1;
    // Conjunto fijo de luces: se recolocan en cada sala, así nunca hay que recompilar shaders a mitad de partida.
    this.amb = new THREE.HemisphereLight('#fff', '#0a0806', 1);
    this.key = this.foco(10);
    this.rim = new THREE.PointLight('#fff', 10, 0, 2);
    this.fill = this.foco(0);
    r.shadowMap.enabled = true;
    r.localClippingEnabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene.add(this.amb, this.key, this.key.target, this.rim, this.fill, this.fill.target);
    this.rt = null;
    const quad = new THREE.PlaneGeometry(2, 2);
    this.fsScene = new THREE.Scene();
    this.fsCam = new THREE.Camera();
    this.fsQuad = new THREE.Mesh(quad);
    this.fsQuad.frustumCulled = false;
    this.fsScene.add(this.fsQuad);
    const U = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
    this.post = new THREE.ShaderMaterial({
      vertexShader: FS_VERT,
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: U({
        tS: null,
        tB: null,
        uT: 0,
        uCam: 0,
        uNoc: 0,
        uGar: 0,
        uStat: 0,
        uVig: 0.75,
        uAb: 1,
        uFlash: 0,
        uFade: 1,
        uExp: 1.15,
        uGrain: 0.03,
        uBloom: 0.5,
        tF: null,
        uF: 0,
        uLift: 0,
        uRes: new THREE.Vector2(),
        uTint: new THREE.Vector3(0.88, 1.04, 0.98),
        tBl: this.lensBlood(),
        uBl: 0,
        uBt: 0,
        uBf: new THREE.Vector4(1, 1, 0, 0),
      }),
    });
    this.blur = new THREE.ShaderMaterial({
      vertexShader: FS_VERT,
      fragmentShader: BLUR_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: U({ tS: null, uD: new THREE.Vector2(), uTh: 0 }),
    });
    this.initBlood();
    this.spark(0, -99, 0, 0);
    this.loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    this.shadowTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d'),
        q = g.createRadialGradient(64, 64, 6, 64, 64, 62);
      q.addColorStop(0, 'rgba(0,0,0,.92)');
      q.addColorStop(0.45, 'rgba(0,0,0,.55)');
      q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 128, 128);
      // y una mancha más negra debajo de cada pie: así pesan y no flotan
      for (const x of [47, 81]) {
        const f = g.createRadialGradient(x, 66, 3, x, 66, 21);
        f.addColorStop(0, 'rgba(0,0,0,.95)');
        f.addColorStop(0.5, 'rgba(0,0,0,.7)');
        f.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = f;
        g.fillRect(0, 0, 128, 128);
      }
      return new THREE.CanvasTexture(c);
    })();
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.lost = true;
      this.onLost?.();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.lost = false;
      this.onRestored?.();
    });
    this.resize();
  }

  // Focos con sombra: siguen al muñeco que se ve y le hacen sombra sobre sí mismo.
  foco(i) {
    const l = new THREE.SpotLight('#fff', i, 0, 1.15, 0.6, 2);
    l.castShadow = true;
    l.shadow.mapSize.setScalar(this.tactil ? 1024 : 2048); // en móvil, sombras ligeras
    l.shadow.camera.near = 0.08;
    l.shadow.camera.far = 9;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.012;
    l.shadow.radius = 3;
    return l;
  }
  apunta() {
    let n = 0,
      x = 0,
      z = 0,
      y = 0,
      best = null,
      bd = 1e9;
    for (const c of Object.values(this.chars))
      if (c.root.visible) {
        const h = c.bones.head.getWorldPosition((this._ha ||= new THREE.Vector3()));
        n++;
        x += h.x;
        y += h.y;
        z += h.z;
        const d = h.distanceToSquared(this.fill.position);
        if (d < bd) {
          bd = d;
          (best ||= new THREE.Vector3()).copy(h);
        }
      }
    for (const l of [this.key, this.fill]) {
      l.shadow.autoUpdate = n > 0 && l.intensity > 0.02 && this.quality > 0;
      if (l.shadow.autoUpdate) l.shadow.needsUpdate = true;
    }
    if (n) this.key.target.position.set(x / n, y / n - (this.jump ? 0 : 0.5), z / n);
    else this.key.target.position.set(0, 1, -3.5);
    if (this.apuntaA) this.fill.target.position.copy(this.apuntaA);
    else if (best) this.fill.target.position.copy(best);
    this.key.target.updateMatrixWorld();
    this.fill.target.updateMatrixWorld();
  }

  peina(c) {
    // tantas capas como píxeles mide el pelo en pantalla
    if (!c.pelos) return;
    const h = c.bones.head.getWorldPosition((this._hc ||= new THREE.Vector3())),
      d = Math.max(0.3, h.distanceTo(this.cam.position)),
      px = (0.018 * this.r.getDrawingBufferSize((this._sz ||= new THREE.Vector2())).y) / (2 * d * Math.tan(rad(this.cam.fov) / 2)),
      n = px < 1 ? 0 : Math.min(CAPAS[this.quality], Math.ceil(px * 1.1) + 1);
    c.uN.value = n || 1;
    for (const m of c.pelos) {
      m.visible = n > 0;
      m.geometry.instanceCount = n;
    }
  }
  // --- sangre ---
  lensBlood() {
    // rojo: cuánta hay; verde: cuándo llega (primero salpica, luego escurre); azul: grosor
    const W = 896,
      H = 504,
      a = new Uint8Array(W * H * 4),
      th = new Float32Array(W * H),
      at = new Float32Array(W * H).fill(1),
      R = Math.random;
    const dab = (x, y, r, t, k = 1, st = 1, an = 0) => {
      const p1 = R() * 6.3,
        p2 = R() * 6.3,
        ir = r > 5 ? 0.1 : 0.05,
        e = r * st * 1.35,
        c = Math.cos(an),
        s = Math.sin(an);
      for (let j = Math.max(0, (y - e) | 0); j < Math.min(H, y + e + 1); j++)
        for (let i = Math.max(0, (x - e) | 0); i < Math.min(W, x + e + 1); i++) {
          const u = ((i - x) * c + (j - y) * s) / st,
            v = -(i - x) * s + (j - y) * c,
            g = Math.atan2(v, u),
            q = r * (1 + ir * (Math.sin(g * 3 + p1) * 0.6 + Math.sin(g * 7 + p2) * 0.4)),
            d = 1 - (u * u + v * v) / (q * q);
          if (d > 0) {
            const n = j * W + i,
              z = Math.sqrt(d) * k;
            if (z > th[n]) th[n] = z;
            if (t < at[n]) at[n] = t;
          }
        }
    };
    // tres golpes, cada uno de su lado: un cuajarón roto en el borde, un abanico de gotas que huye de él y algún chorretón
    const chorro = (x, y, w, L, t) => {
      let px = x,
        dr = 0;
      for (let d = 0; d < L; d += 1.2) {
        dr = dr * 0.9 + (R() - 0.5) * 0.16;
        px += dr;
        dab(px, y - d, w * (0.34 + 0.66 * Math.exp(-d / 20)) * (0.85 + 0.3 * R()), t + 0.6 * Math.pow(d / 200, 0.7), 0.42);
      }
      dab(px, y - L, w * 0.85, t + 0.6 * Math.pow(L / 200, 0.7), 0.7, 1.5, 1.57);
    };
    const giro = R() * 6.283,
      GOLPES = [1, 0.62, 0.4];
    GOLPES.forEach((F, s) => {
      const an = giro + s * 2.1 + (R() - 0.5) * 0.9,
        x = W * (0.5 + Math.cos(an) * 0.52),
        y = H * (0.5 + Math.sin(an) * 0.54),
        ha = Math.atan2(H / 2 - y, W / 2 - x) + (R() - 0.5) * 1.1, // hacia dónde salió disparada
        t = s * 0.16;
      for (let k = 0; k < 16 * F + 4; k++) {
        const b = R() * 6.283,
          q = R() ** 0.7 * 74 * F;
        dab(x + Math.cos(b) * q, y + Math.sin(b) * q * 0.7, (10 + R() * 26) * F, t + q * 0.0004, 1, 1 + R() * 0.7, ha + (R() - 0.5) * 0.8);
      }
      for (let k = 0; k < 150 * F; k++) {
        const lejos = R() ** 1.7,
          b = ha + (R() - 0.5) * (0.35 + (1 - lejos) * 1.1),
          q = (50 + lejos * 330) * (0.6 + F * 0.4),
          z = (0.7 + R() ** 5 * 11) * (1.15 - lejos * 0.6);
        dab(x + Math.cos(b) * q, y + Math.sin(b) * q, z, t + 0.02 + lejos * 0.05, 0.9, 1.1 + R() * (z < 3 ? 3.4 : 1), b);
        if (z > 6 && R() < 0.5) chorro(x + Math.cos(b) * q, y + Math.sin(b) * q, 1.6 + R() * 1.4, 18 + R() ** 2 * 130, t + 0.12);
      }
      for (let k = 0; k < 4 * F; k++) chorro(x + (R() - 0.5) * 110 * F, y, 2 + R() * 3, 50 + R() * 170, t + 0.12);
      // un restregón: alguien ha pasado los dedos
      if (s === 1) {
        const b = ha + 0.5;
        for (let f = 0; f < 4; f++)
          for (let d = 0; d < 120 + f * 14; d += 3)
            dab(
              x + Math.cos(b) * (40 + d) - Math.sin(b) * (f * 15 + d * 0.05),
              y + Math.sin(b) * (40 + d) + Math.cos(b) * (f * 15 + d * 0.05),
              5 * (1 - d / 170) * (0.7 + R() * 0.5),
              t + 0.04 + d * 0.0004,
              0.2 + R() * 0.08,
              2.2,
              b,
            );
      }
    });
    // la sangre se agarra y se rompe: se retuerce el dibujo entero con dos ruidos, para que ninguna gota quede redonda
    {
      const ruido = (paso) => {
          const w = Math.ceil(W / paso) + 2,
            g = Float32Array.from({ length: w * (Math.ceil(H / paso) + 2) }, () => R() * 2 - 1);
          return (x, y) => {
            const i = Math.floor(x / paso),
              j = Math.floor(y / paso);
            let u = x / paso - i,
              v = y / paso - j;
            u *= u * (3 - 2 * u);
            v *= v * (3 - 2 * v);
            const q = j * w + i;
            return (g[q] * (1 - u) + g[q + 1] * u) * (1 - v) + (g[q + w] * (1 - u) + g[q + w + 1] * u) * v;
          };
        },
        N = [ruido(21), ruido(21), ruido(7), ruido(7), ruido(3)],
        th0 = th.slice(),
        at0 = at.slice();
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = clamp(Math.round(x + N[0](x, y) * 13 + N[2](x, y) * 6), 0, W - 1),
            j = clamp(Math.round(y + N[1](x, y) * 13 + N[3](x, y) * 6), 0, H - 1),
            n = y * W + x;
          th[n] = Math.max(0, th0[j * W + i] * (0.86 + 0.22 * N[4](x, y)) - 0.05);
          at[n] = at0[j * W + i];
        }
    }
    const box = (o, d) => {
        const c = o.slice();
        for (let n = d; n < c.length - d; n++) o[n] = (c[n - d] + 2 * c[n] + c[n + d]) / 4;
      },
      low = (d) => {
        const c = at.slice();
        for (let n = d; n < c.length - d; n++) at[n] = Math.min(c[n - d], c[n], c[n + d]);
      };
    for (let i = 0; i < 2; i++) {
      box(th, 1);
      box(th, W);
    }
    for (let i = 0; i < 3; i++) {
      low(1);
      low(W);
    } // bordes suaves
    for (let n = 0; n < W * H; n++) {
      a[n * 4] = Math.min(1, th[n] * 2.4) * 255;
      a[n * 4 + 1] = at[n] * 255;
      a[n * 4 + 2] = th[n] * 255;
      a[n * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(a, W, H);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }
  initBlood() {
    // gotas con gravedad, roce del aire y choque con mesa, suelo y lente
    const n = 420,
      geo = new THREE.SphereGeometry(1, 10, 8),
      gp = geo.attributes.position;
    for (let i = 0; i < gp.count; i++) {
      const x = gp.getX(i),
        y = gp.getY(i),
        z = gp.getZ(i),
        f = (1 + 0.22 * Math.sin(x * 4.1 + y * 3.3) + 0.16 * Math.sin(z * 6.7 - x * 2.9)) * (z < 0 ? 1 - 0.75 * -z : 1);
      gp.setXYZ(i, x * f, y * f, z < 0 ? z * 1.7 : z * 0.7);
    }
    geo.computeVertexNormals(); /* gota irregular con cola */
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#2e0201', roughness: 0.2, metalness: 0 }), n);
    m.frustumCulled = false;
    m.visible = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(m);
    this.drops = { m, n, next: 0, p: new Float32Array(n * 3), v: new Float32Array(n * 3), r: new Float32Array(n), s: new Uint8Array(n) };
    this.wetL = this.lensT = 0;
  }
  bleed(o, dir, count, speed = 3.2) {
    if (!this.gore) return;
    const D = this.drops;
    D.m.visible = true;
    count = Math.round(count * 2.8);
    for (let i = 0; i < count; i++) {
      const k = D.next;
      D.next = (k + 1) % D.n;
      const v = speed * (0.35 + Math.random() * 0.9);
      for (let a = 0; a < 3; a++) {
        D.p[k * 3 + a] = o[a] + (Math.random() - 0.5) * 0.09;
        D.v[k * 3 + a] = (dir[a] + (Math.random() - 0.5) * 0.95) * v;
      }
      D.r[k] = 0.0009 + Math.random() ** 6 * 0.0052;
      D.s[k] = 1;
    }
  }
  stepBlood(dt) {
    const D = this.drops;
    if (!D.m.visible) return;
    const M = (this._m ||= new THREE.Matrix4()),
      Q = (this._q2 ||= new THREE.Quaternion()),
      P = (this._p ||= new THREE.Vector3()),
      S = (this._s ||= new THREE.Vector3()),
      U = (this._u ||= new THREE.Vector3(0, 0, 1)),
      W = (this._w ||= new THREE.Vector3());
    const h = Math.min(dt, 0.05);
    for (let k = 0; k < D.n; k++) {
      const i = k * 3,
        r = D.r[k];
      if (D.s[k] === 1) {
        const vx = D.v[i],
          vy = D.v[i + 1],
          vz = D.v[i + 2],
          sp = Math.hypot(vx, vy, vz),
          drag = Math.min(1, (0.0009 / r) * sp * h);
        D.v[i] -= vx * drag;
        D.v[i + 1] -= vy * drag + 9.81 * h;
        D.v[i + 2] -= vz * drag;
        for (let a = 0; a < 3; a++) D.p[i + a] += D.v[i + a] * h;
        const [x, y, z] = [D.p[i], D.p[i + 1], D.p[i + 2]];
        if (z > -0.12 && Math.abs(x) < 0.3 && Math.abs(y - 1.5) < 0.25) {
          D.s[k] = 0;
          this.wetL = Math.min(1, this.wetL + 0.12);
        } else if (z > 0.4) D.s[k] = 0;
        else {
          const top = Math.abs(x) < 1.25 && z > -1.76 && z < -0.94 ? 0.787 : 0.004;
          if (y < top) {
            D.p[i + 1] = top;
            D.s[k] = 2;
            D.r[k] = r * (1.6 + Math.min(2.6, sp * 0.45));
          }
        }
      }
      P.set(D.p[i], D.p[i + 1], D.p[i + 2]);
      if (D.s[k] === 1) {
        W.set(D.v[i], D.v[i + 1], D.v[i + 2]);
        const sp = W.length();
        Q.setFromUnitVectors(U, W.normalize());
        const st = 1 + Math.min(9, sp * 1.5); // a esa velocidad una gota es un hilo, no una lenteja
        S.set(r / Math.sqrt(st), r / Math.sqrt(st), r * st);
      } else if (D.s[k] === 2) {
        Q.identity();
        S.set(D.r[k], 0.0012, D.r[k]);
      } else S.setScalar(0);
      D.m.setMatrixAt(k, M.compose(P, Q, S));
    }
    D.m.instanceMatrix.needsUpdate = true;
  }
  // Chispas y fogonazo: lo que se arregla, se quema o se corta se ve también en la sala
  spark(x, y, z, n = 40, color = '#ffc46a') {
    const N = 160,
      S = (this.chispas ||= (() => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(-99), 3));
        const m = new THREE.Points(
          g,
          new THREE.PointsMaterial({ size: 0.028, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        m.frustumCulled = false;
        const l = new THREE.PointLight('#fff', 0, 7, 1.6);
        this.scene.add(m, l);
        return { m, l, v: new Float32Array(N * 3), life: new Float32Array(N), next: 0 };
      })());
    S.m.material.color.set(color);
    S.l.color.set(color);
    S.l.position.set(x, y, z);
    S.l.intensity = this.reduced ? 2 : 9;
    const p = S.m.geometry.attributes.position.array;
    for (let i = 0; i < n; i++) {
      const k = S.next;
      S.next = (k + 1) % N;
      const a = Math.random() * 6.28,
        u = 0.8 + Math.random() * 2.6;
      p.set([x, y, z], k * 3);
      S.v.set([Math.cos(a) * u, 0.6 + Math.random() * 2.4, Math.sin(a) * u], k * 3);
      S.life[k] = 0.4 + Math.random() * 0.9;
    }
  }
  stepSpark(dt) {
    const S = this.chispas;
    if (!S) return;
    const p = S.m.geometry.attributes.position,
      a = p.array,
      h = Math.min(dt, 0.05);
    S.l.intensity *= Math.exp(-7 * h);
    let vivas = 0;
    for (let k = 0; k < S.life.length; k++) {
      if (S.life[k] <= 0) continue;
      const i = k * 3;
      S.life[k] -= h;
      if (S.life[k] <= 0) {
        a[i + 1] = -99;
        continue;
      }
      vivas++;
      S.v[i + 1] -= 9.8 * h;
      for (let c = 0; c < 3; c++) a[i + c] += S.v[i + c] * h;
      if (a[i + 1] < 0.02) {
        a[i + 1] = 0.02;
        S.v[i + 1] *= -0.35;
        S.v[i] *= 0.6;
        S.v[i + 2] *= 0.6;
      }
    }
    S.m.visible = vivas > 0;
    p.needsUpdate = true;
  }
  newBlood() {
    const L = (this.bloods ||= [this.post.uniforms.tBl.value]);
    if (L.length < 4) L.push(this.lensBlood());
    const z = 0.72 + Math.random() * 0.26,
      o = (1 - z) * 0.5;
    this.post.uniforms.tBl.value = L[Math.floor(Math.random() * L.length)];
    this.post.uniforms.uBf.value.set(Math.random() < 0.5 ? z : -z, z, (Math.random() * 2 - 1) * o, (Math.random() * 2 - 1) * o);
  }
  clearBlood() {
    const D = this.drops;
    D.s.fill(0);
    D.m.visible = false;
    this.wetL = this.lensT = 0;
  }
  stains(night) {
    this.stain = this.gore ? clamp((night - 1) / 4, 0, 1) : 0;
    for (const r of Object.values(this.rooms))
      for (const d of r.stains || []) {
        d.visible = this.stain >= d.userData.min;
        d.material.uniforms.a.value = Math.min(1, 0.45 + this.stain * 0.6);
      }
  }
  roomStains(room, list) {
    // manchas del suelo y las paredes: tapan la pared y brillan según la luz que haya
    if (!list) return;
    room.stains = [];
    for (const [kind, p, rot, size, min, seed] of list) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(...size),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.SrcAlphaFactor,
          uniforms: { l: { value: 1 }, a: { value: 1 }, k: { value: kind }, sd: { value: seed } },
          vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: STAIN,
        }),
      );
      m.position.set(...p);
      m.rotation.set(...rot);
      m.userData.min = min;
      m.visible = false;
      m.renderOrder = 1;
      const seca = room.v === undefined || rot[0] === 0 ? 0.42 : 0.8;
      m.onBeforeRender = () => {
        const l = clamp(room.uni?.uK.value.x ?? 1, 0, 1.2) * seca;
        if (m.material.uniforms.l.value !== l) {
          m.material.uniforms.l.value = l;
          m.material.uniformsNeedUpdate = true;
        }
      };
      room.group.add(m);
      room.stains.push(m);
    }
  }

  // --- carga ---
  async load(rooms, chars, progress) {
    const jobs = [];
    let done = 0;
    const step = (p) => {
      jobs.push(
        p.then((v) => {
          done++;
          progress?.(done / jobs.length);
          return v;
        }),
      );
    };
    for (const k of rooms) if (!this.rooms[k]) step(this.loadRoom(k));
    for (const k of chars) if (!this.chars[k]) step(this.loadChar(k));
    await Promise.all(jobs);
  }
  async tex(name) {
    const t = await new Promise((ok, no) =>
      new THREE.TextureLoader().load(this.base + name, ok, undefined, () => no(new Error('No se pudo cargar ' + name))),
    );
    // En móvil la sala se guarda a dos tercios: casi no se nota y ocupa menos de la mitad de memoria
    if (matchMedia('(pointer:coarse)').matches && t.image.width > 1800) {
      const k = 2 / 3,
        c = document.createElement('canvas');
      c.width = Math.round(t.image.width * k);
      c.height = Math.round(t.image.height * k);
      c.getContext('2d').drawImage(t.image, 0, 0, c.width, c.height);
      t.image = c;
    }
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    return t;
  }
  async loadRoom(k) {
    const off = k === 'office',
      names = off ? ['office_base', 'office_L', 'office_R', 'office_cerrada'] : VACIA[k] ? [k, k + '_vacia'] : [k];
    const [g, ...tx] = await Promise.all([
      this.loader.loadAsync(this.base + k + '.glb'),
      ...names.map((n) => this.tex('sala_' + n + '.webp')),
    ]);
    const v = { ...DEF, ...V[k] },
      group = new THREE.Group();
    group.visible = false;
    const uni = {
      tA: { value: tx[0] },
      uC: { value: new THREE.Vector3(0, v.h, -v.y) },
      uR: { value: new THREE.Vector4(rad(-v.lon), rad(v.lon * 2), rad(v.lat[0]), rad(v.lat[1] - v.lat[0])) },
      uK: { value: new THREE.Vector3(1, 1, 1) },
      uGlow: { value: 1.2 },
      uLamp: { value: new THREE.Vector3() },
    };
    if (VACIA[k]) Object.assign(uni, { tV: { value: tx[1] }, uCaja: { value: new THREE.Vector2(...VACIA[k]) } });
    if (off)
      Object.assign(uni, {
        tL: { value: tx[1] },
        tR: { value: tx[2] },
        tD: { value: tx[3] },
        kL: { value: 0 },
        kR: { value: 0 },
        kF: { value: 0 },
        uShut: { value: new THREE.Vector2() },
        uHaz: { value: new THREE.Vector3(0, 0, 1) },
        uMiedo: { value: 0 },
      });
    const mk = (extra) =>
      new THREE.ShaderMaterial({
        vertexShader: PANO_VERT,
        fragmentShader: PANO_FRAG,
        side: THREE.DoubleSide,
        defines: off ? { OFFICE: 1 } : VACIA[k] ? { VACIA: 1 } : {},
        uniforms: { ...uni, uShift: { value: 0 }, ...(off ? { uDoor: { value: 0 } } : {}), ...extra },
      });
    const shell = mk(),
      room = { group, uni, v };
    g.scene.updateMatrixWorld(true);
    const ms = [];
    g.scene.traverse((o) => o.isMesh && ms.push(o));
    for (const o of ms) {
      const m = new THREE.Mesh(o.geometry, shell);
      m.applyMatrix4(o.matrixWorld);
      m.frustumCulled = false;
      const nm = o.name + (o.parent?.name || '');
      const d = /door([LR])/.exec(nm);
      if (d) {
        m.material = mk({ uDoor: { value: 1 } });
        m.userData.y0 = m.position.y;
        room['door' + d[1]] = m;
      }
      group.add(m);
    }
    this.roomStains(room, STAINS[k]);
    room.env = this.envOf(tx[0].image, v);
    if (off) this.officeExtras(room);
    if (ROTULO[k]) this.rotulo(room, ROTULO[k]);
    if (esNavidad()) {
      const a = salaNavidad(k);
      if (a) group.add(a);
    }
    this.scene.add(group);
    this.rooms[k] = room;
    for (const t of tx) this.r.initTexture(t);
    return room;
  }
  rotulo(room, [txt, x, y, z, w, h, c, bg]) {
    // letras de neón nítidas delante de las del fondo, que a esa distancia se empastan. Cada noche se pueden fundir algunas
    const H = 128,
      W = Math.round((H * w) / h),
      cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d'),
      t = new THREE.CanvasTexture(cv);
    const pinta = (txt, c, fundidas = []) => {
      g.globalAlpha = 1;
      g.shadowBlur = 0;
      g.clearRect(0, 0, W, H);
      g.fillStyle = bg;
      g.beginPath();
      g.roundRect(2, 2, W - 4, H - 4, 26);
      g.fill();
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      let s = 96;
      do g.font = `${--s}px Bungee, Impact, sans-serif`;
      while (g.measureText(txt).width > W - 44);
      const x0 = (W - g.measureText(txt).width) / 2;
      [...txt].forEach((l, i) => {
        const x = x0 + g.measureText(txt.slice(0, i)).width,
          y = H / 2 + 6;
        g.globalAlpha = 1;
        g.lineWidth = 7;
        if (fundidas.includes(i)) {
          g.shadowBlur = 0;
          g.strokeStyle = '#1b3038';
          g.strokeText(l, x, y);
          return;
        }
        g.shadowColor = c;
        g.fillStyle = c;
        g.shadowBlur = 22;
        g.fillText(l, x, y);
        g.shadowBlur = 6;
        g.fillText(l, x, y);
        g.shadowBlur = 0;
        g.globalAlpha = 0.75;
        g.fillStyle = '#fff1e4';
        g.strokeStyle = c;
        g.fillText(l, x, y);
        g.globalAlpha = 1;
        g.strokeText(l, x, y);
      });
      t.needsUpdate = true;
    };
    pinta(txt, c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 16;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(x, y, z);
    room.neon = { pinta, txt, c, k: 1 };
    m.onBeforeRender = () => {
      m.material.color.setScalar(clamp(room.uni?.uK.value.x ?? 1, 0, 1.1) * 0.95 * room.neon.k);
    };
    room.group.add(m);
  }
  envOf(img, v) {
    // la propia sala ilumina y se refleja en los muñecos
    const W = 256,
      H = 128,
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d'),
      x = (0.25 - v.lon / 360) * W,
      w = (v.lon / 180) * W,
      y = (0.5 - v.lat[1] / 180) * H,
      h = ((v.lat[1] - v.lat[0]) / 180) * H;
    g.fillStyle = '#050506';
    g.fillRect(0, 0, W, H);
    g.save();
    g.scale(-1, 1);
    g.globalAlpha = 0.5;
    g.drawImage(img, -(x + W / 2 + w), y, w, h);
    g.restore();
    g.globalAlpha = 1;
    for (const o of [0, W]) g.drawImage(img, x + o, y, w, h);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.SRGBColorSpace;
    const pm = (this.pm ||= new THREE.PMREMGenerator(this.r)),
      e = pm.fromEquirectangular(t).texture;
    t.dispose();
    return e;
  }
  officeExtras(room) {
    const fan = new THREE.Group();
    fan.position.set(1.02, 1.085, -1.4);
    const mat = new THREE.MeshStandardMaterial({
      color: '#4a5058',
      roughness: 0.4,
      metalness: 0.6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Shape();
      s.moveTo(0.02, -0.02);
      s.quadraticCurveTo(0.1, -0.075, 0.155, -0.03);
      s.quadraticCurveTo(0.165, 0.03, 0.12, 0.055);
      s.quadraticCurveTo(0.06, 0.04, 0.02, 0.02);
      const b = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), mat);
      b.rotation.z = (i * Math.PI) / 2;
      b.rotation.x = 0.25;
      fan.add(b);
    }
    // en Pizza Cometa no hay ventilador, reloj ni cartel de turno colgando: delante está la entrada abierta
    room.fan = fan;
    const art = (w, h, f) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.MeshBasicMaterial({ map: t });
      m.userData.draw = (...a) => {
        f(c.getContext('2d'), ...a);
        t.needsUpdate = true;
      };
      (room.lit ||= []).push(m);
      return m;
    };
    room.clock = art(256, 256, (g, h) => {
      g.fillStyle = '#17120f';
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#b9ae94';
      g.beginPath();
      g.arc(128, 128, 112, 0, 7);
      g.fill();
      g.strokeStyle = '#1b1512';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        g.lineWidth = i % 3 ? 4 : 9;
        g.beginPath();
        g.moveTo(128 + 92 * Math.sin(a), 128 - 92 * Math.cos(a));
        g.lineTo(128 + 106 * Math.sin(a), 128 - 106 * Math.cos(a));
        g.stroke();
      }
      for (const [a, l, w] of [
        [(h / 12) * 2 * Math.PI, 54, 12],
        [(h % 1) * 2 * Math.PI, 84, 7],
      ]) {
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(128, 128);
        g.lineTo(128 + l * Math.sin(a), 128 - l * Math.cos(a));
        g.stroke();
      }
    });
    room.clock.userData.draw(0);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.172, 40), room.clock);
    face.position.set(0.38, 2.2, -3.3);
    room.note = art(360, 480, (g, L) => {
      g.fillStyle = '#cbbf9f';
      g.fillRect(0, 0, 360, 480);
      g.fillStyle = 'rgba(70,40,15,.16)';
      for (let i = 0; i < 30; i++) g.fillRect(Math.random() * 360, Math.random() * 480, Math.random() * 70, 2);
      g.beginPath();
      g.arc(270, 390, 52, 0, 7);
      g.lineWidth = 9;
      g.strokeStyle = 'rgba(80,45,15,.3)';
      g.stroke();
      g.fillStyle = '#17110d';
      L.forEach(([t, z, c], i) => {
        g.fillStyle = c || '#17110d';
        g.font = `${z}px Bungee, Impact, sans-serif`;
        g.textAlign = 'center';
        g.fillText(t, 180, 80 + i * 72, 330);
      });
    });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), room.note);
    paper.position.set(-0.55, 1.73, -3.3);
    paper.rotation.z = 0.05;
    paper.visible = false;
    room.group.add(paper);
    room.paper = paper;
    room.note.userData.draw([
      ['TURNO DE NOCHE', 34],
      ['12 A 6', 60],
    ]);
    // pantallas vivas sobre los monitores renderizados
    // Los tres monitores enseñan las cámaras de verdad; a veces, un ojo
    room.screens = [];
    const vs = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fs = `precision highp float;varying vec2 vUv;uniform float t,k,e,g;uniform vec3 c;uniform vec4 w;uniform sampler2D m,lab;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 p=(vUv-.5)*2.;p*=1.+.07*dot(p.yx,p.yx);vec2 q=abs(p);float ma=smoothstep(1.,.975,max(q.x,q.y));float ed=pow(max(q.x,q.y),6.);vec2 v=p*.5+.5;
      float n=h(floor(v*vec2(150.,104.))+floor(t*18.)),tr=step(.985,h(vec2(floor(v.y*22.),floor(t*6.))))*.05;v.x+=tr;
      float l=dot(pow(max(texture2D(m,w.xy+v*w.zw).rgb,0.),vec3(.62)),vec3(.35,.5,.15));float s=.72+.28*sin(v.y*330.),bar=smoothstep(.09,0.,abs(fract(v.y-t*.13)-.5));
      vec3 o=c*(l*1.5+.05+n*.09+bar*.06)*s;float tx=texture2D(lab,v).r*(.75+.25*step(.5,fract(t*.7))*step(v.y,.2)+.0);o+=c*tx*.9;
      vec2 z=(v-.5)*vec2(1.39,1.);float al=smoothstep(.03,0.,abs(z.y)-.30*(1.-pow(abs(z.x)/.62,2.)));vec2 i=z-vec2(g*.25,0.);float r=length(i);float ey=al*(.2+smoothstep(.24,.21,r)*1.2*(.55+.45*sin(atan(i.y,i.x)*31.+r*40.))-smoothstep(.1,.085,r)*3.);
      o=mix(o,vec3(1.,.08,.04)*max(ey,0.)*s+n*.06*vec3(1.,.2,.1),e);o*=1.-.75*ed;gl_FragColor=vec4(mix(vec3(.004),o*k,ma),1.);}`;
    for (const [x, y, z, w, ry, c, txt, win, view] of [
      [-0.75, 1.015, -1.466, 0.35, 20, '#5fd6c4', 'CAM 04', [0.32, 0.34, 0.36, 0.44], 'hallL'],
      [0.773, 0.995, -1.473, 0.32, -20, '#ff6a54', 'SISTEMA', [0.3, 0.38, 0.4, 0.44], 'reef'],
    ]) {
      const cv = document.createElement('canvas');
      cv.width = 256;
      cv.height = 184;
      const g = cv.getContext('2d');
      g.fillStyle = '#fff';
      g.font = '20px Tech, monospace';
      g.fillText(txt, 18, 32);
      g.fillText('REC', 200, 32);
      g.beginPath();
      g.arc(188, 26, 6, 0, 7);
      g.fill();
      g.font = '15px Tech, monospace';
      g.fillText(view === 'reef' ? 'TE VEO' : 'PIZZA COMETA', 18, 168);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, w * 0.72),
        new THREE.ShaderMaterial({
          vertexShader: vs,
          uniforms: {
            t: { value: 0 },
            k: { value: 1 },
            e: { value: 0 },
            g: { value: 0 },
            c: { value: new THREE.Color(c) },
            w: { value: new THREE.Vector4(...win) },
            m: { value: null },
            lab: { value: new THREE.CanvasTexture(cv) },
          },
          fragmentShader: fs,
        }),
      );
      m.userData.view = view;
      m.position.set(x, y, z);
      m.rotation.y = rad(ry);
      room.group.add(m);
      room.screens.push(m);
    }
  }
  // viejo_bruno… son los muñecos del primer juego, rotos: se mueven como el nuevo que ocupa su hueco
  async loadChar(k) {
    const tipo = k.replace('viejo_', ''),
      g = await this.loader.loadAsync(this.base + k + '.glb'),
      root = new THREE.Group(),
      c = (root.rotation.order = 'YXZ') && {
        kind: tipo,
        nuevo: k === tipo && k !== 'risco',
        id: k,
        root,
        bones: {},
        rest: {},
        eyes: [],
        pose: 'show',
        cur: null,
        seed: Math.random() * 100,
        twitch: 0,
        nextTwitch: 2,
      };
    g.scene.traverse((o) => {
      if (o.name === 'pelo') return;
      if (o.isMesh) {
        const m = o.material;
        m.envMapIntensity = 1;
        m.normalScale?.set(1.25, 1.25);
        m.aoMap = m.metalnessMap;
        m.aoMapIntensity = 0.85;
        for (const t of [m.map, m.normalMap, m.metalnessMap])
          if (t) {
            t.anisotropy = 16;
            this.r.initTexture(t);
          }
        o.frustumCulled = false;
        this.decay(o, c, g.scene);
      }
      const n = o.name.replace(/[._]?\d+$/, '');
      if (['body', 'head', 'jaw', 'armL', 'armR', 'foreL', 'foreR'].includes(n) && !c.bones[n]) {
        c.bones[n] = o;
        c.rest[n] = o.quaternion.clone();
        if (n === 'head') c.headPos = o.position.clone();
      }
    });
    // al comprimir el modelo, el eje de antebrazos y mandíbula se quedó en el centro de la pieza: se devuelve al codo y a la bisagra
    for (const n of ['foreL', 'foreR', 'jaw']) {
      const o = c.bones[n];
      if (!o?.isMesh) continue;
      const e = new THREE.Group(),
        [x, y, z] = n === 'jaw' ? BISAGRA[tipo] : [n === 'foreL' ? 0.07 : -0.07, -0.31, -0.015];
      e.name = n;
      e.position.set(x, y, z);
      o.parent.add(e);
      e.add(o);
      o.position.sub(e.position);
      e.quaternion.identity();
      c.bones[n] = e;
      c.rest[n] = e.quaternion.clone();
    }
    // Jacinta: carrillos de goma que unen la mandíbula con el cráneo; sin ellos, de lado parecía suelta
    if (k === 'tima' && c.bones.jaw) {
      const goma = new THREE.MeshStandardMaterial({ color: '#200807', roughness: 0.5 }),
        bola = new THREE.SphereGeometry(1, 20, 14);
      for (const [x, y, z, a, b, d] of [[0, -0.005, 0.0, 0.08, 0.036, 0.06], [0.066, 0.0, 0.075, 0.016, 0.05, 0.075], [-0.066, 0.0, 0.075, 0.016, 0.05, 0.075]]) {
        const o = new THREE.Mesh(bola, goma);
        o.scale.set(a, b, d);
        o.position.set(x, y, z);
        c.bones.head.add(o);
      }
    }
    const [map, em] = OJO_VIVO[k] ? ojoVivo(...OJO_VIVO[k]) : eyeTexture(...EYE[tipo], tipo === 'otto');
    c.eyeMat = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: '#fff', emissiveIntensity: 1.2, roughness: 0.08 });
    const geo = new THREE.SphereGeometry(1, 28, 20);
    const uv = geo.attributes.uv,
      ps = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + ps.getX(i) * 0.5, 0.5 + ps.getY(i) * 0.5);
    for (const s of ['L', 'R']) {
      const a = g.scene.getObjectByName('eye' + s),
        e = new THREE.Mesh(geo, c.eyeMat);
      a.add(e);
      e.frustumCulled = false;
      c.eyes.push(e);
    }
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.5),
      new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        depthWrite: false,
        color: '#000',
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.006;
    // otra más pequeña y más negra justo bajo los pies: sin ella parece que flotan
    const pie = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), sh.material);
    pie.position.set(0, 0.02, 0.002);
    sh.add(pie);
    c.shadow = sh;
    root.add(sh);
    c.mano = {};
    for (const s of ['L', 'R']) {
      const f = c.bones['fore' + s];
      if (f) {
        const b = new THREE.Box3();
        for (const o of f.children)
          if (o.geometry && o.name !== 'pelo') {
            o.geometry.computeBoundingBox();
            o.updateMatrix();
            b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix));
          }
        if (b.isEmpty()) b.set(new THREE.Vector3(-0.05, -0.4, 0), new THREE.Vector3(0.05, 0, 0.1));
        c.mano[s] = new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y + (b.max.y - b.min.y) * 0.16, (b.min.z + b.max.z) / 2);
      }
    }
    {
      const b = c.bones.head,
        m = new THREE.MeshStandardMaterial({ color: '#2b2624', roughness: 0.42, metalness: 0.85 }),
        q = new THREE.MeshStandardMaterial({ color: '#5a0d08', roughness: 0.55 }),
        n = (c.cuello = new THREE.Group()),
        pz = new THREE.CylinderGeometry(1, 1, 1, 10); // pistón, anillos y tres cables entre el cuerpo y la cabeza
      const add = (mt, r, x, z, y = 0.5, a = 1) => {
        const o = new THREE.Mesh(pz, mt);
        o.scale.set(r, a, r);
        o.position.set(x, y, z);
        o.frustumCulled = false;
        n.add(o);
      };
      add(m, 0.036, 0, 0);
      for (let i = 0; i < 5; i++) add(m, 0.05, 0, 0, 0.12 + i * 0.19, 0.07);
      if (k !== 'tima') for (let i = 0; i < 3; i++) add(q, 0.011, Math.sin(i * 2.1 + 0.5) * 0.062, Math.cos(i * 2.1 + 0.5) * 0.062);
      b.parent.add(n);
    }
    c.model = g.scene;
    root.add(g.scene);
    root.visible = false;
    this.scene.add(root);
    this.chars[k] = c;
    // de momento sin gorros de Navidad: están medidos para los muñecos del primer juego
    return c;
  }
  decay(o, c, scene) {
    if (!c.uG) {
      scene.updateMatrixWorld(true);
      c.uG = { value: c.nuevo ? 0 : 0.4 }; // los de Pizza Cometa están recién estrenados
      c.uL = { value: new THREE.Vector4() };
      c.uT = { value: new THREE.Vector3() }; // cintura al andar
      c.uCol = { value: new THREE.Vector3() }; // giro del cuerpo que las piernas no siguen
      c.uPan = { value: new THREE.Vector4() }; // tripa: cuánto se ha quedado atrás y cuánto respira
      const yo = c.uE0 = scene.getObjectByName('eyeL').getWorldPosition(new THREE.Vector3()).y;
      c.uOre = { value: new THREE.Vector3(0, 0, yo + 0.1) };
      c.uB = { value: 0 }; // sangre: solo en el recinto abierto
      c.uE = { value: ['L', 'R'].map((n) => scene.getObjectByName('eye' + n).getWorldPosition(new THREE.Vector3())) };
      c.uR = { value: scene.getObjectByName('eyeL').getWorldScale(new THREE.Vector3()).x };
    }
    const m = (o.material = o.material.clone()),
      rest = { value: o.matrixWorld.clone() },
      resti = { value: o.matrixWorld.clone().invert() };
    let jaw = 0,
      fore = 0,
      cabeza = false,
      body = true;
    for (let p = o; p; p = p.parent) {
      if (/^jaw/.test(p.name)) jaw = 1;
      if (/^fore/.test(p.name)) fore = 1;
      if (/^head/.test(p.name)) cabeza = true;
      if (/^(jaw|head|arm|fore)/.test(p.name)) body = false;
    }
    const blando = {
      uCol: body ? c.uCol : { value: new THREE.Vector3() },
      uPan: body ? c.uPan : { value: new THREE.Vector4() },
      uOre: cabeza && !jaw && OREJAS[c.kind] ? c.uOre : { value: new THREE.Vector3(0, 0, 99) },
    };
    const patch = (s) => {
      Object.assign(s.uniforms, blando, {
        uSu: (this.uSu ||= { value: new THREE.Vector3(0, 0, 1) }), // dentro del conducto, la luz no llega al suelo
        uCo: (this.uCo ||= { value: 0 }), // contraluz frío: que no se pierdan contra la pared
        uG: c.uG,
        uE: c.uE,
        uR: c.uR,
        uRest: rest,
        uRestI: resti,
        uL: body ? c.uL : { value: new THREE.Vector4() },
        uT: body ? c.uT : { value: new THREE.Vector3() },
        uJ: { value: jaw },
        uB: c.uB,
        uW: { value: fore },
        uS: { value: 2 },
      });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>' + LEGS)
        .replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\nvec3 q0=(uRest*vec4(position,1.)).xyz,q1=leg(q0,objectNormal,q0);',
        )
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=q0;transformed=(uRestI*vec4(q1,1.)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uG,uR,uJ,uS,uB,uW,uCo;uniform vec3 uSu;uniform vec3 uE[2];varying vec3 vR;' + DECAY)
        .replace('#include <map_fragment>', '#include <map_fragment>\ndecay(diffuseColor.rgb);')
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.2,wet*.8),.38,torn);',
        )
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.85,torn);')
        .replace(
          '#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n{float dd=1.-smoothstep(.0012,.0045,max(length(dFdx(vR)),length(dFdy(vR)))),hh=torn*-1.+edge*.5;if(dd>0.)hh+=dd*(1.-torn)*(uS<.5?dn(vR*vec3(300.,70.,300.)+dn(vR*22.)*6.)*.34+dn(vR*90.)*.16:uS<1.5?(.5+.5*sin(vR.y*120.+sin(atan(vR.x,vR.z+.02)*16.)*2.2))*.42+dn(vR*vec3(240.,60.,240.))*.2:dn(vR*170.)*.03+dn(vR*48.)*.04);vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float dt=dot(dpx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*.012;normal=normalize(abs(dt)*normal-gr);}',
        )
        .replace(
          '#include <opaque_fragment>',
          'if(uS<1.5){float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*fz*1.6*(1.-torn)*(1.-wet);}\nif(uCo>0.){float cz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=uCo*vec3(.34,.5,.82)*cz*(.35+.65*smoothstep(-.3,.8,normal.y))*smoothstep(1.2,3.,length(vViewPosition));}\nif(uSu.x>0.)outgoingLight*=mix(1.,smoothstep(uSu.y,uSu.z,cameraPosition.y-dot(viewMatrix[1].xyz,vViewPosition)),uSu.x);\n#include <opaque_fragment>',
        );
    };
    m.onBeforeCompile = patch;
    m.customProgramCacheKey = () => 'decay';
    m.vertexColors = false;
    const fur = o.geometry.getAttribute('color');
    if (fur) {
      o.geometry.deleteAttribute('color');
      this.pelo(o, c, m, patch, fur);
    }
    this.corte ||= new THREE.Plane(new THREE.Vector3(0, 1, 0), 100);
    m.clippingPlanes = [this.corte]; // en el conducto, nada asoma por debajo del marco
    o.castShadow = o.receiveShadow = true;
    const dm = (o.customDepthMaterial = new THREE.MeshDepthMaterial());
    dm.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, blando);
      s.uniforms.uRest = rest;
      s.uniforms.uRestI = resti;
      s.uniforms.uL = body ? c.uL : { value: new THREE.Vector4() };
      s.uniforms.uT = body ? c.uT : { value: new THREE.Vector3() };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>' + LEGS)
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvec3 nn=vec3(0.,1.,0.),q0=(uRest*vec4(position,1.)).xyz;vR=q0;transformed=(uRestI*vec4(leg(q0,nn,q0),1.)).xyz;',
        );
    };
    dm.customProgramCacheKey = () => 'sombra';
  }
  // Pelaje: capas finas alrededor de la piel; cada una deja ver solo los pelos que llegan a esa altura.
  pelo(o, c, base, patch, fur) {
    const g = o.geometry,
      ix = g.index,
      keep = [];
    for (let i = 0; i < ix.count; i += 3) {
      const a = ix.getX(i),
        b = ix.getX(i + 1),
        d = ix.getX(i + 2);
      if (fur.getX(a) > 0.5 && fur.getX(b) > 0.5 && fur.getX(d) > 0.5) keep.push(a, b, d);
    }
    if (!keep.length) return;
    const q = new THREE.InstancedBufferGeometry();
    for (const k of ['position', 'normal', 'uv']) q.setAttribute(k, g.getAttribute(k));
    q.setIndex(keep);
    q.setAttribute(
      'aS',
      new THREE.InstancedBufferAttribute(
        new Float32Array(CAPAS[2]).map((_, i) => i + 1),
        1,
      ),
    );
    q.instanceCount = CAPAS[2];
    c.uN ||= { value: CAPAS[2] };
    const m = base.clone();
    m.vertexColors = false;
    m.alphaToCoverage = this.quality > 0;
    m.onBeforeCompile = (s) => {
      patch(s);
      s.uniforms.uN = c.uN;
      s.uniforms.uF = { value: { bruno: 0.017, tima: 0.024, otto: 0.013 }[c.kind] || 0.012 };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aS;uniform float uN,uF,uR;uniform vec3 uE[2];varying float vS;')
        .replace(
          'transformed=(uRestI*vec4(q1,1.)).xyz;',
          `vS=aS/uN; { vec3 n0=normalize(mat3(uRest)*objectNormal); float e=min(distance(q0,uE[0]),distance(q0,uE[1])),L=uF*(.7+.3*sin(q0.x*31.+q0.y*23.)*sin(q0.z*37.-q0.y*19.))*smoothstep(uR*1.15,uR*2.3,e)*mix(1.,.4,smoothstep(uE[0].z+.03,uE[0].z+.12,q0.z)*step(uE[0].y-.3,q0.y)); q1+=(n0*vS+vec3(.12*sin(q0.y*41.),-.55,.1)*vS*vS)*L; } transformed=(uRestI*vec4(q1,1.)).xyz;`,
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vS;')
        .replace(
          '#include <map_fragment>',
          `float px=max(length(dFdx(vR)),length(dFdy(vR))),fq=max(95.,430./exp2(floor(max(0.,log2(px*860.))))); vec3 gq=vR*fq; float cob=clamp((.8*(1.-vS*.72)-length(fract(gq)-.5))/max(px*fq*1.4,.02)+.5,0.,1.); if(dh(floor(gq))<vS*.92+.04||cob<.06) discard;
#include <map_fragment>`,
        )
        .replace(
          'decay(diffuseColor.rgb);',
          'decay(diffuseColor.rgb); if(torn>.4||wet*vS>.45) discard; float lej=smoothstep(.0012,.005,px); diffuseColor.rgb*=mix(mix(.42,.7,lej),mix(1.3,1.08,lej),vS); diffuseColor.a*=cob;',
        );
    };
    m.customProgramCacheKey = () => 'pelo';
    const h = new THREE.Mesh(q, m);
    h.frustumCulled = false;
    h.name = 'pelo';
    h.receiveShadow = true;
    o.add(h);
    (c.pelos ||= []).push(h);
  }
  setDecay(g) {
    this.decayG = g;
    for (const c of Object.values(this.chars)) c.uG.value = c.nuevo ? 0 : g * 0.5; // las roturas de los viejos ya están en el modelo
  }
  async warm() {
    // compila shaders y sube texturas antes de jugar para que no haya tirones
    const C = Object.values(this.chars),
      R = Object.values(this.rooms),
      vc = C.map((c) => c.root.visible),
      vr = R.map((r) => r.group.visible);
    for (const c of C) c.root.visible = true;
    for (const r of R) r.group.visible = true;
    let listo = null;
    try {
      listo = this.r.compileAsync(this.scene, this.cam); // recoge los materiales aquí mismo
    } catch {
      /* el primer fotograma compilará */
    }
    // se deja todo como estaba antes de esperar: quien entra al menú mientras tanto ya ha puesto a los muñecos,
    // y devolver después lo de antes los escondía (en móviles lentos, el escenario salía vacío)
    C.forEach((c, i) => (c.root.visible = vc[i]));
    R.forEach((r, i) => (r.group.visible = vr[i]));
    await listo?.catch(() => {});
  }

  // --- tamaño y calidad adaptable ---
  resize() {
    const w = Math.max(1, window.innerWidth),
      h = Math.max(1, window.innerHeight),
      cap = [1, 1.35, 2][this.quality],
      // en ordenador y con calidad alta se dibuja a 1,5 veces y se reduce: bordes y texturas más limpios. Si no llega, adapt() lo baja
      nat = Math.max(window.devicePixelRatio || 1, this.quality === 2 && !this.tactil ? 1.5 : 1),
      pr = Math.min(nat, cap) * this.scale;
    this.r.setPixelRatio(pr);
    this.r.setSize(w, h, false);
    const W = Math.max(2, Math.floor(w * pr)),
      H = Math.max(2, Math.floor(h * pr));
    this.rt?.dispose();
    this.b1?.dispose();
    this.b2?.dispose();
    this.rt?.depthTexture?.dispose();
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.quality === 0 ? 0 : 4 });
    if (this.quality > 0) {
      this.rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
      (this.fina ||= new LuzFina()).tam(W, H);
    }
    const bo = { type: THREE.HalfFloatType, depthBuffer: false };
    this.b1 = new THREE.WebGLRenderTarget(W >> 2 || 1, H >> 2 || 1, bo);
    this.b2 = new THREE.WebGLRenderTarget(W >> 2 || 1, H >> 2 || 1, bo);
    this.post.uniforms.uRes.value.set(w, h);
    this.w = w;
    this.h = h;
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix(); // sin esto la oficina se quedaba estirada a lo ancho hasta que algo cambiara la lente
  }
  // en lo más ligero no hay sombras: son otra pasada entera por cada luz
  sombras() {
    this.key.castShadow = this.fill.castShadow = this.quality > 0;
  }
  setQuality(q) {
    this.quality = this.maxQ = q;
    this.sombras();
    this.fails = {};
    this.last = null;
    this.scale = 1;
    this.resize();
  }
  recover() {
    // va sobrado: recupera nitidez; si un nivel ya falló dos veces, no insiste
    const top = this.maxQ ?? 2,
      k = `${this.quality}/${this.scale.toFixed(1)}`;
    if ((this.fails?.[k] || 0) >= 2 || (this.scale >= 1 && this.quality >= top)) return false;
    this.last = k;
    if (this.scale < 1) this.scale = Math.min(1, this.scale + 0.1);
    else {
      this.quality++;
      this.sombras();
      this.scale = 0.7;
    }
    this.resize();
    return true;
  }
  adapt(fps) {
    // si el aparato no llega, baja resolución antes que fluidez
    if (this.last) {
      (this.fails ||= {})[this.last] = (this.fails[this.last] || 0) + 1;
      this.last = null;
    }
    if (fps < 55 && this.scale > 0.5) {
      this.scale = Math.max(0.5, this.scale - (fps < 35 ? 0.2 : 0.1));
      this.resize();
      return true;
    }
    if (fps < 45 && this.quality > 0) {
      this.quality--;
      this.sombras();
      this.scale = 0.85;
      this.resize();
      return true;
    }
    return false;
  }

  // --- vistas ---
  setView(name, force) {
    if (!this.rooms[name] || (this.view === name && !force)) return;
    this.view = name;
    for (const [k, r] of Object.entries(this.rooms)) r.group.visible = k === name;
    const v = this.rooms[name].v;
    this.cam.position.set(0, v.h, -v.y);
    this.amb.color.set(v.amb[0]);
    this.amb.intensity = v.amb[1];
    for (const [L, d] of [
      [this.key, v.key],
      [this.rim, v.rim],
    ]) {
      L.position.set(...d[0]);
      L.color.set(d[1]);
      L.intensity = d[2];
      L.userData.i = d[2];
    }
    this.fill.intensity = 0;
    this.scene.environment = this.rooms[name].env;
  }
  hideAll() {
    for (const c of Object.values(this.chars)) c.root.visible = false;
  }
  // El quinto traje no es un muñeco cargado: se arma por piezas, igual que a pie
  place(k, s, y = s[4] || 0) {
    const c = this.chars[k];
    if (!c) return;
    c.root.visible = true;
    c.puestoT = this.t;
    c.root.position.set(s[0], y, s[1]);
    c.root.rotation.set(0, s[2], 0);
    c.root.scale.fromArray(this.jump ? [1, 1, 1] : PLANTA[c.kind]);
    if (c.pose !== s[3]) {
      c.pose = s[3];
      c.cur = null;
    }
    c.look = 1;
    c.near = 0;
    c.over = null;
    c.spider = false;
    c.legs = null;
    c.mira = false;
    c.walk = 0;
    c.paso = null;
    c.agarre = null;
    c.quieto = !!s[5];
    if (s[5] === 'agacha') c.legs = [-1.55, -1.3, 2.35, 2.15];
    c.shadow.visible = true;
  }
  // Andar a pasos contados: recibe lo que lleva recorrido y devuelve dónde está el cuerpo de verdad. Entre paso y paso se para,
  // y el pie apoyado no se mueve del suelo (las piernas salen de aquí, en animate)
  pasos(c, d, total) {
    const P = PASO[c.id] || PASO[c.kind] || PASO.bruno,
      N = Math.max(1, Math.round(total / P.largo)),
      S = total / N,
      q = clamp(d / S, 0, N - 1e-4),
      n = Math.floor(q),
      f = q - n,
      // la pierna mala tarda en arrancar y cae de golpe
      mala = n % 2 === 1,
      para = P.para + (mala ? P.coj * 0.3 : 0),
      u = clamp((f - para) / (1 - para), 0, 1),
      e = u * u * (3 - 2 * u);
    c.paso = { S, e, mala, cae: n > 0 && f < para ? Math.sin((Math.PI * f) / para) * Math.exp((-3 * f) / para) * 2 : 0, P };
    return (n + e) * S;
  }
  // Girar sin patinar: pasitos en el sitio, y el cuerpo solo da la vuelta mientras hay un pie en el aire
  gira(c, de, a, k, N = 5) {
    const P = PASO[c.id] || PASO[c.kind] || PASO.bruno,
      q = clamp(k * N, 0, N - 1e-4),
      n = Math.floor(q),
      u = clamp((q - n - 0.2) / 0.8, 0, 1),
      e = u * u * (3 - 2 * u);
    c.paso = { S: 0.07, e, mala: n % 2 === 1, cae: 0, P: { ...P, alza: P.alza * 0.32, brazo: 0, vai: P.vai * 1.3 } };
    c.root.rotation.y = de + (a - de) * ((n + e) / N);
  }
  // Cada uno llega a la entrada a su manera. n: de 0 (acaba de llegar) a 1 (encima de la mesa)
  entra(who, n, dx) {
    const c = this.chars[who],
      CERCA = -3.15,
      ante = 'ante_' + who;
    const anda = (de, a, k, x0, x1, pose, giro = 0) => {
      const D = a - de;
      this.place(who, [0, de, giro, pose], 0);
      const d = this.reduced ? k * D : this.pasos(c, k * D, D),
        f = clamp(d / D, 0, 1);
      c.root.position.z += d;
      c.root.position.x += x0 + (x1 - x0) * f + dx;
    };
    const tramo = (a, b) => clamp((n - a) / (b - a), 0, 1);
    if (who === 'tima' || who === 'viejo_otto') {
      // primero solo asoma la cabeza por la esquina del fondo; la esconde; y luego ya está dentro
      const l = who === 'tima' ? 1 : -1;
      if (n < 0.36) {
        const k = tramo(0.0, 0.1) * (1 - tramo(0.3, 0.35)),
          e = k * k * (3 - 2 * k);
        // sale del fondo, donde no llega la luz: una cabeza ladeada en lo negro que se esconde y vuelve más cerca
        this.place(who, [l * 0.55, -11.6 + 1.7 * e, -l * 0.15, 'tilt'], 0);
        c.root.rotation.z = -l * 0.06 * e;
        c.over = { head: [0.12, -l * 0.15, -l * 0.55 * e], jaw: 0.25 * e, neck: 0 };
        c.near = 0.3 * e;
      } else anda(-7.8, CERCA, tramo(0.36, 1), l * 0.7, 0, n > 0.72 ? ante : 'show');
    } else if (who === 'risco') {
      // pegada a la pared y a cuatro patas; a mitad de camino se levanta
      const k = tramo(0, 0.5),
        sube = tramo(0.5, 0.62);
      if (sube < 1) {
        const a = this.reduced ? 0 : Math.sin(n * 60) * 0.16 * (1 - sube);
        this.place(who, [-0.78 + dx, -6.3 + k * 1.9, 0.3, 'reach', -0.5 * (1 - sube), 'agacha'], -0.5 * (1 - sube) + Math.abs(a) * 0.15);
        const g = 1 - sube;
        c.legs = [(-1.55 + a) * g, (-1.3 - a) * g, (2.35 - a) * g + 0.06, (2.15 + a) * g + 0.06];
        c.root.rotation.z = a * 0.3;
      } else anda(-4.4, CERCA, tramo(0.62, 1), -0.78, 0, n > 0.75 ? ante : 'tilt');
    } else if (who === 'tiko') {
      // quieto, mirándote. Un parpadeo de pasitos y está más cerca. Quieto otra vez
      const q = Math.min(2.999, n * 3),
        i = Math.floor(q),
        k = clamp((q - i - 0.62) / 0.38, 0, 1),
        Z = [-6.4, -5.1, -3.95, CERCA];
      anda(Z[i], Z[i + 1], k, [0.5, -0.4, 0.25][i], [-0.4, 0.25, 0][i], n > 0.72 ? ante : 'show');
      if (!k) c.root.rotation.z = [0, 0.09, -0.12][i];
    } else if (who === 'viejo_tima') {
      // viene de espaldas; se da la vuelta cuando ya la tienes delante
      if (n < 0.58) anda(-6.4, -4.1, tramo(0, 0.58), -0.3, 0.1, 'tilt', Math.PI);
      else if (n < 0.76) {
        this.place(who, [0.1 + dx, -4.1, Math.PI, 'tilt'], 0);
        this.gira(c, Math.PI, 0, tramo(0.58, 0.76), 4);
      } else anda(-4.1, CERCA, tramo(0.76, 1), 0.1, 0, ante);
    } else if (who === 'viejo_bruno') {
      // no cabe recto: viene con el hombro rozando la pared
      const r = 1 - tramo(0.6, 0.85);
      anda(-6.2, CERCA, n, 0.62, 0, n > 0.66 ? ante : 'loom', -0.5 * r);
      c.root.rotation.z = -0.1 * r;
    } else if (who === 'bruno') {
      // no cabe por el hueco: se atasca con los hombros, empuja a un lado y a otro, y entra de golpe
      const k = tramo(0, 0.4),
        emp = tramo(0.4, 0.7);
      if (k < 1) anda(-6.8, -5.0, k, 0.25, 0, 'loom');
      else if (emp < 1) {
        const s = this.reduced ? 0 : Math.sin(emp * Math.PI * 5);
        this.place(who, [dx, -5.0 + emp * 0.25, s * 0.5, 'reach'], 0);
        c.root.rotation.z = -s * 0.07;
        c.root.position.x += s * 0.06;
        if (!this.reduced && Math.abs(s) > 0.97) this.fx.shake = Math.max(this.fx.shake || 0, 0.006);
      } else anda(-4.75, CERCA, tramo(0.7, 0.92), 0, 0, ante);
    } else anda(-6.4, CERCA, n, 0, 0, n > 0.62 ? ante : n > 0.3 ? 'loom' : 'show');
  }
  // Se marcha y se le ve: de pie se da la vuelta y se pierde en lo oscuro; por el conducto, recula
  // la palma contra la mesa: la vista da un bote, la luz tiembla y el que asoma se encoge
  manotazo() {
    this.palma = this.t;
    if (this.reduced) return;
    this.fx.shake = 0.012;
    this.look.pitch -= 0.05;
    this.flick = 0.07;
  }
  huir(who, side, prisa) {
    const c = this.chars[who];
    if (!c || this.view !== 'office') return;
    this.huida = { who, side, prisa, t0: this.t, z: side === 'F' ? (c.root.visible ? c.root.position.z : -3.4) : 0, x: c.root.visible && side === 'F' ? c.root.position.x : 0 };
  }
  pintaHuida(game) {
    const H = this.huida;
    if (!H) return;
    const c = this.chars[H.who],
      t = (this.t - H.t0) * (H.prisa ? 1.7 : 1);
    const ocupado = H.side === 'F' ? game.atDoor('F') || (game.tiburon && H.who === 'viejo_tiko') : game.atDoor(H.side) || game.trasto?.side === H.side;
    if (ocupado || t > (H.side === 'F' ? 5.6 : 2)) {
      this.huida = null;
      return;
    }
    if (!(this.lights[H.side] > 0.02 || game.mask)) return;
    if (H.side !== 'F') {
      const a = this.reduced ? 1 : Math.abs(Math.sin(t * 5));
      this.tumbado(H.who, H.side === 'L' ? -1 : 1, 1 - t * 2.6 - a * 0.12, H.who === 'trasto' ? 1.02 : 0.92);
      return;
    }
    const gira = clamp((t - 0.5) / 1.5, 0, 1),
      D = 3.3;
    this.place(H.who, [H.x * (1 - gira), H.z, 0, t < 0.5 ? 'tilt' : 'vase'], 0);
    if (gira >= 1) {
      c.root.rotation.y = Math.PI;
      c.root.position.z -= this.pasos(c, ((t - 2) / 3.6) * D, D);
    } else if (gira > 0) this.gira(c, 0, H.x < 0 ? -Math.PI : Math.PI, gira);
    c.look = t < 0.9 ? 1 : 0;
    if (t < 0.5) c.root.position.z -= Math.sin(clamp(t / 0.3, 0, 1) * Math.PI * 0.5) * (H.prisa ? 0.3 : 0.08); // el respingo
  }
  // cada vez que llega a una sala se planta de otra manera: de lado, asomado, medio de espaldas o echándose encima
  variar(s, visita = 0, k = '') {
    const n = (visita * 7 + k.length * 3 + (this.view || '').length) % 9,
      v = this.rooms[this.view]?.v || { y: 0 },
      A = { hallL: 0.5, hallR: 0.8, cornerL: 1.05, kitchen: 1.15, dining: 1.35 }[this.view] || 0.9,
      fondo = /^hall|dining/.test(this.view) ? 1.9 : 0.55,
      l = (visita + k.length) % 2 ? 1 : -1;
    const z0 = -v.y,
      hace = queHace(this.view, k, visita);
    // [x, z, giro, postura, altura, agachado]
    return [
      [s[0], s[1], s[2], hace, s[4] || 0],
      [s[0] - 0.28, s[1] + 0.25, s[2] + 0.5, queHace(this.view, k, visita + 1), s[4] || 0],
      [l * A, z0 - (/^hall/.test(this.view) ? 2.75 : 1.75), -l * 0.55, 'ante_' + k, 0], // asomado por un lado, cortado por el borde
      [s[0] + 0.15, s[1] - 0.35, s[2] + l * 2.05, 'tilt', s[4] || 0], // casi de espaldas, con la cara de lado por encima del hombro
      [-l * 0.35, s[1] - fondo, l * 0.25, 'loom', 0], // al fondo, casi solo los ojos
      [s[0] + 0.25, s[1] + 0.45, s[2] - 0.2, queHace(this.view, k, visita + 2), s[4] || 0],
      [l * A * 0.75, s[1] - 0.2, -l * 0.5, 'tilt', -0.36, 'agacha'], // en cuclillas
      [-l * A, s[1] - 0.1, l * 1.45, 'loom', 0], // de perfil, contra la pared
      [l * 0.2, z0 - (k === 'tima' ? 1.75 : 1.3), -l * 0.12, 'tilt', (v.h || 2.3) - (k === 'tima' ? 0.16 : 0.42) - (this.chars[k]?.headPos.y ?? 1.5), 'pegado'], // pegado a la lente
    ][n];
  }
  // Al abrir una cámara, a veces no te miran todavía
  distract() {
    this.cuadro = ((this.cuadro || 0) + 1 + Math.floor(Math.random() * 3)) % 60;
    for (const c of Object.values(this.chars)) {
      c.away = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.25);
      c.yaw = c.away;
      c.stare = 0.7 + Math.random() * 2.2;
      c.arrive = 0;
      c.snap = 0;
      c.crane = Math.random() < 0.3 ? 1 : 0;
    }
  }
  // Coloca a los personajes según el estado de la noche
  encuadre(k, s, game) {
    const L = CUADROS[this.view],
      c = (game.hour || 0) >= 1 && L && L[(this.cuadro || 0) % L.length]?.[k];
    return c && !this.chars[k]?.singing ? [s[0] + c[0], s[1] + c[1], c[2], c[3], (s[4] || 0) + (c[4] || 0), c[5]] : s;
  }
  sync(game) {
    this.hora = game.hour || 0;
    this.hideAll();
    this.eyesOnly = false;
    if (this.dead && this.view !== 'office') return;
    if (this.view === 'office' && game.toggleMask) {
      for (const c of Object.values(this.chars)) c.crane = 0;
      return this.oficinaAbierta(game);
    }
    if (this.view === 'office') {
      for (const c of Object.values(this.chars)) c.crane = 0;
      for (const S of ['L', 'R']) {
        const who = game.atDoor(S);
if (who && this.lights[S] > 0.02) {
          const s = S === 'L' ? 1 : -1,
            c = this.chars[who],
            n = game.door[S] ? 0.25 : clamp(1 - game.c[who].wait / 7, 0, 1);
          this.place(who, [DOOR[S][0] + s * (0.42 * n - 0.16), DOOR[S][1] + 0.3 * n - 0.16, DOOR[S][2] - s * 0.12 * (1 - n), 'door'], 0);
          c.root.rotation.z = -s * 0.13 * (1 - n);
          c.near = n;
        }
      }
      if (game.c.tiko.at === 'hallL' && game.c.tiko.run < 0.7 && this.lights.L > 0.02)
        this.place('tiko', game.atDoor('L') ? [-3.75, -3.35, 0.95, 'door'] : DOOR.L, 0);
      if (game.blackout?.stage === 1) {
        this.eyesOnly = true;
        this.place('bruno', [2.3, -2.6, -0.72, 'door'], 0);
        this.chars.bruno.shadow.visible = false;
      }
      return;
    }
    for (const k of ['bruno', 'tima', 'otto'])
      if (game.c[k].at === this.view && !(game.levels[k] === 0 && this.view !== 'stage')) {
        this.place(k, this.view === 'stage' ? this.encuadre(k, this.spot(k), game) : this.variar(this.spot(k), game.c[k].visita, k));
        this.walkIn(this.chars[k]);
      }
    const v = game.c.viejo; // el muñeco viejo que anda suelto, y en Partes y Servicio los que quedan
    if (v && v.at === this.view && SPOT[this.view] && this.chars['viejo_' + v.who]) this.place('viejo_' + v.who, this.variar(SPOT[this.view][v.who], v.visita, v.who)), this.walkIn(this.chars['viejo_' + v.who]);
    if (v && this.view === 'taller') {
      const P = { bruno: [-1.0, -3.0, 0.4, 'recuento'], tima: [0.1, -3.7, 0, 'abrazo'], otto: [1.1, -3.1, -0.4, 'arrastra'] };
      for (const k in P) if (v.at === 'taller' || v.who !== k) this.place('viejo_' + k, P[k]);
      return;
    }
    const hiena = game.c.risco;
    if (hiena && hiena.at === this.view && SPOT[this.view]?.risco && this.chars.risco) {
      this.place('risco', this.variar(SPOT[this.view].risco, this.view === 'guarida' ? this.cuadro || 0 : hiena.visita, 'risco'));
      this.walkIn(this.chars.risco);
    }
    const t = game.c.tiko;
    if (this.view === 'reef') this.pingoEnCaja(t, game);
    if (this.view === 'hallL' && t.at === 'hallL') {
      const k = clamp(1 - t.run / 3.6, 0, 1);
      this.place('tiko', [0.1 * Math.sin(k * 40), lerp(-8.6, -0.4, k), 0, 'lunge']);
      const c = this.chars.tiko;
      if ((this.decayG || 0) > 0.6 && game.c.tiko.hits % 2 === 1) {
        c.running = false;
        this.spider(c, false, true, clamp(k * 3 - 1, 0, 1));
      } else c.running = true;
    } else if (this.chars.tiko) this.chars.tiko.running = false;
  }
  // Pingo vive en su caja de música: cuanta menos cuerda, más se abre y más asoma. Parada del todo, sale
  pingoEnCaja(t, game) {
    const dentro = t.at === 'reef',
      p = t.cuenta == null ? 0 : clamp(1 - t.cuenta / 7, 0, 1); // ya sin cuerda: cuánto le falta para irse
    this.cajaG = { a: dentro ? 1 - t.cuerda : 1, vel: game.winding && dentro ? 1 : 0, t: this.t };
    if (!dentro || !this.caja) return;
    if (p > 0.35) return void this.place('tiko', REEF[p > 0.7 ? 2 : 1]);
    const u = this.caja.userData,
      a = u.a;
    if (a < 0.05) return;
    this.place('tiko', [CAJA[0], CAJA[1] - 0.24 + 0.1 * clamp((a - 0.7) * 4, 0, 1), lerp(Math.sin(u.giro) * 0.7, 0, clamp(a * 1.6, 0, 1)), a > 0.8 ? 'ante_tiko' : 'encajado', CAJA[2] + 0.07 + 0.86 * pingoSube(a)]);
    this.chars.tiko.root.scale.multiplyScalar(0.84);
  }
  // en la partida la caja está en medio de la cueva; en los recuerdos, abierta a un lado, porque él está fuera
  cajaAnda(dt) {
    const v = this.view === 'reef';
    if (!v && !this.caja) return;
    if (!this.caja) this.scene.add((this.caja = cajaPingo()));
    const c = this.caja,
      G = this.cajaG && this.t - this.cajaG.t < 0.5 ? this.cajaG : null;
    c.visible = v;
    if (!v) return;
    if (!this.cajaYa) c.userData.a = G ? G.a : 1; // al cambiar de cámara no se la pilla a medio camino
    this.cajaYa = true;
    if (G) c.position.set(CAJA[0], CAJA[2], CAJA[1]), c.rotation.set(0, 0, 0), c.scale.setScalar(0.86);
    else c.position.set(1.12, 0.3, -4.75), c.rotation.set(0, -0.4, 0), c.scale.setScalar(0.56);
    cajaMueve(c, G ? G.a : 1, dt, G ? G.vel : 0);
  }
  // Sin puertas: se ve a quien está en un conducto o en la entrada si le enfocas, o desde dentro de la máscara.
  // El tiburón viejo se acerca por el pasillo de delante.
  // Sin pilas: solo se le ven los ojos, y a cada descuido está más cerca
  acecha(game) {
    const A = game.apagon,
      c = this.chars[A.who];
    if (!c) return;
    const mira = A.fase === 'mira',
      n = [0, 1, 2, 2][A.fallos];
    const dt = clamp(this.t - (this.tAcecha ?? this.t), 0, 0.1);
    this.tAcecha = this.t;
    this.abre = damp(this.abre || 0, mira ? 1 : 0, mira ? 14 : 9, dt);
    this.acerca = damp(this.acerca || 0, n, 2.2, dt);
    const q = this.acerca / 2;
    if (A.fase === 'cierra' && A.amago) this.abre = Math.max(this.abre, 0.22 + 0.12 * Math.sin(this.t * 19)); // amago: entreabre los ojos
    this.place(A.who, [lerp(-0.45, 0, q) * (A.lado || 1), lerp(-5.6, -3.2, q), 0, q > 0.7 ? 'ante_' + A.who : 'tilt'], 0);
    c.near = 0.4 + 0.6 * q;
    c.look = 1;
    c.over = { head: [0.05, 0, 0.3 * Math.sin(Math.floor(this.t / 2.6) * 2.4)], jaw: 0.08 + 0.5 * q * this.abre, neck: 0 };
    this.luzActo = 0.02 + this.abre * (0.16 + 0.2 * q);
    this.tinteActo = { bruno: '#ff9a7a', tima: '#ffe08a', otto: '#c9a0ff' }[A.who];
    c.root.visible = this.abre > 0.03 || q > 0.4;
    this.bulto = this.t;
  }
  // Cada visita se planta delante de otra manera: de frente, metiendo medio cuerpo por un lado del marco o con la barbilla en la mesa
  planta(who, c, n, visita) {
    const v = visita % 3,
      e0 = clamp((n - 0.66) / 0.24, 0, 1),
      e = e0 * e0 * (3 - 2 * e0);
    if (!v || !e || who === 'risco') return;
    const R = c.root,
      t = this.t,
      l = Math.floor(visita / 3) % 2 ? 1 : -1,
      alto = c.headPos.y,
      // [cuánto se esconde detrás del marco, cuánto dobla la cintura de lado]
      [ancho, tuerce] = { bruno: [1.5, 0.36], viejo_bruno: [1.5, 0.36], tima: [1.72, 0.62], viejo_tima: [1.5, 0.5], tiko: [1.5, 0.42], viejo_otto: [1.45, 0.4] }[who] || [1.5, 0.46],
      o = (c.over ||= { head: [0, 0, 0], jaw: 0.15, neck: 0.02 }),
      mano = l > 0 ? 'R' : 'L', // la del lado de dentro
      otra = l > 0 ? 'L' : 'R';
    if (v === 1) {
      // el cuerpo se queda detrás del marco: entran la cabeza, un hombro y una mano que se agarra a la pared
      const resp = 0.03 * Math.sin(t * 1.7),
        entra = e * (0.86 + 0.14 * Math.sin(t * 0.55));
      R.position.x += (l * ancho - R.position.x) * e;
      R.position.z += (MARCO[1] - 0.42 - R.position.z) * e;
      R.rotation.y = -l * 0.3 * e;
      R.rotation.z = 0;
      o.body = [0.14 * e + resp, -l * 0.16 * e, l * tuerce * entra];
      o.head = [o.head[0] * 0.4 - 0.05, o.head[1] * 0.5, -l * (tuerce * 0.55 + 0.1 * Math.sin(t * 0.8)) * e];
      const y = Math.min(1.5, alto * 0.86);
      c.agarre = { [otra]: [l * MARCO[0], y + 0.05 * Math.sin(t * 0.9), MARCO[1] + 0.05, e], [mano]: [l * 0.62, 0.95 + 0.1 * Math.sin(t * 1.1), MARCO[1] + 0.35, e * 0.75] };
    } else {
      // en cuclillas al otro lado de la mesa: las dos manos en el borde, la barbilla sobre la madera y los ojos a tu altura
      const baja = Math.max(0, Math.sin(t * 0.7)) ** 3, // de vez en cuando se hunde y solo quedan los ojos
        b = 0.5,
        dy = 0.74 + (alto - 0.74) * Math.cos(b),
        dz = (alto - 0.74) * Math.sin(b),
        y = 1.12 - 0.2 * baja,
        x = l * 0.34;
      R.position.y += (y - dy) * e;
      R.position.x += (x - R.position.x) * e;
      R.position.z += (-2.2 - dz - R.position.z) * e;
      R.rotation.y = -l * 0.12 * e;
      R.rotation.z = 0;
      o.body = [b * e, 0, l * 0.08 * Math.sin(t * 0.8) * e];
      o.head = [-0.42 * e, o.head[1] * 0.4, l * 0.22 * e + o.head[2] * 0.4];
      c.legs = [-1.55 * e, -1.3 * e, 2.35 * e, 2.15 * e];
      c.agarre = { L: [x + 0.4, 0.83, -1.73, e], R: [x - 0.4, 0.83, -1.73, e] };
    }
  }
  // Delante de ti nadie se está quieto: huele, ladea la cabeza, amaga. c.over manda sobre la cabeza y la boca de la postura
  gesto(who, c, n, mask) {
    if (this.reduced || n < 0.74) return;
    const t = this.t - (c.desdeAqui ?? this.t),
      // de 0 a 1 y vuelta entre dos momentos del ciclo
      tr = (T, a, b, s = 0.25) => {
        const q = t % T;
        return clamp((q - a) / s, 0, 1) * clamp((b - q) / s, 0, 1);
      },
      R = c.root,
      o = { head: [0, 0, 0], jaw: 0.1, neck: 0.02 };
    if (who === 'bruno') {
      const huele = tr(6.4, 0.2, 2.2),
        lado = tr(6.4, 2.3, 4),
        ruge = tr(6.4, 4.6, 5.9, 0.12);
      o.head = [0.34 * huele - 0.3 * ruge + 0.05 * huele * Math.sin(t * 21), 0.3 * lado, -0.42 * lado + 0.05 * ruge * Math.sin(t * 40)];
      o.jaw = 0.06 + 0.1 * huele * Math.max(0, Math.sin(t * 10.5)) + 0.95 * ruge;
      R.position.z += 0.2 * huele + 0.34 * ruge;
      R.position.x += 0.22 * lado;
    } else if (who === 'tima') {
      // rodea la máscara con el cuello: la mira por un lado y por el otro
      const v = Math.sin(t * 0.95),
        baja = tr(7, 4.4, 6.4);
      o.head = [0.25 * baja, -0.55 * v, 0.6 * v];
      o.jaw = 0.12 + 0.5 * baja;
      R.rotation.z += 0.1 * v;
      R.position.x += -0.28 * v;
      R.position.z += 0.3 * baja;
    } else if (who === 'risco') {
      const rie = tr(5, 0.4, 2.6),
        calla = tr(5, 3, 4.6, 0.08);
      o.head = [-0.22 * rie + 0.07 * rie * Math.sin(t * 26), 0.5 * calla, -0.75 * calla];
      o.jaw = 0.2 + 0.5 * rie * (0.5 + 0.5 * Math.sin(t * 26));
      R.rotation.y += 0.05 * rie * Math.sin(t * 13);
    } else if (who === 'tiko') {
      // a saltos, como un reloj
      const p = Math.floor(t / 0.62);
      o.head = [0.06 * ((p * 7) % 3), 0.42 * (((p * 5) % 3) - 1), 0.28 * (((p * 3) % 5) / 2 - 1)];
      o.jaw = p % 4 === 3 ? 0.7 : 0.05;
      R.position.z += 0.07 * Math.min(4, p);
    } else if (who === 'viejo_bruno') {
      const embiste = tr(5.6, 3.6, 4.8, 0.14);
      o.head = [0.55 * tr(5.6, 1.4, 4, 0.5) - 0.1 * embiste, 0.12 * Math.sin(t * 2), 0.1 * Math.sin(t * 1.3)];
      o.jaw = 0.15 + 0.7 * embiste;
      R.position.z += 0.4 * embiste - 0.16 * tr(5.6, 1.4, 3.6, 0.5);
    } else if (who === 'viejo_otto') {
      // la cabeza gira sola, mucho más de lo que debería
      const g = tr(6, 1, 4.4, 1.2);
      o.head = [0, 2.5 * g, 0.2 * g];
      o.jaw = 0.15 + 0.6 * tr(6, 4.7, 5.8, 0.1);
    } else if (who === 'viejo_tima') {
      const masca = Math.sin(t * 6);
      o.head = [0.2 * tr(4.6, 0.5, 2.4), 0.1 * masca, 0.5 * tr(4.6, 2.6, 4.2, 0.1)];
      o.jaw = 0.22 + 0.2 * masca;
    } else return;
    // con la máscara puesta se acerca a comprobarlo
    if (mask) R.position.z += 0.16 + 0.1 * Math.sin(t * 0.8);
    c.over = o;
  }
  oficinaAbierta(game) {
    if (game.apagon) return this.acecha(game);
    this.abre = this.acerca = 0;
    for (const S of ['L', 'R', 'F']) {
      const who = game.atDoor(S),
        luz = (this.lights[S] || 0) > 0.02;
      if (!who || !this.chars[who]) continue;
      const c = game.c[who.startsWith('viejo_') ? 'viejo' : who],
        n = game.mask ? 1 : clamp(1 - c.wait / 7, 0, 1),
        bulto = S === 'F' && !luz && !game.mask && n > 0.3; // a oscuras, en la entrada solo se ve el bulto y los ojos
      if (!(luz || game.mask || bulto)) continue;
      if (bulto) this.bulto = this.t;
      const s = S === 'L' ? -1 : 1;
      const c2 = this.chars[who];
      if (S === 'F') {
        // con la máscara puesta ya lo tienes delante
        this.entra(who, n, game.tiburon ? -0.6 : 0);
        c2.root.scale.multiplyScalar(1 + 0.14 * n);
        if (n < 0.74 || this.t - (c2.visto2 ?? -9) > 0.4) c2.desdeAqui = this.t;
        c2.visto2 = this.t;
        this.gesto(who, c2, n, game.mask);
        this.planta(who, c2, n, window.__planta ?? c.visita ?? 0);
      } else this.tumbado(who, s, n, 0.92);
      c2.near = n;
    }
    const t = game.trasto;
    if (t.side && (this.lights[t.side] > 0.02 || game.mask) && this.chars.trasto)
      this.tumbado('trasto', t.side === 'L' ? -1 : 1, clamp(1 - t.wait / 7, 0, 1) * (1 - 0.3 * Math.max(0, 1 - (this.t - (this.palma ?? -9)) * 2.2)), 1.02);
    if (game.tiburon && (this.lights.F > 0.02 || game.mask) && this.chars.viejo_tiko) {
      const n = clamp(1 - game.tib.wait / 9, 0, 1);
      const c = this.chars.viejo_tiko;
      this.place('viejo_tiko', [game.atDoor('F') ? 0.6 : 0.15, -7.2, 0, n > 0.7 ? 'ante_viejo_tiko' : n > 0.35 ? 'loom' : 'show'], 0);
      c.root.position.z += this.reduced ? n * 3.9 : this.pasos(c, n * 3.9, 3.9);
      c.near = n;
    }
    this.pintaHuida(game);
    this.representa(game);
    // lo que pasa porque sí (main.js, rarezas): alguien cruza al fondo, o está delante un momento y ya no
    const X = this.extra;
    if (X && !game.atDoor('F') && !game.tiburon && !game.mask && this.chars[X.who]) {
      const q = this.t - X.t0;
      if (q > X.fin) this.extra = null;
      else if (X.cruza) {
        this.bulto = this.t;
        this.place(X.who, [X.l * (-2.1 + (q / X.fin) * 4.2), -6.9, (X.l * Math.PI) / 2, 'loom'], 0);
        if (!this.reduced) this.pasos(this.chars[X.who], (q / X.fin) * 4.2, 4.2);
      } else if (q > 0) {
        this.entra(X.who, 0.9, 0);
        this.chars[X.who].near = 0.6;
        this.bulto = this.t;
      }
    }
  }
  // Los sucesos se ven: cada uno tiene su escena en el pasillo de delante. tipo, y desde cuándo
  actua(tipo) {
    this.acto = tipo && { tipo, t0: this.t };
    this.luzActo = 0;
  }
  // la tapa del conducto: lamas de chapa con bisagras arriba. Alguien la empuja desde dentro y solo la paras tú
  rejilla() {
    const g = new THREE.Group(),
      chapa = new THREE.MeshStandardMaterial({ color: '#6d7472', metalness: 0.8, roughness: 0.42 }),
      oscuro = new THREE.MeshStandardMaterial({ color: '#2a2e2d', metalness: 0.7, roughness: 0.6 }),
      pon = (w, h, d, x, y, z, m, rx = 0) => {
        const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
        q.position.set(x, y, z);
        q.rotation.x = rx;
        q.castShadow = true;
        g.add(q);
      };
    // cuelga del origen: la bisagra está arriba
    for (const x of [-0.56, 0.56]) pon(0.09, 1, 0.05, x, -0.5, 0, chapa);
    for (const y of [-0.045, -0.955]) pon(1.21, 0.09, 0.05, 0, y, 0, chapa);
    for (let i = 0; i < 8; i++) pon(1.04, 0.085, 0.014, 0, -0.15 - i * 0.1, 0, i % 3 ? chapa : oscuro, 0.62);
    for (const x of [-0.56, 0.56]) for (const y of [-0.06, -0.94]) pon(0.034, 0.034, 0.066, x, y, 0, oscuro);
    return g;
  }
  pintaTapa(game) {
    const q = game.suceso?.tipo === 'tapa' && ['aviso', 'dura'].includes(game.suceso.fase) ? game.suceso : null;
    if (!q) {
      if (this.tapaM?.visible) {
        this.tapaM.visible = false;
        if (this.chars.otto) this.chars.otto.ojos = undefined;
      }
      return;
    }
    if (!this.tapaM) this.scene.add((this.tapaM = this.rejilla()));
    const M = this.tapaM,
      s = q.lado === 'L' ? -1 : 1,
      emp = q.fase === 'dura' && q.paso === 'empuja' ? 1 - q.pt / 1.15 : 0,
      // sin nadie que la sujete se abre; sujeta, solo tiembla. Y cada vez que cede se queda más torcida
      quiere = q.abre * 0.12 + (emp ? (game.sujeta ? 0.07 : 0.2 + 0.75 * emp) : game.sujeta ? 0 : 0.05);
    this.tapaA = damp(this.tapaA ?? 0, quiere, 12, 1 / 60);
    M.visible = true;
    const tb = emp && !this.reduced ? Math.sin(this.t * 47) * 0.02 : 0;
    M.position.set(s * 2.12, 1.27, -2.05);
    M.rotation.order = 'YXZ';
    M.rotation.set(-this.tapaA + tb, -s * Math.PI * 0.5, s * 0.05 * q.abre + tb * 0.4);
    // detrás de las lamas, los ojos del que empuja
    if (!game.atDoor(q.lado) && this.chars.otto) {
      this.tumbado('otto', s, emp ? 0.34 + (game.sujeta ? 0 : 0.14 * emp) : 0.16, 0.92);
      const c = this.chars.otto,
        atras = 0.62 - (game.sujeta ? 0 : 0.14 * emp);
      c.root.position.x += s * atras;
      c.ojos = 3.2;
      // las garras, por debajo del borde de la tapa
      const yb = 1.27 - Math.cos(this.tapaA) - 0.02,
        xb = s * (2.16 - Math.sin(this.tapaA));
      c.agarre = { L: [xb, yb, -2.05 - s * 0.3, 1], R: [xb, yb, -2.05 + s * 0.3, 1] };
    }
  }
  representa(game) {
    this.pintaTapa(game);
    const A = this.acto;
    this.luzActo = 0;
    if (!A || game.atDoor('F') || game.tiburon || game.mask) return;
    const t = this.t - A.t0,
      hay = (k) => !!this.chars[k];
    // golpe de luz que se apaga: [cada cuánto, lo que dura]
    const golpe = (cada, dura, desde = 0) => (t < desde ? 0 : Math.max(0, 1 - ((t - desde) % cada) / dura) ** 0.6);
    if (A.tipo === 'averia') {
      // la luz de emergencia da un fogonazo cada tres segundos, y en cada uno hay alguien más cerca
      const n = Math.floor((t - 1.4) / 2.9),
        quien = ['tima', 'bruno', 'otto', 'bruno', 'viejo_otto'][n];
      this.luzActo = this.reduced ? (quien ? 0.45 : 0) : golpe(2.9, 0.75, 1.4);
      this.tinteActo = '#ffb27a';
      if (!quien || this.luzActo < 0.02 || !this.chars[quien]) return;
      this.place(quien, [[0.75, -0.55, 0.5, -0.3, 0.1][n], [-7.3, -6.3, -5.4, -4.6, -3.9][n], [-0.3, 0.5, -0.2, 0.15, 0][n], ['tilt', 'loom', 'abrazo', 'loom', 'tilt'][n]], 0);
      this.chars[quien].near = 0.1 + n * 0.12;
    } else if (A.tipo === 'llega' || A.tipo === 'recuento') {
      // Berta entra andando y, al contar, baja la cabeza hacia cada número
      const n = A.tipo === 'llega' ? clamp(t / 3.5, 0, 1) * 0.86 : 0.86;
      this.entra('bruno', n, 0);
      const c = this.chars.bruno;
      c.near = 0.35 + 0.3 * n;
      this.bulto = this.t;
      this.luzActo = A.tipo === 'llega' ? 0.1 * n : 0.2 + 0.28 * Math.max(0, 1 - ((t - 0.8 + 1.35) % 1.35) / 0.5);
      this.tinteActo = '#ffc9a0';
      if (A.tipo === 'recuento') c.root.rotation.y = Math.sin(Math.floor((t - 0.8) / 1.35) * 2.1) * 0.22;
    } else if (A.tipo === 'cancion') {
      // los demás han salido al pasillo a oírlo: llegan de uno en uno, cada uno escucha a su manera, y de uno en uno se acuerdan de ti
      this.luzActo = 0.6 * clamp(t / 1.5, 0, 1) * clamp((14 - t) / 1.5, 0, 1);
      this.tinteActo = '#b9dcff';
      [['tima', -0.95, -6.3, 'abrazo', 0.2, 6.2], ['bruno', 0.1, -5.5, 'apagado', 1.1, 10.4], ['otto', 1.0, -6.9, 'alas', 0.6, 8.3]].forEach(([k, x, z, pose, sale, seda], i) => {
        if (!hay(k)) return;
        const c = this.chars[k],
          f = clamp((t - sale) / 2.6, 0, 1),
          cabeza = clamp((t - seda) / 0.25, 0, 1), // primero gira solo la cabeza
          vuelve = clamp((t - seda - 1.3) / 1.2, 0, 1);
        if (f <= 0) return;
        const giro = Math.PI * (1 - vuelve) * (i % 2 ? -1 : 1) + 0.25 * (i - 1);
        this.place(k, [x, z + 1.9 * (f - 1), f < 1 ? 0.15 * (1 - i) : giro, vuelve > 0.9 ? ['tilt', 'loom', 'ante_otto'][i] : f < 1 ? 'loom' : pose], 0);
        if (f < 1) {
          c.root.position.z = z - 1.9 + this.pasos(c, f * 1.9, 1.9);
          return;
        }
        c.root.rotation.z = cabeza ? 0 : Math.sin(t * (1.9 + i * 0.35) + i * 2.1) * (0.05 + 0.03 * i);
        c.over = null;
        if (cabeza && vuelve < 1) c.over = { head: [0.05, (i % 2 ? 1 : -1) * 2.2 * cabeza * (1 - vuelve), 0.2 * cabeza], jaw: 0.3 * cabeza, neck: 0 };
        c.look = vuelve;
        c.near = Math.max(cabeza * 0.3, vuelve * 0.6);
      });
    } else if (A.tipo === 'telon' || A.tipo === 'funcion') {
      // la función: focos de color, uno para cada uno, y a cada cambio han bajado un poco más
      const fin = A.tipo === 'funcion' ? 20 : 4,
        paso = A.tipo === 'telon' ? -1 : Math.floor(t / 3.3);
      if (t > fin) return;
      this.luzActo = A.tipo === 'telon' ? 0.45 * clamp((t - 0.8) / 0.4, 0, 1) : this.reduced ? 0.5 : 0.25 + 0.75 * golpe(3.3, 1.9);
      this.tinteActo = paso < 0 ? '#ffc4a8' : ['#ffb3a6', '#ffe6b0', '#bfe6ff'][paso % 3];
      // giran en corro, como en el escenario: a cada compás pasa uno delante, hace lo suyo, y el corro entero está un poco más cerca
      const avanza = clamp(t / 18, 0, 1) * 1.5,
        q = paso < 0 ? 0 : (t % 3.3) / 3.3,
        u = clamp(q / 0.3, 0, 1),
        vuelta = paso < 0 ? 0 : paso + u * u * (3 - 2 * u),
        bot = this.reduced ? 0 : Math.abs(Math.sin((t * Math.PI) / 0.55)); // el compás
      ['tima', 'bruno', 'otto'].forEach((k, i) => {
        if (!hay(k)) return;
        const a = Math.PI / 2 + ((i - vuelta) * Math.PI * 2) / 3,
          x = Math.cos(a) * 1.22,
          z = Math.sin(a) * 0.95,
          suyo = paso >= 0 && ((paso + 1) % 3 === i ? u > 0.75 : false),
          num = [['recuento', 'saludo', 'tilt'], ['micro', 'saludo', 'loom'], ['escucha', 'tilt', 'loom']][i];
        this.place(k, [x, -7.0 + avanza + z + (suyo ? 0.25 : 0), -x * 0.3 + (u < 1 && paso >= 0 ? 0.9 * Math.sin(u * Math.PI) : 0), suyo ? 'ante_' + k : num[(Math.max(0, paso) + i) % 3]], 0);
        const R = this.chars[k].root;
        R.position.y = suyo ? 0 : 0.035 * bot;
        R.rotation.z = suyo ? 0.05 * Math.sin(t * 5.7) : 0.13 * (Math.floor(t / 0.55) % 2 ? 1 : -1) * (1 - 0.6 * bot);
        this.chars[k].near = suyo ? 0.8 : 0.1;
      });
    }
  }
  cruza(who) {
    this.extra = { who, t0: this.t, fin: 1.3, cruza: true, l: Math.random() < 0.5 ? 1 : -1 };
  }
  visita(who, espera, dura) {
    this.extra = { who, t0: this.t + espera, fin: dura };
  }
  // En el conducto van agachados y a oscuras: primero los ojos y las garras en el marco; luego sacan la cabeza y los hombros hacia ti
  tumbado(who, s, n, talla) {
    const c = this.chars[who],
      e = n * n * (3 - 2 * n),
      raton = who === 'trasto',
      L = lerp(0.55, 1.0, e), // cuánto se vuelca hacia fuera
      alto = (c.headPos.y - 0.74) * talla;
    // respira a tirones y de vez en cuando se le va la cabeza
    const v = this.reduced ? 0 : Math.sin(this.t * 2.3) * 0.02,
      tic = !this.reduced && n > 0.25 && Math.sin(this.t * 3.1) + Math.sin(this.t * 7.7) > 1.5 ? 1 : 0;
    // al final ya no asoma: saca medio cuerpo por encima de la mesa y te busca
    const ff = clamp((n - 0.66) / 0.3, 0, 1),
      fuera = (this.fueraD = ff * ff * (3 - 2 * ff));
    const X = lerp(2.75, 1.8, e) - 0.5 * fuera - v, // dónde queda la cara
      Y = lerp(0.98, raton ? 1.24 : 1.2, e) + 0.26 * fuera + v,
      giro = -s * lerp(1.25, 0.74, e); // mira a la mesa
    const dx = -Math.sin(giro) * s * alto * Math.sin(L),
      dz = Math.cos(giro) * alto * Math.sin(L);
    this.place(who, [s * (X + dx), -2.05 - dz * 0.8 + 0.42 * fuera, giro, 'ducto'], Y - 0.74 * talla - alto * Math.cos(L));
    c.root.scale.multiplyScalar(talla);
    c.shadow.visible = false;
    c.look = 1;
    c.legs = [-1.5, -1.5, 2.3, 2.3];
    c.over = { body: [L, 0, 0], head: [-L * 0.95 - 0.2, 0, -s * (raton ? 0.5 * e : 0.34) + tic * 0.6 * s], jaw: Math.max(0.1 + (raton ? 0.62 : 0.42) * e, tic * 0.75), neck: 0.02 };
    // una mano en el borde de abajo; la otra sube por el marco cuando ya sale
    const sube = clamp((n - 0.35) / 0.3, 0, 1);
    c.agarre = {};
    for (const m of ['L', 'R']) {
      const l = s * (m === 'L' ? -1 : 1),
        alta = l < 0 ? sube : 0;
      // una se queda en el marco; con la otra busca a tientas por la mesa
      const busca = l > 0 ? fuera : 0;
      c.agarre[m] = [
        lerp(s * 2.15, s * (0.95 + (this.reduced ? 0 : 0.12 * Math.sin(this.t * 2.1))), busca),
        lerp(0.22 + (raton ? 0.66 : 0.72) * alta, 0.95, busca),
        lerp(-2.05 + l * lerp(raton ? 0.26 : 0.36, 0.5, alta), -1.35, busca),
        1,
      ];
    }
    this.tapado = { ...this.tapado, [s < 0 ? 'L' : 'R']: this.t };
  }
  // Cada noche y cada hora se colocan un poco distinto: cerca, lejos, de espaldas o ladeados
  spot(k) {
    const s = SPOT[this.view][k],
      c = this.chars[k];
    if (!s) return s;
    // en el escenario, desde la segunda hora cada uno se queda congelado a mitad de un número
    if (this.view === 'stage') return c && !c.singing ? [s[0], s[1], s[2], queHace('stage', k, Math.floor((c.where?.[2] || 0) * 9)), s[4]] : s;
    const r = c?.where || [0, 0, 0];
    return [
      s[0] + r[0] * 0.35,
      s[1] - Math.max(0, r[1]) * 0.8,
      r[2] > 0.72 ? s[2] + Math.PI * 0.86 : s[2] + r[0] * 0.3,
      r[2] > 0.72 ? 'loom' : r[1] < -0.3 ? 'reach' : s[3],
      s[4],
    ];
  }
  arrive(k) {
    const c = this.chars[k];
    if (!c) return;
    c.crawlIn = c.nuevo && this.view !== 'stage' && Math.random() < 0.22 + (this.decayG || 0) * 0.3;
    c.stay = Math.random() < 0.45;
    c.where = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()];
    c.arrive = c.crawlIn ? 2.6 : 1.7;
  }
  // Puente invertido: barriga arriba, brazos y rodillas al revés, la cara colgando boca abajo hasta que el cuello da la vuelta. ceil: lo mismo por el techo.
  spider(c, ceil, moving, turned) {
    const y = c.root.rotation.y,
      q = Math.floor(this.t * 11) / 11,
      tt = moving ? (c.crawl ?? this.t * 1.1) * 8.5 : q * 0.6,
      a = moving ? 0.42 : 0.05,
      s = Math.sin(tt),
      k = Math.cos(tt);
    c.shadow.visible = false;
    c.pose = 'show';
    c.spider = true;
    c.look = 0;
    if (this.view !== 'office') {
      const v = this.rooms[this.view]?.v,
        k2 = ceil ? 0.12 : 0.3;
      if (v) {
        c.root.position.x *= 1 - k2;
        c.root.position.z = lerp(c.root.position.z, -v.y - 0.9, k2);
      }
      this.contra = 1;
    }
    c.root.rotation.set(ceil ? Math.PI / 2 : -Math.PI / 2, ceil ? y : y + Math.PI, 0.1 * s * a * 2);
    c.root.position.y = ceil ? (this.view === 'office' ? 1.93 : 2.12) + 0.03 * Math.abs(k) : 0.6 + 0.045 * Math.abs(k) * (moving ? 1 : 0.2);
    const f = ceil ? -1 : 1,
      c1 = Math.cos(y),
      s1 = Math.sin(y),
      L = ceil
        ? 0.85
        : this.view === 'dining'
          ? 2.6
          : this.view === 'cornerL'
            ? 2.2
            : this.view === 'hallL' || this.view === 'hallR'
              ? 2.9
              : 1.55;
    c.root.position.x -= s1 * L * 1 + (this.view === 'dining' ? 0.75 : 0);
    c.root.position.z -= c1 * L * 1;
    const sn = Math.random() < 0.05 ? 0.25 : 0;
    c.over = {
      head: [-1.45 + 0.08 * Math.sin(q * 31), 0.12 * Math.sin(q * 17) + sn, turned * Math.PI + 0.1 * Math.sin(q * 13)],
      jaw: 0.35 + 0.25 * Math.abs(Math.sin(q * 5)),
      neck: 0.05,
      arm: [1.5 + a * s, 1.5 - a * s, 0.12 + 0.25 * Math.max(0, k)],
    };
    c.legs = [0.45 - a * s, 0.45 + a * s, 1.25 + 0.3 * a * k, 1.25 - 0.3 * a * k];
  }
  walkIn(c) {
    if (c.quieto) {
      c.walk = 0;
      return;
    }
    if (c.crawlIn && (c.arrive > 0 || c.stay)) {
      const y = c.root.rotation.y;
      let a = Math.max(0, c.arrive) * (this.view === 'dining' ? 0.12 : 0.85);
      const hu = Math.max(0, c.arrive) * 2.3,
        fu = hu % 1,
        hop = (Math.floor(hu) + clamp((fu - 0.3) / 0.5, 0, 1) ** 2 * (3 - 2 * clamp((fu - 0.3) / 0.5, 0, 1))) / 2.3;
      c.crawl = hop;
      a *= hop / Math.max(0.001, c.arrive > 0 ? c.arrive : 1);
      c.root.position.x -= Math.sin(y) * a;
      c.root.position.z -= Math.cos(y) * a;
      c.root.position.y = 0;
      this.spider(c, c.kind === 'otto', c.arrive > 0, clamp(1 - Math.floor((c.arrive - 1.1) * 6) / 6, 0, 1));
      return;
    }
    if (!(c.arrive > 0)) {
      c.walk = 0;
      return;
    }
    const y = c.root.rotation.y,
      D = (PASO[c.id] || PASO.bruno).largo * 2,
      a = D - this.pasos(c, D * (1 - c.arrive / 1.7), D);
    c.root.position.x -= Math.sin(y) * a;
    c.root.position.z -= Math.cos(y) * a;
    c.stare = 0;
  }
  // Escenas del juego para tres: [quién, giro extra, cuánto se acerca]. Se llama en cada fotograma.
  tableau(view, list, run, dim = 1, still) {
    this.isMenu = false;
    this.zoom = 1;
    if (this.view !== view) {
      this.setView(view);
      this.fx.stat = Math.max(this.fx.stat, 0.8);
    }
    this.hideAll();
    this.foco = dim;
    for (const [k, yaw = 0, near = 0, dx = 0] of list) {
      const s = still
        ? (FOTO[view] || FOTO.hall)[k]
        : view === 'reef' && k === 'tiko'
          ? REEF[2]
          : SPOT[view]?.[k] || SPOT[view]?.[{ tiko: 'tima', bruno: 'otto', otto: 'bruno', tima: 'otto' }[k]] || SPOT.hallL.tima;
      const c = this.chars[k];
      if (!c) continue;
      const v = this.rooms[view].v,
        a = near * 0.6;
      this.place(k, [(s[0] + dx) * (1 - a), s[1] + (-v.y - s[1]) * a, s[2] + yaw, yaw && Math.abs(yaw) > 1.5 ? 'loom' : s[3], s[4]]);
      if (Math.abs(yaw) > 1.2) c.look = 0;
      c.walk = 0;
      c.arrive = 0;
      c.running = false;
      if (still) {
        c.stare = 0;
        c.crane = 0;
      }
    }
  }
  banda(list) {
    this.isMenu = true;
    this.zoom = 1;
    this.setView('stage');
    this.hideAll();
    list.forEach(([k, on], i) => {
      const s = [-2.2 + i * 1.16, -3.95 + (i === 0 || i === 3 ? 0.25 : 0), 0.3 - i * 0.2, 'show', 0.45];
      this.place(k, s);
      const c = this.chars[k];
      if (!c) return;
      c.singing = on;
      c.crane = damp(c.crane || 0, on ? 1.6 : 0, 14, 0.016);
    });
  }
  showStage(list = ['bruno', 'tima', 'otto']) {
    this.hideAll();
    for (const k of list) if (this.chars[k]) this.place(k, SPOT.stage[k]);
  }
  showOne(k) {
    this.hideAll();
    if (!this.chars[k]) return;
    this.place(k, this.w > this.h * 1.1 ? [-0.72, -2.7, 0.2, 'loom'] : [0, -3.1, 0, 'loom'], 0.12);
    this.chars[k].crane = 0;
    this.solo = k;
  }

  // de: por dónde estaba entrando (L, R o F); fin: cómo acaba el plano (0 de frente, 1 te levanta, 2 te tumba de lado, 3 te arrastra abajo)
  jumpscare(kind, variant, de, fin) {
    this.ghost = null;
    const slow = (variant ?? Math.random()) < 0.4;
    this.jump = {
      kind,
      t: 0,
      slow,
      pre: slow ? 0.9 + Math.random() * 0.6 : 0.3 + Math.random() * 0.25,
      m: Math.random() < 0.5 ? -1 : 1,
      ceil: Math.random() < 0.55,
      de,
      fin: fin ?? { bruno: 1, tima: 2, otto: 3, risco: 0, tiko: 1, viejo_bruno: 3, viejo_tima: 1, viejo_otto: 0, viejo_tiko: 1 }[kind] ?? 0,
      elec: window.__chispa != null ? !!window.__chispa : CORRIENTE && Math.random() < 0.3,
    };
    this.clearBlood();
    this.newBlood();
    this.setView('office');
    this.hideAll();
    if (kind === 'quinto') {
      // primero te mira desde el fondo; luego ya está encima
      Object.assign(this.jump, { slow: true, pre: 0.95, ceil: false, elec: false });
      this.fx.stat = 0;
      this.fx.fade = this.fx.fadeT = 1;
      this.look.ty = this.look.yaw = this.look.tp = this.look.pitch = 0;
      this.on = { L: false, R: false };
      return;
    }
    const c = this.chars[kind];
    if (!c) return;
    c.root.visible = false;
    c.cur = null;
    this.fx.stat = 0;
    this.fx.fade = this.fx.fadeT = 1;
    this.look.ty = this.look.yaw = 0;
    this.look.tp = this.look.pitch = 0;
    this.on = { L: false, R: false };
  }
  endJump() {
    this.detras(false);
    this.drops.s.fill(0);
    this.drops.m.visible = false;
    for (const c of Object.values(this.chars)) {
      c.over = null;
      c.legs = null;
      c.spider = false;
      c.root.rotation.set(0, 0, 0);
      c.running = false;
    }
    this.jump = null;
    if (this.rayos) this.rayos.o.visible = false;
    this.punch = 0;
    this.hideAll();
    this.fx.flash = 0;
    this.fill.intensity = 0;
    this.setView(this.view, true);
  }

  // Cuatro sustos distintos. Primero se corta la luz un instante; después, cada uno ataca a su manera.
  // durante el golpe la sala se pinta al fondo: ni la tele ni el teléfono tapan al que se te echa encima
  detras(v) {
    for (const m of this.rooms.office?.group.children || [])
      if (m.isMesh && m.material.defines?.OFFICE) {
        m.material.depthWrite = !v;
        m.renderOrder = v ? -5 : 0;
      }
    for (const s of this.rooms.office?.screens || []) {
      s.material.depthWrite = !v;
      s.renderOrder = v ? -4 : 0;
    }
  }
  stepJump(J, dt) {
    const c = this.chars[J.kind],
      u = this.rooms.office?.uni;
    if (J.stop > 0) {
      J.stop -= dt;
      J.t += dt * 0.12;
    } else J.t += dt;
    const T = J.t - J.pre;
    if (!c) return;
    const dark = () => {
      this.key.intensity = this.rim.intensity = this.fill.intensity = this.amb.intensity = 0;
      this.scene.environmentIntensity = 0;
    };
    if (T < 0) {
      // a veces solo hay oscuridad; otras ya está ahí, al fondo, mirándote
      if (u) u.uK.value.multiplyScalar(J.t < 0.05 ? 0.4 : 0.02);
      dark();
      if (!J.slow || J.t < 0.3) return;
      if (J.ceil && c.nuevo) {
        const k = clamp((J.t - 0.3) / (J.pre - 0.3), 0, 1);
        this.place(J.kind, [0.25 * J.m * (1 - k), lerp(-3.0, -1.55, k), 0, 'show'], 0);
        this.spider(c, true, true, k > 0.75 ? (k - 0.75) * 8 : 0);
        // De frente y desde abajo, para que se lean la boca, los ojos y los brazos agarrados al techo
        this.fill.position.set(0.35 * J.m, 0.95, -0.35);
        this.fill.color.set('#b4e6dc');
        this.fill.intensity = 3.4;
        this.rim.position.set(-1.1 * J.m, 2.0, -3.0);
        this.rim.color.set('#ff3a24');
        this.rim.intensity = 5;
        c.uG.value = 0.5;
        this.look.tp = 0.23;
        return;
      }
      if (!J.seen) {
        J.seen = true;
        this.place(J.kind, [0.55 * J.m, -2.75, -0.2 * J.m, 'loom'], 0);
        c.shadow.visible = false;
        c.crane = 1;
      }
      c.over = { head: [0.1, -0.18 * J.m, J.t > J.pre - 0.3 ? -0.5 * J.m : 0.42 * J.m], jaw: 0.1, neck: 0.03 };
      this.fill.position.set(0.2 * J.m, 0.75, -1.75);
      this.fill.color.set('#8fd8d0');
      this.fill.intensity = 1.15;
      c.uG.value = 0.4;
      return;
    }
    if (!J.hit) {
      J.hit = true;
      this.detras(true);
      c.grab = 0;
      this.look.tp = 0;
      this.look.pitch *= 0.3;
      this.place(J.kind, [0, -1.6, 0, 'lunge'], 0);
      c.shadow.visible = false;
      c.look = 0;
      c.yaw = 0;
      c.crane = 0;
      if (!this.reduced) this.fx.flash = 0.35;
    }
    // El golpe para el tiempo un instante y empuja la cámara, que vuelve como un muelle.
    const C = CLIPS[J.kind] || CLIPS[c.kind],
      m = J.m,
      r = c.root,
      K = (J.k ||= { n: 0, x: [0, 0, 0], v: [0, 0, 0] }),
      sh = Math.sin(T * 47) * 0.6 + Math.sin(T * 31) * 0.4,
      n2 = Math.sin(T * 29) * 0.6 + Math.sin(T * 71) * 0.4;
    while (K.n < C.hit.length && T >= C.hit[K.n][0]) {
      const f = C.hit[K.n][1],
        d = K.n % 2 ? -1 : 1;
      J.stop = 0.05 * f;
      K.v[0] += 1.5 * f * m * d;
      K.v[1] += 1.9 * f;
      K.v[2] -= 0.55 * f;
      K.n++;
      this.fx.shake = this.reduced ? 0 : 0.03 * f;
      if (f >= 1) this.bleed([0, 1.42, -0.8], [0.25 * m * d, 0.3, 0.9], Math.round(55 * f), 2.2 + f);
    }
    for (let e = Math.min(dt, 0.1); e > 0; e -= 0.01) {
      const h = Math.min(e, 0.01);
      for (let a = 0; a < 3; a++) {
        K.v[a] += (-210 * K.x[a] - 13 * K.v[a]) * h;
        K.x[a] += K.v[a] * h;
      }
    }
    // después de los golpes, cada uno termina a su manera
    const RM = this.reduced ? null : REMATE[J.kind],
      rs = RM ? clamp((T - RM.t0) / 0.18, 0, 1) : 0,
      mez = (a, b) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], rs)) : lerp(a, b, rs));
    J.rem = rs ? [rs, key(RM.v, T)] : null;
    const at = (n) => (rs && RM[n] ? mez(key(C[n], T), key(RM[n], T)) : key(C[n], T)),
      p = at('p'),
      g = at('r'),
      b = at('b'),
      h = at('h'),
      cm = at('c'),
      up = Math.abs(g[2]) > 1.6,
      A = m > 0 ? at('L') : at('R').map((v, i) => (i === 1 || i === 2 ? -v : v)),
      B = m > 0 ? at('R') : at('L').map((v, i) => (i === 1 || i === 2 ? -v : v));
    const bite = c.kind === 'tiko' ? clamp((T - 0.98) / 0.06, 0, 1) * clamp((1.6 - T) / 0.12, 0, 1) : 0,
      th = Math.sin((T - 0.98) * 19) * bite; // sacude a la presa
    r.position.set(p[0] * m + 0.13 * th, p[1], p[2]);
    r.rotation.set(g[0], g[1] * m, up ? Math.PI + (g[2] - Math.PI) * m : g[2] * m);
    // viene de donde estaba: del conducto cae de lado y con el cuerpo cruzado; por el pasillo, de frente
    const ult = C.hit[C.hit.length - 1][0],
      lado = J.de === 'L' ? -1 : J.de === 'R' ? 1 : 0,
      ve = lado ? 1 - clamp(T / 0.62, 0, 1) : 0,
      ven = ve * ve * (3 - 2 * ve),
      ca = clamp((T - ult + 0.1) / 0.55, 0, 1),
      cae = this.reduced ? 0 : ca * ca * (3 - 2 * ca);
    this.gar = 0;
    if (J.kind === 'bruno' && T > 1.5) {
      // Berta acaba tragándote: la boca llena la pantalla y se cierra
      const q = clamp((T - 1.5) / 0.38, 0, 1) ** 2;
      r.position.z += (this.reduced ? 0.2 : 0.62) * q;
      r.position.y += 0.1 * q;
      this.gar = clamp((T - 1.82) / 0.72, 0, 1);
      if (T > 2.5) this.fx.fade = this.fx.fadeT = 0;
    }
    r.position.x += lado * 1.25 * ven;
    r.position.y += 0.35 * ven;
    r.rotation.z += lado * 0.55 * ven;
    r.rotation.y -= lado * 0.7 * ven;
    c.running = T < (C.corre || 0);
    c.over = {
      body: [b[0], b[1] * m + 0.2 * th, b[2] * m],
      head: [h[0] + 0.035 * sh, h[1] * m + 0.05 * n2 + 0.3 * th, h[2] * m + 0.03 * sh + 0.42 * th],
      jaw: at('j') + 0.05 * sh,
      neck: at('n'),
      L: [A[0] + 0.05 * sh, A[1], A[2], A[3] + 0.06 * n2],
      R: [B[0] + 0.05 * n2, B[1], B[2], B[3] - 0.06 * sh],
    };
    {
      const t0 = C.agarra;
      c.grab = clamp((T - t0) / 0.14, 0, 1) ** 2 * 0.95;
    }
    J.cam = [cm[0] * m + K.x[0] + 0.3 * th, cm[1], cm[2] + K.x[1], K.x[2] * 0.6];
    // y cada uno te deja mirando a un sitio distinto
    const FI = [[0, 0, 0, 0], [0.2 * m, 0.14, 0, 0.05], [0.5 * m, -0.05, 0.12, -0.05], [-0.22 * m, -0.14, 0.27, -0.08]][J.fin] || [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) J.cam[i] += FI[i] * cae;
    J.cam[0] += lado * 0.12 * ven;
    this.punch = cm[3];
    if (J.kind === 'viejo_tiko' && T > 1.84) this.fx.fade = this.fx.fadeT = 0;
    if (T > C.hit.find((q) => q[1] >= 1)[0]) this.lensT += dt * 0.5;
    J.fw = (this.reduced ? 0.45 : 0.86) * clamp((T - 0.1) / 0.16, 0, 1) ** 2;
    J.fov ??= 40;
    // luz de linterna que sigue a la cara, desde abajo: se lee entera desde el primer fotograma
    const strobe = this.reduced ? 1 : T % 0.42 < 0.34 ? 1 : 0.35,
      hot = 1 + 1.4 * Math.exp(-T * 7);
    const hp = c.bones.head.getWorldPosition((this._hp ||= new THREE.Vector3())),
      cp = this.cam.position,
      dx = cp.x - hp.x,
      dy = cp.y - hp.y,
      dz = cp.z - hp.z,
      dd = Math.max(0.3, Math.hypot(dx, dy, dz)),
      ld = Math.min(0.62, dd * 0.75);
    this.fill.position.set(hp.x + (dx / dd) * ld + 0.2 * m, hp.y + (dy / dd) * ld - 0.1, hp.z + (dz / dd) * ld);
    this.fill.color.set((LUZ_ATAQUE[J.kind] || LUZ_ATAQUE.risco)[3]);
    this.fill.intensity = ({ tima: 0.85, bruno: 1.0, viejo_tima: 2.1, viejo_tiko: 1.25, tiko: 1.4 }[J.kind] || 1.7) * strobe * hot;
    this.rim.position.set(-1.1 * m, 2.3, -1.9);
    // cada uno trae su luz: el horno de Berta, el hielo de Pingo, la noche de Vico...
    const LZ = LUZ_ATAQUE[J.kind] || LUZ_ATAQUE.risco;
    this.rim.color.set(LZ[0]);
    this.rim.intensity = LZ[2];
    this.key.position.set(0.5 * m, 1.9, -0.1);
    this.key.color.set(LZ[1]);
    this.key.intensity = 1.6 * strobe;
    this.amb.intensity = 0.3;
    this.scene.environmentIntensity = 0.3;
    c.uG.value = Math.max(c.uG.value, 0.4);
    if (u) u.uK.value.multiplyScalar(0.22 * strobe);
    if (J.elec) {
      // a la segunda, la corriente te atraviesa
      const R = (this.rayos ||= new Rayos(this.scene, 14)),
        L = [];
      if (T > 0.55) {
        const q = this.reduced ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(T * 27) * Math.sin(T * 11 + 1));
        J.zumba = true;
        this.key.color.set('#7fb0ff');
        this.key.intensity = 9 * q;
        this.rim.color.set('#4f8cff');
        this.rim.intensity = 16 * q;
        L.push(...cuerpo(c, 7, 0.028));
        for (let i = 0; i < 6; i++) {
          const l = i % 2 ? 1 : -1;
          this._ev = (this._ev || new THREE.Vector3())
            .set(l * (0.36 + Math.random() * 0.2), (Math.random() - 0.6) * 0.45, -0.5)
            .applyMatrix4(this.cam.matrixWorld);
          L.push([hp.x + l * 0.25, hp.y - 0.3 * Math.random(), hp.z, this._ev.x, this._ev.y, this._ev.z, 0.014, 0.9]);
        }
      }
      R.frame(dt, this.cam, L);
    }
    if (T > dura(J.kind) - 0.1) this.fx.fade = this.fx.fadeT = 0;
  }
  note(lines) {
    this.rooms.office?.note.userData.draw(lines);
  }
  hitNote(x, y) {
    if (this.view !== 'office' || !this.rooms.office) return false;
    const r = (this.ray ||= new THREE.Raycaster());
    r.setFromCamera(new THREE.Vector2(x, y), this.cam);
    const p = this.rooms.office.paper;
    return p.visible && r.intersectObject(p).length > 0;
  }
  // Aparición: alguien está en la oficina una fracción de segundo. No hace daño.
  lens(kind) {
    const v = this.rooms[this.view]?.v;
    if (!this.chars[kind] || !v || this.view === 'office') return;
    this.ghost = { kind, t: 0.42, lens: true };
  }
  // la linterna en los ojos: se echa atrás y se tapa la cara
  deslumbra(who) {
    if (this.chars[who]) this.chars[who].ciego = 1.5;
  }
  brown(t = 0.7) {
    this.brownT = t;
  }
  watch(t = 1.6) {
    this.watchT = t;
  }
  phantom(kind) {
    if (!this.chars[kind] || this.view !== 'office') return;
    this.ghost = { kind, t: 0.55 };
  }

  // Cinemática inversa de dos huesos: lleva la mano hasta un punto. w: cuánto (0 a 1).
  agarra(c, s, x, y, z, w) {
    const B = c.bones,
      a = B['arm' + s],
      f = B['fore' + s];
    if (!a || !f || w <= 0) return;
    const T = (this._ik ||= Array.from({ length: 7 }, () => new THREE.Vector3())),
      Q = (this._iq ||= Array.from({ length: 4 }, () => new THREE.Quaternion())),
      [S, E, H, G, D, P, U] = T;
    const gira = (b, from, to) => {
      Q[0].setFromUnitVectors(from.normalize(), to.normalize());
      b.getWorldQuaternion(Q[1]);
      b.parent.getWorldQuaternion(Q[2]);
      Q[3].copy(Q[2]).invert().multiply(Q[0]).multiply(Q[1]);
      b.quaternion.slerp(Q[3], w);
      b.updateWorldMatrix(false, true);
    };
    a.updateWorldMatrix(true, true);
    a.getWorldPosition(S);
    f.getWorldPosition(E);
    H.copy(c.mano[s]);
    f.localToWorld(H);
    G.set(x, y, z);
    const l1 = S.distanceTo(E),
      l2 = E.distanceTo(H),
      d = clamp(D.subVectors(G, S).length(), 0.15, l1 + l2 - 0.01);
    D.normalize();
    const co = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    P.set(s === 'L' ? 1 : -1, -0.6, 0).applyQuaternion(c.root.quaternion);
    P.addScaledVector(D, -P.dot(D)).normalize(); // el codo, hacia fuera y abajo
    U.copy(S)
      .addScaledVector(D, l1 * co)
      .addScaledVector(P, l1 * Math.sqrt(1 - co * co))
      .sub(S);
    gira(a, E.sub(S), U);
    f.getWorldPosition(E);
    H.copy(c.mano[s]);
    f.localToWorld(H);
    G.copy(S).addScaledVector(D, d);
    gira(f, H.sub(E), G.sub(E));
  }
  // --- animación ---
  // gira la cabeza para que la cara apunte al jugador, esté como esté el cuerpo
  mirame(h) {
    const v = (this._mv ||= new THREE.Vector3()),
      q = (this._mq ||= new THREE.Quaternion()),
      m = (this._mm ||= new THREE.Matrix4());
    h.parent.updateWorldMatrix(true, false);
    v.setFromMatrixPosition(h.parent.matrixWorld);
    v.copy(h.position).applyMatrix4(h.parent.matrixWorld);
    m.lookAt(this.cam.position, v, THREE.Object3D.DEFAULT_UP);
    h.quaternion.setFromRotationMatrix(m);
    h.parent.getWorldQuaternion(q).invert();
    h.quaternion.premultiply(q);
  }
  // lo que no es chapa: la espalda se dobla desde la cadera, la tripa bota al pisar y las orejas llegan después
  blando(c, dt, t, lado, frente, ataque) {
    if (!c.uCol) return;
    const B = c.bones.body,
      b = (c.carne ||= { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, ox: 0, oz: 0, ux: 0, uz: 0, yaw: 0, ya: c.root.position.y, vy: 0, q: new THREE.Quaternion(), q2: new THREE.Quaternion() }),
      k = this.reduced ? 0.3 : 1,
      P = (TRIPA[c.kind] || 0) * k,
      R = (OREJAS[c.kind] || 0) * k;
    if (B) {
      // cuánto ha girado el cuerpo desde su reposo, como eje por ángulo y al revés: eso es lo que las piernas no siguen
      b.q.copy(c.rest.body).invert();
      b.q2.copy(B.quaternion).multiply(b.q).invert();
      if (b.q2.w < 0) b.q2.set(-b.q2.x, -b.q2.y, -b.q2.z, -b.q2.w);
      const s = Math.sqrt(Math.max(1e-9, 1 - b.q2.w * b.q2.w)),
        a = 2 * Math.acos(clamp(b.q2.w, -1, 1)),
        // en el salto, a cuatro patas o en cuclillas manda la postura entera
        m = ataque || c.legs || c.spider || c.over?.body || c.pose === 'ducto' ? 0 : 1;
      c.dobla = damp(c.dobla ?? m, m, 8, dt);
      const u = (c.dobla * a) / s;
      c.uCol.value.set(b.q2.x * u, b.q2.y * u * 0.7, b.q2.z * u);
    }
    const vy = (c.root.position.y - b.ya) / dt,
      ay = clamp((vy - b.vy) / dt, -40, 40),
      pisa = c.paso ? c.paso.cae * 26 : 0,
      gy = ((c.root.rotation.y - b.yaw) / dt) * 1.2;
    b.ya = c.root.position.y;
    b.vy = vy;
    b.yaw = c.root.rotation.y;
    for (let n = 0, m = Math.ceil(dt / 0.012), e = dt / m; n < m; n++) {
      b.dx += (-lado * 0.28 - clamp(gy, -8, 8) * 0.35 - 130 * b.x - 6 * b.dx) * e;
      b.x += b.dx * e;
      b.dy += (-ay * 0.16 - pisa * 0.5 - 150 * b.y - 6.5 * b.dy) * e;
      b.y += b.dy * e;
      b.dz += (-frente * 0.24 - 150 * b.z - 7 * b.dz) * e;
      b.z += b.dz * e;
      b.ux += (-lado * 0.9 - clamp(gy, -8, 8) * 1.6 - c.twitch * 40 - 210 * b.ox - 7 * b.ux) * e;
      b.ox += b.ux * e;
      b.uz += (-frente * 0.9 - pisa * 0.9 - 210 * b.oz - 7 * b.uz) * e;
      b.oz += b.uz * e;
    }
    const q = (v, l) => clamp(v, -l, l);
    c.uPan.value.set(q(b.x, 0.05) * P, q(b.y, 0.06) * P, q(b.z, 0.05) * P, (0.006 + 0.006 * Math.sin(t * 1.25)) * P);
    c.uOre.value.x = q(b.ox, 0.3) * R;
    c.uOre.value.y = q(b.oz, 0.3) * R;
  }
  animate(c, dt) {
    const t = this.t + c.seed,
      libre = (c.pose === 'show' || c.pose === 'loom' || c.pose === 'tilt') && !c.singing && !c.over,
      p = libre ? reposo(c, t) : POSE[c.pose],
      j = this.jump?.kind === c.id,
      tr = (c.cur ||= {
        lean: p.lean,
        jaw: p.jaw,
        head: [...p.head],
        armL: [...p.armL],
        armR: [...p.armR],
        foreL: [...p.foreL],
        foreR: [...p.foreR],
      });
    c.nextTwitch -= dt;
    if (c.nextTwitch <= 0) {
      c.nextTwitch = 1.2 + Math.random() * 4.5;
      c.twitch = (Math.random() - 0.5) * (this.reduced ? 0.15 : 0.5);
      c.twitchAx = Math.floor(Math.random() * 3);
    }
    c.twitch *= Math.exp(-9 * dt);
    if (c.ciego > 0) {
      c.ciego -= dt;
      const q = this.reduced ? 3 : 9;
      tr.head[0] = damp(tr.head[0], 0.3, q, dt);
      tr.head[1] = damp(tr.head[1], 0.5, q, dt);
      for (const [a, f, l] of [['armL', 'foreL', 1], ['armR', 'foreR', -1]]) {
        tr[a][0] = damp(tr[a][0], -1.55, q, dt);
        tr[a][2] = damp(tr[a][2], -0.35 * l, q, dt);
        tr[f][0] = damp(tr[f][0], -1.6, q, dt);
      }
      tr.lean = damp(tr.lean, -0.12, q, dt);
    }
    const show = c.pose === 'show' && c.singing,
      br = Math.sin(t * 1.1) * 0.012,
      sing = show ? Math.max(0, Math.sin(t * 7.2)) * 0.3 : 0,
      run = c.running ? Math.sin(c.phase || 0) : 0;
    const set = (n, e) => {
      const b = c.bones[n];
      if (b) {
        this._e ||= new THREE.Euler();
        this._q ||= new THREE.Quaternion();
        b.quaternion.copy(c.rest[n]).multiply(this._q.setFromEuler(this._e.set(e[0], e[1], e[2])));
      }
    };
    if (!(c.ciego > 0.3)) for (const n of ['head', 'armL', 'armR', 'foreL', 'foreR']) for (let i = 0; i < 3; i++) tr[n][i] = damp(tr[n][i], p[n][i], 6, dt);
    tr.jaw = damp(tr.jaw, p.jaw + sing + 0, 9, dt);
    const tiembla = p.esc ? Math.sin(t * 0.9) * 0.025 + Math.max(0, Math.sin(t * 0.37) - 0.93) * 1.6 * Math.sin(t * 31) * 0.09 : 0; // tenso, con algún temblor
    if (tiembla) (tr.head[1] += tiembla * 0.3), (tr.armL[0] += tiembla * 0.12), (tr.armR[0] -= tiembla * 0.12);
    tr.lean = damp(tr.lean, p.lean + (libre && c.pose === 'loom' ? 0.05 : 0), 6, dt);
    // Parado carga el peso en una pierna: cadera ladeada, torso girado y la otra rodilla floja. Cambia de pierna con la postura
    c.peso = damp(c.peso || 0, (libre || p.esc) && !c.walk && !c.paso && !c.running ? (Math.floor(t / 7.3) % 2 ? 1 : -1) : 0, 1.8, dt);
    const ps = c.peso;
    // la cabeza sigue al jugador
    let yaw = 0;
    if (c.look) {
      const dx = this.cam.position.x - c.root.position.x,
        dz = this.cam.position.z - c.root.position.z;
      yaw = clamp(((Math.atan2(dx, dz) - c.root.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI, -0.7, 0.7);
    }
    if (c.stare > 0) {
      c.stare -= dt;
      yaw = c.away;
      if (c.stare <= 0) {
        c.snap = 1;
        c.twitch = 0.5;
      }
    } // mira a otro lado y, de golpe, te clava los ojos
    c.snap = damp(c.snap || 0, 0, 2, dt);
    c.yaw = damp(c.yaw || 0, yaw, 1.6 + 26 * (c.snap || 0), dt);
    const O = c.over,
      near = c.near || 0;
    const G = GAIT[c.kind] || GAIT.bruno,
      gw = c.spider || O?.body ? 0 : c.gait || 0,
      gp = (c.phase || 0) + G.limp * 0.7 * Math.sin(c.phase || 0),
      tw = Math.sin(gp) * G.twist * gw,
      idle = c.look && !show ? Math.sin(t * 0.43) * 0.022 : 0; // reparte el peso de una pierna a otra
    // con cada paso el torso se retuerce al revés que las piernas, carga sobre la que apoya y cabecea solo al caer
    const Z = { giro: 0, lado: 0, cae: 0, brazo: 0 };
    if (c.paso && !O?.body) {
      const { S, e, mala, cae, P } = c.paso,
        l = mala ? -1 : 1,
        v = (0.5 - e) * 2 * l * Math.min(1, S / P.largo); // de +1 a -1: pierna izquierda delante o detrás
      Z.giro = v * P.giro;
      Z.lado = -l * Math.sin(Math.PI * e) * P.ladeo * (mala ? 1 + P.coj : 1);
      Z.cae = cae * P.peso * 0.35;
      Z.brazo = v * P.brazo;
    }
    if (O?.body) set('body', O.body);
    else
      set('body', [
        tr.lean + Z.cae + (c.paso ? 0.05 : 0) + 0.05 * gw * (1 + Math.cos(gp * 2)) + near * 0.16 + br * 0.4 + (show ? Math.sin(t * 3.6) * 0.02 : 0),
        run * 0.12 + tw + ps * 0.17 + Z.giro,
        (show ? Math.sin(t * 1.8) * 0.045 : 0) + run * 0.05 + idle + ps * 0.075 + Z.lado - Math.cos(gp) * G.sway * 0.7 * gw,
      ]);
    // brazos y cabeza pesan: al frenar o girar se quedan atrás, se pasan y rebotan (muelle amortiguado)
    const I = (c.iner ||= { p: c.root.position.clone(), vx: 0, vz: 0, x: 0, z: 0, dx: 0, dz: 0 }),
      hd = Math.max(dt, 0.004),
      nx = (c.root.position.x - I.p.x) / hd,
      nz = (c.root.position.z - I.p.z) / hd,
      jumpy = Math.hypot(nx, nz) > 16;
    let ax0 = 0,
      az0 = 0;
    if (jumpy) {
      I.vx = I.vz = 0;
    } else {
      const cy = Math.cos(c.root.rotation.y),
        sy = Math.sin(c.root.rotation.y),
        ax = clamp((nx - I.vx) / hd, -60, 60),
        az = clamp((nz - I.vz) / hd, -60, 60),
        fw = ax * sy + az * cy,
        sd = ax * cy - az * sy;
      ax0 = sd;
      az0 = fw;
      for (let n = 0, m = Math.ceil(hd / 0.012), e = hd / m; n < m; n++) {
        I.dx += (fw * 0.55 - 95 * I.x - 5.5 * I.dx) * e;
        I.x += I.dx * e;
        I.dz += (-sd * 0.45 - 95 * I.z - 5.5 * I.dz) * e;
        I.z += I.dz * e;
      }
      I.x = clamp(I.x, -0.7, 0.7);
      I.z = clamp(I.z, -0.6, 0.6);
      I.vx = nx;
      I.vz = nz;
    }
    I.p.copy(c.root.position);
    this.blando(c, hd, t, ax0, az0, j);
    const h = tr.head,
      w = [0, 0, 0];
    w[c.twitchAx || 0] = c.twitch;
    set(
      'head',
      O
        ? [O.head[0] - I.x * 0.3, O.head[1], O.head[2] + I.z * 0.4]
        : [
            h[0] + br + w[0] - tr.lean * 0.5 + Z.cae * 1.2,
            h[1] + c.yaw + w[1] - tw - ps * 0.17 - Z.giro * 0.9,
            h[2] + w[2] - idle - ps * 0.1 - Z.lado * 0.8 + Math.cos(gp) * G.sway * 0.9 * gw + Math.sin(t * 0.5) * 0.02 + near * (/^ante/.test(c.pose) ? 0 : 0.55),
          ],
    );
    set('jaw', [(O ? O.jaw : tr.jaw + near * 0.4) * (OJO_VIVO[c.id] ? (c.pose !== 'ducto' ? 0.5 : 1) : 0.5), 0, 0]);
    c.bones.head.position.copy(c.headPos);
    c.bones.head.position.y += O ? O.neck : near * 0.07 + (c.crane || 0) * 0.1;
    if (c.mira) this.mirame(c.bones.head);
    {
      const n = c.cuello,
        y0 = c.headPos.y - 0.12,
        y1 = c.bones.head.position.y + 0.07;
      n.position.set(c.headPos.x, y0, c.headPos.z);
      n.scale.set(1, y1 - y0, 1);
    }
    const AS = Math.sin(gp - 0.35) * G.arm * gw + Z.brazo;
    if (O?.L)
      for (const [q, a, f] of [
        [O.L, 'armL', 'foreL'],
        [O.R, 'armR', 'foreR'],
      ]) {
        tr[a][0] = q[0];
        tr[a][1] = q[1];
        tr[a][2] = q[2];
        tr[f][0] = q[3];
      }
    const AR = O?.arm ?? null;
    if (AR) {
      tr.armL[0] = AR[0];
      tr.armR[0] = AR[1];
      tr.foreL[0] = AR[2];
      tr.foreR[0] = AR[2];
    }
    set('armL', [tr.armL[0] + I.x + br * 2 + run * 0.4 + AS + (show ? Math.sin(t * 3.6) * 0.16 : 0), tr.armL[1], tr.armL[2] + I.z]);
    set('armR', [
      tr.armR[0] + I.x * 0.85 - br * 2 - run * 0.4 - AS - (show ? Math.sin(t * 3.6 + 1) * 0.16 : 0),
      tr.armR[1],
      tr.armR[2] + I.z - c.twitch * 0.3,
    ]);
    set('foreL', [tr.foreL[0] + I.x * 0.8 + br * 3 + (show ? Math.sin(t * 7.2) * 0.15 : 0), 0, 0]);
    set('foreR', [tr.foreR[0] + I.x * 0.8 + br * 3 - (show ? Math.sin(t * 7.2) * 0.15 : 0), 0, 0]);
    if (c.arrive > 0) c.arrive -= dt;
    const gait = c.running ? 1 : c.walk ? 0.5 : 0,
      ph = (c.phase = (c.phase || 0) + Math.min(16, Math.hypot(c.iner.vx, c.iner.vz)) * dt * (c.running ? 2.6 : G.step)),
      L4 = c.uL.value;
    c.gait = damp(c.gait || 0, gait, 10, dt);
    const A = 0.95 * c.gait; // zancada
    L4.set(
      -Math.sin(ph) * A + (c.pose === 'show' ? 0 : -0.1) - Math.max(0, ps) * 0.3,
      Math.sin(ph) * A + (c.pose === 'loom' || c.pose === 'reach' ? 0.13 : 0) - Math.max(0, -ps) * 0.3,
      Math.max(0, Math.cos(ph)) * A * 1.3 + 0.08 + Math.max(0, ps) * 0.5,
      Math.max(0, -Math.cos(ph)) * A * 1.3 + 0.08 + Math.max(0, -ps) * 0.5,
    );
    if (c.walk && !c.running && !c.spider) {
      const y = c.root.rotation.y,
        sx = Math.sin(gp) * G.sway;
      c.root.position.y += Math.abs(Math.cos(gp)) * G.bob - Math.max(0, Math.sin(gp)) * G.limp * 0.05;
      c.root.position.x += Math.cos(y) * sx;
      c.root.position.z -= Math.sin(y) * sx;
      c.root.rotation.z = -Math.sin(gp) * 0.035 - Math.max(0, Math.sin(gp)) * G.limp * 0.06;
    } // cae sobre la pierna que apoya; la mala, más
    // a pasos contados: la pierna que apoya queda clavada, el cuerpo pasa por encima y la otra se levanta y cae delante
    c.pasoK = c.paso ? 1 : damp(c.pasoK || 0, 0, 4, dt);
    if (c.paso) c.ult = c.paso;
    if (c.pasoK > 0.01 && c.ult && !c.legs) {
      const { S, e, mala, cae, P } = c.ult,
        H = 0.74 * c.root.scale.y,
        ap = (0.5 - e) * S, // pie apoyado, delante (+) o detrás (-) de la cadera
        ang = Math.asin(clamp(ap / H, -0.6, 0.6)),
        sube = Math.sin(Math.PI * e),
        rod = sube * P.alza * (mala ? 1 - P.coj : 1),
        fl = 0.06 + cae * P.peso,
        va = ang + rod * 0.5 + fl * 0.5,
        ap2 = -ang + fl * 0.5,
        K = c.pasoK;
      // el lado que apoya: izquierda en los pasos pares
      const L = mala ? [va, ap2, rod + fl, fl] : [ap2, va, fl, rod + fl];
      L4.set(lerp(L4.x, L[0], K), lerp(L4.y, L[1], K), lerp(L4.z, L[2], K), lerp(L4.w, L[3], K));
      if (c.paso) {
        const y = c.root.rotation.y,
          l = mala ? -1 : 1,
          sx = l * sube * P.vai;
        c.root.position.y -= H * (1 - Math.cos(ang)) + 0.12 * cae * P.peso;
        c.root.position.x += Math.cos(y) * sx;
        c.root.position.z -= Math.sin(y) * sx;
      }
    }
    if (c.legs) L4.set(...c.legs);
    if (c.running) c.root.position.y = Math.abs(run) * 0.06;
    if (c.agarre) for (const s of ['L', 'R']) if (c.agarre[s]) this.agarra(c, s, ...c.agarre[s]);
    if (j && c.grab > 0) {
      const p = this.cam.position,
        g = c.grab,
        up = Math.abs(c.root.rotation.z) > 1.6,
        tr2 = () => (Math.random() - 0.5) * 0.02;
      for (const s of ['L', 'R']) {
        const k = (s === 'L' ? 1 : -1) * (up ? -1 : 1);
        this.agarra(c, s, p.x + k * (0.4 - 0.1 * g) + tr2(), p.y + (s === 'L' ? 0.06 : -0.1) + tr2(), p.z - 0.62 + 0.1 * g, g);
      }
    }
    for (const e of c.eyes) {
      e.rotation.set(-0.05 + Math.sin(t * 0.7) * 0.05, clamp(yaw - c.yaw, -0.4, 0.4) + (Math.sin(t * 2.3) > 0.97 ? 0.3 : 0), 0);
    }
  }

  render(dt, night) {
    if (this.lost) return;
    this.t += dt;
    const t = this.t,
      f = this.fx,
      room = this.rooms[this.view];
    if (!room) {
      this.r.setRenderTarget(null);
      this.r.clear();
      return;
    }
    this.cajaAnda(dt);
    if (this.view !== 'reef') this.cajaYa = false;
    const v = room.v,
      u = room.uni,
      office = this.view === 'office';
    this.power = damp(this.power, this.powerT, this.powerT < this.power ? 9 : 4, dt);
    for (const S of ['L', 'R', 'F', 'C']) {
      this.lights[S] = this.on[S] ? (this.reduced ? 1 : damp(this.lights[S], 1, 16, dt)) : damp(this.lights[S], 0, 26, dt);
      if (this.lights[S] < 0.004) this.lights[S] = 0;
    }
    // cámara
    const L = this.look;
    L.yaw = damp(L.yaw, L.ty, 9, dt);
    L.pitch = damp(L.pitch, L.tp, 9, dt);
    const asp = this.w / this.h,
      sway = Math.sin(t * 0.32) * 0.11;
    let fov = v.fov;
    const hf = 2 * Math.atan(Math.tan(rad(fov) / 2) * asp);
    const minH = rad(office ? 58 : 62);
    if (hf < minH) fov = Math.min(office ? 84 : 78, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(minH / 2) / asp)));
    if (this.plano?.fov && !office) fov = Math.max(this.plano.fov, THREE.MathUtils.radToDeg(2 * Math.atan((Math.tan(rad(this.plano.fov) / 2) * 1.05) / asp)));
    fov /= this.zoom * (1 + (this.punch || 0)) * (this.isMenu && this.zoom === 1 && asp > 1.3 ? 0.88 : 1); // en el menú, que quepan los tres
    if (this.jump?.fw) fov = lerp(fov, clamp(this.jump.fov, 20, fov), this.jump.fw);
    if (Math.abs(this.cam.fov - fov) > 0.01 || this.cam.aspect !== asp) {
      this.cam.fov = fov;
      this.cam.aspect = asp;
      this.cam.updateProjectionMatrix();
    }
    this.cam.rotation.order = 'YXZ';
    // en vertical el plano tapa media pantalla: en el taller se mira más abajo para que Remiendo quede por encima
    const pit = rad(v.pitch * (fov > 66 && !office ? 0.9 : 1) - (this.view === 'taller' && asp < 0.75 ? 10 : 0));
    this.cam.position.set(0, v.h, -v.y);
    if (office) {
      this.cam.rotation.set(pit + L.pitch + Math.sin(t * 0.9) * 0.0025, -L.yaw, Math.sin(t * 0.45) * 0.002);
      this.cam.position.y += Math.sin(t * 1.15) * 0.004;
    } else
      this.cam.rotation.set(pit + L.pitch * 0.5 - (this.isMenu ? 0 : 0.055), (this.isMenu ? (asp > 1.3 ? 0.25 : asp > 1.1 ? 0.2 : 0) : sway - (asp > 1.1 ? 0.15 : 0)) - L.yaw * 0.25, 0);
    // la historia mueve la cámara: [x, y, z, giro, cabeceo] sumados a los de la sala
    if (this.plano && !office) {
      const q = this.plano;
      if (q.fov) {
        // un plano de cine: dónde está la cámara, a qué mira y con qué lente
        this.cam.position.set(...q.de);
        this.cam.up.set(0, 1, 0);
        this.cam.lookAt(...q.a);
        this.cam.rotateZ(q.cae || 0);
        if (!this.reduced) {
          this.cam.rotateX(Math.sin(t * 1.3) * 0.0016);
          this.cam.rotateY(Math.sin(t * 0.9) * 0.002);
        }
      } else {
      this.cam.position.x += q[0];
      this.cam.position.y += q[1];
      this.cam.position.z += q[2];
      this.cam.rotation.set(pit + q[4], sway * 0.3 + q[3], 0);
      }
    }
    // iluminación de sala: parpadeos y apagón
    let k = 1;
    if (!office && this.view === 'hallL' && !this.reduced) k = Math.sin(t * 1.7) + Math.sin(t * 4.3) > 1.55 ? 0.35 : 1;
    else if (Math.random() < 0.006 && !this.reduced) this.flick = 0.09;
    if (this.flick > 0) {
      this.flick -= dt;
      k *= 0.72;
    }
    if (this.brownT > 0) {
      this.brownT -= dt;
      k *= [0.06, 0.6, 0.1, 0.35][Math.floor(this.t / 0.18) % 4];
    }
    if (this.watchT > 0) this.watchT -= dt;
    if (this.view === 'taller' && !this.reduced && Math.sin(t * 2.3) + Math.sin(t * 7.1) > 1.7) k *= 0.3; // la bombilla a veces falla
    const P = office ? this.power : 1,
      low = night && night.power < 20 && !night.blackout && office ? 0.8 + 0.2 * Math.sin(t * 5.5) : 1;
    const b = k * low * (0.012 + 0.988 * P);
    u.uK.value.set(b, b * (0.35 + 0.65 * P) + 0.004 * (1 - P), b * (0.35 + 0.65 * P) + 0.01 * (1 - P));
    if (office) this.tintaNoche && u.uK.value.set(...u.uK.value.toArray().map((v, i) => v * this.tintaNoche[i])), this.alVestir?.(this.t), this.atrezoVive?.(this.t);
    if (office && this.tono) u.uK.value.set(...u.uK.value.toArray().map((v, i) => v * this.tono[i]));
    const F = this.foco || 1;
    this.foco = 1;
    this.key.intensity = this.key.userData.i * k * P * F;
    this.rim.intensity = this.rim.userData.i * k * P * (office || this.isMenu ? 1 : this.filo || (this.contra ? 2.6 : 1.5));
    const filo = this.filo;
    if (this.uCo) this.uCo.value = filo && !office ? 0.16 : 0;
    this.recuerdo = !!filo && !office;
    const haz = filo && !office && this.haz;
    this.haz = this.apuntaA = null;
    this.contra = this.filo = 0;
    this.fill.angle = haz ? 0.27 : 1.15;
    this.fill.penumbra = haz ? 0.85 : 0.6;
    this.amb.intensity = v.amb[1] * (0.02 + 0.98 * P) * k * (office || this.isMenu ? 1 : filo ? 1.1 : 1.5);
    this.scene.environmentIntensity = (office ? 0.5 : filo ? 0.9 : 1.1) * k * P;
    // en Pizza Cometa las salas están a oscuras: la linterna (gasta pilas) las deja ver
    if (this.oscuro && !office && !this.isMenu && !this.jump) {
      // sin linterna queda la luz de emergencia: se intuye la sala y el bulto, no quién es
      const f = ({ stage: 0.11, dining: 0.11, reef: 0.15, kitchen: 0.13 }[this.view] ?? 0.2) * (1 - this.lights.C) + 1.33 * this.lights.C;
      u.uK.value.multiplyScalar(f);
      // el muñeco, a contraluz: se ve dónde está y cómo es de grande, pero la cara hay que alumbrarla
      const bulto = lerp(0.16, 1, this.lights.C);
      this.key.intensity *= f * bulto;
      this.rim.intensity *= 0.9 + 0.15 * this.lights.C;
      this.amb.intensity *= f * bulto;
      this.scene.environmentIntensity *= f * bulto;
    }
    this.uSu?.value.set(0, 0, 1);
    this.fill.shadow.intensity = 1;
    if (office) {
      for (const S of ['L', 'R']) {
        const D = (this.doors[S] = damp(this.doors[S], this.closed?.[S] ? 1 : 0, this.closed?.[S] ? 17 : 11, dt));
        const m = room['door' + S],
          lift = (1 - D) * 2.3;
        if (m) {
          m.position.y = m.userData.y0 + lift;
          m.material.uniforms.uShift.value = -lift;
          m.visible = D > 0.01;
        }
        // quien está dentro tapa la luz: el fondo del conducto se queda oscuro
        u['k' + S].value = this.lights[S] * (this.t - (this.tapado?.[S] ?? -9) < 0.1 ? 0.014 : 1);
        u.uShut.value[S === 'L' ? 'x' : 'y'] = D;
      }
      const LF = Math.max(this.lights.F, this.luzActo || 0),
        acto = LF > this.lights.F;
      u.kF.value = LF;
      // la linterna tiembla en la mano, sigue un poco la mirada y a veces titubea
      const q = this.reduced ? 0 : 1;
      u.uHaz.value.set(
        L.yaw * 0.5 + q * (Math.sin(t * 1.9) * 0.014 + Math.sin(t * 5.3) * 0.005),
        q * (Math.sin(t * 2.6 + 1) * 0.011 + Math.sin(t * 7.1) * 0.004),
        1 - q * (Math.sin(t * 3.1) + Math.sin(t * 8.7) > 1.72 ? 0.4 : 0),
      );
      u.uMiedo.value = damp(u.uMiedo.value, night?.hour !== undefined ? clamp(night.time / (night.length || 270), 0, 1) : 0.5, 1, dt);
      const S = this.lights.L > this.lights.R ? 'L' : 'R',
        sx = S === 'L' ? -1 : 1,
        li = this.lights[S];
      if (this.corte) this.corte.constant = !this.jump && this.t - Math.max(this.tapado?.L ?? -9, this.tapado?.R ?? -9) < 0.1 ? -0.17 : 100;
      if (li > 0 && !this.jump) {
        const hay = this.t - (this.tapado?.[S] ?? -9) < 0.1;
        // la linterna, de frente y algo de lado: se le ve la cara entera, con la sombra de las cejas y los dientes
        this.fill.position.set(...(hay ? [sx * lerp(0.95, 0.3, this.fueraD || 0), lerp(0.42, 0.85, this.fueraD || 0), lerp(-0.95, -0.2, this.fueraD || 0)] : [sx * 2.62, 2.35, -1.15]));
        this.fill.color.set(hay ? '#fff0d4' : '#e2edff');
        this.fill.intensity = (hay ? 3.3 : 13) * li;
        // por detrás, el frío del conducto le recorta las orejas y los hombros
        if (hay) this.rim.position.set(sx * 2.75, 1.5, -2.75);
        else this.rim.position.set(sx * 3.4, 2.4, -3.5);
        this.rim.color.set(hay ? '#5f8cff' : '#a9c4ff');
        this.rim.intensity = (hay ? 6 : 9) * li;
        this.key.intensity = hay ? 0.15 : 0.4;
        this.amb.intensity = (hay ? 0.16 : 0.25) * li;
        if (hay) {
          this.scene.environmentIntensity = 0.16;
          this.fill.shadow.intensity = 0.75; // que las orejas no queden como un recorte negro
          this.uSu?.value.set(1, 0.12, 0.68);
        }
      } else if (LF > 0 && !this.jump) {
        // la linterna hacia la entrada
        // alumbra lo mismo esté cerca o lejos: así no quema las caras
        let d = 6.2;
        if (!Object.values(this.chars).some((c) => c.root.visible)) d = 3.6;
        for (const c of Object.values(this.chars)) if (c.root.visible) d = Math.min(d, -0.35 - c.root.position.z);
        this.fill.position.set(lerp(1.25, 0.5, clamp((d - 2.6) / 2, 0, 1)), lerp(0.72, 1.3, clamp((d - 2.6) / 1.6, 0, 1)), -0.35); // de cerca, desde abajo: las cuencas quedan negras
        this.fill.color.set(acto ? this.tinteActo : '#fff1d6');
        // de lejos se queda corta: primero es un bulto, y solo de cerca se le ve la cara
        const claro = clamp((4.9 - d) / 2.1, 0, 1);
        this.fill.intensity = 1.15 * Math.max(1.5, d) ** 2 * ((acto ? 0.85 : 0.46) + (acto ? 0.15 : 0.54) * claro * claro) * LF * (Object.values(this.chars).some((c) => c.root.visible && /^viejo_(otto|tima)/.test(c.kind)) ? 2.5 : 1); // los dos viejos de pelo apagado, con más luz
        this.key.intensity = 0.25;
        this.amb.intensity = 0.05 * LF;
        this.scene.environmentIntensity = 0.17;
        // la linterna apunta a la cara: de la barriga para abajo se pierden en lo oscuro, y de cerca la mesa les hace sombra
        this.uSu?.value.set(0.94, lerp(0.95, 0.15, clamp((d - 2.6) / 2, 0, 1)), lerp(1.62, 1.0, clamp((d - 2.6) / 2, 0, 1)));
        // un filo frío por detrás los despega del pasillo negro
        this.rim.position.set(1.7, 2.9, -0.35 - d - 1.6);
        this.rim.color.set(acto ? this.tinteActo : '#7fb0ff');
        this.rim.intensity = (acto ? 30 : 23) * LF;
      } else if (!this.jump) {
        this.fill.intensity = 0;
        if (this.t - (this.bulto ?? -9) < 0.1 && !night?.mask) {
          this.key.intensity = 0.02;
          this.amb.intensity = 0.03;
          this.scene.environmentIntensity = 0.04;
          this.rim.position.set(1.9, 3.1, -5.2);
          this.rim.color.set('#6f9fe0');
          this.rim.intensity = 19;
        }
      }
      if (night && night.hour !== undefined) {
        const h = Math.floor((night.time / (night.length || 270)) * 6 * 12) / 12;
        if (h !== room.clockH) {
          room.clockH = h;
          room.clock.userData.draw(h);
        }
      }
      for (const m of room.lit) m.color.setRGB(u.uK.value.x * 0.2, u.uK.value.y * 0.085, u.uK.value.z * 0.075);
      room.fan.rotation.z -= dt * 21 * Math.pow(P, 2);
      for (const s of room.screens) {
        s.material.uniforms.m.value ||= this.rooms[s.userData.view]?.uni.tA.value || null;
        s.material.uniforms.t.value = t;
        s.material.uniforms.k.value = P > 0.5 ? (this.brownT > 0 ? 0.25 : 1) : 0;
        s.material.uniforms.e.value = damp(s.material.uniforms.e.value, this.watchT > 0 ? 1 : 0, 14, dt);
        s.material.uniforms.g.value = -L.yaw * 0.5;
      }
    } else if (!this.isMenu && !this.jump) {
      this.fill.position.set(-0.85, (v.h || 2.3) - 0.2, -(v.y || 0) - 0.1);
      this.fill.color.set('#d3e2da');
      this.fill.intensity = 7 * k * F * (this.oscuro ? 0.03 + 0.97 * this.lights.C : 1); // sin linterna, casi solo los ojos
      if (haz) {
        // en los juegos de la historia la linterna es de verdad: cálida, sale de la mano y va a donde señalas
        const d = new THREE.Vector3(haz[0], haz[1], 0.5).unproject(this.cam).sub(this.cam.position).normalize();
        this.fill.position.copy(this.cam.position).add(new THREE.Vector3(0.28, -0.22, 0));
        this.fill.color.set('#ffdcaa');
        this.fill.intensity = 90 * k * F;
        this.key.intensity *= 0.35;
        this.apuntaA = this.cam.position.clone().addScaledVector(d, 4);
      }
    } // el foco de la propia cámara: se ve la cara y no solo la silueta
    if (this.eyesOnly) {
      this.amb.intensity = 0;
      this.key.intensity = this.rim.intensity = 0;
      this.scene.environmentIntensity = 0;
      this.fill.position.set(1.75, 1.3, -1.95);
      this.fill.color.set('#ff5a14');
      this.fill.intensity = 0.45 + 2.6 * Math.max(0, Math.sin(t * 3.1)) ** 2;
    }
    const J = this.jump;
    let shake = f.shake;
    if (!J && this.wetL > 0) {
      this.lensT += dt * 0.35;
      this.wetL = Math.max(0, this.wetL - dt * 0.07);
    }
    this.stepBlood(dt);
    this.stepSpark(dt);
    if (J) {
      this.stepJump(J, dt);
      shake = J.t < J.pre ? 0 : this.reduced ? 0.004 : 0.03 * Math.max(0.25, 1.2 - J.t + J.pre);
      f.flash = damp(f.flash, 0, 5, dt);
    }
    if (this.ghost) {
      const G = this.ghost;
      G.t -= dt;
      if (G.t <= 0 && G.lens) {
        this.chars[G.kind].over = null;
        this.setView(this.view, true);
      }
      if (G.t <= 0 || (G.lens ? office : !office)) {
        this.chars[G.kind].root.visible = false;
        this.ghost = null;
        f.stat = 0.8;
      } else if (G.lens) {
        this.hideAll();
        const a = asp > 1.1 ? 0.15 : 0;
        this.place(G.kind, [Math.sin(a) * -1.25 - 0.1, -v.y - 1.35, 0.05, 'reach'], v.h - 1.95);
        const c = this.chars[G.kind];
        c.shadow.visible = false;
        c.over = { head: [0.05, Math.random() * 0.1, 0.25 + Math.random() * 0.12], jaw: 0.75, neck: 0.05 };
        this.key.position.set(0, v.h + 0.2, -v.y + 0.1);
        this.key.intensity = 1.6;
        u.uK.value.multiplyScalar(0.3);
        f.stat = Math.max(f.stat, 0.28);
        shake = 0.02;
      } else {
        this.place(G.kind, [G.kind === 'otto' ? 0.95 : -1.25, -2.55, G.kind === 'otto' ? -0.3 : 0.35, 'reach'], 0);
        this.key.position.set(G.kind === 'otto' ? 0.7 : -0.9, 1.0, -1.3);
        this.key.intensity = 2.6;
        this.amb.intensity = 0.12;
        u.uK.value.multiplyScalar(0.45);
      }
    }
    const PU = J?.hit && !this.reduced && PUESTA[J.kind] ? key(PUESTA[J.kind], J.t - J.pre) : null;
    if (PU) {
      this.cam.position.x += PU[0] * J.m;
      this.cam.position.y += PU[1];
      this.cam.position.z += PU[2];
    }
    if (J?.fw && this.chars[J.kind]) {
      // la mirada se clava en la cara: gira hacia ella y se acerca hasta que llena la pantalla
      const h = this.chars[J.kind].bones.head.getWorldPosition((this._hq ||= new THREE.Vector3())),
        p = this.cam.position,
        dx = h.x - p.x,
        dy = h.y + ({ otto: -0.12, bruno: 0.24, viejo_bruno: 0.16, viejo_otto: 0.2, viejo_tima: 0.16, risco: 0.14 }[J.kind] ?? 0.1) - p.y,
        dz = h.z - p.z,
        d = Math.max(0.35, Math.hypot(dx, dy, dz));
      J.fov = THREE.MathUtils.radToDeg(2 * Math.atan(((J.kind === 'tima' ? 0.4 : 0.58) * (PU ? PU[4] : 1)) / d));
      let ay = Math.atan2(-dx, -dz) - this.cam.rotation.y;
      ay = Math.atan2(Math.sin(ay), Math.cos(ay));
      if (Math.abs(ay) < 1.2) this.cam.rotation.y += ay * J.fw;
      this.cam.rotation.x += (clamp(Math.asin(dy / d), -0.9, 0.9) - this.cam.rotation.x) * J.fw;
    }
    if (J?.cam && !this.reduced) {
      this.cam.rotation.z += J.cam[0] + (PU ? PU[3] * J.m : 0);
      this.cam.position.y += J.cam[1];
      this.cam.rotation.x += J.cam[2];
      this.cam.position.z -= J.cam[3];
    }
    if (J?.hit && J.rem) {
      const [w, [x, y, z, tx, ty, tz, gi, le]] = J.rem,
        m = J.m,
        ob = (this._ro ||= new THREE.PerspectiveCamera());
      ob.position.set(x * m, y, z);
      ob.lookAt(tx * m, ty, tz);
      ob.rotateZ(gi * m);
      this.cam.position.lerp(ob.position, w);
      this.cam.quaternion.slerp(ob.quaternion, w);
      J.fov = lerp(J.fov ?? le, le, w);
    }
    if (shake) {
      this.cam.position.x += (Math.random() - 0.5) * shake;
      this.cam.position.y += (Math.random() - 0.5) * shake;
      this.cam.rotation.z += (Math.random() - 0.5) * shake * 1.6;
    }
    f.shake = damp(f.shake, 0, 7, dt);
    for (const c of Object.values(this.chars))
      if (c.root.visible) {
        c.eyeMat.emissiveIntensity = c.ojos !== undefined ? c.ojos : this.eyesOnly ? (Math.sin(t * 3.1) > -0.55 ? 6 : 0.2) : J ? 1.5 : this.isMenu ? 1.5 : c.pose === 'ducto' ? (OJO_VIVO[c.id] ? 1.6 : 7) : OJO_VIVO[c.id] ? 1.1 : 2.6;
        c.model.visible = true;
        this.animate(c, dt);
        this.peina(c);
      }
    // pasada final
    if (this.dead && night && !office) f.stat = Math.max(f.stat, 0.82);
    f.stat = damp(f.stat, 0, 5.5, dt);
    f.fade = damp(f.fade, f.fadeT, 7, dt);
    const pu = this.post.uniforms,
      cam = !office && !this.isMenu ? 1 : 0;
    pu.uT.value = t % 1000;
    pu.uTint.value.fromArray(TINTE_CAM[this.view] || TINTE_CAM.otra); // cada cámara es de su año: unas tiran a verde, otras a sepia o a azul
    pu.uGar.value = this.jump ? this.gar || 0 : 0;
    pu.uNoc.value = this.oscuro && cam && !this.plano && !this.recuerdo && !this.jump && !this.isMenu ? 1 - clamp(this.lights.C, 0, 1) : 0;
    pu.uCam.value = (this.plano || this.recuerdo) && cam ? 0.22 : cam; // los recuerdos no son una cámara de vigilancia: se ven casi limpios
    pu.uStat.value = this.reduced ? Math.min(0.22, f.stat) : f.stat;
    pu.uFlash.value = f.flash;
    pu.uFade.value = f.fade;
    pu.uBl.value = this.wetL;
    pu.uBt.value = Math.min(1.1, this.lensT);
    pu.uAb.value = J && J.t > J.pre ? 1 + 3.5 * Math.exp(-(J.t - J.pre) * 11) : cam ? 1.2 : 0.8;
    // En una pantalla táctil pequeña, a menudo con luz alrededor, se abre un poco más la imagen
    pu.uExp.value = (cam ? 1.75 : J ? 1.4 : 1.95) * (this.tactil && !J ? 1.3 : 1) * this.bright;
    pu.uVig.value = J ? 0.95 : this.tactil ? 0.45 : 0.65;
    this.apunta();
    pu.uLift.value = J || this.eyesOnly ? 0 : (office ? 1 : 0.6) * this.power;
    this.compone(this.scene, this.cam, cam ? 0.13 : 0.2);
  }
  // El recinto abierto usa el mismo acabado: resplandor, color y grano
  pinta3d(
    scene,
    cam,
    {
      exp = 1.5,
      vig = 0.4,
      ab = 0.35,
      stat = 0,
      flash = 0,
      fade = 1,
      bloom = 0.22,
      sangre = 0,
      bt = 1.1,
      cam: vigila = 0,
      fina = null,
    } = {},
  ) {
    const pu = this.post.uniforms;
    pu.uT.value = (performance.now() / 1000) % 1000;
    pu.uCam.value = pu.uBl.value = pu.uBt.value = pu.uLift.value = pu.uNoc.value = pu.uGar.value = 0;
    pu.uCam.value = vigila;
    if (sangre > 0 && this.gore) {
      pu.uBl.value = Math.min(0.6, sangre);
      pu.uBt.value = bt;
    }
    pu.uStat.value = this.reduced ? Math.min(0.15, stat) : stat;
    pu.uFlash.value = flash;
    pu.uFade.value = fade;
    pu.uAb.value = ab;
    pu.uExp.value = exp * (this.tactil ? 1.15 : 1) * this.bright;
    pu.uVig.value = vig;
    this.compone(scene, cam, bloom, fina);
  }
  compone(scene, cam, bloom, fina = null) {
    const r = this.r,
      pu = this.post.uniforms;
    r.info.reset();
    r.setRenderTarget(this.rt);
    r.setClearColor('#000');
    r.clear();
    r.render(scene, cam);
    const pass = (mat, target) => {
        this.fsQuad.material = mat;
        r.setRenderTarget(target);
        r.render(this.fsScene, this.fsCam);
      },
      bu = this.blur.uniforms;
    const f = fina && this.quality > 0;
    pu.uF.value = f ? 1 : 0;
    // con calidad media, sin reflejos: son lo más caro
    if (f) pu.tF.value = this.fina.pinta(pass, this.rt, cam, pu.uT.value, this.quality > 1 ? fina : { ...fina, moj: 0 });
    if (this.quality > 0) {
      bu.tS.value = this.rt.texture;
      bu.uTh.value = 1.05;
      bu.uD.value.set(1.6 / this.b1.width, 0);
      pass(this.blur, this.b1);
      bu.tS.value = this.b1.texture;
      bu.uTh.value = 0;
      bu.uD.value.set(0, 1.6 / this.b1.height);
      pass(this.blur, this.b2);
      bu.tS.value = this.b2.texture;
      bu.uD.value.set(3 / this.b1.width, 0);
      pass(this.blur, this.b1);
      bu.tS.value = this.b1.texture;
      bu.uD.value.set(0, 3 / this.b1.height);
      pass(this.blur, this.b2);
    }
    pu.uBloom.value = this.quality > 0 ? bloom : 0;
    pu.tS.value = this.rt.texture;
    pu.tB.value = this.b2.texture;
    pass(this.post, null);
  }
}

// La pizzería por dentro: nueve salas grandes unidas por pasillos, que se montan con piezas a partir de un número. El servidor y las pantallas lo montan igual, así solo viaja ese número.
import { seededRng } from '../engine.js';

export const LADO = 68, // medio lado del local, en metros
  PASO = 44; // distancia entre centros de sala
export const MURO = 19, // de su centro a la pared de cada sala
  ALTO_S = 7.5, // techo de las salas y los pasillos
  ALTO_P = 28; // techo del pozo, encima del salón del centro
// Altura del techo en un punto: todo es bajo menos el pozo
export const techo = (x, z) => (Math.abs(x) < MURO && Math.abs(z) < MURO ? ALTO_P : ALTO_S);
// Cómo está el local esta noche
export const TEMAS = ['guardia', 'goteras', 'humo', 'frio', 'alarma', 'neon'];
export const TEMA_N = {
  guardia: 'Luces de guardia',
  goteras: 'Goteras y truenos',
  humo: 'Fuga de vapor',
  frio: 'Cámara fría abierta',
  alarma: 'Alarma roja',
  neon: 'Solo queda el neón',
};
export const ZONA_N = {
  pizzeria: 'Salón del pozo',
  recreativos: 'Recreativos',
  escenario: 'Escenario',
  barco: 'Rincón del barco',
  munecos: 'Almacén de muñecos',
  cumples: 'Salas de cumpleaños',
  tubos: 'Laberinto blando',
  bolas: 'Piscina de bolas',
  reformas: 'Ala en obras',
  cancha: 'La cancha',
  cocina: 'Cocina',
  almacen: 'Almacén',
  oficina: 'Oficina de seguridad',
};
const OTRAS = ['recreativos', 'escenario', 'barco', 'munecos', 'cumples', 'tubos', 'bolas', 'reformas', 'cocina', 'almacen'];

export function mapa(seed) {
  const R = seededRng(seed),
    rnd = (a, b) => a + R() * (b - a),
    baraja = (a) => {
      a = [...a];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(R() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
  const M = {
    seed,
    tema: TEMAS[Math.floor(R() * TEMAS.length)],
    cajas: [],
    cils: [],
    deco: [],
    zonas: [],
    agua: [],
    muelles: [],
    buzones: [],
    huecos: [], // persianas de las puertas: con ellas cada juego se queda en su sala
    puertas: [], // las dos puertas de la oficina
    placas: [], // y la placa del suelo que cierra cada una
  };
  const sitios = [];
  for (const z of [-1, 0, 1]) for (const x of [-1, 0, 1]) if (x || z) sitios.push([x * PASO, z * PASO]);
  const zonas = baraja(['cancha', 'oficina', ...baraja(OTRAS).slice(0, 6)]);
  const pon = (k, cx, cz, g) => {
    const giro = (x, z) => (g === 0 ? [x, z] : g === 1 ? [-z, x] : g === 2 ? [-x, -z] : [z, -x]),
      Z = {
        // gi: cuartos de vuelta del mueble; w y d son siempre las medidas en la sala
        caja(t, x, z, w, d, h, y = 0, c = 0, gi = 0) {
          const [a, b] = giro(x, z);
          M.cajas.push({ t, x: cx + a, z: cz + b, w: g % 2 ? d : w, d: g % 2 ? w : d, h, y, c, ry: ((gi - g) * Math.PI) / 2 });
        },
        cil(t, x, z, r, h, y = 0, c = 0) {
          const [a, b] = giro(x, z);
          M.cils.push({ t, x: cx + a, z: cz + b, r, h, y, c });
        },
        deco(t, x, z, s = 1, y = 0, r = rnd(0, 6.28)) {
          const [a, b] = giro(x, z);
          M.deco.push({ t, x: cx + a, z: cz + b, y, s, r: r + (g * -Math.PI) / 2 });
        },
        agua(x, z, r) {
          const [a, b] = giro(x, z);
          M.agua.push({ x: cx + a, z: cz + b, r });
        },
        muelle(x, z, f = 14, y = 0) {
          const [a, b] = giro(x, z);
          M.muelles.push({ x: cx + a, z: cz + b, y, f });
        },
        puerta(x, z, w, d, px, pz) {
          const [a, b] = giro(x, z),
            [e, f] = giro(px, pz);
          M.puertas.push({ t: 'puerta', x: cx + a, z: cz + b, w: g % 2 ? d : w, d: g % 2 ? w : d, h: 2.8, y: 0, c: 0, ry: 0 });
          M.placas.push([cx + e, cz + f]);
        },
        buzon(x, z, y = 0) {
          const [a, b] = giro(x, z);
          M.buzones.push({ x: cx + a, z: cz + b, y, k });
        },
      };
    M.zonas.push({ k, x: cx, z: cz, g });
    ZONAS[k](Z, R, rnd, baraja);
  };
  pon('pizzeria', 0, 0, 0);
  sitios.forEach(([x, z], i) => pon(zonas[i], x, z, Math.floor(R() * 4)));
  M.zonas.forEach((q, i) => paredes(M, q.x, q.z, i, R));
  // Muro de fuera, lámparas del techo y muelles en los cruces de los pasillos
  const L = LADO;
  for (const s of [-1, 1]) {
    M.cajas.push({ t: 'muro', x: 0, z: s * (L + 0.25), w: 2 * L + 1, d: 0.5, h: ALTO_S, y: 0, c: 9 });
    M.cajas.push({ t: 'muro', x: s * (L + 0.25), z: 0, w: 0.5, d: 2 * L + 1, h: ALTO_S, y: 0, c: 9 });
  }
  const luz = (x, z, c) => M.deco.push({ t: 'lampara', x, z, y: techo(x, z), s: c, r: 0 });
  M.zonas.forEach((q, i) => {
    for (const a of [-9, 9]) for (const b of [-9, 9]) luz(q.x + a, q.z + b, i + 1);
  });
  for (const v of [-22, 22]) {
    for (const w of [-22, 22]) M.muelles.push({ x: v - 1.8, z: w - 1.8, y: 0, f: 14 });
  }
  // las de los pasillos van cada 44/3 metros: el dibujo de la luz cuenta con ello
  for (const v of [-66, -22, 22, 66])
    for (let i = -4; i < 5; i++) {
      const w = ((i + 0.5) * PASO) / 3;
      if (Math.abs(w) > 66) continue;
      luz(v, w, 0);
      if (Math.abs(Math.abs(w) - 22) > 1 && Math.abs(w) < 65) luz(w, v, 0);
    }
  rejilla(M);
  return M;
}
// Cada sala se dibuja en un cuadro de 38 metros centrado en 0,0
const ZONAS = {
  // el salón del pozo: mesas, horno, barra y un escenario pequeño bajo un hueco altísimo
  pizzeria(Z) {
    for (const [x, z] of [
      [-6, 3],
      [-6, -2.5],
      [6, 3],
    ]) {
      Z.caja('mesaL', x, z, 3.2, 1.5, 0.85);
      Z.deco('pizza', x + 0.6, z, 1, 0.86);
    }
    Z.caja('hornoG', 8.6, -6.6, 4.4, 2.6, 2.2);
    Z.caja('barra', 5.4, -3.4, 5.2, 0.9, 1.05);
    Z.caja('tarima', -7.2, -6.6, 7.4, 3.4, 0.6);
    Z.deco('rotulo', -7.2, -8.6, 1, 4.4, 0);
    for (const x of [-9.5, 9.5]) for (const z of [-10.5, 10.5]) Z.caja('columna', x, z, 1.1, 1.1, 7.5);
    for (let i = 0; i < 6; i++) Z.cil('mesa', -15 + (i % 2) * 30, -8 + Math.floor(i / 2) * 8, 0.85, 0.8);
    Z.cil('fuente', 0, -13.4, 2, 0.8);
    // cajas para subirse a la barra alta y saltar por encima de la gente
    Z.caja('madera', 14.6, 4, 2, 2, 1.1);
    Z.caja('madera', 14.8, 2, 2, 2, 2.2);
    Z.muelle(-15.5, 13.5, 14);
    for (const x of [-13.2, 13.2]) for (const z of [-8, 0, 8]) Z.buzon(x, z);
  },
  recreativos(Z, R, rnd) {
    Z.cil('carrusel', -8, -7, 5, 0.5);
    Z.cil('mastil', -8, -7, 0.7, 5, 0.5);
    for (const [x, z, g] of [
      [9, -13.4, 0],
      [9, -14.4, 2],
      [9, -5.4, 0],
      [9, -6.4, 2],
      [-9, 7.4, 0],
      [-9, 6.4, 2],
    ])
      Z.caja('recres', x, z, 7.2, 0.9, 1.95, 0, 0, g);
    for (let i = 0; i < 4; i++) Z.caja('caseta', -13.6 + i * 9, 16, 4.6, 2.4, 2.7, 0, i, 2);
    Z.caja('aire', 6, 6, 3, 1.6, 0.85);
    Z.caja('aire', 13, 6, 3, 1.6, 0.85, 0, 1);
    Z.muelle(2, 1, 14);
    Z.muelle(-15.6, 1, 13);
    for (let i = 0; i < 5; i++) Z.deco('globos', rnd(-16, 16), rnd(8.6, 12), 1);
    Z.buzon(-14, 11.6);
    Z.buzon(2, 10.6);
  },
  // teatro: patio de butacas, tablas, telones y focos colgados
  escenario(Z, R, rnd) {
    Z.caja('tarima', 0, -12, 22, 9, 1);
    Z.caja('madera', -12.2, -8.6, 2, 2, 0.5);
    Z.caja('madera', 12.2, -8.6, 2, 2, 0.5);
    for (const s of [-1, 1]) {
      Z.caja('telon', s * 9.4, -8.6, 3.4, 0.4, 5.6, 1);
      Z.caja('telon', s * 5, -14.6, 5.4, 0.4, 5.6, 1);
      Z.caja('altavoz', s * 13.4, -12, 1.3, 1.2, 2.2);
    }
    Z.caja('organo', 5, -12.6, 2, 0.8, 1.1, 1);
    Z.caja('bateria', -5, -12.4, 1.8, 1.6, 1, 1);
    for (let j = 0; j < 4; j++)
      for (const s of [-1, 1]) if (j !== 1 || s > 0 || R() < 0.5) Z.caja('butacas', s * 6.6, -1.6 + j * 4, 9, 0.85, 1.05, 0, 0, 2);
    for (let i = 0; i < 3; i++) Z.deco('cercha', 0, -9 + i * 8, 1, 6.3, 0);
    for (let i = 0; i < 3; i++) Z.deco('colgado', rnd(-8, 8), rnd(-13.4, -10), 1, 7.5);
    Z.muelle(0, 15.6, 15);
    Z.muelle(-15.4, -14, 14);
    Z.buzon(0, 1.4);
    Z.buzon(15.4, 12);
  },
  // el rincón del barco
  barco(Z, R, rnd) {
    Z.caja('barco', 0, -2, 8, 15, 1.7);
    Z.cil('palo', 0, -2.4, 0.3, 5.4, 1.7);
    Z.caja('madera', 5, 1, 1.7, 1.7, 0.9);
    Z.caja('madera', -5, -5, 1.7, 1.7, 0.9);
    for (const [x, z] of [
      [-13, -13],
      [13, -13],
      [-14, 6],
      [14, 8],
      [-9, 14],
      [9, 13.6],
    ]) {
      Z.cil('barriles', x + rnd(-1, 1), z + rnd(-1, 1), 0.72, 0.9);
      if (R() < 0.7) Z.caja('madera', x + 2.2, z + 0.4, 1.4, 1.4, 1.3);
    }
    Z.caja('cofre', -12.6, -1, 1.5, 0.9, 0.55, 0, 0, 1);
    Z.caja('cofre', 13, -3, 1.5, 0.9, 0.55, 0, 0, 3);
    Z.caja('caseta', -13.8, 14.6, 4.6, 2.6, 2.7, 0, 1, 2);
    for (let i = 0; i < 3; i++) Z.caja('roca', rnd(-6, 6) + (i - 1) * 9, -14.6, 2.6, 1.8, 1.2 + i * 0.4);
    Z.muelle(9, 4, 15);
    Z.muelle(-9, -8, 15);
    Z.buzon(-3, 11);
    Z.buzon(10.4, -8.6);
  },
  // almacén de muñecos: baldas con cabezas y brazos, mesas de reparar y cuerpos colgados
  munecos(Z, R, rnd) {
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1]) if (R() < 0.88) Z.caja('estante', s * 8.4, -13 + i * 6.4 + (s > 0 ? 1.4 : 0), 9, 0.9, 2.4);
    Z.caja('mesaT', 0, -6, 1.5, 3, 0.9);
    Z.caja('mesaT', 0, 4, 1.5, 3, 0.9);
    Z.caja('jaula', 0, 14.6, 6, 4, 2.8);
    Z.caja('madera', 4.4, 14, 1.8, 1.8, 1.2);
    Z.caja('traje', -14.6, 14, 1, 1, 1.5, 0, 0, 2);
    Z.caja('maniqui', 14.6, 14.6, 0.7, 0.7, 1.9, 0, 0, 2);
    Z.caja('maniqui', 12.6, 15.4, 0.7, 0.7, 1.9, 0, 0, 2);
    Z.caja('maniqui', 16.2, 12.4, 0.7, 0.7, 1.9, 0, 0, 3);
    for (let i = 0; i < 9; i++) Z.deco('colgado', rnd(-15, 15), rnd(-15, 11), 1, 7.5);
    for (let i = 0; i < 9; i++) Z.deco('brazoMuneco', rnd(-16, 16), rnd(-16, 16), 1);
    Z.muelle(-9, 14, 14);
    Z.buzon(-3.4, 10.4);
    Z.buzon(3.6, -14);
  },
  // cuatro salitas de cumpleaños con la tarta puesta
  cumples(Z, R, rnd) {
    for (const [x, z, g] of [
      [-10.4, -10, 0],
      [10.4, -10, 0],
      [-10.4, 10, 2],
      [10.4, 10, 2],
    ]) {
      const s = g ? -1 : 1,
        c = (x > 0 ? 1 : 0) + (g ? 2 : 0);
      Z.caja('tabique', x, z - s * 5, 11, 0.35, 3, 0, c);
      Z.caja('tabique', x - 5.5, z, 0.35, 10.3, 3, 0, c);
      Z.caja('tabique', x + 5.5, z, 0.35, 10.3, 3, 0, c);
      Z.caja('tabique', x - 3.9, z + s * 5, 3, 0.35, 3, 0, c);
      Z.caja('tabique', x + 3.9, z + s * 5, 3, 0.35, 3, 0, c);
      Z.caja('mesaL', x, z - s * 0.6, 4, 1.4, 0.8);
      Z.deco('tarta', x, z - s * 0.6, 1, 0.82);
      for (const a of [-1.4, 1.4]) Z.deco('gorro', x + a, z - s * 0.6, 1, 0.82);
      Z.deco('globos', x - 4.4, z - s * 3.8, 1);
      Z.deco('globos', x + 4.4, z - s * 3.8, 1);
      if (R() < 0.7) Z.caja('regalos', x + 3.6, z + s * 2.6, 1.3, 1.3, 1);
    }
    Z.caja('madera', 0, -9, 1.7, 1.7, 1.2);
    Z.caja('madera', 0, 9, 1.7, 1.7, 1.2);
    Z.muelle(0, 14.6, 14);
    Z.muelle(0, -14.8, 14);
    Z.buzon(-10.4, -7.6);
    Z.buzon(10.4, 7.6);
    Z.buzon(3, 1.4);
    void rnd;
  },
  tubos(Z, R) {
    // el laberinto de colchones del parque de bolas, con caminos anchos y varios atajos
    const n = 6,
      p = 6,
      v = new Set(['0,0']),
      pila = [[0, 0]],
      abre = new Set();
    while (pila.length) {
      const [x, y] = pila.at(-1),
        o = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].filter(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < n && y + b < n && !v.has(`${x + a},${y + b}`));
      if (!o.length) {
        pila.pop();
        continue;
      }
      const [a, b] = o[Math.floor(R() * o.length)];
      abre.add(`${Math.min(x, x + a)},${Math.min(y, y + b)},${a ? 'h' : 'v'}`);
      v.add(`${x + a},${y + b}`);
      pila.push([x + a, y + b]);
    }
    const o = (-n * p) / 2;
    for (let x = 0; x < n; x++)
      for (let y = 0; y < n; y++) {
        if (x < n - 1 && !abre.has(`${x},${y},h`) && R() > 0.3)
          Z.caja('colchon', o + (x + 1) * p, o + (y + 0.5) * p, 0.7, p + 0.7, 2.3, 0, (x + y) % 4);
        if (y < n - 1 && !abre.has(`${x},${y},v`) && R() > 0.3)
          Z.caja('colchon', o + (x + 0.5) * p, o + (y + 1) * p, p + 0.7, 0.7, 2.3, 0, (x + y + 1) % 4);
      }
    for (const [x, z] of [
      [-9, 3],
      [3, -9],
    ])
      Z.deco('tubo', x, z, 1, 4.6, Math.floor(R() * 2) * (Math.PI / 2));
    Z.cil('estatua', 3, 3, 0.7, 2.6);
    Z.buzon(-3, -3);
    Z.muelle(9, 9, 13);
  },
  bolas(Z, R, rnd) {
    Z.agua(0, 0, 13);
    Z.cil('isla', 0, 0, 3.4, 0.5);
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + rnd(-0.15, 0.15);
      Z.cil('flota', Math.cos(a) * 8.2, Math.sin(a) * 8.2, rnd(1.1, 1.5), 0.35, 0, i % 4);
    }
    Z.caja('tablon', 0, 8.4, 1.8, 10.4, 0.4);
    Z.caja('tablon', 8.4, 0, 10.4, 1.8, 0.4);
    Z.cil('mastil', 0, 0, 0.6, 4.4, 0.5);
    Z.deco('tubo', -7, -7, 1, 4.4, Math.PI / 4);
    Z.caja('caseta', -15.4, 15.6, 4, 3, 2.7, 0, 2, 2);
    Z.buzon(-12.4, 12.6);
    Z.buzon(15, 6);
    Z.muelle(15.2, -15.2, 15);
    Z.muelle(-15.4, -15.4, 15);
  },
  // el ala que nunca terminaron de arreglar
  reformas(Z, R, rnd) {
    for (const [x, z] of [
      [-8, -8],
      [8, 8],
    ]) {
      for (const a of [-3.8, 3.8]) for (const b of [-3.8, 3.8]) Z.caja('viga', x + a, z + b, 0.3, 0.3, 5.3);
      Z.caja('forjado', x, z, 8.4, 8.4, 0.25, 2.7);
      Z.caja('forjado', x - 1.4, z, 5.6, 8.4, 0.25, 5.05);
      Z.caja('madera', x + 5.4, z, 1.6, 1.6, 1.3);
      Z.caja('madera', x + 5.4, z + 1.8, 1.6, 1.6, 2.4);
      Z.caja('madera', x + 3, z - 2.6, 1.5, 1.5, 1.2, 2.95);
    }
    Z.caja('tablon', 0, -3.2, 9, 1.2, 0.18, 2.75);
    Z.caja('caldera', 11.4, -10, 3, 3, 2.6);
    Z.cil('tuberia', -10, 8, 1.2, 2.4);
    Z.cil('tuberia', -7, 11, 1.2, 1.3);
    Z.cil('tuberia', -12.4, 11.2, 1.2, 1.3);
    for (let i = 0; i < 6; i++) Z.deco('cono', rnd(-16, 16), rnd(-3, 3), 1);
    for (let i = 0; i < 3; i++) Z.deco('cable', rnd(-15, 15), rnd(-15, 15), 1, 7.5);
    Z.muelle(0, 14, 15);
    Z.buzon(-8, -8);
    Z.buzon(8, 1.4);
  },
  cancha(Z) {
    for (const s of [-1, 1]) {
      Z.caja('bordillo', 0, s * 12, 34, 0.5, 1);
      Z.caja('bordillo', s * 17, -7.8, 0.5, 8, 1);
      Z.caja('bordillo', s * 17, 7.8, 0.5, 8, 1);
      Z.caja('poste', s * 17, -3.8, 0.35, 0.35, 3);
      Z.caja('poste', s * 17, 3.8, 0.35, 0.35, 3);
      Z.caja('poste', s * 17, 0, 0.35, 8, 0.35, 3);
      Z.caja('red', s * 18.6, 0, 0.2, 8, 3);
      Z.caja('grada', 0, s * 14, 20, 1.6, 0.9);
      Z.caja('grada', 0, s * 15.6, 20, 1.6, 1.8);
    }
    Z.buzon(-13, -15);
  },
  // cocina enorme: islas de acero, cámaras frías, hornos encendidos y ganchos
  cocina(Z, R, rnd) {
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1]) if (i || s > 0 || R() < 0.6) Z.caja(R() < 0.55 ? 'isla' : 'encimera', s * 7, -7 + i * 6.4, 7, 1.6, 0.95);
    for (let i = 0; i < 3; i++) Z.caja('horno', -14 + i * 4.4, -16.6, 3.6, 2, 2.2);
    for (let i = 0; i < 4; i++) Z.caja('nevera', 6.4 + i * 2.6, -16.8, 2, 1.5, 2.5);
    Z.caja('frio', -12, 13.4, 9, 7, 3);
    Z.caja('madera', -6, 11, 1.7, 1.7, 1.1);
    Z.caja('madera', -6, 13, 1.7, 1.7, 2.1);
    Z.caja('estante', 10, 15.6, 9, 0.9, 2.4);
    Z.caja('estante', 14.6, 11.4, 0.9, 5, 2.4);
    for (let i = 0; i < 6; i++) Z.deco('gancho', -15 + i * 6, 9.4 + rnd(-0.6, 0.6), 1, 7.5);
    for (let i = 0; i < 4; i++) Z.caja('carrito', rnd(-15, 15), -12.6 + rnd(-0.5, 0.5), 0.7, 1.1, 0.95);
    Z.muelle(0, 3.6, 14);
    Z.buzon(0, -3);
    Z.buzon(6, 12.4);
    Z.buzon(-15.6, 3);
  },
  // almacén: pasillos de estanterías altas a las que se puede subir
  almacen(Z, R, rnd) {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        if (i === 1 && j === 1) continue;
        const x = -11.6 + i * 11.6,
          z = -11.6 + j * 11.6,
          v = R() < 0.5;
        Z.caja('palet', x, z, v ? 2.6 : 7, v ? 7 : 2.6, 2.3, 0, Math.floor(R() * 5));
        if (R() < 0.6)
          Z.caja(
            'palet',
            x + (v ? 0 : rnd(-1.5, 1.5)),
            z + (v ? rnd(-1.5, 1.5) : 0),
            v ? 2.4 : 5,
            v ? 5 : 2.4,
            2.3,
            2.3,
            Math.floor(R() * 5),
          );
        Z.caja('madera', x + (v ? 2.4 : 4.6), z + (v ? 2 : 1), 1.4, 1.4, 1.2);
      }
    Z.caja('montacargas', 0, 0, 1.6, 2.6, 2.1, 0, 0, Math.floor(R() * 4));
    Z.muelle(4.6, 4.6, 15);
    Z.muelle(-4.8, -4.8, 15);
    Z.buzon(5, -5);
    Z.buzon(-5.4, 5);
  },
};
ZONAS.oficina = (Z, R, rnd) => {
  // el cuarto del guardia, con dos puertas y un cristal, en medio de la sala de seguridad
  Z.caja('tabOfi', 0, -4.5, 12.4, 0.35, 2.8);
  for (const s of [-1, 1]) {
    Z.caja('tabOfi', s * 6, -2.9, 0.35, 3.2, 2.8);
    Z.caja('tabOfi', s * 6, 2.9, 0.35, 3.2, 2.8);
    Z.puerta(s * 6, 0, 0.3, 2.6, s * 4.5, 0.2);
  }
  Z.caja('ventana', 0, 4.5, 12.4, 0.35, 2.8);
  Z.caja('consola', 0, 2.9, 5.4, 1.1, 0.9, 0, 0, 2);
  Z.caja('generador', 0, -3.5, 2.2, 1.2, 1.6);
  Z.caja('archivador', -3.4, -3.9, 0.9, 0.6, 1.4);
  Z.caja('sofa', 3.6, -3.7, 2.2, 0.9, 0.8);
  for (let i = 0; i < 4; i++) Z.caja('taquilla', -16.8 + i * 1.3, -17.6, 1.2, 0.7, 2.1);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) if (R() < 0.85) Z.caja('servidor', s * 13.4, -8 + i * 7.4, 1.2, 4, 2.4, 0, 0);
  Z.caja('cuadro', 9, -18, 1.6, 0.5, 1.9);
  Z.caja('caldera', 14.6, 15, 2.6, 2.6, 2.4);
  Z.caja('estante', -9, 17.4, 6, 0.8, 2.3, 0, 0, 2);
  for (let i = 0; i < 3; i++) Z.caja('cajas', rnd(-10, 10), 12.6 + rnd(-1, 1), 1, 1, 1.2);
  Z.muelle(-14.6, 14.6, 14);
  Z.buzon(9.6, -11);
};
// Paredes de cada sala: un arco grande en medio de cada lado y puertas pequeñas donde toque
function paredes(M, cx, cz, i, R) {
  const muro = (lar, a, b, s, y, h) =>
    M.cajas.push({
      t: 'muro',
      x: cx + (lar ? (a + b) / 2 : s * MURO),
      z: cz + (lar ? s * MURO : (a + b) / 2),
      w: lar ? b - a : 0.5,
      d: lar ? 0.5 : b - a,
      h,
      y,
      c: i,
    });
  const N = MURO + 0.25;
  for (const lar of [true, false])
    for (const s of [-1, 1]) {
      const H =
        cx || cz
          ? [[-3.6, 3.6, 4.2]]
          : [
              [-14.4, -7.6, 4.2],
              [-3.6, 3.6, 4.2],
              [7.6, 14.4, 4.2],
            ];
      if (cx || cz) for (const u of [-1, 1]) if (R() < 0.62) H.push([u * 13 - 1.5, u * 13 + 1.5, 2.8]);
      H.sort((a, b) => a[0] - b[0]);
      let a = -N;
      for (const [p, q, h] of H) {
        muro(lar, a, p, s, 0, ALTO_S);
        muro(lar, p, q, s, h, ALTO_S - h);
        M.huecos.push({
          i,
          x: cx + (lar ? (p + q) / 2 : s * MURO),
          z: cz + (lar ? s * MURO : (p + q) / 2),
          w: lar ? q - p : 0.3,
          d: lar ? 0.3 : q - p,
          h,
          y: 0,
          t: 'persiana',
          c: 0,
        });
        a = q;
      }
      muro(lar, a, N, s, 0, ALTO_S);
    }
}
// Rejilla para buscar choques rápido y para que los automáticos encuentren camino
const C = 4,
  NC = Math.ceil((2 * (LADO + 2)) / C);
const celda = (v) => Math.max(0, Math.min(NC - 1, Math.floor((v + LADO + 2) / C)));
function rejilla(M) {
  const g = (M.g = Array.from({ length: NC * NC }, () => []));
  const mete = (o, x0, x1, z0, z1) => {
    for (let i = celda(x0); i <= celda(x1); i++) for (let j = celda(z0); j <= celda(z1); j++) g[i * NC + j].push(o);
  };
  for (const c of M.cajas) mete(c, c.x - c.w / 2 - 0.6, c.x + c.w / 2 + 0.6, c.z - c.d / 2 - 0.6, c.z + c.d / 2 + 0.6);
  for (const c of M.cils) mete(c, c.x - c.r - 0.6, c.x + c.r + 0.6, c.z - c.r - 0.6, c.z + c.r + 0.6);
}
// Echa las persianas: con un número, solo queda abierta esa sala; con 'p', solo los pasillos; con null, todo abierto.
// «mas» son otras cajas que ahora estorban, como las puertas de la oficina
export function cierra(M, ci, mas = []) {
  M.ci = ci;
  M.per = [...M.huecos.filter((q) => ci === 'p' || q.i === ci), ...mas];
  M.gp = null;
  if (!M.per.length) return;
  const g = (M.gp = new Map());
  for (const c of M.per)
    for (let i = celda(c.x - c.w / 2 - 0.6); i <= celda(c.x + c.w / 2 + 0.6); i++)
      for (let j = celda(c.z - c.d / 2 - 0.6); j <= celda(c.z + c.d / 2 + 0.6); j++) {
        const k = i * NC + j;
        g.set(k, [...(g.get(k) || M.g[k]), c]);
      }
}
// ¿Queda ese punto al otro lado de las persianas?
export function aparte(M, x, z) {
  if (M.ci == null) return false;
  if (M.ci === 'p') return M.zonas.some((q) => Math.abs(x - q.x) < MURO + 0.7 && Math.abs(z - q.z) < MURO + 0.7);
  const q = M.zonas[M.ci];
  return Math.abs(x - q.x) > MURO - 0.7 || Math.abs(z - q.z) > MURO - 0.7;
}
export const cerca = (M, x, z) => {
  const k = celda(x) * NC + celda(z),
    a = M.gp?.get(k) || M.g[k];
  return M.din?.length ? a.concat(M.din) : a; // «din»: plataformas que aparecen y se caen durante un juego
};
// Altura del suelo bajo un punto, sin contar lo que quede por encima de «y»
export function suelo(M, x, z, y = 99, r = 0.25) {
  let h = 0;
  for (const o of cerca(M, x, z)) {
    const top = o.y + o.h;
    if (top > y + 0.5 || top <= h) continue;
    if (o.r ? Math.hypot(x - o.x, z - o.z) < o.r + r * 0.6 : Math.abs(x - o.x) < o.w / 2 + r && Math.abs(z - o.z) < o.d / 2 + r) h = top;
  }
  return h;
}
export const enAgua = (M, x, z, y) => y < 0.3 && M.agua.some((a) => Math.hypot(x - a.x, z - a.z) < a.r);
// Saca una bola o una persona (cilindro de radio r y alto h) de dentro de las cosas. Devuelve la normal del último choque o null
export function choca(M, p, r, h, sube = 0.45) {
  let n = null;
  for (const o of cerca(M, p.x, p.z)) {
    if (p.y >= o.y + o.h - (p.suelo === false ? 0.12 : sube) || p.y + h <= o.y) continue;
    if (o.r) {
      const dx = p.x - o.x,
        dz = p.z - o.z,
        d = Math.hypot(dx, dz) || 0.001,
        q = o.r + r;
      if (d < q) {
        p.x = o.x + (dx / d) * q;
        p.z = o.z + (dz / d) * q;
        n = [dx / d, dz / d];
      }
    } else {
      const hx = o.w / 2,
        hz = o.d / 2,
        dx = p.x - o.x,
        dz = p.z - o.z,
        cx = Math.max(-hx, Math.min(hx, dx)),
        cz = Math.max(-hz, Math.min(hz, dz)),
        ex = dx - cx,
        ez = dz - cz,
        d = Math.hypot(ex, ez);
      if (d > 1e-6) {
        if (d < r) {
          p.x = o.x + cx + (ex / d) * r;
          p.z = o.z + cz + (ez / d) * r;
          n = [ex / d, ez / d];
        }
      } else {
        const a = hx + r - Math.abs(dx),
          b = hz + r - Math.abs(dz);
        if (a < b) {
          const s = dx < 0 ? -1 : 1;
          p.x = o.x + s * (hx + r);
          n = [s, 0];
        } else {
          const s = dz < 0 ? -1 : 1;
          p.z = o.z + s * (hz + r);
          n = [0, s];
        }
      }
    }
  }
  const L = p.y + h > ALTO_S + 0.05 ? MURO - 0.25 - r : LADO - r; // por encima del techo solo existe el pozo
  if (Math.abs(p.x) > L) {
    p.x = Math.sign(p.x) * L;
    n = [-Math.sign(p.x), 0];
  }
  if (Math.abs(p.z) > L) {
    p.z = Math.sign(p.z) * L;
    n = [0, -Math.sign(p.z)];
  }
  return n;
}
// ¿Hay algo alto entre dos puntos? Para que un muñeco no vea a través de las paredes
export function tapado(M, x0, z0, x1, z1, y = 1.1) {
  const d = Math.hypot(x1 - x0, z1 - z0),
    n = Math.ceil(d / 0.8);
  for (let i = 1; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      z = z0 + ((z1 - z0) * i) / n;
    for (const o of cerca(M, x, z))
      if (
        o.y < y &&
        o.y + o.h > y &&
        (o.r ? Math.hypot(x - o.x, z - o.z) < o.r : Math.abs(x - o.x) < o.w / 2 && Math.abs(z - o.z) < o.d / 2)
      )
        return true;
  }
  return false;
}
// --- caminos para los automáticos: cuadros de 1,5 m a ras de suelo ---
const Q = 1.5,
  NQ = Math.floor((2 * LADO) / Q);
const iq = (v) => Math.max(0, Math.min(NQ - 1, Math.floor((v + LADO) / Q))),
  xq = (i) => (i + 0.5) * Q - LADO;
function pisable(M) {
  if (M.pi) return M.pi;
  const a = (M.pi = new Uint8Array(NQ * NQ)),
    gp = M.gp;
  M.gp = null; // las persianas no cuentan aquí
  const p = { x: 0, y: 0, z: 0 };
  for (let i = 0; i < NQ; i++)
    for (let j = 0; j < NQ; j++) {
      p.x = xq(i);
      p.z = xq(j);
      const x = p.x,
        z = p.z;
      choca(M, p, 0.45, 1.7);
      a[i * NQ + j] = Math.hypot(p.x - x, p.z - z) > 0.32 ? 1 : enAgua(M, x, z, 0) ? 2 : 0;
    }
  // lo que queda encerrado (dentro de una jaula, detrás de una estantería) no cuenta como sitio
  const v = new Uint8Array(NQ * NQ),
    pila = [iq(0) * NQ + iq(12)];
  v[pila[0]] = 1;
  while (pila.length) {
    const k = pila.pop();
    for (const d of [1, -1, NQ, -NQ]) {
      const q = k + d;
      if (q < 0 || q >= a.length || v[q] || a[q] === 1 || (Math.abs(d) === 1 && Math.floor(q / NQ) !== Math.floor(k / NQ))) continue;
      v[q] = 1;
      pila.push(q);
    }
  }
  for (let k = 0; k < a.length; k++) if (!v[k]) a[k] = 1;
  M.gp = gp;
  return a;
}
export function libre(M, x, z) {
  return pisable(M)[iq(x) * NQ + iq(z)] === 0 && !aparte(M, x, z);
}
export function camino(M, x0, z0, x1, z1) {
  const din = M.din;
  M.din = null;
  const A = pisable(M);
  M.din = din;
  const S = iq(x0) * NQ + iq(z0),
    ti = iq(x1),
    tj = iq(z1),
    F = ti * NQ + tj,
    g = new Float32Array(NQ * NQ).fill(1e9),
    de = new Int32Array(NQ * NQ).fill(-1),
    cola = [[0, S]];
  g[S] = 0;
  let best = S,
    bh = 1e9;
  const mete = (f, n) => {
      let i = cola.push([f, n]) - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (cola[p][0] <= cola[i][0]) break;
        [cola[p], cola[i]] = [cola[i], cola[p]];
        i = p;
      }
    },
    saca = () => {
      const r = cola[0],
        u = cola.pop();
      if (cola.length) {
        cola[0] = u;
        let i = 0;
        for (;;) {
          let m = i;
          for (const c of [2 * i + 1, 2 * i + 2]) if (c < cola.length && cola[c][0] < cola[m][0]) m = c;
          if (m === i) break;
          [cola[m], cola[i]] = [cola[i], cola[m]];
          i = m;
        }
      }
      return r;
    };
  let n = 0;
  while (cola.length && n++ < 9000) {
    const [, k] = saca();
    if (k === F) {
      best = k;
      break;
    }
    const i = Math.floor(k / NQ),
      j = k % NQ,
      h = Math.hypot(i - ti, j - tj);
    if (h < bh) {
      bh = h;
      best = k;
    }
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        if ((!a && !b) || i + a < 0 || j + b < 0 || i + a >= NQ || j + b >= NQ) continue;
        const q = (i + a) * NQ + j + b;
        if (M.ci != null && aparte(M, xq(i + a), xq(j + b)) && !aparte(M, xq(i), xq(j))) continue;
        if (A[q] === 1 || (a && b && (A[(i + a) * NQ + j] === 1 || A[i * NQ + j + b] === 1))) continue;
        const c = g[k] + Math.hypot(a, b) * (A[q] === 2 ? 2.4 : 1);
        if (c < g[q]) {
          g[q] = c;
          de[q] = k;
          mete(c + Math.hypot(i + a - ti, j + b - tj), q);
        }
      }
  }
  const r = [];
  for (let k = best; k !== -1 && k !== S; k = de[k]) r.push([xq(Math.floor(k / NQ)), xq(k % NQ)]);
  return r.reverse();
}

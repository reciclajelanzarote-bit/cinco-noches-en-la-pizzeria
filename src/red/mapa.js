// El recinto: un mapa grande que se monta con piezas a partir de un número. El servidor y las pantallas lo montan igual, así solo viaja ese número.
import { seededRng } from '../engine.js';

export const LADO = 68, // medio lado del recinto, en metros
  PASO = 44; // distancia entre centros de zona
export const TEMAS = ['luna', 'lluvia', 'niebla', 'nieve', 'atardecer', 'neon'];
export const TEMA_N = {
  luna: 'Luna llena',
  lluvia: 'Tormenta',
  niebla: 'Niebla verde',
  nieve: 'Noche de nieve',
  atardecer: 'Atardecer rojo',
  neon: 'Apagón de neón',
};
export const ZONA_N = {
  pizzeria: 'La Luna de Queso',
  feria: 'La feria parada',
  bosque: 'El bosque',
  puerto: 'Los contenedores',
  cementerio: 'El cementerio de muñecos',
  barrio: 'El barrio',
  laberinto: 'El laberinto',
  estanque: 'El estanque',
  obra: 'La obra',
  cancha: 'La cancha',
  granja: 'La granja',
  deposito: 'El desguace',
};
const OTRAS = ['feria', 'bosque', 'puerto', 'cementerio', 'barrio', 'laberinto', 'estanque', 'obra', 'granja', 'deposito'];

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
  };
  const sitios = [];
  for (const z of [-1, 0, 1]) for (const x of [-1, 0, 1]) if (x || z) sitios.push([x * PASO, z * PASO]);
  const zonas = baraja(['cancha', ...baraja(OTRAS).slice(0, 7)]);
  const pon = (k, cx, cz, g) => {
    const giro = (x, z) => (g === 0 ? [x, z] : g === 1 ? [-z, x] : g === 2 ? [-x, -z] : [z, -x]),
      Z = {
        caja(t, x, z, w, d, h, y = 0, c = 0) {
          const [a, b] = giro(x, z);
          M.cajas.push({ t, x: cx + a, z: cz + b, w: g % 2 ? d : w, d: g % 2 ? w : d, h, y, c });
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
  // Tapia alrededor y farolas en los cruces
  const L = LADO;
  for (const s of [-1, 1]) {
    M.cajas.push({ t: 'tapia', x: 0, z: s * (L + 0.5), w: 2 * L + 2, d: 1, h: 6, y: 0, c: 0 });
    M.cajas.push({ t: 'tapia', x: s * (L + 0.5), z: 0, w: 1, d: 2 * L + 2, h: 6, y: 0, c: 0 });
  }
  for (const x of [-22, 22])
    for (const z of [-22, 22]) {
      M.cils.push({ t: 'farola', x: x + 1.6, z: z + 1.6, r: 0.16, h: 5.2, y: 0, c: 0 });
      M.muelles.push({ x: x - 1.8, z: z - 1.8, y: 0, f: 15 });
    }
  for (const v of [-22, 22])
    for (const w of [-50, 0, 50])
      for (const f of [0, 1]) M.cils.push({ t: 'farola', x: f ? v + 1.6 : w, z: f ? w : v + 1.6, r: 0.16, h: 5.2, y: 0, c: 0 });
  rejilla(M);
  return M;
}
// Cada zona se dibuja en un cuadro de 38 metros centrado en 0,0
const ZONAS = {
  pizzeria(Z, R, rnd) {
    const A = 13,
      B = 9; // local con cuatro puertas y terraza en el tejado
    Z.caja('pared', -8.2, -B, 9.6, 0.5, 4.2);
    Z.caja('pared', 8.2, -B, 9.6, 0.5, 4.2);
    Z.caja('pared', -8.2, B, 9.6, 0.5, 4.2);
    Z.caja('pared', 8.2, B, 9.6, 0.5, 4.2);
    for (const s of [-1, 1]) {
      Z.caja('pared', s * A, -5.6, 0.5, 7, 4.2);
      Z.caja('pared', s * A, 5.6, 0.5, 7, 4.2);
      Z.caja('dintel', s * A, 0, 0.5, 4.2, 1.2, 3);
      Z.caja('dintel', 0, s * B, 6.8, 0.5, 1.2, 3);
    }
    Z.caja('techo', 0, 0, 27, 19, 0.35, 4.2);
    for (const [x, z] of [
      [-6, 3],
      [-6, -2.5],
      [6, 3],
    ]) {
      Z.caja('mesa', x, z, 3.2, 1.5, 0.85);
      Z.deco('pizza', x + 0.6, z, 1, 0.86);
    }
    Z.caja('horno', 8.6, -6.6, 4.4, 2.6, 2.2);
    Z.caja('barra', 5.4, -3.4, 5.2, 0.9, 1.05);
    Z.caja('tarima', -7.2, -6.6, 7.4, 3.4, 0.6);
    Z.deco('rotulo', 0, 9.4, 1, 5.6, 0);
    Z.deco('rotulo', 0, -9.4, 1, 5.6, Math.PI);
    // escalones de cajas para subir al tejado
    Z.caja('madera', 14.6, 6.4, 2, 2, 1.1);
    Z.caja('madera', 14.8, 4.2, 2, 2, 2.2);
    Z.caja('madera', 14.8, 2, 2, 2, 3.3);
    Z.caja('chimenea', 8.6, -6.6, 1.4, 1.4, 1.8, 4.55);
    Z.caja('madera', -6, 2, 2.4, 2.4, 1.1, 4.55);
    for (let i = 0; i < 6; i++) Z.caja('mesa', -16 + (i % 2) * 32, -8 + Math.floor(i / 2) * 8, 1.6, 1.6, 0.85);
    Z.cil('fuente', 0, 15.4, 2.4, 0.8);
    Z.muelle(-15.5, 13.5, 14);
    Z.buzon(-10.5, 6.5);
  },
  feria(Z, R, rnd) {
    Z.cil('carrusel', -8, -7, 5, 0.5);
    Z.cil('mastil', -8, -7, 0.7, 5, 0.5);
    Z.deco('noria', 9, -9, 1, 0, 0);
    Z.caja('tarima', 9, -9, 8, 3, 0.6);
    for (let i = 0; i < 4; i++) {
      Z.caja('caseta', -14 + i * 8.4, 13, 5, 3, 2.7, 0, i);
      Z.caja('barra', -14 + i * 8.4, 10.9, 5, 0.6, 1);
    }
    Z.caja('camion', 13, 3, 3, 7, 3, 0, 1);
    Z.muelle(2, 4, 16);
    Z.muelle(-15, 5, 13);
    for (let i = 0; i < 5; i++) Z.deco('globos', rnd(-16, 16), rnd(-2, 8), 1);
    Z.buzon(-14, 8.6);
    Z.buzon(3, 8.6);
  },
  bosque(Z, R, rnd) {
    const P = [];
    for (let i = 0; i < 90 && P.length < 30; i++) {
      const x = rnd(-18, 18),
        z = rnd(-18, 18);
      if (Math.hypot(x, z) < 5 || P.some((p) => Math.hypot(p[0] - x, p[1] - z) < 3.3)) continue;
      P.push([x, z]);
      Z.cil('arbol', x, z, rnd(0.32, 0.5), rnd(6, 10), 0, R());
    }
    Z.cil('tocon', 0, 0, 1.6, 0.7);
    for (let i = 0; i < 6; i++) Z.cil('roca', rnd(-16, 16), rnd(-16, 16), rnd(0.8, 1.5), rnd(0.7, 1.3));
    Z.deco('hoguera', 3.2, 1, 1);
    for (let i = 0; i < 26; i++) Z.deco('mata', rnd(-18, 18), rnd(-18, 18), rnd(0.6, 1.3));
    Z.buzon(-2.8, 2.4);
  },
  puerto(Z, R, rnd) {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        if (i === 1 && j === 1) continue;
        const x = -12 + i * 12,
          z = -12 + j * 12,
          v = R() < 0.5;
        Z.caja('contenedor', x, z, v ? 2.6 : 7, v ? 7 : 2.6, 2.7, 0, Math.floor(R() * 5));
        if (R() < 0.6)
          Z.caja(
            'contenedor',
            x + (v ? 0 : rnd(-1.5, 1.5)),
            z + (v ? rnd(-1.5, 1.5) : 0),
            v ? 2.6 : 7,
            v ? 7 : 2.6,
            2.7,
            2.7,
            Math.floor(R() * 5),
          );
        Z.caja('madera', x + (v ? 2.5 : 4.6), z + (v ? 2 : 1), 1.4, 1.4, 1.3);
      }
    Z.cil('grua', 0, 0, 0.9, 13);
    Z.deco('brazo', 0, 0, 1, 13, 0.6);
    Z.muelle(4, 4, 16);
    Z.muelle(-4.5, -4.5, 16);
    Z.buzon(5, -5);
  },
  cementerio(Z, R, rnd) {
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        if (R() < 0.18) continue;
        Z.caja('lapida', -14 + i * 7, -13 + j * 7, 1.3, 0.35, rnd(1, 1.6), 0, Math.floor(R() * 3));
        if (R() < 0.5) Z.deco('brazoMuneco', -14 + i * 7 + 0.3, -11.6 + j * 7, 1);
      }
    Z.caja('cripta', 0, 14.5, 7, 5, 3.4);
    Z.caja('piedra', 0, 11.2, 4, 1.4, 0.45);
    Z.caja('piedra', 5, 13, 2, 2, 1.2);
    Z.caja('piedra', 5, 15.4, 2, 2, 2.4);
    for (let i = 0; i < 6; i++) Z.cil('arbolSeco', rnd(-17, 17), rnd(-17, 9), 0.3, rnd(4, 6), 0, R());
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) Z.caja('verja', s * 18, -12 + i * 12, 0.2, 8, 1.7);
    Z.buzon(-3, 10);
  },
  barrio(Z, R, rnd) {
    const casa = (x, z, w, d, h, c) => {
      Z.caja('casa', x, z, w, d, h, 0, c);
      Z.caja('alero', x, z, w + 0.8, d + 0.8, 0.3, h, c);
    };
    casa(-10, -10, 9, 8, 3.6, 0);
    casa(9, -10, 8, 9, 4.8, 1);
    casa(-10, 9, 8, 9, 4.8, 2);
    casa(9, 9, 9, 8, 3.6, 3);
    Z.caja('madera', -4.6, -8, 1.6, 1.6, 1.2);
    Z.caja('madera', -4.6, -10, 1.6, 1.6, 2.5);
    Z.caja('madera', 3.6, 9, 1.6, 1.6, 1.2);
    Z.caja('madera', 3.6, 11, 1.6, 1.6, 2.5);
    Z.caja('tablon', -0.6, -10, 11.6, 1.2, 0.18, 4.1); // tablones entre tejados
    Z.caja('tablon', -0.6, 9.4, 11.6, 1.2, 0.18, 4.2);
    Z.caja('coche', 0, 0, 2.2, 4.6, 1.4, 0, Math.floor(R() * 4));
    Z.caja('valla', -16.8, 0, 0.2, 9, 1.1);
    Z.caja('valla', 16.8, 0, 0.2, 9, 1.1);
    Z.muelle(0, 16, 14);
    Z.muelle(0, -16.4, 14);
    Z.buzon(-10, -5);
    Z.buzon(9, 4);
    Z.buzon(9, -4.6);
  },
  laberinto(Z, R) {
    // laberinto de seto con caminos anchos y varios atajos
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
        if (x < n - 1 && !abre.has(`${x},${y},h`) && R() > 0.3) Z.caja('seto', o + (x + 1) * p, o + (y + 0.5) * p, 0.9, p + 0.9, 2.3);
        if (y < n - 1 && !abre.has(`${x},${y},v`) && R() > 0.3) Z.caja('seto', o + (x + 0.5) * p, o + (y + 1) * p, p + 0.9, 0.9, 2.3);
      }
    Z.cil('estatua', 3, 3, 0.7, 2.6);
    Z.buzon(-3, -3);
    Z.muelle(9, 9, 13);
  },
  estanque(Z, R, rnd) {
    Z.agua(0, 0, 14);
    Z.cil('isla', 0, 0, 3.4, 0.5);
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + rnd(-0.15, 0.15);
      Z.cil('nenufar', Math.cos(a) * 8.2, Math.sin(a) * 8.2, rnd(1.1, 1.5), 0.35);
    }
    Z.caja('tablon', 0, 9, 1.8, 11.4, 0.4);
    Z.caja('tablon', 9, 0, 11.4, 1.8, 0.4);
    Z.cil('sauce', 0, 0, 0.6, 6, 0.5, 0.5);
    for (let i = 0; i < 14; i++) {
      const a = rnd(0, 6.28);
      Z.deco('junco', Math.cos(a) * 14.6, Math.sin(a) * 14.6, rnd(0.8, 1.3));
    }
    Z.caja('caseta', -15, 15, 4, 4, 2.7, 0, 2);
    Z.buzon(-12.4, 13.4);
    Z.muelle(15.5, -15.5, 16);
  },
  obra(Z, R, rnd) {
    for (const [x, z] of [
      [-8, -8],
      [8, 8],
    ]) {
      for (const a of [-3.8, 3.8]) for (const b of [-3.8, 3.8]) Z.caja('viga', x + a, z + b, 0.4, 0.4, 9);
      Z.caja('forjado', x, z, 8.4, 8.4, 0.3, 2.9);
      Z.caja('forjado', x - 1.4, z, 5.6, 8.4, 0.3, 5.9);
      Z.caja('madera', x + 5.4, z, 1.6, 1.6, 1.3);
      Z.caja('madera', x + 5.4, z + 1.8, 1.6, 1.6, 2.5);
      Z.caja('madera', x + 3, z - 2.6, 1.5, 1.5, 1.4, 3.2);
    }
    Z.caja('tablon', 0, -3.2, 9, 1.2, 0.18, 3);
    Z.caja('camion', 9, -9, 3, 7, 2.8, 0, 2);
    Z.cil('tubo', -10, 8, 1.3, 2.4);
    Z.cil('tubo', -7, 11, 1.3, 1.3);
    Z.cil('tubo', -12.4, 11.2, 1.3, 1.3);
    for (let i = 0; i < 6; i++) Z.deco('cono', rnd(-16, 16), rnd(-3, 3), 1);
    Z.muelle(0, 14, 17);
    Z.buzon(-8, -8, 3.2);
    Z.buzon(8, 3);
  },
  cancha(Z) {
    for (const s of [-1, 1]) {
      Z.caja('bordillo', 0, s * 12, 34, 0.5, 1);
      Z.caja('bordillo', s * 17, -7.8, 0.5, 8, 1);
      Z.caja('bordillo', s * 17, 7.8, 0.5, 8, 1);
      Z.caja('poste', s * 17, -3.8, 0.35, 0.35, 3);
      Z.caja('poste', s * 17, 3.8, 0.35, 0.35, 3);
      Z.caja('poste', s * 17, 0, 0.35, 8, 0.35, 3);
      Z.caja('red', s * 18.8, 0, 0.3, 8, 3);
      Z.caja('grada', 0, s * 14, 20, 1.6, 0.9);
      Z.caja('grada', 0, s * 15.6, 20, 1.6, 1.8);
      Z.caja('grada', 0, s * 17.2, 20, 1.6, 2.7);
    }
    Z.deco('foco', -14, 14, 1);
    Z.deco('foco', 14, -14, 1);
    Z.buzon(-13, -15);
  },
  granja(Z, R, rnd) {
    Z.caja('granero', -9, -9, 11, 10, 5.4);
    Z.caja('alero', -9, -9, 12, 11, 0.3, 5.4, 1);
    for (let i = 0; i < 9; i++) {
      const x = rnd(-3, 16),
        z = rnd(-15, 4);
      Z.caja('heno', x, z, 2, 1.4, 1.1);
      if (R() < 0.4) Z.caja('heno', x + 0.3, z, 1.8, 1.3, 1.1, 1.1);
    }
    Z.caja('heno', -2.4, -6, 1.8, 1.8, 1.3);
    Z.caja('heno', -2.4, -8, 1.8, 1.8, 2.7);
    Z.caja('heno', -2.4, -10, 1.8, 1.8, 4.1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if (R() < 0.85) Z.deco('maiz', -14 + i * 5.4 + rnd(-0.5, 0.5), 8 + j * 4, 1.3);
    Z.deco('espantapajaros', 2, 12, 1);
    Z.cil('silo', 14, 14, 2.4, 7);
    Z.buzon(-9, -2.6);
    Z.muelle(8, 6, 15);
  },
  deposito(Z, R, rnd) {
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        if (R() < 0.3) continue;
        const x = -14 + i * 7,
          z = -12 + j * 8,
          n = R() < 0.35 ? 2 : 1;
        for (let q = 0; q < n; q++) Z.caja('coche', x, z, 2.2, 4.6, 1.4, q * 1.4, Math.floor(R() * 4));
      }
    Z.caja('camion', 13.5, 15.4, 7, 3, 2.8, 0, 3);
    for (let i = 0; i < 8; i++) Z.cil('neumaticos', rnd(-17, 17), rnd(-17, 17), 0.6, rnd(0.5, 1.6));
    Z.muelle(0, 0, 16);
    Z.buzon(-10.5, 0);
    Z.buzon(10.5, 4);
  },
};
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
export const cerca = (M, x, z) => {
  const a = M.g[celda(x) * NC + celda(z)];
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
  const L = LADO - r;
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
  const a = (M.pi = new Uint8Array(NQ * NQ));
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
  return a;
}
export function libre(M, x, z) {
  return pisable(M)[iq(x) * NQ + iq(z)] === 0;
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
  while (cola.length && n++ < 5000) {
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

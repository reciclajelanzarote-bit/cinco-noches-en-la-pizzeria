// La Navidad que nadie recogió: guirnaldas que fallan, un abeto seco, regalos que gotean, calcetines llenos y gorros sobre los animatrónicos.
import * as THREE from 'three';
import { Piezas, T, materialEscena } from './abierto/escena.js';
import { palo } from './turno/restos.js';
import { seededRng } from './engine.js';
const { sin, cos, PI, max, floor, hypot } = Math;
export const COLOR = ['#b0281a', '#c8862a', '#2e7040', '#8a5a20', '#9a2016']; // tonos apagados: menos feria
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Bombilla: k por encima de 2 parpadea (lo hace el material), muerta casi no luce
const bombilla = (P, x, y, z, i, R, r = 0.034, ex = 1.25) => {
  const q = R(),
    rota = q < 0.55; // muchas fundidas: es una fiesta que nadie cuida
  P.mete(new THREE.OctahedronGeometry(r, r > 0.05 ? 1 : 0), x, y, z, T.luz, rota ? '#241a18' : COLOR[i % 5], {
    ex: rota ? 0.2 : ex,
    k: rota ? 0 : q > 0.62 ? 2 + R() * 4 : 0,
    s: [1, 1.5, 1],
  });
};
// cable que cuelga entre dos puntos, con bombillas; a veces un tramo se ha soltado
export function guirnalda(P, a, b, R, { paso = 0.34, cae = 0.22, r = 0.042, ex = 1.25, vano = 1.7 } = {}) {
  const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    n = max(1, Math.round(L / vano)),
    en = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  let i = floor(R() * 5);
  for (let q = 0; q < n; q++) {
    const A = en(q / n),
      B = en((q + 1) / n),
      c = cae * (0.6 + R() * 0.8) * (R() < 0.12 ? 3.4 : 1),
      cu = new THREE.QuadraticBezierCurve3(V(...A), V((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - c * 2, (A[2] + B[2]) / 2), V(...B));
    P.mete(new THREE.TubeGeometry(cu, 7, r * 0.22, 4), 0, 0, 0, T.goma, '#0e1a10');
    const m = max(2, Math.round(L / n / paso));
    for (let j = 0; j < m; j++) {
      const p = cu.getPoint((j + 0.5) / m);
      bombilla(P, p.x, p.y - r * 1.4, p.z, i++, R, r, ex);
    }
  }
}
export function regalo(P, x, z, w, h, c, l, R, { ry = 0, y = 0, abierto = false, sangre = false } = {}) {
  const e = P.dx || P.dz || P.ry;
  const pon = () => {
    P.caja(0, 0, 0, w, h, w, T.rayas, c, { r: 0.008, k: R() });
    P.caja(0, 0, 0, w * 0.14, h + 0.006, w + 0.01, T.liso, l, { r: 0 });
    P.caja(0, 0, 0, w + 0.01, h + 0.006, w * 0.14, T.liso, l, { r: 0 });
    if (!abierto) {
      P.caja(0, h - 0.01, 0, w + 0.03, 0.05, w + 0.03, T.liso, c, { r: 0.008 });
      for (const s of [-1, 1]) P.toro(s * w * 0.13, h + 0.07, 0, w * 0.12, 0.012, T.liso, l, { n: 12, rz: s * 0.5, s: [1, 0.7, 1] });
    } else {
      // reventado desde dentro
      P.caja(0, h - 0.012, 0, w - 0.04, 0.016, w - 0.04, T.vacio, '#000', { r: 0 });
      P.caja(w * 0.62, 0.02, 0.1, w, 0.03, w, T.liso, c, { rz: 0.5, ry: 0.4, r: 0.005 });
      for (let i = 0; i < 4; i++)
        P.caja((R() - 0.5) * w, h - 0.03, (R() < 0.5 ? -1 : 1) * w * 0.49, 0.07, 0.11, 0.01, T.liso, c, { rx: (R() - 0.5) * 1.4, r: 0 });
    }
    if (sangre) {
      P.cil(w * 0.2, 0.004, w * 0.55, w * 0.55, 0.006, T.pintura, '#4a0504', { n: 14, s: [1.3, 1, 0.8] });
      for (let i = 0; i < 4; i++)
        P.caja(-w * 0.35 + i * w * 0.22, h * (0.15 + R() * 0.3), w * 0.508, 0.018, h * 0.5, 0.006, T.liso, '#5a0605', { r: 0 });
    }
  };
  if (e) return pon();
  P.en(x, y, z, ry, pon);
}
// Abeto seco: ramas peladas en pisos, bolas, muñequitos ahorcados y una estrella torcida que parpadea
export function arbol(P, x, z, h, R, { ry = 0, y = 0, inv = false } = {}) {
  P.en(x, y, z, ry, () => {
    const Y = (v) => (inv ? -v : v),
      rad = h * 0.34;
    P.cil(0, inv ? -h * 0.96 : 0, 0, h * 0.022, h * 0.96, T.corteza, '#3a2616', { n: 8, r2: h * 0.012 });
    if (!inv) {
      P.cil(0, 0, 0, h * 0.09, h * 0.1, T.metal, '#4a1410', { n: 14, r2: h * 0.11 });
    }
    const N = floor(9 + h * 3);
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1),
        yy = h * (0.13 + u * 0.8),
        r = rad * (1 - u) ** 0.85 + h * 0.025,
        n = max(5, floor(13 * (1 - u * 0.6)));
      for (let j = 0; j < n; j++) {
        if (R() < 0.13) continue;
        const a = (j / n) * PI * 2 + i * 1.7 + R() * 0.25,
          l = r * (0.75 + R() * 0.4),
          d = [cos(a), sin(a)],
          pt = [d[0] * l, Y(yy - l * (0.22 + R() * 0.2)), d[1] * l];
        // rama: madera fina con dos o tres penachos de agujas aplastados
        palo(P, [0, Y(yy), 0], pt, h * 0.004, T.corteza, '#4a3320', { n: 4 });
        const c = ['#1c3018', '#26381a', '#3a3618', '#1a2a1c'][floor(R() * 4)];
        for (let q = 0; q < 3; q++) {
          const f = 0.38 + q * 0.29;
          P.mete(
            new THREE.ConeGeometry(l * 0.2 * (1.25 - q * 0.22) + h * 0.012, l * 0.42, 5),
            pt[0] * f,
            Y(yy) + (pt[1] - Y(yy)) * f,
            pt[2] * f,
            T.seto,
            c,
            {
              rz: 0,
              ry: -a,
              rx: 0,
              s: [1.5, 0.34, 0.8],
            },
          );
        }
        if (R() < 0.34) {
          const b = [pt[0] * 0.98, pt[1] - h * 0.035, pt[2] * 0.98];
          if (R() < 0.7) P.esf(...b, h * 0.021, T.metal, ['#8a1410', '#a07a1c', '#5a5e64'][floor(R() * 3)], { n: 10, n2: 8 });
          else {
            // un muñequito colgado por el cuello
            const g = h * 0.012;
            palo(P, [pt[0], pt[1], pt[2]], [b[0], b[1] - g, b[2]], 0.003, T.goma, '#1a0a08', { n: 3 });
            P.esf(b[0], b[1] - g * 2, b[2], g * 1.3, T.tela, '#b89878', { n: 7, n2: 5 });
            P.caja(b[0], b[1] - g * 7, b[2], g * 1.9, g * 3.4, g * 1.4, T.tela, '#28406a', { r: 0 });
            for (const s of [-1, 1])
              P.caja(b[0] + s * g * 0.6, b[1] - g * 9.6, b[2], g * 0.7, g * 2.8, g * 0.7, T.tela, '#1c2030', { r: 0 });
          }
        }
      }
    }
    // luces en espiral
    let i = 0;
    for (let u = 0; u < 1; u += 0.017 / (1.15 - u) / max(1, h / 3)) {
      const a = u * PI * 2 * 6.5,
        r = rad * (1 - u) ** 0.85 * 0.98 + h * 0.03;
      bombilla(P, cos(a) * r, Y(h * (0.09 + u * 0.8)), sin(a) * r, i++, R, 0.014 + h * 0.008, 2.3);
    }
    for (let q = 0; q < 5; q++)
      P.mete(
        new THREE.ConeGeometry(h * 0.018, h * 0.085, 4),
        sin(q * 1.257 + 0.2) * h * 0.035,
        Y(h * 0.985 + cos(q * 1.257 + 0.2) * h * 0.035),
        0,
        T.luz,
        '#ffc040',
        {
          rz: -(q * 1.257 + 0.2) + (inv ? PI : 0),
          ex: 1.7,
          k: 3.2,
        },
      );
  });
}
export function corona(P, R, r = 0.3) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * PI * 2;
    if (i === 9 || i === 10) continue;
    P.mete(new THREE.ConeGeometry(r * 0.24, r * 0.6, 5), cos(a) * r, sin(a) * r, 0.03 + R() * 0.03, T.seto, i % 3 ? '#1c3018' : '#3a3618', {
      rz: a + (R() - 0.5),
      s: [1, 1, 0.5],
    });
    if (i % 4 === 0) P.esf(cos(a) * r, sin(a) * r, 0.1, r * 0.09, T.pintura, '#8a100c', { n: 8, n2: 6 });
    if (i % 5 === 2) bombilla(P, cos(a) * r * 1.05, sin(a) * r * 1.05, 0.12, i, R, 0.022);
  }
  for (const s of [-1, 1]) {
    P.esf(s * r * 0.3, -r, 0.11, r * 0.24, T.tela, '#7a0e10', { s: [1.2, 0.7, 0.4], rz: s * 0.4, n: 10, n2: 8 });
    P.caja(s * r * 0.16, -r * 1.75, 0.09, r * 0.2, r * 0.75, 0.012, T.tela, '#7a0e10', { rz: s * 0.22, r: 0 });
  }
}
// calcetín colgado; lleno, asoma lo que no debería
export function calcetin(P, x, y, R, i) {
  const c = ['#7a1014', '#22402a', '#6a5a4a'][i % 3];
  P.caja(x, y - 0.38, 0.06, 0.15, 0.38, 0.09, T.tela, c, { r: 0.03 });
  P.caja(x + 0.07, y - 0.47, 0.06, 0.28, 0.13, 0.1, T.tela, c, { r: 0.04 });
  P.caja(x, y - 0.04, 0.06, 0.18, 0.09, 0.12, T.felpa, '#c8bca8', { r: 0.03, k: 0.4 });
  if (i === 1) {
    for (let q = 0; q < 4; q++)
      P.caja(x - 0.05 + q * 0.034, y + 0.03, 0.06, 0.022, 0.1 + (q % 3) * 0.025, 0.024, T.tela, '#a8886c', {
        rz: (q - 1.5) * -0.12,
        r: 0.008,
      });
    P.caja(x + 0.1, y - 0.95, 0.03, 0.02, 0.5, 0.008, T.liso, '#5a0605', { r: 0 });
    P.caja(x + 0.15, y - 0.8, 0.03, 0.014, 0.34, 0.008, T.liso, '#5a0605', { r: 0 });
    P.cil(x + 0.12, 0.004, 0.1, 0.17, 0.006, T.pintura, '#4a0504', { n: 14 });
  }
}
// nieve amontonada, y el muñeco que alguien ha hecho con ella
const monton = (P, x, z, r, R) => {
  const N = 40,
    M = 16,
    p = [],
    ix = [],
    f = [R() * 6, R() * 6, R() * 6],
    bulto = (a, u) => 0.62 + 0.24 * sin(a * 2 + f[0] + u * 3) + 0.16 * sin(a * 5 + f[1] - u * 7) + 0.08 * sin(a * 11 + u * 19 + f[2]),
    orilla = (a) => r * (0.86 + 0.13 * sin(a * 3 + f[1]) + 0.07 * sin(a * 7 + f[2]) + 0.05 * sin(a * 16 + f[0]));
  for (let k = 0; k <= M; k++)
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2,
        u = k / M,
        q = u * orilla(a);
      p.push(cos(a) * q, 0.24 * r ** 0.7 * (1 - u ** 1.7) ** 1.15 * bulto(k ? a : 0, u) + 0.004, sin(a) * q);
      if (k) {
        const c = (k - 1) * N + i,
          d = (k - 1) * N + ((i + 1) % N);
        ix.push(c, d, c + N, d, d + N, c + N);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  P.mete(g, x, 0, z, T.liso, '#8e9cb0', { k: R() });
  // terrones sueltos por la orilla
  for (let i = 0; i < 14; i++) {
    const a = R() * 6.28,
      q = orilla(a) * (0.9 + R() * 0.35);
    P.esf(x + cos(a) * q, 0.01, z + sin(a) * q, 0.02 + R() * 0.045, T.liso, '#8e9cb0', { n: 7, n2: 5, s: [1, 0.7, 1] });
  }
};
export function hombre(P, R) {
  monton(P, 0, 0, 0.7, R, 6);
  for (const [y, r] of [
    [0.34, 0.42],
    [0.93, 0.31],
    [1.4, 0.22],
  ]) {
    P.esf(0, y, 0, r, T.liso, '#94a2b4', { n: 30, n2: 22, s: [1 + R() * 0.08, 0.95, 1] });
    // terrones y huecos de unas manos
    for (let i = 0; i < 9; i++) {
      const a = R() * 6.28,
        e = R() * 1.6 - 0.7;
      P.esf(cos(a) * cos(e) * r * 0.82, y + sin(e) * r * 0.8, sin(a) * cos(e) * r * 0.82, r * (0.16 + R() * 0.1), T.liso, '#9aa8ba', {
        n: 12,
        n2: 9,
      });
    }
  }
  for (const s of [-1, 1]) {
    P.esf(s * 0.075, 1.46, 0.185, 0.034, T.liso, '#050303', { n: 8, n2: 6 });
    P.esf(s * 0.075, 1.46, 0.207, 0.012, T.luz, '#ff3a1a', { ex: 1.4, n: 6, n2: 5 });
    palo(P, [s * 0.26, 1.02, 0], [s * 0.72, 1.36, 0.16], 0.016, T.corteza, '#2a1a10', { n: 5 });
    for (let q = 0; q < 3; q++)
      palo(P, [s * 0.7, 1.345, 0.155], [s * (0.8 + q * 0.03), 1.33 + q * 0.09, 0.2 + q * 0.03], 0.008, T.corteza, '#2a1a10', { n: 4 });
  }
  P.mete(new THREE.ConeGeometry(0.03, 0.24, 8), 0, 1.4, 0.3, T.pintura, '#a04a14', { rx: PI / 2 });
  // dientes de verdad
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) / 4;
    P.caja(u * 0.105, 1.285 + u * u * 0.035, 0.196 - u * u * 0.03, 0.02, 0.032, 0.02, T.liso, i === 2 ? '#1a0806' : '#d8caa0', {
      r: 0.004,
    });
  }
  P.toro(0, 1.2, 0, 0.2, 0.05, T.tela, '#6a0e10', { rx: PI / 2 });
  P.caja(0.13, 0.78, 0.29, 0.1, 0.42, 0.03, T.tela, '#6a0e10', { rz: 0.1 });
  // la gorra de un guardia
  P.cil(0, 1.55, 0, 0.2, 0.09, T.tela, '#16203a', { r2: 0.23, n: 18 });
  P.caja(0, 1.55, 0.2, 0.3, 0.018, 0.16, T.liso, '#08080a', { r: 0.006, rx: 0.15 });
  P.cil(0.02, 0.004, 0.55, 0.3, 0.006, T.pintura, '#4a0504', { n: 14 });
}
// columna de nieve que entra por los agujeros del techo
export function nevada(U, sitios, alto) {
  const n = 90 * sitios.length,
    p = new Float32Array(n * 3),
    g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) {
    const [x, z, r] = sitios[i % sitios.length],
      a = Math.random() * 6.28,
      q = Math.sqrt(Math.random()) * r;
    p.set([x + cos(a) * q, Math.random() * alto, z + sin(a) * q], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: U.uT },
      vertexShader: `uniform float uT;varying float a;void main(){vec3 p=position;float s=fract(p.x*91.7+p.z*37.3);p.y=mod(p.y-uT*(.35+s*.3),${alto.toFixed(1)});p.x+=sin(uT*.8+s*40.)*.12;p.z+=cos(uT*.6+s*70.)*.12;a=smoothstep(0.,.3,p.y);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=(9.+9.*s)/max(.5,-m.z);}`,
      fragmentShader:
        'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.5,.56,.66,.75*a*smoothstep(.5,.15,r));}',
    }),
  );
  m.frustumCulled = false;
  return m;
}
// cartel de letras sueltas; faltan dos y otra cuelga
export function cartel(txt, ancho) {
  const g = new THREE.Group(),
    n = txt.length,
    c = document.createElement('canvas');
  c.width = 64 * n;
  c.height = 80;
  const q = c.getContext('2d');
  [...txt].forEach((l, i) => {
    q.fillStyle = i % 2 ? '#6e1210' : '#1e3a22';
    q.fillRect(i * 64 + 2, 2, 60, 76);
    q.strokeStyle = '#a8842c';
    q.lineWidth = 3;
    q.strokeRect(i * 64 + 5, 5, 54, 70);
    q.fillStyle = '#d8ccb0';
    q.font = '900 54px Georgia, serif';
    q.textAlign = 'center';
    q.fillText(l, i * 64 + 32, 59);
    q.fillStyle = 'rgba(20,8,4,.35)';
    for (let j = 0; j < 9; j++)
      q.fillRect(i * 64 + 4 + ((j * 23 + i * 11) % 54), 4 + ((j * 37 + i * 7) % 60), 3 + (j % 4) * 3, 4 + ((j * 5) % 12));
  });
  // la felicitación lleva años colgada: mugre, y algo que alguien arrastró por encima
  if (txt.includes('NAVIDAD')) {
    q.fillStyle = 'rgba(8,4,2,.5)';
    q.fillRect(0, 0, c.width, c.height);
    q.fillStyle = '#4a0302';
    for (let i = 0; i < 26; i++) {
      const x = (i * 131) % c.width,
        y = 18 + ((i * 47) % 30);
      q.beginPath();
      q.ellipse(x, y, 6 + (i % 5) * 5, 3 + (i % 3) * 3, 0.3, 0, 7);
      q.fill();
      if (i % 3 === 0) q.fillRect(x - 2, y, 3 + (i % 2) * 2, 22 + ((i * 13) % 34));
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }),
    w = (ancho / n) * 0.9;
  [...txt].forEach((l, i) => {
    if (l === ' ' || i === 3 || i === n - 3) return;
    const p = new THREE.PlaneGeometry(w, w * 1.25);
    for (let j = 0; j < 4; j++) p.attributes.uv.setX(j, (i + p.attributes.uv.getX(j)) / n);
    const o = new THREE.Mesh(p, m),
      u = (i + 0.5) / n - 0.5;
    o.position.set(u * ancho, -0.4 * (0.25 - u * u) * 2, 0);
    o.rotation.z = u * 0.35;
    if (i === n - 5) ((o.rotation.z = 1.9), (o.position.y -= w * 0.5));
    g.add(o);
  });
  return g;
}
// ---------- la noche a pie ----------
export const ABETO = { x: 3.35, z: -14.85 };
const HUECOS_TECHO = [
  [-6, 7.6, 0.55],
  [1, -8.4, 0.6],
  [-4, -18, 0.6],
];
export function decora(E, zona, noche, historia) {
  const R = seededRng(1224 + noche),
    y = 3.16,
    g = 0.16;
  // en la historia solo queda lo que estorba el paso
  zona('trasero').en(-19.2, 0, -16.85, 2.3, () => hombre(zona('trasero'), R));
  if (historia) return arbol(zona('escenario'), ABETO.x, ABETO.z, 2.9, R, { ry: 0.4 });
  // guirnaldas pegadas a las paredes, sala a sala
  for (const [s, L] of Object.entries({
    oficina: [
      [-3.8, 15.84, 3.8, 15.84],
      [-3.8, 10.16, 3.8, 10.16],
    ],
    pasI: [
      [-7.84, 2.4, -7.84, 15.6],
      [-4.16, 15.6, -4.16, 2.4],
    ],
    pasD: [
      [4.16, 2.4, 4.16, 15.6],
      [7.84, 15.6, 7.84, 2.4],
    ],
    cocina: [
      [8.4, 15.84, 19.6, 15.84],
      [19.84, 15.6, 19.84, 2.4],
    ],
    comedor: [
      [-9.8, 1.84, 11.8, 1.84],
      [11.84, 1.6, 11.84, -9.6],
      [-9.84, -9.6, -9.84, 1.6],
      [-4.4, -9.8, 6.4, -9.8],
    ],
    rincon: [
      [-19.84, -9.6, -19.84, 1.6],
      [-19.6, 1.84, -10.4, 1.84],
    ],
    camerinos: [[-19.6, -15.84, -6.4, -15.84]],
    escenario: [[-5.6, -15.84, 7.6, -15.84]],
    trasero: [[-19.6, -16.16, 19.6, -16.16]],
  }))
    for (const [x0, z0, x1, z1] of L) guirnalda(zona(s), [x0, y, z0], [x1, y, z1], R);
  // el comedor, además, cruzado por el aire
  guirnalda(zona('comedor'), [-9.7, 3.25, -9.6], [11.7, 3.25, 1.6], R, { cae: 0.3, vano: 3.4 });
  // el abeto del escenario y lo que hay debajo
  const S = zona('escenario'),
    { x, z } = ABETO;
  arbol(S, x, z, 2.9, R, { ry: 0.4 });
  const CL = ['#6a1014', '#1e3a26', '#7a6a48', '#2a3454'];
  for (const [i, [a, b, w, h, o]] of [
    [-0.95, 0.25, 0.42, 0.34, { ry: 0.3 }],
    [-0.8, -0.45, 0.3, 0.24, { ry: 1.1 }],
    [-0.35, 0.85, 0.5, 0.28, { ry: -0.35, sangre: true }],
    [0.35, 0.8, 0.28, 0.4, { ry: 0.7 }],
    [-1.35, -0.1, 0.24, 0.2, { ry: 0.2 }],
    [-0.95, 0.95, 0.34, 0.3, { ry: 0.9, abierto: true, sangre: true }],
  ].entries())
    regalo(S, x + a, z + b, w, h, CL[i % 4], ['#b8902c', '#c8bca8'][i % 2], R, o);
  // regalos sueltos por las salas
  for (const [s, a, b, w, h, o] of [
    ['oficina', -3.2, 12.2, 0.3, 0.24, { ry: 0.5, sangre: true }],
    ['pasI', -4.7, 11.4, 0.34, 0.3, { ry: 0.3 }],
    ['pasD', 7.4, 12.9, 0.3, 0.3, { ry: 1 }],
    ['cocina', 9.2, 10.4, 0.36, 0.26, { ry: 0.2, abierto: true, sangre: true }],
    ['rincon', -13.2, 1.2, 0.4, 0.3, { ry: 0.6 }],
    ['camerinos', -14, -15.3, 0.3, 0.36, { ry: 0.2 }],
    ['almacen', 13.4, -4.2, 0.44, 0.36, { ry: 0.8, abierto: true }],
    ['trasero', 5.4, -16.7, 0.36, 0.28, { ry: 0.1, sangre: true }],
  ])
    regalo(zona(s), a, b, w, h, CL[floor(R() * 4)], '#b8902c', R, o);
  // coronas sobre las puertas y calcetines tras el sofá
  for (const [s, a, b, yy, ry, r] of [
    ['pasI', -7.82, 8.4, 2.05, PI / 2, 0.3],
    ['pasD', 7.82, 10.2, 2.05, -PI / 2, 0.3],
    ['comedor', 11.82, -8.2, 2, -PI / 2, 0.36],
    ['rincon', -19.8, 0.1, 2, PI / 2, 0.34],
    ['camerinos', -17.4, -15.82, 2, 0, 0.3],
    ['trasero', -8.6, -16.18, 2, PI, 0.3],
  ])
    zona(s).en(a, yy, b, ry, () => corona(zona(s), R, r));
  zona('comedor').en(0, 0, 1.86, PI, () => {
    const P = zona('comedor');
    palo(P, [-2, 1.72, 0.06], [2, 1.72, 0.06], 0.02, T.metal, '#5a4a30');
    for (let i = 0; i < 6; i++) calcetin(P, -1.75 + i * 0.7, 1.7, R, i);
  });
  // la nieve entra por el techo roto
  for (const [a, b, r] of HUECOS_TECHO) monton(zona(a === -6 ? 'pasI' : a === 1 ? 'comedor' : 'trasero'), a, b, r * 1.7, R, 9);
  E.s.add(nevada(E.U, HUECOS_TECHO, 3.35));
  const c = cartel('FELIZ NAVIDAD', 5.4);
  c.position.set(1, 3.0, -9.72);
  E.s.add(c);
  // resplandor del abeto: tiñe la sala sin gastar un foco
  const h = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: halo(),
      color: '#ff8a3a',
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.16,
    }),
  );
  h.scale.setScalar(5);
  h.position.set(x, 1.5, z);
  E.s.add(h);
}
let HALO = null;
const halo = () => {
  if (HALO) return HALO;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.4, 'rgba(255,255,255,.3)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return (HALO = new THREE.CanvasTexture(c));
};
// ---------- la pizzería de varios ----------
// Todo va por encima de las cabezas o pegado a la pared: no estorba ni cambia las reglas
export function decoraSalas(P, zonas, MURO, ALTO, POZO, R) {
  for (const z of zonas) {
    const a = MURO - 0.45,
      y = ALTO - 1.15;
    for (const [x0, z0, x1, z1] of [
      [-a, -a, a, -a],
      [a, -a, a, a],
      [a, a, -a, a],
      [-a, a, -a, -a],
    ])
      guirnalda(P, [z.x + x0, y, z.z + z0], [z.x + x1, y, z.z + z1], R, { paso: 0.95, cae: 0.5, r: 0.11, vano: 5.4, ex: 0.85 });
    if (z.x === 0 && z.z === 0) continue; // en el pozo no se cuelga nada: tapaba la vista
    for (let i = 0; i < 5; i++) {
      // bolas y regalos colgados del techo
      const x = z.x + (R() - 0.5) * 26,
        w = z.z + (R() - 0.5) * 26,
        l = 0.7 + R() * 1.1,
        c = ['#3c0a08', '#44340c', '#0e2214', '#26282c'][floor(R() * 4)];
      P.cil(x, ALTO - l, w, 0.012, l, T.goma, '#0c0c0c', { n: 4 });
      if (i % 2) P.esf(x, ALTO - l - 0.34, w, 0.36, T.metal, c, { n: 18, n2: 12 });
      else regalo(P, x, w, 0.6, 0.5, c, '#b8902c', R, { y: ALTO - l - 0.5, ry: R() * 3 });
    }
    for (const s of [-1, 1]) P.en(z.x + s * 6.4, 4.1, z.z - s * (MURO - 0.2), s > 0 ? 0 : PI, () => corona(P, R, 0.8));
  }
}
// ---------- los animatrónicos ----------
let MAT = null;
const material = () => {
  if (MAT) return MAT;
  const U = { uT: { value: 0 }, uV: { value: 0 }, uNieve: { value: 0 }, uMojado: { value: 0.1 } };
  MAT = materialEscena(U);
  MAT.U = U;
  return MAT;
};
const late = (o) => {
  o.frustumCulled = false;
  o.onBeforeRender = () => (MAT.U.uT.value = (performance.now() / 1000) % 1000);
  o.name = 'navidad';
  return o;
};
const gorro = (R) => {
  const P = new Piezas(),
    g = new THREE.CylinderGeometry(0.012, 0.2, 0.46, 20, 10, true),
    p = g.attributes.position;
  g.translate(0, 0.23, 0);
  // la punta cae hacia un lado y la tela hace bolsas
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i) / 0.46,
      a = Math.atan2(p.getZ(i), p.getX(i)),
      k = 1 + 0.09 * sin(a * 5 + u * 9) * (1 - u);
    p.setXYZ(i, p.getX(i) * k + u * u * 0.3, p.getY(i) - u ** 3 * 0.3, p.getZ(i) * k + u * u * 0.05);
  }
  g.computeVertexNormals();
  P.mete(g, 0, 0, 0, T.tela, '#7c0f14');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2;
    P.esf(cos(a) * 0.195, 0.01 + 0.008 * sin(i * 3), sin(a) * 0.195, 0.05, T.felpa, i % 5 === 2 ? '#5a1410' : '#b8ac98', {
      ico: 2,
      k: R(),
      s: [1, 0.95, 1],
    });
  }
  P.esf(0.32, 0.12, 0.05, 0.062, T.felpa, '#b8ac98', { ico: 2 });
  for (let i = 0; i < 4; i++)
    P.caja(0.03 + i * 0.012, 0.09 + i * 0.03, 0.172 - i * 0.012, 0.045, 0.006, 0.008, T.liso, '#16100c', { rz: i % 2 ? 0.6 : -0.6, r: 0 });
  return P;
};
const cuernos = (R) => {
  // astas de reno de verdad, atadas con alambre
  const P = new Piezas();
  for (const s of [-1, 1]) {
    const L = [
      [0.1, 0, 0],
      [0.19, 0.15, -0.03],
      [0.27, 0.32, -0.02],
      [0.25, 0.48, 0.05],
    ].map(([x, y, z]) => [x * s, y, z]);
    for (let i = 0; i < 3; i++) palo(P, L[i], L[i + 1], 0.022 - i * 0.004, T.corteza, '#6a5238', { n: 7, r2: 0.018 - i * 0.004 });
    for (const [i, d] of [
      [1, [0.02, 0.13, 0.12]],
      [2, [0.13, 0.1, 0.03]],
      [2, [-0.07, 0.12, 0.06]],
    ])
      palo(P, L[i], [L[i][0] + d[0] * s, L[i][1] + d[1], L[i][2] + d[2]], 0.014, T.corteza, '#7a6244', { n: 6, r2: 0.004 });
    P.toro(0.1 * s, 0.02, 0, 0.04, 0.01, T.metal, '#5a4030', { rx: PI / 2, n: 12 });
    bombilla(P, L[2][0], L[2][1] - 0.05, 0.04, s > 0 ? 0 : 2, R, 0.02);
  }
  return P;
};
// dónde va cada cosa en la cabeza de cada uno: x, y, z, escala, giro
const CABEZA = {
  bruno: null,
  tima: ['g', 0.03, 0.4, 0.0, 1.02, [-0.12, 0.2, -0.16]],
  otto: ['g', -0.03, 0.47, -0.02, 1.32, [-0.1, 3.0, 0.12]],
  tiko: ['c', 0, 0.42, -0.02, 1.15, [-0.1, 0, 0]],
};
const NARIZ = { tiko: [0, 0.1, 0.62] };
export function viste(c) {
  const R = seededRng(c.kind.length * 77 + c.kind.charCodeAt(1)),
    m = material(),
    q = CABEZA[c.kind];
  if (q) {
    const o = late((q[0] === 'g' ? gorro(R) : cuernos(R)).malla(m));
    o.position.set(q[1], q[2], q[3]);
    o.scale.setScalar(q[4]);
    o.rotation.set(...q[5]);
    c.bones.head.add(o);
  }
  // una ristra de luces enredada al cuerpo: se busca la piel con rayos desde fuera
  if (c.kind === 'otto' || c.kind === 'tima') return;
  const b = c.bones.body,
    P = new Piezas(),
    ms = [];
  b.updateMatrixWorld(true);
  b.traverse((o) => o.isMesh && o.name !== 'pelo' && !o.isInstancedMesh && ms.push(o));
  const propios = ms.filter((o) => {
    for (let p = o; p; p = p.parent) {
      if (p === b) return true;
      if (Object.values(c.bones).includes(p)) return false;
    }
    return false;
  });
  const B = new THREE.Box3();
  for (const o of propios) B.expandByObject(o);
  if (B.isEmpty()) return;
  const inv = b.matrixWorld.clone().invert(),
    ce = B.getCenter(V()),
    al = B.max.y - B.min.y,
    ray = new THREE.Raycaster(),
    L = [];
  for (let i = 0; i <= 44; i++) {
    const u = i / 44,
      a = u * PI * 2 * 2.4 + 0.5,
      h = B.min.y + al * (0.2 + u * 0.62 + 0.05 * sin(i * 1.3)),
      d = V(sin(a), 0, cos(a));
    ray.set(V(ce.x, h, ce.z).addScaledVector(d, 2), d.clone().negate());
    const t = ray.intersectObjects(propios, false)[0];
    if (t && t.distance < 2) L.push(t.point.addScaledVector(d, 0.018).applyMatrix4(inv));
  }
  if (L.length < 8) return;
  P.mete(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 120, 0.007, 4), 0, 0, 0, T.goma, '#0e1a10');
  L.forEach((p, i) => i % 2 || bombilla(P, p.x, p.y, p.z, i / 2, R, 0.02, 1.6));
  b.add(late(P.malla(m)));
}
export const conAdornos = (c, on) => c.root.traverse((o) => o.name === 'navidad' && (o.visible = on));
// ---------- escenario del menú y oficina ----------
export function sala(k) {
  const P = new Piezas(),
    R = seededRng(25);
  if (k === 'stage') {
    guirnalda(P, [-3.6, 2.95, -4.75], [3.6, 2.95, -4.75], R, { cae: 0.24, vano: 1.8, paso: 0.26, r: 0.03 });
    arbol(P, -0.74, -4.72, 2.1, R, { y: 0.45 });
    for (const [i, [x, z, w, h, o]] of [
      [1.75, -3.7, 0.34, 0.28, { ry: 0.3, sangre: true }],
      [2.25, -3.5, 0.26, 0.34, { ry: 0.9 }],
      [-0.75, -3.05, 0.3, 0.24, { ry: 0.5, abierto: true, sangre: true }],
    ].entries())
      regalo(P, x, z, w, h, ['#6a1014', '#1e3a26', '#2a3454'][i], '#b8902c', R, { ...o, y: 0.45 });
  } else if (k === 'office') {
    guirnalda(P, [-1.7, 2.12, -1.75], [1.7, 2.12, -1.75], R, { cae: 0.1, vano: 0.85, paso: 0.15, r: 0.017 });
    arbol(P, -1.12, -1.3, 0.46, R, { y: 0.8 });
  } else return null;
  return late(P.malla(material()));
}

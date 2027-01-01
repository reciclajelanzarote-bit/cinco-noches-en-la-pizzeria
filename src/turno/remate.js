// Cada muerte es una escena distinta, con su cámara y su coreografía. m: segundos desde el grito; el segundo acto empieza en ACTO.
// Bruno te levanta con una mano, te lanza contra el suelo y vuelve a por ti a la carga; Tima te cuelga cabeza abajo como a una presa,
// muerde doblada sobre ti y te aparta de un revés; Otto te gira el cuello a tirones hasta dar la vuelta entera; Tiko te tumba, te arrastra y te traga.
const { min, max, sin, exp, PI } = Math;
export const ACTO = 0.85, // segundos desde el grito
  LARGO = 3.7;
const sua = (a) => ((a = max(0, min(1, a))), a * a * (3 - 2 * a));
const mez = (a, b, k) => a + (b - a) * k;
// Devuelve, para ese instante:
//   y: altura de los ojos · d: distancia al muñeco · orb: vuelta alrededor de él (libre: hacia el lado con más sitio)
//   ax, ay: a qué parte mira, desde la cabeza · gy: giro de cuello · rol · baja: lo que se agacha · av: lo que avanza hacia ti
//   cu: giro de su cuerpo respecto a ti · va: arrastre · negro: corte a negro · contra: luz a su espalda
export function remate(who, m, y) {
  const t = m - ACTO,
    r = { y, d: 1.1, orb: 0, libre: 0, ax: 0, ay: 0.12, gy: 0, rol: 0, baja: 0, av: 0, cu: 0, va: 0, negro: 0, contra: 0 };
  r.contra = sua(m / 0.5);
  if (who === 'bruno') {
    // cara a cara, los pies ya no tocan el suelo; dos sacudidas de lado a lado y al suelo, lejos; y entonces vuelve corriendo
    const al = sua((m - 0.1) / 0.75),
      g = sua((t - 1.0) / 0.3), // te lanza
      ca = sua((t - 1.72) / 0.5), // carga
      sac = al * (1 - g);
    r.y = mez(y, 2.62, al) + sin(m * 23) * 0.015 * sac;
    r.y = mez(r.y, 0.36, g ** 1.6) + 0.12 * g * exp(-max(0, t - 1.3) * 8) * Math.abs(sin((t - 1.3) * 16));
    r.d = mez(mez(1.05, 1.32, al), 2.5, g);
    r.orb = 0.42 * sin(m * 5.4) * sac;
    r.libre = sua((t - 0.2) / 1.0);
    r.ax = 0.16 * sin(m * 5.4 + 0.8) * sac;
    r.ay = mez(0.05, -0.16, g) + 0.18 * ca; // cae sin perderle la cara: entero en el cuadro
    const cae = exp(-(((t - 1.18) / 0.22) ** 2)); // a media caída se te viene encima: un paso atrás para que quepa
    r.d += 0.35 * cae;
    r.ay += 0.13 * cae;
    r.rol = 0.14 * sin(m * 5.4) * sac + mez(0, 0.42, g) + 0.16 * exp(-max(0, t - 1.3) * 5) * g * sin(t * 21);
    r.av = 1.3 * ca;
    r.d += 0.12 * ca; // al final la boca cabe entera
    r.ay = mez(r.ay, 0.02, sua((t - 2.1) / 0.15));
    r.negro = sua((t - 2.34) / 0.05);
  } else if (who === 'tima') {
    // el primer tirón ya te pone de lado; luego te balancea, ladeado, delante de su cara (derecho, para que se le lea)
    const k0 = sua(m / 0.22),
      k = sua((t + 0.1) / 0.42),
      col = k * (1 - sua((t - 2.05) / 0.12)),
      mu = [1.2, 1.5, 1.8].reduce((s, c) => s + exp(-(((t - c) / 0.085) ** 2)), 0),
      s = sua((t - 2.06) / 0.24);
    r.y = mez(mez(y, 1.72, k0), 1.78, k) + 0.05 * sin(m * 17) * k0 * (1 - k) + sin(t * 3.4) * 0.07 * col;
    r.d = mez(mez(1.08, 1.0 + 0.1 * sin(m * 14) * k0, k0), 1.62, k) - 0.45 * mu;
    r.orb = 0.5 * sin(t * 3.4) * col * sua(t / 0.5);
    r.rol = -0.75 * k0 * (1 - k) + 0.22 * sin(m * 19) * k0 * (1 - k) + 0.4 * k + 0.14 * sin(t * 3.4 + 0.6) * col;
    r.ay = mez(0.12, -0.12, k) + 0.22 * mu;
    r.libre = k;
    r.y = mez(r.y, 0.24, s * s);
    r.d = mez(r.d, 1.75, s);
    r.rol = mez(r.rol, 0.7, s);
    r.ay = mez(r.ay, 0.05, s);
    r.baja = 0.85 * sua((t - 2.32) / 0.3); // se agacha a mirarte
    r.negro = sua((t - 2.4) / 0.05);
  } else if (who === 'otto') {
    // te rodea la cara despacio y te gira la cabeza: un poco, más, y la vuelta entera
    const c = sua((t - 1.5) / 0.45),
      v = sua((t - 1.1) / 0.24);
    r.d = mez(1.3, 1.36, sua(m / 0.6)) - 0.12 * c;
    r.orb = 0.5 * sua(m / 0.85) - 0.9 * sua((t - 0.55) / 0.09) * (1 - c);
    r.gy = 0.16 * sua(t / 0.06) + 0.06 * sua((t - 0.5) / 0.05) - 0.5 * sua((t - 0.55) / 0.06) + 0.28 * v; // sin echarlo al borde
    r.rol = -0.38 * sua(t / 0.07) + 0.85 * sua((t - 0.55) / 0.07) - 1.35 * v + 0.55 * c + 2 * PI * v; // la vuelta entera, sin perderlo de vista
    r.ax = 0.06 * c;
    r.libre = c;
    r.y = mez(y, 0.72, c * c);
    r.ay = mez(0.12, 0.02, c);
    r.baja = 0.6 * sua((t - 1.75) / 0.4); // se posa encima, de medio lado, con la cara vuelta hacia ti
    r.cu = 0.8 * sua((t - 1.35) / 0.4);
    r.negro = sua((t - 2.22) / 0.05);
  } else if (who === 'quinto') {
    // te alza despacio hasta su cara, se le ladea la cabeza a golpes y abre la boca hasta que no hay otra cosa
    const al = sua((m - 0.2) / 1.0),
      tir = [0.25, 0.85, 1.35].reduce((s, c) => s + sua((t - c) / 0.07), 0),
      lado = sua((t - 0.85) / 0.08),
      en = sua((t - 1.85) / 0.4);
    r.y = mez(y, 2.3, al) + sin(m * 41) * 0.008 * al - 0.18 * en;
    r.d = mez(1.6, 1.3, al) - 0.09 * tir;
    r.d = mez(r.d, 0.82, en * en);
    r.rol = 0.2 * tir * (tir < 2 ? 1 : -0.4) * (1 - en) + sin(m * 67) * 0.012;
    r.ay = 0.3 - 0.16 * en; // la cara queda por encima del gozne del cuello
    // con cada golpe de su cuello, te cambia de sitio: ya no es siempre el mismo plano
    r.orb = (0.28 * sua((t - 0.25) / 0.08) - 0.56 * lado + 0.28 * sua((t - 1.35) / 0.08)) * (1 - en);
    r.negro = sua((t - 2.32) / 0.06);
  } else if (who === 'tiko') {
    // del golpe ya estás en el suelo; te lleva a rastras por los pies, se vuelve y la boca lo ocupa todo
    const c = sua((m - 0.42) / 0.2),
      p = max(0, sin(t * 8)),
      ar = sua((t - 0.1) / 0.2) * (1 - sua((t - 1.5) / 0.15)),
      l = sua((t - 1.55) / 0.35),
      b = sua((t - 1.98) / 0.1);
    r.y = mez(y, 0.34, c) + 0.06 * exp(-max(0, m - 0.62) * 7) * sin(m * 30) * c + 0.04 * p * ar;
    r.libre = c;
    r.d = mez(1.1, 1.7, c) + 0.18 * p * ar;
    r.d = mez(r.d, 1.35, l) - 0.14 * b;
    r.orb = 0.2 * sin(t * 4) * ar;
    r.rol = 0.2 * c * (1 - l) + 0.1 * sin(t * 8) * ar;
    r.ay = mez(0.1, -0.3, c * (1 - l)) - 0.1 * l + 0.24 * b; // el mordisco, centrado
    r.va = 1.7 * ar * (0.35 + 0.65 * p);
    r.baja = 0.92 * l;
    r.negro = sua((t - 2.3) / 0.06);
  }
  return r;
}
// La quinta muerte, que puede tocarte con cualquiera: se le pelan los cables con las manos encima de ti.
// Te sacude pegado a él, se funde, os apagáis los dos; y en lo oscuro se le vuelven a encender los ojos
export const CORTE = 2.0; // cuándo se corta la corriente, desde el acto
export function descarga(who, m, y) {
  const t = m - ACTO,
    r = {
      y,
      d: 1.1,
      orb: 0,
      libre: 0,
      ax: 0,
      ay: 0.12,
      gy: 0,
      rol: 0,
      baja: 0,
      av: 0,
      cu: 0,
      va: 0,
      negro: 0,
      contra: sua(m / 0.5),
      luz: 0,
    },
    k = sua((m - 0.25) / 0.3),
    on = t < CORTE ? sua((t + 0.12) / 0.08) : 0,
    te = sin(m * 97) * 0.6 + sin(m * 61) * 0.4,
    c = sua((t - CORTE - 0.05) / 0.34);
  r.luz = on;
  // con cada sacudida grande te cambia de sitio: primero a un lado, luego al otro y al final nariz con nariz
  const s1 = sua((t - 0.68) / 0.07),
    s2 = sua((t - 1.28) / 0.07);
  r.d = mez(who === 'otto' ? 1.4 : 1.12, who === 'otto' ? 1.5 : 1.32, k) + 0.03 * te * on + 0.8 * sua((t - CORTE + 0.02) / 0.2) - 0.3 * s2 * on;
  r.orb = (0.34 * s1 - 0.62 * s2 + 0.08 * sin(t * 2.2) + 0.02 * te) * on;
  r.libre = c;
  r.y = mez(y + 0.16 * k + 0.022 * sin(m * 83) * on, 0.36, c * c);
  r.rol = (0.07 * te + 0.1 * sin(t * 6.3) + 0.22 * s1 - 0.46 * s2) * on + 0.5 * c + 0.1 * exp(-max(0, t - 2.4) * 6) * c * sin(t * 26);
  r.ay = 0.02 + 0.03 * te * on;
  r.baja = 0.5 * c;
  r.contra *= 1 - 0.75 * c;
  r.negro = sua((t - 2.76) / 0.05);
  return r;
}
// Golpes que se oyen y se notan: [segundos desde el acto, sonido, tono, sacudida]
export const GOLPES = {
  descarga: [
    [-0.12, 'descarga', 1, 0.9],
    [0.7, 'crujido2', 0.8, 0.6],
    [1.3, 'chispa', 0.8, 0.7],
    [2.0, 'apagon', 1.3, 0.8],
    [2.36, 'puerta_cierra', 0.6, 1.2],
    [2.6, 'chispa', 1.4, 0.4],
  ],
  bruno: [
    [0.02, 'crujido1', 0.7, 0.4],
    [0.5, 'crujido2', 0.6, 0.5],
    [1.02, 'respira', 0.5, 0.6],
    [1.3, 'puerta_cierra', 0.5, 1.6],
    [1.32, 'carne', 0.7, 0],
    [1.76, 'puerta_cierra', 0.8, 0.5],
    [1.92, 'puerta_cierra', 0.72, 0.7],
    [2.08, 'puerta_cierra', 0.65, 0.9],
    [2.24, 'crujido4', 0.5, 1.6],
    [2.26, 'carne', 0.55, 0],
  ],
  tima: [
    [0.02, 'crujido5', 1.3, 0.8],
    [0.4, 'puerta_cierra', 0.9, 0.6],
    [1.2, 'carne', 1.2, 0.8],
    [1.5, 'carne', 1.05, 0.8],
    [1.8, 'carne', 0.9, 1],
    [2.3, 'puerta_cierra', 0.55, 1.5],
    [2.42, 'carne', 0.7, 1],
  ],
  otto: [
    [0.02, 'crujido4', 0.8, 0.7],
    [0.56, 'crujido2', 0.7, 0.8],
    [1.16, 'crujido4', 0.5, 1.3],
    [1.95, 'puerta_cierra', 0.7, 0.7],
    [2.24, 'crujido4', 0.45, 1],
  ],
  quinto: [
    [0.02, 'crujido4', 0.55, 0.6],
    [0.25, 'crujido2', 1.5, 0.5],
    [0.85, 'crujido2', 1.2, 0.7],
    [1.35, 'crujido2', 0.9, 0.9],
    [1.9, 'respira', 0.35, 0.5],
    [2.24, 'puerta_cierra', 0.45, 1.7],
    [2.28, 'carne', 0.6, 0],
  ],
  tiko: [
    [-0.25, 'puerta_cierra', 0.7, 1.3],
    [0.75, 'crujido1', 0.9, 0.3],
    [1.5, 'crujido5', 0.9, 0.3],
    [2.02, 'crujido4', 0.5, 1.4],
    [2.04, 'carne', 0.6, 0],
  ],
};

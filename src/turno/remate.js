// El segundo acto de cada muerte: después del grito, cada cual te hace una cosa distinta.
// Bruno te levanta por el cuello y te estampa; Tima te cuelga cabeza abajo; Otto te gira el cuello a tirones;
// Tiko te tira al suelo y te arrastra antes de tragarte.
const { min, max, sin, exp } = Math;
export const ACTO = 0.85, // segundos desde el grito
  LARGO = 3.7;
const sua = (a) => ((a = max(0, min(1, a))), a * a * (3 - 2 * a));
// m: segundos desde el grito. Devuelve altura de los ojos, giro de la cabeza, desplazamiento y golpes en ese instante
export function remate(who, m, y) {
  const t = m - ACTO,
    r = { y, rol: 0, va: 0, traga: 0, cara: 0, baja: 0 };
  if (t < 0) return r;
  if (who === 'bruno') {
    const g = sua((t - 1.25) / 0.17);
    r.y =
      y +
      0.62 * sua(t / 0.45) * (1 - g) +
      sin(t * 23) * 0.012 * (1 - g) +
      (0.24 - y) * g +
      0.1 * g * exp(-(t - 1.42) * 9) * sin((t - 1.42) * 26);
    r.rol = 0.06 * sin(t * 9) * (1 - g) + 0.55 * g;
    // se agacha hasta ponerte la cara encima y te remata de un cabezazo
    r.baja = 1.05 * sua((t - 1.75) / 0.35) - 0.35 * sua((t - 2.2) / 0.12) + 0.55 * sua((t - 2.36) / 0.08);
    r.rol += 0.5 * sua((t - 2.4) / 0.1);
  } else if (who === 'tima') {
    const k = sua(t / 0.38);
    r.y = y + (1.35 - y) * k + sin(t * 3.1) * 0.05 * k;
    r.rol = 2.95 * k + sin(t * 3.1 + 0.6) * 0.16 * k * exp(-t * 0.4);
    // te sube de un tirón hasta su boca, muerde tres veces y te suelta de cabeza
    r.cara = sua((t - 1.05) / 0.16) * (1 - sua((t - 2.1) / 0.1));
    r.y += 0.34 * r.cara + (t > 1.2 && t < 2.1 ? 0.07 * sin(t * 21) : 0);
    const s = sua((t - 2.12) / 0.26);
    r.y += (0.2 - r.y) * s * s;
    r.rol += 1.25 * s;
  } else if (who === 'otto') {
    // tres tirones, cada uno más allá de lo que da un cuello
    r.rol = -0.55 * sua(t / 0.07) - 0.65 * sua((t - 0.55) / 0.07) - 0.95 * sua((t - 1.15) / 0.06);
    const c = sua((t - 1.6) / 0.5);
    r.y = y + (0.42 - y) * c * c;
    r.baja = 0.95 * sua((t - 1.8) / 0.5); // te sigue hasta el suelo
  } else if (who === 'tiko') {
    const c = sua(t / 0.2);
    r.y = y + (0.3 - y) * c + 0.05 * exp(-max(0, t - 0.2) * 7) * sin(t * 30) + (t > 0.35 ? Math.abs(sin(t * 8)) * 0.035 : 0);
    r.rol = 0.24 * c + sin(t * 8) * 0.07 * c;
    r.va = t > 0.35 && t < 1.75 ? 1.5 * (0.45 + 0.55 * max(0, sin(t * 8))) : 0; // a tirones
    r.traga = sua((t - 1.75) / 0.4);
    r.baja = 1.08 * r.traga; // la boca baja hasta taparlo todo
  }
  return r;
}
// Golpes que se oyen y se notan: [segundos desde el acto, sonido, tono, sacudida]
export const GOLPES = {
  bruno: [
    [0.02, 'crujido1', 0.7, 0.4],
    [1.4, 'puerta_cierra', 0.55, 1.5],
    [1.42, 'carne', 0.7, 0],
    [1.8, 'respira', 0.5, 0.2],
    [2.38, 'crujido4', 0.6, 1.6],
  ],
  tima: [
    [0.02, 'crujido5', 1.3, 0.8],
    [0.4, 'puerta_cierra', 0.9, 0.6],
    [1.2, 'carne', 1.2, 0.8],
    [1.5, 'carne', 1.05, 0.8],
    [1.8, 'carne', 0.9, 1],
    [2.36, 'puerta_cierra', 0.55, 1.5],
  ],
  otto: [
    [0.02, 'crujido4', 0.8, 0.7],
    [0.56, 'crujido2', 0.7, 0.8],
    [1.16, 'crujido4', 0.5, 1.3],
    [2, 'puerta_cierra', 0.7, 0.5],
  ],
  tiko: [
    [0.18, 'puerta_cierra', 0.7, 1.2],
    [0.75, 'crujido1', 0.9, 0.3],
    [1.5, 'crujido5', 0.9, 0.3],
    [1.95, 'carne', 0.6, 1],
  ],
};

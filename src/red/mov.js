// Cómo se mueve un cuerpo por el recinto. Lo usan la pantalla de cada persona y los automáticos del servidor.
import { choca, suelo, enAgua, techo } from './mapa.js';
export const RADIO = 0.42,
  ALTO = 1.7,
  G = 23,
  ANDA = 6.4,
  CORRE = 8.8,
  SALTO = 8.6;
export const cuerpo = (x = 0, y = 0, z = 0) => ({
  x,
  y,
  z,
  vx: 0,
  vy: 0,
  vz: 0,
  r: 0,
  suelo: true,
  caido: 0,
  lanza: 0,
  lanzaCd: 0,
  aguante: 1,
  coyote: 0,
  vuela: 0,
});
// e: {dx, dz} dirección querida en el mundo (0 a 1), corre, salta (recién pulsado), lanza (recién pulsado), k multiplicador, ks de salto
export function mueve(M, p, e, dt) {
  const k = e.k ?? 1,
    n = Math.hypot(e.dx, e.dz),
    agua = enAgua(M, p.x, p.z, p.y);
  p.agua = agua;
  p.caido = Math.max(0, p.caido - dt);
  p.lanzaCd = Math.max(0, p.lanzaCd - dt);
  p.coyote = p.suelo ? 0.11 : Math.max(0, p.coyote - dt);
  const libre = !p.caido && !p.lanza,
    corre = e.corre && n > 0.3 && p.aguante > 0.02 && !p.cansado;
  p.aguante = Math.min(1, Math.max(0, p.aguante + (corre && p.suelo ? -dt / 5.5 : dt / 3.2)));
  if (p.aguante <= 0.02) p.cansado = true;
  else if (p.aguante > 0.35) p.cansado = false;
  p.corre = corre;
  if (libre) {
    const v = (corre ? CORRE : ANDA) * k * (agua ? 0.55 : 1),
      a = 1 - Math.exp(-(p.suelo ? (n > 0.05 ? 11 : 14) : 3.2) * dt),
      m = n > 1 ? 1 / n : 1;
    if (p.vuela > 0)
      p.vuela -= dt; // recién empujado: manda el golpe
    else {
      p.vx += (e.dx * m * v - p.vx) * a;
      p.vz += (e.dz * m * v - p.vz) * a;
    }
    if (n > 0.1) {
      const q = Math.atan2(e.dx, e.dz) - p.r;
      p.r += Math.atan2(Math.sin(q), Math.cos(q)) * (1 - Math.exp(-13 * dt));
    }
    if (e.salta && p.coyote > 0) {
      p.vy = SALTO * (e.ks ?? 1) * (agua ? 0.8 : 1);
      p.suelo = false;
      p.coyote = 0;
      p.salto = 1;
    } else if (e.lanza && !p.lanzaCd && k > 0.05) {
      const s = Math.max(9.5, Math.hypot(p.vx, p.vz) * 1.18);
      p.vx = Math.sin(p.r) * s;
      p.vz = Math.cos(p.r) * s;
      p.vy = Math.max(p.vy, 4.2);
      p.suelo = false;
      p.lanza = 0.01;
      p.lanzaCd = 1.3;
    }
  } else if (p.suelo) {
    const a = Math.exp(-(p.caido ? 4 : 5.5) * dt);
    p.vx *= a;
    p.vz *= a;
  }
  if (p.lanza) {
    p.lanza += dt;
    if (p.suelo && p.lanza > 0.55) p.lanza = 0;
  }
  // en trozos cortos para no atravesar nada al ir deprisa
  const t = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vy, p.vz) * dt) / 0.3)),
    h = dt / t;
  for (let i = 0; i < t; i++) {
    p.vy -= G * h;
    p.x += p.vx * h;
    p.z += p.vz * h;
    p.y += p.vy * h;
    const te = techo(p.x, p.z) - ALTO;
    if (p.y > te && p.vy > 0) ((p.y = te), (p.vy = 0)); // cabezazo
    const c = choca(M, p, RADIO, ALTO);
    if (c) {
      const d = p.vx * c[0] + p.vz * c[1];
      if (d < 0) {
        const r = p.vuela > 0 || p.lanza ? 1.35 : 1;
        p.vx -= d * c[0] * r;
        p.vz -= d * c[1] * r;
      }
    }
    const s = suelo(M, p.x, p.z, p.y);
    if (p.vy <= 0 && p.y <= s + (p.suelo ? 0.32 : 0)) {
      p.golpe = p.suelo ? 0 : -p.vy;
      p.y = s;
      p.vy = 0;
      p.suelo = true;
    } else p.suelo = false;
  }
  for (const m of M.muelles)
    if (p.vy <= 0.1 && p.y - m.y < 0.35 && p.y >= m.y - 0.1 && Math.hypot(p.x - m.x, p.z - m.z) < 1.25) {
      p.vy = m.f;
      p.suelo = false;
      p.rebote = (p.rebote || 0) + 1;
      p.caido = p.lanza = 0;
    }
  return p;
}

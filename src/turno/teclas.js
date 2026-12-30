// Las teclas del modo libre: se guardan las que elige cada cual y el juego solo conoce las suyas.
export const PIE_T = { w: 'w', s: 's', a: 'a', d: 'd', e: 'e', f: 'f', g: 'g', c: 'c', m: 'm', z: 'z', x: 'x' };
export const PIE_N = {
  w: 'Avanzar',
  s: 'Retroceder',
  a: 'Izquierda',
  d: 'Derecha',
  e: 'Usar y esconderse',
  f: 'Linterna',
  g: 'Lanzar botella',
  c: 'Agacharse',
  m: 'Plano',
  z: 'Asomarte a la izquierda',
  x: 'Asomarte a la derecha',
};
export const pieOk = (t) => {
  const v = Object.keys(PIE_T).map((k) => t?.[k]);
  return v.every((x) => typeof x === 'string' && /^[a-zñ0]$/.test(x) && x !== 'p') && new Set(v).size === v.length;
};
// de la tecla pulsada a la que entiende el juego; una letra que ya no manda nada se queda muda
export const traduce = (t, k) => {
  for (const q in PIE_T) if ((t?.[q] ?? q) === k) return q;
  return k in PIE_T || k === 'q' ? (k === 'q' ? 'g' : '') : k;
};

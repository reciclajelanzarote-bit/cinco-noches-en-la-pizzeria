// Lo que aparece en tu taquilla al acabar una noche a pie. Se elige una cosa y se lleva puesta desde entonces.
export const TAQUILLA = {
  pila: {
    n: 'Pilas nuevas',
    d: 'La linterna gasta la mitad de energía.',
    c: 'Alguien ha arañado una cara en el envoltorio.',
    v: 'M8 3h8v3h2v15H6V6h2zM12 9v6M9 12h6',
  },
  suelas: {
    n: 'Suelas de fieltro',
    d: 'Tus pasos se oyen a menos distancia.',
    c: 'Son del uniforme de quien estuvo antes que tú.',
    v: 'M4 5h6v7l9 4v4H4zM4 17h15',
  },
  botella: {
    n: 'Botella de más',
    d: 'Empiezas cada noche con dos.',
    c: 'La etiqueta dice «para la cara, no para el suelo».',
    v: 'M10 2h4v5l3 4v11H7V11l3-4zM7 14h10',
  },
  pulmones: {
    n: 'Caramelos de menta',
    d: 'Escondido, aguantas la respiración mucho más.',
    c: 'Caducaron en 1993.',
    v: 'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M7 12L2 8v8zM17 12l5-4v8z',
  },
  fusible: {
    n: 'Fusible de cobre',
    d: 'La luz del local dura bastante más.',
    c: 'Está caliente, y llevaba horas ahí dentro.',
    v: 'M3 9h5v6H3zM16 9h5v6h-5zM8 12h8',
  },
  jabon: {
    n: 'Jabón de carbón',
    d: 'Tu olor se borra en la mitad de tiempo.',
    c: 'Tiko no lo soporta. O eso pone en la nota.',
    v: 'M4 10h16v9H4zM8 6h.1M12 4h.1M16 7h.1',
  },
  zapas: {
    n: 'Zapatillas gastadas',
    d: 'Corres más rato antes de ahogarte.',
    c: 'Los cordones están atados por fuera, como si se las hubieran quitado.',
    v: 'M3 8l5 1 4 4 9 2v4H3zM9 10l2-2M12 13l2-2',
  },
  pulsera: {
    n: 'La pulsera de Nela',
    d: 'Una vez por noche, quien te coja te suelta.',
    c: 'Es de talla de niña. Está tibia.',
    v: 'M12 4a8 8 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0',
  },
};
// tres de las que faltan, distintas según la noche; la pulsera no sale en la primera
export function ofrece(tiene, noche, R = Math.random) {
  const L = Object.keys(TAQUILLA).filter((k) => !tiene.includes(k) && (k !== 'pulsera' || noche > 2));
  for (let i = L.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L.slice(0, 3);
}

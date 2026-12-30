// Cuánta gente ha entrado al juego. Cada navegador avisa una sola vez (lo recuerda él mismo) y no manda ningún dato suyo.
const MARCA = 'noche_contada';
const lee = () => {
  try {
    return localStorage.getItem(MARCA);
  } catch {
    return 'no'; // modo privado: sin memoria se contaría en cada visita, así que solo mira
  }
};
let total = null,
  va = null;
const pide = async () => {
  const nueva = !lee();
  if (nueva)
    try {
      localStorage.setItem(MARCA, '1');
      if (!lee()) return null;
    } catch {
      return null;
    }
  try {
    const r = await fetch('/api/visitas', { method: nueva ? 'POST' : 'GET', cache: 'no-store' });
    if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) throw 0;
    return (await r.json()).n;
  } catch {
    if (nueva) localStorage.removeItem(MARCA); // no ha llegado: se cuenta la próxima vez
    return null;
  }
};
export const frase = (n) =>
  n === 1 ? '1 persona ha entrado al juego' : `${String(n).replace(/\B(?=(\d{3})+$)/g, '.')} personas han entrado al juego`;
export async function gente(el) {
  if (total == null) total = await (va ||= pide().finally(() => (va = null)));
  el.hidden = !(total > 0);
  if (total > 0) el.textContent = frase(total);
}

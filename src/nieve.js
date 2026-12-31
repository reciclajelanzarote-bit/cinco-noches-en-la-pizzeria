// Nieve del menú y el villancico que suena en él
export function nieva(menu) {
  if (menu.querySelector('.nieve')) return;
  const d = document.createElement('div');
  d.className = 'nieve';
  d.setAttribute('aria-hidden', 'true');
  // en el móvil, la mitad: cada copo es una capa más que mover encima del 3D
  for (let i = 0; i < (matchMedia('(pointer: coarse)').matches ? 20 : 46); i++) {
    const f = document.createElement('i'),
      r = Math.random;
    f.style.cssText = `left:${(r() * 100).toFixed(1)}%;--s:${(2 + r() * 5).toFixed(1)}px;--d:${(9 + r() * 14).toFixed(1)}s;--t:${(-r() * 22).toFixed(1)}s;--x:${((r() - 0.5) * 120).toFixed(0)}px;opacity:${(0.25 + r() * 0.5).toFixed(2)}`;
    d.append(f);
  }
  menu.prepend(d);
}
let q = null,
  t = 6;
export function tocaMenu(snd, on) {
  if (!on) {
    if (q) {
      try {
        q.stop();
      } catch {
        /* ya había acabado */
      }
      q = null;
      t = 4;
    }
    return;
  }
  if (q || --t > 0) return;
  q = snd.play('villancico', { g: 0.34 }) || null;
  if (q)
    q.onended = () => {
      q = null;
      t = 14;
    };
}

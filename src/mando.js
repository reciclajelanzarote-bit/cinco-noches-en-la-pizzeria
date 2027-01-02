// Mando de consola: gatillos para luces y puertas, cruceta para cámaras y menús.
export function mando(A) {
  const antes = {};
  let espera = 0;
  const visibles = () => {
    const d = document.querySelector('dialog[open]') || document;
    return [...d.querySelectorAll('button,input,select,a[href]')].filter(
      (e) =>
        !e.disabled && e.getClientRects().length && !e.closest('[hidden]') && e.checkVisibility?.({ opacityProperty: false }) !== false,
    );
  };
  const mueve = (dx, dy) => {
    // al elemento más cercano en esa dirección
    const a = document.activeElement,
      L = visibles();
    if (!L.length) return;
    if (!L.includes(a)) return L[0].focus();
    if (a.type === 'range' && dx) {
      a[dx > 0 ? 'stepUp' : 'stepDown']();
      a.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    const r = a.getBoundingClientRect(),
      cx = r.x + r.width / 2,
      cy = r.y + r.height / 2;
    let best = null,
      bd = 1e9;
    for (const e of L) {
      if (e === a) continue;
      const q = e.getBoundingClientRect(),
        x = q.x + q.width / 2 - cx,
        y = q.y + q.height / 2 - cy,
        al = x * dx + y * dy,
        la = Math.abs(x * dy) + Math.abs(y * dx);
      if (al < 6) continue;
      const s = al + la * 2.2;
      if (s < bd) {
        bd = s;
        best = e;
      }
    }
    best?.focus();
  };
  return function lee(dt) {
    const g = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected);
    if (!g || document.getElementById('cart')) return; // el juego antiguo lee el mando por su cuenta
    const b = (i) => !!g.buttons[i]?.pressed || (g.buttons[i]?.value || 0) > 0.5,
      sube = (i) => {
        const v = b(i),
          n = v && !antes[i];
        antes[i] = v;
        return n;
      };
    const P = Array.from({ length: 16 }, (_, i) => sube(i));
    if (P.some(Boolean)) A.despierta();
    espera -= dt;
    let dx = 0,
      dy = 0;
    const ax = g.axes[0] || 0,
      ay = g.axes[1] || 0;
    if (P[14]) dx = -1;
    else if (P[15]) dx = 1;
    else if (P[12]) dy = -1;
    else if (P[13]) dy = 1;
    if (A.jugando()) {
      if (P[9]) return A.pausa();
      if (P[4]) A.puerta('L');
      if (P[5]) A.puerta('R');
      if (P[6]) A.luz('L');
      if (P[7]) A.luz('R');
      if (P[0]) A.monitor();
      if (P[2]) A.senuelo();
      A.cuerda?.(b(2)); // mantenido en la cámara 8: da cuerda
      if (P[3]) A.arregla();
      if (P[1]) A.monitor(false);
      if (A.camaras()) {
        if (!dx && !dy && Math.abs(ax) > 0.6 && espera <= 0) {
          dx = Math.sign(ax);
          espera = 0.28;
        }
        if (dx || dy) A.camara(dx || dy);
      } else if (Math.abs(ax) > 0.18) A.mira(ax);
      return;
    }
    // la historia: la palanca mueve la luz, mantener el botón da cuerda y Start pausa
    const H = document.querySelector('#recuerdo:not([hidden])'),
      tecla = (t, k, en) => en.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true }));
    if (H && !document.querySelector('dialog[open]')) {
      if (P[9]) return tecla('keydown', 'Escape', document.body);
      const q = H.querySelector('.r-hacer');
      if (q && !H.querySelector('.r-pausa')) {
        if (b(0) !== !!antes.hace) {
          antes.hace = b(0);
          q.focus();
          tecla(b(0) ? 'keydown' : 'keyup', 'Enter', q);
        }
        if (b(0)) return;
      }
      if (H.classList.contains('busca')) {
        for (const [k, v] of [['ArrowLeft', ax < -0.3], ['ArrowRight', ax > 0.3], ['ArrowUp', ay < -0.3], ['ArrowDown', ay > 0.3]])
          if (v !== !!antes[k]) {
            antes[k] = v;
            tecla(v ? 'keydown' : 'keyup', k, document.body);
          }
        if (dx || dy) mueve(dx, dy);
        if (P[0]) document.activeElement?.click?.();
        return;
      }
    }
    if (!dx && !dy && espera <= 0 && Math.max(Math.abs(ax), Math.abs(ay)) > 0.6) {
      if (Math.abs(ax) > Math.abs(ay)) dx = Math.sign(ax);
      else dy = Math.sign(ay);
      espera = 0.22;
    }
    if (dx || dy) mueve(dx, dy);
    if (P[0]) document.activeElement?.click?.();
    if (P[1] || P[9]) {
      const d = document.querySelector('dialog[open]');
      if (d) d.close();
    }
  };
}

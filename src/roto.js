// Si el juego falla de verdad, que no se quede mudo: un aviso con salida. La partida ya está guardada en el navegador.
let ya = false;
const avisa = (m) => {
  // fallos sin importancia del propio navegador: sin permiso, sonido cortado o sin conexión
  if (
    ya ||
    !m ||
    /ResizeObserver|AbortError|NotAllowed|NetworkError|Failed to fetch|Load failed|play\(\)|pointer ?lock|Script error/i.test(m)
  )
    return;
  ya = true;
  const d = document.createElement('div'),
    b = document.createElement('button'),
    t = document.createElement('span');
  d.className = 'roto';
  d.setAttribute('role', 'alert');
  t.textContent = 'Algo ha fallado en el juego. Tus noches superadas están guardadas.';
  b.className = 'btn';
  b.type = 'button';
  b.textContent = 'Volver a cargar';
  b.onclick = () => location.reload();
  d.append(t, b);
  document.body.append(d);
  document.exitPointerLock?.();
};
addEventListener('error', (e) => e.error && avisa(String(e.error?.name + ' ' + e.error?.message)));
addEventListener('unhandledrejection', (e) => e.reason instanceof Error && avisa(e.reason.name + ' ' + e.reason.message));

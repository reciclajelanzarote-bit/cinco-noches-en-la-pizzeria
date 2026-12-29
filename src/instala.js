// Instalar el juego como aplicación, en móvil y en ordenador.
const $ = (id) => document.getElementById(id);
export const instalada = () =>
  ['fullscreen', 'standalone'].some((m) => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement) ||
  navigator.standalone === true;
export function pasos(ua = navigator.userAgent, tactil = navigator.maxTouchPoints > 1) {
  // para los navegadores que no dejan hacerlo con un botón
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && tactil))
    return [
      'Pulsa el botón Compartir del navegador (un cuadrado con una flecha hacia arriba).',
      'Elige «Añadir a pantalla de inicio».',
      'Abre el juego desde el icono nuevo: se ve a pantalla completa.',
    ];
  if (/Android/.test(ua))
    return [
      'Abre el menú del navegador (los tres puntos).',
      'Elige «Instalar aplicación» o «Añadir a pantalla de inicio».',
      'Abre el juego desde el icono nuevo: se ve a pantalla completa.',
    ];
  if (/Firefox/.test(ua))
    return [
      'Firefox no siempre permite instalar páginas en el ordenador.',
      'Abre esta dirección en Chrome, Edge o Safari y pulsa otra vez «Instalar».',
    ];
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua))
    return ['En la barra de menús, pulsa Archivo.', 'Elige «Añadir al Dock».', 'Abre el juego desde el Dock.'];
  return [
    'Busca el icono de instalar a la derecha de la barra de direcciones.',
    'Si no sale, abre el menú del navegador y elige «Instalar».',
    'Abre el juego desde el icono nuevo.',
  ];
}
export function instala({ toast }) {
  let listo = null;
  const b = $('m-instala'),
    ver = () => {
      b.hidden = instalada();
    };
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    listo = e;
    ver();
  });
  addEventListener('appinstalled', () => {
    listo = null;
    b.hidden = true;
    toast('Instalado. Ábrelo desde su icono.');
  });
  b.onclick = async () => {
    if (listo) {
      const e = listo;
      listo = null;
      e.prompt();
      await e.userChoice;
      return;
    }
    const no = !isSecureContext;
    $('in-msg').textContent = no
      ? 'Desde esta dirección no se puede instalar, porque no empieza por https. Ábrelo desde la dirección de internet del juego.'
      : '';
    $('in-pasos').replaceChildren(
      ...(no ? [] : pasos()).map((t) => {
        const l = document.createElement('li');
        l.textContent = t;
        return l;
      }),
    );
    $('d-instala').showModal();
  };
  matchMedia('(display-mode: standalone)').addEventListener?.('change', ver);
  ver();
  if ('serviceWorker' in navigator && isSecureContext)
    navigator.serviceWorker
      .register('sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then((r) => setTimeout(() => r.active?.postMessage('guarda'), 8000))
      .catch(() => {
        /* sin copia guardada el juego funciona igual */
      });
}

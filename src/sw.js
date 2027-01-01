// Deja el juego guardado en el aparato: abre sin internet (las noches de una persona) y se puede instalar como aplicación.
// Con conexión manda siempre la red, así nadie se queda con una versión vieja.
const CACHE = 'noche',
  LISTA = self.__LISTA || [];
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      await c.addAll(['./', 'style.css', 'cometa.css', 'game.js', 'manifest.webmanifest']);
      self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// La página pide guardar el resto cuando ya ha cargado, para no frenar el arranque.
self.addEventListener('message', (e) => {
  if (e.data === 'guarda')
    e.waitUntil(
      (async () => {
        const c = await caches.open(CACHE);
        for (const f of LISTA) if (!(await c.match(f))) await c.add(f).catch(() => {});
        for (const q of await c.keys()) {
          const r = q.url.slice(self.registration.scope.length);
          if (r.startsWith('assets/') && !LISTA.includes(r)) await c.delete(q);
        }
      })(),
    );
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/') || e.request.headers.has('range')) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(CACHE),
        k = e.request.mode === 'navigate' && !u.pathname.includes('/el-juego') ? './' : e.request;
      try {
        const r = await fetch(e.request);
        if (r.ok && r.status === 200 && !r.redirected) e.waitUntil(c.put(k, r.clone()));
        return r;
      } catch (x) {
        const r = await c.match(k, { ignoreSearch: true });
        if (r) return r;
        throw x;
      }
    })(),
  );
});

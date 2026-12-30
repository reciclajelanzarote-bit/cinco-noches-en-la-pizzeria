// Ataques al servidor de casa: ninguno puede tumbarlo. Uso: node test/ataque.mjs PUERTO
import { createRequire } from 'node:module';
import net from 'node:net';
const R = createRequire(import.meta.url),
  WS = R('ws').WebSocket;
const port = Number(process.argv[2]),
  base = `ws://localhost:${port}/api/sala/`,
  esp = (m) => new Promise((r) => setTimeout(r, m)),
  vivo = async () => (await fetch(`http://localhost:${port}/api/hola`)).status;
const abre = (u, o) =>
  new Promise((r) => {
    const w = new WS(u, o);
    w.rx = [];
    w.on('message', (d) => w.rx.push(JSON.parse(d)));
    w.on('open', () => r(w));
    w.on('error', (e) => r({ mal: e.message }));
  });
const F = await Promise.all(
  Array.from(
    { length: 60 },
    (_, i) =>
      new Promise((r) => {
        const s = net.connect(port, 'localhost', () =>
          s.write(
            `GET /api/sala/BD${'DFGHJKLM'[i >> 3]}${'DFGHJKLM'[i & 7]}?crea HTTP/1.1\r\nHost: localhost:${port}\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n`,
          ),
        );
        s.on('error', () => {});
        s.on('close', r);
        setTimeout(() => s.destroy(), 900);
      }),
  ),
);
const ok = await abre(base + 'BCDZ?crea');
console.log('60 saludos rotos; después, sala nueva:', ok.mal || 'entra');
ok.close?.();
console.log('origen null', (await abre(base + 'BCDF?crea', { headers: { Origin: 'null' } })).mal, await vivo());
await new Promise((r) => {
  const s = net.connect(port, 'localhost', () =>
    s.write(
      'GET // HTTP/1.1\r\nHost: x\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n',
    ),
  );
  s.on('error', () => {});
  s.on('close', r);
  setTimeout(r, 800);
});
console.log('ruta //', await vivo());
const h = { toString: 1, valueOf: 1 },
  a = await abre(base + 'BCDG?crea'),
  b = await abre(base + 'BCDG');
a.send(JSON.stringify({ t: 'hola', n: h, k: 'a' }));
await esp(100);
b.send(JSON.stringify({ t: 'hola', n: 'B', k: 'b' }));
await esp(200);
console.log('nombre objeto', await vivo(), a.rx.length);
for (const j of [h, 'constructor', '__proto__', 'control']) a.send(JSON.stringify({ t: 'elige', j }));
a.send('{"t":"empieza"}');
await esp(200);
for (const w of [a, b]) w.send('{"t":"listo"}');
await esp(3500);
for (const i of [h, 'length', -1, 2.5, { toString: null }])
  for (const w of [a, b]) {
    w.send(JSON.stringify({ t: 'i', a: 'pick', i }));
    w.send(JSON.stringify({ t: 'i', a: 'lure' }));
  }
await esp(300);
console.log('en partida', await vivo(), a.rx.filter((m) => m.t === 'sala').at(-1).fase, a.rx.filter((m) => m.t === 'aviso').length);
const L = [];
for (let i = 0; i < 40; i++) L.push(await abre(base + 'BC' + 'DFGHJKLM'[i >> 3] + 'DFGHJKLM'[i & 7] + '?crea'));
console.log('40 conexiones: aceptadas', L.filter((w) => !w.mal).length, await vivo());
await esp(11500);
console.log('sin saludo, cerradas', L.filter((w) => !w.mal && w.readyState === 3).length);
process.exit();

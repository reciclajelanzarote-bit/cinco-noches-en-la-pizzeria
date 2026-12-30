// Versión para jugar por el Wi-Fi de casa, sin internet. Un ordenador ejecuta esto y los demás abren la dirección que sale.
import { createServer } from 'node:http';
import { createServer as createSecure } from 'node:https';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { networkInterfaces } from 'node:os';
import { join, normalize, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { WebSocketServer } from 'ws';
import { generate } from 'selfsigned';
import { Sala, atiende, mismoSitio, CODIGO } from '../src/red/sala.js';
const here = dirname(fileURLToPath(import.meta.url)),
  root = [join(here, 'web'), join(here, '../web')].find(existsSync),
  port = Number(process.env.PORT || process.argv[2] || 8080);
const T = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.mp3': 'audio/mpeg',
    '.woff2': 'font/woff2',
    '.glb': 'model/gltf-binary',
    '.webmanifest': 'application/manifest+json',
  },
  salas = new Map(),
  RITMO = Number(process.env.RITMO || 1); // RITMO acelera el reloj, solo para las pruebas
// Las mismas cabeceras de seguridad que en Cloudflare, sacadas del mismo archivo
const CAB = Object.fromEntries(
  (await readFile(join(root, '_headers'), 'utf8').catch(() => ''))
    .split('\n')
    .filter((l) => /^\s+[\w-]+:/.test(l))
    .map((l) => [l.slice(0, l.indexOf(':')).trim().toLowerCase(), l.slice(l.indexOf(':') + 1).trim()]),
);
const comprime = promisify(gzip),
  guardado = new Map(); // archivo -> { marca, cuerpo, zip }
async function archivo(f) {
  const s = await stat(f),
    marca = `"${s.size.toString(36)}-${Math.floor(s.mtimeMs).toString(36)}"`,
    g = guardado.get(f);
  if (g?.marca === marca) return g;
  const cuerpo = await readFile(f),
    n = { marca, cuerpo, zip: /\.(html|js|css|glb|webmanifest)$/.test(f) ? await comprime(cuerpo) : null };
  guardado.set(f, n);
  return n;
}
const web = async (q, r) => {
  let u;
  try {
    u = decodeURIComponent(q.url.split('?')[0]);
  } catch {
    r.writeHead(400).end();
    return;
  }
  if (u === '/api/hola') {
    r.writeHead(200, { 'content-type': 'application/json' });
    return r.end(
      '{"salas":true,"wifi":' +
        JSON.stringify(ips().map((i) => `http://${i}:${srv.address().port}`)) +
        ',"seguro":' +
        JSON.stringify(ssl?.listening ? ['localhost', ...ips()].map((i) => `https://${i}:${ssl.address().port}`) : []) +
        '}',
    );
  }
  const f = normalize(join(root, u === '/' ? 'index.html' : u));
  if (!f.startsWith(root + sep)) {
    r.writeHead(403).end();
    return;
  }
  try {
    const a = await archivo(f),
      cab = {
        ...CAB,
        'content-type': T[extname(f)] || 'application/octet-stream',
        etag: a.marca,
        'cache-control': 'no-cache',
        vary: 'accept-encoding',
      };
    if (q.headers['if-none-match'] === a.marca) return r.writeHead(304, cab).end();
    const zip = a.zip && /\bgzip\b/.test(q.headers['accept-encoding'] || '');
    r.writeHead(200, zip ? { ...cab, 'content-encoding': 'gzip' } : cab);
    r.end(zip ? a.zip : a.cuerpo);
  } catch {
    r.writeHead(404).end('No está');
  }
};
const srv = createServer(web);
let ssl = null;
const wss = new WebSocketServer({ noServer: true, maxPayload: 10000 });
const porIp = new Map(); // conexiones abiertas desde cada ordenador
const sube = (q, s, h) => {
  s.on('error', () => {});
  try {
    entra(q, s, h);
  } catch {
    s.destroy();
  }
};
const entra = (q, s, h) => {
  const url = new URL('http://x' + q.url),
    code = url.pathname.split('/').pop(),
    ip = s.remoteAddress || '',
    bad = (c) => {
      s.write(`HTTP/1.1 ${c}\r\nConnection: close\r\n\r\n`);
      s.destroy();
    };
  if (!url.pathname.startsWith('/api/sala/') || !CODIGO.test(code)) return bad('400 Bad Request');
  if (!mismoSitio(q.headers.origin, q.headers.host)) return bad('403 Forbidden');
  if ((porIp.get(ip) || 0) >= 12) return bad('429 Too Many Requests');
  const crea = url.searchParams.has('crea');
  let sala = salas.get(code);
  if (crea && sala?.p.length) return bad('409 Conflict');
  if (!sala && !crea) return bad('404 Not Found');
  if ((!sala || crea) && salas.size > 50) return bad('503 Service Unavailable');
  wss.handleUpgrade(q, s, h, (ws) => {
    if (!sala || crea) salas.set(code, (sala = new Sala(code)));
    s.setNoDelay(true);
    porIp.set(ip, (porIp.get(ip) || 0) + 1);
    const saluda = setTimeout(() => con.dentro || ws.close(), 10000);
    const con = atiende(
      sala,
      (m) => {
        if (ws.readyState === 1) ws.send(JSON.stringify(m));
        if (m.t === 'adios') ws.close(4000, m.por);
      },
      { crea },
    );
    ws.on('message', (d, bin) => !bin && con.recibe(d.toString()));
    ws.on('close', () => {
      clearTimeout(saluda);
      porIp.set(ip, porIp.get(ip) - 1);
      if (!porIp.get(ip)) porIp.delete(ip);
      con.cierra();
    });
    ws.on('error', () => {});
  });
};
srv.on('upgrade', sube);
let last = Date.now();
setInterval(() => {
  const n = Date.now();
  for (const [c, s] of salas) {
    for (let i = 0; i < RITMO; i++) s.tick((n - last) / 1000);
    if (s.empty > (s.p.length ? 120 : 12)) {
      s.apaga();
      salas.delete(c);
    }
  }
  last = n;
}, 50);
function ips() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((i) => i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
}
srv.on('error', (e) => {
  console.log(e.code === 'EADDRINUSE' ? `El puerto ${port} está ocupado. Prueba: node wifi.mjs ${port + 1}` : e.message);
  process.exit(1);
});
// El micrófono solo funciona en https. Este certificado lo crea tu propio ordenador: el navegador avisa una vez y hay que aceptarlo.
async function segura() {
  const f = join(here, '.certificado.json');
  let c = null;
  try {
    c = JSON.parse(await readFile(f, 'utf8'));
    if (c.ips !== ips().join() || c.hasta < Date.now()) c = null;
  } catch {
    /* aún no existe */
  }
  if (!c) {
    const p = await generate([{ name: 'commonName', value: 'Noche en el Sistema' }], {
      keyType: 'ec',
      algorithm: 'sha256',
      notAfterDate: new Date(Date.now() + 360 * 864e5),
      extensions: [{ name: 'subjectAltName', altNames: [{ type: 2, value: 'localhost' }, ...ips().map((ip) => ({ type: 7, ip }))] }],
    });
    c = { ips: ips().join(), hasta: Date.now() + 350 * 864e5, key: p.private, cert: p.cert };
    await writeFile(f, JSON.stringify(c), { mode: 0o600 }).catch(() => {});
  }
  ssl = createSecure({ key: c.key, cert: c.cert }, web);
  ssl.on('upgrade', sube);
  ssl.on('error', () => {});
  await new Promise((r) => {
    ssl.listen(port + 1, r);
    setTimeout(r, 1500);
  });
}
srv.listen(port, async () => {
  await segura().catch((e) => console.log('Sin dirección segura: ' + e.message));
  if (ssl?.listening) {
    console.log('\n  CON CHAT DE VOZ (el navegador avisa la primera vez: Avanzado, Continuar)');
    console.log(`  En este ordenador:  https://localhost:${ssl.address().port}`);
    for (const i of ips()) console.log(`  En los demás:       https://${i}:${ssl.address().port}`);
  }
  console.log('\n  NOCHE EN EL SISTEMA, SIN VOZ (sin avisos)\n  En este ordenador:  http://localhost:' + srv.address().port);
  for (const i of ips()) console.log(`  En los demás:       http://${i}:${srv.address().port}`);
  console.log('\n  Deja esta ventana abierta mientras jugáis. Para cerrar: Ctrl + C\n');
});

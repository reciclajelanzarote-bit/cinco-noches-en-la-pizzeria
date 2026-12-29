// Versión para jugar por el Wi-Fi de casa, sin internet. Un ordenador ejecuta esto y los demás abren la dirección que sale.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { networkInterfaces } from 'node:os'; import { join, normalize, extname, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { existsSync } from 'node:fs';
import { WebSocketServer } from 'ws'; import { Sala, atiende, CODIGO } from '../src/red/sala.js';
const here = dirname(fileURLToPath(import.meta.url)), root = [join(here, 'web'), join(here, '../web')].find(existsSync), port = Number(process.env.PORT || process.argv[2] || 8080);
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' }, salas = new Map(), RITMO = Number(process.env.RITMO || 1); // RITMO acelera el reloj, solo para las pruebas
const srv = createServer(async (q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400).end(); return; }
  if (u === '/api/hola') { r.writeHead(200, { 'content-type': 'application/json' }); return r.end('{"salas":true,"wifi":' + JSON.stringify(ips().map((i) => `http://${i}:${srv.address().port}`)) + '}'); }
  const f = normalize(join(root, u === '/' ? 'index.html' : u)); if (!f.startsWith(root)) { r.writeHead(403).end(); return; }
  try { const b = await readFile(f); r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404).end('No está'); }
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 2048 });
srv.on('upgrade', (q, s, h) => {
  const url = new URL(q.url, 'http://x'), code = url.pathname.split('/').pop(), o = q.headers.origin, bad = (c) => { s.write(`HTTP/1.1 ${c}\r\nConnection: close\r\n\r\n`); s.destroy(); }; if (!url.pathname.startsWith('/api/sala/') || !CODIGO.test(code)) return bad('400 Bad Request'); if (o && new URL(o).host !== q.headers.host) return bad('403 Forbidden');
  const crea = url.searchParams.has('crea'); let sala = salas.get(code); if (crea && sala?.vivos.length) return bad('409 Conflict'); if (!sala || crea) { if (salas.size > 50) return bad('503 Service Unavailable'); sala = new Sala(code); salas.set(code, sala); }
  wss.handleUpgrade(q, s, h, (ws) => { s.setNoDelay(true); const con = atiende(sala, (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); if (m.t === 'adios') ws.close(4000, m.por); }, { crea }); ws.on('message', (d, bin) => !bin && con.recibe(d.toString())); ws.on('close', () => con.cierra()); ws.on('error', () => {}); });
});
let last = Date.now(); setInterval(() => { const n = Date.now(); for (const [c, s] of salas) { for (let i = 0; i < RITMO; i++) s.tick((n - last) / 1000); if (s.empty > 120) salas.delete(c); } last = n; }, 50);
function ips() { return Object.values(networkInterfaces()).flat().filter((i) => i.family === 'IPv4' && !i.internal).map((i) => i.address); }
srv.on('error', (e) => { console.log(e.code === 'EADDRINUSE' ? `El puerto ${port} está ocupado. Prueba: node wifi.mjs ${port + 1}` : e.message); process.exit(1); });
srv.listen(port, () => { console.log('\n  NOCHE EN EL SISTEMA, por el Wi-Fi\n\n  En este ordenador:  http://localhost:' + srv.address().port); for (const i of ips()) console.log(`  En los demás:       http://${i}:${srv.address().port}`); console.log('\n  Deja esta ventana abierta mientras jugáis. Para cerrar: Ctrl + C\n'); });

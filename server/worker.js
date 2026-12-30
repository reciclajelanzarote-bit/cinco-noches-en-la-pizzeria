// Versión para Cloudflare: sirve la carpeta web/ y guarda cada sala en un Durable Object (plan gratuito).
import { DurableObject } from 'cloudflare:workers';
import { Sala, atiende, mismoSitio, CODIGO } from '../src/red/sala.js';

export class SalaDO extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url),
      code = url.pathname.split('/').pop();
    // Una sala aparte, «visitas», no es de juego: solo guarda un número. Va en esta misma clase para no necesitar otra migración
    if (code === 'visitas') {
      let n = (await this.ctx.storage.get('n')) || 0;
      if (req.method === 'POST') await this.ctx.storage.put('n', ++n);
      return Response.json({ n }, { headers: { 'cache-control': 'no-store' } });
    }
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Hace falta un WebSocket', { status: 426 });
    const crea = url.searchParams.has('crea');
    if (crea && this.sala?.p.length) return new Response('ocupada', { status: 409 });
    if (!this.sala && !crea) return new Response('No existe', { status: 404 });
    if (!this.sala || crea) this.sala = new Sala(code);
    const [client, ws] = Object.values(new WebSocketPair());
    ws.accept();
    const send = (m) => {
        try {
          ws.send(JSON.stringify(m));
        } catch {
          /* ya cerrado */
        }
        if (m.t === 'adios')
          try {
            ws.close(4000, m.por);
          } catch {
            /* ya cerrado */
          }
      },
      con = atiende(this.sala, send, { crea });
    const saluda = setTimeout(() => {
      if (!con.dentro)
        try {
          ws.close();
        } catch {
          /* ya cerrado */
        }
    }, 10000);
    ws.addEventListener('message', (e) => {
      this.anda();
      con.recibe(e.data);
    });
    const fin = () => {
      clearTimeout(saluda);
      con.cierra();
    };
    ws.addEventListener('close', fin);
    ws.addEventListener('error', fin);
    this.anda();
    return new Response(null, { status: 101, webSocket: client });
  }
  anda() {
    if (this.reloj) return;
    let last = Date.now();
    this.reloj = setInterval(() => {
      const n = Date.now();
      this.sala.tick((n - last) / 1000);
      last = n;
      if (this.sala.empty > (this.sala.p.length ? 120 : 12)) {
        clearInterval(this.reloj);
        this.reloj = null;
        this.sala.apaga();
        this.sala = null;
      }
    }, 50);
  } // sin nadie dos minutos, se apaga y deja de gastar
}
// Freno por conexión: 40 intentos de entrar o crear por minuto. Así nadie prueba códigos hasta dar con una sala.
const intentos = new Map();
let minuto = 0;
const pasa = (ip, tope = 40) => {
  const m = Math.floor(Date.now() / 60000);
  if (m !== minuto) {
    minuto = m;
    intentos.clear();
  }
  const n = (intentos.get(ip) || 0) + 1;
  intentos.set(ip, n);
  return n <= tope;
};
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/hola') return Response.json({ salas: true });
    // Cuánta gente ha entrado. No se guarda nada de nadie: el navegador avisa una sola vez y aquí se suma uno
    if (url.pathname === '/api/visitas') {
      if (req.method !== 'GET' && req.method !== 'POST') return new Response('No', { status: 405 });
      if (req.method === 'POST') {
        if (!mismoSitio(req.headers.get('Origin'), url.host)) return new Response('Origen no permitido', { status: 403 });
        if (!pasa('v' + (req.headers.get('CF-Connecting-IP') || ''), 10)) return new Response('Demasiados', { status: 429 });
      }
      return env.SALAS.get(env.SALAS.idFromName('visitas')).fetch(req);
    }
    if (url.pathname.startsWith('/api/sala/')) {
      const code = url.pathname.slice(10),
        o = req.headers.get('Origin');
      if (!CODIGO.test(code)) return new Response('Código no válido', { status: 400 });
      if (!mismoSitio(o, url.host)) return new Response('Origen no permitido', { status: 403 });
      if (!pasa(req.headers.get('CF-Connecting-IP') || '')) return new Response('Demasiados intentos. Espera un minuto.', { status: 429 });
      return env.SALAS.get(env.SALAS.idFromName(code)).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};

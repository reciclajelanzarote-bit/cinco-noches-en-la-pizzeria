// Versión para Cloudflare: sirve la carpeta web/ y guarda cada sala en un Durable Object (plan gratuito).
import { DurableObject } from 'cloudflare:workers';
import { Sala, atiende, CODIGO } from '../src/red/sala.js';

export class SalaDO extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url), code = url.pathname.split('/').pop(); if (req.headers.get('Upgrade') !== 'websocket') return new Response('Hace falta un WebSocket', { status: 426 });
    const crea = url.searchParams.has('crea'); if (crea && this.sala?.vivos.length) return new Response('ocupada', { status: 409 }); if (!this.sala || crea) this.sala = new Sala(code);
    const [client, ws] = Object.values(new WebSocketPair()); ws.accept(); const send = (m) => { try { ws.send(JSON.stringify(m)); } catch { /* ya cerrado */ } if (m.t === 'adios') try { ws.close(4000, m.por); } catch { /* ya cerrado */ } }, con = atiende(this.sala, send, { crea });
    ws.addEventListener('message', (e) => { this.anda(); con.recibe(e.data); }); const fin = () => con.cierra(); ws.addEventListener('close', fin); ws.addEventListener('error', fin); this.anda();
    return new Response(null, { status: 101, webSocket: client });
  }
  anda() { if (this.reloj) return; let last = Date.now(); this.reloj = setInterval(() => { const n = Date.now(); this.sala.tick((n - last) / 1000); last = n; if (this.sala.empty > 120) { clearInterval(this.reloj); this.reloj = null; this.sala = null; } }, 50); } // sin nadie dos minutos, se apaga y deja de gastar
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/hola') return Response.json({ salas: true });
    if (url.pathname.startsWith('/api/sala/')) {
      const code = url.pathname.slice(10), o = req.headers.get('Origin'); if (!CODIGO.test(code)) return new Response('Código no válido', { status: 400 }); if (o && new URL(o).host !== url.host) return new Response('Origen no permitido', { status: 403 });
      return env.SALAS.get(env.SALAS.idFromName(code)).fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};

/**
 * Servidor de salas de Patria Vieja.
 *
 * Cada sala es un Durable Object que reenvía a todos los jugadores conectados
 * dónde está cada uno y qué está haciendo. No guarda partidas ni tiene chat libre.
 *
 *   GET  /             -> texto de estado
 *   GET  /sala/<nombre> (WebSocket) -> entra a esa sala
 *
 * Mensajes del cliente (JSON):
 *   {"t":"estado", "d":{...}}   posición, animación y aspecto (máx. 10 por segundo)
 *   {"t":"frase",  "i":<n>}      una de las frases rápidas predefinidas
 * Mensajes del servidor:
 *   {"t":"bienvenida", "id":"..", "otros":[{"id":"..","d":{...}}], "max":N}
 *   {"t":"estado", "id":"..", "d":{...}}
 *   {"t":"frase",  "id":"..", "i":<n>}
 *   {"t":"chao",   "id":".."}
 */

const MAX_JUGADORES = 40;
const MAX_BYTES = 2048;
const NOMBRE_SALA = /^[a-z0-9-]{1,32}$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = { "Access-Control-Allow-Origin": "*" };
    if (url.pathname === "/" || url.pathname === "") {
      return new Response("Servidor de Patria Vieja funcionando.", { headers: cors });
    }
    const m = url.pathname.match(/^\/sala\/([^/]+)$/);
    if (!m) return new Response("No encontrado", { status: 404, headers: cors });
    const sala = decodeURIComponent(m[1]).toLowerCase();
    if (!NOMBRE_SALA.test(sala)) return new Response("Nombre de sala inválido", { status: 400, headers: cors });
    if (req.headers.get("Upgrade") !== "websocket") {
      return new Response("Se necesita WebSocket", { status: 426, headers: cors });
    }
    const id = env.SALAS.idFromName(sala);
    return env.SALAS.get(id).fetch(req);
  },
};

export class Sala {
  constructor(ctx, env) {
    this.ctx = ctx;
  }

  async fetch(req) {
    const conectados = this.ctx.getWebSockets();
    const par = new WebSocketPair();
    const [cliente, servidor] = Object.values(par);
    this.ctx.acceptWebSocket(servidor);
    if (conectados.length >= MAX_JUGADORES) {
      servidor.close(4001, "Sala llena");
      return new Response(null, { status: 101, webSocket: cliente });
    }
    const id = crypto.randomUUID().slice(0, 8);
    servidor.serializeAttachment({ id, d: null, ultimo: 0 });
    const otros = [];
    for (const ws of conectados) {
      const a = ws.deserializeAttachment();
      if (a && a.d) otros.push({ id: a.id, d: a.d });
    }
    servidor.send(JSON.stringify({ t: "bienvenida", id, otros, max: MAX_JUGADORES }));
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws, mensaje) {
    if (typeof mensaje !== "string" || mensaje.length > MAX_BYTES) return;
    let m;
    try { m = JSON.parse(mensaje); } catch { return; }
    if (!m || typeof m !== "object") return;
    const a = ws.deserializeAttachment();
    if (!a) return;
    const ahora = Date.now();
    if (m.t === "estado" && m.d && typeof m.d === "object") {
      if (ahora - a.ultimo < 80) return; // como mucho ~12 por segundo
      a.ultimo = ahora;
      a.d = m.d;
      ws.serializeAttachment(a);
      this.difundir(ws, { t: "estado", id: a.id, d: m.d });
    } else if (m.t === "frase" && Number.isInteger(m.i) && m.i >= 0 && m.i < 20) {
      this.difundir(ws, { t: "frase", id: a.id, i: m.i });
    }
  }

  async webSocketClose(ws) { this.salir(ws); }
  async webSocketError(ws) { this.salir(ws); }

  salir(ws) {
    const a = ws.deserializeAttachment();
    try { ws.close(1000, "chao"); } catch {}
    if (a) this.difundir(ws, { t: "chao", id: a.id });
  }

  difundir(origen, obj) {
    const txt = JSON.stringify(obj);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === origen) continue;
      try { ws.send(txt); } catch {}
    }
  }
}

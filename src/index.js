// インクバトル3D ひろばサーバー（Cloudflare Workers + Durable Objects）
const VER = 1;
const MAX_ROOM = 30;
const MIN_GAP = 80;
const SNAP_GAP = 200;
const STALE = 25000;
const FULL_EVERY = 8;

const CORS = { "access-control-allow-origin": "*" };
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", ...CORS } });

function originOk(request, env) {
  const list = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!list.length) return true;
  const o = request.headers.get("Origin");
  if (!o) return false;
  let host = "";
  try { host = new URL(o).hostname.toLowerCase(); } catch { return false; }
  return list.some(h => host === h || host.endsWith("." + h));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: { ...CORS, "access-control-allow-methods": "GET", "access-control-allow-headers": "*" } });
    }
    if (url.pathname === "/health") return json({ ok: true, ver: VER, t: Date.now() });

    const room = (url.searchParams.get("room") || "plaza-1").toLowerCase();
    if (!/^[a-z0-9-]{1,32}$/.test(room)) return json({ ok: false, err: "bad room" }, 400);

    if (url.pathname === "/info") {
      const stub = env.PLAZA.getByName(room);
      return stub.fetch(new Request("https://do/info"));
    }
    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade") !== "websocket") return json({ ok: false, err: "websocket only" }, 426);
      if (!originOk(request, env)) return json({ ok: false, err: "origin" }, 403);
      const stub = env.PLAZA.getByName(room);
      return stub.fetch(request);
    }
    return json({ ok: false, err: "not found" }, 404);
  },
};

const num = v => typeof v === "number" && Number.isFinite(v);
const ci = (v, m) => { v = v | 0; return v < 0 || v >= m ? 0 : v; };

function clean(d) {
  const o = {};
  if (!d || typeof d !== "object") return o;
  if (num(d.x)) o.x = Math.max(-120, Math.min(120, Math.round(d.x * 10) / 10));
  if (num(d.z)) o.z = Math.max(-120, Math.min(120, Math.round(d.z * 10) / 10));
  if (typeof d.nm === "string") o.nm = d.nm.replace(/[\u0000-\u001f\u007f<>]/g, "").slice(0, 12);
  if (Array.isArray(d.eq)) o.eq = d.eq.slice(0, 3).map(v => (num(v) ? v | 0 : -1));
  if (d.cu && typeof d.cu === "object") o.cu = { sp: ci(d.cu.sp, 2), hr: ci(d.cu.hr, 5), sk: ci(d.cu.sk, 6), ey: ci(d.cu.ey, 6) };
  return o;
}

export class Plaza {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.lastSnap = 0;
    this.seq = 0;
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/info") {
      return json({ ok: true, n: this.ctx.getWebSockets().length, max: MAX_ROOM, ver: VER });
    }
    const socks = this.ctx.getWebSockets();
    if (socks.length >= MAX_ROOM) {
      const pair = new WebSocketPair();
      pair[1].accept();
      pair[1].send(JSON.stringify({ t: "full" }));
      pair[1].close(1013, "full");
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    const pair = new WebSocketPair();
    const id = crypto.randomUUID().slice(0, 8);
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ id, last: Date.now(), at: 0, p: {} });
    pair[1].send(JSON.stringify({ t: "hi", id, max: MAX_ROOM, ver: VER }));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > 1500) return;
    let d;
    try { d = JSON.parse(msg); } catch { return; }
    if (!d || d.t !== "p") return;
    const now = Date.now();
    const a = ws.deserializeAttachment() || { id: "?", last: 0, at: 0, p: {} };
    if (now - a.at < MIN_GAP) return;
    a.at = now; a.last = now;
    a.p = Object.assign(a.p || {}, clean(d));
    if (!a.seen) { a.seen = 1; this.seq = 0; this.lastSnap = 0; }
    ws.serializeAttachment(a);
    if (now - this.lastSnap >= SNAP_GAP) this.snapshot(now);
  }

  snapshot(now) {
    this.lastSnap = now;
    const full = (this.seq++ % FULL_EVERY) === 0;
    const live = [];
    const all = [];
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment();
      if (!a) continue;
      if (now - a.last > STALE) { try { w.close(1000, "idle"); } catch {} continue; }
      live.push({ w, id: a.id });
      const p = a.p || {};
      if (!num(p.x) || !num(p.z)) continue;
      all.push({ id: a.id, e: full ? { id: a.id, ...p } : { id: a.id, x: p.x, z: p.z, nm: p.nm } });
    }
    for (const me of live) {
      const l = all.filter(o => o.id !== me.id).map(o => o.e);
      try { me.w.send(JSON.stringify({ t: "s", n: all.length, l })); } catch {}
    }
  }

  async webSocketClose(ws, code, reason, wasClean) {
    try { ws.close(code, "bye"); } catch {}
    this.snapshot(Date.now());
  }
  async webSocketError(ws) {
    try { ws.close(1011, "error"); } catch {}
  }
}

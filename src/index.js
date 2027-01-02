// インクバトル3D ひろばサーバー（Cloudflare Workers + Durable Objects）
// - ひろば1部屋 = Durable Object 1つ（部屋の名前で決まる）
// - 受け取る位置は全員分まとめて、約4回/秒で全員に配る（配る分の通信は無料枠に数えられません）
// - WebSocket Hibernation API を使うので、だれも話しかけてこない間は眠って、実行時間を使いません

const VER = 22;
const MAX_ROOM = 30;          // 1部屋の最大人数
const MIN_GAP = 80;           // 1人の位置を受けつける最短間隔(ms)
const SNAP_GAP = 200;         // 全員への配信の最短間隔(ms)
const STALE = 25000;          // この時間なにも送ってこない人は外す(ms)
const FULL_EVERY = 8;         // ギア・見た目は、8回に1回だけ配る

// ---- ひろばのチャット（Ver 3）----
// CHAT_MODE（wrangler.toml の [vars]）: "free"=自由入力もOK / "preset"=定型文だけ / "off"=チャット停止
const CHAT_MAX = 40;          // 1つのメッセージの最大文字数
const CHAT_GAP = 1500;        // 1人が続けて送れる最短間隔(ms)
const CHAT_WIN = 30000;       // この時間の中で…
const CHAT_WIN_MAX = 8;       // …送れる最大数
const CHAT_MUTE = 60000;      // 禁止の言葉を3回送ると、この時間だけ送れなくなる(ms)
const PRESETS = [
  "こんにちは！", "よろしく！", "いっしょにバトルしよう！", "ナイス！", "ありがとう！",
  "おつかれさま！", "ごめんね", "ちょっと待ってね", "またあそぼう！", "GG！",
  "かっこいいね！", "がんばろう！",
];

const CORS = { "access-control-allow-origin": "*" };
const CORS_PRE = { ...CORS, "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type,x-admin-key", "access-control-max-age": "86400" };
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

// 文字列から32ビットの数を作る（FNV-1a。ゲーム側にも同じ式があります）
function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

// ---- ⑦ ボットの動き：本物のプレイヤーの動き（マス目ごとの回数）と、ねらい・反応などの平均の分布を集める
// ---- ⑧ バックアップ（引き継ぎコード）：ゲームの進みぐあいを預かる。コードは保存せず、コードのハッシュだけで探す
const BK_KEY = /^ib3d_[a-z0-9_]{1,30}$/, BK_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const bkNorm = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function bkHash(code) { const b = new TextEncoder().encode("ink3d-bk|" + code); const d = await crypto.subtle.digest("SHA-256", b); return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, "0")).join(""); }
const bkNewCode = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return Array.from(a, (x) => BK_ABC[x % 31]).join(""); };
const MV_CELLS = 96, MV_PH = 3;                                               // 12×8 のマス目 × 試合の前・中・後
const MV_MT = { acc: [0, 1], fd: [0, 60], sq: [0, 0.8], kpm: [0, 8], dpm: [0, 8], sps: [0, 12] };   // 各指標の範囲（20個の箱に分ける）
const mvBucket = (v, lo, hi) => Math.max(0, Math.min(19, Math.floor(((v - lo) / (hi - lo)) * 20)));
function mvPct(h, lo, hi, q) {                                                // 箱の数から、q番目(0〜1)の値を出す
  const n = h.reduce((a, b) => a + b, 0); if (!n) return null;
  let acc = 0; const t = n * q;
  for (let b = 0; b < 20; b++) { if (acc + h[b] >= t) { const f = h[b] ? (t - acc) / h[b] : 0; return +(lo + ((b + f) / 20) * (hi - lo)).toFixed(3); } acc += h[b]; }
  return hi;
}

const APP = {
  // 1分ごと：この記録が残れば、サーバー1は動いている。あわせてサーバー2を確認して書き残す
  async scheduled(ev, env, ctx) {
    if (String(env.ROLE || "") === "plaza") {   // サーバー2：自分のURLが返事をするかを、自分で記録する
      let l = 0; const t = Date.now();
      try { const r = await fetch("https://ink3d-plaza-2.mjgj79044-0fd.workers.dev/health", { signal: AbortSignal.timeout(10000) }); if (r.ok) l = Math.max(1, Date.now() - t); } catch {}
      await env.STATS.getByName("main").fetch("https://do.internal/__up?m=" + Math.floor(ev.scheduledTime / 60000) + "&s2=" + (l ? 1 : 0) + "&l1=" + l + "&l2=" + l);
      return;
    }
    await restoreOff(env, ctx, ev.scheduledTime).catch(e => logErr(env, "停止の自動解除", e));
    await restore1(env, ev.scheduledTime);   // サーバー1を時間つきでオフにしていたら、時間が来たら戻す
    const ping = async u => { const t = Date.now(); try { const r = await fetch(u + "/health", { signal: AbortSignal.timeout(10000) }); return r.ok ? Math.max(1, Date.now() - t) : 0; } catch { return 0; } };
    const [l1, l2] = await Promise.all([ping("https://ink3d-plaza.mjgj79044-0fd.workers.dev"), ping("https://ink3d-plaza-2.mjgj79044-0fd.workers.dev")]);
    const m = Math.floor(ev.scheduledTime / 60000);
    const up = await (await env.STATS.getByName("main").fetch("https://do.internal/__up?m=" + m + "&s2=" + (l2 ? 1 : 0) + "&l1=" + l1 + "&l2=" + l2)).json();
    await tellDown(env, m, (up && up.outages) || []);
    if (m % 60 === 55) try {   // 1時間に1回、その日の使用量を残す（世界時間の日付＝無料枠の区切り）
      const u = await (await cfUsage(new Request("https://do.internal", { headers: { "x-admin-key": env.ADMIN_KEY } }), env)).json();
      if (u.ok) await env.STATS.getByName("main").fetch("https://do.internal/__up?rd=" + u.day + "&req=" + u.total);
    } catch {}
    if (m % 10 === 3) await rowsAlert(env).catch(e => logErr(env, "読み取り行数の確認", e));
    if (m % 1440 === 1430) await runCheck(env, ctx);   // 日本の朝8:50に健康診断
    if (reportDue(env, m)) await sendReport(env);
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS_PRE });
    // このサーバーの役割：
    //   all  ＝ひろば＋ライブ＋データ（1台目）
    //   plaza＝ひろば＋ライブ（2台目・予備。待ち合わせ・観戦・クイックマッチ・時計とショップの配信もここでできます。データは持ちません）
    //   data ＝データ＋ライブ（ひろばは持ちません）
    // 役割の外のページには答えません（2台目にデータがたまって、1台目とバラバラになるのを防ぎます）
    // 「ライブ」＝短い時間だけ覚えておけばよいもの（待ち合わせの札・観戦・クイックマッチ）。「時計とショップ」＝何も保存しないもの
    const role = ["plaza", "data"].includes(String(env.ROLE || "all").toLowerCase()) ? String(env.ROLE).toLowerCase() : "all";
    const P0 = url.pathname;
    // 正確な使用量：Cloudflare の分析API（GraphQL）から、アカウント全体の今日の回数を取る（運営だけ）。
    // 「変数とシークレット」に CF_API_TOKEN（Account Analytics の Read だけ）と CF_ACCOUNT_ID を入れる
    if (P0 === "/uptime" && request.method === "GET") return json(await (await env.STATS.getByName("main").fetch("https://do.internal/__up" + (url.searchParams.get("full") ? "?full=1" : ""))).json());
    if (P0 === "/admin/report-test" && request.method === "POST") {
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      return json(await sendReport(env));
    }
    // サーバー2の workers.dev のオン・オフ（運営だけ）。対象はサーバー2に固定。トークンはサーバーの外に出さない
    if (P0 === "/admin/notify" && request.method === "POST") {   // 監視サイトの代わりに ntfy へ送る
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      const topic = String(env.NTFY_TOPIC || "").trim();
      if (!discordUrl(env) && !/^[A-Za-z0-9_-]{6,64}$/.test(topic)) return json({ ok: false, err: "サーバー1の NTFY_TOPIC が未設定か、形が違います" });
      const b = await request.json().catch(() => ({}));
      try {
        const r = await pushSend(env, "https://ntfy.sh/" + topic, { method: "POST", body: String(b.msg || "").slice(0, 500), headers: { Title: "Ink3D", ...clickTo(env, cardFor(String(b.msg || ""))) } });
        const t = r.ok ? "" : (await r.text().catch(() => "")).slice(0, 150);
        const via = discordUrl(env) ? "Discord" : "ntfy";
        return json({ ok: r.ok, via, status: r.status, err: r.ok ? "" : via + "が断りました（" + r.status + "）" + t, same: via === "Discord" || topic === String(b.topic || "") });
      } catch (e) { return json({ ok: false, err: "サーバーから通知先につながりません：" + String(e.message || e).slice(0, 100) }); }
    }
    if (P0 === "/discord" && request.method === "POST") return discordCmd(request, env, ctx);
    if (P0 === "/admin/discord-setup" && request.method === "POST") {   // /server コマンドを Discord に登録する
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      const id = String(env.DISCORD_APP_ID || "").trim(), tk = String(env.DISCORD_BOT_TOKEN || "").trim();
      if (!/^\d{15,22}$/.test(id) || !tk) return json({ ok: false, err: "DISCORD_APP_ID か DISCORD_BOT_TOKEN が未設定です" });
      const choices = [["状態を見る", "status"], ["サーバー2をオン", "on2"], ["サーバー2をオフ", "off2"], ["メンテナンス開始", "stop"], ["メンテナンス終了", "start"]].map(c => ({ name: c[0], value: c[1] }));
      const r = await fetch("https://discord.com/api/v10/applications/" + id + "/commands", { method: "PUT", headers: { authorization: "Bot " + tk, "content-type": "application/json", "user-agent": "DiscordBot (https://workers.dev, 1.0)" },
        body: JSON.stringify([{ name: "server", description: "インクバトル3Dのサーバー操作", default_member_permissions: "0", options: [{ type: 3, name: "action", description: "やること", required: true, choices }] }]) });
      return json(r.ok ? { ok: true } : { ok: false, err: "Discordが断りました（" + r.status + "）" });
    }
    if (P0 === "/admin/delay") {
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      let q = "";
      if (request.method === "POST") {
        const b = await request.json().catch(() => ({})), ms = Math.floor(Number(b.ms)), min = Math.floor(Number(b.min));
        if (ms !== 0 && !(ms >= 100 && ms <= 5000 && min >= 1 && min <= 30)) return json({ ok: false, err: "遅さは100〜5000ミリ秒、時間は1〜30分です" }, 400);
        q = "?ms=" + ms + "&until=" + (ms ? Date.now() + min * 60000 : 0) + (b.wave ? "&wave=1" : "");
      }
      const d = await (await env.STATS.getByName("main").fetch("https://do.internal/__delay" + q)).json();
      slowMem.ms = d.ms; slowMem.until = d.until; slowMem.wave = d.wave; slowMem.at = Date.now();
      return json({ ok: true, ms: d.ms, until: d.until, wave: d.wave, now: Date.now() });
    }
    if (P0 === "/admin/switch") {
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      const tok = String(env.CF_SWITCH_TOKEN || "").trim(), acc = String(env.CF_ACCOUNT_ID || "").trim();
      if (!tok || !/^[0-9a-f]{32}$/i.test(acc)) return json({ ok: false, err: "CF_SWITCH_TOKEN か CF_ACCOUNT_ID が未設定です" });
      const url2 = "https://api.cloudflare.com/client/v4/accounts/" + acc + "/workers/scripts/ink3d-plaza-2/subdomain";
      const call = async body => {
        const r = await fetch(url2, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: body && JSON.stringify(body) });
        const j = await r.json().catch(() => null);
        if (!j || !j.success) throw new Error((j && j.errors && j.errors[0] && j.errors[0].message) || "HTTP " + r.status);
        return j.result;
      };
      try {
        let now2 = await call();
        if (request.method === "POST") {
          const b = await request.json().catch(() => ({}));
          if (typeof b.on !== "boolean") return json({ ok: false, err: "bad request" }, 400);
          now2 = await call({ enabled: b.on, previews_enabled: !!now2.previews_enabled });
          const tp = String(env.NTFY_TOPIC || (discordUrl(env) ? "discord-only" : "")).trim();
          if (tp) ctx.waitUntil(pushSend(env, "https://ntfy.sh/" + tp, { method: "POST", body: "サーバー2を監視サイトから" + (b.on ? "オン" : "オフ") + "にしました", headers: { Title: "Ink3D", ...clickTo(env, "rec") } }).catch(() => {}));
        }
        return json({ ok: true, on: !!now2.enabled });
      } catch (e) { return json({ ok: false, err: String((e && e.message) || e).slice(0, 160) }); }
    }
    // 設定の点検：入っているかどうかだけを返す（値は返さない）
    if (P0 === "/admin/config") {
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      const has = n => !!String(env[n] || "").trim();
      return json({ ok: true, keyLen: k.length >= 16, set: Object.fromEntries(["NTFY_TOPIC", "CF_API_TOKEN", "CF_ACCOUNT_ID", "CF_SWITCH_TOKEN", "DISCORD_WEBHOOK"].map(n => [n, has(n)])) });
    }
    // サーバー1を時間を決めてオフにする。戻すのは1分ごとの確認（URLがオフでも動く）
    if (P0 === "/admin/switch1" && request.method === "POST") {
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      const b = await request.json().catch(() => ({})), min = Math.floor(Number(b.min));
      if (!(min >= 1 && min <= 30)) return json({ ok: false, err: "時間は1〜30分です" }, 400);
      try {
        await sub1(env, null);   // 先にトークンが使えるか確かめる
        const until = Date.now() + min * 60000, db = env.STATS.getByName("main");
        await db.fetch("https://do.internal/__off1?until=" + until);   // 戻す時刻を先に残してからオフにする
        ctx.waitUntil(new Promise(r => setTimeout(r, 1500)).then(() => sub1(env, false)).catch(e => logErr(env, "サーバー1のオフ", e)));
        return json({ ok: true, until });
      } catch (e) { return json({ ok: false, err: String((e && e.message) || e).slice(0, 160) }); }
    }
    if (P0 === "/admin/restart" || P0 === "/admin/srverr" || P0 === "/admin/tables" || P0 === "/admin/rows") {
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      if (P0 === "/admin/srverr") return json(await (await env.STATS.getByName("main").fetch("https://do.internal/__err")).json());
      if (P0 === "/admin/rows") return json(await (await env.STATS.getByName("main").fetch("https://do.internal/__rows")).json());
      if (P0 === "/admin/tables") return json(await (await env.STATS.getByName("main").fetch("https://do.internal/__tables")).json());
      if (request.method !== "POST") return json({ ok: false, err: "bad request" }, 400);
      return json(await restart2(env, "監視サイトから"));
    }
    if (P0 === "/admin/check" && request.method === "POST") {
      const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
      if (!k || k.length < 8 || g !== k) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
      return json(await runCheck(env, ctx));
    }
    if (P0 === "/admin/cf-usage" && request.method === "GET") return cfUsage(request, env);
    const isPlazaPath = P0 === "/ws" || P0 === "/info";
    const isLive = /^\/(mm|lfm|spec|pr)(\/|$)/.test(P0);
    const isLight = P0 === "/rot" || P0 === "/shop/today" || P0 === "/health";
    const isSubAdmin = /^\/admin\/(live|usage|alerts|alert-test|ccu)$/.test(P0);          // 2台目でも、使用量・通知・ライブの状態は運営が見られる
    if (role === "plaza" && !(isPlazaPath || isLive || isLight || isSubAdmin)) return json({ ok: false, err: "not served here", role }, 404);
    if (role === "data" && isPlazaPath) return json({ ok: false, err: "not served here", role }, 404);
    // 毎日のギア入荷：日本時間の朝6時に入れかわる「その日の種(seed)」を配る（保存はしません。ゲームがseedから品ぞろえを決めます）
    if (url.pathname === "/shop/today") {
      const now = Number(env.FAKE_NOW) > 0 ? Number(env.FAKE_NOW) : Date.now();
      const id = new Date(now + 3 * 3600 * 1000).toISOString().slice(0, 10);       // 日本時間 朝6時が日の区切り
      const next = Date.parse(id + "T00:00:00Z") - 3 * 3600 * 1000 + 86400000;
      return json({ ok: true, id, seed: fnv1a("ink3d-shop|" + id + "|" + (env.SHOP_SALT || "")), next, now });
    }
    // 2時間ごとのステージ×ルールの入れかわり：サーバーの時計(now)と、組み合わせをずらす数(salt)を配る。組み合わせそのものは、ゲームが番号(slot+salt)から決めます
    // salt は Cloudflare の「変数とシークレット」に ROT_SALT（整数）を入れると変えられます（入れなければ0）
    if (url.pathname === "/rot") {
      const now = Number(env.FAKE_NOW) > 0 ? Number(env.FAKE_NOW) : Date.now();
      const sv = Math.floor(Number(env.ROT_SALT));
      const salt = Number.isFinite(sv) ? Math.max(-100000, Math.min(100000, sv)) : 0;
      return json({ ok: true, now, salt, len: 7200000, slot: Math.floor(now / 7200000) });
    }
    // 練習用：HEALTH_DELAY_MS（ミリ秒、最大5000）を入れている間だけ、/health の返事を遅らせる
// 監視サイトの「応答を遅くするスイッチ」と HEALTH_DELAY_MS（練習用。最大5000ミリ秒）
    if (url.pathname === "/health") {
      if (env.STATS && Date.now() - slowMem.at > 15000) {   // 返事は待たせず、裏で読み直す
        slowMem.at = Date.now();
        ctx.waitUntil(env.STATS.getByName("main").fetch("https://do.internal/__delay").then(r => r.json()).then(d => { slowMem.ms = d.ms; slowMem.until = d.until; slowMem.wave = d.wave; }).catch(() => {}));
      }
      // 波：40秒周期で 0 から指定の遅さまで上下する
      const swing = slowMem.wave ? (1 - Math.cos(Date.now() / 40000 * 2 * Math.PI)) / 2 : 1;
      const wait = Math.max(Number(env.HEALTH_DELAY_MS) || 0, Date.now() < slowMem.until ? Math.round(slowMem.ms * swing) : 0);
      if (wait > 0) await new Promise(r => setTimeout(r, Math.min(wait, 5000)));
    }
    if (url.pathname === "/health") return json({ ok: true, ver: VER, t: Date.now(), chat: String(env.CHAT_MODE || "free"), role, serves: role === "plaza" ? ["plaza", "live", "clock", "shop"] : role === "data" ? ["data", "live", "clock", "shop"] : ["plaza", "live", "data", "clock", "shop"] });

    // 試合結果・ランキング・フェスの集計・管理は、1つの Stats に集めます
    if (/^\/(stat|stats|rank|fest|admin|err|errs|fb|mm|mv|bk|goal|fr|ud|mt|ann|lfm|spec|pr|wev|cfg|tour|rec|announce|visit|result|bal|flags|gf|gift|code|live|board)(\/|$)/.test(url.pathname)) {
      const h = new Headers(request.headers);
      h.set("x-ip", request.headers.get("CF-Connecting-IP") || "");
      const stub = env.STATS.getByName("main");
      // ---- 全員のゲームが読むもの（/rec＝運営の記録、/announce＝お知らせ）は、サーバーの手前（エッジ）に少しためて、Durable Object を呼ぶ回数をへらす
      const edge = typeof caches !== "undefined" && caches.default ? caches.default : null, CP = { "/rec": 20, "/announce": 15, "/flags": 20, "/gf": 5, "/live": 20 };
      if (edge && request.method === "GET" && CP[url.pathname]) {
        const ek = new Request("https://cache.invalid" + url.pathname);
        const hit = await edge.match(ek);
        if (hit) return hit;
        const r0 = await stub.fetch(new Request(request.url, { method: "GET", headers: h }));
        if (!r0.ok) return r0;
        const c = new Response(r0.body, r0);
        c.headers.set("Cache-Control", "public, max-age=" + CP[url.pathname]);
        const put = edge.put(ek, c.clone()).catch(() => {});
        if (ctx && ctx.waitUntil) ctx.waitUntil(put);
        return c;
      }
      const r = await stub.fetch(new Request(request.url, { method: request.method, headers: h, body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.text() }));
      if (edge && r.ok && request.method === "POST") {
        const dk = /^\/admin\/rec-/.test(url.pathname) ? "/rec" : /^\/admin\/announce-/.test(url.pathname) ? "/announce" : /^\/admin\/flags-/.test(url.pathname) ? "/flags" : /^\/admin\/gf-/.test(url.pathname) ? "/gf" : "";
        if (dk) { const d = edge.delete(new Request("https://cache.invalid" + dk)).catch(() => {}); if (ctx && ctx.waitUntil) ctx.waitUntil(d); }
      }
      return r;
    }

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
const slowMem = { ms: 0, until: 0, at: 0 };
export default APP;
// サーバーの中で起きたエラーを残す（場所と内容だけ。IPは残さない）
const _fetch = APP.fetch, _sched = APP.scheduled;
APP.fetch = async function (request, env, ctx) {
  try { return await _fetch.call(APP, request, env, ctx); }
  catch (e) { await logErr(env, new URL(request.url).pathname, e); return json({ ok: false, err: "server error" }, 500); }
};
APP.scheduled = async function (ev, env, ctx) {
  try { await _sched.call(APP, ev, env, ctx); }
  catch (e) { await logErr(env, "1分ごとの確認", e); throw e; }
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

// 言葉のフィルター：記号・空白・全角半角・カタカナ/ひらがなの違いをならしてから調べる
const toKana = (s) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const normTxt = (s) => toKana(String(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""));
// 個人情報・外へさそう言葉（ひろばでは送れない）
const PII = [
  /https?|www|\.com|\.net|\.jp|\.org|\.io|\.gg|\.me|\.ly|\.tv|\.xyz|どっとこむ|どっとじぇいぴー/,
  /instagram|いんすた|insta|discord|でぃすこ|twitter|ついった|tiktok|てぃっくとっく|snapchat|すなっぷ|kakao|かかお|telegram|てれぐらむ|youtube.*ちゃんねる/,
  /(らいん|line).*(id|あいでぃ|こうかん|交換|おしえ|教え|ついか|追加|ぐるーぷ|ふれんど|きいて|おくる|はいって)|(id|あいでぃ|こうかん|交換|おしえ|教え|ついか|追加).*(らいん|line)/,
  /めあど|めーるあどれす|でんわばんごう|電話番号|じゅうしょ|住所|ほんみょう|本名|がっこうめい|学校名|おしえて.*(じゅうしょ|なまえ|がっこう)/,
];
// 禁止の言葉（暴言・性的な言葉）。誤検出が多いものは、後ろの文字で除いています
const NG = [
  /しね(?!ま|ん|っと)|しんで(?!ん|ぃ)|しんじまえ|しんでしまえ|ころす|ころし(?!あ)|ころせ|くたばれ|きえろ|きえてしまえ/,
  /死ね|死んで|氏ね|殺す|殺し|殺せ|消えろ|自殺|じさつ/,
  /ぶす|ぶさいく|でぶ|きもい|きしょい|きしょ(?!う)|うざい|うざ(?!わ)|くそ(?!う)|ばか(?!り)|馬鹿|あほ(?!う)|阿呆|かす(?!み|て|が)/,
  /せっくす|えっち|えろ|ちんこ|ちんちん|まんこ|おっぱい|ぽるの|ふぇら|おなにー|ろり(?!ー)|しょた/,
  /fuck|shit|bitch|dick|pussy|nigg|kys|retard|rape/,
];
function chatBad(text) {
  const n = normTxt(text);
  if (!n) return "empty";
  if (/@/.test(String(text).normalize("NFKC"))) return "pii";
  const digits = (String(text).normalize("NFKC").match(/\d/g) || []).length;
  if (digits >= 7) return "pii";
  for (const re of PII) if (re.test(n)) return "pii";
  for (const re of NG) if (re.test(n)) return "ng";
  return "";
}
function cleanChat(m) {
  if (typeof m !== "string") return "";
  let t = m.replace(/[\u0000-\u001f\u007f<>&"'`\\\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\s+/g, " ").trim();
  t = t.replace(/(.)\1{3,}/gu, "$1$1$1");                   // 同じ文字の連打は3つまで
  return Array.from(t).slice(0, CHAT_MAX).join("");
}

// ご意見に、個人情報や外へさそう言葉が入っていないか（暴言は、運営が読むので止めません）
function piiBad(text) {
  const raw = String(text).normalize("NFKC");
  if (/@/.test(raw)) return true;
  if ((raw.match(/\d/g) || []).length >= 9) return true;                 // 電話番号など
  const n = normTxt(text);
  return PII.some((re) => re.test(n));
}

async function badKey(env, g) {   // まちがった ADMIN_KEY を数える（入力が空のときは数えない。IPは残さない）
  if (g) try { await env.STATS.getByName("main").fetch("https://do.internal/__bad"); } catch {}
}
async function runCheck(env, ctx) {
  const base = "https://ink3d-plaza.mjgj79044-0fd.workers.dev", out = [];
  for (const [name, path] of [["サーバー1の応答", "/health"], ["メンテ状態", "/rec"], ["ショップ", "/shop/today"], ["ステージの入れかわり", "/rot"], ["ランキング", "/rank"], ["試合の集計", "/stats"], ["みんなの目標", "/goal/state"], ["サーバー2の応答", null]]) {
    let ok = false, why = "";
    try {
      const r = path ? await APP.fetch(new Request(base + path), env, ctx) : await fetch("https://ink3d-plaza-2.mjgj79044-0fd.workers.dev/health", { signal: AbortSignal.timeout(10000) });
      const j = await r.json(); ok = r.ok && !!j && j.ok !== false; if (!ok) why = (j && j.err) || "HTTP " + r.status;
    } catch (e) { why = String((e && e.message) || e).slice(0, 60); }
    out.push([name, ok ? 1 : 0, why]);
  }
  await env.STATS.getByName("main").fetch("https://do.internal/__check", { method: "POST", body: JSON.stringify(out) });
  return { ok: true, t: Date.now(), list: out };
}
// サーバー2の停止を1分ごとの確認で知らせる：最初の5分は毎分、そのあとは10分おき。戻ったら1回
// 通知を押すと監視サイトの関係する場所が開く（環境変数 MONITOR_URL がある時だけ）
// DISCORD_WEBHOOK があれば Discord へ、なければ ntfy へ送る（ntfy.sh は Cloudflare からだと上限に当たりやすい）
function discordUrl(env) { const u = String((env && env.DISCORD_WEBHOOK) || "").trim(); return /^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(u) ? u : ""; }
function pushSend(env, url, init) {
  const dc = discordUrl(env);
  if (!dc) return fetch(url, init);
  const h = (init && init.headers) || {}, urgent = h.Priority === "urgent";
  const content = ((urgent ? "@everyone " : "") + String((init && init.body) || "") + (h.Click ? "\n<" + h.Click + ">" : "")).slice(0, 1900);
  return fetch(dc, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ content, allowed_mentions: { parse: urgent ? ["everyone"] : [] } }) });
}
// Discord の /server コマンド。本物の通信で、本人（DISCORD_OWNER_ID）の時だけ動く
async function discordCmd(request, env, ctx) {
  const hex = h => new Uint8Array((String(h).match(/../g) || []).map(x => parseInt(x, 16)));
  const pub = String(env.DISCORD_PUBLIC_KEY || "").trim(), sig = request.headers.get("x-signature-ed25519") || "", ts = request.headers.get("x-signature-timestamp") || "", body = await request.text();
  let good = false;
  try { if (/^[0-9a-f]{64}$/i.test(pub) && /^[0-9a-f]{128}$/i.test(sig) && body.length < 20000) { const key = await crypto.subtle.importKey("raw", hex(pub), { name: "Ed25519" }, false, ["verify"]); good = await crypto.subtle.verify({ name: "Ed25519" }, key, hex(sig), new TextEncoder().encode(ts + body)); } } catch (e) {}
  if (!good) return new Response("bad signature", { status: 401 });
  const it = JSON.parse(body), reply = (content, type = 4) => json({ type, data: { content, flags: 64 } });
  if (it.type === 1) return json({ type: 1 });
  const user = String(((it.member && it.member.user) || it.user || {}).id || ""), owner = String(env.DISCORD_OWNER_ID || "").trim();
  if (!owner || user !== owner) return reply("この操作は、持ち主だけが使えます");
  if (it.type !== 2 || !it.data || it.data.name !== "server") return reply("知らないコマンドです");
  const action = String(((it.data.options || [])[0] || {}).value || "");
  const call = async (path, b) => (await APP.fetch(new Request(new URL(path, request.url), { method: b ? "POST" : "GET", headers: { "x-admin-key": env.ADMIN_KEY || "", "content-type": "application/json" }, body: b && JSON.stringify(b) }), env, ctx)).json();
  const run = async () => {
    if (action === "on2" || action === "off2") { const j = await call("/admin/switch", { on: action === "on2" }); return j.ok ? "✅ サーバー2を" + (j.on ? "オン" : "オフ") + "にしました" : "❌ " + j.err; }
    if (action === "stop" || action === "start") { const j = await call("/admin/rec-patch", { patch: { stopped: action === "stop" ? true : null } }); return j.ok ? (action === "stop" ? "✅ メンテナンスを開始しました" : "✅ メンテナンスを終了しました") + "（ゲームへの反映は少し遅れます）" : "❌ " + j.err; }
    const a = await call("/admin/switch").catch(() => ({})), b = await call("/rec").catch(() => ({}));
    return "サーバー1：動いています\nメンテナンス：" + (!b.ok ? "確認できません" : b.rec && b.rec.stopped ? "🛑 中" : "なし") + "\nサーバー2：" + (a.ok ? (a.on ? "🟢 オン" : "⚪ オフ") : "確認できません（" + (a.err || "") + "）");
  };
  // 3秒以内に返事がいるので、先に受け付けてから結果を書きこむ
  ctx.waitUntil(run().catch(e => "❌ " + String(e.message || e).slice(0, 150)).then(content => fetch("https://discord.com/api/v10/webhooks/" + it.application_id + "/" + it.token + "/messages/@original", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ content }) })));
  return json({ type: 5, data: { flags: 64 } });
}
function cardFor(m) { return /使用|読み取り|枠|80%|90%/.test(m) ? "gauge" : /遅/.test(m) ? "seis" : "rec"; }
function clickTo(env, card) {
  const u = String((env && env.MONITOR_URL) || "").trim().replace(/#.*$/, "");
  return /^https:\/\/[!-~]+$/.test(u) ? { Click: u + "#card-" + card } : {};
}
async function tellDown(env, m, outages) {
  const open = outages.find(o => o[0] === 2 && o[2] === 0), back = outages.find(o => o[0] === 2 && o[2] === m - 1);
  let msg = "";
  if (open) { const d = m - open[1]; if (d < 5 || d % 10 === 0) msg = "🚨 サーバー2が応答していません（" + (d + 1) + "分目）"; }
  else if (back) msg = "✅ サーバー2が復帰しました（停止 " + (back[2] - back[1] + 1) + "分）";
  if (open && m - open[1] === 10 && env.CF_SWITCH_TOKEN) {
    const r = await restart2(env, "自動復旧");
    msg += "\n自動で再起動を1回試しました：" + (r.ok ? "実行できました" : "失敗（" + r.err + "）");
  }
  if (!msg) return;
  const tp = String(env.NTFY_TOPIC || "").trim(), dc = String(env.DISCORD_WEBHOOK || "").trim(), jobs = [];
  if (/^[A-Za-z0-9_-]{6,64}$/.test(tp)) jobs.push(fetch("https://ntfy.sh/" + tp, { method: "POST", body: msg, headers: { Title: "Ink3D", ...clickTo(env, cardFor(msg)), Priority: "urgent", Tags: "rotating_light" } }));
  if (dc.startsWith("https://discord.com/api/webhooks/")) jobs.push(fetch(dc, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ content: "@everyone " + msg }) }));
  await Promise.allSettled(jobs);
}
async function logErr(env, where, e) {
  try { await env.STATS.getByName("main").fetch("https://do.internal/__err", { method: "POST", body: JSON.stringify({ w: String(where).slice(0, 60), m: String((e && e.message) || e).slice(0, 200) }) }); } catch {}
}
// サーバー2の再起動：いま配信している版を、もう一度配信し直す
async function restart2(env, why) {
  const tok = String(env.CF_SWITCH_TOKEN || "").trim(), acc = String(env.CF_ACCOUNT_ID || "").trim();
  if (!tok || !/^[0-9a-f]{32}$/i.test(acc)) return { ok: false, err: "CF_SWITCH_TOKEN か CF_ACCOUNT_ID が未設定です" };
  const url = "https://api.cloudflare.com/client/v4/accounts/" + acc + "/workers/scripts/ink3d-plaza-2/deployments";
  const call = async body => {
    const r = await fetch(url, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: body && JSON.stringify(body) });
    const j = await r.json().catch(() => null);
    if (!j || !j.success) throw new Error((j && j.errors && j.errors[0] && j.errors[0].message) || "HTTP " + r.status);
    return j.result;
  };
  try {
    const cur = await call(), d = cur && cur.deployments && cur.deployments[0];
    if (!d) return { ok: false, err: "配信中の版が見つかりません" };
    await call({ strategy: "percentage", versions: d.versions.map(v => ({ version_id: v.version_id, percentage: v.percentage })), annotations: { "workers/message": "restart " + why } });
    return { ok: true };
  } catch (e) { await logErr(env, "再起動", e); return { ok: false, err: String((e && e.message) || e).slice(0, 160) }; }
}
async function sub1(env, on) {   // on が null なら状態を読むだけ
  const tok = String(env.CF_SWITCH_TOKEN || "").trim(), acc = String(env.CF_ACCOUNT_ID || "").trim();
  if (!tok || !/^[0-9a-f]{32}$/i.test(acc)) throw new Error("CF_SWITCH_TOKEN か CF_ACCOUNT_ID が未設定です");
  const url = "https://api.cloudflare.com/client/v4/accounts/" + acc + "/workers/scripts/ink3d-plaza/subdomain";
  const call = async body => {
    const r = await fetch(url, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: body && JSON.stringify(body) });
    const j = await r.json().catch(() => null);
    if (!j || !j.success) throw new Error((j && j.errors && j.errors[0] && j.errors[0].message) || "HTTP " + r.status);
    return j.result;
  };
  const cur = await call();
  return on === null ? cur : call({ enabled: on, previews_enabled: !!cur.previews_enabled });
}
async function restore1(env, t) {
  try {
    const db = env.STATS.getByName("main"), j = await (await db.fetch("https://do.internal/__off1")).json();
    if (!j.until || t < j.until) return;
    await sub1(env, true);
    await db.fetch("https://do.internal/__off1?until=0");
    const tp = String(env.NTFY_TOPIC || (discordUrl(env) ? "discord-only" : "")).trim();
    if (tp) await pushSend(env, "https://ntfy.sh/" + tp, { method: "POST", body: "サーバー1を自動でオンに戻しました", headers: { Title: "Ink3D", ...clickTo(env, "rec") } });
  } catch (e) { await logErr(env, "サーバー1を戻す", e); }
}
// タイマーつきの停止：時間が来たら元に戻す
async function restoreOff(env, ctx, t) {
  if (!env.ADMIN_KEY) return;
  const call = async (path, body) => (await APP.fetch(new Request("https://ink3d-plaza.mjgj79044-0fd.workers.dev" + path, { method: body ? "POST" : "GET", headers: { "x-admin-key": env.ADMIN_KEY, "content-type": "application/json" }, body: body && JSON.stringify(body) }), env, ctx)).json();
  const rec = ((await call("/admin/rec-get")) || {}).rec, until = rec && rec.offUntil;
  if (!until) return;
  const done = Object.keys(until).filter(k => until[k] && t >= until[k]);
  if (!done.length) return;
  const off = Object.assign({}, rec.off), rest = Object.assign({}, until), patch = {};
  for (const k of done) { delete rest[k]; if (k === "chat") { if (rec.chat === "off") patch.chat = null; } else off[k] = false; }
  Object.assign(patch, { off, offUntil: rest });
  const r = await call("/admin/rec-patch", { patch });
  if (!r || !r.ok) throw new Error((r && r.err) || "書き込めません");
  const tp = String(env.NTFY_TOPIC || (discordUrl(env) ? "discord-only" : "")).trim(), NAME = { chat: "チャット", mm: "クイックマッチ", fb: "ご意見の送信", stat: "試合結果の送信", plaza: "ひろばへの入室" };
  if (tp) await pushSend(env, "https://ntfy.sh/" + tp, { method: "POST", body: "時間が来たので再開しました：" + done.map(k => NAME[k] || k).join("、"), headers: { Title: "Ink3D", ...clickTo(env, "rec") } }).catch(() => {});
}
// 読み取りが上限の80%を超えたら、1日1回知らせる
async function rowsAlert(env) {
  const tp = String(env.NTFY_TOPIC || (discordUrl(env) ? "discord-only" : "")).trim();
  if (!tp || !env.ADMIN_KEY) return;
  const u = await (await cfUsage(new Request("https://do.internal", { headers: { "x-admin-key": env.ADMIN_KEY } }), env)).json();
  if (!u.ok || !(u.rowsRead >= 4000000)) return;
  const f = await (await env.STATS.getByName("main").fetch("https://do.internal/__rowwarn?d=" + u.day)).json();
  if (!f.first) return;
  await pushSend(env, "https://ntfy.sh/" + tp, { method: "POST", body: "⚠ データベースの読み取りが " + u.rowsRead.toLocaleString() + " / 5,000,000行です。超えると朝9時まで使えなくなります。監視サイトなどを閉じてください", headers: { Title: "Ink3D", ...clickTo(env, "gauge"), Priority: "urgent", Tags: "rotating_light" } });
}
// レポートを送る時か。既定は6時間ごと（日本時間の2:55・8:55・14:55・20:55）。REPORT_HOURS で 1,2,3,4,6,8,12,24 に変えられる
function reportDue(env, m) { const h = Number(env && env.REPORT_HOURS), step = ([1, 2, 3, 4, 6, 8, 12, 24].includes(h) ? h : 6) * 60; return m % step === 1435 % step; }
// 定期レポートのカード。緑＝良好、黄＝注意、赤＝要確認
function reportCard(env, d, use) {
  const used = Number(String(use).split("/")[0].replace(/[^0-9]/g, "")) || 0, ups = [d.u1, d.u2].filter(v => v != null);
  const bad = ups.some(v => v < 95) || used >= 95000, warn = !ups.length || ups.some(v => v < 99.5) || used >= 80000 || d.outages > 0;
  const pc = v => v == null ? "記録なし" : (v >= 99.5 ? "🟢 " : v >= 95 ? "🟡 " : "🔴 ") + v.toFixed(2) + "%";
  const card = { title: (bad ? "🔴 定期レポート：要確認" : warn ? "🟡 定期レポート：注意" : "🟢 定期レポート：良好"), color: bad ? 0xe74c3c : warn ? 0xf1c40f : 0x2ecc71, timestamp: new Date().toISOString(),
    fields: [{ name: "サーバー1 稼働率（24時間）", value: pc(d.u1), inline: true }, { name: "サーバー2 稼働率（24時間）", value: pc(d.u2), inline: true },
      { name: "今日の使用量（朝9時から）", value: String(use), inline: false }, { name: "ピーク人数", value: d.peak + "人", inline: true }, { name: "停止", value: d.outages + "回", inline: true }] };
  const link = clickTo(env, used >= 80000 ? "gauge" : "rec").Click;
  if (link) card.url = link;
  return card;
}
async function sendReport(env) {
  const tp = String(env.NTFY_TOPIC || (discordUrl(env) ? "discord-only" : "")).trim();
  if (!discordUrl({ DISCORD_WEBHOOK: env.DISCORD_REPORT_WEBHOOK }) && !/^[A-Za-z0-9_-]{6,64}$/.test(tp)) return { ok: false, err: "通知先（DISCORD_WEBHOOK など）が未設定です" };
  const d = await (await env.STATS.getByName("main").fetch("https://do.internal/__report")).json();
  let use = "取得できません";
  try { const u = await (await cfUsage(new Request("https://do.internal", { headers: { "x-admin-key": env.ADMIN_KEY } }), env)).json(); if (u.ok) use = u.total.toLocaleString() + " / 100,000回"; } catch {}
  const pc = v => v == null ? "記録なし" : v.toFixed(2) + "%";
  const msg = "【定期レポート】\n稼働率（24時間）\n サーバー1：" + pc(d.u1) + "\n サーバー2：" + pc(d.u2) + "\n今日の使用量：" + use + "\nピーク人数：" + d.peak + "人\n停止：" + d.outages + "回";
  // レポート用のウェブフックがあればそちらへ。Discord にはカードの形で送る
  const rw = discordUrl({ DISCORD_WEBHOOK: env.DISCORD_REPORT_WEBHOOK }), dc = rw || discordUrl(env);
  let r;
  if (dc) r = await fetch(dc, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ embeds: [reportCard(env, d, use)], allowed_mentions: { parse: [] } }) });
  else r = await pushSend(env, "https://ntfy.sh/" + tp, { method: "POST", body: msg, headers: { Title: "Ink3D", ...clickTo(env, cardFor(msg)) } });
  const via = dc ? "Discord" : "ntfy";
  return r.ok ? { ok: true, via, separate: !!rw } : { ok: false, err: via + "が断りました（" + r.status + "）" };
}
let CFU = null;
async function cfUsage(request, env) {
  const k = env.ADMIN_KEY, g = request.headers.get("x-admin-key") || "";
  if (!k || k.length < 8 || g.length !== k.length) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
  let d = 0; for (let i = 0; i < k.length; i++) d |= k.charCodeAt(i) ^ g.charCodeAt(i);
  if (d !== 0) { await badKey(env, g); return json({ ok: false, err: "forbidden" }, 403); }
  const tok = String(env.CF_API_TOKEN || "").trim(), acc = String(env.CF_ACCOUNT_ID || "").trim();
  if (!tok || !/^[0-9a-f]{32}$/i.test(acc)) return json({ ok: false, err: "CF_API_TOKEN か CF_ACCOUNT_ID が未設定か、形がちがいます" });
  const now = Date.now();
  if (CFU && now - CFU.now < 10000) return json(CFU);   // 10秒は使い回す
  const day = new Date(now).toISOString().slice(0, 10);
  const ask = async (node, dim) => {
    const query = `{viewer{accounts(filter:{accountTag:"${acc}"}){rows:${node}(limit:1000,filter:{datetime_geq:"${day}T00:00:00Z",datetime_leq:"${new Date(now).toISOString()}"}){${dim}}}}}`;
    const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ query }) });
    const j = await r.json().catch(() => null), a = j && j.data && j.data.viewer && j.data.viewer.accounts;
    if (!a || !a[0]) throw new Error((j && j.errors && j.errors[0] && j.errors[0].message) || "HTTP " + r.status);
    return a[0].rows;
  };
  try {
    const w = await ask("workersInvocationsAdaptive", "sum{requests errors}quantiles{cpuTimeP50 cpuTimeP99}dimensions{scriptName datetimeHour}");
    const scripts = {}; for (const r of await ask("workersInvocationsAdaptive", "sum{requests}dimensions{scriptName}")) scripts[r.dimensions.scriptName] = (scripts[r.dimensions.scriptName] || 0) + r.sum.requests;
    let dobj = null;
    try { dobj = (await ask("durableObjectsInvocationsAdaptiveGroups", "sum{requests}")).reduce((n, r) => n + r.sum.requests, 0); } catch { dobj = null; }
    // データベースの読み取り・書き込み行数（無料枠は1日に読み取り500万行・書き込み10万行）
    let rowsRead = null, rowsWritten = null, rowsErr = "";
    try {
      const q = `{viewer{accounts(filter:{accountTag:"${acc}"}){rows:durableObjectsPeriodicGroups(limit:1000,filter:{date_geq:"${day}",date_leq:"${day}"}){sum{rowsRead rowsWritten}}}}}`;
      const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ query: q }) });
      const j = await r.json(), a = j && j.data && j.data.viewer && j.data.viewer.accounts;
      if (!a || !a[0]) throw new Error((j && j.errors && j.errors[0] && j.errors[0].message) || "HTTP " + r.status);
      rowsRead = a[0].rows.reduce((n, x) => n + (x.sum.rowsRead || 0), 0); rowsWritten = a[0].rows.reduce((n, x) => n + (x.sum.rowsWritten || 0), 0);
    } catch (e) { rowsErr = String((e && e.message) || e).slice(0, 120); }
    CFU = { ok: true, rowsRead, rowsWritten, rowsErr, now, day, total: Object.values(scripts).reduce((n, x) => n + x, 0), scripts, dobj, limit: 100000,
      hours: w.map(r => ({ h: r.dimensions.datetimeHour, s: r.dimensions.scriptName, n: r.sum.requests, e: r.sum.errors, p50: r.quantiles.cpuTimeP50, p99: r.quantiles.cpuTimeP99 })) };
    return json(CFU);
  } catch (e) { return json({ ok: false, err: String((e && e.message) || e).slice(0, 160) }); }
}

export class Plaza {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.lastSnap = 0;
    this.seq = 0;
    // 'ping' と来たら、起こさずに 'pong' を返す（クライアントの生存確認用）
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/info") {
      return json({ ok: true, n: this.ctx.getWebSockets().length, max: MAX_ROOM, ver: VER });
    }
    const socks = this.ctx.getWebSockets();
    if (socks.length >= MAX_ROOM) {
      // 満員：つないでから、満員だと伝えて切る（クライアントは次の部屋を試す）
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
    pair[1].send(JSON.stringify({ t: "hi", id, max: MAX_ROOM, ver: VER, chat: this.chatMode() }));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > 1500) return;
    let d;
    try { d = JSON.parse(msg); } catch { return; }
    if (!d) return;
    if (d.t === "c") return this.chat(ws, d);
    if (d.t !== "p") return;
    const now = Date.now();
    const a = ws.deserializeAttachment() || { id: "?", last: 0, at: 0, p: {} };
    if (now - a.at < MIN_GAP) return;                 // 速すぎるのは捨てる
    a.at = now; a.last = now;
    a.p = Object.assign(a.p || {}, clean(d));
    if (!a.seen) { a.seen = 1; this.seq = 0; this.lastSnap = 0; }   // 新しい人が来たら、すぐ全員にギア・見た目も配る
    ws.serializeAttachment(a);
    if (now - this.lastSnap >= SNAP_GAP) this.snapshot(now);
  }

  chatMode() {
    const m = String(this.env.CHAT_MODE || "free").toLowerCase();
    return m === "off" || m === "preset" ? m : "free";
  }

  // チャット：検査して、問題なければ部屋の全員に配る（サーバーには保存しません）
  chat(ws, d) {
    const a = ws.deserializeAttachment();
    if (!a) return;
    const now = Date.now();
    const rej = (r) => { try { ws.send(JSON.stringify({ t: "cx", r })); } catch {} };
    const mode = this.chatMode();
    if (mode === "off") return rej("off");
    if (!a.seen) return rej("wait");                        // まず位置を送ってから
    if (a.mu && now < a.mu) return rej("mute");
    if (now - (a.cat || 0) < CHAT_GAP) return rej("rate");
    if (!a.cw || now - a.cw > CHAT_WIN) { a.cw = now; a.cn = 0; }
    if ((a.cn || 0) >= CHAT_WIN_MAX) return rej("rate");
    const text = cleanChat(d.m);
    if (!text) return rej("empty");
    if (mode === "preset" && !PRESETS.includes(text)) return rej("preset");
    const isPre = PRESETS.includes(text);
    if (!isPre) {
      const why = chatBad(text);
      if (why) {
        a.bad = (a.bad || 0) + 1;
        if (a.bad >= 3) { a.mu = now + CHAT_MUTE; a.bad = 0; }
        ws.serializeAttachment(a);
        return rej(why);
      }
      const key = normTxt(text);
      if (a.cl === key && now - (a.cat || 0) < 8000) return rej("rate");   // 同じ文のくり返し
      a.cl = key;
    }
    a.cat = now; a.cn = (a.cn || 0) + 1; a.last = now;
    ws.serializeAttachment(a);
    let nm = (a.p && a.p.nm) || "プレイヤー";
    if (chatBad(nm)) nm = "プレイヤー";
    const out = JSON.stringify({ t: "c", id: a.id, nm, m: text, k: isPre ? 1 : 0 });
    for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} }
  }

  snapshot(now) {
    this.lastSnap = now;
    const full = (this.seq++ % FULL_EVERY) === 0;
    const live = [];   // 生きているつなぎ（まだ位置を送っていない人も含む）
    const all = [];    // 位置がある人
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

// ------------------------------------------------------------------
// Stats：試合結果の集計(②)・週ごとのランキング(③)・フェスの集計(③)
//  - Durable Object の SQLite に保存（無料枠: 書き込み10万行/日）
//  - 試合結果は、名前もIDも付けない、匿名の集計だけ
// ------------------------------------------------------------------
const JST = 9 * 3600 * 1000, DAY = 86400000;
const weekId = (now) => {                       // 週の区切り：日本時間の月曜 6:00
  const d = new Date(now + JST), dow = d.getUTCDay(), h = d.getUTCHours();
  let mon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - ((dow + 6) % 7) * DAY;
  if (dow === 1 && h < 6) mon -= 7 * DAY;
  return new Date(mon).toISOString().slice(0, 10);
};
const weekEnd = (id) => Date.parse(id + "T00:00:00Z") - JST + 6 * DAY + 10 * 60 * 1000;  // 日曜0時(日本時間)の10分後
const clI = (v, lo, hi) => { v = Math.floor(Number(v)); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
// ---- ウデマエ（ランクマッチ）：C-〜S+ の11段階、1段階=100点。点数はサーバーが決める（ゲームから送るのは、勝ち負けと強さの設定だけ）
// ---- 不正対策：試合のしるし（トークン）。試合が始まるときにサーバーが発行し、結果を送るときに添える。
//      発行から MT_MIN 秒たっていない・一度使った・別の端末のものは、受けつけない。おかしな報告が5回たまると、ランキングから外れる
const LFM_LIFE = 90000, SPEC_LIFE = 8000, SPEC_MAX = 200;   // 待ち合わせの札は90秒（クイックマッチの待ち時間と同じ）、観戦のデータは8秒で古くなる
const vnum = (v) => { const m = /^(\d{1,3})\.(\d{1,3})$/.exec(String(v || "")); return m ? Number(m[1]) * 1000 + Number(m[2]) : null; };
// ---- 週末イベント：日本時間の土曜0:00〜日曜24:00。みんなの試合数の合計が目標に届くと、参加した人に報酬
const wevInfo = (now) => {
  const j = new Date(now + 9 * 3600000), dow = j.getUTCDay();                  // 0=日 … 6=土
  const back = dow === 6 ? 0 : dow === 0 ? 1 : dow + 1;                        // 直近の土曜までの日数
  const start = Date.UTC(j.getUTCFullYear(), j.getUTCMonth(), j.getUTCDate() - back) - 9 * 3600000;
  return { on: now >= start && now < start + 2 * 86400000, wk: new Date(start + 9 * 3600000).toISOString().slice(0, 10), start, end: start + 2 * 86400000, next: start + 7 * 86400000 };
};
// ---- 大会（シングルエリミネーション）：w = null(未決) / 0(a勝ち) / 1(b勝ち) / -1(不戦で両方なし)、a・b = 選手 / null(空き) / 未設定(前の試合待ち)
const tResolve = (R) => {
  let ch = true;
  while (ch) {
    ch = false;
    for (let r = 0; r < R.length; r++) for (let i = 0; i < R[r].length; i++) {
      const m = R[r][i];
      if (r > 0) for (const s of [0, 1]) { const f = R[r - 1][i * 2 + s], key = s ? "b" : "a"; if (m[key] === undefined && f.w !== null && f.w !== undefined) { m[key] = f.w === -1 ? null : (f.w === 0 ? f.a : f.b); ch = true; } }
      if ((m.w === null || m.w === undefined) && m.a !== undefined && m.b !== undefined) {
        if (m.a === null && m.b === null) { m.w = -1; ch = true; } else if (m.a === null) { m.w = 1; ch = true; } else if (m.b === null) { m.w = 0; ch = true; }
      }
    }
  }
};
const tBuild = (players, size) => {
  const R = [Array.from({ length: size / 2 }, (_, i) => ({ a: players[2 * i] || null, b: players[2 * i + 1] || null, w: null }))];
  for (let n = size / 4; n >= 1; n /= 2) R.push(Array.from({ length: n }, () => ({ w: null })));
  tResolve(R);
  return R;
};
const tPub = (R) => R.map((rd) => rd.map((m) => ({ a: m.a === undefined ? undefined : (m.a ? { nm: m.a.nm } : null), b: m.b === undefined ? undefined : (m.b ? { nm: m.b.nm } : null), w: m.w == null ? null : m.w })));
const MT_MIN = 40, MT_MAX = 40 * 60, MT_NEW_GAP = 15000, SUS_HIDE = 5;
const UD_START = 150, UD_MAX = 1099, UD_GAP = 45000, UD_DAY = 60;
const udDelta = (win, st, d) => {
  const dd = okInt(d, 0, 3) ? d : 1;
  if (win) return Math.round((10 + Math.min(3, Math.max(0, st)) * 2) * [0.5, 1, 1.2, 1.5][dd]);
  return -Math.round(8 * [1.5, 1, 0.9, 0.8][dd]);
};
const okInt = (v, lo, hi) => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const cleanName = (n) => (typeof n === "string" ? n.replace(/[\u0000-\u001f\u007f<>&"']/g, "").trim().slice(0, 12) : "");
const RE_IID = /^[A-Za-z0-9_-]{12,40}$/, RE_VID = /^[A-Za-z0-9_-]{6,40}$/, RE_WK = /^\d{4}-\d{2}-\d{2}$/;

export class Stats {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql; this.rl = new Map(); this.pruned = "";
    for (const q of [
      "CREATE TABLE IF NOT EXISTS agg_wp(wp INT,rule INT,src INT,n INT,w INT,l INT,d INT,k INT,de INT,p INT,PRIMARY KEY(wp,rule,src))",
      "CREATE TABLE IF NOT EXISTS agg_map(map INT,rule INT,n INT,p INT,PRIMARY KEY(map,rule))",
      "CREATE TABLE IF NOT EXISTS day_cnt(day TEXT PRIMARY KEY,n INT)",
      "CREATE TABLE IF NOT EXISTS rk(wk TEXT,iid TEXT,name TEXT,m INT,w INT,k INT,p INT,t INT,PRIMARY KEY(wk,iid))",
      "CREATE TABLE IF NOT EXISTS fest(wk TEXT,vid TEXT,t INT,m INT,w INT,p INT,k INT,u INT,PRIMARY KEY(wk,vid))",
      "CREATE TABLE IF NOT EXISTS fest_final(wk TEXT PRIMARY KEY,j TEXT)",
      "CREATE TABLE IF NOT EXISTS hidden(iid TEXT PRIMARY KEY)",
      "CREATE TABLE IF NOT EXISTS errs(sig TEXT PRIMARY KEY,ver TEXT,msg TEXT,stack TEXT,env TEXT,ctx TEXT,n INT,first INT,last INT)",
      "CREATE TABLE IF NOT EXISTS errdev(sig TEXT,iid TEXT,PRIMARY KEY(sig,iid))",
      "CREATE TABLE IF NOT EXISTS fb(id INTEGER PRIMARY KEY AUTOINCREMENT,t INT,cat TEXT,msg TEXT,ver TEXT,env TEXT,iid TEXT,st INT)",
      "CREATE TABLE IF NOT EXISTS mmq(tk TEXT PRIMARY KEY,iid TEXT,md INT,cap INT,t INT,room TEXT,role INT,n INT)",
      "CREATE TABLE IF NOT EXISTS mvh(k TEXT PRIMARY KEY,j TEXT)",
      "CREATE TABLE IF NOT EXISTS bk(h TEXT PRIMARY KEY,j TEXT,s TEXT,t INT,c INT,n INT)",
      "CREATE TABLE IF NOT EXISTS mvd(id INTEGER PRIMARY KEY,j TEXT)",
      "CREATE TABLE IF NOT EXISTS goal(wk TEXT PRIMARY KEY,kills INT,matches INT,parts INT)",
      "CREATE TABLE IF NOT EXISTS goaliid(wk TEXT,iid TEXT,n INT,k INT,PRIMARY KEY(wk,iid))",
      "CREATE TABLE IF NOT EXISTS goalcfg(id INTEGER PRIMARY KEY,j TEXT)",
      "CREATE TABLE IF NOT EXISTS fr(id INTEGER PRIMARY KEY AUTOINCREMENT,t INT,frm TEXT,tov TEXT,key TEXT)",
      "CREATE TABLE IF NOT EXISTS ud(iid TEXT,rule INT,pt INT,st INT,m INT,w INT,t INT,PRIMARY KEY(iid,rule))",
      "CREATE TABLE IF NOT EXISTS udday(day TEXT,iid TEXT,n INT,PRIMARY KEY(day,iid))",
      "CREATE TABLE IF NOT EXISTS mtk(tk TEXT PRIMARY KEY,iid TEXT,t INT,used INT)",
      "CREATE TABLE IF NOT EXISTS sus(iid TEXT PRIMARY KEY,n INT,last INT,why TEXT)",
      "CREATE TABLE IF NOT EXISTS usage_log(day TEXT,k TEXT,n INT,PRIMARY KEY(day,k))",
      "CREATE TABLE IF NOT EXISTS ann(id INTEGER PRIMARY KEY AUTOINCREMENT,t0 INT,t1 INT,v0 TEXT,v1 TEXT,tx TEXT,c INT)",
      "CREATE TABLE IF NOT EXISTS errlog(sig TEXT,t INT)",
      "CREATE INDEX IF NOT EXISTS errlog_t ON errlog(t)",
      "CREATE TABLE IF NOT EXISTS alerts(id INTEGER PRIMARY KEY AUTOINCREMENT,t INT,kind TEXT,msg TEXT)",
      "CREATE TABLE IF NOT EXISTS lfm(iid TEXT PRIMARY KEY,nm TEXT,pk TEXT,t INT,rule INT)",
      "CREATE TABLE IF NOT EXISTS ccu(t INT PRIMARY KEY,n INT,m INT,pl INT)",
      "CREATE TABLE IF NOT EXISTS wev(wk TEXT,iid TEXT,n INT,c INT,PRIMARY KEY(wk,iid))",
      "CREATE TABLE IF NOT EXISTS cfg(k TEXT PRIMARY KEY,v TEXT)",
      "CREATE TABLE IF NOT EXISTS rec(k TEXT PRIMARY KEY,v TEXT,ver INT,t INT)",
      "CREATE TABLE IF NOT EXISTS visit(id TEXT PRIMARY KEY,j TEXT,t INT)",
      "CREATE TABLE IF NOT EXISTS gfday(day TEXT,iid TEXT,n INT,PRIMARY KEY(day,iid))",
      "CREATE TABLE IF NOT EXISTS gcode(code TEXT PRIMARY KEY,iid TEXT)",
      "CREATE TABLE IF NOT EXISTS gift(id INTEGER PRIMARY KEY AUTOINCREMENT,to_c TEXT,from_c TEXT,from_n TEXT,coins INT,t INT,claimed INT)",
      "CREATE TABLE IF NOT EXISTS codes(code TEXT PRIMARY KEY,coins INT,shards INT,maxu INT,used INT,t0 INT,t1 INT,note TEXT)",
      "CREATE TABLE IF NOT EXISTS redeem(code TEXT,iid TEXT,t INT,PRIMARY KEY(code,iid))",
      "CREATE TABLE IF NOT EXISTS results(id INTEGER PRIMARY KEY AUTOINCREMENT,j TEXT,t INT)",
      "CREATE TABLE IF NOT EXISTS pacc(id TEXT PRIMARY KEY,j TEXT,t INT)",
      "CREATE TABLE IF NOT EXISTS tour(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,t0 INT,size INT,st TEXT,j TEXT,c INT)",
      "CREATE TABLE IF NOT EXISTS tourp(tid INT,iid TEXT,nm TEXT,PRIMARY KEY(tid,iid))",
      "CREATE TABLE IF NOT EXISTS board(id INTEGER PRIMARY KEY AUTOINCREMENT,t INT,kind TEXT,a INT,b TEXT)",
    ]) this.sql.exec(q);
    for (const q of ["ALTER TABLE fb ADD COLUMN rp TEXT", "ALTER TABLE fb ADD COLUMN rt INT", "ALTER TABLE mmq ADD COLUMN pk TEXT"]) { try { this.sql.exec(q); } catch {} }   // 列を足す（すでにあるときは、何もしない）
  }
  limit(ip, key, max, ms) {                         // IPの値は保存せず、メモリの中だけで数える
    const now = Date.now(), k = key + "|" + ip, a = (this.rl.get(k) || []).filter(t => now - t < ms);
    if (a.length >= max) { this.rl.set(k, a); return false; }
    a.push(now); this.rl.set(k, a);
    if (this.rl.size > 5000) for (const [kk, v] of this.rl) if (!v.length || now - v[v.length - 1] > 120000) this.rl.delete(kk);
    return true;
  }
  prune(now) {
    const day = new Date(now).toISOString().slice(0, 10);
    if (this.pruned === day) return;
    this.pruned = day;
    this.sql.exec("DELETE FROM rk WHERE wk < ?", weekId(now - 6 * 7 * DAY));
    this.sql.exec("DELETE FROM fest WHERE wk < ?", weekId(now - 20 * 7 * DAY));
    this.sql.exec("DELETE FROM fest_final WHERE wk < ?", weekId(now - 20 * 7 * DAY));
    this.sql.exec("DELETE FROM day_cnt WHERE day < ?", new Date(now - 60 * DAY).toISOString().slice(0, 10));
    this.sql.exec("DELETE FROM ud WHERE t < ?", now - 180 * DAY);                                // ウデマエは、180日あそばないと消えます
    this.sql.exec("DELETE FROM gfday WHERE day < ?", new Date(now - 3 * DAY).toISOString().slice(0, 10));
    this.sql.exec("DELETE FROM gift WHERE t < ?", now - 30 * DAY);
    this.sql.exec("DELETE FROM visit WHERE t < ?", now - 90 * DAY);
    this.sql.exec("DELETE FROM pacc WHERE t < ?", now - 90 * DAY);
    this.sql.exec("DELETE FROM results WHERE t < ?", now - 90 * DAY);
    this.sql.exec("DELETE FROM ccu WHERE t < ?", now - 14 * DAY);
    this.sql.exec("DELETE FROM wev WHERE wk < ?", new Date(now - 30 * DAY).toISOString().slice(0, 10));
    this.sql.exec("DELETE FROM tour WHERE c < ?", now - 60 * DAY);
    this.sql.exec("DELETE FROM errlog WHERE t < ?", now - 3 * DAY);
    this.sql.exec("DELETE FROM alerts WHERE t < ?", now - 30 * DAY);
    this.sql.exec("DELETE FROM lfm WHERE t < ?", now - LFM_LIFE);
    this.sql.exec("DELETE FROM ann WHERE t1 < ?", now - 30 * DAY);
    this.sql.exec("DELETE FROM board WHERE t < ?", now - 7 * DAY);                              // 掲示板は、7日で消えます
    this.sql.exec("DELETE FROM usage_log WHERE day < ?", new Date(now - 30 * DAY).toISOString().slice(0, 10));
    this.sql.exec("DELETE FROM mtk WHERE t < ?", now - DAY);                                     // 試合のしるしは、1日で消えます
    this.sql.exec("DELETE FROM sus WHERE last < ?", now - 30 * DAY);
    this.sql.exec("DELETE FROM udday WHERE day < ?", new Date(now - 3 * DAY).toISOString().slice(0, 10));
    this.sql.exec("DELETE FROM errs WHERE last < ?", now - 30 * DAY);                          // 不具合の報告は30日で消えます
    this.sql.exec("DELETE FROM errdev WHERE sig NOT IN (SELECT sig FROM errs)");
    this.sql.exec("DELETE FROM fb WHERE t < ?", now - 90 * DAY);                              // ご意見は90日で消えます
    this.sql.exec("DELETE FROM goal WHERE wk < ?", weekId(now - 8 * 7 * DAY));
    this.sql.exec("DELETE FROM goaliid WHERE wk < ?", weekId(now - 8 * 7 * DAY));
    this.sql.exec("DELETE FROM fr WHERE t < ?", now - 30 * 60000);
    this.sql.exec("DELETE FROM bk WHERE t < ?", now - 365 * DAY);                             // バックアップは、365日さわらないと消えます
  }
  // ---- 使用量の数え（Cloudflare の無料枠が見えるように）。メモリにためて、30秒か20回ごとにまとめて書く（1回ごとに書くと、書き込みが倍になるため）
  bump(g, now) {
    const k = new Date(now).toISOString().slice(0, 10) + "|" + g;      // 日付は世界時間（無料枠のリセットと同じ）
    this.ub = this.ub || {}; this.ub[k] = (this.ub[k] || 0) + 1; this.ubn = (this.ubn || 0) + 1;
    if (this.ubn >= 20 || now - (this.ubt || 0) > 30000) this.flushUse(now);
  }
  flushUse(now) {
    for (const [k, n] of Object.entries(this.ub || {})) { const i = k.indexOf("|"); this.sql.exec("INSERT INTO usage_log(day,k,n) VALUES(?,?,?) ON CONFLICT(day,k) DO UPDATE SET n=n+excluded.n", k.slice(0, i), k.slice(i + 1), n); }
    this.ub = {}; this.ubn = 0; this.ubt = now;
    try { this.sampleCcu(now); } catch (e) { /* 人数の記録で失敗しても止めない */ }
    this.checkAlerts(now);
  }
  // ---- 異常の通知（ntfy）：環境変数 NTFY_TOPIC があるときだけ送る。通信があったとき（30秒ごとの書き込みのとき）に確認する
  checkAlerts(now) {
    try {
      const day = new Date(now).toISOString().slice(0, 10), t0 = Date.parse(day + "T00:00:00Z");
      const lim = Number(this.env.USAGE_LIMIT) > 0 ? Number(this.env.USAGE_LIMIT) : 100000;
      const tot = [...this.sql.exec("SELECT COALESCE(SUM(n),0) s FROM usage_log WHERE day=?", day)][0].s;
      const has = (kind, since) => [...this.sql.exec("SELECT 1 FROM alerts WHERE kind=? AND t>?", kind, since)].length > 0;
      if (tot >= lim * 0.95 && !has("usage95", t0)) this.alert("usage95", "データ用サーバーの今日の通信が " + tot + " 回になりました（無料枠の95%）", now);
      else if (tot >= lim * 0.8 && !has("usage80", t0) && !has("usage95", t0)) this.alert("usage80", "データ用サーバーの今日の通信が " + tot + " 回になりました（無料枠の80%）", now);
      const ec = [...this.sql.exec("SELECT COUNT(*) c FROM errlog WHERE t>?", now - 3600000)][0].c, el = Number(this.env.ERR_ALERT) > 0 ? Number(this.env.ERR_ALERT) : 30;
      if (ec >= el && !has("errs", now - 6 * 3600000)) this.alert("errs", "この1時間に、不具合の報告が " + ec + " 件届きました（ふだんより多いです）", now);
    } catch (e) { /* 通知で失敗しても、ふだんの動きは止めない */ }
  }
  alert(kind, msg, now) {
    this.sql.exec("INSERT INTO alerts(t,kind,msg) VALUES(?,?,?)", now, kind, String(msg).slice(0, 200));
    const tp = String(this.env.NTFY_TOPIC || (discordUrl(this.env) ? "discord-only" : ""));
    if (/^[A-Za-z0-9_-]{6,64}$/.test(tp)) pushSend(this.env, "https://ntfy.sh/" + tp, { method: "POST", body: String(msg).slice(0, 200), headers: { Title: "Ink3D", ...clickTo(this.env, cardFor(String(msg))), Tags: "warning" } }).catch(() => {});
    return /^[A-Za-z0-9_-]{6,64}$/.test(tp);
  }
  getMin(now) {                                                // 最低バージョン（30秒ためておく）
    if (this.mvc && now - this.mvc.t < 30000) return this.mvc.v;
    const r = [...this.sql.exec("SELECT v FROM cfg WHERE k='minver'")][0];
    this.mvc = { t: now, v: r ? r.v : "" };
    return this.mvc.v;
  }
  verOk(b, now) {                                              // バージョンを送ってこない古い画面も、断る
    const mv = this.getMin(now);
    if (!mv) return true;
    const a = vnum(b && b.v), m = vnum(mv);
    return a != null && m != null && a >= m;
  }
  sampleCcu(now) {                                             // 5分ごとに、いまのオンラインの人数を1行だけ記録する
    if (!this.pres || now - (this.ccuT || 0) < 300000) return;
    this.ccuT = now;
    let n = 0, m = 0, pl = 0;
    for (const [k, v] of this.pres) { if (now - v.t > 420000) { this.pres.delete(k); continue; } n++; if (v.st === "m") m++; else if (v.st === "p") pl++; }
    this.sql.exec("INSERT OR REPLACE INTO ccu(t,n,m,pl) VALUES(?,?,?,?)", Math.floor(now / 300000) * 300000, n, m, pl);
  }
  flag(iid, why, now) {                              // おかしな報告を数える（5回で、ランキングとウデマエの順位から外す）
    if (!RE_IID.test(String(iid || ""))) return;
    this.sql.exec("INSERT INTO sus(iid,n,last,why) VALUES(?,1,?,?) ON CONFLICT(iid) DO UPDATE SET n=n+1,last=excluded.last,why=excluded.why", iid, now, String(why).slice(0, 60));
    const r = [...this.sql.exec("SELECT n FROM sus WHERE iid=?", iid)][0];
    if (r && r.n >= SUS_HIDE) this.sql.exec("INSERT OR IGNORE INTO hidden(iid) VALUES(?)", iid);
  }
  tkCheck(b, bit, now, strict) {                     // null=しるしなしで通す／{ok,e}=合格(e=発行からの秒数)／{err,st}=不合格
    const tk = typeof b.tk === "string" ? b.tk : "";
    if (!tk) return strict ? { err: "token", st: 400 } : null;
    if (!/^[A-Za-z0-9-]{16,40}$/.test(tk)) return { err: "token", st: 400 };
    const r = [...this.sql.exec("SELECT iid,t,used FROM mtk WHERE tk=?", tk)][0];
    if (!r || r.iid !== b.iid) { this.flag(b.iid, "bad token", now); return { err: "token", st: 400 }; }
    if (r.used & bit) return { err: "token used", st: 409 };                    // 同じしるしの2回目は断るだけ（通信の再送でも起きるので、数えない）
    const e = (now - r.t) / 1000;
    if (e < MT_MIN) { this.flag(b.iid, "too short " + Math.round(e), now); return { err: "too short", st: 429 }; }
    if (e > MT_MAX) return { err: "token expired", st: 400 };
    this.sql.exec("UPDATE mtk SET used=used|? WHERE tk=?", bit, tk);
    return { ok: true, e };
  }
  admin(request) {
    const k = this.env.ADMIN_KEY;
    const g = request.headers.get("x-admin-key") || "";
    if (!k || k.length < 8 || g.length !== k.length) { if (g) this.bad(Date.now()); return false; }
    let d = 0; for (let i = 0; i < k.length; i++) d |= k.charCodeAt(i) ^ g.charCodeAt(i);
    return d === 0 ? true : (g && this.bad(Date.now()), false);
  }
  bad(now) {   // 10分間に5回まちがえたら知らせる（知らせるのは10分に1回）
    this.badList = (this.badList || []).filter(t => now - t < 600000).concat(now);
    if (this.badList.length >= 5 && now - (this.badAt || 0) > 600000) { this.badAt = now; this.alert("login", "⚠ ADMIN_KEY のまちがいが10分間に" + this.badList.length + "回ありました", now); }
  }
  // ---- ⑨ みんなの週替わり目標：全員のキル数（または試合数）を足して、目標を超えたら、みんなにごほうび
  goalCfg() {
    const d = { kills: { target: 1500, coins: 300 }, matches: { target: 400, coins: 300 } };
    const row = [...this.sql.exec("SELECT j FROM goalcfg WHERE id=1")][0];
    let c = null; try { c = row ? JSON.parse(row.j) : null; } catch { c = null; }
    for (const m of ["kills", "matches"]) if (c && c[m]) { d[m].target = clI(c[m].target, 10, 1000000); d[m].coins = clI(c[m].coins, 0, 5000); }
    return d;
  }
  goalState(now) {
    const cfg = this.goalCfg(), one = (wk) => {
      const metric = Math.floor(Date.parse(wk + "T00:00:00Z") / (7 * DAY)) % 2 === 0 ? "kills" : "matches";
      const r = [...this.sql.exec("SELECT kills,matches,parts FROM goal WHERE wk=?", wk)][0] || { kills: 0, matches: 0, parts: 0 };
      const total = r[metric] | 0, target = cfg[metric].target;
      return { wk, metric, total, target, coins: cfg[metric].coins, parts: r.parts | 0, done: total >= target };
    };
    const wk = weekId(now);
    return { ok: true, now, next: Date.parse(wk + "T00:00:00Z") - JST + 6 * 3600000 + 7 * DAY, cur: one(wk), prev: one(weekId(now - 7 * DAY)) };
  }
  // ---- ④ 友達だけの部屋：同じ「部屋の鍵」で探した人どうしを、1つの部屋につなぐ
  mmFormPk(pk, now) {
    const w = [...this.sql.exec("SELECT tk FROM mmq WHERE pk=? AND room IS NULL AND t>? ORDER BY t ASC", pk, now - 130000)];
    if (w.length < 2) return;
    const g = w.slice(0, 8), a = new Uint8Array(5); crypto.getRandomValues(a);
    const room = Array.from(a, (b) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[b % 31]).join("");
    g.forEach((r, i) => this.sql.exec("UPDATE mmq SET room=?,role=?,n=? WHERE tk=?", room, i === 0 ? 1 : 2, g.length, r.tk));
  }
  // ---- ⑦ クイックマッチ：いま探している人を、2人以上まとめて、1つの部屋コードにつなぐ（待ち行列は45秒で消えます。IPは保存しません）
  mmForm(md, now) {
    const w = [...this.sql.exec("SELECT tk,t,cap FROM mmq WHERE md=? AND pk IS NULL AND room IS NULL AND t>? ORDER BY t ASC", md, now - 15000)];
    if (!w.length) return;
    const cap = Math.max(2, Math.min(8, w[0].cap | 0));
    if (w.length >= cap || (w.length >= 2 && now - w[0].t >= 4000)) {
      const g = w.slice(0, cap), a = new Uint8Array(5); crypto.getRandomValues(a);
      const room = Array.from(a, (b) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[b % 31]).join("");
      g.forEach((r, i) => this.sql.exec("UPDATE mmq SET room=?,role=?,n=? WHERE tk=?", room, i === 0 ? 1 : 2, g.length, r.tk));
    }
  }
  mmState(tk) {
    const r = [...this.sql.exec("SELECT room,role,n FROM mmq WHERE tk=?", tk)][0];
    if (!r) return { ok: true, st: "gone" };
    return r.room ? { ok: true, st: "ready", room: r.room, role: r.role, n: r.n } : { ok: true, st: "wait" };
  }
  // ---- ⑦ ボットの動き
  mvAdd(k, b, now) {
    const row = [...this.sql.exec("SELECT j FROM mvh WHERE k=?", k)][0];
    let d; try { d = row ? JSON.parse(row.j) : null; } catch { d = null; }
    if (!d || !Array.isArray(d.ph) || d.ph.length !== MV_PH) d = { n: 0, ph: Array.from({ length: MV_PH }, () => new Array(MV_CELLS).fill(0)), f: [new Array(MV_CELLS).fill(0), new Array(MV_CELLS).fill(0)] };
    for (const [i, n] of b.ph) d.ph[(i / MV_CELLS) | 0][i % MV_CELLS] += n;
    for (const [c, kk, dd] of b.f) { d.f[0][c] += kk; d.f[1][c] += dd; }
    d.n += 1;
    const tot = d.ph.reduce((a, r) => a + r.reduce((x, y) => x + y, 0), 0);
    if (tot > 2e6) { d.ph = d.ph.map((r) => r.map((v) => v >> 1)); d.f = d.f.map((r) => r.map((v) => v >> 1)); }   // 増えすぎたら半分にして、新しい動きが目立つように
    this.sql.exec("INSERT INTO mvh(k,j) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET j=excluded.j", k, JSON.stringify(d));
  }
  mvDist(m) {
    const row = [...this.sql.exec("SELECT j FROM mvd WHERE id=1")][0];
    let d; try { d = row ? JSON.parse(row.j) : null; } catch { d = null; }
    if (!d || !d.h) d = { n: 0, h: {} };
    for (const mt in MV_MT) if (!Array.isArray(d.h[mt]) || d.h[mt].length !== 20) d.h[mt] = new Array(20).fill(0);
    for (const mt in MV_MT) if (typeof m[mt] === "number") d.h[mt][mvBucket(m[mt], MV_MT[mt][0], MV_MT[mt][1])] += 1;
    d.n += 1;
    this.sql.exec("INSERT INTO mvd(id,j) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET j=excluded.j", JSON.stringify(d));
  }
  festT(wk) {                                        // フェス：チームごとの合計（ゲーム側の tot() と同じ上限）
    const T = [0, 1, 2].map(() => ({ n: 0, m: 0, w: 0, p: 0, k: 0 }));
    for (const r of this.sql.exec("SELECT t,m,w,p,k FROM fest WHERE wk=?", wk)) {
      if (!(r.t >= 0 && r.t < 3)) continue;
      const m = clI(r.m, 0, 400), q = T[r.t];
      q.n++; q.m += m; q.w += clI(r.w, 0, m); q.p += clI(r.p, 0, m * 100); q.k += clI(r.k, 0, m * 60);
    }
    return T;
  }

  // 窓口ごとに読んだ行数を数える（メモリの中だけ。数えるための書き込みはしない）
  async fetch(request) {
    if (!this.meter) {
      this.meter = { since: Date.now(), by: {} };
      const real = this.sql, me = this;
      this.sql = { exec: (...a) => { const c = real.exec(...a); if (me.cur) me.cur.push(c); return c; }, get databaseSize() { return real.databaseSize; } };
    }
    const u = new URL(request.url), list = [];
    if (u.hostname === "do.internal" && u.pathname === "/__rows") return json({ ok: true, since: this.meter.since, list: Object.entries(this.meter.by).sort((a, b) => b[1] - a[1]).slice(0, 12) });
    this.cur = list;
    try { return await this.fetch0(request); }
    finally {
      const key = u.pathname.slice(0, 30);
      this.meter.by[key] = (this.meter.by[key] || 0) + list.reduce((n, c) => n + (c.rowsRead || 0), 0);
    }
  }
  // 一定時間は、前に読んだ結果を使う
  memo(key, ms, read) {
    this.memos = this.memos || new Map();
    const hit = this.memos.get(key), t = Date.now();
    if (hit && t - hit.t < ms) return hit.v;
    const v = read(); this.memos.set(key, { t, v }); return v;
  }
  async fetch0(request) {
    const url = new URL(request.url), now = this.env.FAKE_NOW ? Number(this.env.FAKE_NOW) : Date.now(), ip = request.headers.get("x-ip") || "?", P = url.pathname;   // FAKE_NOW は、動作確認用（ふだんは設定しない）
    // 稼働の記録（サーバー内部からだけ呼べる）。m=0 の行は、記録を始めた分
    if (url.hostname === "do.internal" && P === "/__err") {
      this.sql.exec("CREATE TABLE IF NOT EXISTS srverr(t INT,w TEXT,m TEXT)");
      if (request.method === "POST") {
        let b = {}; try { b = JSON.parse(await request.text()); } catch {}
        this.sql.exec("INSERT INTO srverr(t,w,m) VALUES(?,?,?)", now, b.w || "", b.m || "");
        this.sql.exec("DELETE FROM srverr WHERE rowid NOT IN (SELECT rowid FROM srverr ORDER BY t DESC LIMIT 100)");
      }
      return json({ ok: true, rows: this.sql.exec("SELECT t,w,m FROM srverr ORDER BY t DESC LIMIT 30").toArray() });
    }
    if (url.hostname === "do.internal" && P === "/__tables") {
      const rows = [];
      for (const t of this.sql.exec("SELECT name FROM sqlite_master WHERE type='table'").toArray()) {
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(t.name) || t.name.startsWith("sqlite_")) continue;
        try { rows.push([t.name, this.sql.exec("SELECT COUNT(*) AS n FROM " + t.name).toArray()[0].n]); } catch {}
      }
      return json({ ok: true, rows });
    }
    if (url.hostname === "do.internal" && P === "/__off1") {
      this.sql.exec("CREATE TABLE IF NOT EXISTS sw1(id INT PRIMARY KEY, until INT)");
      if (url.searchParams.has("until")) this.sql.exec("INSERT OR REPLACE INTO sw1(id,until) VALUES(1,?)", Number(url.searchParams.get("until")) || 0);
      const r = this.sql.exec("SELECT until FROM sw1 WHERE id=1").toArray()[0];
      return json({ ok: true, until: r ? r.until : 0 });
    }
    if (url.hostname === "do.internal" && P === "/__delay") {
      if (url.searchParams.has("ms")) this.sql.exec("INSERT OR REPLACE INTO cfg(k,v) VALUES('delay',?)", JSON.stringify({ ms: Number(url.searchParams.get("ms")), until: Number(url.searchParams.get("until")), wave: url.searchParams.has("wave") }));
      if (!this.slow || url.searchParams.has("ms")) {
        const r = this.sql.exec("SELECT v FROM cfg WHERE k='delay'").toArray()[0];
        this.slow = r ? JSON.parse(r.v) : { ms: 0, until: 0 };
      }
      return json(this.slow);
    }
    if (url.hostname === "do.internal" && P === "/__rowwarn") {
      this.sql.exec("CREATE TABLE IF NOT EXISTS rowwarn(d TEXT PRIMARY KEY)");
      const d = url.searchParams.get("d") || "", first = !this.sql.exec("SELECT d FROM rowwarn WHERE d=?", d).toArray().length;
      if (first) this.sql.exec("INSERT INTO rowwarn(d) VALUES(?)", d);
      return json({ ok: true, first });
    }
    if (url.hostname === "do.internal" && P === "/__bad") { this.bad(now); return json({ ok: true }); }
    if (url.hostname === "do.internal" && P === "/__check") {
      let list = []; try { list = JSON.parse(await request.text()); } catch {}
      this.sql.exec("CREATE TABLE IF NOT EXISTS checks(id INT PRIMARY KEY,t INT,j TEXT)");
      this.sql.exec("INSERT OR REPLACE INTO checks(id,t,j) VALUES(1,?,?)", now, JSON.stringify(list));
      const ng = list.filter(x => !x[1]).map(x => x[0]);
      if (ng.length) this.alert("check", "⚠ 健康診断で失敗：" + ng.join("、"), now);
      return json({ ok: true });
    }
    if (url.hostname === "do.internal" && (P === "/__up" || P === "/__report")) {
      const q = (x, ...v) => this.sql.exec(x, ...v).toArray();
      if (!this.upReady) {
        q("CREATE TABLE IF NOT EXISTS up_min(m INTEGER PRIMARY KEY, s2 INT)");
        for (const c of ["l1", "l2"]) try { q("ALTER TABLE up_min ADD COLUMN " + c + " INT"); } catch {}
        q("CREATE TABLE IF NOT EXISTS outage(s INT, a INT, b INT)");
        this.upReady = true;
      }
      // 日ごとのまとめ（日本時間の日付）：n=分の数、ok1/ok2=動いていた分、peak=いちばん多かった人数
      q("CREATE TABLE IF NOT EXISTS day_up(d TEXT PRIMARY KEY,n INT,ok1 INT,ok2 INT,peak INT)");
      q("CREATE TABLE IF NOT EXISTS day_req(d TEXT PRIMARY KEY,req INT)");
      const rd = url.searchParams.get("rd") || "";
      if (/^\d{4}-\d\d-\d\d$/.test(rd)) q("INSERT OR REPLACE INTO day_req(d,req) VALUES(?,?)", rd, Number(url.searchParams.get("req")) || 0);
      const jd = mm => new Date(mm * 60000 + 324e5).toISOString().slice(0, 10);
      const m = Number(url.searchParams.get("m")) || 0, num = k => Number(url.searchParams.get(k)) || 0;
      if (m > 0) {
        const last = this.upc && this.upc.length ? this.upc[this.upc.length - 1].m : q("SELECT MAX(m) AS x FROM up_min WHERE m>0")[0].x;
        if (last && m - last > 2) q("INSERT INTO outage(s,a,b) VALUES(1,?,?)", last + 1, m - 1);
        const open = q("SELECT a FROM outage WHERE s=2 AND b=0")[0];
        if (!num("s2") && !open) q("INSERT INTO outage(s,a,b) VALUES(2,?,0)", m);
        if (num("s2") && open) q("UPDATE outage SET b=? WHERE s=2 AND b=0", m - 1);
        let peak = 0; try { peak = q("SELECT MAX(n) AS x FROM ccu WHERE t>=?", m * 60000 - 6e5)[0].x || 0; } catch {}
        if (!last || m > last) {   // 止まっていた分（すき間）も、分の数に入れる
          const gap = last && m - last > 2 ? Math.min(m - last - 1, 1440) : 0, ok2 = num("s2") ? 1 : 0;
          q("INSERT INTO day_up(d,n,ok1,ok2,peak) VALUES(?,?,1,?,?) ON CONFLICT(d) DO UPDATE SET n=n+excluded.n,ok1=ok1+1,ok2=ok2+excluded.ok2,peak=MAX(peak,excluded.peak)", jd(m), 1 + gap, ok2, peak);
          q("DELETE FROM day_up WHERE d<?", jd(m - 31 * 1440));
          q("DELETE FROM day_req WHERE d<?", jd(m - 31 * 1440));
        }
        q("INSERT OR IGNORE INTO up_min(m,s2) VALUES(0,?)", m);
        q("INSERT OR REPLACE INTO up_min(m,s2,l1,l2) VALUES(?,?,?,?)", m, num("s2") ? 1 : 0, num("l1"), num("l2"));
        if (this.upc) this.upc = this.upc.filter(r => r.m !== m && r.m >= m - 2900).concat({ m, s2: num("s2") ? 1 : 0, l1: num("l1"), l2: num("l2") }).sort((a, b) => a.m - b.m);
        q("DELETE FROM up_min WHERE m>0 AND m<?", m - 2900);
        q("DELETE FROM outage WHERE a<?", m - 43200);
      }
      if (m > 0 || rd) return json({ ok: true, outages: q("SELECT s,a,b FROM outage ORDER BY a DESC LIMIT 30").map(r => [r.s, r.a, r.b]) });
      const first = q("SELECT s2 FROM up_min WHERE m=0")[0], since = first ? first.s2 : null, cur = Math.floor(now / 60000);
      if (P === "/__report") {
        const from = Math.max(since || cur, cur - 1440), r = q("SELECT COUNT(*) AS n, SUM(s2) AS ok FROM up_min WHERE m>0 AND m>=?", from)[0];
        let peak = 0; try { peak = q("SELECT MAX(n) AS x FROM ccu WHERE t>=?", now - 864e5)[0].x || 0; } catch {}
        return json({ u1: since && cur > from ? Math.min(100, r.n / (cur - from) * 100) : null, u2: r.n ? r.ok / r.n * 100 : null, peak, outages: q("SELECT COUNT(*) AS n FROM outage WHERE a>=?", cur - 1440)[0].n });
      }
      const full = url.searchParams.get("full");
      if (!this.upc) this.upc = q("SELECT m,s2,l1,l2 FROM up_min WHERE m>0 AND m>=? ORDER BY m", cur - 2900);
      const rows = this.upc.filter(r => r.m >= cur - (full ? 2880 : 65));
      let check; if (full) try { const c = q("SELECT t,j FROM checks WHERE id=1")[0]; if (c) check = { t: c.t, list: JSON.parse(c.j) }; } catch {}
      return json({ ok: true, check, since, days: full ? q("SELECT d,n,ok1,ok2,peak FROM day_up ORDER BY d DESC LIMIT 30").map(r => [r.d, r.n, r.ok1, r.ok2, r.peak]) : undefined, req: full ? q("SELECT d,req FROM day_req ORDER BY d DESC LIMIT 7").map(r => [r.d, r.req]) : undefined, rows: rows.map(r => [r.m, r.s2, r.l1, r.l2]), outages: q("SELECT s,a,b FROM outage ORDER BY a DESC LIMIT 30").map(r => [r.s, r.a, r.b]) });
    }
    this.prune(now);
    // 機能ごとの緊急停止（運営の記録の off）。ゲームを更新しなくても、サーバー側で受け付けを止める
    if (request.method === "POST" && (P === "/mm/join" || P === "/fb" || P === "/stat")) {
      let off = null; try { off = JSON.parse(this.sql.exec("SELECT v FROM rec WHERE k='main'").toArray()[0].v).off; } catch {}
      if (off && off[P === "/mm/join" ? "mm" : P === "/fb" ? "fb" : "stat"]) return json({ ok: false, err: "stopped" }, 503);
    }
    if (!P.startsWith("/admin/")) this.bump((P.split("/")[1] || "root").slice(0, 12), now);
    let body = null;
    if (request.method === "POST") {
      const txt = await request.text();
      if (txt.length > (P === "/bk/put" ? 700000 : P === "/mv" ? 4000 : 2000)) return json({ ok: false, err: "too big" }, 413);   // /mv は、マス目の回数が入るので少し大きめ
      try { body = JSON.parse(txt); } catch { return json({ ok: false, err: "bad json" }, 400); }
      if (!body || typeof body !== "object") return json({ ok: false, err: "bad body" }, 400);
    }

    // ---- ② 試合結果（匿名）
    if (P === "/stat" && request.method === "POST") {
      if (!this.limit(ip, "stat", Number(this.env.RATE_STAT) || 20, 60000)) return json({ ok: false, err: "rate" }, 429);   // RATE_STAT は動作確認用（ふだんは設定しない）
      const b = body;
      if (!okInt(b.wp, 0, 99) || !okInt(b.rule, 0, 9) || !okInt(b.map, 0, 99) || !okInt(b.w, -1, 1) || !okInt(b.k, 0, 60) || !okInt(b.de, 0, 60) || !okInt(b.p, 0, 100)) return json({ ok: false, err: "bad value" }, 400);
      const src = b.src === 1 ? 1 : 0;
      this.sql.exec("INSERT INTO agg_wp(wp,rule,src,n,w,l,d,k,de,p) VALUES(?,?,?,1,?,?,?,?,?,?) ON CONFLICT(wp,rule,src) DO UPDATE SET n=n+1,w=w+excluded.w,l=l+excluded.l,d=d+excluded.d,k=k+excluded.k,de=de+excluded.de,p=p+excluded.p",
        b.wp, b.rule, src, b.w === 1 ? 1 : 0, b.w === -1 ? 1 : 0, b.w === 0 ? 1 : 0, b.k, b.de, b.p);
      this.sql.exec("INSERT INTO agg_map(map,rule,n,p) VALUES(?,?,1,?) ON CONFLICT(map,rule) DO UPDATE SET n=n+1,p=p+excluded.p", b.map, b.rule, b.p);
      const day = new Date(now).toISOString().slice(0, 10);
      this.sql.exec("INSERT INTO day_cnt(day,n) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET n=n+1", day);
      return json({ ok: true });
    }
    if (P === "/stats" && request.method === "GET") {
      const rule = url.searchParams.get("rule"), src = url.searchParams.get("src");
      const wh = [], ar = [];
      if (rule !== null && rule !== "" && /^\d$/.test(rule)) { wh.push("rule=?"); ar.push(+rule); }
      if (src !== null && src !== "" && /^[01]$/.test(src)) { wh.push("src=?"); ar.push(+src); }
      const W = wh.length ? " WHERE " + wh.join(" AND ") : "";
      const wp = [...this.sql.exec("SELECT wp,SUM(n) n,SUM(w) w,SUM(l) l,SUM(d) d,SUM(k) k,SUM(de) de,SUM(p) p FROM agg_wp" + W + " GROUP BY wp ORDER BY wp", ...ar)];
      const mp = [...this.sql.exec("SELECT map,SUM(n) n,SUM(p) p FROM agg_map" + (rule !== null && /^\d$/.test(rule) ? " WHERE rule=?" : "") + " GROUP BY map ORDER BY map", ...(rule !== null && /^\d$/.test(rule) ? [+rule] : []))];
      const days = [...this.sql.exec("SELECT day,n FROM day_cnt ORDER BY day DESC LIMIT 14")];
      return json({ ok: true, wp, map: mp, days, total: wp.reduce((a, r) => a + r.n, 0) });
    }

    // ---- ③a 週ごとのランキング
    if (P === "/rank" && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !okInt(b.w, 0, 1) || !okInt(b.k, 0, 40) || !okInt(b.p, 0, 100)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "rank", 12, 60000)) return json({ ok: false, err: "rate" }, 429);
      if (!this.verOk(b, now)) return json({ ok: false, err: "update", minver: this.getMin(now) }, 426);
      const tv = this.tkCheck(b, 1, now, String(this.env.RANK_TOKEN || "") === "1");   // RANK_TOKEN=1 にすると、しるしなしの報告は受けつけない（ふだんは、古いゲームの画面も通す）
      if (tv && tv.err) return json({ ok: false, err: tv.err }, tv.st);
      if (tv && tv.ok && b.k > 3 + Math.floor(tv.e / 2.5)) { this.flag(b.iid, "kills " + b.k + " in " + Math.round(tv.e) + "s", now); return json({ ok: false, err: "implausible" }, 400); }
      const wk = weekId(now), name = cleanName(b.name) || "名無し";
      if ([...this.sql.exec("SELECT 1 FROM hidden WHERE iid=?", b.iid)].length) return json({ ok: true, hidden: true });
      const cur = [...this.sql.exec("SELECT m,t FROM rk WHERE wk=? AND iid=?", wk, b.iid)][0];
      if (cur && (cur.m >= 800 || now - cur.t < 20000)) return json({ ok: false, err: "too fast or too many" }, 429);
      this.sql.exec("INSERT INTO rk(wk,iid,name,m,w,k,p,t) VALUES(?,?,?,1,?,?,?,?) ON CONFLICT(wk,iid) DO UPDATE SET name=excluded.name,m=m+1,w=w+excluded.w,k=k+excluded.k,p=p+excluded.p,t=excluded.t", wk, b.iid, name, b.w, b.k, b.p, now);
      return json({ ok: true, wk });
    }
    if (P === "/rank" && request.method === "GET") {
      const wk = url.searchParams.get("week") === "prev" ? weekId(now - 7 * DAY) : weekId(now);
      const n = clI(url.searchParams.get("n") || 20, 1, 50), iid = url.searchParams.get("iid") || "";
      const out = { ok: true, week: wk, boards: {}, me: {}, total: 0 };
      out.total = [...this.sql.exec("SELECT COUNT(*) c FROM rk WHERE wk=? AND iid NOT IN (SELECT iid FROM hidden)", wk)][0].c;
      for (const [key, col] of [["wins", "w"], ["kills", "k"], ["paint", "p"]]) {
        out.boards[key] = [...this.sql.exec("SELECT name,m," + col + " v FROM rk WHERE wk=? AND iid NOT IN (SELECT iid FROM hidden) AND " + col + ">0 ORDER BY " + col + " DESC, m ASC LIMIT ?", wk, n)];
        if (RE_IID.test(iid)) {
          const me = [...this.sql.exec("SELECT " + col + " v,m FROM rk WHERE wk=? AND iid=?", wk, iid)][0];
          if (me) out.me[key] = { v: me.v, m: me.m, rank: [...this.sql.exec("SELECT COUNT(*)+1 c FROM rk WHERE wk=? AND iid NOT IN (SELECT iid FROM hidden) AND " + col + ">?", wk, me.v)][0].c };
        }
      }
      return json(out);
    }

    // ---- 不具合の増え方（バージョン別・端末別・この24時間で増えているもの）
    if (P === "/errs/trend" && request.method === "GET") {
      const trend = [...this.sql.exec("SELECT l.sig sig, e.ver ver, e.msg msg, SUM(l.t>?) n24, SUM(l.t<=?) p24, (SELECT COUNT(*) FROM errdev d WHERE d.sig=l.sig) dev FROM errlog l JOIN errs e ON e.sig=l.sig WHERE l.t>? GROUP BY l.sig ORDER BY (SUM(l.t>?)-SUM(l.t<=?)) DESC, SUM(l.t>?) DESC LIMIT 15", now - DAY, now - DAY, now - 2 * DAY, now - DAY, now - DAY, now - DAY)];
      const byVer = [...this.sql.exec("SELECT ver, COUNT(*) kinds, SUM(n) n FROM errs GROUP BY ver ORDER BY n DESC LIMIT 12")];
      const byEnv = [...this.sql.exec("SELECT env, COUNT(*) kinds, SUM(n) n FROM errs GROUP BY env ORDER BY n DESC LIMIT 12")];
      return json({ ok: true, trend, byVer, byEnv });
    }

    // ---- 予約お知らせ（日時とバージョンで絞れる。運営がパネルで作る）
    if (P === "/ann" && request.method === "GET") {
      const v = vnum(url.searchParams.get("ver"));
      const rows = [...this.sql.exec("SELECT id,tx,v0,v1 FROM ann WHERE t0<=? AND t1>? ORDER BY id DESC LIMIT 6", now, now)]
        .filter((r) => { if (v == null) return !r.v0 && !r.v1; const a = vnum(r.v0), b = vnum(r.v1); return (a == null || v >= a) && (b == null || v <= b); })
        .slice(0, 3).map((r) => ({ id: r.id, tx: r.tx }));
      return json({ ok: true, items: rows });
    }

    // ---- フレンドの「いま何してる」（メモリだけ。自分でオンにした人だけ、フレンドコードも一緒に送る）
    if (P === "/pr" && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !["t", "p", "m"].includes(b.st) || (b.code != null && b.code !== "" && !/^[A-Z0-9]{8}$/.test(String(b.code)))) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "pr", 30, 60000)) return json({ ok: false, err: "rate" }, 429);
      this.pres = this.pres || new Map();
      const cur = this.pres.get(b.iid);
      if (cur && now - cur.t < 15000 && cur.st === b.st && cur.code === (b.code || "")) return json({ ok: true, skip: true });
      if (!cur && this.pres.size >= 5000) return json({ ok: false, err: "full" }, 503);
      this.pres.set(b.iid, { t: now, st: b.st, code: b.code || "" });
      return json({ ok: true });
    }
    if (P === "/pr" && request.method === "GET") {
      if (!this.limit(ip, "prg", 60, 60000)) return json({ ok: false, err: "rate" }, 429);
      const want = new Set(String(url.searchParams.get("codes") || "").split(",").filter((c) => /^[A-Z0-9]{8}$/.test(c)).slice(0, 30));
      const out = {};
      if (this.pres && want.size) for (const v of this.pres.values()) if (v.code && want.has(v.code) && now - v.t < 300000) out[v.code] = { st: v.st, age: Math.round((now - v.t) / 1000) };
      return json({ ok: true, now, pr: out });
    }

    // ---- 操作パネルの記録（メンテナンス・お知らせ・ブロック・予約など）。JSONbinの代わりに、ここに置く。読むのは全員、書くのは運営だけ
    if (P === "/rec" && request.method === "GET") {
      const r = [...this.sql.exec("SELECT v,ver,t FROM rec WHERE k='main'")][0];
      const rl = [...this.sql.exec("SELECT v FROM cfg WHERE k='reload'")][0]; let reload; try { reload = rl ? JSON.parse(rl.v) : undefined; } catch (e) {}
      if (!r) return json({ ok: true, empty: true, reload });
      let rec = null; try { rec = JSON.parse(r.v); } catch (e) { rec = null; }
      return json({ ok: true, empty: !rec, ver: r.ver, t: r.t, rec, reload });
    }

    // ---- 機能のオン・オフ（段階公開）。読むのは全員、書くのは運営だけ
    if (P === "/flags" && request.method === "GET") {
      const r = [...this.sql.exec("SELECT v FROM cfg WHERE k='flags'")][0]; let f = {}; try { f = r ? JSON.parse(r.v) || {} : {}; } catch (e) { f = {}; }
      return json({ ok: true, flags: f, t: now });
    }
    // ---- いま遊んでいる人数と、人気のブキ・ステージ
    if (P === "/live" && request.method === "GET") {
      let n1 = 0, n2 = 0;
      if (this.vhb) for (const v of this.vhb.values()) if (now - v.ls < 90000) n1++;
      if (this.pres) for (const v of this.pres.values()) if (now - v.t < 300000) n2++;
      const wp = [...this.sql.exec("SELECT wp i,SUM(n) n FROM agg_wp GROUP BY wp ORDER BY SUM(n) DESC LIMIT 3")];
      const mp = [...this.sql.exec("SELECT map i,SUM(n) n FROM agg_map GROUP BY map ORDER BY SUM(n) DESC LIMIT 3")];
      return json({ ok: true, now, n: Math.max(n1, n2), wp, map: mp });
    }
    // ---- ひろばの落書きの壁（32×24のドット絵。1マスずつ色をぬる）
    const GF_W = 32, GF_H = 24, GF_N = GF_W * GF_H, gfGet = () => { const r = [...this.sql.exec("SELECT v FROM cfg WHERE k='gf'")][0]; return r && r.v && r.v.length === GF_N ? r.v : "0".repeat(GF_N); };
    if (P === "/gf" && request.method === "GET") {
      const t = [...this.sql.exec("SELECT v FROM cfg WHERE k='gf_t'")][0];
      return json({ ok: true, w: GF_W, h: GF_H, d: gfGet(), t: t ? Number(t.v) : 0 });
    }
    if (P === "/gf/set" && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !okInt(b.x, 0, GF_W - 1) || !okInt(b.y, 0, GF_H - 1) || !okInt(b.c, 0, 15)) return json({ ok: false, err: "bad value" }, 400);
      const fl = [...this.sql.exec("SELECT v FROM cfg WHERE k='flags'")][0]; let ff = {}; try { ff = fl ? JSON.parse(fl.v) || {} : {}; } catch (e) { ff = {}; }
      if (ff.graffiti && ff.graffiti.on === false) return json({ ok: false, err: "off" }, 403);
      if ([...this.sql.exec("SELECT 1 FROM hidden WHERE iid=?", b.iid)].length) return json({ ok: false, err: "blocked" }, 403);
      if (!this.limit(ip, "gf", 40, 60000)) return json({ ok: false, err: "rate" }, 429);
      this.gfr = this.gfr || new Map();
      if (now - (this.gfr.get(b.iid) || 0) < 1200) return json({ ok: false, err: "too fast" }, 429);
      const day = new Date(now).toISOString().slice(0, 10), dn = [...this.sql.exec("SELECT n FROM gfday WHERE day=? AND iid=?", day, b.iid)][0];
      if (dn && dn.n >= 400) return json({ ok: false, err: "daily limit" }, 429);
      this.gfr.set(b.iid, now); if (this.gfr.size > 3000) this.gfr.clear();
      const d = gfGet(), i = b.y * GF_W + b.x, nd = d.slice(0, i) + "0123456789abcdef"[b.c] + d.slice(i + 1);
      this.sql.exec("INSERT INTO cfg(k,v) VALUES('gf',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", nd);
      this.sql.exec("INSERT INTO cfg(k,v) VALUES('gf_t',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", String(now));
      this.sql.exec("INSERT INTO gfday(day,iid,n) VALUES(?,?,1) ON CONFLICT(day,iid) DO UPDATE SET n=n+1", day, b.iid);
      return json({ ok: true });
    }
    // ---- ギフト（フレンドコードあてに、コインを贈る。1日の上限つき。コードは、はじめて使った端末にむすびつく）
    const RE_FC = /^[A-Z0-9]{8}$/, bindCode = (code, iid) => { const r = [...this.sql.exec("SELECT iid FROM gcode WHERE code=?", code)][0]; if (!r) { this.sql.exec("INSERT INTO gcode(code,iid) VALUES(?,?)", code, iid); return true; } return r.iid === iid; };
    if (P === "/gift/send" && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !RE_FC.test(String(b.frm || "")) || !RE_FC.test(String(b.to || "")) || b.frm === b.to || ![10, 30, 50, 100].includes(b.coins)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "gift", 10, 60000)) return json({ ok: false, err: "rate" }, 429);
      if (!bindCode(b.frm, b.iid)) return json({ ok: false, err: "code taken" }, 403);
      const t0 = Date.parse(new Date(now).toISOString().slice(0, 10) + "T00:00:00Z");
      const tot = [...this.sql.exec("SELECT COUNT(*) c, COALESCE(SUM(coins),0) s FROM gift WHERE from_c=? AND t>=?", b.frm, t0)][0];
      if (tot.c >= 5 || tot.s + b.coins > 300) return json({ ok: false, err: "daily limit" }, 429);
      const same = [...this.sql.exec("SELECT COUNT(*) c FROM gift WHERE from_c=? AND to_c=? AND t>=?", b.frm, b.to, t0)][0].c;
      if (same >= 2) return json({ ok: false, err: "same person limit" }, 429);
      const nm = Array.from(cleanChat(String(b.n || ""))).slice(0, 8).join("") || "ともだち";
      this.sql.exec("INSERT INTO gift(to_c,from_c,from_n,coins,t,claimed) VALUES(?,?,?,?,?,0)", b.to, b.frm, chatBad(nm) ? "ともだち" : nm, b.coins, now);
      return json({ ok: true, left: { n: 5 - tot.c - 1, coins: 300 - tot.s - b.coins } });
    }
    if (P === "/gift/inbox" && request.method === "GET") {
      const code = url.searchParams.get("code") || "", iid = url.searchParams.get("iid") || "";
      if (!RE_FC.test(code) || !RE_IID.test(iid)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "giftin", 30, 60000)) return json({ ok: false, err: "rate" }, 429);
      if (!bindCode(code, iid)) return json({ ok: false, err: "code taken" }, 403);
      const rows = [...this.sql.exec("SELECT id,from_n,coins,t FROM gift WHERE to_c=? AND claimed=0 AND t>? ORDER BY id DESC LIMIT 20", code, now - 14 * DAY)];
      return json({ ok: true, rows });
    }
    if (P === "/gift/claim" && request.method === "POST") {
      const b = body;
      if (!RE_FC.test(String(b.code || "")) || !RE_IID.test(String(b.iid || "")) || !okInt(b.id, 1, 1e12)) return json({ ok: false, err: "bad value" }, 400);
      if (!bindCode(b.code, b.iid)) return json({ ok: false, err: "code taken" }, 403);
      const g = [...this.sql.exec("SELECT coins FROM gift WHERE id=? AND to_c=? AND claimed=0", b.id, b.code)][0];
      if (!g) return json({ ok: false, err: "none" }, 409);
      this.sql.exec("UPDATE gift SET claimed=1 WHERE id=?", b.id);
      return json({ ok: true, coins: g.coins });
    }
    // ---- 合言葉コード（運営がパネルで作る。1人1回、回数・期限つき）
    if (P === "/code/redeem" && request.method === "POST") {
      const b = body, code = String(b.code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
      if (!RE_IID.test(String(b.iid || "")) || code.length < 4 || code.length > 24) return json({ ok: false, err: "bad code" }, 400);
      this.cf = this.cf || new Map();
      const f = this.cf.get(ip) || { n: 0, t: now };
      if (now - f.t > 600000) { f.n = 0; f.t = now; }
      if (f.n >= 8) return json({ ok: false, err: "too many tries" }, 429);                          // まちがいが続くと、10分とめる（あて推量をふせぐ）
      const fail = (e, st) => { f.n++; this.cf.set(ip, f); if (this.cf.size > 2000) this.cf.clear(); return json({ ok: false, err: e }, st || 404); };
      const c = [...this.sql.exec("SELECT coins,shards,maxu,used,t0,t1,note FROM codes WHERE code=?", code)][0];
      if (!c) return fail("not found");
      if (c.t0 && now < c.t0) return fail("not yet");
      if (c.t1 && now > c.t1) return fail("expired", 410);
      if (c.maxu && c.used >= c.maxu) return fail("used up", 410);
      if ([...this.sql.exec("SELECT 1 FROM redeem WHERE code=? AND iid=?", code, b.iid)].length) return json({ ok: false, err: "already" }, 409);
      this.sql.exec("INSERT INTO redeem(code,iid,t) VALUES(?,?,?)", code, b.iid, now);
      this.sql.exec("UPDATE codes SET used=used+1 WHERE code=?", code);
      return json({ ok: true, coins: c.coins, shards: c.shards, note: c.note || "" });
    }

    // ---- お知らせ（バナー）。読むのは全員、書くのは運営だけ
    if (P === "/announce" && request.method === "GET") {
      const a = [...this.sql.exec("SELECT v FROM cfg WHERE k='announce'")][0], at = [...this.sql.exec("SELECT v FROM cfg WHERE k='announce_t'")][0];
      return json({ ok: true, text: a ? a.v : "", t: at ? Number(at.v) : 0 });
    }
    // ---- 名簿（アクセス記録）。ゲームが自分の分を送る。見られるのは運営だけ（心拍は、メモリだけに置く）
    if (P === "/visit" && request.method === "POST") {
      const b = body, id = String(b.id || "");
      if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return json({ ok: false, err: "bad id" }, 400);
      if (!this.limit(ip, "visit", 30, 60000)) return json({ ok: false, err: "rate" }, 429);
      const tx = (v, n) => Array.from(String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ")).slice(0, n).join("");
      const dx = b.dx && typeof b.dx === "object" ? { os: tx(b.dx.os, 24), br: tx(b.dx.br, 24), sc: tx(b.dx.sc, 14), dp: Number(b.dx.dp) || 1, lg: tx(b.dx.lg, 8), tz: tx(b.dx.tz, 32) } : null;
      const st = b.st && typeof b.st === "object" ? { playing: !!b.st.playing, map: tx(b.st.map, 20), wp: tx(b.st.wp, 20), score: Number.isFinite(Number(b.st.score)) ? Math.max(0, Math.min(100, Math.round(Number(b.st.score)))) : null } : null;
      this.vhb = this.vhb || new Map();
      if (b.hb) { this.vhb.set(id, { ls: now, dx, st }); if (this.vhb.size > 2000) this.vhb.clear(); return json({ ok: true }); }
      const cur = [...this.sql.exec("SELECT j FROM visit WHERE id=?", id)][0];
      let x = null; try { x = cur ? JSON.parse(cur.j) : null; } catch (e) { x = null; }
      if (x && now - (x.t || 0) < 30000) return json({ ok: true, skip: true });
      if (x) { x.t = now; x.ls = now; x.c = (x.c || 1) + 1; } else x = { id, f: now, t: now, ls: now, c: 1 };
      x.d = tx(b.d, 12); if (dx) x.dx = dx; if (b.n) x.n = tx(b.n, 12); if (b.loc) x.loc = tx(b.loc, 60); if (b.label) x.label = tx(b.label, 160); x.precise = !!b.precise;
      const jt = JSON.stringify(x);
      this.sql.exec("INSERT INTO visit(id,j,t) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET j=excluded.j,t=excluded.t", id, jt, now);
      this.sql.exec("DELETE FROM visit WHERE id NOT IN (SELECT id FROM visit ORDER BY t DESC LIMIT 400)");
      return json({ ok: true });
    }
    // ---- 戦績（1試合ごとの記録。名前つき）
    if (P === "/result" && request.method === "POST") {
      const b = body, tx = (v, n) => Array.from(String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ")).slice(0, n).join("");
      if (!["win", "lose", "draw"].includes(b.result) || !/^[A-Za-z0-9_-]{4,40}$/.test(String(b.id || "")) || !String(b.n || "").trim()) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "result", 30, 60000)) return json({ ok: false, err: "rate" }, 429);
      const row = { id: String(b.id), n: tx(b.n, 12), result: b.result, kills: Math.max(0, Math.min(99, Number(b.kills) | 0)), map: tx(b.map, 20), wp: tx(b.wp, 20), t: now };
      this.sql.exec("INSERT INTO results(j,t) VALUES(?,?)", JSON.stringify(row), now);
      this.sql.exec("DELETE FROM results WHERE id NOT IN (SELECT id FROM results ORDER BY t DESC LIMIT 500)");
      return json({ ok: true });
    }
    // ---- ボット観戦・バランス分析のデータ（ゲーム→操作パネル）。JSONbinの代わり
    if (P === "/bal/put" && request.method === "POST") {
      const d = body && body.data;
      if (!d || typeof d !== "object" || !Array.isArray(d.weapons)) return json({ ok: false, err: "bad data" }, 400);
      if (!this.limit(ip, "bal", 8, 60000)) return json({ ok: false, err: "rate" }, 429);
      const txt = JSON.stringify(Object.assign({}, d, { t: now }));
      if (txt.length > 300000) return json({ ok: false, err: "too big" }, 413);
      this.sql.exec("INSERT INTO cfg(k,v) VALUES('bal',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", txt);
      return json({ ok: true });
    }

    // ---- 最低バージョン（これより古い画面は、ウデマエ・ランキング・イベントの送信ができない）
    if (P === "/cfg" && request.method === "GET") {
      const m = [...this.sql.exec("SELECT v FROM cfg WHERE k='minmsg'")][0];
      return json({ ok: true, minver: this.getMin(now), msg: m ? m.v : "" });
    }

    // ---- 週末イベント
    if (P === "/wev" && request.method === "GET") {
      const w = wevInfo(now), iid = url.searchParams.get("iid") || "";
      const goal = Number(this.env.WEV_GOAL) > 0 ? Number(this.env.WEV_GOAL) : 300, coins = Number(this.env.WEV_COINS) > 0 ? Number(this.env.WEV_COINS) : 500, min = Number(this.env.WEV_MIN) > 0 ? Number(this.env.WEV_MIN) : 3;
      const tot = [...this.sql.exec("SELECT COALESCE(SUM(n),0) s, COUNT(*) p FROM wev WHERE wk=?", w.wk)][0];
      const me = RE_IID.test(iid) ? [...this.sql.exec("SELECT n,c FROM wev WHERE wk=? AND iid=?", w.wk, iid)][0] : null;
      return json({ ok: true, now, on: w.on, wk: w.wk, start: w.start, end: w.end, next: w.next, goal, coins, min, total: tot.s, players: tot.p, mine: me ? me.n : 0, claimed: !!(me && me.c) });
    }
    if (P === "/wev/add" && request.method === "POST") {
      const b = body, w = wevInfo(now);
      if (!RE_IID.test(String(b.iid || ""))) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "wev", 30, 60000)) return json({ ok: false, err: "rate" }, 429);
      if (!this.verOk(b, now)) return json({ ok: false, err: "update", minver: this.getMin(now) }, 426);
      if (!w.on) return json({ ok: false, err: "off" }, 409);
      const tv = this.tkCheck(b, 4, now, true);
      if (tv && tv.err) return json({ ok: false, err: tv.err }, tv.st);
      this.sql.exec("INSERT INTO wev(wk,iid,n,c) VALUES(?,?,1,0) ON CONFLICT(wk,iid) DO UPDATE SET n=n+1", w.wk, b.iid);
      const me = [...this.sql.exec("SELECT n FROM wev WHERE wk=? AND iid=?", w.wk, b.iid)][0];
      const tot = [...this.sql.exec("SELECT COALESCE(SUM(n),0) s FROM wev WHERE wk=?", w.wk)][0].s;
      return json({ ok: true, mine: me.n, total: tot });
    }
    if (P === "/wev/claim" && request.method === "POST") {
      const b = body, w = wevInfo(now);
      if (!RE_IID.test(String(b.iid || ""))) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "wevc", 10, 60000)) return json({ ok: false, err: "rate" }, 429);
      const goal = Number(this.env.WEV_GOAL) > 0 ? Number(this.env.WEV_GOAL) : 300, coins = Number(this.env.WEV_COINS) > 0 ? Number(this.env.WEV_COINS) : 500, min = Number(this.env.WEV_MIN) > 0 ? Number(this.env.WEV_MIN) : 3;
      const tot = [...this.sql.exec("SELECT COALESCE(SUM(n),0) s FROM wev WHERE wk=?", w.wk)][0].s;
      const me = [...this.sql.exec("SELECT n,c FROM wev WHERE wk=? AND iid=?", w.wk, b.iid)][0];
      if (tot < goal) return json({ ok: false, err: "not reached" }, 409);
      if (!me || me.n < min) return json({ ok: false, err: "few matches" }, 409);
      if (me.c) return json({ ok: false, err: "claimed" }, 409);
      this.sql.exec("UPDATE wev SET c=1 WHERE wk=? AND iid=?", w.wk, b.iid);
      return json({ ok: true, coins });
    }

    // ---- 大会
    if (P === "/tour" && request.method === "GET") {
      const iid = url.searchParams.get("iid") || "";
      const t = [...this.sql.exec("SELECT id,name,t0,size,st,j FROM tour WHERE st IN ('open','run') OR (st='done' AND c>?) ORDER BY id DESC LIMIT 1", now - 3 * DAY)][0];
      if (!t) return json({ ok: true, tour: null, now });
      const pl = [...this.sql.exec("SELECT iid,nm FROM tourp WHERE tid=? ORDER BY rowid", t.id)];
      let rounds = null; try { rounds = t.j ? tPub(JSON.parse(t.j)) : null; } catch (e) { rounds = null; }
      return json({ ok: true, now, tour: { id: t.id, name: t.name, t0: t.t0, size: t.size, st: t.st, players: pl.map((p) => p.nm), joined: RE_IID.test(iid) && pl.some((p) => p.iid === iid), rounds } });
    }
    if ((P === "/tour/join" || P === "/tour/leave") && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !okInt(b.id, 1, 1e9)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "tour", 12, 60000)) return json({ ok: false, err: "rate" }, 429);
      const t = [...this.sql.exec("SELECT id,size,st FROM tour WHERE id=?", b.id)][0];
      if (!t || t.st !== "open") return json({ ok: false, err: "closed" }, 409);
      if (P === "/tour/leave") { this.sql.exec("DELETE FROM tourp WHERE tid=? AND iid=?", b.id, b.iid); return json({ ok: true }); }
      const n = [...this.sql.exec("SELECT COUNT(*) c FROM tourp WHERE tid=?", b.id)][0].c;
      if (n >= t.size && ![...this.sql.exec("SELECT 1 FROM tourp WHERE tid=? AND iid=?", b.id, b.iid)].length) return json({ ok: false, err: "full" }, 409);
      let nm = Array.from(cleanChat(String(b.nm || ""))).slice(0, 8).join("");
      if (!nm || chatBad(nm)) nm = "プレイヤー";
      this.sql.exec("INSERT INTO tourp(tid,iid,nm) VALUES(?,?,?) ON CONFLICT(tid,iid) DO UPDATE SET nm=excluded.nm", b.id, b.iid, nm);
      return json({ ok: true });
    }

    // ---- ひろばの待ち合わせ（「対戦したい人」の札。90秒で消える。鍵(pk)は、クイックマッチの友達部屋と同じ形）
    if (P === "/lfm/post" && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !/^[A-Z2-9]{5}$/.test(String(b.pk || "")) || !okInt(b.rule, 0, 9)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "lfm", 12, 60000)) return json({ ok: false, err: "rate" }, 429);
      let nm = Array.from(cleanChat(String(b.nm || ""))).slice(0, 8).join("");
      if (!nm || chatBad(nm)) nm = "プレイヤー";
      const n = [...this.sql.exec("SELECT COUNT(*) c FROM lfm")][0].c;
      if (n >= 200) return json({ ok: false, err: "full" }, 503);
      this.sql.exec("INSERT INTO lfm(iid,nm,pk,t,rule) VALUES(?,?,?,?,?) ON CONFLICT(iid) DO UPDATE SET nm=excluded.nm,pk=excluded.pk,t=excluded.t,rule=excluded.rule", b.iid, nm, b.pk, now, b.rule);
      return json({ ok: true, life: LFM_LIFE });
    }
    if (P === "/lfm/del" && request.method === "POST") {
      if (!RE_IID.test(String(body.iid || ""))) return json({ ok: false, err: "bad iid" }, 400);
      this.sql.exec("DELETE FROM lfm WHERE iid=?", body.iid);
      return json({ ok: true });
    }
    if (P === "/lfm" && request.method === "GET") {
      const me = url.searchParams.get("iid") || "";
      const rows = [...this.sql.exec("SELECT nm,pk,rule,t FROM lfm WHERE t>? AND iid<>? ORDER BY t DESC LIMIT 10", now - LFM_LIFE, RE_IID.test(me) ? me : "")].map((r) => ({ nm: r.nm, pk: r.pk, rule: r.rule, age: Math.round((now - r.t) / 1000) }));
      return json({ ok: true, rows });
    }

    // ---- 観戦（フレンドコードを知っている人が、試合の位置を見られる。データはメモリだけ。8秒たつと消える）
    if (P === "/spec/put" && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !/^[A-Za-z0-9]{6,12}$/.test(String(b.code || "")) || !b.d || typeof b.d !== "object") return json({ ok: false, err: "bad value" }, 400);
      const txt = JSON.stringify(b.d);
      if (txt.length > 1600) return json({ ok: false, err: "big" }, 413);
      this.spec = this.spec || new Map();
      for (const [k, v] of this.spec) if (now - v.t > SPEC_LIFE * 4) this.spec.delete(k);
      const cur = this.spec.get(b.code);
      if (cur && cur.iid !== b.iid && now - cur.t < SPEC_LIFE * 4) return json({ ok: false, err: "taken" }, 403);
      if (cur && cur.iid === b.iid && now - cur.t < 900) return json({ ok: false, err: "too fast" }, 429);
      if (!cur && this.spec.size >= SPEC_MAX) return json({ ok: false, err: "full" }, 503);
      this.spec.set(b.code, { iid: b.iid, t: now, txt });
      return json({ ok: true });
    }
    if (P === "/spec/get" && request.method === "GET") {
      const code = url.searchParams.get("code") || "";
      if (!/^[A-Za-z0-9]{6,12}$/.test(code)) return json({ ok: false, err: "bad code" }, 400);
      if (!this.limit(ip, "specget", 60, 60000)) return json({ ok: false, err: "rate" }, 429);
      const v = this.spec && this.spec.get(code);
      if (!v || now - v.t > SPEC_LIFE) return json({ ok: true, live: false });
      return json({ ok: true, live: true, age: now - v.t, d: JSON.parse(v.txt) });
    }

    // ---- ひろばの掲示板（名前なしのニュース。ウデマエの昇格と、今週のトップの数字）
    if (P === "/board" && request.method === "GET") {
      const items = [...this.sql.exec("SELECT t,kind,a,b FROM board WHERE t>? ORDER BY t DESC LIMIT 20", now - 3 * DAY)];
      const top = [...this.sql.exec("SELECT COUNT(*) n, MAX(w) w, MAX(k) k, MAX(m) m FROM rk WHERE wk=? AND iid NOT IN (SELECT iid FROM hidden)", weekId(now))][0] || {};
      return json({ ok: true, now, items, top: { n: top.n | 0, w: top.w | 0, k: top.k | 0, m: top.m | 0 } });
    }

    // ---- 試合のしるし（試合の開始を、サーバーが覚えておく）
    if (P === "/mt/start" && request.method === "POST") {
      if (!RE_IID.test(String(body.iid || ""))) return json({ ok: false, err: "bad iid" }, 400);
      if (!this.limit(ip, "mt", 20, 60000)) return json({ ok: false, err: "rate" }, 429);
      if (!this.verOk(body, now)) return json({ ok: false, err: "update", minver: this.getMin(now) }, 426);
      const last = [...this.sql.exec("SELECT MAX(t) t FROM mtk WHERE iid=?", body.iid)][0];
      if (last && last.t && now - last.t < MT_NEW_GAP) return json({ ok: false, err: "too fast" }, 429);
      const tk = crypto.randomUUID();
      this.sql.exec("INSERT INTO mtk(tk,iid,t,used) VALUES(?,?,?,0)", tk, body.iid, now);
      return json({ ok: true, tk, min: MT_MIN });
    }

    // ---- ウデマエ（ランクマッチ）
    if (P === "/ud" && request.method === "POST") {
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !okInt(b.rule, 2, 9) || !okInt(b.w, 0, 1) || !okInt(b.d, 0, 3)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "ud", 30, 60000)) return json({ ok: false, err: "rate" }, 429);
      if (!this.verOk(b, now)) return json({ ok: false, err: "update", minver: this.getMin(now) }, 426);
      const tv = this.tkCheck(b, 2, now, true);                                  // ウデマエは、試合のしるしが必ず要る
      if (tv && tv.err) return json({ ok: false, err: tv.err }, tv.st);
      const day = new Date(now).toISOString().slice(0, 10);
      const last = [...this.sql.exec("SELECT MAX(t) t FROM ud WHERE iid=?", b.iid)][0];
      if (last && last.t && now - last.t < UD_GAP) return json({ ok: false, err: "too fast" }, 429);          // 1試合が終わる前の報告は受けつけない
      const dn = [...this.sql.exec("SELECT n FROM udday WHERE day=? AND iid=?", day, b.iid)][0];
      if (dn && dn.n >= UD_DAY) return json({ ok: false, err: "daily limit" }, 429);
      const cur = [...this.sql.exec("SELECT pt,st,m,w FROM ud WHERE iid=? AND rule=?", b.iid, b.rule)][0] || { pt: UD_START, st: 0, m: 0, w: 0 };
      const delta = udDelta(b.w === 1, cur.st, b.d);
      const pt = Math.max(0, Math.min(UD_MAX, cur.pt + delta));
      const st = b.w === 1 ? (cur.st > 0 ? cur.st + 1 : 1) : (cur.st < 0 ? cur.st - 1 : -1);
      this.sql.exec("INSERT INTO ud(iid,rule,pt,st,m,w,t) VALUES(?,?,?,?,?,?,?) ON CONFLICT(iid,rule) DO UPDATE SET pt=excluded.pt,st=excluded.st,m=excluded.m,w=excluded.w,t=excluded.t", b.iid, b.rule, pt, st, cur.m + 1, cur.w + b.w, now);
      this.sql.exec("INSERT INTO udday(day,iid,n) VALUES(?,?,1) ON CONFLICT(day,iid) DO UPDATE SET n=n+1", day, b.iid);
      const ri = Math.floor(pt / 100), oi = Math.floor(cur.pt / 100);                              // A+・S・S+ に上がったら、掲示板にのせる（名前なし。同じ知らせは10分に1回まで）
      if (ri > oi && ri >= 8) {
        const lab = ["C-", "C", "C+", "B-", "B", "B+", "A-", "A", "A+", "S", "S+"][Math.min(10, ri)];
        if (![...this.sql.exec("SELECT 1 FROM board WHERE kind='ud' AND a=? AND b=? AND t>?", b.rule, lab, now - 600000)].length) this.sql.exec("INSERT INTO board(t,kind,a,b) VALUES(?,'ud',?,?)", now, b.rule, lab);
      }
      return json({ ok: true, rule: b.rule, pt, delta: pt - cur.pt, st, m: cur.m + 1, w: cur.w + b.w });
    }
    if (P === "/ud" && request.method === "GET") {
      const iid = url.searchParams.get("iid") || "";
      if (!RE_IID.test(iid)) return json({ ok: false, err: "bad iid" }, 400);
      const rows = [];
      for (const r of this.sql.exec("SELECT rule,pt,st,m,w FROM ud WHERE iid=? ORDER BY rule", iid)) {
        let top = null;
        if (r.m >= 3) {
          const tot = [...this.sql.exec("SELECT COUNT(*) c FROM ud WHERE rule=? AND m>=3 AND iid NOT IN (SELECT iid FROM hidden)", r.rule)][0].c;
          const up = [...this.sql.exec("SELECT COUNT(*) c FROM ud WHERE rule=? AND m>=3 AND pt>? AND iid NOT IN (SELECT iid FROM hidden)", r.rule, r.pt)][0].c;
          if (tot > 0) top = Math.max(1, Math.min(100, Math.ceil(((up + 1) / tot) * 100)));
        }
        rows.push({ rule: r.rule, pt: r.pt, st: r.st, m: r.m, w: r.w, top });
      }
      return json({ ok: true, rows });
    }

    // ---- ③b フェスの集計
    if (P === "/fest/push" && request.method === "POST") {
      const b = body;
      if (!RE_WK.test(String(b.wk || "")) || !RE_VID.test(String(b.vid || "")) || !okInt(b.t, 0, 2)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "fest", 30, 60000)) return json({ ok: false, err: "rate" }, 429);
      const wk = String(b.wk), cur = weekId(now);
      if (wk !== cur && wk !== weekId(now - 7 * DAY)) return json({ ok: false, err: "old week" }, 400);
      if (now > weekEnd(wk) || [...this.sql.exec("SELECT 1 FROM fest_final WHERE wk=?", wk)].length) return json({ ok: false, err: "closed" }, 409);
      const m = clI(b.m, 0, 400), w = clI(b.w, 0, m), p = clI(b.p, 0, m * 100), k = clI(b.k, 0, m * 60);
      this.sql.exec("INSERT INTO fest(wk,vid,t,m,w,p,k,u) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(wk,vid) DO UPDATE SET m=MAX(m,excluded.m),w=MAX(w,excluded.w),p=MAX(p,excluded.p),k=MAX(k,excluded.k),u=excluded.u", wk, b.vid, b.t, m, w, p, k, now);
      return json({ ok: true });
    }
    if (P === "/fest/tot" && request.method === "GET") {
      const wk = url.searchParams.get("week") || "";
      if (!RE_WK.test(wk)) return json({ ok: false, err: "bad week" }, 400);
      const fin = [...this.sql.exec("SELECT j FROM fest_final WHERE wk=?", wk)][0];
      if (fin) return json({ ok: true, final: true, T: JSON.parse(fin.j) });
      let T;
      if (this.ftc && this.ftc.wk === wk && now - this.ftc.t < 20000) T = this.ftc.T;                // 速報は20秒ためておく（見る人が多くても、集計は20秒に1回）
      else { T = this.festT(wk); this.ftc = { wk, t: now, T }; }
      if (now > weekEnd(wk)) { this.sql.exec("INSERT OR IGNORE INTO fest_final(wk,j) VALUES(?,?)", wk, JSON.stringify(T)); return json({ ok: true, final: true, T }); }
      return json({ ok: true, final: false, T });
    }

    // ---- ⑨ 不具合の自動報告（同意した人だけ。名前・IPは保存しません）
    if (P === "/err" && request.method === "POST") {
      if (!this.limit(ip, "err", Number(this.env.RATE_ERR) || 10, 600000)) return json({ ok: false, err: "rate" }, 429);   // RATE_ERR は動作確認用
      const b = body, tx = (v, max, keepNl) => String(v == null ? "" : v).replace(keepNl ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
      const ver = tx(b.ver, 12), msg = tx(b.msg, 200), stack = tx(b.stack, 600, true), env = tx(b.env, 80), ctx = tx(b.ctx, 120), iid = String(b.iid || "");
      if (!/^\d{1,3}\.\d{1,3}$/.test(ver) || !msg || !RE_IID.test(iid)) return json({ ok: false, err: "bad value" }, 400);
      const frame = (stack.split("\n")[0] || "").slice(0, 80);
      const sig = fnv1a(ver + "|" + msg.slice(0, 100) + "|" + frame).toString(16).padStart(8, "0");
      this.sql.exec("INSERT INTO errs(sig,ver,msg,stack,env,ctx,n,first,last) VALUES(?,?,?,?,?,?,1,?,?) ON CONFLICT(sig) DO UPDATE SET n=n+1,last=excluded.last,stack=excluded.stack,env=excluded.env,ctx=excluded.ctx", sig, ver, msg, stack, env, ctx, now, now);
      this.sql.exec("INSERT OR IGNORE INTO errdev(sig,iid) VALUES(?,?)", sig, iid);
      this.sql.exec("INSERT INTO errlog(sig,t) VALUES(?,?)", sig, now);
      const c = [...this.sql.exec("SELECT COUNT(*) c FROM errs")][0].c;
      if (c > 300) { this.sql.exec("DELETE FROM errs WHERE sig IN (SELECT sig FROM errs ORDER BY last ASC LIMIT ?)", c - 280); this.sql.exec("DELETE FROM errdev WHERE sig NOT IN (SELECT sig FROM errs)"); }
      return json({ ok: true, sig });
    }
    if (P === "/errs" && request.method === "GET") {
      const v = url.searchParams.get("ver") || "";
      const rows = [...this.sql.exec("SELECT sig,ver,msg,stack,env,ctx,n,first,last,(SELECT COUNT(*) FROM errdev d WHERE d.sig=errs.sig) dev FROM errs" + (/^\d{1,3}\.\d{1,3}$/.test(v) ? " WHERE ver=?" : "") + " ORDER BY last DESC LIMIT 100", ...(/^\d{1,3}\.\d{1,3}$/.test(v) ? [v] : []))];
      const total = [...this.sql.exec("SELECT COUNT(*) c FROM errs")][0].c;
      return json({ ok: true, total, rows });
    }

    // ---- ご意見（運営への「こうしてほしい」「バグを直して」）。読めるのは運営（ADMIN_KEY）だけ
    if (P === "/fb" && request.method === "POST") {
      if (!this.limit(ip, "fb", Number(this.env.RATE_FB) || 5, 600000)) return json({ ok: false, err: "rate" }, 429);   // RATE_FB は動作確認用
      const b = body, tx = (v, max, keepNl) => String(v == null ? "" : v).replace(keepNl ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
      const cat = ["idea", "bug", "other"].includes(b.cat) ? b.cat : "other";
      const msg = Array.from(tx(b.msg, 1200, true)).slice(0, 300).join(""), ver = tx(b.ver, 12), env = tx(b.env, 80), iid = String(b.iid || "");
      if (!RE_IID.test(iid) || !/^\d{1,3}\.\d{1,3}$/.test(ver)) return json({ ok: false, err: "bad value" }, 400);
      if (Array.from(msg).length < 3) return json({ ok: false, err: "short" }, 400);
      if (piiBad(msg)) return json({ ok: false, err: "pii" }, 400);
      if ([...this.sql.exec("SELECT 1 FROM fb WHERE iid=? AND msg=?", iid, msg)].length) return json({ ok: true, dup: true });
      if ([...this.sql.exec("SELECT COUNT(*) c FROM fb WHERE iid=? AND t>?", iid, now - DAY)][0].c >= 5) return json({ ok: false, err: "daily" }, 429);
      this.sql.exec("INSERT INTO fb(t,cat,msg,ver,env,iid,st) VALUES(?,?,?,?,?,?,0)", now, cat, msg, ver, env, iid);
      const c = [...this.sql.exec("SELECT COUNT(*) c FROM fb")][0].c;
      if (c > 500) this.sql.exec("DELETE FROM fb WHERE id IN (SELECT id FROM fb ORDER BY st DESC, t ASC LIMIT ?)", c - 480);
      return json({ ok: true });
    }

    // ---- ⑦ クイックマッチ
    if (P === "/mm/join" && request.method === "POST") {
      if (!this.limit(ip, "mmj", Number(this.env.RATE_MM) || 8, 60000)) return json({ ok: false, err: "rate" }, 429);   // RATE_MM は動作確認用
      const b = body;
      if (!RE_IID.test(String(b.iid || "")) || !okInt(b.md, 0, 9) || !okInt(b.cap, 2, 8)) return json({ ok: false, err: "bad value" }, 400);
      const pk = typeof b.pk === "string" && /^[A-Z2-9]{5}$/.test(b.pk) ? b.pk : null;                 // 友達だけの部屋の鍵
      this.sql.exec("DELETE FROM mmq WHERE (pk IS NULL AND t<?) OR (pk IS NOT NULL AND t<?)", now - 45000, now - 130000);
      this.sql.exec("DELETE FROM mmq WHERE iid=?", b.iid);
      const a = new Uint8Array(8); crypto.getRandomValues(a);
      const tk = Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("");
      this.sql.exec("INSERT INTO mmq(tk,iid,md,cap,t,room,role,n,pk) VALUES(?,?,?,?,?,NULL,0,0,?)", tk, b.iid, b.md, b.cap, now, pk);
      if (pk) this.mmFormPk(pk, now); else this.mmForm(b.md, now);
      return json({ ...this.mmState(tk), tk });
    }
    if (P === "/mm/poll" && request.method === "GET") {
      if (!this.limit(ip, "mmp", Number(this.env.RATE_MMP) || 60, 60000)) return json({ ok: false, err: "rate" }, 429);
      const tk = url.searchParams.get("tk") || "";
      if (!/^[0-9a-f]{16}$/.test(tk)) return json({ ok: false, err: "bad value" }, 400);
      const r = [...this.sql.exec("SELECT md,pk FROM mmq WHERE tk=?", tk)][0];
      if (r) { if (r.pk) this.mmFormPk(r.pk, now); else this.mmForm(r.md, now); }
      return json(this.mmState(tk));
    }
    if (P === "/mm/cancel" && request.method === "POST") {
      if (/^[0-9a-f]{16}$/.test(String(body.tk || ""))) this.sql.exec("DELETE FROM mmq WHERE tk=?", body.tk);
      return json({ ok: true });
    }

    // ---- ⑦ ボットの動き（同意した人の、マス目ごとの回数と平均だけ。名前・IP・位置の細かい記録は保存しません）
    if (P === "/mv" && request.method === "POST") {
      if (!this.limit(ip, "mv", Number(this.env.RATE_MV) || 12, 600000)) return json({ ok: false, err: "rate" }, 429);   // RATE_MV は動作確認用
      const b = body, num = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
      if (!RE_IID.test(String(b.iid || "")) || !okInt(b.map, 0, 99) || !okInt(b.rule, 0, 9)) return json({ ok: false, err: "bad value" }, 400);
      const ph = Array.isArray(b.ph) ? b.ph.slice(0, 200) : [], f = Array.isArray(b.f) ? b.f.slice(0, 100) : [];
      let sum = 0;
      for (const p of ph) { if (!Array.isArray(p) || !okInt(p[0], 0, MV_CELLS * MV_PH - 1) || !okInt(p[1], 1, 400)) return json({ ok: false, err: "bad ph" }, 400); sum += p[1]; }
      if (sum > 400) return json({ ok: false, err: "too many" }, 400);
      for (const p of f) if (!Array.isArray(p) || !okInt(p[0], 0, MV_CELLS - 1) || !okInt(p[1], 0, 30) || !okInt(p[2], 0, 30)) return json({ ok: false, err: "bad f" }, 400);
      const m = {}; const mm = b.m && typeof b.m === "object" ? b.m : {};
      for (const mt in MV_MT) if (num(mm[mt], MV_MT[mt][0], MV_MT[mt][1])) m[mt] = mm[mt];
      if (!ph.length && !Object.keys(m).length) return json({ ok: false, err: "empty" }, 400);
      if (ph.length || f.length) this.mvAdd(b.map + "-" + b.rule, { ph, f }, now);
      if (Object.keys(m).length) this.mvDist(m);
      return json({ ok: true });
    }
    if (P === "/mv/heat" && request.method === "GET") {
      const mp = Number(url.searchParams.get("map")), ru = Number(url.searchParams.get("rule"));
      if (!okInt(mp, 0, 99) || !okInt(ru, 0, 9)) return json({ ok: false, err: "bad value" }, 400);
      const row = [...this.sql.exec("SELECT j FROM mvh WHERE k=?", mp + "-" + ru)][0];
      if (!row) return json({ ok: true, n: 0 });
      let d; try { d = JSON.parse(row.j); } catch { return json({ ok: true, n: 0 }); }
      return json({ ok: true, n: d.n | 0, ph: d.ph, f: d.f });
    }
    if (P === "/mv/dist" && request.method === "GET") {
      const row = [...this.sql.exec("SELECT j FROM mvd WHERE id=1")][0];
      let d; try { d = row ? JSON.parse(row.j) : null; } catch { d = null; }
      const out = {};
      for (const mt in MV_MT) {
        const h = d && d.h && Array.isArray(d.h[mt]) && d.h[mt].length === 20 ? d.h[mt] : new Array(20).fill(0), [lo, hi] = MV_MT[mt];
        out[mt] = { n: h.reduce((a, c) => a + c, 0), p10: mvPct(h, lo, hi, 0.1), p25: mvPct(h, lo, hi, 0.25), p50: mvPct(h, lo, hi, 0.5), p75: mvPct(h, lo, hi, 0.75), p90: mvPct(h, lo, hi, 0.9) };
      }
      return json({ ok: true, n: d ? d.n | 0 : 0, mt: out });
    }
    if (P === "/mv/stat" && request.method === "GET") {
      const rows = [...this.sql.exec("SELECT k,j FROM mvh")].map((r) => { let n = 0; try { n = JSON.parse(r.j).n | 0; } catch {} return { k: r.k, n }; }).sort((a, b) => b.n - a.n).slice(0, 100);
      return json({ ok: true, rows, total: rows.reduce((a, r) => a + r.n, 0) });
    }

    // ---- ⑧ バックアップ（引き継ぎコード）
    if (P === "/bk/put" && request.method === "POST") {
      const b = body, d = b.data;
      if (!d || typeof d !== "object" || !d.k || typeof d.k !== "object") return json({ ok: false, err: "bad value" }, 400);
      let tot = 0; const k = {};
      for (const key of Object.keys(d.k)) {
        const v = d.k[key];
        if (!BK_KEY.test(key) || typeof v !== "string" || v.length > 150000) return json({ ok: false, err: "bad key" }, 400);
        tot += v.length; k[key] = v;
      }
      if (!Object.keys(k).length) return json({ ok: false, err: "empty" }, 400);
      if (tot > 500000) return json({ ok: false, err: "too big" }, 413);
      const sm = d.s && typeof d.s === "object" ? d.s : {}, s = {};
      for (const f of ["c", "g", "l"]) if (typeof sm[f] === "number" && Number.isFinite(sm[f]) && sm[f] >= 0 && sm[f] < 1e12) s[f] = Math.floor(sm[f]);
      s.v = String(d.ver || "").replace(/[^0-9.]/g, "").slice(0, 12);
      let code = bkNorm(b.code);
      if (code) {
        if (!this.limit(ip, "bkp", Number(this.env.RATE_BK) || 20, 600000)) return json({ ok: false, err: "rate" }, 429);
        if (code.length !== 12) return json({ ok: false, err: "bad code" }, 400);
        const h = await bkHash(code), row = [...this.sql.exec("SELECT t FROM bk WHERE h=?", h)][0];
        if (!row) return json({ ok: false, err: "unknown" }, 404);
        if (now - row.t < 15000) return json({ ok: false, err: "too fast" }, 429);
        this.sql.exec("UPDATE bk SET j=?,s=?,t=?,n=n+1 WHERE h=?", JSON.stringify(k), JSON.stringify(s), now, h);
        return json({ ok: true, t: now });
      }
      if (!this.limit(ip, "bkn", Number(this.env.RATE_BKN) || 5, 600000)) return json({ ok: false, err: "rate" }, 429);     // 新しいコードは、10分に5つまで
      code = bkNewCode();
      this.sql.exec("INSERT INTO bk(h,j,s,t,c,n) VALUES(?,?,?,?,?,1)", await bkHash(code), JSON.stringify(k), JSON.stringify(s), now, now);
      return json({ ok: true, code, t: now });
    }
    if (P === "/bk/get" && request.method === "POST") {
      if (!this.limit(ip, "bkg", Number(this.env.RATE_BKG) || 12, 600000)) return json({ ok: false, err: "rate" }, 429);   // 当てずっぽうを防ぐ
      const code = bkNorm(body.code);
      if (code.length !== 12) return json({ ok: false, err: "bad code" }, 400);
      const row = [...this.sql.exec("SELECT j,s,t FROM bk WHERE h=?", await bkHash(code))][0];
      if (!row) return json({ ok: false, err: "unknown" }, 404);
      let k = {}, s = {}; try { k = JSON.parse(row.j); s = JSON.parse(row.s); } catch {}
      return json({ ok: true, data: { k, s }, t: row.t });
    }
    if (P === "/bk/del" && request.method === "POST") {
      if (!this.limit(ip, "bkd", Number(this.env.RATE_BKG) || 12, 600000)) return json({ ok: false, err: "rate" }, 429);
      const code = bkNorm(body.code);
      if (code.length !== 12) return json({ ok: false, err: "bad code" }, 400);
      this.sql.exec("DELETE FROM bk WHERE h=?", await bkHash(code));
      return json({ ok: true });
    }

    // ---- ⑨ みんなの週替わり目標
    if (P === "/goal/state" && request.method === "GET") return json(this.goalState(now));
    if (P === "/goal/add" && request.method === "POST") {
      const b = body, iid = String(b.iid || "");
      if (!RE_IID.test(iid) || !okInt(b.kills, 0, 80)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(iid, "goal", Number(this.env.RATE_GOAL) || 6, 600000)) return json({ ok: false, err: "rate" }, 429);   // 1人が、10分に6回まで
      const wk = weekId(now);
      this.sql.exec("INSERT OR IGNORE INTO goal(wk,kills,matches,parts) VALUES(?,0,0,0)", wk);
      let me = [...this.sql.exec("SELECT n,k FROM goaliid WHERE wk=? AND iid=?", wk, iid)][0];
      if (!me) { this.sql.exec("INSERT INTO goaliid(wk,iid,n,k) VALUES(?,?,0,0)", wk, iid); this.sql.exec("UPDATE goal SET parts=parts+1 WHERE wk=?", wk); me = { n: 0, k: 0 }; }
      if (me.n < 200 && me.k < 2500) {                                                              // 1人で目標をうめつくせないように、1週間の上限
        this.sql.exec("UPDATE goaliid SET n=n+1,k=k+? WHERE wk=? AND iid=?", b.kills, wk, iid);
        this.sql.exec("UPDATE goal SET kills=kills+?,matches=matches+1 WHERE wk=?", b.kills, wk);
      }
      return json(this.goalState(now));
    }
    // ---- ④ フレンド：友達コードで、友達だけの部屋にさそう
    if (P === "/fr/invite" && request.method === "POST") {
      const b = body, RC = /^[A-HJKMNP-Z2-9]{8}$/;
      if (!RC.test(String(b.frm || "")) || !RC.test(String(b.to || "")) || b.frm === b.to) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "fri", Number(this.env.RATE_FR) || 12, 600000) || !this.limit(b.frm, "fri", Number(this.env.RATE_FR) || 12, 600000)) return json({ ok: false, err: "rate" }, 429);
      this.sql.exec("DELETE FROM fr WHERE t<?", now - 10 * 60000);
      this.sql.exec("DELETE FROM fr WHERE frm=? AND tov=?", b.frm, b.to);
      if ([...this.sql.exec("SELECT COUNT(*) c FROM fr WHERE tov=?", b.to)][0].c >= 10) return json({ ok: false, err: "busy" }, 429);
      const a = new Uint8Array(5); crypto.getRandomValues(a);
      const key = Array.from(a, (x) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[x % 31]).join("");
      this.sql.exec("INSERT INTO fr(t,frm,tov,key) VALUES(?,?,?,?)", now, b.frm, b.to, key);
      return json({ ok: true, key });
    }
    if (P === "/fr/inbox" && request.method === "POST") {
      if (!/^[A-HJKMNP-Z2-9]{8}$/.test(String(body.code || ""))) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "frb", Number(this.env.RATE_FRB) || 30, 600000)) return json({ ok: false, err: "rate" }, 429);
      const rows = [...this.sql.exec("SELECT id,frm,key,t FROM fr WHERE tov=? AND t>? ORDER BY t DESC LIMIT 10", body.code, now - 10 * 60000)];
      return json({ ok: true, rows });
    }
    if (P === "/fr/del" && request.method === "POST") {
      if (!/^[A-HJKMNP-Z2-9]{8}$/.test(String(body.code || "")) || !okInt(body.id, 1, 1e12)) return json({ ok: false, err: "bad value" }, 400);
      this.sql.exec("DELETE FROM fr WHERE id=? AND tov=?", body.id, body.code);
      return json({ ok: true });
    }
    // ---- ⑧ ご意見への返事：自分が送ったご意見と、運営からのお返事を読む
    if (P === "/fb/mine" && request.method === "POST") {
      const iid = String(body.iid || "");
      if (!RE_IID.test(iid)) return json({ ok: false, err: "bad value" }, 400);
      if (!this.limit(ip, "fbm", Number(this.env.RATE_FBM) || 30, 600000)) return json({ ok: false, err: "rate" }, 429);
      const rows = [...this.sql.exec("SELECT id,t,cat,msg,rp,rt FROM fb WHERE iid=? ORDER BY t DESC LIMIT 20", iid)].map((r) => ({ id: r.id, t: r.t, cat: r.cat, msg: Array.from(String(r.msg || "")).slice(0, 60).join(""), rp: r.rp || null, rt: r.rt || 0 }));
      return json({ ok: true, rows });
    }

    // ---- 管理（ADMIN_KEY が設定されているときだけ）
    if (P.startsWith("/admin/")) {
      if (!this.admin(request)) return json({ ok: false, err: "forbidden" }, 403);
      if (P === "/admin/list" && request.method === "GET") {
        const wk = url.searchParams.get("week") === "prev" ? weekId(now - 7 * DAY) : weekId(now);
        const rows = [...this.sql.exec("SELECT iid,name,m,w,k,p,(iid IN (SELECT iid FROM hidden)) h FROM rk WHERE wk=? ORDER BY m DESC LIMIT 60", wk)];
        return json({ ok: true, week: wk, rows });
      }
      if (P === "/admin/flags-set" && request.method === "POST") {
        const f = body && body.flags, out = {};
        if (!f || typeof f !== "object" || Array.isArray(f)) return json({ ok: false, err: "bad flags" }, 400);
        for (const k of Object.keys(f).slice(0, 40)) { if (!/^[a-z0-9_]{2,24}$/.test(k) || !f[k] || typeof f[k] !== "object") continue; const pc = Math.max(0, Math.min(100, Math.round(Number(f[k].pct)))); out[k] = { on: f[k].on !== false, pct: Number.isFinite(pc) ? pc : 100 }; }
        this.sql.exec("INSERT INTO cfg(k,v) VALUES('flags',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", JSON.stringify(out));
        return json({ ok: true, n: Object.keys(out).length });
      }
      if (P === "/admin/gf-clear" && request.method === "POST") {
        const r = body && body.rect; let d = "0".repeat(24 * 32);
        if (r && okInt(r.x0, 0, 31) && okInt(r.y0, 0, 23) && okInt(r.x1, 0, 31) && okInt(r.y1, 0, 23)) { const cur = [...this.sql.exec("SELECT v FROM cfg WHERE k='gf'")][0]; d = cur && cur.v && cur.v.length === 768 ? cur.v : d; const a = d.split(""); for (let y = Math.min(r.y0, r.y1); y <= Math.max(r.y0, r.y1); y++) for (let x = Math.min(r.x0, r.x1); x <= Math.max(r.x0, r.x1); x++) a[y * 32 + x] = "0"; d = a.join(""); }
        this.sql.exec("INSERT INTO cfg(k,v) VALUES('gf',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", d);
        this.sql.exec("INSERT INTO cfg(k,v) VALUES('gf_t',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", String(now));
        return json({ ok: true });
      }
      if (P === "/admin/code-list" && request.method === "GET") {
        return json({ ok: true, now, rows: [...this.sql.exec("SELECT code,coins,shards,maxu,used,t0,t1,note FROM codes ORDER BY t0 DESC LIMIT 100")] });
      }
      if (P === "/admin/code-add" && request.method === "POST") {
        const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let code = String(body.code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
        if (!code) { const u = new Uint8Array(8); crypto.getRandomValues(u); code = Array.from(u, (x) => A[x % A.length]).join(""); }
        const coins = Math.max(0, Math.min(5000, Number(body.coins) | 0)), shards = Math.max(0, Math.min(20, Number(body.shards) | 0)), maxu = Math.max(0, Math.min(100000, Number(body.max) | 0)), days = Math.max(0, Math.min(365, Number(body.days) | 0));
        if (code.length < 4 || code.length > 24 || (!coins && !shards)) return json({ ok: false, err: "bad value" }, 400);
        if ([...this.sql.exec("SELECT 1 FROM codes WHERE code=?", code)].length) return json({ ok: false, err: "exists" }, 409);
        const note = Array.from(String(body.note || "").replace(/[\u0000-\u001f\u007f<>]/g, " ")).slice(0, 40).join("");
        this.sql.exec("INSERT INTO codes(code,coins,shards,maxu,used,t0,t1,note) VALUES(?,?,?,?,0,?,?,?)", code, coins, shards, maxu, now, days ? now + days * DAY : 0, note);
        return json({ ok: true, code });
      }
      if (P === "/admin/code-del" && request.method === "POST") {
        const code = String(body.code || "").toUpperCase().replace(/[^A-Z0-9-]/g, "");
        this.sql.exec("DELETE FROM codes WHERE code=?", code); this.sql.exec("DELETE FROM redeem WHERE code=?", code);
        return json({ ok: true });
      }
      if (P === "/admin/announce-set" && request.method === "POST") {
        const t = Array.from(String(body.text == null ? "" : body.text).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/g, " ")).slice(0, 600).join("");
        this.sql.exec("INSERT INTO cfg(k,v) VALUES('announce',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", t);
        this.sql.exec("INSERT INTO cfg(k,v) VALUES('announce_t',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", String(now));
        return json({ ok: true });
      }
      if (P === "/admin/visits" && request.method === "GET") {
        const rows = [];
        for (const r of this.sql.exec("SELECT j FROM visit ORDER BY t DESC LIMIT 200")) { try { const x = JSON.parse(r.j), h = this.vhb && this.vhb.get(x.id); if (h) { x.ls = Math.max(x.ls || 0, h.ls); if (h.dx) x.dx = h.dx; if (h.st) x.st = h.st; } rows.push(x); } catch (e) { /* 壊れた行は飛ばす */ } }
        return json({ ok: true, rows });
      }
      if (P === "/admin/visits-import" && request.method === "POST") {        // 古い名簿（kvs）を、サーバーに移す。すでにある行は、新しいほうだけ残す
        const rows = Array.isArray(body.rows) ? body.rows.slice(0, 400) : [];
        const tx = (v, n) => Array.from(String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ")).slice(0, n).join("");
        let n = 0;
        for (const x of rows) {
          if (!x || !/^[A-Za-z0-9_-]{4,40}$/.test(String(x.id || ""))) continue;
          const dx = x.dx && typeof x.dx === "object" ? { os: tx(x.dx.os, 24), br: tx(x.dx.br, 24), sc: tx(x.dx.sc, 14), dp: Number(x.dx.dp) || 1, lg: tx(x.dx.lg, 8), tz: tx(x.dx.tz, 32) } : undefined;
          const t = Math.min(now, Math.max(0, Number(x.t) || 0)), row = { id: String(x.id), f: Math.max(0, Number(x.f) || t), t, ls: Math.max(0, Number(x.ls) || t), c: Math.max(1, Math.min(99999, Number(x.c) | 0 || 1)), d: tx(x.d, 12), n: tx(x.n, 12), loc: tx(x.loc, 60), label: tx(x.label, 160), precise: !!x.precise };
          if (dx) row.dx = dx;
          this.sql.exec("INSERT INTO visit(id,j,t) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET j=excluded.j,t=excluded.t WHERE excluded.t>visit.t", row.id, JSON.stringify(row), t);
          n++;
        }
        this.sql.exec("DELETE FROM visit WHERE id NOT IN (SELECT id FROM visit ORDER BY t DESC LIMIT 400)");
        return json({ ok: true, n });
      }
      if (P === "/admin/results-import" && request.method === "POST") {      // 古い戦績（kvs）を移す。サーバーにある一番古い記録より前のものだけ入れる（2回押しても、重ならない）
        const rows = Array.isArray(body.rows) ? body.rows.slice(-500) : [];
        const tx = (v, n) => Array.from(String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ")).slice(0, n).join("");
        const mn = [...this.sql.exec("SELECT MIN(t) m FROM results")][0].m;
        let n = 0;
        for (const x of rows.sort((a, b) => (Number(a && a.t) || 0) - (Number(b && b.t) || 0))) {
          if (!x || !["win", "lose", "draw"].includes(x.result) || !/^[A-Za-z0-9_-]{4,40}$/.test(String(x.id || ""))) continue;
          const t = Math.min(now, Number(x.t) || 0);
          if (mn != null && t >= mn) continue;
          this.sql.exec("INSERT INTO results(j,t) VALUES(?,?)", JSON.stringify({ id: String(x.id), n: tx(x.n, 12), result: x.result, kills: Math.max(0, Math.min(99, Number(x.kills) | 0)), map: tx(x.map, 20), wp: tx(x.wp, 20), t }), t);
          n++;
        }
        this.sql.exec("DELETE FROM results WHERE id NOT IN (SELECT id FROM results ORDER BY t DESC LIMIT 500)");
        return json({ ok: true, n });
      }
      if (P === "/admin/visits-clear" && request.method === "POST") { this.sql.exec("DELETE FROM visit"); if (this.vhb) this.vhb.clear(); return json({ ok: true }); }
      if (P === "/admin/results" && request.method === "GET") {
        const rows = []; for (const r of this.sql.exec("SELECT j FROM results ORDER BY t DESC LIMIT 500")) { try { rows.push(JSON.parse(r.j)); } catch (e) { /* 飛ばす */ } }
        return json({ ok: true, rows: rows.reverse() });
      }
      if (P === "/admin/panel-access" && request.method === "POST") {
        const id = String(body.id || ""); if (!/^[A-Za-z0-9_-]{3,40}$/.test(id)) return json({ ok: false, err: "bad id" }, 400);
        const cur = [...this.sql.exec("SELECT j FROM pacc WHERE id=?", id)][0]; let x = null; try { x = cur ? JSON.parse(cur.j) : null; } catch (e) { x = null; }
        if (x) { x.t = now; x.c = (x.c || 1) + 1; } else x = { id, f: now, t: now, c: 1 };
        x.d = Array.from(String(body.d || "").replace(/[\u0000-\u001f\u007f<>]/g, " ")).slice(0, 12).join("");
        this.sql.exec("INSERT INTO pacc(id,j,t) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET j=excluded.j,t=excluded.t", id, JSON.stringify(x), now);
        return json({ ok: true });
      }
      if (P === "/admin/panel-access" && request.method === "GET") {
        const rows = []; for (const r of this.sql.exec("SELECT j FROM pacc ORDER BY t DESC LIMIT 100")) { try { rows.push(JSON.parse(r.j)); } catch (e) { /* 飛ばす */ } }
        return json({ ok: true, rows });
      }
      if (P === "/admin/bal-get" && request.method === "GET") {
        const r = [...this.sql.exec("SELECT v FROM cfg WHERE k='bal'")][0]; let d = null; try { d = r ? JSON.parse(r.v) : null; } catch (e) { d = null; }
        return json({ ok: true, empty: !d, data: d });
      }
      if (P === "/admin/rec-get" && request.method === "GET") {
        const r = [...this.sql.exec("SELECT v,ver,t FROM rec WHERE k='main'")][0];
        if (!r) return json({ ok: true, empty: true });
        let rec = null; try { rec = JSON.parse(r.v); } catch (e) { rec = null; }
        return json({ ok: true, empty: !rec, ver: r.ver, t: r.t, rec });
      }
      if (P === "/admin/rec-reload" && request.method === "POST") {   // 遊んでいる全員に再読み込みの合図
        const v = { t: now, now: !!(body && body.now) };
        this.sql.exec("INSERT OR REPLACE INTO cfg(k,v) VALUES('reload',?)", JSON.stringify(v));
        return json({ ok: true, reload: v });
      }
      if (P === "/admin/rec-set" && request.method === "POST") {
        const rec = body && body.rec;
        if (!rec || typeof rec !== "object" || Array.isArray(rec)) return json({ ok: false, err: "bad rec" }, 400);
        const txt = JSON.stringify(rec);
        if (txt.length > 400000) return json({ ok: false, err: "too big" }, 413);
        const cur = [...this.sql.exec("SELECT ver FROM rec WHERE k='main'")][0], ver = (cur ? cur.ver : 0) + 1;
        this.sql.exec("INSERT INTO rec(k,v,ver,t) VALUES('main',?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v,ver=excluded.ver,t=excluded.t", txt, ver, now);
        return json({ ok: true, ver });
      }
      if (P === "/admin/rec-patch" && request.method === "POST") {        // 予約メンテナンス（cron-job.org）などから、一部だけ書きかえる。null を入れると、その項目を消す
        const pt = body && body.patch;
        if (!pt || typeof pt !== "object" || Array.isArray(pt)) return json({ ok: false, err: "bad patch" }, 400);
        const cur = [...this.sql.exec("SELECT v,ver FROM rec WHERE k='main'")][0];
        let rec = {}; try { rec = cur ? JSON.parse(cur.v) || {} : {}; } catch (e) { rec = {}; }
        for (const k of Object.keys(pt)) { if (pt[k] === null) delete rec[k]; else rec[k] = pt[k]; }
        rec._ts = now;
        const txt = JSON.stringify(rec);
        if (txt.length > 400000) return json({ ok: false, err: "too big" }, 413);
        const ver = (cur ? cur.ver : 0) + 1;
        this.sql.exec("INSERT INTO rec(k,v,ver,t) VALUES('main',?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v,ver=excluded.ver,t=excluded.t", txt, ver, now);
        return json({ ok: true, ver });
      }
      if (P === "/admin/ccu" && request.method === "GET") {
        const d = Math.max(1, Math.min(14, Number(url.searchParams.get("d")) || 1));
        const rows = this.memo("ccu" + d, 300000, () => [...this.sql.exec("SELECT t,n,m,pl FROM ccu WHERE t>=? ORDER BY t", now - d * DAY)]);
        const cur = this.pres ? [...this.pres.values()].filter((v) => now - v.t < 420000).length : 0;
        return json({ ok: true, now, d, rows, cur });
      }
      if (P === "/admin/cfg-set" && request.method === "POST") {
        const mv = String(body.minver || ""), msg = Array.from(String(body.msg || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 80).join("");
        if (mv && vnum(mv) == null) return json({ ok: false, err: "bad version" }, 400);
        this.sql.exec("INSERT INTO cfg(k,v) VALUES('minver',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", mv);
        this.sql.exec("INSERT INTO cfg(k,v) VALUES('minmsg',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", msg);
        this.mvc = null;
        return json({ ok: true });
      }
      if (P === "/admin/tour-list" && request.method === "GET") {
        const rows = [...this.sql.exec("SELECT id,name,t0,size,st,c,(SELECT COUNT(*) FROM tourp WHERE tid=tour.id) n FROM tour ORDER BY id DESC LIMIT 20")];
        return json({ ok: true, rows });
      }
      if (P === "/admin/tour-new" && request.method === "POST") {
        const name = Array.from(String(body.name || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 30).join("");
        if (!name || ![4, 8, 16].includes(body.size) || !Number.isFinite(Number(body.t0))) return json({ ok: false, err: "bad value" }, 400);
        this.sql.exec("INSERT INTO tour(name,t0,size,st,j,c) VALUES(?,?,?,'open',NULL,?)", name, Math.floor(Number(body.t0)), body.size, now);
        return json({ ok: true });
      }
      if (P === "/admin/tour-start" && request.method === "POST") {
        const t = [...this.sql.exec("SELECT id,size,st FROM tour WHERE id=?", body.id)][0];
        if (!t || t.st !== "open") return json({ ok: false, err: "not open" }, 409);
        const pl = [...this.sql.exec("SELECT iid,nm FROM tourp WHERE tid=?", t.id)];
        if (pl.length < 2) return json({ ok: false, err: "need 2+" }, 409);
        for (let i = pl.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pl[i], pl[j]] = [pl[j], pl[i]]; }
        const R = tBuild(pl.map((p) => ({ iid: p.iid, nm: p.nm })), t.size);
        this.sql.exec("UPDATE tour SET st='run', j=? WHERE id=?", JSON.stringify(R), t.id);
        return json({ ok: true });
      }
      if (P === "/admin/tour-win" && request.method === "POST") {
        const t = [...this.sql.exec("SELECT id,st,j FROM tour WHERE id=?", body.id)][0];
        if (!t || t.st !== "run") return json({ ok: false, err: "not running" }, 409);
        const R = JSON.parse(t.j), m = R[body.r] && R[body.r][body.i];
        if (!m || !m.a || !m.b || (m.w !== null && m.w !== undefined) || ![0, 1].includes(body.side)) return json({ ok: false, err: "bad match" }, 409);
        m.w = body.side; tResolve(R);
        const fin = R[R.length - 1][0], done = fin.w !== null && fin.w !== undefined;
        this.sql.exec("UPDATE tour SET j=?, st=?, c=? WHERE id=?", JSON.stringify(R), done ? "done" : "run", done ? now : (t.c || now), t.id);
        return json({ ok: true, done });
      }
      if (P === "/admin/tour-del" && request.method === "POST") {
        this.sql.exec("DELETE FROM tourp WHERE tid=?", body.id); this.sql.exec("DELETE FROM tour WHERE id=?", body.id);
        return json({ ok: true });
      }
      if (P === "/admin/live" && request.method === "GET") {
        const lf = [...this.sql.exec("SELECT COUNT(*) c FROM lfm WHERE t>?", now - LFM_LIFE)][0].c;
        const mw = [...this.sql.exec("SELECT COUNT(*) c FROM mmq WHERE room IS NULL AND t>?", now - 60000)][0].c;
        const mr = [...this.sql.exec("SELECT COUNT(*) c FROM mmq WHERE room IS NOT NULL AND t>?", now - 600000)][0].c;
        let sp = 0; if (this.spec) for (const v of this.spec.values()) if (now - v.t < SPEC_LIFE) sp++;
        this.flushUse(now);
        const day = new Date(now).toISOString().slice(0, 10);
        const use = [...this.sql.exec("SELECT k,n FROM usage_log WHERE day=? ORDER BY n DESC", day)];
        return json({ ok: true, now, ver: VER, role: String(this.env.ROLE || "all").toLowerCase(), lfm: lf, spec: sp, mmWait: mw, mmMade10m: mr, today: use });
      }
      if (P === "/admin/ann-list" && request.method === "GET") {
        const rows = [...this.sql.exec("SELECT id,t0,t1,v0,v1,tx,c FROM ann ORDER BY id DESC LIMIT 50")];
        return json({ ok: true, now, rows });
      }
      if (P === "/admin/ann-add" && request.method === "POST") {
        const tx = Array.from(String(body.tx || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 120).join("");
        const t0 = Number(body.t0), t1 = Number(body.t1), v0 = String(body.v0 || ""), v1 = String(body.v1 || "");
        if (!tx || !Number.isFinite(t0) || !Number.isFinite(t1) || t1 <= t0 || t1 - t0 > 60 * DAY) return json({ ok: false, err: "bad value" }, 400);
        if ((v0 && vnum(v0) == null) || (v1 && vnum(v1) == null)) return json({ ok: false, err: "bad version" }, 400);
        this.sql.exec("INSERT INTO ann(t0,t1,v0,v1,tx,c) VALUES(?,?,?,?,?,?)", Math.floor(t0), Math.floor(t1), v0, v1, tx, now);
        return json({ ok: true });
      }
      if (P === "/admin/ann-del" && request.method === "POST") {
        if (!okInt(body.id, 1, 1e9)) return json({ ok: false, err: "bad value" }, 400);
        this.sql.exec("DELETE FROM ann WHERE id=?", body.id);
        return json({ ok: true });
      }
      if (P === "/admin/alerts" && request.method === "GET") {
        const rows = [...this.sql.exec("SELECT t,kind,msg FROM alerts ORDER BY id DESC LIMIT 30")];
        return json({ ok: true, rows, ntfy: /^[A-Za-z0-9_-]{6,64}$/.test(String(this.env.NTFY_TOPIC || "")) });
      }
      if (P === "/admin/alert-test" && request.method === "POST") {
        const sent = this.alert("test", "テスト通知です（インクバトル3Dのサーバーから）", now);
        return json({ ok: true, sent });
      }
      if (P === "/admin/sus" && request.method === "GET") {
        const rows = [...this.sql.exec("SELECT iid,n,last,why,(iid IN (SELECT iid FROM hidden)) h FROM sus ORDER BY n DESC, last DESC LIMIT 60")];
        const tk = [...this.sql.exec("SELECT COUNT(*) c, COALESCE(SUM(used>0),0) u FROM mtk WHERE t>?", now - DAY)][0];
        const hid = [...this.sql.exec("SELECT COUNT(*) c FROM hidden")][0].c;
        return json({ ok: true, hideAt: SUS_HIDE, rows, tk: { issued: tk.c, used: tk.u }, hidden: hid, strict: String(this.env.RANK_TOKEN || "") === "1" });
      }
      if (P === "/admin/usage" && request.method === "GET") {
        this.flushUse(now);
        const rows = this.memo("usage", 120000, () => [...this.sql.exec("SELECT day,k,n FROM usage_log WHERE day>=? ORDER BY day DESC", new Date(now - 13 * DAY).toISOString().slice(0, 10))]);
        return json({ ok: true, today: new Date(now).toISOString().slice(0, 10), rows, db: this.sql.databaseSize == null ? null : this.sql.databaseSize, limit: { req: 100000 } });
      }
      if (P === "/admin/sus-clear" && request.method === "POST") {
        if (!RE_IID.test(String(body.iid || ""))) return json({ ok: false, err: "bad iid" }, 400);
        this.sql.exec("DELETE FROM sus WHERE iid=?", body.iid);
        if (body.unhide === true) this.sql.exec("DELETE FROM hidden WHERE iid=?", body.iid);
        return json({ ok: true });
      }
      if ((P === "/admin/hide" || P === "/admin/unhide") && request.method === "POST") {
        if (!RE_IID.test(String(body.iid || ""))) return json({ ok: false, err: "bad iid" }, 400);
        if (P === "/admin/hide") this.sql.exec("INSERT OR IGNORE INTO hidden(iid) VALUES(?)", body.iid);
        else this.sql.exec("DELETE FROM hidden WHERE iid=?", body.iid);
        return json({ ok: true });
      }
      if (P === "/admin/fb-list" && request.method === "GET") {
        const st = url.searchParams.get("st"), cat = url.searchParams.get("cat"), w = [], a = [];
        if (st !== null && /^[012]$/.test(st)) { w.push("st=?"); a.push(Number(st)); }
        if (cat && ["idea", "bug", "other"].includes(cat)) { w.push("cat=?"); a.push(cat); }
        const rows = [...this.sql.exec("SELECT id,t,cat,msg,ver,env,st,rp,rt FROM fb" + (w.length ? " WHERE " + w.join(" AND ") : "") + " ORDER BY t DESC LIMIT 100", ...a)];
        const cnt = [...this.sql.exec("SELECT st,COUNT(*) c FROM fb GROUP BY st")];
        return json({ ok: true, rows, cnt });
      }
      if (P === "/admin/fb-set" && request.method === "POST") {
        if (!okInt(body.id, 1, 1e9) || !okInt(body.st, 0, 2)) return json({ ok: false, err: "bad value" }, 400);
        this.sql.exec("UPDATE fb SET st=? WHERE id=?", body.st, body.id);
        return json({ ok: true });
      }
      if (P === "/admin/fb-del" && request.method === "POST") {
        if (!okInt(body.id, 1, 1e9)) return json({ ok: false, err: "bad value" }, 400);
        this.sql.exec("DELETE FROM fb WHERE id=?", body.id);
        return json({ ok: true });
      }
      if (P === "/admin/clear-mv" && request.method === "POST") {
        this.sql.exec("DELETE FROM mvh"); this.sql.exec("DELETE FROM mvd");
        return json({ ok: true });
      }
      if (P === "/admin/fb-reply" && request.method === "POST") {
        if (!okInt(body.id, 1, 1e9)) return json({ ok: false, err: "bad value" }, 400);
        const text = Array.from(String(body.text == null ? "" : body.text).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim()).slice(0, 200).join("");
        if (text) this.sql.exec("UPDATE fb SET rp=?,rt=?,st=CASE WHEN st=0 THEN 1 ELSE st END WHERE id=?", text, now, body.id);
        else this.sql.exec("UPDATE fb SET rp=NULL,rt=NULL WHERE id=?", body.id);
        return json({ ok: true });
      }
      if (P === "/admin/goal-set" && request.method === "POST") {
        const c = {}; for (const m of ["kills", "matches"]) if (body[m] && okInt(body[m].target, 10, 1000000) && okInt(body[m].coins, 0, 5000)) c[m] = { target: body[m].target, coins: body[m].coins };
        if (!Object.keys(c).length) return json({ ok: false, err: "bad value" }, 400);
        const cur = this.goalCfg(); for (const m in c) cur[m] = c[m];
        this.sql.exec("INSERT INTO goalcfg(id,j) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET j=excluded.j", JSON.stringify(cur));
        return json({ ok: true });
      }
      if (P === "/admin/clear-errs" && request.method === "POST") {
        this.sql.exec("DELETE FROM errs"); this.sql.exec("DELETE FROM errdev");
        return json({ ok: true });
      }
      if (P === "/admin/del-err" && request.method === "POST") {
        if (!/^[0-9a-f]{8}$/.test(String(body.sig || ""))) return json({ ok: false, err: "bad sig" }, 400);
        this.sql.exec("DELETE FROM errs WHERE sig=?", body.sig); this.sql.exec("DELETE FROM errdev WHERE sig=?", body.sig);
        return json({ ok: true });
      }
      if (P === "/admin/clear-stats" && request.method === "POST") {
        this.sql.exec("DELETE FROM agg_wp"); this.sql.exec("DELETE FROM agg_map"); this.sql.exec("DELETE FROM day_cnt");
        return json({ ok: true });
      }
    }
    return json({ ok: false, err: "not found" }, 404);
  }
}

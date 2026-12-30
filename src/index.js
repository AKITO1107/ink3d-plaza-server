<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="INK3D監視"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="theme-color" content="#121318"><link rel="apple-touch-icon" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAIAAACyr5FlAAADCklEQVR4nO3dzW3UQACA0QRRQXLJgX6ogQqoiQqogX640gLigISQki/aH8/Mev3eMUrstefbsXezmTw+Pb88wFs+rH4A3C5xkMRBEgdJHCRxkMRBEgdJHCRxkMRBEgdJHCRxkMRBEgdJHCRxkMRBEgdJHCRxkMRB+rhkr59+fHn9xZ+fv89/JLzjceYfNb3ZxGsquRHzLisnlnHWdzLUjJnj4sE2haw1fOa4Zhowhaw1No7rR1cfC3kpSxoYx1ZPepPHKqNuSDcf0b3fnP76euHz8Pnb720fyenWvAl2KBdn8f+PL0nEPcdYV5ax+XbOMmSXI+4S9njnse2Izu/DzDHKiLGc3Ic4SOIYYtxTfObkIQ6SOEjiIA2JY8S7mXt/h3SPzBwkcZBGxbHtVcA1ZYmBM8dWI6qMVVxWSGPjuP5Jb9pYaPjMcc3oKmOtGR/2+TvGZ/3OXRa3YN49x+njrYwbMfVjgv9G3d/K7sKaz5DqYBe8lCWJgyQOkjhI4iCJgyQOkjhI4iCJg3S4JRj2uE7GKgeKY7/rZKxylMvKrtfJWOUQh7r3dTJWuf/jvIN1MlY5xEFymTuP4z7WyVjl/o+Qi4mDJA6SOEjiIImDJA6SOEjiIImDJA6SOEjiIImDJA6SOEjiIImDJA6SOEjiIImDJA6SOEjiIImDJA6SOEjiIC1b9snaXLdvQRzW5tqL2ZcVa3PtyNRTbG2ufZl3fq3NtTtOLmlSHNbm2iNnliQOkjhI4iCJgyQOkjhI4iCJgyQOkjhI4iCJgyQOkjhI4iCJgyQOkjhI4iCJgyQOkjhI4iCJgyQOkjhI4iCJgyQOkjhI4iCJgyQOkjhI4iCJgyQO0qQ4xi1V/v6Wj7bfbZk5SPPiGJH8Kds82n43NHXm2PbYTt/a0fa7ldmXla2O8NztHG2/m3h8en6Zv9eHdf+p6Wj7vcayOLh9Xq2QxEESB0kcJHGQxEESB0kcJHGQxEESB0kcJHGQxEESB0kcJHGQxEESB0kcJHGQxEESB0kcJHGQxEESB0kcpD9RfKL/vJPnzQAAAABJRU5ErkJggg=="><title>INK3D 監視センター</title><style>
:root{--bg:#121318;--card:#1d2029;--fg:#eee;--sub:#9aa0ac;--accent:#ff7a1a;color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font-family:system-ui,"Hiragino Sans","Noto Sans JP",sans-serif;padding:24px 16px}
.wrap{max-width:640px;margin:0 auto}.card{background:var(--card);border-radius:16px;padding:20px;box-shadow:0 8px 30px #0006;margin-bottom:16px}
h1{font-size:18px;margin:0 0 4px;text-align:center}h2{font-size:15px;margin:0 0 10px}small,.sub{color:var(--sub);font-size:13px}.sub{text-align:center;margin:0 0 16px}
input{width:100%;padding:12px;border-radius:10px;border:0;margin-bottom:10px;font-size:16px;background:#2a2e3a;color:#fff}
button{width:100%;padding:13px;border-radius:10px;border:0;font-weight:700;font-size:15px;background:#2a2e3a;color:#ccc;cursor:pointer;margin-bottom:8px}#go{background:var(--accent);color:#fff}
.big{font-size:15px;font-weight:700;padding:10px;border-radius:10px;margin-bottom:10px;text-align:center}
.ok{background:#2ecc7133;color:#2ecc71}.ng{background:#e74c3c33;color:#e74c3c}.wa{background:#ffd23f33;color:#ffd23f}
#al{display:none;background:#e74c3c33;color:#ff8a7d;border-radius:10px;padding:12px;margin-bottom:16px;white-space:pre-line;font-weight:700}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.statChip{background:#2a2e3a;border-radius:10px;padding:8px 12px;font-size:12px;flex:1;min-width:100px}.statChip b{display:block;font-size:18px;color:#fff}
.bar{height:8px;background:#2a2e3a;border-radius:4px;overflow:hidden;margin:6px 0}.bar i{display:block;height:100%}
table{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0}td{padding:6px 8px;border-bottom:1px solid #2a2e3a}td+td{text-align:right}svg{width:100%;height:60px}
.tabnav{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px}.tabbtn{flex:1;min-width:120px;padding:10px 8px;font-size:13px;margin:0}.tabbtn.active{background:var(--accent);color:#fff}
.tab{display:none}.tab.active{display:block}
body{padding-top:calc(24px + env(safe-area-inset-top))}
#flash{position:fixed;inset:0;pointer-events:none;z-index:9;display:none;background:radial-gradient(circle,#ff000055 30%,#ff0000 100%)}
#flash.on{display:block;animation:fl .6s ease-in-out infinite}@keyframes fl{0%,100%{opacity:.1}50%{opacity:.7}}
#emg{display:none;position:fixed;inset:0;z-index:9;pointer-events:none;flex-direction:column;justify-content:space-between;align-items:center}
#emg.on{display:flex}
#emg i{display:block;width:100%;height:calc(34px + env(safe-area-inset-top));background:repeating-linear-gradient(45deg,#ffd400 0 22px,#111 22px 44px);animation:mv .8s linear infinite;background-size:200% 100%}
@keyframes mv{to{background-position:62px 0}}
#emg div{background:#b00000;color:#fff;border:4px solid #ffd400;border-radius:16px;padding:18px 22px;max-width:90%;text-align:center;font-weight:800;box-shadow:0 0 40px #f00;white-space:pre-line}
#emg b{display:block;font-size:34px;letter-spacing:.2em;margin-bottom:6px}
@media (prefers-reduced-motion:reduce){#flash.on{animation:none;opacity:.3}#emg i{animation:none}}
#ack{font-size:18px;box-shadow:0 0 24px #f00;margin-bottom:40px;display:none;position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:10;background:#e74c3c;color:#fff}
.tabbtn{min-width:96px}.tab h2{cursor:pointer}.tab h2::after{content:" ▾";color:var(--sub)}.card.fold>*:not(h2){display:none}.card.fold>h2{margin:0}.card.fold>h2::after{content:" ▸"}
</style></head><body><div id="flash"></div><div id="emg"><i></i><div><b>🚨 緊急警報</b><span id="emgt"></span></div><i></i></div><button id="ack">確認した（警報を止める）</button><div class="wrap">
<div class="card"><h1>📊 インクバトル3D サーバー監視 <small style="font-size:12px;opacity:.6">版X</small></h1><p class="sub">サーバーとゲームの状態を確認します　<span id="up"></span></p>
<input id="k" type="password" placeholder="ADMIN_KEY" autocomplete="off"><input id="nt" placeholder="ntfyのトピック（なくてもOK）"><input id="ght" type="password" placeholder="GitHubトークン（なくてもOK）" autocomplete="off"><button id="go">接続・更新</button><label class="sub">自動更新 <select id="iv" style="background:#2a2e3a;color:#fff;border:0;border-radius:8px;padding:8px;font-size:15px"><option value="0.2">0.2秒</option><option value="0.5">0.5秒</option><option value="1">1秒</option><option value="3">3秒</option><option value="5">5秒</option><option value="10">10秒</option><option value="30">30秒</option><option value="60">1分</option></select> <span id="est"></span></label><button id="tst" style="margin-top:8px">🚨 緊急警報をためす（3秒）</button><button id="snd" style="margin-top:8px">　</button></div>
<div class="card"><h2>🛠 メンテナンス</h2><input id="mm" type="number" inputmode="numeric" min="1" max="10080" placeholder="何分間（空欄なら解除するまで）"><button id="mon">⏸ メンテナンスを開始</button><button id="moff">▶ 解除する</button><small id="mmsg"></small></div>
<div class="card"><h2>🚨 機能ごとの緊急停止</h2><label class="sub">止める時間 <select id="kt" style="background:#2a2e3a;color:#fff;border:0;border-radius:8px;padding:8px;font-size:15px"><option value="0">自分で戻すまで</option><option value="10">10分</option><option value="30">30分</option><option value="60">1時間</option><option value="180">3時間</option><option value="1440">24時間</option></select></label><button id="k_chat" style="margin-top:8px"></button><button id="k_mm"></button><button id="k_fb"></button><button id="k_stat"></button><button id="k_plaza"></button><small id="kmsg">メンテナンス中にせず、その機能だけ止めます</small></div>
<div class="card"><h2>🔌 サーバー2の電源（workers.dev）</h2><div class="big wa" id="swst">状態を確認していません</div><button id="swbtn">状態を確認</button><button id="rst">🔄 サーバー2を再起動</button><small>停止が10分続くと、自動で1回だけ再起動します</small><br><small id="swmsg">オフにすると、URLそのものが使えなくなります</small></div>
<div class="card"><h2>🔌 サーバー1の一時停止</h2><select id="m1" style="width:100%;padding:12px;margin-bottom:8px;background:#2a2e3a;color:#fff;border:0;border-radius:10px;font-size:15px"><option value="1">1分</option><option value="5">5分</option><option value="10">10分</option><option value="30">30分</option></select><button id="sw1">⏻ 時間を決めてサーバー1をオフにする</button><small id="sw1msg">時間が来ると自動でオンに戻ります。オフの間は、この監視サイトの多くの表示も止まります</small></div>
<div class="card"><h2>▶ GitHubの確認を今すぐ実行</h2><button id="run1">サーバー1の確認（watch）を実行</button><button id="run2">サーバー2の確認（watch2）を実行</button><small id="runmsg">テスト通知が届きます。実行できる権限のGitHubトークンが必要です</small></div>
<div id="al"></div>
<div class="card" id="sig" style="display:flex;align-items:center;gap:16px"><span id="sigd" style="width:56px;height:56px;border-radius:50%;background:#555;flex:none"></span><div><div id="sigt" style="font-size:22px;font-weight:800">確認中…</div><small id="sigs"></small></div></div>
<div class="card" id="inc" style="display:none;border:2px solid #e74c3c"><h2>🧯 障害の対応</h2><div id="inct" style="margin-bottom:10px"></div><button id="inc1">👀 確認中</button><button id="inc2">🔧 対応中</button><button id="inc3">✅ 解決</button></div>
<div class="card"><h2>💓 心電図モニター</h2><div id="ecg"></div></div>
<div class="card"><h2>🔍 原因の切り分け</h2><button id="csb">原因を調べる</button><div id="csr"></div><small>サーバーが2回続けて応答しないと、自動でも調べます</small></div>
<div class="tabnav"><button class="tabbtn active" data-t="hm">🏠 ホーム</button><button class="tabbtn" data-t="upt">⏱ 稼働率</button><button class="tabbtn" data-t="op">🛠 操作</button><button class="tabbtn" data-t="an">📈 分析</button><button class="tabbtn" data-t="sv">🌐 サーバー</button><button class="tabbtn" data-t="gm">🎮 ゲーム</button></div>
<div class="tab active" id="hm"></div><div class="tab" id="sv"></div><div class="tab" id="gm"></div><div class="tab" id="an"></div><div class="tab" id="upt"></div><div class="tab" id="op"></div></div>
<script>/* 自己診断用：ほかより先に、エラーを集め始める */
window.__errs=[];window.__note=function(m){m=String(m).slice(0,160);var e=__errs.find(function(x){return x.m===m});if(e){e.n++;e.t=Date.now()}else if(__errs.length<30)__errs.push({m:m,n:1,t:Date.now()})};
addEventListener('error',function(e){__note(e.message+'（'+e.lineno+'行目）')});
addEventListener('unhandledrejection',function(e){__note((e.reason&&e.reason.message)||e.reason)});</script>
<script>
const DEF='https://ink3d-plaza.mjgj79044-0fd.workers.dev';
const WN=['スプラシューター','スプラローラー','スプラチャージャー','ホットブラスター','スプラスピナー','パブロ','デュアルスイーパー','バケットスロッシャー','ジムワイパー','トライストリンガー','クラッシュブラスター','ジェットスイーパー','.52ガロン','ハイドラント','N-ZAP85','バレルスピナー','リッター4K','プライムシューター','ダイナモローラー','ラピッドブラスター','H3リールガン','ケルビン525','スプラマニューバー','ロングブラスター','ボールドマーカー','ソイチューバー','カーボンローラー','Rブラスターエリート'];
const MN=['コンテナふとう','ネオンろじうら','あさいちマーケット','ダムほうすいろ','さばくの遺跡','おおはし','だんち','びじゅつかん','みなと','おんせん','かわら','そうこ','ちかてつ','こうえん','しろ','おくじょう','ゆきやま','さばく','ちか','うちゅう','ちゅうおうだいち','うらみちこうざん','じゅうじのだいち','だんだんピラミッド'];
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
$('k').value=ld('mon_k','');$('nt').value=ld('mon_nt','');
let servers=[{url:DEF,role:'all'}],S={},rec=null,G={},hist=ld('mon_hist',{}),sent={},audio=null,busy=false;
/* データベースを読む窓口は、画面の更新が速くても一定時間は前の結果を使う（無料枠の節約） */
const KEEP=[['/admin/cf-usage',3e4],['/uptime?full',3e5],['/admin/srverr',3e5],['/stats',3e5],['/admin/alerts',3e5],['/admin/config',3e5],['/admin/ccu',12e4],['/admin/usage',12e4],['/admin/live',6e4],['/uptime',6e4],['/rec',3e4]],mem=new Map();
async function get(base,path,admin){const k=KEEP.find(x=>path===x[0]||path.startsWith(x[0]+'?')||(x[0]==='/uptime?full'&&path.startsWith(x[0])));
 if(!k||path==='/admin/rec-get')return get0(base,path,admin);const id=base+path+(admin?$('k').value.trim():''),c=mem.get(id);if(c&&Date.now()-c.t<k[1])return c.r;
 const r=await get0(base,path,admin);mem.set(id,{t:Date.now(),r});return r}
async function get0(base,path,admin){const t=performance.now(),c=new AbortController(),tm=setTimeout(()=>c.abort(),8000);
 try{const r=await fetch(base+path,{signal:c.signal,cache:'no-store',headers:admin?{'x-admin-key':$('k').value.trim()}:{}});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,raw:j,j:r.ok&&j&&j.ok?j:null,ms:Math.round(performance.now()-t)}}
 catch(e){return{s:0,j:null,ms:0}}finally{clearTimeout(tm)}}
/* サーバーごとに別々に測る。片方が遅くても、もう片方の更新は待たせない */
const hpFly={},hpAt={};
function hp1(u){if(hpFly[u])return hpFly[u];hpAt[u]=Date.now();
 return hpFly[u]=get0(u,'/health').then(r=>{const x=S[u]||(S[u]={fail:0,lat:[]});x.h=r.j;x.ms=r.ms;x.fail=r.j?0:x.fail+1;x.since=r.j?0:x.since||Date.now();x.lat=x.lat.concat(r.j?r.ms:0).slice(-60);
  const H=hist[u]||(hist[u]=[]),up=!!r.j;if(!H.length||H[0].up!==up){H.unshift({t:Date.now(),up});H.length=Math.min(H.length,20);sv('mon_hist',hist)}
  $('up').textContent='最終確認 '+new Date().toLocaleTimeString('ja-JP')}).finally(()=>{delete hpFly[u]})}
let hpDrawn=0;
setInterval(()=>{if(document.hidden||holding())return;const iv=(+$('iv').value||30)*1000;
 for(const q of servers){const u=q.url;if(hpFly[u]||Date.now()-(hpAt[u]||0)<iv)continue;
  hp1(u).then(()=>{if(Date.now()-hpDrawn>=200){hpDrawn=Date.now();draw()}addLog()})}},100);
async function health(){const first=servers.filter(q=>!S[q.url]||S[q.url].h===undefined).map(q=>hp1(q.url));
 if(first.length)await Promise.race([Promise.all(first),new Promise(r=>setTimeout(r,1500))]);draw()}
let slowAt=0,online=[];
async function admin(){const r=await get(servers[0].url,'/rec');if(r.j&&r.j.rec){rec=r.j.rec;const L=(rec.servers||[]).filter(q=>q&&q.on!==false&&/^https:\/\//.test(q.url)).map(q=>({url:q.url.replace(/\/+$/,''),role:q.role||'all'}));
   if(L.length){L.sort((a,b)=>(a.role==='plaza')-(b.role==='plaza'));servers=L}}
 if(!$('k').value.trim())return;
 await Promise.all(servers.map(async q=>{const x=S[q.url]||(S[q.url]={fail:0,lat:[]}),u=await get(q.url,'/admin/usage',1);x.u=u.j||x.u;x.err=u.s===403?'ADMIN_KEYが違います':u.j?'':'使用量を読めません（HTTP '+u.s+'）'}));
{const c=await get(servers[0].url,'/admin/cf-usage',1);G.cf=c.j;G.cfErr=c.j?'':(c.raw&&c.raw.err)||('HTTP '+c.s)}
 const d=servers[0].url,slow=Date.now()-slowAt>=300000,[ccu,live,st,al]=await Promise.all([get(d,'/admin/ccu?d=1',1),get(d,'/admin/live',1),slow?get(d,'/stats'):null,slow?get(d,'/admin/alerts',1):null]);
 G.ccu=ccu.j||G.ccu;G.live=live.j||G.live;if(st&&st.j)G.st=st.j;if(al&&al.j)G.al=al.j;if(slow)slowAt=Date.now();
 if(ccu.j)online=online.concat(ccu.j.cur).slice(-60)}
const spark=(a,col)=>{if(!a.length)return'<small>記録なし</small>';const m=Math.max(1,...a),w=300/a.length;return'<svg viewBox="0 0 300 60" preserveAspectRatio="none">'+a.map((v,i)=>'<rect x="'+i*w+'" y="'+(60-v/m*58)+'" width="'+Math.max(1,w-1)+'" height="'+v/m*58+'" fill="'+col+'"/>').join('')+'</svg><small>最大 '+m.toLocaleString()+'</small>'};
const tbl=a=>a.length?'<table>'+a.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</table>':'<small>データなし</small>';
const card=(t,b)=>'<div class="card"><h2>'+t+'</h2>'+b+'</div>';
let inc=[],last=null,pts=[];
/* 枠切れの予測：世界時間の0時（日本の朝9時）にリセット。今日の平均と、直近（このページで見た分）の2通り */
function forecast(now,lim,day){const t=Date.now(),t0=Date.parse(day+'T00:00:00Z'),end=t0+864e5;if(!(t>t0&&t<end))return'';
 if(!pts.length||pts[pts.length-1][2]!==day)pts=[[t,now,day]];else pts.push([t,now,day]);while(pts.length>2&&t-pts[0][0]>18e5)pts.shift();
 const hm=x=>new Date(x).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
 const line=(name,rate)=>{if(now>=lim)return[name,'枠切れです'];const out=t+(lim-now)/rate,fin=Math.round(now+rate*(end-t));return[name,rate>0&&out<end?'⚠ '+hm(out)+'ごろ枠切れ':'もつ見込み（リセット時 約'+fin.toLocaleString()+'回）']};
 const rows=[line('今日の平均ペース',now/(t-t0))],f=pts[0];
 rows.push(t-f[0]>=3e5?line('直近のペース',(now-f[1])/(t-f[0])):['直近のペース','5分ほど見ると出ます']);
 return'<h2 style="margin-top:12px">📈 使用量の予測</h2>'+tbl(rows)+'<small>次のリセット：'+hm(end)+(t-t0<36e5?'（リセット直後なので、まだ大まかです）':'')+'</small><br>'}
function total(warn){if(G.cf&&G.cf.rowsRead>=4e6)warn.push(['rows'+G.cf.day,'データベースの読み取りが上限の'+Math.round(G.cf.rowsRead/5e4)+'%です']);const F=G.cf&&G.cf.day===new Date().toISOString().slice(0,10)?G.cf:null;
 if(F){const now=F.total,lim=F.limit,pc=now/lim*100;if(pc>=80)warn.push(['cf'+F.day,'使用量が無料枠の'+Math.round(pc)+'%です']);
  return{now,html:card('使用量（Cloudflareの集計・アカウント全体）','<div class="chips"><div class="statChip"><b>'+now.toLocaleString()+'</b>今日のリクエスト</div><div class="statChip"><b>'+Math.max(0,lim-now).toLocaleString()+'</b>残り（枠 '+lim.toLocaleString()+'）</div></div><div class="bar"><i style="width:'+Math.min(100,pc)+'%;background:'+(pc>=80?'#e74c3c':pc>=50?'#ffd23f':'#2ecc71')+'"></i></div><small>数分おくれて反映されます。取得：'+new Date(F.now).toLocaleTimeString('ja-JP')+'（Cloudflareの画面と少しずれることがあります）</small>'+forecast(now,lim,F.day)+'<small>このページを開いてから増えた量</small>'+spark(inc,'#ff7a1a')+tbl(Object.entries(F.scripts).sort((a,b)=>b[1]-a[1]))+(F.dobj!=null?'<small>参考：Durable Objects への通信（別の枠）'+F.dobj.toLocaleString()+'回</small>':''))}}
 const why=G.cfErr?'<p style="color:#ffd23f;font-size:13px">⚠ 正確な数を取れません：'+esc(G.cfErr)+'<br>下は<b>一部だけの集計</b>です。実際はもっと多いです。</p>':'';const days={},top={};let day='',lim=1e5,n=0;
 for(const q of servers){const u=(S[q.url]||{}).u;if(!u)continue;n++;day=u.today;lim=(u.limit&&u.limit.req)||lim;for(const r of u.rows){days[r.day]=(days[r.day]||0)+r.n;if(r.day===u.today)top[r.k]=(top[r.k]||0)+r.n}}
 if(!n)return{now:null,html:card('使用量',why+'<small>ADMIN_KEYを入れると出ます</small>')};
 const now=days[day]||0,pc=now/lim*100;if(pc>=80)warn.push(['use'+day,'使用量の合計が無料枠の'+Math.round(pc)+'%です']);
 return{now,html:card('使用量（一部だけの集計）',why+'<div class="chips"><div class="statChip"><b>'+now.toLocaleString()+'</b>今日の通信</div><div class="statChip"><b>'+Math.max(0,lim-now).toLocaleString()+'</b>残り（枠 '+lim.toLocaleString()+'）</div></div><div class="bar"><i style="width:'+Math.min(100,pc)+'%;background:'+(pc>=80?'#e74c3c':pc>=50?'#ffd23f':'#2ecc71')+'"></i></div>'+(n<servers.length?'<small>⚠ 読めないサーバーの分は入っていません</small><br>':'')+forecast(now,lim,day)+'<small>このページを開いてから増えた量</small>'+spark(inc,'#ff7a1a')+'<small>14日間</small>'+spark(Object.keys(days).sort().map(k=>days[k]),'#ff7a1a')+tbl(Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,8)))}}
function draw(){const warn=[];
 $('sv').innerHTML=servers.map((q,n)=>{const u=q.url,x=S[u]||{fail:0,lat:[]},name='サーバー'+(n+1),down=x.fail>=3&&Date.now()-(x.since||Date.now())>=15000,slow=x.h&&x.ms>3000;
  if(down)warn.push([u+'down',name+'が応答していません']);if(slow)warn.push([u+'slow',name+'の応答が遅いです（'+x.ms+'ms）']);
  return card(name+'（'+esc(q.role)+'）','<div class="big '+(x.h?slow?'wa':'ok':'ng')+'">'+(x.h?'● 稼働中 '+x.ms+'ms':x.h===undefined?'確認中…':'● 応答なし')+'</div><small>'+esc(u.replace('https://',''))+(x.h?' / v'+esc(x.h.ver):'')+'</small>'+spark(x.lat,'#ff7a1a')+(x.err?'<small>'+x.err+'</small>':'')+'<h2>停止と復帰の履歴（このページで見た分）</h2>'+tbl((hist[u]||[]).slice(0,5).map(h=>[new Date(h.t).toLocaleString('ja-JP'),h.up?'稼働':'停止'])))}).join('');
 const use=total(warn);$('sv').innerHTML=use.html+$('sv').innerHTML;
 const R=rec||{},st=R.stopped&&!(R.stopUntil&&Date.now()>=R.stopUntil),c=G.ccu,l=G.live,s=G.st;
 let h=card('ゲームの稼働',!rec?'<small>確認中…</small>':'<div class="big '+(R.disconnected?'ng':st?'wa':'ok')+'">'+(R.disconnected?'● 緊急切断中':st?'● メンテナンス中':'● 稼働中')+'</div>'+(st&&R.stopUntil?'<div>あと約'+Math.ceil((R.stopUntil-Date.now())/60000)+'分</div>':'')+'<small>停止中のルール：'+esc((R.ruleStop||[]).join('、')||'なし')+'</small>');
 h+=card('オンライン人数',c?'<div class="big">'+c.cur+'人</div><small>直近24時間</small>'+spark(c.rows.map(r=>r.n),'#ffd166'):'<small>ADMIN_KEYが必要です</small>');
 if(l)h+=card('いまの対戦まわり',tbl([['募集中の部屋',l.lfm],['観戦できる試合',l.spec],['マッチング待ち',l.mmWait],['直近10分の成立',l.mmMade10m]]));
 if(s){h+=card('試合数','<div>合計 <b class="big">'+s.total.toLocaleString()+'</b></div><small>直近14日（送信に同意した人の分）</small>'+spark(s.days.slice().reverse().map(d=>d.n),'#ff7a1a'));
  h+=card('人気のぶき',tbl(s.wp.slice().sort((a,b)=>b.n-a.n).slice(0,8).map(x=>[WN[x.wp]||'#'+x.wp,x.n+'回'])));
  h+=card('人気のステージ',tbl(s.map.slice().sort((a,b)=>b.n-a.n).slice(0,8).map(x=>[MN[x.map]||'#'+x.map,x.n+'回'])))}
 if(G.al)h+=card('サーバーからの通知',(G.al.ntfy?'<small class="ok">ntfy設定あり</small>':'<small>サーバーのNTFY_TOPICは未設定</small>')+tbl(G.al.rows.slice(0,6).map(a=>[new Date(a.t).toLocaleString('ja-JP'),a.msg])));
 $('gm').innerHTML=h;
 const chip=(v,t)=>'<div class="statChip"><b>'+v+'</b>'+t+'</div>',upN=servers.filter(q=>(S[q.url]||{}).h).length;
 $('hm').innerHTML=card('いまの状態','<div class="big '+(warn.length?'ng':upN<servers.length?'wa':'ok')+'">'+(warn.length?'⚠ 注意があります':upN<servers.length?'確認中のサーバーがあります':'▶ 異常なし')+'</div><div class="chips">'+chip(upN+' / '+servers.length,'稼働中のサーバー')+chip(c?c.cur+'人':'−','オンライン')+chip(use.now==null?'−':use.now.toLocaleString(),(G.cf?'今日の通信':'今日の通信（一部）'))+chip(!rec?'−':R.disconnected?'切断中':st?'メンテ中':'稼働中','ゲーム')+'</div><small>オンライン人数（このページを開いてから）</small>'+spark(online,'#ff7a1a'));
 alarm(warn)}
function alarm(w){$('al').style.display=w.length?'block':'none';$('al').textContent=w.map(x=>'⚠ '+x[1]).join('\n');
 const fresh=w.filter(x=>!sent[x[0]]),keys=w.map(x=>x[0]);for(const k in sent)if(!keys.includes(k))delete sent[k];if(!fresh.length)return;
 for(const x of fresh)sent[x[0]]=1;const msg=fresh.map(x=>x[1]).join('\n');
 if(audio){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.15;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.6)}
 try{if(ld('mon_snd',false)&&window.Notification&&Notification.permission==='granted')new Notification('INK3D 監視',{body:msg})}catch(e){}
 const t=$('nt').value.trim();if(/^[A-Za-z0-9_-]{6,64}$/.test(t))fetch('https://ntfy.sh/'+t,{method:'POST',body:msg}).catch(()=>{})}
async function all(){if(busy)return;busy=true;try{await admin();await health();const t=total([]).now;if(t!=null){if(last!=null)inc=inc.concat(Math.max(0,t-last)).slice(-60);last=t}draw()}finally{busy=false}}
/* 10秒より早いときは軽い更新（稼働・使用量・人数だけ）にして、30秒に1回すべて読む */
let timer=0,fullAt=0,fastAt=0;
async function light(){if(busy)return;busy=true;try{if($('k').value.trim()){const d=servers[0].url,[c,cc]=await Promise.all([get(d,'/admin/cf-usage',1),get(d,'/admin/ccu?d=1',1)]);if(c.j)G.cf=c.j;if(cc.j){G.ccu=cc.j;online=online.concat(cc.j.cur).slice(-60)}}
 await health();const t=total([]).now;if(t!=null){if(last!=null)inc=inc.concat(Math.max(0,t-last)).slice(-60);last=t}draw()}finally{busy=false}}
function loop(){clearTimeout(timer);timer=setTimeout(async()=>{let iv=+$('iv').value||30;
 if(!document.hidden&&!holding()){runs();if(iv<10&&Date.now()-fullAt<30000)await light().catch(()=>{});else{fullAt=Date.now();await all().catch(()=>{})}}loop()},(+$('iv').value||30)*1000)}
function est(){const v=+$('iv').value||30,k=servers.length;if(v<10){const n=Math.round(86400/v*5/10000*10)/10;$('est').innerHTML='<b style="color:#ffd23f">⚠ 開きっぱなしだと約'+Math.round(1e5*v/2/360)/10+'時間で無料枠（10万回）を使い切ります</b>';return}
 $('est').textContent='1日中開くと約'+Math.round(86400/v*(k*2+4)/1000)+'千回の通信'}
document.querySelectorAll('.tabbtn').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabbtn,.tab').forEach(e=>e.classList.remove('active'));b.classList.add('active');$(b.dataset.t).classList.add('active')});
async function maint(on){const k=$('k').value.trim(),say=t=>$('mmsg').textContent=t;
 if(!k){say('先に ADMIN_KEY を入れて「接続・更新」を押してください（次からは不要です）');return}
 const m=Math.min(10080,Math.floor(+$('mm').value||0));
 if(!confirm(on?'全員のゲームをメンテナンス中にします'+(m>0?'（'+m+'分）':'')+'。よろしいですか？':'メンテナンスを解除します。よろしいですか？'))return;
 const patch={stopped:on,stopUntil:on&&m>0?Date.now()+m*60000:0};say('送信中…');
 try{const r=await fetch(servers[0].url+'/admin/rec-patch',{method:'POST',headers:{'content-type':'application/json','x-admin-key':k},body:JSON.stringify({patch})}),j=await r.json().catch(()=>null);
  if(!r.ok||!j||!j.ok){say('失敗しました：'+((j&&j.err)||'HTTP '+r.status));return}
  sv('mon_k',k);rec=Object.assign({},rec||{},patch);draw();say(on?'開始しました。ゲームには20〜40秒ほどで反映されます':'解除しました。反映まで20〜40秒ほどです')}
 catch(e){say('失敗しました：サーバーにつながりません')}}
$('mon').onclick=()=>maint(true);$('moff').onclick=()=>maint(false);
/* 分析タブ：容量メーター・稼働率・エラー率と処理時間・出来事の記録（稼働率と記録は、このページを開いていた間の分） */
let smp=ld('mon_smp',{}),up=ld('mon_up2',{}),ev=ld('mon_ev',[]),was=ld('mon_was',{});
const jt=t=>new Date(t).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
function note(msg){ev.unshift({t:Date.now(),msg});ev.length=Math.min(ev.length,100);sv('mon_ev',ev)}
function change(key,val,msg){if(was[key]===val)return;if(was[key]!==undefined||val)note(msg);was[key]=val;sv('mon_was',was)}
const _health=health;health=async function(){await _health();const hr=Math.floor(Date.now()/6e4);
 servers.forEach((q,i)=>{const x=S[q.url];if(!x)return;const a=up[q.url]||(up[q.url]={}),c=a[hr]||(a[hr]=[0,0]);c[x.h?0:1]++;const sm=smp[q.url]||(smp[q.url]=[]);sm.push([Date.now(),x.h?1:0,+$('iv').value||30]);if(sm.length>400)sm.splice(0,sm.length-400);for(const k in a)if(k<hr-1439)delete a[k];
  if(x.h)change('d'+q.url,false,'サーバー'+(i+1)+'が復帰しました');else if(x.fail>=2)change('d'+q.url,true,'サーバー'+(i+1)+'が停止しました')});sv('mon_up2',up);sv('mon_smp',smp);draw()};
const gauge=(label,v,max,text)=>{const p=v==null?0:Math.min(1,v/max),col=p>=.8?'#e74c3c':p>=.5?'#ffd23f':'#2ecc71';
 return'<div class="statChip" style="text-align:center"><svg viewBox="0 0 42 42" style="height:90px"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#1d2029" stroke-width="5"/><circle cx="21" cy="21" r="15.9" fill="none" stroke="'+col+'" stroke-width="5" stroke-dasharray="'+p*100+' 100" transform="rotate(-90 21 21)"/><text x="21" y="23.5" text-anchor="middle" fill="#fff" font-size="7">'+(v==null?'−':(p*100).toFixed(p<.1?1:0)+'%')+'</text></svg>'+label+'<br><small>'+text+'</small></div>'};
function analysis(){const F=G.cf,H=(F&&F.hours)||[],hr=Math.floor(Date.now()/36e5);
 if(rec)change('m',!!(rec.stopped&&!(rec.stopUntil&&Date.now()>=rec.stopUntil)),rec.stopped&&!(rec.stopUntil&&Date.now()>=rec.stopUntil)?'メンテナンスが始まりました':'メンテナンスが終わりました');
 let db=null;for(const q of servers){const u=(S[q.url]||{}).u;if(u&&u.db!=null)db=(db||0)+u.db}
 const p99=H.length?Math.max(...H.map(r=>r.p99||0))/1000:null,num=v=>v==null?'−':v.toLocaleString();
 let o=card('容量メーター','<div class="chips">'+gauge('リクエスト',F?F.total:null,1e5,num(F?F.total:null)+' / 10万')+gauge('Durable Objects',F?F.dobj:null,1e5,num(F?F.dobj:null)+' / 10万（参考）')+gauge('DB容量',db,5*1073741824,db==null?'−':(db/1048576).toFixed(2)+'MB / 5GB')+gauge('処理時間（重い時）',p99,10,p99==null?'−':p99.toFixed(1)+'ms / 10ms')+'</div>');
 const iv=+$('iv').value||30,iname=iv<60?iv+'秒':iv/60+'分';
 o+=card('稼働率（このページで見た分・1マス'+iname+'）',servers.map((q,i)=>{
   /* 1回の確認を1マスにする。開いていなかった間は灰色のマスを入れる */
   const cells=[];let prev=null;for(const [t,ok,d] of smp[q.url]||[]){if(prev&&t-prev>Math.max((d||30)*3000,10000)){const gap=Math.min(180,Math.round((t-prev)/((d||30)*1000))-1);for(let k=0;k<gap;k++)cells.push(null)}cells.push([t,ok]);prev=t}
   const show=cells.slice(-180),real=show.filter(c=>c),good=real.filter(c=>c[1]).length;let rows='';
   for(let end=show.length;end>0;end-=60){const part=show.slice(Math.max(0,end-60),end),first=part.find(c=>c);
    rows+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><small style="width:58px">'+(first?new Date(first[0]).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}):'−')+'</small><svg viewBox="0 0 300 10" preserveAspectRatio="none" style="height:24px;flex:1">'+part.map((c,x)=>'<rect x="'+x*5+'" width="4" height="10" fill="'+(!c?'#2a2e3a':c[1]?'#2ecc71':'#e74c3c')+'"/>').join('')+'</svg></div>'}
   return'<div style="margin:14px 0 6px">サーバー'+(i+1)+'　<b>'+(real.length?(good/real.length*100).toFixed(2)+'%':'−')+'</b></div>'+(rows||'<small>まだ記録がありません</small>')}).join('')+'<small>1マスは確認1回（いまの自動更新は'+iname+'）。1行60マスで、上が新しい行。灰色は10秒以上（長い更新間隔では3回分以上）確認があいたところ</small>');
 if(H.length){const by={},sc={};for(const r of H){const a=by[r.h]||(by[r.h]=[0,0,0]);a[0]+=r.n;a[1]+=r.e;a[2]=Math.max(a[2],(r.p99||0)/1000);const b=sc[r.s]||(sc[r.s]=[0,0,0]);b[0]+=r.n;b[1]+=r.e;b[2]+=(r.p50||0)/1000*r.n}
  const ks=Object.keys(by).sort();
  o+=card('エラー率と処理時間（今日・1時間ごと）','<small>エラー率（%）</small>'+spark(ks.map(k=>+(by[k][1]/(by[k][0]||1)*100).toFixed(2)),'#e74c3c')+'<small>処理時間（重い時・ms）</small>'+spark(ks.map(k=>+by[k][2].toFixed(2)),'#ff7a1a')+tbl(Object.entries(sc).map(([n,a])=>[n,'エラー '+(a[1]/(a[0]||1)*100).toFixed(2)+'%／ふだん '+(a[2]/(a[0]||1)).toFixed(1)+'ms'])))}
 else o+=card('エラー率と処理時間','<small>新しい index.js を入れると出ます</small>');
 const all_=ev.concat(((G.al&&G.al.rows)||[]).map(a=>({t:a.t,msg:'サーバー通知：'+a.msg}))).sort((a,b)=>b.t-a.t).slice(0,30);
 o+=card('出来事の記録',tbl(all_.map(e=>[e.msg,jt(e.t)])));$('an').innerHTML=o}
const _draw=draw;draw=function(){_draw();analysis()};
const _alarm=alarm;alarm=function(w){for(const x of w)if(!sent[x[0]])note('警告：'+x[1]);_alarm(w)};
/* 常時の稼働記録：GitHub の watch の実行結果（成功＝2台とも応答、失敗＝どれかが無応答）を読む */
const API='https://api.github.com/repos/AKITO1107/ink3d-plaza-server/actions/workflows/',FILES=['watch.yml','watch2.yml'];
let gh=ld('mon_gh2',{t:0,s:[[],[]],err:['','']}),ghBusy=false;
async function runs(){const tk=ld('mon_ght','');if(ghBusy||Date.now()-gh.t<(tk?55000:9e5))return;ghBusy=true;gh.t=Date.now();
 for(let i=0;i<FILES.length;i++)try{const L=[];for(let p=1;p<=6;p++){const r=await fetch(API+FILES[i]+'/runs?per_page=100&page='+p,{cache:'no-store',headers:tk?{authorization:'Bearer '+tk}:{}});if(!r.ok)throw new Error(r.status===404?FILES[i]+' がまだありません':r.status===401?'GitHubトークンが違うか、期限切れです':'HTTP '+r.status);const a=(await r.json()).workflow_runs||[];
    for(const x of a)if(x.conclusion==='success'||x.conclusion==='failure')L.push([Date.parse(x.created_at),x.conclusion==='success'?1:0]);
    if(a.length<100||Date.parse(a[a.length-1].created_at)<Date.now()-48*36e5)break}
   gh.s[i]=L.filter(x=>x[0]>Date.now()-48*36e5);gh.err[i]=''}catch(e){gh.err[i]=e.message}
 sv('mon_gh2',gh);ghBusy=false;draw()}
function always(){
 /* 分ける前の watch.yml は2台まとめての記録なので、watch2 が始まった後の分だけ数える */
 const from=gh.s[1].length?Math.min(...gh.s[1].map(r=>r[0]))-36e4:Infinity,tm=(ld('mon_ght','')?'1分':'15分')+'ごとに取り直し';
 /* n本の帯を、step ミリ秒ずつに区切って描く */
 const part=(title,n,step,note)=>card(title,FILES.map((f,i)=>{const now=Date.now(),end=(Math.floor(now/step)+1)*step,start=end-n*step;
  const L=(i?gh.s[1]:gh.s[0].filter(r=>r[0]>=from)).filter(r=>r[0]>=start),per=n/3;let rows='';
  /* 3行に分ける。上が新しい行で、左が古い */
  for(let row=2;row>=0;row--){const s0=start+row*per*step;let bar='';
   for(let x=0;x<per;x++){const a=L.filter(r=>r[0]>=s0+x*step&&r[0]<s0+(x+1)*step),ok=a.filter(r=>r[1]).length;bar+='<rect x="'+x*(300/per)+'" width="'+(300/per-1)+'" height="10" fill="'+(!a.length?'#2a2e3a':ok===a.length?'#2ecc71':ok?'#ffd23f':'#e74c3c')+'"/>'}
   rows+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><small style="width:70px">'+jt(s0)+'</small><svg viewBox="0 0 300 10" preserveAspectRatio="none" style="height:24px;flex:1">'+bar+'</svg></div>'}
  return'<div style="margin-top:8px">サーバー'+(i+1)+'　<b>'+(L.length?(L.filter(r=>r[1]).length/L.length*100).toFixed(2)+'%':'−')+'</b></div>'+rows+'<small>確認 '+L.length+'回／最後：'+(gh.s[i].length?jt(Math.max(...gh.s[i].map(r=>r[0]))):'−')+(gh.err[i]?'<br>⚠ '+esc(gh.err[i]):'')+'</small>'}).join('')+'<br><small>'+note+'</small>');
 return minutes()+long48()}
/* 直近1時間：サーバー1の記録係が1分ごとに残した結果（このサイトを閉じていても残る） */
let U=null,uErr='';
const _health2=health;health=async function(){const r=await get(DEF,'/uptime');if(r.j){U=r.j;uErr=''}else uErr=r.s===404?'新しい index.js と wrangler.toml がまだ反映されていません':'記録を読めません';await _health2()};
function minutes(){const now=Math.floor(Date.now()/6e4),map=new Map(((U&&U.rows)||[]).map(r=>[r[0],r[1]])),map2=new Map(((U2&&U2.rows)||[]).map(r=>[r[0],r[1]]));
 return card('常時の稼働率（直近1時間）',[0,1].map(i=>{let bar='',ok=0,n=0;
  for(let k=now-60,x=0;k<now;k++,x++){const W=i?U2:U,M=i?map2:map;let v=null;if(W&&W.since&&k>=W.since){if(M.has(k))v=i?M.get(k):1;else if(k<now-2)v=0}
   if(v!==null){n++;ok+=v}bar+='<rect x="'+x*5+'" width="4" height="24" fill="'+(v===null?'#2a2e3a':v?'#2ecc71':'#e74c3c')+'"/>'}
  return'<div style="margin-top:8px">サーバー'+(i+1)+'　<b>'+(n?(ok/n*100).toFixed(2)+'%':'−')+'</b></div><svg viewBox="0 0 300 24" preserveAspectRatio="none" style="height:28px">'+bar+'</svg><small>記録 '+n+'分ぶん</small>'}).join('')+'<br><small>1マスは1分。灰色は記録がないところです'+(uErr?'<br>⚠ '+uErr:'')+'</small>')}
/* 直近48時間：直近1時間と同じ、サーバー1の1分ごとの記録を1時間ずつまとめる */
function long48(){day();const src=[D,D2].map(d=>{const R=(d&&d.rows)||[];return{map:new Map(R.map(r=>[r[0],r[1]])),from:R.length?Math.max(d.since||0,R[0][0]):Infinity}}),now=Math.floor(Date.now()/6e4),end=(Math.floor(now/60)+1)*60;
 const unused=0;   /* 残っている記録より前は数えない */
 return card('常時の稼働率（直近48時間）',[0,1].map(i=>{let rows='',ok=0,n=0;const{map,from}=src[i];
  for(let row=0;row<3;row++){const s0=end-(row+1)*960;let bar='';
   for(let x=0;x<16;x++){let g=0,c=0;for(let k=s0+x*60;k<s0+(x+1)*60;k++){if(k<from||k>=now)continue;if(map.has(k)){c++;g+=i?map.get(k):1}else if(k<now-6)c++}
    ok+=g;n+=c;bar+='<rect x="'+x*18.75+'" width="17.75" height="10" fill="'+(!c?'#2a2e3a':g===c?'#2ecc71':g?'#ffd23f':'#e74c3c')+'"/>'}
   rows+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><small style="width:70px">'+jt(s0*6e4)+'</small><svg viewBox="0 0 300 10" preserveAspectRatio="none" style="height:24px;flex:1">'+bar+'</svg></div>'}
  return'<div style="margin:14px 0 6px">サーバー'+(i+1)+'　<b>'+(n?(ok/n*100).toFixed(2)+'%':'−')+'</b></div>'+rows+'<small>記録 '+n+'分ぶん</small>'}).join('')+'<br><small>1マスは1時間、1行は16時間。上が新しい行。灰色は記録がないところ、黄色は一部失敗</small>')}
const _draw2=draw;draw=function(){_draw2();$('an').innerHTML=always()+$('an').innerHTML;runs()};
$('ght').value=ld('mon_ght','');
/* 障害の履歴・応答速度の24時間・毎日のレポート（24時間分は5分ごとに読む） */
let D=null,dAt=0,repMsg='';
async function day(){if(Date.now()-dAt<3e5)return;dAt=Date.now();const r=await get(DEF,'/uptime?full=1');if(r.j){D=r.j;draw()}}
function histCards(){day();const O=(D&&D.outages)||[],R=(D&&D.rows)||[],now=Math.floor(Date.now()/6e4);
 let o=card('障害の履歴（閉じていた間の分も）',O.length?tbl(O.map(([s,a,b])=>['サーバー'+s+'　'+jt(a*6e4)+'〜'+(b?jt((b+1)*6e4):'停止中'),(b?b-a+1:now-a)+'分間'])):'<small>'+(D&&D.outages?'停止の記録はありません':'新しい index.js を入れると出ます')+'</small>');
 o+=card('応答速度（直近24時間・15分ごとの平均）',[2,3].map((c,i)=>{const b=Array.from({length:96},()=>[0,0]);for(const r of R){const x=95-Math.floor((now-r[0])/15);if(x>=0&&x<96&&r[c]){b[x][0]+=r[c];b[x][1]++}}
   return'<div>サーバー'+(i+1)+'（ms）</div>'+spark(b.map(v=>v[1]?Math.round(v[0]/v[1]):0),'#ff7a1a')}).join('')+'<br><small>Cloudflare内の確認係からの時間なので、遊ぶ人の体感とは違います</small>');
 return o+card('毎日のレポート通知','<small>毎朝8時55分ごろ、稼働率・使用量・ピーク人数・停止回数をntfyに送ります</small><button id="rep" style="margin-top:8px">テスト送信</button><small>'+esc(repMsg)+'</small>')}
const _draw3=draw;draw=function(){_draw3();$('an').innerHTML+=histCards()};
$('an').onclick=async e=>{if(e.target.id!=='rep')return;repMsg='送信中…';draw();try{const r=await fetch(DEF+'/admin/report-test',{method:'POST',headers:{'x-admin-key':$('k').value.trim()}}),j=await r.json();repMsg=j.ok?'送りました':'失敗：'+j.err}catch(x){repMsg='失敗：つながりません'}draw()};
/* 30日のカレンダーと、1週間の推移 */
function month(){const days=new Map(((D&&D.days)||[]).map(r=>[r[0],r])),days2=new Map(((D2&&D2.days)||[]).map(r=>[r[0],r])),req=new Map((D&&D.req)||[]),iso=i=>new Date(Date.now()+324e5-i*864e5).toISOString().slice(0,10);
 if(!D||!D.days)return card('稼働率のカレンダー・1週間の推移','<small>新しい index.js を入れると出ます</small>');
 let o=card('稼働率のカレンダー（30日）',[0,1].map(i=>'<div style="margin:6px 0 4px">サーバー'+(i+1)+'</div><div style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px">'+Array.from({length:30},(_,x)=>{const d=iso(29-x),r=(i?days2:days).get(d),p=r?Math.min(1,(i?r[3]:r[2])/(r[1]||1))*100:null;
   return'<div style="border-radius:6px;padding:4px 0;text-align:center;font-size:11px;background:'+(p==null?'#2a2e3a':p>=99.9?'#1f8a4c':p>=95?'#8a6d00':'#a33327')+'">'+(+d.slice(8))+'<br>'+(p==null?'−':p>=99.95?'100':p.toFixed(1))+'</div>'}).join('')+'</div>').join('')+'<small>数字は日付と稼働率（%）。緑は99.9%以上、黄色は95%以上、赤はそれ未満</small>');
 const w=Array.from({length:7},(_,x)=>iso(6-x)),use=w.map(d=>req.get(d)||0),pk=w.map(d=>(days.get(d)||[])[4]||0);
 return o+card('1週間の推移','<small>使用量（1日のリクエスト数）</small>'+spark(use,'#ff7a1a')+'<small>ピーク人数</small>'+spark(pk,'#2ecc71')+tbl(w.map((d,i)=>[d.slice(5).replace('-','/'),(req.has(d)?use[i].toLocaleString()+'回':'−')+'／'+(days.has(d)?pk[i]+'人':'−')])))}
const _draw4=draw;draw=function(){_draw4();$('an').innerHTML+=month()};
/* 異常の時は赤く点滅。「確認した」を押すと、新しい異常が出るまで止める */
let seen=new Set(),warnNow=[],testing=false;
/* 鳴り続けるサイレン（🔔を押して音をオンにしている時だけ） */
let siren=0,texts=[];
function wail(){if(!audio)return;const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';g.gain.value=.18;o.frequency.setValueAtTime(600,t);o.frequency.linearRampToValueAtTime(1200,t+.55);o.frequency.linearRampToValueAtTime(600,t+1.1);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.15)}
function flash(){const on=testing||warnNow.some(k=>!seen.has(k));
 $('emg').className=on?'on':'';$('emgt').textContent=testing?'これはテストです':texts.join('\n');
 if(on&&!siren){wail();siren=setInterval(wail,1200)}else if(!on&&siren){clearInterval(siren);siren=0}$('flash').className=on?'on':'';$('ack').style.display=on&&!testing?'block':'none'}
const _alarm2=alarm;alarm=function(w){_alarm2(w);warnNow=w.map(x=>x[0]);texts=w.map(x=>x[1]);for(const k of seen)if(!warnNow.includes(k))seen.delete(k);flash()};
$('ack').onclick=()=>{for(const k of warnNow)seen.add(k);flash()};
$('tst').onclick=()=>{testing=true;flash();setTimeout(()=>{testing=false;flash()},3000)};
/* 自動診断：この端末の確認と、サーバー側の記録（1分ごと）・GitHubの確認を見比べる */
function diagnose(){const now=Math.floor(Date.now()/6e4),out=[],add=(lv,t,todo)=>out.push([lv,t,todo]);
 if(typeof navigator!=='undefined'&&navigator.onLine===false){add(2,'この端末がネットにつながっていません','Wi-Fiを確認してください');return out}
 const rows=((U&&U.rows)||[]).filter(r=>r[0]>=now-4),cron=rows.length?rows[rows.length-1]:null;
 const git=i=>{const a=((gh.s&&gh.s[i])||[]).filter(r=>r[0]>Date.now()-9e5).sort((x,y)=>y[0]-x[0]);return a.length?a[0][1]:null};
 servers.slice(0,2).forEach((q,i)=>{const x=S[q.url];if(!x||x.h===undefined)return;const n='サーバー'+(i+1);
  if(x.h){if(x.ms>3000)add(1,n+'の応答が遅いです（'+x.ms+'ms）','少し待っても続くなら、端末の回線と「応答速度」のグラフを見比べてください');return}
  const other=i?(cron?cron[1]:git(1)):(git(0)!=null?git(0):cron?1:null);
  if(other===1)add(1,n+'につながりませんが、ほかの確認では動いています','この端末の通信の問題かもしれません。Wi-Fiを確認して、少し待ってください');
  else if(other===0)add(2,n+'が不調のようです','Cloudflareの「デプロイ」画面にエラーがないか確認してください');
  else add(2,n+'につながりません（ほかに確認できる記録がありません）','端末の回線か、サーバーか、まだ分かりません。数分後にもう一度見てください')});
 const F=G.cf;if(F){const p=F.total/F.limit*100;if(p>=100)add(2,'無料枠を使い切っています','朝9時のリセットまで、サーバーの機能が使えないことがあります');else if(p>=80)add(1,'無料枠の'+Math.round(p)+'%を使っています','このサイトの自動更新を長くして、様子を見てください');
  const hs=(F.hours||[]).map(r=>r.h).sort().pop(),l=(F.hours||[]).filter(r=>r.h===hs),rq=l.reduce((s,r)=>s+r.n,0),er=l.reduce((s,r)=>s+r.e,0);if(rq>50&&er/rq>.05)add(2,'サーバー内の失敗が増えています（'+(er/rq*100).toFixed(1)+'%）','直前に入れかえたファイルがあれば、元に戻すことを考えてください')}
 if(rec&&rec.stopped&&!(rec.stopUntil&&Date.now()>=rec.stopUntil))add(0,'いまはメンテナンス中です','遊べるようにするには「解除する」を押してください');
 return out}
function diagCard(){const d=diagnose(),lv=Math.max(0,...d.map(x=>x[0])),checked=servers.every(q=>(S[q.url]||{}).h!==undefined);
 return card('🩺 自動診断','<div class="big '+(lv===2?'ng':lv===1?'wa':checked?'ok':'wa')+'">'+(lv===2?'対応が必要です':lv===1?'注意して見てください':checked?'問題は見つかりません':'確認中…')+'</div>'+d.map(x=>'<div style="margin-bottom:8px"><b>'+esc(x[1])+'</b><br><small>'+esc(x[2])+'</small></div>').join('')+'<small>記録から推測した結果です。原因を確定するものではありません</small>')}
const _draw5=draw;draw=function(){_draw5();$('hm').innerHTML=diagCard()+$('hm').innerHTML};
/* 更新の履歴：GitHub の記録（サーバー側の入れかえ）。直後に停止があれば印を付ける。10分ごとに読む */
let cm=ld('mon_cm',{t:0,list:[]}),cmErr='';
async function commits(){if(Date.now()-cm.t<6e5)return;cm.t=Date.now();const tk=ld('mon_ght','');
 try{const r=await fetch('https://api.github.com/repos/AKITO1107/ink3d-plaza-server/commits?per_page=20',{cache:'no-store',headers:tk?{authorization:'Bearer '+tk}:{}});if(!r.ok)throw new Error('HTTP '+r.status);
  cm.list=(await r.json()).map(c=>[Date.parse(c.commit.author.date),String(c.commit.message).split('\n')[0].slice(0,80)]);cmErr='';sv('mon_cm',cm);draw()}catch(e){cmErr=e.message}}
function changes(){commits();const O=(D&&D.outages)||[];
 return card('更新の履歴（サーバーのファイル）',(cm.list.length?tbl(cm.list.map(([t,m])=>{const bad=O.some(o=>o[1]*6e4>=t&&o[1]*6e4<=t+9e5);return[(bad?'⚠ ':'')+m,jt(t)]})):'<small>'+(cmErr?'読めません（'+esc(cmErr)+'）':'読み込み中…')+'</small>')+'<small>⚠ は、入れかえから15分以内に停止の記録があったものです（原因とは限りません）。publeeに上げたサイトの更新は入りません</small>')}
const _draw6=draw;draw=function(){_draw6();$('an').innerHTML+=changes()};
/* 機能ごとの緊急停止と、毎日の健康診断 */
const KS={chat:'ひろばのチャット',mm:'クイックマッチ',fb:'ご意見の送信',stat:'試合結果・ランキングの送信',plaza:'ひろばへの入室'};
const isOff=k=>!!rec&&(k==='chat'?rec.chat==='off':!!(rec.off&&rec.off[k]));
function leftOf(k){const u=rec&&rec.offUntil&&rec.offUntil[k];return u?'・あと'+Math.max(1,Math.ceil((u-Date.now())/6e4))+'分で自動再開':''}
function switches(){for(const k in KS){const b=$('k_'+k);b.textContent=(isOff(k)?'▶ 再開する：':'⏸ 止める：')+KS[k]+(isOff(k)?'（停止中'+leftOf(k)+'）':'');b.style.background=isOff(k)?'#e74c3c':'#2a2e3a';b.style.color='#fff'}}
for(const k in KS)$('k_'+k).onclick=async()=>{const key=$('k').value.trim(),say=t=>$('kmsg').textContent=t;if(!key){say('先に ADMIN_KEY を入れて「接続・更新」を押してください');return}
 const stop=!isOff(k);if(!confirm(KS[k]+(stop?'を止めます':'を再開します')+'。よろしいですか？'))return;
 try{let patch;if(k==='chat')patch={chat:stop?'off':null};else{const c=await get(servers[0].url,'/admin/rec-get',1),off=Object.assign({},((c.j&&c.j.rec)||rec||{}).off);off[k]=stop;patch={off}}
  {const c2=await get(servers[0].url,'/admin/rec-get',1),ou=Object.assign({},((c2.j&&c2.j.rec)||rec||{}).offUntil),min=+$('kt').value;if(stop&&min)ou[k]=Date.now()+min*6e4;else delete ou[k];patch.offUntil=ou}
  const r=await fetch(servers[0].url+'/admin/rec-patch',{method:'POST',headers:{'content-type':'application/json','x-admin-key':key},body:JSON.stringify({patch})}),j=await r.json();
  if(!j.ok){say('失敗：'+j.err);return}rec=Object.assign({},rec||{},patch);say(stop?'止めました':'再開しました');draw()}catch(e){say('失敗：サーバーにつながりません')}};
let ckMsg='';
function health_card(){const c=D&&D.check;return card('毎日の健康診断',(c?'<small>最後の診断：'+jt(c.t)+'</small>'+tbl(c.list.map(x=>[x[0],x[1]?'✅ 正常':'❌ '+x[2]])):'<small>まだ診断していません。毎朝8時50分ごろに自動で行います</small>')+'<button id="ck" style="margin-top:8px">今すぐ診断</button><small>'+esc(ckMsg)+'</small>')}
const _draw7=draw;draw=function(){_draw7();switches();$('an').innerHTML=health_card()+$('an').innerHTML};
const _anClick=$('an').onclick;$('an').onclick=async e=>{if(e.target.id!=='ck')return _anClick&&_anClick(e);ckMsg='診断中…';draw();
 try{const r=await fetch(DEF+'/admin/check',{method:'POST',headers:{'x-admin-key':$('k').value.trim()}}),j=await r.json();if(j.ok){D=Object.assign({},D,{check:j});ckMsg=''}else ckMsg='失敗：'+j.err}catch(x){ckMsg='失敗：つながりません'}draw()};
/* サーバー2のスイッチ */
let sw=null,swAt=0;
function swShow(){$('swst').className='big '+(sw===null?'wa':sw?'ok':'ng');$('swst').textContent=sw===null?'状態を確認していません':sw?'● オン（使える）':'● オフ（使えない）';$('swbtn').textContent=sw===null?'状態を確認':sw?'⏻ サーバー2をオフにする':'⏻ サーバー2をオンにする'}
async function swCall(on){const k=$('k').value.trim(),say=t=>$('swmsg').textContent=t;if(!k){say('先に ADMIN_KEY を入れて「接続・更新」を押してください');return}
 say('通信中…');try{const r=await fetch(DEF+'/admin/switch',on===undefined?{cache:'no-store',headers:{'x-admin-key':k}}:{method:'POST',headers:{'content-type':'application/json','x-admin-key':k},body:JSON.stringify({on})}),j=await r.json();
  if(!j.ok){say('失敗：'+j.err);return}sw=j.on;swShow();say(on===undefined?'':'切り替えました。反映に1〜2分かかることがあります')}catch(e){say('失敗：新しい index.js が入っていないか、つながりません')}}
$('swbtn').onclick=()=>{if(sw===null)return swCall();if(confirm(sw?'サーバー2をオフにします。使っている人の接続が切れることがあります。よろしいですか？':'サーバー2をオンにします。よろしいですか？'))swCall(!sw)};
const _draw8=draw;draw=function(){_draw8();swShow();if($('k').value.trim()&&Date.now()-swAt>=3e5){swAt=Date.now();swCall()}};
/* 再起動と、サーバーのエラー記録 */
$('rst').onclick=async()=>{const k=$('k').value.trim(),say=t=>$('swmsg').textContent=t;if(!k){say('先に ADMIN_KEY を入れて「接続・更新」を押してください');return}
 if(!confirm('サーバー2を再起動します。ひろばの接続が切れることがあります。よろしいですか？'))return;say('再起動中…');
 try{const r=await fetch(DEF+'/admin/restart',{method:'POST',headers:{'x-admin-key':k}}),j=await r.json();say(j.ok?'再起動を実行しました。監視の表示で確認してください':'失敗：'+j.err)}catch(e){say('失敗：新しい index.js が入っていないか、つながりません')}};
let er=null,erAt=0;
async function errs(){if(!$('k').value.trim()||Date.now()-erAt<3e5)return;erAt=Date.now();const r=await get(DEF,'/admin/srverr',1);if(r.j){er=r.j.rows;draw()}}
const _draw9=draw;draw=function(){_draw9();errs();$('an').innerHTML+=card('サーバー1のエラー記録',er?(er.length?tbl(er.map(x=>[x.w+'：'+x.m,jt(x.t)])):'<small>記録されたエラーはありません</small>'):'<small>ADMIN_KEY と新しい index.js が必要です</small>')};
/* 機能ごとの状態ランプと、応答速度の数値 */
function lamps(){const c=D&&D.check,res=n=>{const x=c&&c.list.find(y=>y[0]===n);return x?x[1]:null};
 const row=(name,state,note)=>[(state===null?'⚪':state===2?'🟢':state===1?'🟡':'🔴')+' '+name,note];
 const live=i=>{const x=S[(servers[i]||{}).url];return !x||x.h===undefined?null:x.h?2:0};
 const ck=(name,key,off)=>{if(off)return row(name,1,'緊急停止中');const v=res(key);return row(name,v===null?null:v?2:0,v===null?'未診断':v?'正常':'失敗')};
 const st=rec&&rec.stopped&&!(rec.stopUntil&&Date.now()>=rec.stopUntil),sv2=live(1),s1=live(0);
 const L=[row('サーバー1',s1,s1===null?'確認中':s1?'応答あり':'応答なし'),row('サーバー2（ひろば）',sv2,sv2===null?'確認中':sv2?'応答あり':'応答なし'),
  row('ゲーム',!rec?null:rec.disconnected?0:st?1:2,!rec?'確認中':rec.disconnected?'緊急切断中':st?'メンテナンス中':'遊べる'),
  ck('ランキング','ランキング'),ck('ショップ','ショップ'),ck('ステージの入れかわり','ステージの入れかわり'),ck('みんなの目標','みんなの目標'),ck('試合の集計・送信','試合の集計',isOff('stat'))];
 for(const[k,n]of[['mm','クイックマッチ'],['chat','ひろばのチャット'],['fb','ご意見の送信']])L.push(row(n,!rec?null:isOff(k)?1:2,!rec?'確認中':isOff(k)?'緊急停止中':'受付中（未診断）'));
 return card('機能ごとの状態',tbl(L)+'<small>🟢正常 🟡停止中 🔴失敗 ⚪未確認。ランキングなどは健康診断の結果'+(c?'（'+jt(c.t)+'）':'')+'です</small>')}
function speed(){const R=(D&&D.rows)||[],since=Math.floor(Date.now()/6e4)-1440;
 return card('応答速度の数値（直近24時間）',[2,3].map((col,i)=>{const v=R.filter(r=>r[0]>=since&&r[col]).map(r=>r[col]);const chip=(n,t)=>'<div class="statChip"><b>'+(v.length?n+'ms':'−')+'</b>'+t+'</div>';
  return'<div>サーバー'+(i+1)+'</div><div class="chips">'+chip(Math.min(...v),'最速')+chip(Math.round(v.reduce((a,b)=>a+b,0)/v.length),'平均')+chip(Math.max(...v),'最遅')+'</div>'}).join('')+'<small>サーバー1の確認係が測った時間です。遊ぶ人の体感とは違います</small>')}
const _draw10=draw;draw=function(){_draw10();$('hm').innerHTML+=lamps();$('an').innerHTML=speed()+$('an').innerHTML;day()};
/* 通信の多い機能（サーバーの本体まで届いた分だけ） */
const EP={rec:'メンテ状態の確認',announce:'お知らせ',flags:'設定の確認',stat:'試合結果の送信',stats:'統計',rank:'ランキング',goal:'みんなの目標',fr:'フレンド',mm:'クイックマッチ',fb:'ご意見',err:'不具合の報告',mv:'ボットの学習',bk:'バックアップ',fest:'フェス',shop:'ショップ',rot:'ステージ入れかわり',live:'観戦・募集',lfm:'募集',spec:'観戦',__up:'監視の記録',__err:'エラー記録',__check:'健康診断',uptime:'稼働率の読み込み',ccu:'人数の記録',health:'稼働確認'};
function ranking(){const top={};let day='',got=false;for(const q of servers){const u=(S[q.url]||{}).u;if(!u)continue;got=true;day=u.today;for(const r of u.rows)if(r.day===day)top[r.k]=(top[r.k]||0)+r.n}
 const L=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,10),sum=Object.values(top).reduce((a,b)=>a+b,0),max=L.length?L[0][1]:1;
 return card('通信の多い機能（今日）',(!got?'<small>ADMIN_KEY が必要です</small>':!L.length?'<small>今日の記録はまだありません</small>':L.map(([k,n],i)=>'<div style="display:flex;justify-content:space-between;font-size:13px"><span>'+(i+1)+'. '+esc(EP[k]||k)+'</span><span>'+n.toLocaleString()+'回（'+(n/sum*100).toFixed(0)+'%）</span></div><div class="bar"><i style="width:'+(n/max*100)+'%;background:#ff7a1a"></i></div>').join(''))+'<small>サーバーの本体まで届いた分だけの順位です。手前で返した通信は入らないので、実際より少なく出ます</small>')}
const _draw11=draw;draw=function(){_draw11();$('an').innerHTML+=ranking()};
/* 設定の点検：足りないものを一覧にする */
let cf_=null,cfErr_='',cfAt=0;
async function config(){const k=$('k').value.trim();if(!k||Date.now()-cfAt<3e5)return;cfAt=Date.now();const r=await get(DEF,'/admin/config',1);cf_=r.j;cfErr_=r.j?'':r.s===403?'ADMIN_KEYが違います':'新しい index.js が入っていないようです';draw()}
function checkup(){config();const now=Math.floor(Date.now()/6e4),rows=(U&&U.rows)||[],L=[];
 /* lv: 2=そろっている 1=あると便利 0=足りない */
 const add=(name,ok,todo,opt)=>L.push([ok===null?'⚪':ok?'🟢':opt?'🟡':'🔴',name,ok?'':todo]);
 const set=cf_&&cf_.set,has=n=>set?set[n]:null;
 add('ntfyの通知（サーバー）',has('NTFY_TOPIC'),'ink3d-plaza に NTFY_TOPIC を追加');
 add('使用量の読み取りトークン',has('CF_API_TOKEN'),'ink3d-plaza に CF_API_TOKEN を追加');
 add('アカウントID',has('CF_ACCOUNT_ID'),'ink3d-plaza に CF_ACCOUNT_ID を追加');
 add('使用量が実際に読めるか',G.cf?true:G.cfErr?false:null,'使用量カードの⚠の文を確認');
 add('スイッチ・再起動のトークン',has('CF_SWITCH_TOKEN'),'使う場合は CF_SWITCH_TOKEN を追加',1);
 add('Discordの通知',has('DISCORD_WEBHOOK'),'使う場合だけ DISCORD_WEBHOOK を追加',1);
 add('ADMIN_KEYの長さ（16文字以上）',cf_?cf_.keyLen:null,'長いキーへの変更がおすすめ',1);
 add('1分ごとの記録',U?rows.some(r=>r[0]>=now-4):null,'wrangler.toml の Cron と、デプロイの結果を確認');
 const gi=i=>{const a=(gh.s&&gh.s[i])||[];return a.length?a.some(r=>r[0]>Date.now()-108e5):gh.err&&gh.err[i]?false:null};
 add('GitHubの確認（サーバー1）',gi(0),((gh.s&&gh.s[0])||[]).length?'3時間以上、実行されていません（GitHub側の間引き）':'watch.yml と「Actions」タブを確認',((gh.s&&gh.s[0])||[]).length);
 add('GitHubの確認（サーバー2）',gi(1),((gh.s&&gh.s[1])||[]).length?'3時間以上、実行されていません（GitHub側の間引き）':'watch2.yml と「Actions」タブを確認',((gh.s&&gh.s[1])||[]).length);
 add('この端末のGitHubトークン',!!ld('mon_ght',''),'稼働率を早く更新したい場合に入力',1);
 add('この端末のntfyトピック',!!$('nt').value.trim(),'このサイトからも通知したい場合に入力',1);
 const ng=L.filter(x=>x[0]==='🔴').length;
 return card('🔧 設定の点検',(cfErr_?'<p style="color:#ffd23f;font-size:13px">⚠ '+cfErr_+'</p>':'')+'<div class="big '+(ng?'ng':cf_?'ok':'wa')+'">'+(ng?'足りないものが'+ng+'個あります':cf_?'必要な設定はそろっています':'確認できていない項目があります')+'</div>'+tbl(L.map(x=>[x[0]+' '+x[1],x[2]]))+'<small>🟢OK 🔴足りない 🟡使う場合だけ ⚪未確認</small>')}
const _draw12=draw;draw=function(){_draw12();$('an').innerHTML=checkup()+$('an').innerHTML};
/* 毎時の通信グラフと、保存データの内訳 */
function hourly(){const F=G.cf,H=(F&&F.hours)||[];if(!H.length)return card('毎時の通信（今日）','<small>Cloudflareの集計がまだ読めていません</small>');
 const t0=Date.parse(F.day+'T00:00:00Z'),n=Math.min(24,Math.floor((Date.now()-t0)/36e5)+1),v=Array(Math.max(1,n)).fill(0);
 for(const r of H){const i=Math.floor((Date.parse(r.h)-t0)/36e5);if(i>=0&&i<v.length)v[i]+=r.n}
 return card('毎時の通信（今日・朝9時から）',spark(v,'#ff7a1a')+tbl(v.map((x,i)=>[((9+i)%24)+'時台',x.toLocaleString()+'回']).reverse().slice(0,8))+'<small>表は新しい順に8時間分です</small>')}
const TB={rec:'運営の記録',ccu:'オンライン人数の記録',alerts:'サーバー通知',up_min:'1分ごとの稼働記録',outage:'障害の履歴',day_up:'日ごとの稼働',day_req:'日ごとの使用量',srverr:'エラー記録',checks:'健康診断',usage_log:'通信の内訳',fb:'ご意見',err:'不具合の報告',errs:'不具合の報告',bk:'バックアップ',stat:'試合の記録',stats:'試合の記録',results:'試合の記録',rank:'ランキング',fest:'フェス',goal:'みんなの目標',fr:'フレンド',mm:'クイックマッチ待ち',mv:'ボットの学習',agg_wp:'ぶきの集計',agg_map:'ステージの集計',day_cnt:'日ごとの試合数',rk:'ランキング',fest_final:'フェスの結果',hidden:'非表示の設定',errdev:'不具合が出た端末の数え',mmq:'クイックマッチ待ち',mvh:'ボットの学習（場所）',mvd:'ボットの学習（端末）'};
let tbs=null,tbMsg='';
function storage(){return card('保存データの内訳',(tbs?tbl(tbs.slice().sort((a,b)=>b[1]-a[1]).map(([n,c])=>[TB[n]||n,c.toLocaleString()+'件'])):'<small>ボタンを押すと数えます</small>')+'<button id="tbb" style="margin-top:8px">件数を数える</button><small>件数の一覧で、大きさ（MB）ではありません '+esc(tbMsg)+'</small>')}
const _draw13=draw;draw=function(){_draw13();$('an').innerHTML+=hourly()+storage()};
const _click13=$('an').onclick;$('an').onclick=async e=>{if(e.target.id!=='tbb')return _click13&&_click13(e);tbMsg='数えています…';draw();
 const r=await get(DEF,'/admin/tables',1);if(r.j){tbs=r.j.rows;tbMsg=''}else tbMsg=r.s===403?'ADMIN_KEYが違います':'新しい index.js が必要です';draw()};
/* サーバー1の時間つきオフ */
let off1=ld('mon_off1',0);
function show1(){if(off1>Date.now())$('sw1msg').textContent='オフ中です。'+new Date(off1).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'})+'ごろに自動でオンになります（1〜2分遅れることがあります）';else if(off1){off1=0;sv('mon_off1',0);$('sw1msg').textContent='オンに戻る時間になりました'}}
$('sw1').onclick=async()=>{const k=$('k').value.trim(),say=t=>$('sw1msg').textContent=t,min=+$('m1').value;if(!k){say('先に ADMIN_KEY を入れて「接続・更新」を押してください');return}
 if(!confirm('サーバー1を'+min+'分オフにします。ゲームのランキングやショップなどが使えなくなり、この間は監視サイトから戻せません。よろしいですか？'))return;say('送信中…');
 try{const r=await fetch(DEF+'/admin/switch1',{method:'POST',headers:{'content-type':'application/json','x-admin-key':k},body:JSON.stringify({min})}),j=await r.json();if(!j.ok){say('失敗：'+j.err);return}off1=j.until;sv('mon_off1',off1);show1()}catch(e){say('失敗：新しい index.js が入っていないか、つながりません')}};
const _draw14=draw;draw=function(){_draw14();show1()};
/* デプロイの成否と、GitHubの確認の実行 */
const GH='https://api.github.com/repos/AKITO1107/ink3d-plaza-server/',gha=()=>{const t=ld('mon_ght','');return t?{authorization:'Bearer '+t}:{}};
let dp=null,dpErr='',dpAt=0;
async function deploy(){const wait=dp&&dp.list.some(x=>x[1]===null)?3e4:3e5;if(Date.now()-dpAt<wait)return;dpAt=Date.now();
 try{const get_=async u=>{const r=await fetch(GH+u,{cache:'no-store',headers:gha()});if(!r.ok)throw new Error('HTTP '+r.status);return r.json()};
  const c=await get_('commits/main'),[runs_,st]=await Promise.all([get_('commits/'+c.sha+'/check-runs?per_page=50'),get_('commits/'+c.sha+'/status')]);
  /* [名前, true=成功 false=失敗 null=実行中, 詳しい画面] */
  const list=(runs_.check_runs||[]).filter(x=>!x.app||x.app.slug!=='github-actions').map(x=>[x.name,x.status!=='completed'?null:x.conclusion==='success',x.details_url]).concat((st.statuses||[]).map(x=>[x.context,x.state==='pending'?null:x.state==='success',x.target_url]));
  dp={msg:String(c.commit.message).split('\n')[0].slice(0,80),t:Date.parse(c.commit.author.date),list};dpErr=''}catch(e){dpErr=e.message}draw()}
function deployCard(){deploy();if(!dp)return card('🚀 デプロイの結果','<small>'+(dpErr?'読めません（'+esc(dpErr)+'）':'読み込み中…')+'</small>');
 const L=dp.list,ng=L.some(x=>x[1]===false),run=L.some(x=>x[1]===null);
 return card('🚀 デプロイの結果（最後の入れかえ）','<div class="big '+(ng?'ng':run||!L.length?'wa':'ok')+'">'+(ng?'❌ 失敗しています':run?'⏳ 反映中です':L.length?'✅ 成功しました':'結果の記録が見つかりません')+'</div><small>'+esc(dp.msg)+'（'+jt(dp.t)+'）</small>'+tbl(L.map(x=>[x[0],x[1]===null?'実行中':x[1]?'成功':'失敗']))+(ng?'<small>Cloudflareの「デプロイ」画面でエラーの内容を確認してください</small>':'')+(dpErr?'<br><small>⚠ 更新できません（'+esc(dpErr)+'）</small>':''))}
const _draw15=draw;draw=function(){_draw15();$('hm').innerHTML+=deployCard()};
for(const[id,f,n]of[['run1','watch.yml','サーバー1'],['run2','watch2.yml','サーバー2']])$(id).onclick=async()=>{const say=t=>$('runmsg').textContent=t;
 if(!ld('mon_ght','')){say('先にGitHubトークンを入れて「接続・更新」を押してください');return}say('実行を依頼しています…');
 try{const r=await fetch(GH+'actions/workflows/'+f+'/dispatches',{method:'POST',headers:Object.assign({'content-type':'application/json'},gha()),body:JSON.stringify({ref:'main'})});
  say(r.status===204?n+'の確認を実行しました。1〜2分でテスト通知が届きます':r.status===403||r.status===404?'失敗：このトークンには実行の権限がありません（Actions の Read and write が必要です）':r.status===401?'失敗：トークンが違うか期限切れです':'失敗：HTTP '+r.status)}catch(e){say('失敗：GitHubにつながりません')}};
/* データベースの読み取り行数のメーター */
function rowsCard(){const F=G.cf,n=F?F.rowsRead:null;
 if(n==null)return card('🗄 データベースの読み取り（今日）','<small>'+(F&&F.rowsErr?'読めません：'+esc(F.rowsErr):F&&F.rowsErr===undefined?'新しい index.js を入れると出ます':'ADMIN_KEY を入れて接続してください')+'</small>');
 const p=n/5e6*100,col=p>=80?'#e74c3c':p>=50?'#ffd23f':'#2ecc71';
 return card('🗄 データベースの読み取り（今日・朝9時から）','<div class="chips"><div class="statChip"><b>'+n.toLocaleString()+'</b>読み取った行</div><div class="statChip"><b>'+p.toFixed(1)+'%</b>上限500万行のうち</div></div><div class="bar"><i style="width:'+Math.min(100,p)+'%;background:'+col+'"></i></div><small>書き込み：'+(F.rowsWritten||0).toLocaleString()+' / 100,000行。数分おくれて反映されます。80%で通知します</small>')}
const _draw16=draw;draw=function(){_draw16();$('hm').innerHTML=rowsCard()+$('hm').innerHTML};
/* 読み取りの多い窓口 */
let rw=null,rwAt=0;
async function rowsBy(){if(!$('k').value.trim()||Date.now()-rwAt<3e5)return;rwAt=Date.now();const r=await get(DEF,'/admin/rows',1);if(r.j&&r.j.list){rw=r.j;draw()}}
const _draw17=draw;draw=function(){_draw17();rowsBy();$('an').innerHTML+=card('読み取りの多い窓口',rw?tbl(rw.list.map(([k,n])=>[k,n.toLocaleString()+'行']))+'<small>'+jt(rw.since)+'から。サーバーが休むと数え直します</small>':'<small>ADMIN_KEY と新しい index.js が必要です</small>')};
/* サーバー2の稼働の記録は、サーバー2自身から読む */
const S2='https://ink3d-plaza-2.mjgj79044-0fd.workers.dev';
let U2=ld('mon_u2',null),D2=ld('mon_d2',null);
const _health3=health;health=async function(){const [a,b]=await Promise.all([get(S2,'/uptime'),get(S2,'/uptime?full=1')]);if(a.j&&a.j.rows){U2=a.j;sv('mon_u2',U2)}if(b.j&&b.j.rows){D2=b.j;sv('mon_d2',D2)}await _health3()};
/* 画面の整理：操作は「操作」タブ、稼働の表示は「稼働率」タブにまとめる。見出しを押すと開け閉めできる */
let fold=ld('mon_fold',{'保存データの内訳':1,'読み取りの多い窓口':1,'通信の多い機能':1,'設定の点検':1});
const title=c=>{const t=c.querySelector('h2');return t?t.textContent.replace(/（.*$/,'').replace(/^[^ぁ-んァ-ヶ一-龠A-Za-z]+/,'').trim():''};
function sortCards(box,order){const rank=c=>{const t=c.querySelector('h2'),s=t?t.textContent:'',i=order.findIndex(x=>s.includes(x));return i<0?order.length:i};
 [...box.children].map((c,i)=>[c,rank(c),i]).sort((x,y)=>x[1]-y[1]||x[2]-y[2]).forEach(x=>box.appendChild(x[0]))}
function arrange(){const upt=$('upt'),kids=[...$('hm').children,...$('an').children];upt.innerHTML='';
 for(const c of kids){const t=c.querySelector('h2');if(t&&/稼働率|障害の履歴|出来事の記録/.test(t.textContent))upt.appendChild(c)}
 sortCards(upt,['直近1時間','直近48時間','このページで見た分','カレンダー','障害の履歴','出来事']);
 sortCards($('hm'),['今日のまとめ','自動診断','いまの状態','データベースの読み取り','機能ごとの状態','デプロイ']);
 sortCards($('an'),['使用量','容量メーター','毎時の通信','エラー率','応答速度の数値','応答速度','1週間','毎日の健康診断','毎日のレポート','更新の履歴','エラー記録','通信の多い','読み取りの多い','保存データ','設定の点検']);
 for(const c of document.querySelectorAll('.tab .card'))c.classList.toggle('fold',!!fold[title(c)])}
for(const id of['mon','k_chat','sw1','swbtn','run1']){const c=$(id)&&$(id).closest&&$(id).closest('.card');if(c)$('op').appendChild(c)}
if(document.addEventListener)document.addEventListener('click',e=>{const t=e.target;if(!t||t.tagName!=='H2'||!t.closest('.tab'))return;const c=t.closest('.card'),k=title(c);fold[k]=fold[k]?0:1;sv('mon_fold',fold);c.classList.toggle('fold',!!fold[k])});
$('upt').onclick=e=>$('an').onclick&&$('an').onclick(e);
const _draw18=draw;draw=function(){_draw18();try{if($('hm').children)arrange()}catch(e){console.error(e)}};
/* 全体の信号（緑・黄・赤）と、今日のまとめ */
function signal(){const d=diagnose(),checked=servers.every(q=>(S[q.url]||{}).h!==undefined),bad=d.filter(x=>x[0]===2),warn=d.filter(x=>x[0]===1),mt=rec&&rec.stopped&&!(rec.stopUntil&&Date.now()>=rec.stopUntil);
 const lv=bad.length?2:!checked?-1:warn.length||mt?1:0;
 $('sigd').style.background=['#2ecc71','#ffd23f','#e74c3c'][lv]||'#555';$('sigd').style.boxShadow=lv<0?'none':'0 0 24px '+['#2ecc71','#ffd23f','#e74c3c'][lv];
 $('sigt').textContent=['すべて正常','注意','異常あり'][lv]||'確認中…';
 $('sigs').textContent=(bad[0]||warn[0]||[0,mt?'メンテナンス中です':''])[1]}
function summary(){const now=Math.floor(Date.now()/6e4),day0=Math.floor((now+540)/1440)*1440-540,t0=day0*6e4;
 const up=(src,i)=>{const R=(src&&src.rows)||[];if(!R.length)return null;const map=new Map(R.map(r=>[r[0],r[1]])),from=Math.max(day0,src.since||0,R[0][0]);let ok=0,n=0;for(let k=from;k<now-6;k++){n++;if(map.has(k))ok+=i?map.get(k):1}return n?ok/n*100:null};
 const p1=up(D,0),p2=up(D2,1),ccu=G.ccu?G.ccu.rows.filter(r=>r.t>=t0).map(r=>r.n):[],peak=G.ccu?Math.max(G.ccu.cur||0,0,...ccu):null,stops=D&&D.outages?D.outages.filter(o=>o[1]>=day0).length:null;
 const chip=(v,t)=>'<div class="statChip"><b>'+v+'</b>'+t+'</div>',pc=v=>v==null?'−':v.toFixed(v>=99.95?0:2)+'%',F=G.cf;
 return card('📋 今日のまとめ','<div class="chips">'+chip(pc(p1),'サーバー1の稼働率')+chip(pc(p2),'サーバー2の稼働率')+chip(peak==null?'−':peak+'人','ピーク人数')+chip(stops==null?'−':stops+'回','停止（サーバー1の記録）')+chip(F?F.total.toLocaleString():'−','通信（朝9時から）')+chip(F&&F.rowsRead!=null?(F.rowsRead/5e4).toFixed(1)+'%':'−','読み取り枠の使用')+'</div><small>稼働率と人数は日本時間の0時から</small>')}
const _draw19=draw;draw=function(){_draw19();$('hm').innerHTML=summary()+$('hm').innerHTML;signal()};
/* 障害の対応ステータス（この端末に残す）。赤になったら自動で1件作る */
let inc_=ld('mon_inc',{cur:null,log:[],hold:false});
const hm_=t=>new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
function incShow(){const c=inc_.cur;$('inc').style.display=c?'block':'none';if(!c)return;
 $('inct').textContent=hm_(c.t)+'〜　'+c.msg+'　［'+c.st+'］';['確認中','対応中'].forEach((n,i)=>$('inc'+(i+1)).style.background=c.st===n?'var(--accent)':'#2a2e3a')}
function incCheck(){const red=diagnose().filter(x=>x[0]===2);if(!red.length){if(inc_.hold){inc_.hold=false;sv('mon_inc',inc_)}}else if(!inc_.cur&&!inc_.hold){inc_.cur={t:Date.now(),msg:red[0][1],st:'未確認'};sv('mon_inc',inc_)}incShow()}
for(const[i,n]of[[1,'確認中'],[2,'対応中']])$('inc'+i).onclick=()=>{if(!inc_.cur)return;inc_.cur.st=n;inc_.cur['s'+i]=Date.now();sv('mon_inc',inc_);incShow()};
$('inc3').onclick=()=>{const c=inc_.cur;if(!c||!confirm('この障害を「解決」にしますか？'))return;c.end=Date.now();inc_.log.unshift(c);inc_.log.length=Math.min(inc_.log.length,30);inc_.cur=null;inc_.hold=true;sv('mon_inc',inc_);incShow();draw()};
const _draw20=draw;draw=function(){_draw20();incCheck();$('upt').innerHTML+=card('対応の記録',inc_.log.length?tbl(inc_.log.slice(0,10).map(x=>[hm_(x.t)+'　'+x.msg,'解決まで'+Math.max(1,Math.round((x.end-x.t)/6e4))+'分'])):'<small>解決にした障害が、ここに残ります</small>')};
$('go').onclick=()=>{sv('mon_ght',$('ght').value.trim());gh.t=0;dpAt=0;cfAt=0;sv('mon_k',$('k').value.trim());sv('mon_nt',$('nt').value.trim());all()};
$('snd').onclick=()=>{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume();try{window.Notification&&Notification.requestPermission()}catch(e){}$('snd').textContent='🔔 オンになりました'};
$('iv').value=ld('mon_iv','30');if(!$('iv').value)$('iv').value='30';
$('iv').onchange=()=>{const v=+$('iv').value;sv('mon_iv',$('iv').value);est();loop()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){all().catch(()=>{});loop()}});
all().then(est).catch(()=>{});loop();
</script><script>
/* 心電図：波の形は最後の確認結果で決まる。通信は増やさない */
const ecg=[],SEC=6,TL=2; /* 画面の幅＝6秒分、2秒分ずつ絵にする */
function ecgRow(n){if(ecg[n])return ecg[n];const d=document.createElement('div'),l=document.createElement('small'),box=document.createElement('div');box.style.cssText='position:relative;overflow:hidden;height:110px;background:#06140c;border-radius:10px';d.append(l,box);$('ecg').append(d);return ecg[n]={d,l,box,beats:[],tiles:[],next:0,k:0,w:0,text:''}}
/* 山1つ分（中心m・幅w） */
const hump=(t,m,w)=>Math.exp(-(((t-m)/w)**2));
function beatY(t,b){return b.h*(.13*hump(t,.1,.035)-.14*hump(t,.215,.012*b.w)+hump(t,.25,.017*b.w)-(.25+.4*b.load)*hump(t,.29,.016*b.w)+b.tw*hump(t,.5,.065*b.w))}
/* 2秒分を一度だけ描いて、あとは絵を横に滑らせる（描き直さないので震えない） */
function ecgTile(r,k,up,load,col){const t0=k*TL,t1=t0+TL,people=(G.ccu&&G.ccu.cur)||0;
 if(!up)r.next=t1;else{if(r.next<t0-1.2)r.next=t0-1.2;while(r.next<t1){const v=()=>Math.random()-.5;
   r.beats.push({t:r.next,h:(1.15-.6*load)*(1+v()*(.06+.4*load)),load,w:1+1.4*load,tw:.22+.35*load+v()*.1*load,noise:.006+.028*load*load});
   r.next+=Math.max(.55,1.25-.035*people-.35*load)*(1+v()*(.05+.6*load))}}
 r.beats=r.beats.filter(b=>b.t>t0-1.5);
 const d=window.devicePixelRatio||1,pw=r.w*TL/SEC,pad=4,H=110,c=document.createElement('canvas');c.width=Math.ceil((pw+pad*2)*d);c.height=H*d;
 c.style.cssText='position:absolute;top:0;left:'+(-pad)+'px;width:'+(c.width/d)+'px;height:'+H+'px;will-change:transform';
 const g=c.getContext('2d');g.scale(d,d);g.strokeStyle=col;g.lineWidth=2.2;g.lineJoin=g.lineCap='round';g.beginPath();
 const step=.004,a=Math.floor((t0-.03)/step),z=Math.ceil((t1+.03)/step);
 for(let i=a;i<=z;i++){const t=i*step;let y=0,noise=0;for(const b of r.beats){const dt=t-b.t;if(dt>=0&&dt<1.2){y+=beatY(dt,b);noise=b.noise}}
   y+=noise*(Math.sin(t*47)+Math.sin(t*83+1))*.6;g[i>a?'lineTo':'moveTo'](pad+(t-t0)/TL*pw,H*.66-y*H*.5)}
 g.stroke();r.box.append(c);
 const an=c.animate([{transform:'translateX('+r.w+'px)'},{transform:'translateX('+(-pw)+'px)'}],{duration:(SEC+TL)*1000,fill:'both',easing:'linear'});an.startTime=t0*1000;
 r.tiles.push({c,an,end:t1+SEC})}
function ecgTick(){requestAnimationFrame(ecgTick);if(document.hidden)return;const now=document.timeline.currentTime/1000;
 servers.forEach((q,n)=>{const r=ecgRow(n),x=S[q.url]||{},up=!!x.h,slow=up&&x.ms>3000,col=x.h===undefined?'#888':!up?'#ff3b30':slow?'#ffd23f':'#2ecc71';
  r.d.style.display='';
  const text='サーバー'+(n+1)+'　'+(x.h===undefined?'確認中':up?(slow?'遅い ':'正常 ')+x.ms+'ms':'応答なし');if(text!==r.text){r.l.textContent=r.text=text;r.l.style.color=col}
  const W=r.box.clientWidth;if(!W)return;
  if(W!==r.w){r.tiles.forEach(t=>t.c.remove());r.tiles=[];r.beats=[];r.next=r.k=0;r.w=W}
  while(r.tiles.length&&r.tiles[0].end<now){r.tiles.shift().c.remove()}
  /* 応答が遅いほど load が大きい。20msで0、3000msで1 */
  const load=up?Math.min(1,Math.max(0,Math.log(Math.max(x.ms,20)/20)/Math.log(150))):0;
  r.k=Math.max(r.k,Math.floor((now-SEC)/TL));
  while(r.k*TL<now+.5)ecgTile(r,r.k++,up,load,col)});
 ecg.slice(servers.length).forEach(r=>r.d.style.display='none')}
requestAnimationFrame(ecgTick);

/* 原因の切り分け：回線 → Cloudflare → 自分のサーバーの順に調べる */
async function probe(url,opt){const c=new AbortController(),tm=setTimeout(()=>c.abort(),8000);try{return await fetch(url,Object.assign({cache:'no-store',signal:c.signal},opt))}catch(e){return null}finally{clearTimeout(tm)}}
let csBusy=false;
async function findCause(){if(csBusy)return;csBusy=true;const out=$('csr');out.textContent='';$('csb').textContent='調べています…';
 const line=(m,t)=>{const d=document.createElement('div');d.textContent=m+' '+t;d.style.margin='6px 0';out.append(d)};
 const end=t=>{const d=document.createElement('b');d.textContent='👉 '+t;d.style.cssText='display:block;margin-top:10px;color:#ffd23f';out.append(d)};
 try{
  const net=navigator.onLine!==false&&!!(await probe('https://www.google.com/generate_204',{mode:'no-cors'})||await probe('https://api.github.com/zen',{mode:'no-cors'}));
  line(net?'✅':'❌','この端末の回線');if(!net)return end('この端末の回線が原因のようです。Wi-Fiを確認してください。サーバーの状態は、まだ分かりません');
  let cf=null,cfNames=[];const r=await probe('https://www.cloudflarestatus.com/api/v2/summary.json');try{const j=await r.json(),mine=c=>/^(Workers|Durable Objects)$/.test(c.name);if(!j.components)throw 0;
   cfNames=(j.incidents||[]).filter(i=>(i.components||[]).some(mine)).map(i=>i.name);
   const minor=cfNames.length&&cfNames.every(n=>/Event Subscription/i.test(n));cf=!minor&&j.components.some(c=>mine(c)&&c.status!=='operational')?'bad':'none'}catch(e){}
  line(cf===null?'❔':cf==='none'?'✅':'⚠️','CloudflareのWorkers'+(cf===null?'（確認できません）':cf==='none'?'（正常に動作中）':'（動作に不調が出ています）'));
  for(const m of cfNames)line('ℹ️','Cloudflareが対応中の件：'+m);
  const bad=[];
  for(let n=0;n<servers.length;n++){const u=servers[n].url,name='サーバー'+(n+1),h=await probe(u+'/health');let why='';
   if(h&&h.ok){line('✅',name+' の応答')}
   else if(h){why='エラー '+h.status+' を返しています';line('❌',name+'：'+why)}
   else{const o=await probe(u+'/health',{mode:'no-cors'});why=o?'アドレスには届くが、エラーが返っています':'アドレスに届きません';line('❌',name+'：'+why)}
   if(why)bad.push(name+'：'+why)}
  const key=$('k').value.trim();let db=true;
  if(key&&!bad.length){const d=await probe(servers[0].url+'/admin/ccu?d=1',{headers:{'x-admin-key':key}});db=!!(d&&d.ok);line(db?'✅':'❌','サーバー1のデータベース'+(d&&!db?'（エラー '+d.status+'）':''))}
  const F=G.cf;if(F&&F.total>=F.limit)line('⚠️','最後に見た集計では、通信の無料枠を使い切っています');
  if(bad.length)end(cf&&cf!=='none'?'Cloudflare側の障害かもしれません。少し待ってから、もう一度調べてください':bad.join('／')+'。Cloudflareの画面で、無料枠の残りと workers.dev のスイッチを確認してください');
  else if(!db)end(key?'サーバーは動いていますが、データが読めません。ADMIN_KEYの間違いか、データベースの読み取り枠切れが考えられます':'');
  else end('今は、異常は見つかりません'+(key?'':'（ADMIN_KEYがないので、データベースは調べていません）'))
 }finally{csBusy=false;$('csb').textContent='もう一度調べる'}}
$('csb').onclick=findCause;
let csDone=false;const _healthCs=health;health=async function(){await _healthCs();const d=servers.some(q=>(S[q.url]||{}).fail>=2);if(d&&!csDone){csDone=true;findCause()}if(!d)csDone=false};
</script><script>
/* 文字を選んでいる間は画面を書き替えない（最長60秒） */
let touching=0,liftedAt=0,holdFrom=0;
const picked=()=>{const x=window.getSelection();return !!x&&!x.isCollapsed&&String(x).length>0};
function holding(){const on=(touching&&Date.now()-touching<10000)||Date.now()-liftedAt<800||picked();
 if(!on){holdFrom=0;holdBar.style.display='none';return false}
 if(!holdFrom)holdFrom=Date.now();
 if(Date.now()-holdFrom>60000){holdBar.style.display='none';return false}
 holdBar.style.display=picked()?'block':'none';return true}
const holdBar=document.createElement('button');holdBar.textContent='⏸ 選択中は更新を止めています（タップで再開）';
holdBar.style.cssText='display:none;position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:auto;z-index:50;background:#ff7a1a;color:#fff;padding:10px 16px;border:0;border-radius:20px;-webkit-user-select:none;user-select:none';
document.body.append(holdBar);
holdBar.onclick=()=>{window.getSelection().removeAllRanges();touching=liftedAt=holdFrom=0;holdBar.style.display='none';draw()};
addEventListener('pointerdown',()=>{touching=Date.now()},true);
for(const e of ['pointerup','pointercancel','touchend'])addEventListener(e,()=>{touching=0;liftedAt=Date.now()},true);
document.addEventListener('selectionchange',()=>{holding()});
const _drawSel=draw;draw=function(){if(!holding())return _drawSel.apply(this,arguments)};
</script><script>
/* 心電図は一度も付け外ししない。稼働率の下に空き場所を作って、その上に重ねる */
const ecgCard=$('ecg').closest('.card'),wrapEl=document.querySelector('.wrap'),ecgSp=document.createElement('div');
const ecgMb=getComputedStyle(ecgCard).marginBottom;wrapEl.style.position='relative';
function setCss(el,k,v){if(el.style[k]!==v)el.style[k]=v}
function placeEcg(){const h=[...document.querySelectorAll('h2')].find(e=>e.textContent.startsWith('稼働率（このページで見た分'));
 if(!h){ecgSp.remove();for(const k of ['position','top','left','width','margin','display'])setCss(ecgCard,k,'');return}
 const t=h.closest('.card');if(t.nextElementSibling!==ecgSp)t.after(ecgSp);
 if(!ecgSp.offsetParent){setCss(ecgCard,'display','none');return}
 setCss(ecgCard,'display','');setCss(ecgCard,'position','absolute');setCss(ecgCard,'margin','0px');
 setCss(ecgCard,'width',ecgSp.offsetWidth+'px');setCss(ecgSp,'height',ecgCard.offsetHeight+'px');setCss(ecgSp,'marginBottom',ecgMb);
 const a=ecgSp.getBoundingClientRect(),b=wrapEl.getBoundingClientRect();
 setCss(ecgCard,'top',(a.top-b.top)+'px');setCss(ecgCard,'left',(a.left-b.left)+'px')}
const _drawEcg=draw;draw=function(){if(holding())return;ecgSp.remove();try{return _drawEcg.apply(this,arguments)}finally{placeEcg()}};
new ResizeObserver(()=>requestAnimationFrame(placeEcg)).observe(wrapEl);
addEventListener('click',()=>requestAnimationFrame(placeEcg));
draw();
</script><script>
/* 開いた直後の1〜2回の失敗は障害にしない（3回以上、かつ15秒以上続いたら） */
const _dgSure=diagnose;diagnose=function(){const out=_dgSure();
 return out.filter(o=>{const m=/^サーバー([12])(につながりません|が不調)/.exec(o[1]);if(!m)return true;const q=servers[m[1]-1],x=q&&S[q.url];return !!x&&x.fail>=3&&Date.now()-(x.since||Date.now())>=15000})};
const _hSince=health;health=async function(){await _hSince();for(const q of servers){const x=S[q.url];if(x)x.since=x.h?0:x.since||Date.now()}draw()};
/* 全サーバーが正常な状態が30秒続いたら、残っている対応を自動で解決にする */
let okFrom=0;const _incAuto=incCheck;incCheck=function(){const ok=servers.every(q=>((S[q.url]||{}).h))&&!diagnose().some(x=>x[0]===2);
 okFrom=ok?okFrom||Date.now():0;
 if(okFrom&&Date.now()-okFrom>=30000&&inc_.cur){inc_.cur.end=Date.now();inc_.cur.st='自動で解決';inc_.log.unshift(inc_.cur);inc_.log.length=Math.min(inc_.log.length,30);inc_.cur=null;sv('mon_inc',inc_)}
 _incAuto()};
</script><style>
#mlog{background:#000;color:#33ff77;font:12px/1.6 ui-monospace,Menlo,monospace;height:260px;overflow:auto;border-radius:10px;padding:10px;white-space:pre-wrap}
#radar{display:block;width:100%;max-width:340px;margin:0 auto}
#boot{position:fixed;inset:0;z-index:8;background:#000;color:#33ff77;font:16px/2 ui-monospace,Menlo,monospace;padding:calc(40px + env(safe-area-inset-top)) 24px;white-space:pre-wrap}
#big{display:none;position:fixed;inset:0;z-index:8;background:#05070a;color:#fff;overflow:auto;padding:calc(20px + env(safe-area-inset-top)) 24px 24px;text-align:center}
#bclk{font-size:64px;font-weight:bold;font-variant-numeric:tabular-nums}#bsig{font-size:40px;font-weight:bold;margin:8px}#bnum{font-size:24px;margin-bottom:16px}#becg{max-width:900px;margin:0 auto;text-align:left}
</style>
<div id="boot"></div>
<div id="big"><div id="bclk"></div><div id="bsig"></div><div id="bnum"></div><div id="becg"></div><button id="bclose" style="max-width:300px;margin:20px auto">✕ 大画面モードを閉じる</button></div>
<script>
/* モニタータブ（書き替えないので、動きが途切れない） */
const moBtn=document.createElement('button'),mo=document.createElement('div');
moBtn.className='tabbtn';moBtn.dataset.t='mo';moBtn.textContent='📺 モニター';document.querySelector('.tabnav').append(moBtn);
mo.className='tab';mo.id='mo';mo.innerHTML='<div class="card"><button id="bopen">🖥 大画面モード</button></div><div class="card"><h2>📡 レーダー</h2><canvas id="radar" width="680" height="680"></canvas></div><div class="card"><h2>⌨️ ログ</h2><div id="mlog"></div></div>';
$('op').after(mo);
moBtn.onclick=()=>{document.querySelectorAll('.tabbtn,.tab').forEach(e=>e.classList.remove('active'));moBtn.classList.add('active');mo.classList.add('active')};
const srvState=x=>!x||x.h===undefined?'wait':!x.h?'ng':x.ms>3000?'slow':'ok';

/* ログ：状態が変わった時はすぐ、同じ状態は2秒に1行まで。200行まで残す */
const logLast={};
function addLog(){if(holding())return;const box=$('mlog'),bottom=box.scrollHeight-box.scrollTop-box.clientHeight<30;
 servers.forEach((q,n)=>{const x=S[q.url],st=srvState(x),p=logLast[q.url]||{t:0};if(st==='wait'||(st===p.st&&Date.now()-p.t<2000))return;logLast[q.url]={st,t:Date.now()};
  const d=document.createElement('div');d.textContent=new Date().toLocaleTimeString('ja-JP')+'  サーバー'+(n+1)+'  '+(st==='ng'?'--  応答なし':x.ms+'ms  '+(st==='slow'?'遅い':'OK'));
  if(st!=='ok')d.style.color=st==='ng'?'#ff3b30':'#ffd23f';box.append(d)});
 while(box.children.length>200)box.firstChild.remove();if(bottom)box.scrollTop=box.scrollHeight}
const _hLog=health;health=async function(){await _hLog();addLog()};

/* レーダー：中心から遠いほど応答が遅い */
function radar(ms){requestAnimationFrame(radar);const c=$('radar');if(document.hidden||!c.offsetParent)return;
 const g=c.getContext('2d'),R=320,a=ms/4000*Math.PI*2%(Math.PI*2);g.clearRect(0,0,680,680);g.save();g.translate(340,340);
 g.fillStyle='#06140c';g.beginPath();g.arc(0,0,R,0,7);g.fill();g.strokeStyle='#1d5c38';g.lineWidth=2;
 for(let i=1;i<=4;i++){g.beginPath();g.arc(0,0,R*i/4,0,7);g.stroke()}
 g.beginPath();g.moveTo(-R,0);g.lineTo(R,0);g.moveTo(0,-R);g.lineTo(0,R);g.stroke();
 for(let i=0;i<30;i++){g.fillStyle='rgba(46,204,113,'+(.35*(1-i/30))+')';g.beginPath();g.moveTo(0,0);g.arc(0,0,R,a-(i+1)*.03,a-i*.03);g.fill()}
 servers.forEach((q,n)=>{const x=S[q.url],st=srvState(x),ang=-2.4+n*2*Math.PI/servers.length;
  const far=st==='ng'?.9:st==='wait'?.5:.2+.7*Math.min(1,Math.log(Math.max(x.ms,20)/20)/Math.log(150));
  const px=Math.cos(ang)*R*far,py=Math.sin(ang)*R*far,since=(a-ang+Math.PI*4)%(Math.PI*2);
  g.globalAlpha=st==='ng'?(Math.floor(ms/300)%2?1:.25):Math.max(.35,1-since/5);
  g.fillStyle={ok:'#2ecc71',slow:'#ffd23f',ng:'#ff3b30',wait:'#888'}[st];g.beginPath();g.arc(px,py,14,0,7);g.fill();
  g.font='bold 26px sans-serif';g.textAlign='center';g.fillText('サーバー'+(n+1),px,py-22);g.globalAlpha=1});
 g.restore()}
requestAnimationFrame(radar);

/* 大画面モード：心電図の本体をそのまま持ってきて、閉じたら戻す */
const ecgBox=$('ecg'),ecgHome=ecgBox.parentElement;let bigTimer=0;
function bigDraw(){const st=servers.map(q=>srvState(S[q.url])),ng=st.includes('ng'),warn=st.includes('slow'),wait=st.includes('wait');
 $('bclk').textContent=new Date().toLocaleTimeString('ja-JP');
 $('bsig').textContent=ng?'🔴 応答していないサーバーがあります':warn?'🟡 応答が遅いです':wait?'⚪ 確認中':'🟢 サーバー応答 正常';
 $('bnum').textContent='オンライン '+(G.ccu&&G.ccu.cur!=null?G.ccu.cur+'人':'−')}
$('bopen').onclick=()=>{$('big').style.display='block';$('becg').append(ecgBox);bigDraw();bigTimer=setInterval(bigDraw,500)};
$('bclose').onclick=()=>{$('big').style.display='none';ecgHome.append(ecgBox);clearInterval(bigTimer)};

/* 起動演出：確認が済むか6秒で本画面へ。タップで飛ばせる */
(()=>{const b=$('boot'),t0=Date.now(),done=new Set();let end=0;
 const say=m=>{b.textContent+=m+'\n'};say('INK3D MONITOR 起動中…');say(navigator.onLine===false?'回線 ……… NG':'回線 ……… OK');
 b.onclick=()=>b.remove();
 const t=setInterval(()=>{if(!b.isConnected)return clearInterval(t);const age=Date.now()-t0;
  if(age>400)servers.forEach((q,n)=>{const st=srvState(S[q.url]);if(st!=='wait'&&!done.has(n)){done.add(n);say('サーバー'+(n+1)+' … '+(st==='ng'?'応答なし':st==='slow'?'遅い':'OK'))}});
  if(!end&&(done.size>=servers.length&&age>1200||age>6000)){say(done.size<servers.length?'確認が終わらないまま表示します':'本画面を表示します');end=Date.now()}
  if(end&&Date.now()-end>600){b.remove();clearInterval(t)}},200)})();
</script>
<style>
/* 緊急警報の強化（点滅は1秒に2回以下） */
#emg{justify-content:space-between;background:rgba(40,0,0,.55)}
#emg i{height:calc(52px + env(safe-area-inset-top))!important}
#emg .tape{width:100%;overflow:hidden;background:#d00000;color:#fff;font:900 22px/40px sans-serif;letter-spacing:.2em;white-space:nowrap;border-block:4px solid #ffd400}
#emg .tape span{display:inline-block;animation:tape 9s linear infinite}
@keyframes tape{to{transform:translateX(-50%)}}
#emg div.mid{width:min(92%,620px);animation:beat .6s ease-in-out infinite;border-width:8px;background:#900}
#emg b{font-size:52px!important;text-shadow:0 0 18px #ff0}
@keyframes beat{50%{transform:scale(1.05);box-shadow:0 0 90px 20px #f00}}
.beacon{display:inline-block;width:64px;height:64px;border-radius:50%;background:conic-gradient(#fff,#f00 25%,#500 50%,#f00 75%,#fff);box-shadow:0 0 40px 10px #f00;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
#emgsec{display:block;font:900 30px ui-monospace,monospace;margin-top:10px;color:#ffd400}
body.alarm .wrap{animation:shake .5s linear infinite}
@keyframes shake{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}
@media (prefers-reduced-motion:reduce){body.alarm .wrap,#emg .tape span,#emg div.mid,.beacon{animation:none}}
</style>
<script>
(()=>{const e=$('emg'),mid=e.querySelector('div');mid.className='mid';
 const tape=()=>{const d=document.createElement('p'),s=document.createElement('span');d.className='tape';d.style.margin='0';s.textContent='⚠ EMERGENCY ⚠ 緊急事態 '.repeat(12);d.append(s);return d};
 mid.before(tape());mid.after(tape());
 const bc=document.createElement('span');bc.className='beacon';mid.prepend(bc);
 const sec=document.createElement('span');sec.id='emgsec';mid.append(sec);
 let from=0,tm=0;
 /* サイレンに重ねる警告音 */
 function klaxon(){if(!audio)return;for(let n=0;n<3;n++){const t=audio.currentTime+n*.18,o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.value=1480;g.gain.value=.12;o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.1)}}
 function tick(){const s=Math.floor((Date.now()-from)/1000);sec.textContent='発生から '+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');klaxon();if(navigator.vibrate)navigator.vibrate([200,100,200])}
 const _flash=flash;flash=function(){_flash();const on=e.classList.contains('on');document.body.classList.toggle('alarm',on);
  if(on&&!tm){from=Date.now();tick();tm=setInterval(tick,1000)}else if(!on&&tm){clearInterval(tm);tm=0}};
})();
</script>
<script>
/* 緊急警報が出てから、原因がなくなるまでの時間 */
(()=>{const card=document.createElement('div');card.className='card';card.id='rec';$('csb').closest('.card').before(card);
 const KEY='mon_rec',opened=Date.now();let d={start:0,msg:'',log:[]};
 try{d=Object.assign(d,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
 const dur=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+'時間':'')+(h||m?m+'分':'')+s%60+'秒'};
 const at=t=>new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
 let shown='';
 function update(){const now=Date.now();
  if(warnNow.length){if(!d.start){d.start=now;d.msg=texts.join('／');save()}}
  /* 開いた直後は、まだ確認できていないので終わりにしない */
  else if(d.start&&now-opened>30000&&servers.every(q=>(S[q.url]||{}).h)){d.log.unshift({s:d.start,e:now,msg:d.msg});d.log.length=Math.min(d.log.length,5);d.start=0;save()}
  const lines=[];
  if(d.start)lines.push('🔴 対応中の警報：'+dur(now-d.start)+' 経過（'+at(d.start)+'発生）',d.msg);
  if(d.log.length)d.log.forEach((r,i)=>lines.push((i?'':'✅ ')+at(r.s)+'発生 → 復旧まで '+dur(r.e-r.s),r.msg));
  if(!lines.length)lines.push('まだ緊急警報は出ていません');
  const text=lines.join('\n');if(text===shown||holding())return;shown=text;
  card.textContent='';const h=document.createElement('h2'),b=document.createElement('div');h.textContent='⏱ 警報から復旧までの時間';b.textContent=text;b.style.whiteSpace='pre-line';card.append(h,b)}
 update();setInterval(update,1000)})();
</script>
<script>
/* 音のオン・オフを覚える。開き直した直後は、ブラウザの決まりで1回タップするまで鳴らせない */
(()=>{const btn=$('snd');let on=!!ld('mon_snd',false),pending=false,starting=0;
 const label=()=>{btn.textContent=!on?'🔕 音と通知：オフ（タップでオン）':starting||audio&&audio.state==='running'?'🔔 音と通知：オン（タップでオフ）':'🔔 音と通知：オン（画面を1回タップすると鳴ります）'};
 function start(){if(!audio){audio=new(window.AudioContext||window.webkitAudioContext)();audio.onstatechange=label}
  if(audio.state!=='running')audio.resume().then(label,label)}
 addEventListener('pointerdown',e=>{if(e.target===btn)pending=on&&(!audio||audio.state!=='running')},true);
 for(const ev of ['touchend','click'])addEventListener(ev,()=>{if(on&&(!audio||audio.state!=='running'))start()},true);
 btn.onclick=()=>{clearTimeout(starting);starting=0;if(on&&!pending){on=false;if(audio){audio.onstatechange=null;audio.close();audio=null}}
   else{on=true;starting=setTimeout(()=>{starting=0;label()},800);start();try{window.Notification&&Notification.requestPermission()}catch(e){}}
  pending=false;sv('mon_snd',on);label()};
 if(on)start();label()})();
</script>
<div id="wsrc" hidden><div class="card"><h2>🌏 世界地図モニター</h2><canvas id="wmap" width="720" height="360" style="width:100%;background:#04101c;border-radius:10px"></canvas><small>位置はイメージです。線の色と速さが応答の状態です</small></div>
<div class="card"><h2>🏎 速度計</h2><canvas id="gauge" width="720" height="500" style="width:100%"></canvas></div>
<div class="card"><h2>🔮 使用量の予報</h2><div id="fc">確認中</div></div>
<div class="card"><h2>🗣 音声アナウンス</h2><button id="say">読み上げをためす</button><small>「音と通知」がオンの時に読み上げます</small></div></div>
<script>
(()=>{const src=$('wsrc');$('mlog').closest('.card').before(...src.children);src.remove();
/* 世界地図：大陸はおおまかな形（経度, 緯度） */
const land=['-165,65 -125,70 -80,72 -55,50 -75,40 -80,25 -97,17 -83,9 -105,20 -125,40 -135,58','-80,9 -50,0 -35,-7 -58,-38 -70,-55 -75,-20 -81,-5','-17,15 -10,35 32,31 43,11 51,11 35,-25 18,-35 9,4','-10,36 -10,58 25,71 100,77 180,68 142,54 122,38 120,22 105,9 95,18 80,8 68,24 48,30 35,36 25,38','113,-22 131,-12 145,-15 153,-28 140,-38 115,-34','-45,60 -55,82 -20,82 -22,70','131,31 141,36 142,45 136,37'].map(s=>s.split(' ').map(p=>p.split(',').map(Number)));
const xy=(lo,la)=>[(lo+180)*2,(90-la)*2],ME=xy(139,36),SPOT=[xy(-122,38),xy(8,50),xy(151,-33)];
const col=x=>!x||x.h===undefined?'#888':!x.h?'#ff3b30':x.ms>3000?'#ffd23f':'#2ecc71';
const val=[0,0,0,0];
function frame(ms){requestAnimationFrame(frame);if(document.hidden)return;
 const m=$('wmap');if(m.offsetParent){const g=m.getContext('2d');g.clearRect(0,0,720,360);g.fillStyle='#16405a';
  for(const p of land){g.beginPath();p.forEach((c,i)=>g[i?'lineTo':'moveTo'](...xy(...c)));g.fill()}
  servers.forEach((q,n)=>{const x=S[q.url],c=col(x),e=SPOT[n%SPOT.length],mid=[(ME[0]+e[0])/2,Math.min(ME[1],e[1])-70];
   const at=t=>[0,1].map(i=>(1-t)*(1-t)*ME[i]+2*t*(1-t)*mid[i]+t*t*e[i]);
   g.strokeStyle=c;g.globalAlpha=.4;g.lineWidth=2;g.beginPath();g.moveTo(...ME);g.quadraticCurveTo(...mid,...e);g.stroke();g.globalAlpha=1;g.fillStyle=c;
   if(x&&x.h){const t=ms/(900+Math.min(x.ms,3000)*2)%1;for(let k=0;k<8;k++){g.globalAlpha=1-k/8;g.beginPath();g.arc(...at(Math.max(0,t-k*.02)),6-k*.5,0,7);g.fill()}g.globalAlpha=1}
   g.beginPath();g.arc(...e,x&&!x.h?7+Math.sin(ms/200)*3:6,0,7);g.fill();g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('サーバー'+(n+1),e[0],e[1]+22)});
  g.fillStyle='#fff';g.beginPath();g.arc(...ME,6,0,7);g.fill();g.font='14px sans-serif';g.textAlign='center';g.fillText('この端末',ME[0],ME[1]+22)}
 const c=$('gauge');if(c.offsetParent){const g=c.getContext('2d');g.clearRect(0,0,720,500);
  const x=S[(servers[0]||{}).url],y=S[(servers[1]||{}).url],cf=G.cf,on=G.ccu&&G.ccu.cur;
  [['応答 サーバー1',x&&x.h?x.ms:null,1000,'ms'],['応答 サーバー2',y&&y.h?y.ms:null,1000,'ms'],['オンライン',on!=null?on:null,50,'人'],['通信の使用量',cf&&cf.limit?Math.round(cf.total/cf.limit*100):null,100,'%']].forEach(([name,v,max,unit],i)=>{
   val[i]+=(Math.min(v||0,max)/max-val[i])*.08;const cx=180+i%2*360,cy=140+Math.floor(i/2)*250,A=Math.PI*.75,B=Math.PI*1.5;g.lineWidth=16;
   [['#2ecc71',0,.6],['#ffd23f',.6,.8],['#ff3b30',.8,1]].forEach(([k,a,b])=>{g.strokeStyle=k;g.beginPath();g.arc(cx,cy,92,A+B*a,A+B*b);g.stroke()});
   const an=A+B*val[i];g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(an)*78,cy+Math.sin(an)*78);g.stroke();
   g.fillStyle='#fff';g.textAlign='center';g.beginPath();g.arc(cx,cy,9,0,7);g.fill();g.font='bold 30px sans-serif';g.fillText(v==null?'−':v+unit,cx,cy+62);g.font='18px sans-serif';g.fillText(name,cx,cy+96)})}}
requestAnimationFrame(frame);
/* 使用量の予報：直近の増え方（5分未満なら朝9時からの平均）で計算する */
let hist2=[];
function forecast(){const cf=G.cf,el=$('fc');if(!cf||!cf.limit){el.textContent='ADMIN_KEYで接続すると予報が出ます';return}
 const now=Date.now(),reset=Math.floor(now/864e5)*864e5;
 if(hist2.length&&(cf.total<hist2[hist2.length-1].v||hist2[0].t<reset))hist2=[];
 hist2.push({t:now,v:cf.total});while(now-hist2[0].t>36e5)hist2.shift();
 const a=hist2[0],recent=now-a.t>=3e5,rate=recent?(cf.total-a.v)/(now-a.t):cf.total/Math.max(now-reset,6e4);
 const hit=now+(cf.limit-cf.total)/rate,end=reset+864e5,pct=Math.round((cf.total+rate*(end-now))/cf.limit*100);
 const msg=cf.total>=cf.limit?'⛔ 無料枠を使い切っています（朝9時に戻ります）':rate>0&&hit<end?'☔ このままだと '+new Date(hit).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'})+' ごろに無料枠が切れそうです':'☀️ 朝9時まで持ちそうです（予想 約'+pct+'%）';
 const t=msg+'\n'+(recent?'直近の増え方':'朝9時からの平均')+'で計算';if(el.textContent!==t&&!holding()){el.style.whiteSpace='pre-line';el.textContent=t}}
setInterval(forecast,5000);
/* 音声アナウンス */
const speak=t=>{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';speechSynthesis.speak(u)};
let primed=false,prev=new Map();
addEventListener('touchend',()=>{if(!primed&&window.speechSynthesis){primed=true;speechSynthesis.speak(new SpeechSynthesisUtterance(' '))}},true);
$('say').onclick=()=>speak(ld('mon_snd',false)?'テストです。サーバー1が停止しました':'音と通知がオフです');
setInterval(()=>{const now=new Map(warnNow.map((k,i)=>[k,texts[i]||'']));
 if(ld('mon_snd',false)){
  for(const [k,t] of now)if(!prev.has(k))speak(t.includes('応答していません')?t.replace('が応答していません','が停止しました'):'警報。'+t);
  for(const [k,t] of prev)if(!now.has(k)){const m=/サーバー\d/.exec(t);if(!m)speak('警報が解消しました');else if((S[(servers[m[0].slice(-1)-1]||{}).url]||{}).h)speak(m[0]+'が復旧しました')}}
 prev=now},1000)})();
</script>
<style>.tab.active{display:flex;flex-direction:column}#lv{display:none;font-weight:bold}#net div{padding:10px;border-radius:10px;border:2px solid #888;text-align:center}#net p{margin:0;text-align:center}.ord{display:flex;gap:6px;align-items:center;margin:4px 0}.ord span{flex:1}.ord button{width:auto;margin:0;padding:8px 12px}</style>
<div id="xsrc" hidden>
<div class="card"><h2>⏪ タイムライン再生</h2><input id="tlr" type="range" min="0" max="0" value="0" style="width:100%"><div id="tlv" style="white-space:pre-line">記録中</div></div>
<div class="card"><h2>🩻 サーバー健康診断書</h2><div id="kd" style="white-space:pre-line">記録中</div></div>
<div class="card"><h2>📈 応答時間の地震計</h2><canvas id="seis" width="720" height="200" style="width:100%;background:#f4efe0;border-radius:10px"></canvas></div>
<div class="card"><h2>🔌 通信の回線図</h2><div id="net"></div></div></div>
<script>
(()=>{const src=$('xsrc');$('mlog').closest('.card').before(...src.children);src.remove();
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const txt=(id,t)=>{const e=$(id);if(e.textContent!==t&&!holding())e.textContent=t};
/* 警報レベル：3だけが全画面の緊急警報。1と2は帯と短い音 */
const level=t=>/応答していません|停止|使い切/.test(t)?3:/8\d%|9\d%|エラー|不調|失敗/.test(t)?2:1;
const lv=document.createElement('div');lv.className='card';lv.id='lv';$('rec').before(lv);
const beeped=new Set();
const _flashLv=flash;flash=function(){const low=warnNow.filter((k,i)=>level(texts[i]||'')<3&&!seen.has(k));low.forEach(k=>seen.add(k));try{_flashLv()}finally{low.forEach(k=>seen.delete(k))}};
function lvUpdate(){const list=warnNow.map((k,i)=>({k,t:texts[i]||'',l:level(texts[i]||'')})),max=Math.max(0,...list.map(x=>x.l));
 lv.style.display=max?'block':'none';if(max){lv.style.background=['','#6b5a00','#8a3d00','#900'][max];txt('lv',['','🟡 レベル1 注意','🟠 レベル2 警戒','🔴 レベル3 緊急'][max]+'：'+list.filter(x=>x.l===max).map(x=>x.t).join('／'))}
 for(const x of list)if(x.l<3&&!beeped.has(x.k)){beeped.add(x.k);if(audio)for(let n=0;n<x.l;n++){const t=audio.currentTime+n*.25,o=audio.createOscillator(),g=audio.createGain();o.frequency.value=x.l===2?740:520;g.gain.value=.12;o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.18)}}
 for(const k of beeped)if(!warnNow.includes(k))beeped.delete(k);return max}
/* 記録：30秒ごと、今日の分だけ */
const day=()=>new Date().toLocaleDateString('ja-JP');let R=get('mon_tl',{d:day(),a:[]}),last=0;
const msOf=q=>{const x=S[q.url];return !x||x.h===undefined?null:x.h?x.ms:-1};
function record(max){if(R.d!==day())R={d:day(),a:[]};const now=Date.now(),m=servers.map(msOf);if(now-last<3e4||m.includes(null))return;last=now;
 const end=+$('tlr').value>=+$('tlr').max;R.a.push({t:now,m,l:max,c:G.ccu&&G.ccu.cur});R.a=R.a.slice(-2880);put('mon_tl',R);$('tlr').max=R.a.length-1;if(end)$('tlr').value=R.a.length-1;show();report()}
const fm=v=>v<0?'応答なし':v+'ms';
function show(){const r=R.a[+$('tlr').value];if(!r)return;$('tlv').textContent=new Date(r.t).toLocaleTimeString('ja-JP')+'\n'+r.m.map((v,i)=>'サーバー'+(i+1)+'：'+fm(v)).join('\n')+'\n警報レベル：'+(r.l||'なし')+'　オンライン：'+(r.c==null?'−':r.c+'人')}
function report(){if(!R.a.length)return;const n=servers.map((q,i)=>{const v=R.a.map(r=>r.m[i]).filter(v=>v!=null),ok=v.filter(v=>v>=0),up=ok.length/v.length*100,avg=ok.length?Math.round(ok.reduce((a,b)=>a+b,0)/ok.length):0,slow=ok.filter(v=>v>1000).length/v.length*100;
  const score=Math.max(0,Math.round(100-(100-up)*5-slow-Math.max(0,avg-300)/20)),g=score>=90?'A判定':score>=75?'B判定':score>=50?'C判定':'要注意';
  return 'サーバー'+(i+1)+'：'+g+'（'+score+'点）\n稼働率 '+up.toFixed(1)+'%　平均 '+avg+'ms\n'+(up<99?'応答がない時がありました':avg>500?'応答が遅めです':'気になる点はありません')});
 $('kd').textContent=n.join('\n\n')+'\n\nこのページを開いていた間の今日の記録（'+R.a.length+'回）で判定'}
$('tlr').oninput=show;if(R.a.length){$('tlr').max=$('tlr').value=R.a.length-1;show();report()}
/* 地震計：平均との差を大きく揺らす */
const sq=[];let base=null;
function seis(){const x=msOf(servers[0]||{});if(x!=null){base=base==null?Math.max(x,0):x<0?base:base*.95+x*.05;sq.push(x<0?null:(x-base)/Math.max(base,30));if(sq.length>240)sq.shift()}
 const c=$('seis');if(!c.offsetParent)return;const g=c.getContext('2d');g.clearRect(0,0,720,200);g.strokeStyle='#d8cdb0';g.lineWidth=1;for(let y=20;y<200;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(720,y);g.stroke()}
 sq.forEach((v,i)=>{if(!i)return;const X=720-(sq.length-i)*3,Y=d=>d==null?100:100-Math.max(-1,Math.min(1,d))*85+(Math.random()-.5)*3;g.strokeStyle=v==null?'#d00':'#222';g.lineWidth=2;g.beginPath();g.moveTo(X-3,Y(sq[i-1]));g.lineTo(X,Y(v));g.stroke()});
 g.fillStyle='#555';g.font='16px sans-serif';g.fillText('サーバー1（赤は応答なし）',10,18)}
/* 回線図 */
let netKey='';
function net(){const on=navigator.onLine!==false,ok=servers.map(q=>msOf(q)),any=ok.some(v=>v>=0&&v!=null);
 const nodes=[['📱 この端末',on?1:0],['🌐 インターネット',!on?2:any?1:2],['☁️ Cloudflare',any?1:2],...ok.map((v,i)=>['🖥 サーバー'+(i+1),v==null?2:v<0?0:1]),['🗄 データベース',any&&G.ccu?1:2]];
 const k=JSON.stringify(nodes);if(k===netKey)return;netKey=k;$('net').textContent='';
 nodes.forEach(([n,s],i)=>{if(i){const p=document.createElement('p');p.textContent='│';$('net').append(p)}const d=document.createElement('div');d.textContent=n+['　✖ 切れています','　✔ 正常','　？ 確認できません'][s];d.style.borderColor=['#ff3b30','#2ecc71','#888'][s];$('net').append(d)})}
setInterval(()=>{const m=lvUpdate();record(m);seis();net()},1000);
/* 並べ替え・非表示：見出しで覚える */
let cfg=get('mon_cards',{});
const key=c=>{const h=c.querySelector('h2');return h?h.textContent.replace(/（.*|[0-9.,%:]+|▼|▸/g,'').trim():''};
const cards=tab=>[...tab.children].filter(c=>c.classList.contains('card')&&key(c));
function apply(){document.querySelectorAll('.tab').forEach(tab=>cards(tab).forEach((c,i)=>{const s=cfg[key(c)]||{},o=String(s.o??i);if(c.style.order!==o)c.style.order=o;setCss(c,'display',s.h?'none':'');
  if(c.nextElementSibling===ecgSp){ecgSp.style.order=o;setCss(ecgSp,'display',s.h?'none':'')}}));placeEcg()}
const btn=document.createElement('button'),pane=document.createElement('div');btn.textContent='🧩 このタブの並べ替え';pane.className='card';pane.style.display='none';document.querySelector('.tabnav').after(btn,pane);
function panel(){pane.textContent='';const tab=document.querySelector('.tab.active');const list=cards(tab).sort((a,b)=>a.style.order-b.style.order);
 list.forEach((c,i)=>{const row=document.createElement('div'),s=document.createElement('span'),k=key(c);row.className='ord';s.textContent=k;row.append(s);
  const add=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{list.forEach((x,j)=>cfg[key(x)]=Object.assign({},cfg[key(x)],{o:j}));fn();put('mon_cards',cfg);apply();panel()};row.append(b)};
  const swap=j=>{if(j<0||j>=list.length)return;const a=cfg[k].o;cfg[k].o=cfg[key(list[j])].o;cfg[key(list[j])].o=a};
  add('↑',()=>swap(i-1));add('↓',()=>swap(i+1));add(cfg[k]&&cfg[k].h?'🚫 非表示':'👁 表示',()=>cfg[k].h=!cfg[k].h);pane.append(row)})}
btn.onclick=()=>{const o=pane.style.display==='none';pane.style.display=o?'block':'none';if(o)panel()};
document.querySelector('.tabnav').addEventListener('click',()=>{apply();if(pane.style.display!=='none')panel()});
const _drawOrd=draw;draw=function(){if(holding())return;const r=_drawOrd.apply(this,arguments);apply();return r};apply()})();
</script>
<div id="ysrc" hidden>
<div class="card"><h2>🚥 交通量の流れ</h2><canvas id="flow" width="720" height="220" style="width:100%;background:#04101c;border-radius:10px"></canvas><small id="flowt"></small></div>
<div class="card"><h2>🕛 ヒートマップ時計</h2><canvas id="heat" width="600" height="600" style="display:block;width:100%;max-width:340px;margin:0 auto"></canvas><small>サーバー1の時間ごとの平均応答。緑は速い、赤は遅い、紫は応答なしあり、灰色は記録なし（このページで見た分を積み重ねます）</small></div></div>
<script>
(()=>{const src=$('ysrc');$('mlog').closest('.card').before(...src.children);src.remove();
/* 交通量：通信の多さに合わせて粒を流す */
let dots=[],prev=0,acc=0;
function flow(ms){requestAnimationFrame(flow);const dt=Math.min(.1,(ms-prev)/1000);prev=ms;const c=$('flow');if(document.hidden||!c.offsetParent)return;
 const cf=G.cf,el=Date.now()%864e5,rate=cf&&cf.total?cf.total/Math.max(el/1000,60):null;
 const t=rate==null?'通信量が分からないため、少しだけ流しています（ADMIN_KEYで実際の量になります）':'今日の平均 1秒あたり約'+rate.toFixed(1)+'回（粒の多さの目安）';if($('flowt').textContent!==t&&!holding())$('flowt').textContent=t;
 const up=servers.map((q,i)=>i).filter(i=>(S[servers[i].url]||{}).h),lanes=servers.length;
 acc+=dt*(rate==null?1.5:Math.max(.5,Math.min(40,rate*4)));
 while(acc>=1){acc--;if(up.length)dots.push({n:up[Math.random()*up.length|0],x:90,v:180+Math.random()*120,y:(Math.random()-.5)*30})}
 const g=c.getContext('2d'),ly=n=>220/(lanes+1)*(n+1);g.clearRect(0,0,720,220);g.font='bold 18px sans-serif';g.textAlign='center';
 servers.forEach((q,n)=>{const x=S[q.url],col=x&&x.h?'#2ecc71':x&&x.h===null?'#ff3b30':'#888';g.fillStyle='#10283a';g.fillRect(90,ly(n)-22,520,44);g.fillStyle=col;g.fillText('サーバー'+(n+1),665,ly(n)+6)});
 g.fillStyle='#fff';g.fillText('利用者',45,116);
 dots=dots.filter(d=>{d.x+=d.v*dt;g.fillStyle='#5ad1ff';g.beginPath();g.arc(d.x,ly(d.n)+d.y,4,0,7);g.fill();return d.x<610})}
requestAnimationFrame(flow);
/* ヒートマップ時計 */
let H;try{H=JSON.parse(localStorage.getItem('mon_heat'))}catch(e){}
if(!H||H.length!==24)H=Array.from({length:24},()=>({s:0,n:0,f:0}));
function sample(){const x=S[(servers[0]||{}).url];if(!x||x.h===undefined)return;const h=H[new Date().getHours()];if(x.h){h.s+=x.ms;h.n++}else h.f++;try{localStorage.setItem('mon_heat',JSON.stringify(H))}catch(e){}}
/* サーバーが毎分残した記録（閉じていた間の分も）から、直近24時間を作る。読み込みは5分に1回まで */
let SH=null,shAt=0;
async function load(){if(Date.now()-shAt<3e5)return;shAt=Date.now();const r=await get(DEF,'/uptime?full=1'),rows=(r.j&&r.j.rows)||[],since=Math.floor(Date.now()/36e5)*36e5-23*36e5;
 const use=rows.filter(x=>x[0]*6e4>=since);if(!use.some(x=>x[2]>0)){SH=null;return}
 SH=Array.from({length:24},()=>({s:0,n:0,f:0}));for(const x of use){const h=SH[new Date(x[0]*6e4).getHours()];if(x[2]>0){h.s+=x[2];h.n++}else h.f++}}
function heat(){const c=$('heat');if(!c.offsetParent)return;load();const D24=SH||H;
 const note=SH?'サーバーが毎分残した直近24時間の記録です（このサイトを閉じていた間の分も入ります）。応答時間はサーバー側で測った値で、この端末で測る時間とは違います':'サーバーの記録が読めないため、このページで見た分だけを表示しています';const nt=c.parentElement.querySelector('small');if(nt.textContent!==note&&!holding())nt.textContent=note+'。緑は速い、赤は遅い、紫は応答なしあり、灰色は記録なし';const g=c.getContext('2d'),now=new Date().getHours();g.clearRect(0,0,600,600);g.textAlign='center';
 D24.forEach((h,i)=>{const a=i/24*Math.PI*2-Math.PI/2,b=a+Math.PI/12,avg=h.n?h.s/h.n:0;
  g.fillStyle=h.f?'#9b30d9':!h.n?'#3a3f4d':'hsl('+Math.round(130-130*Math.min(1,Math.max(0,(avg-50)/950)))+',75%,48%)';
  g.beginPath();g.arc(300,300,250,a+.008,b-.008);g.arc(300,300,130,b-.008,a+.008,true);g.fill();
  if(i===now){g.strokeStyle='#fff';g.lineWidth=5;g.stroke()}
  g.fillStyle='#ddd';g.font='20px sans-serif';const m=(a+b)/2;g.fillText(i,300+Math.cos(m)*275,307+Math.sin(m)*275)});
 const h=D24[now];g.fillStyle='#fff';g.font='bold 40px sans-serif';g.fillText(now+'時台',300,290);g.font='28px sans-serif';g.fillText(h.n?'平均 '+Math.round(h.s/h.n)+'ms':'記録なし',300,335)}
setInterval(sample,30000);setTimeout(sample,4000);setInterval(heat,1000)})();
</script>
<div id="zsrc" hidden><div class="card"><h2>🧯 故障訓練</h2><button id="drill">訓練を始める</button><div id="drillr"></div><small>本物のサーバーは止まりません。警報の画面と音だけを練習します</small></div></div>
<style>#dstop{display:none;position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:11;background:#fff;color:#900;font:900 20px sans-serif;width:auto;border:4px solid #ffd400}</style>
<button id="dstop">【訓練】終了する</button>
<script>
(()=>{const src=$('zsrc');$('mlog').closest('.card').before(...src.children);src.remove();
let from=0,limit=0;
const say=t=>{if(ld('mon_snd',false)&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';speechSynthesis.speak(u)}};
const _flashD=flash;flash=function(){_flashD();if(from)$('emgt').textContent='【訓練】本物ではありません\nサーバー1が応答していません'};
function stop(real){if(!from)return;const s=Math.round((Date.now()-from)/1000);from=0;clearTimeout(limit);testing=false;$('dstop').style.display='none';flash();
 $('drillr').textContent=real?'本物の警報が出たので、訓練を中止しました':'前回の訓練：終了するまで '+s+'秒';if(!real)say('訓練を終了します')}
$('drill').onclick=()=>{if(warnNow.length){$('drillr').textContent='いま警報が出ているので、訓練は始められません';return}
 from=Date.now();testing=true;$('dstop').style.display='block';flash();say('これは訓練です。サーバー1が停止しました');limit=setTimeout(()=>stop(false),60000)};
$('dstop').onclick=()=>stop(false);
setInterval(()=>{if(from&&warnNow.length)stop(true)},500)})();
</script>
<style>#lamps{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}#lamps div{padding:14px 6px;text-align:center;border-radius:10px;font-size:13px;background:#10241a;color:#5a8f70;border:2px solid #1d3b2a;white-space:pre-line}#lamps .ng{background:#ff3b30;color:#fff;border-color:#fff;box-shadow:0 0 18px #ff3b30;animation:fl2 1s ease-in-out infinite}#lamps .warn{background:#ffd23f;color:#222;border-color:#fff;box-shadow:0 0 14px #ffd23f}#lamps .na{background:#2a2e3a;color:#999;border-color:#444}@keyframes fl2{50%{opacity:.55}}.rt{margin:8px 0;font-size:13px}.rt i{display:block;height:12px;border-radius:6px}</style>
<div id="rsrc" hidden><div class="card"><h2>🚨 非常ランプ盤</h2><div id="lamps"></div><small>異常がある所だけ光ります。灰色は確認できないものです</small></div>
<div class="card"><h2>⏱ 経路ごとの時間</h2><button id="rtb">サーバー1の窓口を調べる</button><div id="rtr"></div><small>押した時だけ、各窓口に1回ずつ通信します</small></div></div>
<script>
(()=>{const src=$('rsrc');$('mlog').closest('.card').before(...src.children);src.remove();
let key='';
function lamps(){const list=[['📱 端末の回線',navigator.onLine===false?'ng':'ok']];
 servers.forEach((q,n)=>{const x=S[q.url],name='サーバー'+(n+1);
  list.push([name+' 応答',!x||x.h===undefined?'na':x.h?'ok':'ng'],[name+' 速度',!x||!x.h?'na':x.ms>3000?'warn':'ok'])});
 const cf=G.cf,p=cf&&cf.limit?cf.total/cf.limit:null;list.push(['📶 通信の枠',p==null?'na':p>=1?'ng':p>=.8?'warn':'ok'],['🗄 データベース',G.ccu?'ok':'na'],['⚠️ 警報',warnNow.length?'ng':'ok']);
 const k=JSON.stringify(list);if(k===key||holding())return;key=k;$('lamps').textContent='';
 for(const [n,s] of list){const d=document.createElement('div');d.className=s;d.textContent=n+'\n'+{ok:'正常',warn:'注意',ng:'異常',na:'不明'}[s];$('lamps').append(d)}}
setInterval(lamps,1000);lamps();
const ROUTES=[['/health','生存確認'],['/rec','運営の記録・メンテ状態'],['/rot','ステージの時計'],['/shop/today','ショップ'],['/flags','機能の設定'],['/announce','お知らせ'],['/board','掲示板'],['/live','人数と人気']];
$('rtb').onclick=async()=>{const b=$('rtb'),out=$('rtr');b.disabled=true;out.textContent='';const res=[];
 try{for(const [path,name] of ROUTES){b.textContent='調べています… '+name;const r=await get0(servers[0].url,path);res.push({path,name,s:r.s,ms:r.ms})}
  const max=Math.max(100,...res.map(r=>r.ms));
  for(const r of res.sort((a,b)=>b.ms-a.ms)){const ok=r.s>=200&&r.s<300,d=document.createElement('div'),bar=document.createElement('i');d.className='rt';
   d.textContent=r.name+'（'+r.path+'）　'+(ok?r.ms+'ms':r.s?'エラー '+r.s:'応答なし');bar.style.width=(ok?Math.max(2,r.ms/max*100):100)+'%';bar.style.background=!ok?'#ff3b30':r.ms>3000?'#ffd23f':'#2ecc71';d.append(bar);out.append(d)}
 }finally{b.disabled=false;b.textContent='もう一度調べる（'+new Date().toLocaleTimeString('ja-JP')+'に確認）'}}})();
</script>
<div id="ksrc" hidden><div class="card"><h2>🎖 監視員の称号</h2><div id="kt" style="font-size:28px;font-weight:bold;text-align:center"></div><progress id="kp" max="1" value="0" style="width:100%;height:16px"></progress><div id="ki" style="white-space:pre-line"></div></div></div>
<script>
(()=>{const src=$('ksrc');$('mlog').closest('.card').before(...src.children);src.remove();
const RANKS=[[0,'🔰 見習い'],[5,'🥉 当番'],[15,'🥈 監視員'],[40,'🥇 熟練監視員'],[100,'🏆 主任']];
let d={days:[],n:0,open:false,rank:0};try{d=Object.assign(d,JSON.parse(localStorage.getItem('mon_rank'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('mon_rank',JSON.stringify(d))}catch(e){}};
const opened=Date.now();
function update(){const day=new Date().toLocaleDateString('ja-JP');if(!d.days.includes(day)){d.days.push(day);d.days=d.days.slice(-1000);d.total=(d.total||0)+1;save()}
 /* 警報は、出てから原因がなくなった時に1件と数える（訓練は数えない） */
 if(warnNow.length){if(!d.open){d.open=true;save()}}
 else if(d.open&&Date.now()-opened>30000&&servers.every(q=>(S[q.url]||{}).h)){d.open=false;d.n++;save()}
 const pt=(d.total||0)+d.n*2;let i=0;RANKS.forEach((r,k)=>{if(pt>=r[0])i=k});const nx=RANKS[i+1];
 if(i>d.rank){d.rank=i;save();const t=document.createElement('div');t.textContent='🎉 昇格しました：'+RANKS[i][1];t.style.cssText='position:fixed;left:16px;right:16px;top:calc(60px + env(safe-area-inset-top));z-index:8;background:#ff7a1a;color:#fff;font-weight:bold;text-align:center;padding:14px;border-radius:12px';document.body.append(t);setTimeout(()=>t.remove(),5000)}
 if(holding())return;const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
 set('kt',RANKS[i][1]);$('kp').value=nx?(pt-RANKS[i][0])/(nx[0]-RANKS[i][0]):1;
 set('ki',(nx?'次の「'+nx[1]+'」まで、あと'+(nx[0]-pt)+'ポイント':'最高の肩書きです')+'\n監視した日数：'+(d.total||0)+'日　対応した警報：'+d.n+'件\n合計 '+pt+'ポイント（1日で1点、警報1件で2点）')}
update();setInterval(update,1000)})();
</script>
<div id="msrc" hidden><div class="card"><h2>🐣 サーバーのペット</h2><canvas id="pet" width="600" height="360" style="width:100%;background:#10182a;border-radius:10px"></canvas><div id="pett" style="text-align:center"></div></div>
<div class="card"><h2>🚀 宇宙船の操縦室</h2><canvas id="ship" width="720" height="420" style="width:100%;background:#000;border-radius:10px"></canvas></div></div>
<script>
(()=>{const src=$('msrc');$('mlog').closest('.card').before(...src.children);src.remove();
let P;try{P=JSON.parse(localStorage.getItem('mon_pet'))}catch(e){}P=P&&P.since?P:{since:Date.now()};
const save=()=>{try{localStorage.setItem('mon_pet',JSON.stringify(P))}catch(e){}};save();
function state(){const v=servers.map(q=>S[q.url]);if(v.some(x=>x&&x.h===null&&x.fail>=3))return 'down';if(v.some(x=>!x||x.h===undefined))return 'wait';return v.some(x=>x.h&&x.ms>3000)?'slow':'ok'}
/* 成長：無事故の日数で大きくなる */
const GROW=[[0,'ひよこ',60],[1,'こども',75],[3,'わかもの',90],[7,'おとな',105],[30,'伝説',118]];
const stars=Array.from({length:70},()=>({a:Math.random()*7,d:Math.random()}));let prev=0,power=0;
function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.1,(ms-prev)/1000);prev=ms;if(document.hidden)return;const st=state();
 if(st==='down'){P.since=Date.now();save()}
 const c=$('pet');if(c.offsetParent){const g=c.getContext('2d'),days=(Date.now()-P.since)/864e5;let gr=GROW[0];for(const x of GROW)if(days>=x[0])gr=x;
  const r=gr[2],down=st==='down',hop=st==='ok'?Math.abs(Math.sin(ms/350))*40:0,x=300+(st==='ok'?Math.sin(ms/1400)*110:0),y=320-r-hop;
  g.clearRect(0,0,600,360);g.fillStyle='#23344f';g.fillRect(0,320,600,40);g.save();g.translate(x,down?320-r*.6:y);if(down)g.rotate(Math.PI/2);
  g.fillStyle=down?'#8a8f9c':st==='slow'?'#f0b35a':'#ffdc4a';g.beginPath();g.arc(0,0,r,0,7);g.fill();
  if(gr[0]>=30){g.fillStyle='#ff5a8a';g.beginPath();g.moveTo(-35,-r+8);g.lineTo(-20,-r-35);g.lineTo(0,-r-5);g.lineTo(20,-r-35);g.lineTo(35,-r+8);g.fill()}
  g.strokeStyle=g.fillStyle='#222';g.lineWidth=6;
  for(const s of [-1,1]){const ex=s*r*.35,ey=-r*.2;g.beginPath();if(down){g.moveTo(ex-9,ey-9);g.lineTo(ex+9,ey+9);g.moveTo(ex+9,ey-9);g.lineTo(ex-9,ey+9);g.stroke()}else{g.arc(ex,ey,ms%3000<150?2:8,0,7);g.fill()}}
  g.beginPath();if(st==='ok')g.arc(0,r*.15,r*.3,.2,Math.PI-.2);else g.arc(0,r*.55,r*.25,Math.PI+.3,-.3);g.stroke();
  if(st==='slow'){g.fillStyle='#6cc8ff';g.beginPath();g.arc(r*.8,-r*.45+(ms/8%30),9,0,7);g.fill()}g.restore();
  const t=gr[1]+'　'+{ok:'元気です！',slow:'汗をかいています…',down:'倒れています。サーバーを確認してください',wait:'様子を見ています'}[st]+'（無事故 '+Math.floor(days)+'日'+Math.floor(days*24%24)+'時間）';if($('pett').textContent!==t&&!holding())$('pett').textContent=t}
 const s=$('ship');if(s.offsetParent){const g=s.getContext('2d'),x0=S[(servers[0]||{}).url],ms1=x0&&x0.h?x0.ms:null,target=ms1==null?0:Math.max(5,100-Math.log(Math.max(ms1,20)/20)/Math.log(150)*100);power+=(target-power)*.04;
  const bad=st==='down';g.clearRect(0,0,720,420);g.fillStyle='#fff';
  for(const p of stars){p.d+=dt*power/120*(p.d+.1);if(p.d>1){p.d=.03;p.a=Math.random()*7}g.globalAlpha=p.d;g.fillRect(360+Math.cos(p.a)*p.d*420,140+Math.sin(p.a)*p.d*260,1+p.d*3,1+p.d*3)}g.globalAlpha=1;
  g.fillStyle=bad&&Math.floor(ms/500)%2?'#4a0b0b':'#141c2b';g.fillRect(0,270,720,150);g.strokeStyle='#3d5a80';g.lineWidth=6;g.strokeRect(3,3,714,414);
  g.textAlign='left';g.font='bold 22px sans-serif';g.fillStyle='#8fd3ff';g.fillText('エンジン出力 '+Math.round(power)+'%',30,310);g.fillStyle='#222c40';g.fillRect(30,325,300,22);g.fillStyle=power>60?'#2ecc71':power>30?'#ffd23f':'#ff3b30';g.fillRect(30,325,power*3,22);
  g.fillStyle='#8fd3ff';g.fillText('乗組員 '+(G.ccu&&G.ccu.cur!=null?G.ccu.cur+'人':'不明'),30,390);
  g.fillStyle=bad?'#ff3b30':st==='slow'?'#ffd23f':st==='wait'?'#888':'#2ecc71';g.textAlign='center';g.font='bold 30px sans-serif';g.fillText({ok:'全システム正常',slow:'推力が低下しています',down:'⚠ 船体に異常 ⚠',wait:'システム起動中'}[st],530,355)}}
requestAnimationFrame(frame)})();
</script>
<div id="dsrc" hidden><div class="card"><h2>🧰 監視サイトの自己診断</h2><button id="selfb">今すぐ診断する</button><div id="selfr" style="white-space:pre-line"></div></div></div>
<div id="selfw" style="display:none;position:fixed;left:12px;right:12px;top:calc(8px + env(safe-area-inset-top));z-index:7;background:#ffd23f;color:#222;font-weight:bold;text-align:center;padding:8px;border-radius:10px"></div>
<script>
(()=>{const src=$('dsrc');$('bopen').closest('.card').after(...src.children);src.remove();
const opened=Date.now(),since={};let okH=0,okD=0;
/* 途中で握りつぶされるエラーも記録する */
const watch=(name,f,done)=>function(){const fail=e=>{__note(name+'：'+(e&&e.message||e));throw e};try{const r=f.apply(this,arguments);if(r&&r.then)return r.then(v=>{done&&done();return v},fail);done&&done();return r}catch(e){fail(e)}};
health=watch('サーバーの確認',health,()=>okH=Date.now());draw=watch('画面の更新',draw,()=>okD=Date.now());flash=watch('緊急警報',flash);
const PARTS={ecg:'心電図',rec:'復旧時間',lamps:'非常ランプ盤',radar:'レーダー',wmap:'世界地図',gauge:'速度計',flow:'交通量',heat:'ヒートマップ時計',pet:'ペット',ship:'操縦室',seis:'地震計',net:'回線図',mlog:'ログ',tlr:'タイムライン',kd:'健康診断書',kt:'称号',fc:'使用量の予報',rtb:'経路の時間',drill:'故障訓練'};
const blank=c=>{try{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=64)if(d[i])return false;return true}catch(e){return false}};
function check(){const now=Date.now(),limit=Math.max(90000,(+$('iv').value||30)*3000),bad=[],good=[];
 const add=(ok,g,b)=>(ok?good:bad).push(ok?g:b);
 if(now-opened>limit){add(now-okH<limit,'サーバーの確認は動いています','サーバーの確認が止まっています');add(now-okD<limit,'画面の更新は動いています','画面の更新が止まっています')}else good.push('開いた直後のため、動きはまだ判定していません');
 const gone=Object.keys(PARTS).filter(id=>!$(id));add(!gone.length,'カードはすべてあります','見つからないカード：'+gone.map(i=>PARTS[i]).join('、'));
 const white=Object.keys(PARTS).filter(id=>{const e=$(id);if(!(e&&e.tagName==='CANVAS'&&e.offsetParent&&blank(e))){delete since[id];return false}return now-(since[id]=since[id]||now)>=3000});add(!white.length,'表示中の絵は描けています','絵が描けていない：'+white.map(i=>PARTS[i]).join('、'));
 let st=false;try{localStorage.setItem('mon_self','1');st=localStorage.getItem('mon_self')==='1'}catch(e){}add(st,'この端末への保存はできます','この端末に保存できません');
 for(const e of __errs)bad.push('エラー（'+e.n+'回・最後 '+new Date(e.t).toLocaleTimeString('ja-JP')+'）：'+e.m);
 return {bad,good}}
function show(force){if(document.hidden)return;const r=check(),w=$('selfw');w.style.display=r.bad.length?'block':'none';w.textContent='🧰 監視サイトに不具合が '+r.bad.length+'件（モニタータブの自己診断）';
 const t=(r.bad.length?'⚠️ 不具合が '+r.bad.length+'件あります\n':'✅ 問題は見つかりません\n')+r.bad.map(x=>'❌ '+x).concat(r.good.map(x=>'✔ '+x)).join('\n');if((force===true||!holding())&&$('selfr').textContent!==t)$('selfr').textContent=t}
$('selfb').onclick=()=>show(true);$('selfw').onclick=()=>{moBtn.click();$('selfr').scrollIntoView({block:'center'})};
setInterval(show,10000);setTimeout(show,6000)})();
</script>
<div id="nsrc" hidden><div class="card"><h2>📡 端末の回線メーター</h2><div id="nv" style="font-size:28px;font-weight:bold;text-align:center">測定中</div><meter id="nm" min="0" max="100" low="40" high="70" optimum="100" value="0" style="width:100%;height:20px"></meter><div id="nj" style="white-space:pre-line"></div><button id="nb">今すぐ測る</button><small>サーバー以外の場所への往復時間です（ダウンロードの速さではありません）。60秒ごとに自動で測ります</small></div></div>
<script>
(()=>{const src=$('nsrc');$('mlog').closest('.card').before(...src.children);src.remove();
let busy=false;const hist=[];
async function once(url){const c=new AbortController(),tm=setTimeout(()=>c.abort(),8000),t=performance.now();try{await fetch(url+(url.includes('?')?'&':'?')+'n='+Date.now(),{mode:'no-cors',cache:'no-store',signal:c.signal});return performance.now()-t}catch(e){return null}finally{clearTimeout(tm)}}
async function measure(){if(busy||document.hidden)return;busy=true;$('nb').disabled=true;
 try{const all=[];for(let i=0;i<2;i++)for(const u of ['https://www.google.com/generate_204','https://cloudflare.com/cdn-cgi/trace']){const v=await once(u);if(v!=null)all.push(v)}
  all.sort((a,b)=>a-b);const net=all.length?Math.round(all[all.length>>1]):null;hist.push(net);if(hist.length>5)hist.shift();
  $('nv').textContent=net==null?'❌ つながりません':(net<150?'🟢 速い ':net<500?'🟡 ふつう ':'🔴 遅い ')+net+'ms';
  $('nm').value=net==null?0:Math.max(5,Math.round(100-Math.log(Math.max(net,30)/30)/Math.log(100)*100));
  const sv=servers.map((q,i)=>({i,x:S[q.url]})).filter(o=>o.x&&o.x.h!==undefined),down=sv.filter(o=>!o.x.h),slow=sv.filter(o=>o.x.h&&o.x.ms>1000),names=a=>a.map(o=>'サーバー'+(o.i+1)).join('と');
  const judge=net==null?'この端末の回線が原因かもしれません。Wi-Fiを確認してください':down.length?'回線はつながっています。'+names(down)+'側を確認してください':net>=500?'回線が遅いため、サーバーの応答も遅く見えることがあります':slow.length?'回線は正常で、'+names(slow)+'の応答が遅いです':'回線もサーバーも問題なさそうです';
  $('nj').textContent='👉 '+judge+'\n直近の測定：'+hist.map(v=>v==null?'×':v+'ms').join(' → ')+'\n確認 '+new Date().toLocaleTimeString('ja-JP')}
 finally{busy=false;$('nb').disabled=false}}
$('nb').onclick=measure;setTimeout(measure,3000);setInterval(measure,60000);addEventListener('online',measure);addEventListener('offline',measure)})();
</script>
<div id="swsrc" hidden><div class="card"><h2>🐢 応答を遅くするスイッチ（サーバー1・テスト用）</h2><div id="sws" style="font-size:20px;font-weight:bold;text-align:center">状態は未確認</div>
<label>遅さ <select id="swms"><option value="1000">1秒</option><option value="4000" selected>4秒（黄色になる）</option><option value="5000">5秒</option></select></label>
<label>時間 <select id="swmin"><option value="1">1分</option><option value="5" selected>5分</option><option value="10">10分</option></select></label>
<button id="swon">遅くする</button><button id="swoff">元に戻す</button><div id="swm"></div><small>遅くなるのは /health だけです。反映まで最大15秒ほどかかり、時間がすぎると自動で戻ります</small></div></div>
<script>
(()=>{const src=$('swsrc');$('mlog').closest('.card').before(...src.children);src.remove();
let st=null,skew=0,busy=false;
async function call(body){const key=$('k').value.trim();if(!key){$('swm').textContent='ADMIN_KEYを入れてください';return}if(busy)return;busy=true;$('swm').textContent='';
 try{const r=await fetch(servers[0].url+'/admin/delay',{method:body?'POST':'GET',cache:'no-store',headers:body?{'x-admin-key':key,'content-type':'application/json'}:{'x-admin-key':key},body:body&&JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error(r.status===404?'サーバー1に新しい index.js を入れてください':j.err||'エラー '+r.status);st=j;skew=j.now-Date.now();paint()}
 catch(e){$('swm').textContent='❌ '+e.message}finally{busy=false}}
function paint(){if(!st)return;const left=Math.ceil((st.until-Date.now()-skew)/1000);$('sws').textContent=st.ms&&left>0?'🐢 遅くしています：'+st.ms/1000+'秒（残り '+Math.floor(left/60)+'分'+left%60+'秒）':'✅ 通常の速さ'}
$('swon').onclick=()=>call({ms:+$('swms').value,min:+$('swmin').value});$('swoff').onclick=()=>call({ms:0});
moBtn.addEventListener('click',()=>{if($('k').value.trim())call()});setInterval(paint,1000)})();
</script>
<div id="rlsrc" hidden><div class="card"><h2>🔄 全員のゲームを再読み込み</h2><button id="rl1">試合が終わってから再読み込み</button><button id="rl2">試合中でもすぐ再読み込み</button><div id="rlm"></div><small>開いている人に、十数秒〜数十秒で届きます。裏に回している人は、戻った時に届きます。Ver69.1より前の画面には効きません</small></div></div>
<script>
(()=>{const src=$('rlsrc');$('mlog').closest('.card').before(...src.children);src.remove();
let armed=null,tm=0;
const reset=()=>{armed=null;$('rl1').textContent='試合が終わってから再読み込み';$('rl2').textContent='試合中でもすぐ再読み込み'};
async function send(now){const key=$('k').value.trim(),m=$('rlm');if(!key){m.textContent='ADMIN_KEYを入れてください';return}
 try{const r=await fetch(servers[0].url+'/admin/rec-reload',{method:'POST',headers:{'x-admin-key':key,'content-type':'application/json'},body:JSON.stringify({now})}),j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok)throw new Error(r.status===404?'サーバー1に新しい index.js を入れてください':j.err||'エラー '+r.status);m.textContent='✅ '+new Date().toLocaleTimeString('ja-JP')+' に合図を出しました'}catch(e){m.textContent='❌ '+e.message}}
for(const [id,now] of [['rl1',false],['rl2',true]])$(id).onclick=()=>{if(armed!==id){reset();armed=id;$(id).textContent='⚠️ もう一度押すと実行します';clearTimeout(tm);tm=setTimeout(reset,4000);return}reset();send(now)}})();
</script>
<div id="tgsrc" hidden><div class="card"><h2>🌊 グラフを動かすテスト（サーバー1）</h2><canvas id="tg" width="720" height="220" style="width:100%;background:#04101c;border-radius:10px"></canvas><div id="tgm" style="white-space:pre-line">テストを始めると、応答時間の線が動きます</div>
<label>負荷テストの回数 <select id="ldn"><option>50</option><option selected>100</option><option>200</option></select></label><button id="ldb">通信の負荷テストを始める</button>
<button id="wvb">応答の波を始める（2分）</button><button id="wvs">波を止める</button><small>負荷テストは回数ぶん、波は確認の通信ぶんだけ無料枠を使います。波にはADMIN_KEYが必要で、ゲーム側の生存確認も遅くなります</small></div></div>
<script>
(()=>{const src=$('tgsrc');$('mlog').closest('.card').before(...src.children);src.remove();
const pts=[];let loading=false,stop=false,waveEnd=0,waveT=0,lastLoad=0;
const msg=t=>$('tgm').textContent=t;
async function ping(){const t=performance.now();try{const r=await fetch(servers[0].url+'/health?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(10000)});pts.push(r.ok?Math.round(performance.now()-t):-1)}catch(e){pts.push(-1)}if(pts.length>100)pts.shift();draw2()}
function draw2(){const c=$('tg'),g=c.getContext('2d');g.clearRect(0,0,720,220);const max=Math.max(200,...pts);g.fillStyle='#8aa';g.font='16px sans-serif';g.fillText('最大 '+max+'ms',8,18);
 g.strokeStyle='#2ecc71';g.lineWidth=3;g.beginPath();pts.forEach((v,i)=>g[i?'lineTo':'moveTo'](720-(pts.length-i)*7.2,v<0?30:210-v/max*180));g.stroke();
 const v=pts[pts.length-1];if(v!=null){g.fillStyle=v<0?'#ff3b30':'#fff';g.beginPath();g.arc(712.8,v<0?30:210-v/max*180,6,0,7);g.fill()}}
/* 負荷テスト：同時に5件まで。前の回から60秒は空ける */
$('ldb').onclick=async()=>{if(loading){stop=true;return}if(Date.now()-lastLoad<6e4){msg('負荷テストは、前の回から60秒空けてください');return}
 const n=+$('ldn').value;let sent=0,done=0;loading=true;stop=false;$('ldb').textContent='負荷テストを止める';
 try{await Promise.all(Array.from({length:5},async()=>{while(sent<n&&!stop){sent++;await ping();done++;msg('送信中 '+done+' / '+n+'回')}}));
  const ok=pts.slice(-done).filter(v=>v>=0);msg((stop?'途中で止めました：':'終わりました：')+done+'回　成功 '+ok.length+'回'+(ok.length?'　平均 '+Math.round(ok.reduce((a,b)=>a+b,0)/ok.length)+'ms':''))}
 finally{loading=false;lastLoad=Date.now();$('ldb').textContent='通信の負荷テストを始める'}};
async function delay(body){const key=$('k').value.trim();if(!key)throw new Error('ADMIN_KEYを入れてください');
 const r=await fetch(servers[0].url+'/admin/delay',{method:'POST',headers:{'x-admin-key':key,'content-type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
 if(!r.ok||!j.ok)throw new Error(r.status===404?'サーバー1に新しい index.js を入れてください':j.err||'エラー '+r.status);return j}
const end=()=>{clearInterval(waveT);waveT=0;waveEnd=0};
$('wvb').onclick=async()=>{if(waveT)return;try{const j=await delay({ms:3000,min:2,wave:true});if(!j.wave)throw new Error('サーバー1の index.js が古いため、波になりません。「波を止める」を押して入れ替えてください');
  waveEnd=Date.now()+12e4;let busy=false;waveT=setInterval(async()=>{const left=Math.ceil((waveEnd-Date.now())/1000);if(left<=0){end();msg('波は終わりました');return}msg('🌊 波を出しています（残り '+left+'秒）');if(busy||loading||document.hidden)return;busy=true;try{await ping()}finally{busy=false}},2000)}
 catch(e){msg('❌ '+e.message)}};
$('wvs').onclick=async()=>{try{await delay({ms:0});end();msg('波を止めました（反映まで十数秒かかることがあります）')}catch(e){msg('❌ '+e.message)}};
draw2()})();
</script>
</body></html>

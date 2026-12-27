/* Gestão FC: mapa de calor e melhores momentos da partida ao vivo.
   pchMake (index.html) guarda por onde cada peça andou em cv.hm; aqui isso vira mapa. Os dois times são sempre mostrados atacando para a direita.
   Os lances (gols, defesas, bolas na trave e chutes para fora) ficam gravados como posições das peças, uns 10 KB cada, no banco MMDB do aparelho; o save não cresce.
   Só leitura do que o campo mostrou: não muda o resultado e não usa Math.random. */
'use strict';
const HM_W = 36, HM_H = 24;
let HMC = null, HMS = { s: 0, p: '' };   // HMC: canvas da partida aberta; HMS: o que está escolhido no mapa
const hmNew = () => ({ g: [new Float32Array(HM_W * HM_H), new Float32Array(HM_W * HM_H)], pl: new Map(), n: 0, seen: 0, last: 0, est: 0 });
function hmPut(h, p, ax, ay, w) {   // ax: 0 é o próprio gol, 1 o do adversário; ay: 0 é o lado esquerdo do ataque
  const x = Math.max(0, Math.min(HM_W - 1.001, ax * HM_W - .5)), y = Math.max(0, Math.min(HM_H - 1.001, ay * HM_H - .5)), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = p.s + '|' + (p.id != null ? p.id : p.no); let q = h.pl.get(k); if (!q) h.pl.set(k, q = { s: p.s, no: p.no, gk: p.gk, g: new Float32Array(HM_W * HM_H) }); if (p.nm) q.nm = p.nm;
  [[i, j, (1 - u) * (1 - v)], [i + 1, j, u * (1 - v)], [i, j + 1, (1 - u) * v], [i + 1, j + 1, u * v]].forEach(([a, b, f]) => { const e = b * HM_W + a; q.g[e] += w * f; if (!p.gk) h.g[p.s][e] += w * f; });
}
function hmAdd(h, L, D, hold) { L.forEach(p => { if (p.off) return; const r = D(p.s) > 0; hmPut(h, p, r ? p.x : 1 - p.x, r ? p.y : 1 - p.y, p === hold ? 2.5 : 1); }); h.n++; }
function hmFill(h, L, dur, D) {   // minutos pulados: cada um em volta do lugar dele na formação
  const m = Math.max(0, dur - h.seen), k = h.seen > 5 ? h.n / h.seen : 4; h.est = m; const gs = (a, b) => (esH(a, b) + esH(a, b + 1) + esH(a, b + 2) - 1.5) / 1.5;
  for (let i = 0; i < m; i++) L.forEach((p, j) => { if (p.off) return; const by = D(p.s) > 0 ? p.by : 1 - p.by, t = Math.sin(i * .9) * .13; if (p.gk) hmPut(h, p, .045 + gs(i, j) * .03, .5 + gs(i, j + 9) * .1, k); else for (let z = 0; z < 3; z++) hmPut(h, p, p.bx * .8 + .16 + t + gs(i * 3 + z, j) * .19, by + gs(i * 3 + z, j + 31) * .17, k / 3); }); h.seen = dur;
}
function hmDraw() {
  const cv = $('#hmc'), h = HMC && HMC.hm; if (!cv || !h) return; const W = cv.clientWidth || 320, H = Math.round(W * .58), z = Math.min(2, window.devicePixelRatio || 1); cv.width = W * z; cv.height = H * z; const c = cv.getContext('2d'); c.scale(z, z);
  c.fillStyle = '#123d25'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.025)'; for (let i = 0; i < 10; i += 2) c.fillRect(i * W / 10, 0, W / 10, H);
  const src = HMS.p && h.pl.get(HMS.p) ? h.pl.get(HMS.p).g : h.g[HMS.s]; let a = src; const bl = g => { const o = new Float32Array(g.length); for (let y = 0; y < HM_H; y++) for (let x = 0; x < HM_W; x++) { let t = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= HM_W || Y >= HM_H) continue; const f = i && j ? 1 : i || j ? 2 : 4; t += g[Y * HM_W + X] * f; n += f; } o[y * HM_W + x] = t / n; } return o; }; for (let i = 0; i < (HMS.p ? 3 : 2); i++) a = bl(a);
  const mx = Math.max(...a); if (mx > 0) { const q = document.createElement('canvas'); q.width = HM_W; q.height = HM_H; const g = q.getContext('2d'), I = g.createImageData(HM_W, HM_H), R_ = [[0, 255, 214, 64, 0], [.25, 255, 214, 64, 70], [.55, 255, 150, 30, 175], [.8, 240, 60, 30, 225], [1, 190, 10, 40, 245]]; a.forEach((v, i) => { const t = Math.pow(v / mx, .8); let k = 1; while (k < 4 && R_[k][0] < t) k++; const A_ = R_[k - 1], B = R_[k], f = Math.min(1, (t - A_[0]) / (B[0] - A_[0])); for (let e = 0; e < 4; e++) I.data[i * 4 + e] = A_[e + 1] + (B[e + 1] - A_[e + 1]) * f; }); g.putImageData(I, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(q, 0, 0, W, H); }
  const m = 6, w = W - m * 2, hh = H - m * 2; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.strokeRect(m, m, w, hh); c.beginPath(); c.moveTo(W / 2, m); c.lineTo(W / 2, H - m); c.moveTo(W / 2 + hh * .135, H / 2); c.arc(W / 2, H / 2, hh * .135, 0, 7); c.stroke(); [[.157, .59], [.052, .27]].forEach(([x, y]) => { c.strokeRect(m, H / 2 - hh * y / 2, w * x, hh * y); c.strokeRect(W - m - w * x, H / 2 - hh * y / 2, w * x, hh * y); });
  // de que lado o time (ou o jogador) mais atacou
  const s3 = [0, 0, 0]; src.forEach((v, i) => { if (i % HM_W >= HM_W / 2) s3[Math.min(2, Math.floor(Math.floor(i / HM_W) / HM_H * 3))] += v; }); const t = s3[0] + s3[1] + s3[2], e = $('#hml'); if (e) e.innerHTML = t ? ['Esquerda', 'Meio', 'Direita'].map((l, i) => `<div><b class="num">${Math.round(s3[i] / t * 100)}%</b><span class="mu">${l}</span></div>`).join('') : '';
}
const hmNms = () => (SMO && SMO.T) || ['Mandante', 'Visitante'];
function hmChips(h) {
  const l = [...h.pl.entries()].filter(([, q]) => q.s === HMS.s).sort((a, b) => a[1].no - b[1].no);
  return `<div class="subs">${hmNms().map((n, s) => `<div class="chip ${HMS.s === s ? 'on' : ''}" data-a="hmsel" data-s="${s}" data-p="">${n}</div>`).join('')}</div><div class="hmj">${[['', { nm: 'Time todo' }], ...l].map(([k, q]) => `<div class="chip ${HMS.p === k ? 'on' : ''}" data-a="hmsel" data-s="${HMS.s}" data-p="${k}">${q.nm ? (q.no ? q.no + ' ' : '') + q.nm : 'Camisa ' + q.no}</div>`).join('')}</div>`;
}
function hmH() {   // quadro do mapa: entra na aba Mapa e no fim das partidas sem abas
  const h = HMC && HMC.hm; if (!h || !HMC.isConnected || (!h.n && !h.est)) return `<div class="mu" style="padding:14px 4px;text-align:center">O mapa de calor usa o campo da partida. Ligue o campo no botão 🏟️ para ele começar.</div>`;
  Promise.resolve().then(hmDraw); return `<div class="hm"><div id="hmk">${hmChips(h)}</div><canvas id="hmc" role="img" aria-label="Mapa de calor"></canvas><div class="hma mu"><span>Ataque para a direita ➜</span></div><div class="lab" style="margin-top:6px">Por onde atacou</div><div id="hml"></div>${h.est > 45 ? '<div class="mu" style="font-size:12px;margin-top:6px">Você pulou boa parte do jogo: nesses minutos, vale o lugar de cada um na formação.</div>' : ''}</div>`;
}
const hmEnd = () => HMC && HMC.hm && HMC.isConnected && HMC.hm.seen ? `<div class="lab">Mapa de calor</div>${hmH()}` : '';
const hmUp = () => { if ($('#hmc')) hmDraw(); };
Object.assign(A, { hmsel(d) { HMS = { s: +d.s, p: d.p || '' }; const k = $('#hmk'), h = HMC && HMC.hm; if (k && h) k.innerHTML = EI(hmChips(h)); hmDraw(); } });
{ const s = document.createElement('style'); s.textContent = `.hm{padding:4px 0 10px;flex:0 0 auto}.hm .subs{margin:0 0 4px;padding:0}.hmj{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.hmj::-webkit-scrollbar{display:none}.hmj .chip{flex:0 0 auto;font-size:13px}#hmc{display:block;width:100%;border-radius:10px}.hma{text-align:right;font-size:12px;margin-top:4px}#hml{display:flex;gap:8px;margin-top:4px}#hml>div{flex:1;text-align:center;padding:8px 4px;border-radius:10px;background:rgba(255,255,255,.06)}#hml b{display:block;font-size:20px;line-height:1.1}#hml span{font-size:12px}`; document.head.appendChild(s); }

// ===================== melhores momentos =====================
const MMDB = 'gestaofc-lances', MM_KEEP = 12, MM_MAX = 12, MM_K = { g: ['⚽', 'Gol'], an: ['🚫', 'Gol anulado'], sv: ['🧤', 'Defesa'], pt: ['😱', 'Na trave'], wd: ['↗️', 'Para fora'] };
let MMC = null, MMO = null, mmDbP = null;   // MMC: última partida gravada; MMO: o que está aberto na tela
function mmDb(mode, fn) {
  if (!mmDbP) mmDbP = new Promise((ok, no) => { const r = indexedDB.open(MMDB, 1); r.onupgradeneeded = () => r.result.createObjectStore('s', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error || new Error('bloqueado')); });
  return mmDbP.then(db => new Promise((ok, no) => { const t = db.transaction('s', mode), q = fn(t.objectStore('s')); t.oncomplete = () => ok(q ? q.result : undefined); t.onerror = t.onabort = () => no(t.error); }), e => { mmDbP = null; throw e; });
}
const mmAll = () => mmDb('readonly', s => s.getAll()).then(l => l.sort((a, b) => b.id - a.id));
const mmPurge = f => mmAll().then(l => { const d = l.filter(f); return d.length ? mmDb('readwrite', s => { d.forEach(m => s.delete(m.id)); }) : 0; }).catch(() => { });
// gravador: guarda os últimos segundos do campo; no desfecho de um chute, o trecho vira um lance. st(): placar escrito na tela
function mmRec(L, ball) {
  let f = [], t = 0, acc = 0, k = -9, cur = null; const N = L.length * 2 + 5, list = [];
  const close = () => { if (!cur) return; const c = cur, a = Math.max(0, c.k - 2), q = f.filter(x => x.t >= a), n = q.length; cur = null; if (n < 12) return; const d = new Int16Array(n * N); q.forEach((x, i) => { d.set(x.d, i * N); d[i * N + N - 1] = Math.round((x.t - q[0].t) * 1000); }); c.kt = c.k - q[0].t; c.d = d; c.nf = n; delete c.k; delete c.end; c.sc = [$('#sh'), $('#sa')].map(e => e ? +e.textContent || 0 : 0); list.push(c); };
  return {
    list, close, hit(hd, p) { k = t; this.hd = hd; this.pen = p; },   // hora do chute
    add(dt, net) { t += dt; acc += dt; if (cur && t > cur.end) close(); if (acc < .045) return; acc = 0; const d = new Int16Array(N); L.forEach((p, i) => { d[i * 2] = p.x * 9000; d[i * 2 + 1] = p.y * 9000; }); const o = L.length * 2; d[o] = ball.x * 9000; d[o + 1] = ball.y * 9000; d[o + 2] = ball.z * 9000; d[o + 3] = net * 9000; f.push({ t, d }); while (f.length && f[0].t < t - 5) f.shift(); },
    snap(out, s, nm, sh, m, h) { close(); if (t - k > 2.5) return; cur = { o: out, s, m, h, k, end: t + 1.05, si: L.indexOf(sh), hd: this.hd ? 1 : 0, pen: this.pen ? 1 : 0, nm: nm || (sh && sh.nm) || '', pl: L.map(p => [p.no, p.nm || '', p.id != null ? p.id : null]) }; },
    undo() { close(); const c = list[list.length - 1]; if (c && c.o === 'g') { c.o = 'an'; } }
  };
}
function mmEnd(rec, o) {   // fim de jogo: escolhe os melhores e guarda
  rec.close(); const R_ = { g: 0, an: 1, pt: 2, sv: 3, wd: 4 }, l = rec.list.slice().sort((a, b) => R_[a.o] - (a.pen ? .5 : 0) - R_[b.o] + (b.pen ? .5 : 0)).slice(0, MM_MAX); if (!l.length || !HMC || !HMC.isConnected) return;
  const cl = t => { const q = {}; ['name', 'n', 'short', 's', 'c1', 'c2', 'pat'].forEach(k => { if (typeof t[k] === 'string') q[k] = t[k]; }); return q; }, e = $('#sheet .lvcp'), wx = o.wx ? { k: o.wx.k, t: o.wx.t } : null, pub = o.pub ? { n: o.pub.n, f: o.pub.f, neu: o.pub.neu, cl: o.pub.cl } : null;
  const m = { id: Date.now(), sk: svKey(), y: G && G.year, T: [cl(o.H), cl(o.A)], n: o.n, form: (o.form || []).slice(), wx, pub, ven: o.ven || '', hr: o.hr || '', cap: o.H.cap || 0, comp: e ? e.textContent.trim().slice(0, 90) : '', sc: [$('#sh'), $('#sa')].map(x => x ? +x.textContent || 0 : 0), L: l.sort((a, b) => a.h - b.h || a.m - b.m) };
  if (MMC && MMC.cv === HMC) return; MMC = { cv: HMC, m }; mmDb('readwrite', s => { s.put(m); }).then(mmAll).then(q => { const old = q.slice(MM_KEEP); if (old.length) return mmPurge(x => old.some(z => z.id === x.id)); }).catch(() => { });
}
const mmNow = () => MMC && MMC.cv === HMC && HMC.isConnected ? MMC.m : null;
const mmBtn = () => mmNow() ? '<button class="btn ghost" style="flex:1" data-a="mmopen">🎬 Melhores momentos</button>' : '';
const mmT = t => t.short || t.s || t.name || t.n || '?', mmLb = c => `${MM_K[c.o][1]}${c.pen ? ' de pênalti' : ''}${c.nm ? (c.o === 'g' || c.o === 'an' ? ' de ' : ', chute de ') + c.nm : ''}`;
function mmShow(l, i) {   // l: partidas gravadas; fica por cima da tela aberta, que não é fechada
  mmClose(); const e = document.createElement('div'); e.className = 'mmo'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Melhores momentos'); document.body.append(e); MMO = { e, l, i, c: 0, pc: null, cam: window.__cam, v: 1, on: 1, un: null }; MMO.un = pcFocus(e); mmMatch(i);
}
const pcFocus = e => { const a = document.activeElement; e.tabIndex = -1; e.focus({ preventScroll: true }); return () => { try { if (a && a.isConnected) a.focus({ preventScroll: true }); } catch (x) { } }; };
function mmClose() { const O = MMO; if (!O) return; MMO = null; if (O.pc) O.pc.stop(); O.e.remove(); window.__cam = O.cam; if (O.un) O.un(); }
function mmMatch(i) {
  const O = MMO, m = O.l[i]; if (O.pc) O.pc.stop(); O.i = i; O.c = 0; O.on = 1;
  O.e.innerHTML = EI(`<div class="mmb"><div class="mmh"><b>Melhores momentos</b><button data-a="mmx" aria-label="Fechar">✕</button></div>${O.l.length > 1 ? `<div class="hmj">${O.l.map((q, j) => `<div class="chip ${j === i ? 'on' : ''}" data-a="mmm" data-i="${j}">${mmT(q.T[0])} ${q.sc.join(' x ')} ${mmT(q.T[1])}</div>`).join('')}</div>` : ''}
  <div class="mms"><span>${m.T[0].name || m.T[0].n || mmT(m.T[0])}</span><b>${m.sc.join(' x ')}</b><span>${m.T[1].name || m.T[1].n || mmT(m.T[1])}</span></div>${m.comp ? `<div class="mu mmc">${nwe(m.comp)}</div>` : ''}<div class="pchw mmw"><canvas aria-label="Lance em replay"></canvas></div><div class="mmt" aria-live="polite"></div>
  <div class="mmp"><button class="btn ghost sm" data-a="mmgo" data-d="-1" aria-label="Lance anterior">‹</button><button class="btn sm" data-a="mmpp" style="flex:1"></button><button class="btn ghost sm" data-a="mmv" aria-pressed="false">Mais lento</button><button class="btn ghost sm" data-a="mmgo" data-d="1" aria-label="Próximo lance">›</button></div>
  <div class="mml">${m.L.map((c, j) => `<button data-a="mmgo" data-i="${j}"><i>${MM_K[c.o][0]}</i><b class="num">${c.m}'</b><span>${mmLb(c)}<small>${mmT(m.T[c.s])} • ${c.sc.join(' x ')}</small></span></button>`).join('')}${m.L.filter(c => c.o === 'g').length < m.sc[0] + m.sc[1] ? '<div class="mu" style="font-size:12.5px;padding:6px 4px">Só entram os lances que você viu no campo. O que foi pulado não fica gravado.</div>' : ''}</div></div>`);
  O.pc = pchMake({ cv: O.e.querySelector('canvas'), H: Object.assign({ cap: m.cap }, m.T[0]), A: m.T[1], n: m.n, form: m.form, wx: m.wx, pub: m.pub, ven: m.ven, hr: m.hr, amb: [], film: () => { if (MMO === O && O.on) { if (O.c < m.L.length - 1) mmClip(O.c + 1); else { O.on = 0; mmUi(); } } } }); mmClip(0);
}
function mmClip(i) { const O = MMO, m = O.l[O.i], n = m.L.length; O.c = (i + n) % n; O.on = 1; if (O.pc) O.pc.film(m.L[O.c], O.v); mmUi(); }
function mmUi() {
  const O = MMO, c = O.l[O.i].L[O.c], q = s => O.e.querySelector(s); q('.mmt').innerHTML = EI(`${MM_K[c.o][0]} <b>${c.m}'</b> ${mmLb(c)}`); q('[data-a=mmpp]').textContent = O.on ? 'Pausar' : 'Ver de novo'; if (!O.on && O.pc && !O.pc.over()) q('[data-a=mmpp]').textContent = 'Continuar'; const v = q('[data-a=mmv]'); v.classList.toggle('gold', O.v < 1); v.setAttribute('aria-pressed', O.v < 1);
  O.e.querySelectorAll('.mml button').forEach((b, j) => { b.classList.toggle('on', j === O.c); if (j === O.c) { const l = b.parentNode, y = b.offsetTop - l.offsetTop; if (y < l.scrollTop || y + b.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = y - 40; } });
}
Object.assign(A, {
  mmopen() { const m = mmNow(); if (m) mmShow([m], 0); }, mmx() { mmClose(); }, mmm(d) { if (MMO) mmMatch(+d.i); }, mmgo(d) { if (MMO) mmClip(d.d ? MMO.c + +d.d : +d.i); },
  mmpp() { const O = MMO; if (!O) return; if (!O.on && O.pc && O.pc.over()) { mmClip(O.c); return; } O.on = O.on ? 0 : 1; if (O.pc) O.pc.hold(!O.on); mmUi(); }, mmv() { const O = MMO; if (!O) return; O.v = O.v < 1 ? 1 : .45; if (O.pc) O.pc.vel(O.v); mmUi(); },
  mmlist() { const k = svKey(); mmAll().then(l => l.filter(m => m.sk === k && !(G && m.y > G.year)), () => []).then(l => { if (l.length) mmShow(l, 0); else alert2('Ainda não há lances guardados nesta carreira. Assista a uma partida com o campo ligado: os gols, as defesas e as bolas na trave ficam aqui.'); }); }
});
addEventListener('keydown', e => { if (!MMO) return; const k = { Escape: 'mmx', ' ': 'mmpp', k: 'cam' }[e.key]; e.stopImmediatePropagation(); if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mmClip(MMO.c + (e.key === 'ArrowRight' ? 1 : -1)); } else if (k) { if (e.key === ' ' && e.target.closest && e.target.closest('.mmo button')) return; e.preventDefault(); if (k === 'cam') A.camera(); else A[k]({}); } }, true);
{ const ng = newGame; newGame = function (...a) { const r = ng(...a); try { const k = svKey(); mmPurge(m => m.sk === k); } catch (e) { } return r; }; }   // carreira nova no mesmo save: os lances da antiga saem
{ const s = document.createElement('style'); s.textContent = `.mmo{position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;background:rgba(4,8,12,.975);padding:calc(8px + env(safe-area-inset-top)) 10px calc(8px + env(safe-area-inset-bottom));outline:0}.mmb{display:flex;flex-direction:column;width:100%;max-width:760px;height:100%;max-height:900px;min-height:0;color:var(--tx)}.mmh{display:flex;align-items:center;justify-content:space-between;font:700 19px/1.1 var(--disp)}.mmh button{width:44px;height:44px;border:0;background:none;color:inherit;font-size:20px;cursor:pointer}
.mms{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;font-weight:600}.mms span:first-child{text-align:right}.mms b{font:700 26px/1 var(--disp)}.mmc{text-align:center;font-size:12.5px;margin-top:2px}.mmw{margin:8px 0 6px;flex:0 0 auto}.mmt{text-align:center;font-size:15px;min-height:22px}.mmp{display:flex;gap:8px;margin:8px 0;flex:0 0 auto}.mmp .btn{min-height:44px;margin:0}.mmp [data-d]{width:48px;padding:0;font-size:24px;line-height:1}.mml{flex:1 1 0;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px}.mml button{display:grid;grid-template-columns:24px 40px 1fr;gap:8px;align-items:center;flex:0 0 auto;min-height:50px;padding:6px 12px;text-align:left;border:1px solid var(--bd2);border-radius:12px;background:var(--s1);color:inherit;font:inherit;font-size:14px;cursor:pointer}.mml i{font-style:normal}.mml .num{font-size:18px}.mml small{display:block;color:var(--tx2);font-size:12px}.mml .on{border-color:var(--acb);background:var(--acs)}
@media(max-height:520px){.mmb{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);grid-template-rows:auto auto auto auto 1fr;column-gap:12px;max-width:none}.mmb>*{grid-column:2}.mmh{grid-column:1/-1}.mmw{grid-column:1;grid-row:2/7;align-self:start;margin:0}.mms b{font-size:20px}.mms{font-size:13px}}`; document.head.appendChild(s); }

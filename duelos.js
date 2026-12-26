// ---------- HISTÓRICO DE DUELOS COM AMIGOS ----------
// Guarda neste aparelho, para sempre, tudo o que foi jogado na temporada online: cada confronto direto (placar, gols, números),
// os outros jogos de cada técnico e o resultado de cada temporada. Fica fora do save da sala: trocar de sala, sair ou virar o ano não apaga.
// Este arquivo só LÊ o mundo da sala (G e G.on); nada daqui pode mudar o jogo, senão os aparelhos dos amigos divergem.
//
// Uma ficha (DU.r[id]) por sala e temporada; id = semente da sala + ano. h, a e s são lugares na sala (posição em nk e cl):
// { id, y, sl: meu lugar, nk: nomes, cl: clubes, fl: modo livre, over, t0/t: relógio real, sc: campanha, p: pontos, tl: títulos, ps: posição na liga,
//   ms: [{ d, cp, rd, h, a, hg, ag, pen, ks: texto do agregado, kw: quem passou, kp: pênaltis da volta, lv: ao vivo, au: [lugar no automático], g: gols, r: expulsões, st, pub, ar }],
//   jg: [{ s, d, c: campeonato, o: adversário, h: em casa, f, g, p: pênaltis }] }
// No IndexedDB cada ficha é um registro 'du:<id>' do mesmo banco dos saves; os nomes juntados ficam em 'du:al'.
const DU = { r: {}, al: {}, ok: 0, run: null, res: [] }, DULS = 'gestaofc5_du', DUBF = 'gestaofc5_du_b', DUTAG = 'GESTAOFC-DUELOS\n';
const duErr = (w, e) => NWERR.push('histórico de duelos, ' + w + ': ' + e.message);

// ---------- gravar e ler ----------
function duLsPut() { try { localStorage.setItem(DULS, JSON.stringify({ r: DU.r, al: DU.al })); } catch (e) { duErr('gravar', e); } }   // só em aparelho sem IndexedDB
function duPut(id) {
  if (!DU.ok) return;   // ainda lendo o que já existe: duLoad grava tudo no fim
  if (!SVDB.db) { duLsPut(); return; }
  const n = 'du:' + id, v = JSON.parse(JSON.stringify(id === 'al' ? DU.al : DU.r[id])); svIdb('readwrite', st => st.put({ n, v }, n)).catch(e => { duErr('gravar', e); duLsPut(); });
}
async function duLoad() {
  if (DU.ok || !SVDB.ready) return; const now = Object.keys(DU.r), put = new Set(now);
  try { const s = JSON.parse(localStorage.getItem(DULS)); if (s && s.r) { Object.values(s.r).forEach(x => { duAdd(x); put.add(x.id); }); Object.assign(DU.al, s.al); put.add('al'); } } catch (e) { duErr('ler', e); }
  if (SVDB.db) try { ((await svIdb('readonly', st => st.getAll(IDBKeyRange.bound('du:', 'du:\uffff')))) || []).forEach(x => { if (x.n === 'du:al') DU.al = Object.assign({}, x.v, DU.al); else if (x.v && x.v.id) duAdd(x.v); }); } catch (e) { duErr('ler', e); }
  DU.ok = 1; duOld(); put.forEach(duPut); if (SVDB.db && put.size) try { localStorage.removeItem(DULS); } catch (e) { }
}
{ const f = svTidy; svTidy = async function () { await duLoad(); return f.apply(this, arguments); }; }   // svBoot chama svTidy logo depois de abrir o banco e antes de desenhar a tela inicial
function duOld() {   // uma vez só: aproveita a sala que já estava salva antes de existir este histórico, sem precisar abrir
  try { if (localStorage.getItem(DUBF)) return; localStorage.setItem(DUBF, '1'); } catch (e) { return; }
  const raw = SVDB.raw.on || localStorage.getItem(ONKEY); if (!raw || (G && G.on)) return; const g0 = G;
  try { G = unpackSave(raw); if (G && G.on) duSync(); } catch (e) { duErr('sala antiga', e); } finally { G = g0; }
}
const duKm = m => m.d + ':' + m.h + ':' + m.a, duKj = j => j.s + ':' + j.d + ':' + j.o, duJ = x => (x.sc || []).reduce((s, c) => s + (c ? c.j : 0), 0);
function duAdd(b) {   // junta uma ficha com a que já existe (backup restaurado ou leitura atrasada), sem repetir jogo
  const a = DU.r[b.id]; if (!a) { DU.r[b.id] = b; return; }
  const un = (p, q, k, best) => { const m = new Map(p.map(x => [k(x), x])); q.forEach(x => { const o = m.get(k(x)); if (!o || best(x, o)) m.set(k(x), x); }); return [...m.values()].sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0); };
  const ms = un(a.ms, b.ms, duKm, (x, o) => x.g && !o.g), jg = un(a.jg, b.jg, duKj, () => false), z = (b.over || 0) > (a.over || 0) || ((b.over || 0) === (a.over || 0) && duJ(b) > duJ(a)) ? b : a;
  DU.r[b.id] = Object.assign({}, z, { ms, jg, t0: Math.min(a.t0, b.t0), t: Math.max(a.t, b.t) });
}

// ---------- anotar ----------
{ const f = onCount; onCount = function (r) { f(r); if (DU.run) DU.res.push({ d: ambDate(), r }); }; }   // só dentro de onTurn: o ensaio do confronto (ddNew) não conta
{ const f = onTurn; onTurn = function (dl) {
    let z = null; DU.res = [];
    try { const o = G.on, ev = G.cal[G.ci]; z = { cp: {}, rd: evInfo(ev).st || '', lv: dl ? 1 : 0, au: o.done.map((d, i) => d && d.auto ? i : -1).filter(i => i >= 0) }; if (dl && DU.au) z.au = [...new Set(z.au.concat(DU.au))]; DU.au = null; o.ids.forEach(id => { const m = onAs(id, () => userMatchOf(ev)); if (m) z.cp[m.h + ':' + m.a] = m.comp; }); } catch (e) { z = null; duErr('dia', e); }
    DU.run = z; try { return f.apply(this, arguments); } finally { DU.run = null; duTry(z); DU.res = []; } }; }
{ const f = ddEnd; ddEnd = function (D) { DU.au = [0, 1].filter(s => D.au[s]).map(s => G.on.ids.indexOf(D.ids[s])); return f.apply(this, arguments); }; }   // quem terminou o confronto no automático (caiu ou saiu)
{ const f = onYear; onYear = function () { duTry(); return f.apply(this, arguments); }; }   // o placar da temporada é zerado na virada
{ const f = onSet; onSet = function () { const r = f.apply(this, arguments); duTry(); return r; }; }
{ const f = onResume; onResume = function () { const r = f.apply(this, arguments); duTry(); return r; }; }
function duTry(z) { try { if (G && G.on) duSync(z); } catch (e) { duErr('anotar', e); } }
function duRec(y) {
  const o = G.on, id = o.seed + ':' + y; return DU.r[id] || (DU.r[id] = { id, y, sl: o.slot, nk: o.nicks.slice(), cl: o.ids.map(i => T(i).name), fl: o.fl ? 1 : 0, over: 0, t0: Date.now(), t: Date.now(), sc: null, p: [], tl: [], ps: [], ms: [], jg: [] });
}
const duCp = k => CONTN[k] || ONTN[k] || (COMPS[k] || {}).n || '';
function duMs(m, was, z) {   // um confronto direto: m vem da lista da sala (G.on.du); was é o que já estava guardado
  const o = G.on, h = o.ids.indexOf(m.h), a = o.ids.indexOf(m.a), x = { d: m.d, cp: duCp(m.k), rd: '', h, a, hg: m.hg, ag: m.ag };
  if (was && was.hg === m.hg && was.ag === m.ag) ['cp', 'rd', 'lv', 'au', 'g', 'r', 'st', 'pub', 'ar'].forEach(k => { if (was[k] != null && was[k] !== '') x[k] = was[k]; });
  if (m.pen) x.pen = m.pen.slice(); if (m.ko) { x.ks = koRs(m); x.kw = m.ko.w ? a : h; if (m.ko.p) x.kp = m.ko.p.slice(); }
  const q = z && DU.res.find(q => q.d === m.d && q.r.h === m.h && q.r.a === m.a); if (!q) return x; const r = q.r, sd = t => t === m.h ? h : a;
  x.cp = z.cp[m.h + ':' + m.a] || x.cp; x.rd = z.rd; if (z.lv) x.lv = 1; const au = z.au.filter(i => i === h || i === a); if (au.length) x.au = au;
  x.g = r.ev.filter(e => e.t === 'g').map(e => Object.assign({ m: e.m, s: sd(e.team), n: e.name }, e.astName ? { as: e.astName } : {}, e.vk === 'pen' ? { pn: 1 } : {}));
  x.r = r.ev.filter(e => e.t === 'r').map(e => ({ m: e.m, s: sd(e.team), n: e.name }));
  if (r.st) { const s = r.st; x.st = [[s.poss, 100 - s.poss], [s.shH, s.shA], [s.onH, s.onA], [s.fH, s.fA]]; } if (r.pub && r.pub.n) x.pub = r.pub.n; x.ar = r.arena || (r.neu ? '' : T(m.h).arena) || '';
  return x;
}
function duSync(z) {   // acerta as fichas com o que a sala sabe agora; pode rodar quantas vezes for, sem repetir jogo
  const o = G.on, y = G.year;
  (o.hist || []).forEach(h => {   // temporadas já encerradas
    const nw = !DU.r[o.seed + ':' + h.y], x = duRec(h.y); if (x.over && !nw) return;
    x.over = 1; x.p = h.p.slice(); x.tl = h.tl.map(l => l.slice()); x.ps = h.ps.slice();
    if (nw) {   // de antes deste histórico: os últimos placares ainda estão no retrospecto do meu clube (sem gols nem pênaltis)
      const hh = me().h2h || {}; onOts().forEach(id => ((hh[id] || {}).rec || []).forEach(r => { if (+String(r.date).slice(0, 4) === h.y) x.ms.push({ d: r.date, cp: r.comp, rd: '', h: o.ids.indexOf(r.h), a: o.ids.indexOf(r.a), hg: r.hg, ag: r.ag }); }));
      x.ms.sort((p, q) => p.d < q.d ? -1 : 1);
    }
    duPut(x.id);
  });
  if (!o.ids.some(id => o.sc[id].j)) return;   // ninguém jogou ainda nesta temporada
  const x = duRec(y), old = new Map(x.ms.map(m => [duKm(m), m])), b4 = JSON.stringify(x);
  x.ms = o.du.map(m => duMs(m, old.get(m.d + ':' + o.ids.indexOf(m.h) + ':' + o.ids.indexOf(m.a)), z));
  const jg = new Map(x.jg.map(j => [duKj(j), j])), add = (m, d, c) => o.ids.forEach((id, s) => {
    if (m.h !== id && m.a !== id) return; const hm = m.h === id, op = hm ? m.a : m.h; if (o.ids.includes(op)) return; const j = { s, d, c, o: T(op).name, h: hm ? 1 : 0, f: hm ? m.hg : m.ag, g: hm ? m.ag : m.hg }, pn = m.pen || (m.ko && m.ko.p); if (pn) j.p = hm ? pn.slice() : pn.slice().reverse();
    const w = jg.get(duKj(j)); if (w && !j.c) j.c = w.c; if (w && !j.p && w.p && w.f === j.f && w.g === j.g) j.p = w.p; jg.set(duKj(j), j); });
  (G.mlog || []).forEach(m => { if (!m.fr && !m.yth && m.date && +m.date.slice(0, 4) === y) add(m, m.date, m.comp); });
  o.ids.forEach(id => { const m = o.lm[id]; if (m) add(m, m.d, (z && z.cp[m.h + ':' + m.a]) || (jg.get(o.ids.indexOf(id) + ':' + m.d + ':' + T(m.h === id ? m.a : m.h).name) || {}).c || duCp(m.k)); });
  x.jg = [...jg.values()].sort((p, q) => p.d < q.d ? -1 : p.d > q.d ? 1 : p.s - q.s);
  x.sc = o.ids.map(id => Object.assign({}, o.sc[id])); x.p = o.ids.map(onPts); x.tl = o.ids.map(onTl); x.ps = o.ids.map(id => onPos(id) + ' ' + 'ABCD'[T(id).div - 1]); x.over = o.over ? 1 : 0;
  if (JSON.stringify(x) !== b4) { x.t = Date.now(); duPut(x.id); }
}

// ---------- contas ----------
const duK = n => { let k = norm(n).trim(), i = 0; while (DU.al[k] && i++ < 9) k = DU.al[k]; return k; };   // o amigo é reconhecido pelo nome que usou na sala; DU.al junta nomes diferentes
const duRs = () => Object.values(DU.r).sort((a, b) => a.t0 - b.t0 || a.y - b.y);   // da mais antiga para a mais nova
const duSl = (x, k) => x.nk.findIndex((n, i) => i !== x.sl && duK(n) === k), duWp = m => { const p = m.pen || m.kp; return p ? p[0] > p[1] ? m.h : m.a : -1; };
function duFriends() {
  const f = {}; duRs().forEach(x => x.nk.forEach((n, i) => { if (i === x.sl) return; const k = duK(n), q = f[k] = f[k] || { k, ns: new Set() }; q.n = n; q.ns.add(n); q.t = Math.max(q.t || 0, x.t); }));
  return Object.values(f).sort((a, b) => b.t - a.t).map(q => Object.assign(q, duSum(q.k)));
}
function duSum(k) {   // retrospecto contra um amigo
  const s = { v: 0, e: 0, d: 0, gp: 0, gc: 0, pv: 0, pd: 0, ms: [], ss: [], tw: 0, tl: 0, te: 0, sq: 0, sr: '' }, art = {};
  duRs().forEach(x => {
    const i = duSl(x, k); if (i < 0) return; s.ss.unshift(x); if (x.over) s[x.p[x.sl] > x.p[i] ? 'tw' : x.p[x.sl] < x.p[i] ? 'tl' : 'te']++;
    x.ms.forEach((m, n) => {
      if (!(m.h === x.sl && m.a === i) && !(m.a === x.sl && m.h === i)) return; const hm = m.h === x.sl, f = hm ? m.hg : m.ag, c = hm ? m.ag : m.hg, r = f > c ? 'V' : f < c ? 'D' : 'E', w = duWp(m), z = { x, m, n, r, df: f - c, f };
      s.gp += f; s.gc += c; s[{ V: 'v', E: 'e', D: 'd' }[r]]++; if (w >= 0) s[w === x.sl ? 'pv' : 'pd']++; s.ms.unshift(z);
      if (r === s.sr) s.sq++; else { s.sr = r; s.sq = 1; } const big = (p, q) => !p || Math.abs(z.df) > Math.abs(p.df) || (z.df === p.df && m.hg + m.ag > p.m.hg + p.m.ag) ? z : p; if (r === 'V') s.bv = big(s.bv); if (r === 'D') s.bd = big(s.bd);
      (m.g || []).forEach(g => { const q = g.s + '|' + g.n, me = g.s === x.sl, a = art[(me ? 1 : 0) + '|' + g.n] = art[(me ? 1 : 0) + '|' + g.n] || { n: g.n, me, c: x.cl[g.s], t: 0 }; a.t++; a.c = x.cl[g.s]; });
    });
  });
  s.art = Object.values(art).sort((a, b) => b.t - a.t || (a.n < b.n ? -1 : 1)); return s;
}

// ---------- telas ----------
const duDt = t => new Date(t).toLocaleDateString('pt-BR'), duBg = r => `<span class="dub ${r}">${r}</span>`, duPl = (n, a, b) => n + ' ' + (n === 1 ? a : b), duWh = (x, i) => i === x.sl ? 'Você' : nwe(x.nk[i]);
const duBk = (a, d) => `<div class="sp"></div><button class="btn ghost" style="width:100%" data-a="${a}" ${d || ''}>‹ Voltar</button>`, duId = x => `data-id="${nwe(x.id)}"`;
const duPn = m => { const p = m.pen || m.kp; return p ? ` <small>(${p[0]}-${p[1]} pên.)</small>` : ''; };
function duMRow(x, m, n, r, from) {   // linha de um confronto; from = para onde o botão Voltar leva
  const t = [m.cp, m.rd, fd(m.d)].filter(Boolean).map(nwe).join(' • ');
  return `<div class="rowb" data-a="dum" ${duId(x)} data-i="${n}" data-f="${from}" role="button">${r ? duBg(r) : ''}<div class="g"><div class="dum">${onCr(x.cl[m.h], 24)}<b>${nwe(x.cl[m.h])}</b><b class="num">${m.hg} x ${m.ag}</b><b>${nwe(x.cl[m.a])}</b>${onCr(x.cl[m.a], 24)}</div><small>${t}${duPn(m)}</small></div><span class="mu">›</span></div>`;
}
function duHome() {
  const l = duFriends();
  openModal(`${X()}<h3>📚 Histórico de duelos</h3>${l.length ? l.map(f => `<div class="rowb" data-a="duf" data-k="${nwe(f.k)}" role="button"><div style="font-size:24px;width:32px;text-align:center">👤</div><div class="g"><b>${nwe(f.n)}</b><div><small>${duPl(f.ms.length, 'confronto', 'confrontos')} • ${duPl(f.ss.length, 'temporada', 'temporadas')} • último em ${duDt(f.t)}</small></div></div><span class="duv"><i class="V">${f.v}V</i> <i class="E">${f.e}E</i> <i class="D">${f.d}D</i></span><span class="mu">›</span></div>`).join('') : '<div class="msg">Ainda não há nenhum duelo guardado. Jogue uma temporada online com um amigo e cada partida entra aqui sozinha.</div>'}
  <div class="mu" style="font-size:12px;margin:12px 0 8px">Fica guardado neste aparelho, mesmo se você sair da sala ou começar outra. Para levar a outro celular ou se proteger de uma desinstalação, exporte uma cópia.</div><div class="grid2">${l.length ? '<button class="btn ghost sm" data-a="duexp">📤 Exportar</button>' : ''}<button class="btn ghost sm" data-a="duimp">📂 Restaurar cópia</button></div>`);
}
const DUN = 25;
function duFriend(k, tab, all) {
  const f = duFriends().find(q => q.k === k); if (!f) { duHome(); return; } tab = tab || 'c'; const nm = nwe(f.n), K = `data-k="${nwe(k)}"`, tl = (a, b, l) => `<div class="tile"><b>${a} x ${b}</b><span>${l}</span></div>`;
  const chip = (v, t) => `<div class="chip ${tab === v ? 'on' : ''}" data-a="duf" ${K} data-v="${v}" role="button">${t}</div>`; let b = '';
  if (tab === 'c') b = (f.ms.slice(0, all ? undefined : DUN).map(z => duMRow(z.x, z.m, z.n, z.r, 'f')).join('') || '<div class="msg">Vocês ainda não se enfrentaram em campo. Os confrontos aparecem aqui assim que acontecerem.</div>') + (!all && f.ms.length > DUN ? `<div class="sp"></div><button class="btn ghost sm" style="width:100%" data-a="duf" ${K} data-v="c" data-all="1">Ver todos os ${f.ms.length}</button>` : '');
  else if (tab === 't') b = f.ss.map(x => { const i = duSl(x, k), r = !x.over ? '' : x.p[x.sl] > x.p[i] ? 'V' : x.p[x.sl] < x.p[i] ? 'D' : 'E'; return `<div class="rowb" data-a="dus" ${duId(x)} data-f="${nwe(k)}" role="button">${r ? duBg(r) : '<span class="dub">…</span>'}<div class="g"><b>${x.y}: ${x.p[x.sl]} x ${x.p[i]}</b> <small>pontos</small><div><small>${nwe(x.cl[x.sl])} x ${nwe(x.cl[i])}${x.fl ? ' • 🔥 modo livre' : ''}${x.nk.length > 2 ? ' • sala de 3' : ''}${x.over ? '' : ' • não terminou'}</small></div></div><span class="mu">›</span></div>`; }).join('');
  else {
    const rec = (l, z) => z ? `<div class="mu" style="font-size:12px;margin-top:10px">${l}</div>${duMRow(z.x, z.m, z.n, z.r, 'f')}` : '', sq = f.sq > 1 ? `<div class="msg">${{ V: `🔥 Você venceu os últimos ${f.sq} confrontos.`, D: `${nm} venceu os últimos ${f.sq} confrontos.`, E: `Os últimos ${f.sq} confrontos terminaram empatados.` }[f.sr]}</div>` : '';
    const ar = me => f.art.filter(a => a.me === me).slice(0, 5).map(a => `<div class="rowb" style="cursor:default">${onCr(a.c, 24)}<div class="g"><b>${nwe(a.n)}</b></div><b>${duPl(a.t, 'gol', 'gols')}</b></div>`).join('') || '<div class="mu" style="font-size:13px">Nenhum gol registrado.</div>';
    b = sq + rec('Sua maior vitória', f.bv) + rec('Maior vitória de ' + nm, f.bd) + `<div class="mu" style="font-size:12px;margin-top:12px">Seus artilheiros contra ${nm}</div>${ar(true)}<div class="mu" style="font-size:12px;margin-top:12px">Artilheiros de ${nm}</div>${ar(false)}`;
  }
  const as = [...f.ns].filter(n => n !== f.n), ot = duFriends().length > 1, js = Object.keys(DU.al).some(a => duK(a) === k);
  openModal(`${X()}<h3>Você x ${nm}</h3>${as.length ? `<div class="mu" style="font-size:12px">Também jogou como ${onJoin(as.map(nwe))}.</div>` : ''}<div class="dut"><div><b class="num neon">${f.v}</b><small>vitórias suas</small></div><div><b class="num">${f.e}</b><small>empates</small></div><div><b class="num">${f.d}</b><small>vitórias de ${nm}</small></div></div>
  <div class="grid2" style="gap:8px">${tl(f.gp, f.gc, 'gols')}${tl(f.tw, f.tl, 'temporadas vencidas')}</div>${f.pv + f.pd ? `<div class="mu" style="font-size:12px;text-align:center;margin-top:8px">Decisões nos pênaltis: ${f.pv} x ${f.pd}</div>` : ''}
  <div class="subs" style="padding:12px 0 4px">${chip('c', '⚔️ Confrontos')}${chip('t', '📅 Temporadas')}${chip('r', '🏅 Recordes')}</div>${b}
  ${ot || js ? `<div class="sp"></div>${ot ? `<button class="btn ghost sm" style="width:100%" data-a="duj" ${K}>${nm} já usou outro nome? Juntar</button>` : ''}${js ? `<div class="sp"></div><button class="btn ghost sm" style="width:100%" data-a="dujx" ${K}>Separar os nomes de novo</button>` : ''}` : ''}${duBk('duh')}`);
}
function duMatch(id, n, from) {
  const x = DU.r[id], m = x && x.ms[n]; if (!m) { duHome(); return; } const sd = i => i === m.h ? 0 : 1, fr = m.h === x.sl ? m.a : m.h, side = (i) => `<div style="flex:1;min-width:0;text-align:center">${onCr(x.cl[i], 48)}<div class="onnm"><b>${nwe(x.cl[i])}</b></div><small class="mu">${duWh(x, i)}</small></div>`;
  const ev = (m.g || []).map(g => Object.assign({ i: '⚽' }, g)).concat((m.r || []).map(g => Object.assign({ i: '🟥' }, g))).sort((a, b) => a.m - b.m), w = duWp(m);
  const ln = ev.map(g => `<div class="due ${sd(g.s) ? 'a' : ''}"><b>${g.m}'</b><span>${g.i} ${nwe(g.n)}${g.pn ? ' (pênalti)' : ''}${g.as ? `<small> passe de ${nwe(g.as)}</small>` : ''}</span></div>`).join('');
  const st = m.st ? `<table class="tbl onduel">${['Posse de bola', 'Finalizações', 'No alvo', 'Faltas'].map((l, i) => `<tr><td><b>${m.st[i][0]}${i ? '' : '%'}</b></td><td class="mu">${l}</td><td><b>${m.st[i][1]}${i ? '' : '%'}</b></td></tr>`).join('')}</table>` : '';
  const inf = [m.ar && '🏟️ ' + nwe(m.ar), m.pub && '👥 ' + (+m.pub).toLocaleString('pt-BR') + ' torcedores', m.lv && !(m.au && m.au.length) && '⚔️ jogado ao vivo pelos dois', m.au && m.au.length && '🤖 ' + onJoin(m.au.map(i => duWh(x, i))) + ' no automático'].filter(Boolean).join('<br>');
  const bk = from === 'f' && (m.h === x.sl || m.a === x.sl) ? duBk('duf', `data-k="${nwe(duK(x.nk[fr]))}"`) : duBk('dus', duId(x));
  openModal(`${X()}<h3>⚔️ Confronto direto</h3><div class="mu">${[m.cp, m.rd, fd(m.d)].filter(Boolean).map(nwe).join(' • ')}</div><div style="display:flex;align-items:center;margin:14px 0 8px">${side(m.h)}<div class="num" style="font-size:36px;font-weight:700;white-space:nowrap;padding:0 8px">${m.hg} x ${m.ag}</div>${side(m.a)}</div>
  ${w >= 0 ? `<div class="msg" style="text-align:center">🥅 ${duWh(x, w)} venceu nos pênaltis: ${(m.pen || m.kp).join(' x ')}</div>` : ''}${m.ks ? `<div class="msg" style="text-align:center">${nwe(m.ks)} • passou: <b>${nwe(x.cl[m.kw])}</b></div>` : ''}${m.g ? ln || '<div class="mu" style="text-align:center">Jogo sem gols.</div>' : '<div class="msg">Este jogo é de antes do histórico existir: só o placar ficou guardado.</div>'}${st}${inf ? `<div class="mu" style="font-size:13px;margin-top:10px;line-height:1.6">${inf}</div>` : ''}${bk}`);
}
function duSeason(id, s, from) {
  const x = DU.r[id]; if (!x) { duHome(); return; } const l = [x.sl].concat(x.nk.map((_, i) => i).filter(i => i !== x.sl)), F = from == null ? duK(x.nk[l[1]]) : from; s = s == null || s === '' ? '' : +s;
  const row = (t, f) => `<tr><td class="mu">${t}</td>${l.map(i => `<td><b>${f(i)}</b></td>`).join('')}</tr>`, c = i => x.sc[i], chip = (v, t) => `<div class="chip ${s === v ? 'on' : ''}" data-a="dus" ${duId(x)} data-s="${v}" data-f="${nwe(F)}" role="button">${t}</div>`;
  const hd = `<div style="display:flex;margin:12px 0">${l.map(i => `<div style="flex:1;min-width:0;text-align:center">${onCr(x.cl[i], 44)}<div class="onnm"><b>${duWh(x, i)}</b></div><small class="mu">${nwe(x.cl[i])}</small><div class="num" style="font-size:26px;font-weight:700">${x.p[i]}</div></div>`).join('')}</div>`;
  const rs = j => j.f > j.g ? 'V' : j.f < j.g ? 'D' : 'E', js = s === '' ? [] : x.jg.filter(j => j.s === s).reverse(), miss = s !== '' && x.sc && js.length + x.ms.filter(m => m.h === s || m.a === s).length < c(s).j;
  const b = s === '' ? x.ms.map((m, n) => [m, n]).reverse().map(([m, n]) => duMRow(x, m, n, m.h === x.sl || m.a === x.sl ? (m.h === x.sl ? m.hg - m.ag : m.ag - m.hg) > 0 ? 'V' : m.hg === m.ag ? 'E' : 'D' : '', 's')).join('') || '<div class="msg">Nenhum confronto direto nesta temporada.</div>'
    : (miss || !x.sc ? '<div class="msg">Parte destes jogos é de antes do histórico existir e não ficou guardada.</div>' : '') + js.map(j => `<div class="rowb" style="cursor:default">${duBg(rs(j))}<div class="g"><b>${j.h ? `${nwe(x.cl[s])} ${j.f} x ${j.g} ${nwe(j.o)}` : `${nwe(j.o)} ${j.g} x ${j.f} ${nwe(x.cl[s])}`}</b>${j.p ? ` <small>(${(j.h ? j.p : j.p.slice().reverse()).join('-')} pên.)</small>` : ''}<div><small>${[j.c, fd(j.d)].filter(Boolean).map(nwe).join(' • ')}</small></div></div></div>`).join('');
  openModal(`${X()}<h3>📅 Temporada ${x.y}</h3><div class="mu">${x.fl ? '🔥 Modo livre • ' : ''}${x.over ? 'Encerrada' : 'Não terminou'} • ${duDt(x.t)}</div>${hd}<table class="tbl onduel tri">${x.sc ? row('Jogos', i => c(i).j) + row('V / E / D', i => `${c(i).v} / ${c(i).e} / ${c(i).d}`) + row('Gols', i => c(i).gp + ' / ' + c(i).gc) : ''}${row('Na liga', i => nwe(x.ps[i] || '—'))}${row('Títulos', i => (x.tl[i] || []).length)}</table>${l.map(i => (x.tl[i] || []).length ? `<div class="msg ok">🏆 ${duWh(x, i)}: ${x.tl[i].map(nwe).join(', ')}</div>` : '').join('')}
  <div class="subs" style="padding:12px 0 4px">${chip('', '⚔️ Confrontos')}${l.map(i => chip(i, i === x.sl ? 'Seus outros jogos' : 'Jogos de ' + nwe(x.nk[i]))).join('')}</div>${b}${duBk('duf', `data-k="${nwe(F)}" data-v="t"`)}`);
}
function duCard() {   // tela inicial, junto da temporada online
  const l = duFriends(); if (!l.length) return ''; const n = l.reduce((s, f) => s + f.ms.length, 0);
  return `<div class="cont" data-a="duh" role="button" style="margin-top:8px"><div style="font-size:26px;width:36px;text-align:center">📚</div><div class="g"><b>Histórico de duelos</b><div class="mu" style="font-size:12px">${n ? duPl(n, 'confronto', 'confrontos') : 'Temporadas'} com ${l.length > 3 ? l.length + ' amigos' : onJoin(l.map(f => nwe(f.n)))}</div></div><span class="gold" style="font-size:22px">›</span></div>`;
}
function duPanel() {   // aba Duelo: retrospecto de sempre contra quem está na sala
  const l = onSl().map(i => ({ n: onNi(i), k: duK(G.on.nicks[i]) })); if (!l.some(f => DU.r[G.on.seed + ':' + G.year] || duSum(f.k).ss.length)) return '';
  return panel('Histórico de sempre', '📚', l.map(f => { const s = duSum(f.k); return `<div class="rowb" data-a="duf" data-k="${nwe(f.k)}" role="button"><div class="g"><b>Você x ${f.n}</b><div><small>${duPl(s.ms.length, 'confronto', 'confrontos')} em ${duPl(s.ss.length, 'temporada', 'temporadas')}</small></div></div><span class="duv"><i class="V">${s.v}V</i> <i class="E">${s.e}E</i> <i class="D">${s.d}D</i></span><span class="mu">›</span></div>`; }).join(''));
}

// ---------- cópia em arquivo ----------
function duExport() {
  const nm = 'brassfut-duelos-' + new Date().toISOString().slice(0, 10) + '.gfc', txt = DUTAG + JSON.stringify({ v: 1, r: Object.values(DU.r), al: DU.al });
  if (window.GFCAndroid && GFCAndroid.saveFile) { try { GFCAndroid.saveFile(nm, txt); return; } catch (e) { } }
  try { const u = URL.createObjectURL(new Blob([txt], { type: 'application/octet-stream' })), a = document.createElement('a'); a.href = u; a.download = nm; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); alert2(`📤 Cópia salva: <b>${nm}</b>`); } catch (e) { alert2('Não foi possível exportar neste navegador.'); }
}
function duClean(x) {   // ficha vinda de arquivo: só passa o que tem o formato certo
  const N = v => Number.isFinite(+v) ? +v : 0, S = v => String(v == null ? '' : v).slice(0, 80), L = v => Array.isArray(v) ? v : [], D = v => /^\d{4}-\d\d-\d\d$/.test(v), n = L(x && x.nk).length, ok = i => Number.isInteger(i) && i >= 0 && i < n, P2 = p => Array.isArray(p) && p.length === 2 ? p.map(N) : null;
  if (!x || !/^\d{1,12}:\d{4}$/.test(x.id) || n < 2 || n > 3 || L(x.cl).length !== n || !ok(x.sl)) return null;
  const gl = l => L(l).filter(g => g && ok(g.s)).map(g => Object.assign({ m: N(g.m), s: g.s, n: S(g.n) }, g.as ? { as: S(g.as) } : {}, g.pn ? { pn: 1 } : {}));
  return { id: x.id, y: N(x.y), sl: x.sl, nk: x.nk.map(S), cl: x.cl.map(S), fl: x.fl ? 1 : 0, over: x.over ? 1 : 0, t0: N(x.t0), t: N(x.t), p: x.nk.map((_, i) => N(L(x.p)[i])), ps: x.nk.map((_, i) => S(L(x.ps)[i])), tl: x.nk.map((_, i) => L(L(x.tl)[i]).map(S)),
    sc: L(x.sc).length === n && x.sc.every(Boolean) ? x.sc.map(c => ({ j: N(c.j), v: N(c.v), e: N(c.e), d: N(c.d), gp: N(c.gp), gc: N(c.gc) })) : null,
    ms: L(x.ms).filter(m => m && D(m.d) && ok(m.h) && ok(m.a)).map(m => { const z = { d: m.d, cp: S(m.cp), rd: S(m.rd), h: m.h, a: m.a, hg: N(m.hg), ag: N(m.ag) }; if (P2(m.pen)) z.pen = P2(m.pen); if (P2(m.kp)) z.kp = P2(m.kp); if (m.ks && ok(m.kw)) { z.ks = S(m.ks); z.kw = m.kw; } if (m.lv) z.lv = 1; if (m.au) z.au = L(m.au).filter(ok); if (m.g) z.g = gl(m.g); if (m.r) z.r = gl(m.r); if (L(m.st).length === 4 && m.st.every(P2)) z.st = m.st.map(P2); if (m.pub) z.pub = N(m.pub); if (m.ar) z.ar = S(m.ar); return z; }),
    jg: L(x.jg).filter(j => j && ok(j.s) && D(j.d)).map(j => Object.assign({ s: j.s, d: j.d, c: S(j.c), o: S(j.o), h: j.h ? 1 : 0, f: N(j.f), g: N(j.g) }, P2(j.p) ? { p: P2(j.p) } : {})) };
}
function duRead(txt) {   // devolve quantas temporadas entraram, ou -1 se o arquivo não serve
  let b; try { txt = String(txt).replace(/^\uFEFF/, ''); if (!/^GESTAOFC-DUELOS\r?\n/.test(txt)) return -1; b = JSON.parse(txt.slice(txt.indexOf('\n') + 1)); } catch (e) { return -1; }
  const l = (Array.isArray(b.r) ? b.r : []).map(duClean).filter(Boolean); if (!l.length) return -1;
  l.forEach(x => { duAdd(x); duPut(x.id); }); Object.entries(b.al || {}).forEach(([k, v]) => { if (typeof v === 'string' && !DU.al[k] && duK(v) !== k) DU.al[k] = v; }); duPut('al'); return l.length;
}
function duImport() {
  const i = document.createElement('input'); i.type = 'file'; i.style.display = 'none';
  i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (!f) return; const r = new FileReader(); r.onerror = () => alert2('Não foi possível ler o arquivo.'); r.onload = () => { const n = duRead(r.result); if (!G) render(); if (n < 0) alert2('Esse arquivo não é uma cópia do histórico de duelos.'); else duHome(); }; r.readAsText(f); };
  document.body.appendChild(i); i.click();
}
Object.assign(A, {
  duh() { duHome(); }, duf(d) { duFriend(d.k, d.v, d.all); }, dum(d) { duMatch(d.id, +d.i, d.f); }, dus(d) { duSeason(d.id, d.s, d.f); }, duexp() { duExport(); }, duimp() { duImport(); },
  duj(d) { const l = duFriends(), f = l.find(q => q.k === d.k); if (!f) return; openModal(`${X()}<h3>Qual destes também é ${nwe(f.n)}?</h3><div class="mu">Os dois históricos viram um só. Dá para separar depois.</div>${l.filter(q => q !== f).map(q => `<div class="rowb" data-a="dujgo" data-k="${nwe(f.k)}" data-o="${nwe(q.k)}" role="button"><div class="g"><b>${nwe(q.n)}</b><div><small>${duPl(q.ms.length, 'confronto', 'confrontos')} • ${duPl(q.ss.length, 'temporada', 'temporadas')}</small></div></div><span class="btn sm">Juntar</span></div>`).join('')}${duBk('duf', `data-k="${nwe(f.k)}"`)}`); },
  dujgo(d) { if (d.o !== d.k) { DU.al[d.o] = d.k; duPut('al'); } if (!G) render(); duFriend(d.k); },
  dujx(d) { Object.keys(DU.al).filter(a => duK(a) === d.k).forEach(a => { delete DU.al[a]; }); duPut('al'); if (!G) render(); duHome(); }
});
{ const s = document.createElement('style'); s.textContent = '.dub{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-weight:700;font-size:13px;background:var(--s2);border:1px solid var(--bd2);color:var(--tx2)}.dub.V{background:var(--ok);border-color:var(--ok);color:#04140a}.dub.D{background:var(--da);border-color:var(--da);color:#fff}.dum{display:flex;align-items:center;gap:7px;min-width:0}.dum b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.dum .num{flex:none;font-size:17px;padding:0 2px}.dum svg,.dum img{flex:none}.duv{white-space:nowrap;font-weight:700;font-size:13px}.duv i{font-style:normal}.duv .V{color:var(--ok)}.duv .E{color:var(--tx2)}.duv .D{color:var(--da)}.dut{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;margin:12px 0}.dut b{display:block;font-size:38px;font-weight:700;line-height:1.1}.dut small{color:var(--tx3);font-size:12px}.due{display:flex;gap:8px;padding:5px 0;font-size:14px}.due b{color:var(--tx2);min-width:30px}.due.a{flex-direction:row-reverse;text-align:right}.due small{color:var(--tx3)}'; document.head.appendChild(s); }

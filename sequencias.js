/* Gestão FC: sequências do time no Início (vitórias seguidas, invencibilidade, jogos sem vencer, em casa, fora, gols, por campeonato).
   Tudo sai dos jogos oficiais do próprio save. Carreira: G.mlog (temporada) e G.sqP (temporadas anteriores, guardado por keepRes na virada).
   Amistosos e jogos da base não contam. Decisão por pênaltis segue o resultado do jogo (V ou D), como em Meu Perfil.
   Jogo na lista: { r: 'V'|'E'|'D', gf, gc, on: 1 casa | 0 fora | null neutro ou não se aplica, c: competição, d: data, o: adversário }, do mais novo para o mais antigo. */
'use strict';

const SQU = { i: 0, key: '' };   // página que está na tela

const sqJ = (m, id, x) => { const h = m.h === id; return Object.assign({ r: m.r, gf: h ? m.hg : m.ag, gc: h ? m.ag : m.hg, on: null, c: null, d: m.d, o: h ? m.a : m.h }, x); };
const sqVed = (m, id) => { const h = m.h === id, a = m.pen ? m.pen : [m.hg, m.ag], f = h ? a[0] - a[1] : a[1] - a[0]; return f > 0 ? 'V' : f < 0 ? 'D' : 'E'; };
function sqJogos() {   // carreira, modo livre e online; para no primeiro jogo de outro clube, porque a passagem anterior não emenda com a atual
  const out = [], l = (G.mlog || []).concat(G.sqP || G.mlogP || []);
  for (const m of l) { if (m.fr || m.yth) continue; if (m.h !== G.me && m.a !== G.me) break; out.push(sqJ(m, G.me, { on: m.neu ? null : m.h === G.me ? 1 : 0, c: m.comp, d: m.date })); }
  return out;
}
function sqJogosMd() {   // Feminino e Kings League: o registro guarda o nome dos times
  const out = [], k = G.mode, nm = mdTm(k, mdMe()), ix = n => { const i = (k === 'fem' ? FEMC : KLC).findIndex(x => x[0] === n); return i < 0 && k === 'fem' ? 100 + FXE.findIndex(e => e.n === n) : i; };
  for (const m of xt().log) { if (m.tag === 'Seleção') continue; const h = m.side === 0; if ((h ? m.h : m.a) !== nm) break; out.push({ r: xRes(m), gf: h ? m.hg : m.ag, gc: h ? m.ag : m.hg, on: null, c: m.comp, d: m.d, o: ix(h ? m.a : m.h) }); }
  return out;
}
function sqFonte() {   // [jogos, escudo do adversário] de cada modo de jogo
  const k = G.mode;
  if (!k) return [sqJogos(), cr];
  if (k === 'fem') return [sqJogosMd(), (i, s) => i === 99 ? '' : fxCr(i, s)];
  if (k === 'kl') return [sqJogosMd(), (i, s) => i < 0 ? '' : klCr(i, s)];
  if (k === 'av') return [(G.av.mt || []).map(m => sqJ(m, G.av.my)), avCr];
  if (G.hy) return [G.hy.mt.map(m => sqJ(m, G.me, { c: hyC(m.k).n.replace(' ' + G.hy.y, '') })), ccCr];
  if (G.cc && G.me) return [G.cc.rs.slice().reverse().flatMap(d => d.rr.filter(m => m.h === G.me || m.a === G.me).map(m => sqJ(m, G.me, { r: sqVed(m, G.me), d: d.d || d.date || null }))), ccCr];
  return [[], ccCr];
}

const sqEm = c => (/^(Brasileir|Campeonato|Mundial|Paulist|Carioca|Torneio|Playoff|Intercontinental|Sul-Americano)/.test(c) ? 'no ' : 'na ') + c.replace(/^Campeonato |^Copa (?=Libertadores|Sul-Am)| Série [A-D]$| Feminin[oa]( A1)?$/, '');
const sqP = s => s.w * (/^(v|inv|e|d|sv)$/.test(s.k) ? 1.7 : 1);   // a sequência geral do time vem antes dos recortes
const SQ_BOM = { V: 1, E: 1 }, SQ_RUIM = { D: 1, E: 1 };
function sqLista(J, cs) {   // sequências em andamento, da mais forte para a mais fraca; cs: recordes da carreira
  const out = [], ix = J.map((_, i) => i);
  const run = (f, l) => { l = l || ix; let n = 0; while (n < l.length && f(J[l[n]])) n++; return { n, old: n ? l[n - 1] : -1 }; };   // old: jogo mais antigo da sequência
  const add = (k, q, tx, cor, w, rec, l) => out.push({ k, n: q.n, tx, cor, d: J[q.old].d, w: q.n * w, rec: rec || 0, js: (l || ix).slice(0, q.n) });   // js: os jogos da sequência
  const v = run(j => j.r === 'V'), e = run(j => j.r === 'E'), d = run(j => j.r === 'D'), inv = run(j => SQ_BOM[j.r]), sv = run(j => SQ_RUIM[j.r]);
  if (v.n > 1) add('v', v, 'vitórias seguidas', 'g', 1.7, cs && cs.bws);
  if (inv.n > 2 && inv.n > v.n && inv.n > e.n) add('inv', inv, 'jogos invicto', 'g', 1.1, cs && cs.bunb);
  if (e.n > 1) add('e', e, 'empates seguidos', 'y', 1.4);
  if (d.n > 1) add('d', d, 'derrotas seguidas', 'r', 1.8);
  if (sv.n > 2 && sv.n > d.n && sv.n > e.n) add('sv', sv, 'jogos sem vencer', 'r', 1.2);
  // recortes: só entram quando vão além da sequência geral, senão repetiriam a mesma informação
  const cut = (k, l, tx, min) => {
    const a = run(j => j.r === 'V', l), b = run(j => SQ_BOM[j.r], l), c = run(j => j.r === 'D', l), s = run(j => SQ_RUIM[j.r], l);
    if (a.n >= min && a.old >= v.n) add(k + 'v', a, 'vitórias seguidas ' + tx, 'g', 1, 0, l);
    if (b.n > min && b.n > a.n && b.old >= inv.n) add(k + 'i', b, 'jogos invicto ' + tx, 'g', .8, 0, l);
    if (c.n >= min && c.old >= d.n) add(k + 'd', c, 'derrotas seguidas ' + tx, 'r', 1, 0, l);
    if (s.n > min && s.n > c.n && s.old >= sv.n) add(k + 's', s, 'jogos sem vencer ' + tx, 'r', .8, 0, l);
  };
  cut('c', ix.filter(i => J[i].on === 1), 'em casa', 3); cut('f', ix.filter(i => J[i].on === 0), 'fora de casa', 3);
  [...new Set(J.map(j => j.c))].forEach(c => { const l = ix.filter(i => J[i].c === c); if (c && l.length < J.length) cut('k' + c, l, sqEm(c), 4); });
  const g = run(j => j.gf > 0), sg = run(j => !j.gf), z = run(j => !j.gc), so = run(j => j.gc > 0);
  const kl = G.mode === 'kl';   // na Kings League quase todo jogo tem gol dos dois lados
  if (g.n > 4 && g.n > v.n && !kl) add('g', g, 'jogos seguidos marcando gol', 'g', .55);
  if (sg.n > 1) add('sg', sg, 'jogos sem marcar gol', 'r', 1.3);
  if (z.n > 1) add('z', z, 'jogos sem sofrer gol', 'g', 1.3);
  if (so.n > 4 && so.n > d.n && !kl) add('so', so, 'jogos seguidos sofrendo gol', 'r', .5);
  return out.sort((a, b) => sqP(b) - sqP(a));
}
function sqFim(J) {   // o último jogo acabou com uma sequência longa: ela aparece até a próxima partida
  if (J.length < 2) return null; const u = J[0], run = f => { let n = 1; while (n < J.length && f(J[n])) n++; return n - 1; }, x = (n, tx, cor) => ({ k: 'fim', n, tx, cor, u });
  const inv = u.r === 'D' ? run(j => SQ_BOM[j.r]) : 0, v = u.r !== 'V' ? run(j => j.r === 'V') : 0, sv = u.r === 'V' ? run(j => SQ_RUIM[j.r]) : 0;
  return inv > 5 ? x(inv, 'jogos: acabou a invencibilidade', 'x') : v > 3 ? x(v, 'vitórias: acabou a sequência', 'x') : sv > 3 ? x(sv, 'jogos: acabou o jejum de vitórias', 'g') : null;
}
function sqTabela(key) {   // jogos de cada clube na liga desta temporada, do mais novo para o mais antigo
  const T_ = {}; (G.res[key] || []).forEach(l => (l || []).forEach(m => [m.h, m.a].forEach(id => (T_[id] = T_[id] || []).unshift(sqJ(m, id, { r: sqVed(m, id) }))))); return T_;
}
function sqRival() {   // sequência do próximo adversário na liga dele
  const nm = G.mode ? null : nextUserMatch(true); if (!nm) return null; const o = T(nm.h === G.me ? nm.a : nm.h), J = o && sqTabela(lkey(o))[o.id]; if (!J) return null;
  const s = sqLista(J, null).filter(q => /^(v|inv|e|d|sv)$/.test(q.k))[0]; return s && s.n > 2 ? Object.assign(s, { riv: o.id }) : null;
}
const sqTry = (f, d) => { try { return f(); } catch (e) { NWERR.push('sequências: ' + e.message); return d; } };
const sqDados = () => sqTry(() => { const [J, C] = sqFonte(); return { J, C, L: sqLista(J, G.mode ? null : G.cs), fim: sqFim(J), riv: sqTry(sqRival, null) }; }, { J: [], L: [], C: () => '', fim: null, riv: null });

// ===================== telas =====================
const sqMin = s => s.k === 'v' ? 4 : 7, sqRec = s => s.rec && s.n >= sqMin(s) && s.n >= s.rec;   // é a maior da carreira do técnico
const sqFalta = s => s.rec && s.rec >= sqMin(s) && s.n < s.rec && s.rec - s.n <= 3 ? s.rec - s.n : 0;   // quantos jogos faltam para igualar o recorde
const SQ_FOGO = '<svg class="sqg" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4C62 28 84 40 76 66C72 84 60 94 50 96C40 94 26 84 24 66C22 48 36 42 42 26C52 44 58 32 50 4Z"/></svg>';
const sqForma = (J, n) => `<span class="sqf">${J.slice(0, n).reverse().map(j => `<i class="cr ${j.r}">${j.r}</i>`).join('')}</span>`;
const sqUlt = J => `<span class="sqt f">${sqForma(J, 5)}<span><small>${J.length > 1 ? `Últimos ${Math.min(5, J.length)} jogos` : 'Último jogo'}</small></span></span>`;
const sqEsc = (js, D, n, t) => `<span class="sqr">${js.slice(0, n).reverse().map(i => D.C(D.J[i].o, t)).join('')}</span>`;   // escudos dos últimos adversários da sequência, o mais novo à direita
const sqDt = d => d ? 'desde ' + fd(d).slice(0, 5) : '';
function sqTile(s, D) {
  if (s.k === 'fim') return `<span class="sqt ${s.cor} fim"><b>${s.n}</b><span><strong>${s.tx}</strong><small class="x"><span>${s.u.gf} x ${s.u.gc} com</span>${D.C(s.u.o, 15)}</small></span></span>`;
  if (s.riv != null) return `<span class="sqt ${s.cor} riv"><b>${s.n}</b><span><strong>${nwe(s.tx)}</strong><small class="x"><span>rival:</span>${cr(s.riv, 15)}<span class="e">${tn(s.riv)}</span></small></span></span>`;
  const R = sqRec(s), f = sqFalta(s);
  return `<span class="sqt ${s.cor}${R ? ' rec' : ''}" style="--q:${Math.min(34, 6 + s.n * 3)}%">${s.cor === 'g' && s.n > 4 ? SQ_FOGO : ''}<b>${s.n}</b><span><strong>${nwe(s.tx)}</strong><small${R || f ? ' class="x"' : ''}>${R ? '<span>recorde da carreira</span>' : f ? `<span>${f > 1 ? 'faltam ' + f : 'falta 1'} p/ o recorde</span>` : sqDt(s.d)}</small>${sqEsc(s.js, D, 5, gfcLand() || innerWidth > 899 ? 14 : 17)}</span></span>`;
}
function sqTiles(D) { const t = D.L.map(s => sqTile(s, D)); if (D.fim) t.unshift(sqTile(D.fim, D)); if (D.riv) t.splice(Math.min(2, t.length), 0, sqTile(D.riv, D)); return t; }
function sqPags(D) {   // de duas em duas; quando sobra lugar, entram os últimos jogos
  const t = sqTiles(D), p = []; if (t.length % 2 || !t.length) t.push(sqUlt(D.J)); for (let i = 0; i < t.length; i += 2) p.push(t.slice(i, i + 2).join('')); return p;
}
function sqNovo(D) {   // jogo novo: volta à primeira página e o número entra com um pulso
  const k = [SKEY, G.mode || '', G.me, D.J.length, D.J[0].d].join('|'), c = k.split('|').slice(0, 3).join('|'), nv = SQU.key !== k && SQU.key.startsWith(c + '|'); if (SQU.key !== k) { SQU.key = k; SQU.i = 0; } return nv ? ' nv' : '';
}
const sqBot = (cl, h) => `<button class="panel dh-sq${cl}" data-a="sqver" aria-label="Sequências do time: ver todas">${h}</button>`;
function sqPainel() {   // faixa do Painel; vazia antes do primeiro jogo oficial
  const D = sqDados(); if (!D.J.length) return ''; const P = sqPags(D), nv = sqNovo(D); SQU.i %= P.length; return sqBot(nv, P[SQU.i]);
}
function sqMd() {   // início dos outros modos: tudo à vista, sem troca
  const D = sqDados(); if (!D.J.length) return ''; const t = sqTiles(D).slice(0, 4); if (t.length % 2 || !t.length) t.push(sqUlt(D.J)); return sqBot(' md' + sqNovo(D), t.join(''));
}
function sqRoda(e) {   // chamado pelo relógio do Painel
  const P = sqPags(sqDados()); if (P.length < 2) return; SQU.i = (SQU.i + 1) % P.length; e.classList.remove('nv'); dlSwap(e, P[SQU.i]);
}
function sqRank() {   // quem vive as maiores sequências na liga do clube
  const t = me(), T_ = sqTabela(lkey(t)), ids = Object.keys(T_); if (ids.length < 4 || !T_[G.me] || T_[G.me].length < 3) return '';
  const col = (tt, f) => {
    const l = ids.map(id => { let n = 0; while (n < T_[id].length && f(T_[id][n])) n++; return [+id, n]; }).sort((a, b) => b[1] - a[1] || (b[0] === G.me) - (a[0] === G.me)), i = l.findIndex(x => x[0] === G.me), v = l.slice(0, 4); if (i > 3) v.push(l[i]);
    return `<div><small>${tt}</small>${v.map(([id, n]) => `<div class="${id === G.me ? 'me' : ''}">${cr(id, 20)}<span>${tn(id)}</span><b>${n}</b></div>`).join('')}</div>`;
  };
  return `<div class="lab">${nwe(DNF[dv(t)] || cName(t.lg) || 'Campeonato')}: quem está em alta</div><div class="sqk">${col('Vitórias seguidas', j => j.r === 'V')}${col('Jogos invicto', j => SQ_BOM[j.r])}</div>`;
}
function sqModal() {
  const D = sqDados(), { J, L, riv } = D, c = G.mode ? null : G.cs;
  const ln = s => `<div class="sql ${s.cor}"><b>${s.n}</b><div><strong>${nwe(s.tx)}</strong><small>${[s.d ? 'Desde ' + fd(s.d) : '', sqRec(s) ? 'recorde da sua carreira' : s.rec > s.n ? `seu recorde: ${s.rec}` : ''].filter(Boolean).join(' • ')}</small>${s.rec > s.n ? `<u style="--p:${Math.round(s.n / s.rec * 100)}%"></u>` : ''}${sqEsc(s.js, D, 9, 20)}</div></div>`;
  openModal(`${X()}<h3>Sequências do time</h3><div class="mu" style="font-size:13px">Só jogos oficiais deste save${G.mode ? '' : ', sem amistosos'}.</div>
  <div class="lab">${J.length > 1 ? `Últimos ${Math.min(10, J.length)} jogos` : 'Último jogo'}</div>${sqForma(J, 10)}
  <div class="lab">Em andamento</div>${L.length ? L.map(ln).join('') : '<div class="mu">Nenhuma sequência agora. Duas vitórias seguidas já abrem uma.</div>'}
  ${riv ? `<div class="lab">Próximo adversário</div><div class="sql ${riv.cor}"><b>${riv.n}</b><div><strong>${nwe(riv.tx)}</strong><small>${tn(riv.riv)}, só na liga</small></div>${cr(riv.riv, 34)}</div>` : ''}
  ${G.mode ? '' : sqTry(sqRank, '')}
  ${c ? `<div class="lab">Recordes da sua carreira</div><div class="grid3" style="grid-template-columns:1fr 1fr"><div class="tile"><b>${c.bws || 0}</b><span>Vitórias seguidas</span></div><div class="tile"><b>${c.bunb || 0}</b><span>Jogos invicto</span></div></div>` : ''}
  ${anlOn() ? '<div class="sp"></div><button class="btn gold" style="width:100%" data-a="anlver">Ver análise do time</button>' : ''}`);
}
Object.assign(A, { sqver() { sqModal(); } });

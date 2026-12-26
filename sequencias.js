/* Gestão FC: sequências do time no Painel (vitórias seguidas, invencibilidade, jogos sem vencer, em casa, fora, gols, por campeonato).
   Tudo sai dos jogos oficiais do próprio save: G.mlog (temporada) e G.sqP (temporadas anteriores, guardado por keepRes na virada).
   Amistosos e jogos da base não contam. Decisão por pênaltis segue o resultado do jogo (V ou D), como em Meu Perfil.
   Jogo na lista: { r: 'V'|'E'|'D', gf, gc, on: 1 casa | 0 fora | null neutro, c: competição, d: data }, do mais novo para o mais antigo. */
'use strict';

const SQU = { i: 0, key: '' };   // página que está na tela

function sqJogos() {   // carreira, modo livre e online; para no primeiro jogo de outro clube, porque a passagem anterior não emenda com a atual
  const out = [], l = (G.mlog || []).concat(G.sqP || G.mlogP || []);
  for (const m of l) {
    if (m.fr || m.yth) continue; if (m.h !== G.me && m.a !== G.me) break;
    const h = m.h === G.me; out.push({ r: m.r, gf: h ? m.hg : m.ag, gc: h ? m.ag : m.hg, on: m.neu ? null : h ? 1 : 0, c: m.comp, d: m.date });
  }
  return out;
}
function sqJogosMd() {   // Feminino e Kings League
  const out = [], nm = mdTm(G.mode, mdMe());
  for (const m of xt().log) { if (m.tag === 'Seleção') continue; const h = m.side === 0; if ((h ? m.h : m.a) !== nm) break; out.push({ r: xRes(m), gf: h ? m.hg : m.ag, gc: h ? m.ag : m.hg, on: null, c: m.comp, d: m.d }); }
  return out;
}

const sqEm = c => (/^(Brasileir|Campeonato|Mundial|Paulist|Carioca|Torneio|Playoff|Intercontinental|Sul-Americano)/.test(c) ? 'no ' : 'na ') + c.replace(/^Campeonato |^Copa (?=Libertadores|Sul-Am)| Série [A-D]$| Feminin[oa]( A1)?$/, '');
const sqP = s => s.w * (/^(v|inv|e|d|sv)$/.test(s.k) ? 1.7 : 1);   // a sequência geral do time vem antes dos recortes
const SQ_BOM = { V: 1, E: 1 }, SQ_RUIM = { D: 1, E: 1 };
function sqLista(J, cs) {   // sequências em andamento, da mais forte para a mais fraca; cs: recordes da carreira
  const out = [], ix = J.map((_, i) => i);
  const run = (f, l) => { l = l || ix; let n = 0; while (n < l.length && f(J[l[n]])) n++; return { n, old: n ? l[n - 1] : -1 }; };   // old: jogo mais antigo da sequência
  const add = (k, q, tx, cor, w, rec) => out.push({ k, n: q.n, tx, cor, d: J[q.old].d, w: q.n * w, rec: rec || 0 });
  const v = run(j => j.r === 'V'), e = run(j => j.r === 'E'), d = run(j => j.r === 'D'), inv = run(j => SQ_BOM[j.r]), sv = run(j => SQ_RUIM[j.r]);
  if (v.n > 1) add('v', v, 'vitórias seguidas', 'g', 1.7, cs && cs.bws);
  if (inv.n > 2 && inv.n > v.n && inv.n > e.n) add('inv', inv, 'jogos invicto', 'g', 1.1, cs && cs.bunb);
  if (e.n > 1) add('e', e, 'empates seguidos', 'y', 1.4);
  if (d.n > 1) add('d', d, 'derrotas seguidas', 'r', 1.8);
  if (sv.n > 2 && sv.n > d.n && sv.n > e.n) add('sv', sv, 'jogos sem vencer', 'r', 1.2);
  // recortes: só entram quando vão além da sequência geral, senão repetiriam a mesma informação
  const cut = (k, l, tx, min) => {
    const a = run(j => j.r === 'V', l), b = run(j => SQ_BOM[j.r], l), c = run(j => j.r === 'D', l), s = run(j => SQ_RUIM[j.r], l);
    if (a.n >= min && a.old >= v.n) add(k + 'v', a, 'vitórias seguidas ' + tx, 'g', 1);
    if (b.n > min && b.n > a.n && b.old >= inv.n) add(k + 'i', b, 'jogos invicto ' + tx, 'g', .8);
    if (c.n >= min && c.old >= d.n) add(k + 'd', c, 'derrotas seguidas ' + tx, 'r', 1);
    if (s.n > min && s.n > c.n && s.old >= sv.n) add(k + 's', s, 'jogos sem vencer ' + tx, 'r', .8);
  };
  cut('c', ix.filter(i => J[i].on === 1), 'em casa', 3); cut('f', ix.filter(i => J[i].on === 0), 'fora de casa', 3);
  [...new Set(J.map(j => j.c))].forEach(c => { const l = ix.filter(i => J[i].c === c); if (c && l.length < J.length) cut('k' + c, l, sqEm(c), 4); });
  const g = run(j => j.gf > 0), sg = run(j => !j.gf), z = run(j => !j.gc), so = run(j => j.gc > 0);
  const kl = G.mode === 'kl';   // na Kings League quase todo jogo tem gol dos dois lados
  if (g.n > 4 && !kl) add('g', g, 'jogos seguidos marcando gol', 'g', .55);
  if (sg.n > 1) add('sg', sg, 'jogos sem marcar gol', 'r', 1.3);
  if (z.n > 1) add('z', z, 'jogos sem sofrer gol', 'g', 1.3);
  if (so.n > 4 && !kl) add('so', so, 'jogos seguidos sofrendo gol', 'r', .5);
  return out.sort((a, b) => sqP(b) - sqP(a));
}
const sqDados = () => { try { const J = G.mode ? sqJogosMd() : sqJogos(); return { J, L: sqLista(J, G.mode ? null : G.cs) }; } catch (e) { NWERR.push('sequências: ' + e.message); return { J: [], L: [] }; } };

// ===================== telas =====================
const sqRec = s => s.rec && s.n >= (s.k === 'v' ? 4 : 7) && s.n >= s.rec;   // é a maior da carreira do técnico
const sqForma = (J, n) => `<span class="sqf">${J.slice(0, n).reverse().map(j => `<i class="cr ${j.r}">${j.r}</i>`).join('')}</span>`;
const sqUlt = J => `<span class="sqt f">${sqForma(J, 5)}<span><small>${J.length > 1 ? `Últimos ${Math.min(5, J.length)} jogos` : 'Último jogo'}</small></span></span>`;
const sqTile = s => `<span class="sqt ${s.cor}"><b>${s.n}</b><span><strong>${nwe(s.tx)}</strong><small>${sqRec(s) ? 'recorde da sua carreira' : 'desde ' + fd(s.d).slice(0, 5)}</small></span></span>`;
function sqPags({ J, L }) {   // de duas em duas; quando sobra lugar, entram os últimos jogos
  const t = L.map(sqTile), p = []; if (t.length % 2 || !t.length) t.push(sqUlt(J)); for (let i = 0; i < t.length; i += 2) p.push(t.slice(i, i + 2).join('')); return p;
}
function sqPainel() {   // faixa do Painel; vazia antes do primeiro jogo oficial
  const D = sqDados(); if (!D.J.length) return ''; const P = sqPags(D), k = [SKEY, G.me, D.J.length, D.J[0].d].join('|');
  if (SQU.key !== k) { SQU.key = k; SQU.i = 0; } SQU.i %= P.length;
  return `<button class="panel dh-sq" data-a="sqver" aria-label="Sequências do time: ver todas">${P[SQU.i]}</button>`;
}
function sqMd() {   // início do Feminino e da Kings League: tudo à vista, sem troca
  const D = sqDados(); if (!D.J.length) return ''; const t = D.L.slice(0, 4).map(sqTile); if (t.length % 2 || !t.length) t.push(sqUlt(D.J));
  return `<button class="panel dh-sq md" data-a="sqver" aria-label="Sequências do time: ver todas">${t.join('')}</button>`;
}
function sqRoda(e) {   // chamado pelo relógio do Painel
  const P = sqPags(sqDados()); if (P.length < 2) return; SQU.i = (SQU.i + 1) % P.length; dlSwap(e, P[SQU.i]);
}
function sqModal() {
  const { J, L } = sqDados(), c = G.mode ? null : G.cs, ln = s => `<div class="sql ${s.cor}"><b>${s.n}</b><div><strong>${nwe(s.tx)}</strong><small>Desde ${fd(s.d)}${sqRec(s) ? ' • recorde da sua carreira' : s.rec > s.n ? ` • seu recorde: ${s.rec}` : ''}</small></div></div>`;
  openModal(`${X()}<h3>Sequências do time</h3><div class="mu" style="font-size:13px">Só jogos oficiais deste save, sem amistosos.</div>
  <div class="lab">Últimos ${Math.min(10, J.length)} jogos</div>${sqForma(J, 10)}
  <div class="lab">Em andamento</div>${L.length ? L.map(ln).join('') : '<div class="mu">Nenhuma sequência agora. Duas vitórias seguidas já abrem uma.</div>'}
  ${c ? `<div class="lab">Recordes da sua carreira</div><div class="grid3" style="grid-template-columns:1fr 1fr"><div class="tile"><b>${c.bws || 0}</b><span>Vitórias seguidas</span></div><div class="tile"><b>${c.bunb || 0}</b><span>Jogos invicto</span></div></div>` : ''}`);
}
Object.assign(A, { sqver() { sqModal(); } });

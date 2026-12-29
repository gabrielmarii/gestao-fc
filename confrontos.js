/* Gestão FC: aba Confrontos (Início › Confrontos). Retrospecto contra cada clube, comparação dos dois times hoje, próximo encontro e lista de todos os adversários.
   Prefixo cfn. Só lê o jogo, menos cfnAdd, que guarda cada jogo oficial no retrospecto do seu clube (me().h2h[id]):
   { w, d, l: vitórias, empates e derrotas (pênaltis contam como empate), rec: até 20 jogos, do mais novo para o mais antigo,
     x: somas de todos os jogos { j, gf, gc, c/f/n: [V, E, D] em casa, fora e em campo neutro, bw/bl: maior vitória e maior derrota, ar/ao: { nome: gols } seus e do rival } }
   Jogo em rec: { date, comp, h, a, hg, ag, rd: rodada ou fase, neu, pen: [mandante, visitante], g: [[nome, 1 seu | 0 rival, minuto]] }.
   Saves de antes da v191 não têm x: as somas começam pelos jogos que estavam em rec (até 12), e os artilheiros só contam a partir daí. */
'use strict';

const CFNR = 20;
const cfnTot = h => h ? h.w + h.d + h.l : 0, cfnH = id => me().h2h[id] || { w: 0, d: 0, l: 0, rec: [] };
const cfnGl = r => r.h === G.me ? [r.hg, r.ag] : [r.ag, r.hg], cfnR = r => { const [f, a] = cfnGl(r); return f > a ? 'V' : f < a ? 'D' : 'E'; };
function cfnFill(r) {   // jogo guardado por versão antiga: rodada, campo neutro e pênaltis ainda estão no registro da temporada
  if (r.rd != null) return r; const m = (G.mlog || []).concat(G.sqP || []).find(m => m.date === r.date && m.h === r.h && m.a === r.a); if (!m) return r;
  return Object.assign({}, r, m.round != null ? { rd: m.round } : null, m.neu ? { neu: 1 } : null, m.pen ? { pen: m.pen } : null);
}
function cfnSum(x, r) {   // soma um jogo
  const [f, a] = cfnGl(r), k = cfnR(r), i = 'VED'.indexOf(k), z = { f, a, d: r.date, c: r.comp }; x.j++; x.gf += f; x.gc += a; x[r.neu ? 'n' : r.h === G.me ? 'c' : 'f'][i]++;
  const up = b => !b || Math.abs(f - a) > Math.abs(b.f - b.a) || Math.abs(f - a) === Math.abs(b.f - b.a) && f + a > b.f + b.a;
  if (k === 'V' && up(x.bw)) x.bw = z; if (k === 'D' && up(x.bl)) x.bl = z;
  (r.g || []).forEach(([n, s]) => { const o = s ? x.ar : x.ao; o[n] = (o[n] || 0) + 1; }); return x;
}
const cfnX = h => h.x || h.rec.slice().reverse().map(cfnFill).reduce(cfnSum, { j: 0, gf: 0, gc: 0, c: [0, 0, 0], f: [0, 0, 0], n: [0, 0, 0], ar: {}, ao: {} });
function cfnAdd(h, res, m) {   // chamado por userResult depois de cada jogo oficial
  const r = { date: m.date, comp: m.comp, h: res.h, a: res.a, hg: res.hg, ag: res.ag }; if (m.round != null) r.rd = m.round; if (res.neu) r.neu = 1; if (res.pen) r.pen = res.pen;
  const g = (res.ev || []).filter(e => e.t === 'g' && e.name).map(e => [e.name, e.team === G.me ? 1 : 0, e.m]).sort((a, b) => a[2] - b[2]); if (g.length) r.g = g;
  h.x = cfnSum(cfnX(h), r); h[{ V: 'w', E: 'd', D: 'l' }[cfnR(r)]]++; h.rec.unshift(r); if (h.rec.length > CFNR) h.rec.length = CFNR;
}

// ---------- contas ----------
const cfnPc = h => Math.round((h.w * 3 + h.d) / (cfnTot(h) * 3) * 100);   // aproveitamento
const cfnTag = h => { const n = cfnTot(h); return n < 3 ? null : h.w / n >= .6 ? ['Freguês', 'V'] : h.l / n >= .6 ? ['Carrasco', 'D'] : ['Equilibrado', 'E']; };
function cfnSeq(h) {   // sequência em andamento contra o clube
  const l = h.rec.map(cfnR), run = f => { const i = l.findIndex(r => !f(r)); return i < 0 ? l.length : i; }, v = run(r => r === 'V'), d = run(r => r === 'D'), i = run(r => r !== 'D'), s = run(r => r !== 'V');
  return v > 1 ? [`Você venceu os últimos ${v}`, 'V'] : d > 1 ? [`Eles venceram os últimos ${d}`, 'D'] : i > 2 ? [`Você não perde há ${i} jogos`, 'V'] : s > 2 ? [`Você não vence há ${s} jogos`, 'D'] : null;
}
const cfnUp = () => { const s = new Set(); return nextGames(80).filter(m => !YOUTH.includes(m.k)).map(m => ({ m, o: m.h === G.me ? m.a : m.h })).filter(x => T(x.o) && !s.has(x.o) && s.add(x.o)); };   // próximo jogo marcado contra cada adversário
const cfnRiv = () => G.teams.filter(t => t.id !== G.me && nwRiv(me(), t)).sort((a, b) => !!rivNm(me().name, b.name) - !!rivNm(me().name, a.name) || b.rep - a.rep);
function cfnForm(t) {   // últimos 5 jogos do clube na liga
  const o = []; const L = (G.res || {})[lkey(t)] || []; for (let i = L.length - 1; i >= 0 && o.length < 5; i--) { const m = (L[i] || []).find(m => m && (m.h === t.id || m.a === t.id)); if (m && m.hg != null) { const d = m.h === t.id ? m.hg - m.ag : m.ag - m.hg; o.push(d > 0 ? 'V' : d < 0 ? 'D' : 'E'); } } return o;
}
function cfnOdds(o, home, neu) {   // chances se os dois jogassem hoje, com a mesma conta das partidas e sem o efeito do clima e da torcida
  const t = me(), w = WX.sol, l = getLineup(t), q = getLineup(o), z = simLam(home ? t : o, home ? o : t, home ? l : q, home ? q : l, { neu }, { g: w.g, eq: w.eq, hot: false, pub: { pts: 0 } }); return home ? anlOdds(z.lh, z.la) : anlOdds(z.la, z.lh);
}

// ---------- quadros ----------
const cfnBar = (v, e, d, f) => `<div class="anlo">${[[v, 'g'], [e, 'y'], [d, 'r']].map(([n, c]) => n ? `<i class="${c}" style="flex:${n}">${f ? f(n) : n}</i>` : '').join('')}</div>`;
const cfnOd = z => { const v = Math.round(z.v * 100), d = Math.round(z.d * 100); return cfnBar(v, 100 - v - d, d, n => n + '%') + `<div class="anlk"><span>Vitória</span><span>Empate</span><span>Derrota</span></div>`; };
const cfnRd = r => r.rd == null ? '' : /^\d+$/.test(r.rd) ? 'Rodada ' + r.rd : String(r.rd);
function cfnStrip(oid, up) {   // atalhos: próximos adversários, clássicos e a busca
  const s = new Set(), it = (id, tx) => { if (s.has(id)) return ''; s.add(id); const t = T(id); return `<button class="cfs1 ${id === oid ? 'on' : ''}" data-a="cfnsel" data-id="${id}" aria-label="${nwe(t.name)}, ${tx}">${crest(t, 34)}<b>${nwe(t.short || t.name)}</b><small>${tx}</small></button>`; };
  const nx = up.slice(0, 4).map(x => it(x.o, fd(x.m.ev.date).slice(0, 5))).join(''), rv = cfnRiv().filter(t => rivNm(me().name, t.name)).slice(0, 6).map(t => it(t.id, 'Clássico')).join('');
  return `<div class="cfs"><button class="cfs1 cfsq" data-a="cfnfind"><span>🔍</span><b>Buscar</b><small>clube</small></button>${s.has(oid) ? '' : it(oid, 'Escolhido')}${nx}${rv}</div>`;
}
function cfnHero(o, h) {
  const t = me(), n = cfnTot(h), x = cfnX(h), rv = nwRiv(t, o), tg = cfnTag(h), sq = cfnSeq(h), side = q => `<div class="cfc" data-a="club" data-id="${q.id}" role="button"><span class="fgr" style="--fc:${q.c1}">${crest(q, 62)}</span><b>${nwe(q.name)}</b></div>`;
  const tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`, chips = [rv && `<span class="badge cfn-r">${nwe(rv)}</span>`, tg && `<span class="badge cfn-${tg[1]}">${tg[0]}</span>`, sq && `<span class="badge cfn-${sq[1]}">${sq[0]}</span>`].filter(Boolean).join(' ');
  return panel('Retrospecto', '📊', `<div class="cfh">${side(t)}<div class="cfv">${n ? `<b>${n}</b><small>${n === 1 ? 'jogo' : 'jogos'}</small>` : '<b>x</b>'}</div>${side(o)}</div>${chips ? `<div class="cfg">${chips}</div>` : ''}`
    + (n ? cfnBar(h.w, h.d, h.l) + `<div class="anlk"><span>${anlPl(h.w, 'vitória', 'vitórias')}</span><span>${anlPl(h.d, 'empate', 'empates')}</span><span>${anlPl(h.l, 'derrota', 'derrotas')}</span></div><div class="grid3" style="margin-top:12px">${tile(x.gf + ' x ' + x.gc, 'Gols')}${tile(anl1(x.gf / x.j) + ' x ' + anl1(x.gc / x.j), 'Gols por jogo')}${tile(cfnPc(h) + '%', 'Aproveitamento')}</div>${x.j < n ? `<div class="mu cfx">Os gols contam os ${x.j} jogos mais recentes: os anteriores não ficaram guardados.</div>` : ''}`
      : `<div class="cfe">Vocês ainda não se enfrentaram desde que você assumiu o clube. Veja abaixo como os dois times chegam hoje.</div>`));
}
function cfnNext(o, up) {   // próximo encontro marcado, ou como seria se jogassem hoje
  const u = up.find(x => x.o === o.id), tc = `<div class="mu cfx">${nwe(o.name)} joga no ${o.form || '4-4-2'}, estilo ${STY[STY[o.style] ? o.style : 'eq'][0].toLowerCase()}.</div>`;
  if (!u) return panel('Se jogassem hoje', '🎯', `<div class="lab" style="margin-top:0">Na sua casa</div>${cfnOd(cfnOdds(o, true))}<div class="lab">Na casa do ${nwe(o.name)}</div>${cfnOd(cfnOdds(o, false))}${tc}`);
  const m = u.m, home = m.h === G.me, st = evInfo(m.ev).st, d = daysTo(G.date, m.ev.date); let z = null, nx = up[0] === u;
  if (nx) { const p = anlProx(); if (p && p.o.id === o.id) z = p.base; } if (!z) z = cfnOdds(o, home, !!m.arena);
  return panel('Próximo encontro', '📅', `<div class="cfm">${compLogo(m.k, m.comp)}<div class="g"><b>${nwe(m.comp)}</b><small>${st ? nwe(st) + ' • ' : ''}${m.arena ? 'Campo neutro: ' + nwe(m.arena) : (home ? 'Em casa: ' : 'Fora: ') + nwe(T(m.h).arena)}</small></div><div class="cfd"><b>${fd(m.ev.date).slice(0, 5)}</b><small>${d < 1 ? 'hoje' : d === 1 ? 'amanhã' : 'em ' + d + ' dias'}</small></div></div>${cfnOd(z)}${tc}${nx ? '<button class="btn sm ghost" style="width:100%;margin-top:10px" data-a="anlver">Ver a análise do jogo</button>' : ''}`);
}
function cfnComp(o) {   // os dois times lado a lado
  const t = me(), a = strengthOf(t, getLineup(t)), b = strengthOf(o, getLineup(o)), vl = q => q.squad.map(P).filter(Boolean).reduce((s, p) => s + plVal(p), 0), va = vl(t), vb = vl(o);
  const f = (x, y, l) => [Math.round(x), Math.round(y), l, Math.max(4, x - 45), Math.max(4, y - 45)], rows = [f(a.ovr, b.ovr, 'Força dos titulares'), f(a.atk, b.atk, 'Ataque'), f(a.mid, b.mid, 'Meio-campo'), f(a.def, b.def, 'Defesa'), [money(va), money(vb), 'Valor do elenco', va, vb]];
  const ps = q => { const s = q.s && q.s.j ? standings(lkey(q)) : [], i = s.indexOf(q); return i < 0 ? 0 : i + 1; }, pa = ps(t), pb = ps(o); if (pa && pb && lkey(t) === lkey(o)) { const n = standings(lkey(t)).length + 1; rows.push([pa + 'º', pb + 'º', 'Posição na tabela', n - pa, n - pb]); }
  const fa = cfnForm(t), fb = cfnForm(o), fm = l => `<div class="form">${l.slice().reverse().map(r => `<i class="${r}">${r}</i>`).join('')}</div>`;
  return panel('Como chegam hoje', '⚖️', `<div class="cfl"><span>${crest(t, 24)}<b>${nwe(t.name)}</b></span><span><b>${nwe(o.name)}</b>${crest(o, 24)}</span></div><div class="lvst anlt">${rows.map(([x, y, l, p, q]) => `<div class="st"><b>${x}</b><span class="mu">${l}</span><b>${y}</b><div class="bb"><i style="width:${p + q ? R.clamp(p / (p + q) * 100, 6, 94) : 50}%"></i><u></u></div></div>`).join('')}</div>${fa.length && fb.length ? `<div class="lab" style="text-align:center">Últimos jogos na liga</div><div class="cfl">${fm(fa)}${fm(fb)}</div>` : ''}`);
}
function cfnStars(o) {
  const l = t => t.squad.map(P).filter(Boolean).sort((a, b) => b.ovr - a.ovr).slice(0, 3), row = p => `<div class="cfp" data-a="player" data-id="${p.id}" role="button">${ftFace(p, 34)}<div><b>${nwe(p.name)}</b><small>${p.pos}${p.inj ? ' • lesionado' : p.susp ? ' • suspenso' : ''}</small></div>${ov(p.ovr)}</div>`;
  return panel('Destaques', '⭐', `<div class="cfk"><div>${l(me()).map(row).join('')}</div><div>${l(o).map(row).join('')}</div></div>`);
}
function cfnGames(o, h) {
  const n = cfnTot(h); if (!n) return ''; const u = ui(), F = { all: 'Todos', home: 'Em casa', away: 'Fora' }, fl = F[u.h2hf] ? u.h2hf : 'all', L = h.rec.map(cfnFill), l = L.filter(r => fl === 'all' || !r.neu && (r.h === G.me) === (fl === 'home')), mx = u.cfnm ? l.length : 6;
  const gs = (r, s) => { const c = {}; (r.g || []).filter(g => g[1] === s).forEach(g => { (c[g[0]] = c[g[0]] || []).push(g[2] + "'"); }); return Object.entries(c).map(([k, m]) => nwe(k) + ' ' + m.join(', ')).join(' • '); };
  const row = r => { const k = cfnR(r), [f, a] = cfnGl(r), a1 = gs(r, 1), a0 = gs(r, 0), pn = r.pen && (r.h === G.me ? r.pen : r.pen.slice().reverse()); return `<div class="cfr"><i class="cr ${k}">${k}</i><div class="g"><div class="cfrt">${compLogo('', r.comp)}<b>${nwe(r.comp)}</b></div><small>${[fd(r.date), cfnRd(r), r.neu ? 'Campo neutro' : r.h === G.me ? 'Em casa' : 'Fora'].filter(Boolean).map(nwe).join(' • ')}</small>${a1 ? `<small class="cfn-g">⚽ ${a1}</small>` : ''}${a0 ? `<small>⚽ ${a0} (${nwe(o.short || o.name)})</small>` : ''}</div><div class="cfrs"><b>${f} x ${a}</b>${Array.isArray(pn) ? `<small>${pn[0]} x ${pn[1]} pên.</small>` : ''}</div></div>`; };
  return panel('Últimos jogos', '🕑', (L.length > 1 ? `<div class="cff">${Object.keys(F).map(k => `<div class="chip ${fl === k ? 'on' : ''}" data-a="cfnf" data-v="${k}" role="button">${F[k]}</div>`).join('')}</div>` : '') + (l.slice(0, mx).map(row).join('') || '<div class="mu">Nenhum jogo com esse filtro.</div>') + (l.length > mx ? `<button class="btn sm ghost" style="width:100%;margin-top:10px" data-a="cfnm">Ver mais ${l.length - mx}</button>` : '') + (n > L.length ? `<div class="mu cfx">Ficam guardados os ${L.length} jogos mais recentes de ${n}.</div>` : ''));
}
function cfnNums(o, h) {   // casa e fora, maiores placares e artilheiros
  if (!cfnTot(h)) return ''; const x = cfnX(h), ln = (l, v) => { const n = v[0] + v[1] + v[2]; return n ? `<tr><td class="l"><b>${l}</b></td><td>${n}</td><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td><td><b>${Math.round((v[0] * 3 + v[1]) / n / 3 * 100)}%</b></td></tr>` : ''; };
  const pl = (z, l, c) => z ? `<div class="cfr"><i class="cr ${c}">${c}</i><div class="g"><b>${l}</b><small>${nwe(z.c)} • ${fd(z.d)}</small></div><div class="cfrs"><b>${z.f} x ${z.a}</b></div></div>` : '';
  const ar = q => Object.entries(q).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, g]) => `<div class="cfa"><span>${nwe(n)}</span><b>${g}</b></div>`).join('') || '<div class="mu">Ninguém ainda</div>', any = Object.keys(x.ar).length + Object.keys(x.ao).length;
  return panel('Números do confronto', '📈', `<table class="tbl"><tr><th class="l">Onde</th><th>J</th><th>V</th><th>E</th><th>D</th><th>Aprov.</th></tr>${ln('Em casa', x.c)}${ln('Fora', x.f)}${ln('Campo neutro', x.n)}</table>${pl(x.bw, 'Maior vitória', 'V')}${pl(x.bl, 'Maior derrota', 'D')}${any ? `<div class="lab">Artilheiros do confronto</div><div class="cfk"><div>${ar(x.ar)}</div><div>${ar(x.ao)}</div></div>` : ''}`);
}
function cfnAll(oid) {   // retrospecto contra todos os clubes já enfrentados
  const u = ui(), H = me().h2h, L = Object.keys(H).filter(k => cfnTot(H[k]) && T(+k)).map(k => ({ t: T(+k), h: H[k], n: cfnTot(H[k]) })); if (!L.length) return '';
  const S = { j: ['Mais jogos', (a, b) => b.n - a.n || b.h.w - a.h.w], w: ['Fregueses', (a, b) => (b.h.w - b.h.l) - (a.h.w - a.h.l) || b.h.w - a.h.w], l: ['Carrascos', (a, b) => (b.h.l - b.h.w) - (a.h.l - a.h.w) || b.h.l - a.h.l] }, s = S[u.cfns] ? u.cfns : 'j';
  const l = L.filter(x => s === 'j' || (s === 'w' ? x.h.w > x.h.l : x.h.l > x.h.w)).sort((a, b) => S[s][1](a, b) || b.t.rep - a.t.rep), mx = u.cfna ? l.length : 8;
  return panelNP('Todos os adversários', '📋', `<div class="cff" style="padding:10px 12px 4px">${Object.keys(S).map(k => `<div class="chip ${s === k ? 'on' : ''}" data-a="cfns" data-v="${k}" role="button">${S[k][0]}</div>`).join('')}</div>${l.length ? `<table class="tbl"><tr><th class="l">Clube</th><th>J</th><th>V</th><th>E</th><th>D</th><th>Aprov.</th></tr>${l.slice(0, mx).map(x => `<tr class="${x.t.id === oid ? 'me' : ''}" data-a="cfnsel" data-id="${x.t.id}"><td class="l"><div class="cl">${crest(x.t, 24)}<span class="tbw">${nwe(x.t.name)}</span></div></td><td>${x.n}</td><td>${x.h.w}</td><td>${x.h.d}</td><td>${x.h.l}</td><td><b class="${x.h.w > x.h.l ? 'neon' : x.h.w < x.h.l ? 'red' : ''}">${cfnPc(x.h)}%</b></td></tr>`).join('')}</table>` : `<div class="mu" style="padding:6px 14px 14px">${s === 'w' ? 'Nenhum clube com mais derrotas do que vitórias contra você.' : 'Ninguém leva vantagem sobre você.'}</div>`}${l.length > mx ? `<div style="padding:10px 12px 12px"><button class="btn sm ghost" style="width:100%" data-a="cfna">Ver todos os ${l.length}</button></div>` : ''}`, anlPl(L.length, 'clube', 'clubes'));
}
function tH2H() {
  const u = ui(), up = cfnUp(), id = u.h2h && u.h2h !== G.me && T(u.h2h) ? u.h2h : up.length ? up[0].o : G.teams.find(x => x.id !== G.me).id, o = T(id), h = cfnH(id), tr = (k, f) => { try { return f(); } catch (e) { NWERR.push('confrontos ' + k + ': ' + e.message); return ''; } };
  const n = cfnTot(h), cp = tr('times', () => cfnComp(o)), al = `<div class="cfz">${tr('todos', () => cfnAll(id))}</div>`, sm = h.rec.length < 3;   // com poucos jogos entre os dois, a lista geral completa a coluna do retrospecto
  return cfnStrip(id, up) + `<div class="cfw"><div>${cfnHero(o, h)}${n ? tr('jogos', () => cfnGames(o, h)) + tr('números', () => cfnNums(o, h)) : cp}${sm ? al : ''}</div><div>${tr('próximo', () => cfnNext(o, up))}${n ? cp : ''}${tr('destaques', () => cfnStars(o))}${sm ? '' : al}</div></div>`;
}

// ---------- busca de clube ----------
const CFNS = { f: 'dv', q: '' };
function cfnList() {
  const t = me(), H = t.h2h, q = nwNorm(CFNS.q).trim(), n = x => cfnTot(H[x.id]); let l = G.teams.filter(x => x.id !== G.me);
  if (q) l = l.filter(x => nwNorm(x.name).includes(q)); else if (CFNS.f === 'pl') l = l.filter(n); else if (CFNS.f === 'cl') l = cfnRiv(); else if (CFNS.f === 'dv') l = l.filter(x => dv(x) === dv(t) && lkey(x) === lkey(t) && !x.ext === !t.ext);
  const s0 = x => nwNorm(x.name).startsWith(q) ? 1 : 0; l.sort((a, b) => q ? s0(b) - s0(a) || b.rep - a.rep : CFNS.f === 'pl' ? n(b) - n(a) || b.rep - a.rep : CFNS.f === 'cl' ? 0 : b.rep - a.rep);
  return l.slice(0, 40).map(x => { const h = H[x.id], k = n(x); return `<div class="rowb" data-a="cfnsel" data-id="${x.id}" role="button">${crest(x, 32)}<div class="g"><b>${nwe(x.name)}</b><div><small>${nwe(clubKind(x))}${k ? ` • ${h.w}V ${h.d}E ${h.l}D` : ''}</small></div></div></div>`; }).join('') + (l.length > 40 ? `<div class="mu" style="padding:10px 2px">Mais ${l.length - 40} clubes. Digite o nome para achar.</div>` : l.length ? '' : `<div class="mu" style="padding:10px 2px">${q ? 'Nenhum clube com esse nome.' : 'Nenhum clube por aqui ainda.'}</div>`);
}
function cfnFind() {
  openModal(`${X()}<h3>Escolher adversário</h3><input id="cfnq" type="search" placeholder="Nome do clube" autocomplete="off" aria-label="Nome do clube" value="${nwe(CFNS.q)}" style="width:100%;margin:10px 0 8px"><div class="cff" id="cfnt">${[['dv', 'Minha divisão'], ['pl', 'Já enfrentei'], ['cl', 'Clássicos'], ['all', 'Todos']].map(([k, l]) => `<div class="chip ${CFNS.f === k ? 'on' : ''}" data-a="cfnt" data-v="${k}" role="button">${l}</div>`).join('')}</div><div id="cfnl">${cfnList()}</div>`);
}
const cfnRef = () => { const l = document.getElementById('cfnl'); if (l) l.innerHTML = cfnList(); };
document.addEventListener('input', e => { if (e.target && e.target.id === 'cfnq') { CFNS.q = e.target.value; cfnRef(); } });
Object.assign(A, {
  cfnsel(d) { const u = ui(), up = cfnUp()[0]; u.h2h = up && up.o === +d.id ? null : +d.id; u.h2hf = 'all'; u.cfnm = 0; CFNS.q = ''; closeModal(); render(); window.scrollTo(0, 0); },   // o próximo adversário é a escolha padrão: segue o calendário
  cfnfind() { CFNS.q = ''; cfnFind(); }, cfnf(d) { ui().h2hf = d.v; ui().cfnm = 0; render(); }, cfnm() { ui().cfnm = 1; render(); }, cfns(d) { ui().cfns = d.v; ui().cfna = 0; render(); }, cfna() { ui().cfna = 1; render(); },
  cfnt(d) { CFNS.f = d.v; CFNS.q = ''; const q = document.getElementById('cfnq'); if (q) q.value = ''; document.querySelectorAll('#cfnt .chip').forEach(c => c.classList.toggle('on', c.dataset.v === d.v)); cfnRef(); }
});
document.head.insertAdjacentHTML('beforeend', `<style>
.cfw{display:grid}.cfw>div{min-width:0}@media(min-width:900px){.cfw{grid-template-columns:1fr 1fr;align-items:start}}@media(max-width:899px){.cfw>div{display:contents}.cfw>div>*{order:3;min-width:0}.cfw>div:first-child>:first-child{order:0}.cfw>div:last-child>:first-child{order:1}.cfw>div:last-child>:nth-child(2){order:2}.cfw>div>.cfz.cfz{order:4}}
.cfs{display:flex;gap:8px;overflow-x:auto;padding:12px 16px 2px;scrollbar-width:none}.cfs::-webkit-scrollbar{display:none}.cfs1{flex:0 0 70px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px 7px;border:3px solid var(--al-pap);border-radius:7px;background:var(--s1);color:var(--tx);font-family:var(--ui);cursor:pointer}.cfs1 b{font-size:13px;line-height:1.1}.cfs1 small{font-size:11.5px;color:var(--tx2);line-height:1.2}.cfs1.on{background:var(--al-vm);border-color:var(--al-bt)}.cfs1.on :is(b,small){color:#fff}.cfsq span{height:34px;display:grid;place-items:center}.cfsq .ei{width:24px;height:24px}
.cfh{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;text-align:center}.cfc{cursor:pointer;min-width:0;display:flex;flex-direction:column;align-items:center}.cfc>b{display:block;margin-top:8px;font-size:15px;line-height:1.2;overflow-wrap:anywhere}.cfv b{display:block;font:400 34px/1 var(--al-t,var(--disp))}.cfv small{font-size:13px;color:var(--tx2)}
.cfg{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0}.cfh+.anlo,.cfh+.cfe{margin-top:14px}.cfe{text-align:center;font-size:14px;line-height:1.45;color:var(--tx2)}.cfx{font-size:12.5px;margin-top:9px;line-height:1.4}
.badge.cfn-V{background:var(--oks);color:var(--ok);border-color:var(--okb)}.badge.cfn-D{background:var(--das);color:var(--da);border-color:var(--dab)}.badge.cfn-E{background:var(--s2);color:var(--tx2);border-color:var(--bd2)}.badge.cfn-r{background:var(--gos);color:var(--go);border-color:var(--gob)}
.cfm{display:flex;align-items:center;gap:10px;margin-bottom:12px}.cfm .g{flex:1;min-width:0}.cfm small{display:block;color:var(--tx2);font-size:12.5px;line-height:1.35}.cfd{text-align:right;white-space:nowrap}.cfd b{font-size:19px}
.cfl{display:flex;justify-content:space-between;gap:10px;margin-bottom:8px}.cfl>span{display:flex;align-items:center;gap:7px;min-width:0;font-size:13.5px}.cfl>span:last-child{text-align:right}
.cfw .anlt .st{grid-template-columns:76px 1fr 76px}
.cfk{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.cfk>div{min-width:0}.cfp{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--bd);cursor:pointer}.cfp:first-child{border-top:0}.cfp>div{flex:1;min-width:0}.cfp b{display:block;font-size:13.5px;line-height:1.2;overflow-wrap:anywhere}.cfp small{color:var(--tx2);font-size:12px}
.cff{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.cfr{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--bd)}.cff+.cfr{border-top:0}.cfr>i{flex:0 0 auto}.cfr .g{flex:1;min-width:0}.cfr small{display:block;font-size:12.5px;color:var(--tx2);line-height:1.4}.cfr .cfn-g{color:var(--tx)}.cfrt{display:flex;align-items:center;gap:6px}.cfrt b,.cfr .g>b{font-size:14px;line-height:1.25}.cfrs{text-align:right;white-space:nowrap}.cfrs b{font-size:19px}
.cfa{display:flex;justify-content:space-between;gap:8px;padding:5px 0;font-size:13.5px}.cfa span{min-width:0;overflow-wrap:anywhere}
@media(max-width:480px){.cfk{gap:0 12px}.cfp{gap:6px}.cfp b{font-size:13px}}@media(max-width:400px){.cfp{position:relative}.cfp>div{padding-bottom:4px}.cfp small{margin-top:5px;display:block;font-size:11.5px}.cfp>.ovr{position:absolute;right:0;bottom:7px;font-size:13px;min-width:0;padding:2px 5px}}</style>`);

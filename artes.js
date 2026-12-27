/* Gestão FC: aba Artes de cada competição (Competições › Artes), no estilo dos perfis oficiais.
   Ligas: agenda, giro da rodada, classificação, públicos, confrontos, seleção, destaques, G5. Copas: duelo, final, confrontos da fase, chave, grupos, campanhas, países.
   Cada arte devolve o HTML do cartaz, ou '' quando ainda não há o que mostrar. Campeões e finais: só os deste save. */
'use strict';
const AT_NM = { cop: 'Copinha', liga: 'Brasileirão', b: 'Série B', c: 'Série C', d: 'Série D', copa: 'Copa do Brasil', sup: 'Supercopa Rei', rec: 'Recopa', lib: 'Libertadores', sula: 'Sul-Americana', inter: 'Intercontinental', mund: 'Mundial de Clubes', ucl: 'Champions League', uel: 'Europa League', uecl: 'Conference League', ENG: 'Premier League', cdr: 'Copa do Rei', sesp: 'Supercopa da Espanha' };
const atNm = k => isSP(k) ? 'Paulistão' : AT_NM[k] || (COMPS[k] || {}).n || '';
const atPl = (n, a, b) => n + ' ' + (n === 1 ? a : b || a + 's');
// fundo dos cartazes: estica com a altura (listas longas); a Copa do Brasil usa a versão azul
function atBox(k, cls, h, sty) {
  const a = arOf(k === 'copa' ? 'copaz' : k), lg = a.fam === 'br', bg = lg ? a.bg : a.bg.replace('xMidYMid%20slice', 'none').replace('center/cover', 'center/100% 100%').replace('g%20opacity%3D%22.9%22', 'g%20opacity%3D%22.3%22').replace(/64px/g, a.fam === 'epl' ? '40px' : '64px');
  return `<div class="ar at ar-${a.fam} ${cls || ''}"${lg ? ` data-n="${nwe((atNm(k) + '   ').repeat(40))}"` : ''} style="${a.css}background:${bg};${sty || ''}">${h}${a.fam === 'pau' ? pauFoot() : a.fam === 'sup' ? supFoot() : ''}</div>`;
}
const atHd = (k, t, sub) => arHead(k, '', t, sub);
const atC = (id, s) => crest(T(id), s), atMe = (...l) => l.includes(G.me) ? ' me' : '';
const atLoc = id => { const l = locOf(T(id)); return l && l.c ? l.c : ''; };

// ===================== dados =====================
const atKey = k => k === 'd' ? dgOf() : k === 'c' && G.lowf && G.lowf.c28 ? (me().cg || 'C1') : divOf(k);   // tabela que a arte mostra (grupo, na Série D)
const atEv = (k, r) => G.cal.find(e => e.type === 'liga' && !e.adj && e.round === r && (e.l == null || (DK[e.l] || e.l) === k));
function atLg(k) { const key = atKey(k), fx = G.fix[key], rs = G.res[key] || []; return fx && fx.length ? { k, key, fx, rs, n: rs.length, tot: fx.length } : null; }
const atRd = L => { const u = ui(); return u.rnd != null ? Math.min(u.rnd, L.n - 1) : L.n - 1; };   // rodada escolhida (a mesma da aba Rodadas)
function atZones(k, n) {   // [primeira, última, classe, legenda]
  const q = (m, t) => [n - m, n - 1, 'q', t || 'Rebaixamento'];
  if (k === 'liga') return [[0, 3, 'a', 'Libertadores'], [4, 4, 'b', 'Libertadores, fase preliminar'], [5, 10, 'c', 'Sul-Americana'], q(4)];
  if (k === 'b') return G.nc ? [[0, 1, 'a', 'Acesso direto'], [2, 5, 'b', 'Playoff de acesso'], q(4)] : [[0, 3, 'a', 'Acesso'], q(4)];
  if (k === 'c') return G.lowf && G.lowf.c28 ? [[0, 3, 'a', 'Quadrangulares'], q(3)] : [[0, 7, 'a', 'Quadrangulares'], q(G.lowf ? 2 : 4)];
  if (k === 'd') return [[0, G.lowf ? 3 : 1, 'a', 'Mata-mata']];
  const Q = QA[k] || [4, 1, 0]; let i = 0; return [['a', 'Champions League'], ['b', 'Europa League'], ['c', 'Conference League']].map(([c, t], j) => { const z = [i, i + Q[j] - 1, c, t]; i += Q[j]; return z; }).filter(z => z[1] >= z[0]).concat([q(RELN[k] || 3)]);
}
const atForm = (L, id) => L.rs.flat().filter(m => m && (m.h === id || m.a === id)).slice(-5).map(m => m.hg === m.ag ? 'e' : (m.hg > m.ag) === (m.h === id) ? 'v' : 'd');
const atCup = k => k === 'copa' ? G.cup : getC(k);
const atTwo = (k, C) => k !== 'copa' && !!C.two;   // Recopa: dois jogos guardados como fases separadas
function atPhs(k) {   // fases do mata-mata já jogadas e a atual, em ordem
  const C = atCup(k); if (!C || C.qual) return []; const L = C.hist.map(x => ({ nm: x.name.split(' • ')[0], ties: x.ties }));
  if (!C.champ && typeof C.stage === 'number' && C.ties && C.ties.length) L.push({ nm: (k === 'copa' ? cupN() : C.ko)[C.stage] || 'Fase atual', ties: C.ties, now: 1 });
  return atTwo(k, C) || (C.l1 && k === 'rec') ? L.slice(-1) : L;
}
const atLast = k => { const L = atPhs(k), x = L[L.length - 1], C = atCup(k); return x && x.ties.length === 1 && (C.champ || C.stage === (k === 'copa' ? cupF() : C.ko.length - 1) || atTwo(k, C)) ? x.ties[0] : null; };   // confronto da final
// final guardada no histórico: { h, a, hg, ag, p: pênaltis, g: gols, n: 1 se foi em dois jogos }
function atFin(k) {
  try { const C = atCup(k), x = C && C.champ && C.hist.length ? C.hist[C.hist.length - 1].ties[0] : null; if (!x) return undefined; const g = x.agg || [x.hg, x.ag]; return { h: x.h, a: x.a, hg: g[0], ag: g[1], p: x.pen || undefined, g: x.gs || undefined, n: x.l1 || x.agg ? 1 : undefined }; } catch (e) { return undefined; }
}
const atHist = k => { const C = COMPS[k] && COMPS[k].t !== 'L' ? atCup(k) : null, h = histOf(k).filter(x => x.champ && T(x.champ)); if (C && C.champ && !h.some(x => x.y === G.year) && !(G.eu && EUK.has(k))) h.push({ y: G.year, champ: C.champ, vice: C.vice, f: atFin(k) }); return h.sort((a, b) => a.y - b.y); };
// como o clube chegou à Supercopa ou à Recopa
function atVia(k, id) {
  const ks = { sup: ['liga', 'copa'], rec: ['lib', 'sula'], usup: ['ucl', 'uel'], ouro: EX_L }[k]; if (k === 'slib') return exTri(id); if (!ks) return ''; const nm = { liga: 'do Brasileirão', copa: 'da Copa do Brasil', lib: 'da Libertadores', sula: 'da Sul-Americana', ucl: 'da Champions League', uel: 'da Europa League', slib: 'da Supercopa Libertadores', merc: 'da Mercosul', conm: 'da Conmebol' }, y = k === 'usup' ? G.year : G.year - 1;
  const c = ks.filter(q => (G.hist[q] || []).some(x => x.y === y && x.champ === id)); if (c.length) return 'Campeão ' + c.map(q => nm[q]).join(' e '); const v = ks.find(q => (G.hist[q] || []).some(x => x.y === y && x.vice === id)); return v ? 'Vice ' + nm[v] : '';
}

// ===================== artes das ligas =====================
function atAgenda(k) {
  const L = atLg(k); if (!L || L.n >= L.tot) return ''; const ev = atEv(k, L.n), ms = L.fx[L.n].slice().sort((x, y) => (y[0] === G.me || y[1] === G.me) - (x[0] === G.me || x[1] === G.me));
  return atBox(k, '', `${atHd(k, 'Agenda', `Rodada ${L.n + 1}${ev ? ' • ' + gsDate(ev.date) : ''}`)}<div class="atg2">${ms.map(m => `<div class="atj${atMe(m[0], m[1])}"><p>${m[2] ? gsDate(m[2]) : ev ? hourOf(ev) : ''}</p><div>${atC(m[0], 38)}<em>x</em>${atC(m[1], 38)}</div><small>${nwe(T(m[0]).arena || '')}</small>${ev ? `<small class="b">${nwe(bcOf(k, ev, m[0], m[1])[0] || '')}</small>` : ''}</div>`).join('')}</div>`);
}
function atGiro(k) {
  const L = atLg(k); if (!L || !L.n) return ''; const r = atRd(L), ev = atEv(k, r);
  return atBox(k, '', `${atHd(k, 'Giro da rodada', `Rodada ${r + 1}${ev ? ' • ' + gsDate(ev.date) : ''}`)}<div class="atg2">${L.rs[r].map(m => `<div class="atj${atMe(m.h, m.a)}"><div>${atC(m.h, 38)}<b>${m.hg}<i>x</i>${m.ag}</b>${atC(m.a, 38)}</div><small>${nwe(T(m.h).arena || '')}</small></div>`).join('')}</div>`);
}
function atTabela(k) {
  const L = atLg(k); if (!L || !L.n) return ''; const st = standings(L.key), Z = atZones(k, st.length), z = i => { const x = Z.find(q => i >= q[0] && i <= q[1]); return x ? x[2] : ''; };
  return atBox(k, '', `${atHd(k, 'Classificação', (k === 'd' ? grpN(L.key) + ' • ' : '') + `Após ${atPl(L.n, 'rodada')}`)}<table class="atb"><tr><th></th><th></th><th></th><th>Pontos</th><th>Jogos</th><th>Vitórias</th></tr>${st.map((t, i) => `<tr class="${atMe(t.id)}" data-a="club" data-id="${t.id}"><td><i class="z${z(i)}">${i + 1}</i></td><td>${crest(t, 24)}</td><td class="n">${nwe(t.name)}</td><td><b>${t.s.p}</b></td><td>${t.s.j}</td><td>${t.s.v}</td></tr>`).join('')}</table><div class="atl">${Z.map(q => `<span><i class="z${q[2]}"></i>${q[3]}</span>`).join('')}</div>`);
}
function atPub(k) {
  const L = atLg(k); if (!L || !L.n) return ''; const r = atRd(L), l = L.rs[r].filter(m => m.pb).sort((a, b) => b.pb - a.pb).slice(0, 5); if (l.length < 2) return '';
  return atBox(k, '', `${atHd(k, 'Públicos da rodada', `Os maiores da rodada ${r + 1}`)}<div class="atp">${l.map(m => `<div class="${atMe(m.h, m.a)}" style="--w:${Math.round(m.pb / l[0].pb * 100)}%">${atC(m.h, 40)}<p><b>${m.pb.toLocaleString('pt-BR')}</b><small>${nwe(T(m.h).arena || '')}</small></p>${atC(m.a, 40)}</div>`).join('')}</div>`);
}
function atMedia(k) {
  const L = atLg(k); if (!L || !L.n) return ''; const o = {}; L.rs.flat().forEach(m => { if (m && m.pb) { const x = o[m.h] = o[m.h] || [0, 0]; x[0] += m.pb; x[1]++; } });
  const l = Object.entries(o).map(([id, x]) => [+id, Math.round(x[0] / x[1]), x[1]]).sort((a, b) => b[1] - a[1]).slice(0, 10); if (l.length < 5) return '';
  return atBox(k, '', `${atHd(k, 'Média de público', 'Só jogos como mandante')}<table class="atb"><tr><th></th><th></th><th></th><th>Média</th><th>Jogos</th></tr>${l.map(([id, m, n], i) => `<tr class="${atMe(id)}"><td><i class="z">${i + 1}</i></td><td>${atC(id, 26)}</td><td class="n">${nwe(tn(id))}</td><td><b>${m.toLocaleString('pt-BR')}</b></td><td>${n}</td></tr>`).join('')}</table>`);
}
function atConf(k) {   // a campanha dos dois lados de cada jogo da próxima rodada
  const L = atLg(k); if (!L || !L.n || L.n >= L.tot) return ''; const st = standings(L.key), ms = L.fx[L.n].slice().sort((x, y) => (y[0] === G.me || y[1] === G.me) - (x[0] === G.me || x[1] === G.me)), ps = id => st.findIndex(t => t.id === id) + 1, dots = id => `<span class="atf">${atForm(L, id).map(x => `<i class="${x}">${x.toUpperCase()}</i>`).join('')}</span>`;
  return atBox(k, '', `${atHd(k, 'Análise dos confrontos', `Rodada ${L.n + 1}`)}<div class="atx">${ms.map(([h, a]) => {
    const H = tIn(L.key, h), Aw = tIn(L.key, a), mine = h === G.me || a === G.me, q = mine ? me().h2h[h === G.me ? a : h] : null, ow = h === G.me, one = L.rs.flat().find(m => m && m.h === a && m.a === h), rw = (x, l, y) => `<b>${x}</b><small>${l}</small><b>${y}</b>`;
    if (!mine && ms.length > 3) return `<div class="s"><div class="h">${crest(H, 34)}<em>x</em>${crest(Aw, 34)}</div><div class="r">${rw(ps(h) + 'º', 'posição', ps(a) + 'º')}${rw(H.s.p, 'pontos', Aw.s.p)}${rw(H.s.gp, 'gols', Aw.s.gp)}</div><div class="f">${dots(h)}${dots(a)}</div></div>`;
    return `<div class="${mine ? 'me' : ''}"><div class="h">${crest(H, 42)}<em>x</em>${crest(Aw, 42)}</div><div class="r">${rw(ps(h) + 'º', 'posição', ps(a) + 'º')}${rw(H.s.p, 'pontos', Aw.s.p)}${rw(H.s.gp, 'gols feitos', Aw.s.gp)}${rw(H.s.gc, 'gols sofridos', Aw.s.gc)}${q && q.w + q.d + q.l ? rw(ow ? q.w : q.l, `vitórias no confronto (${atPl(q.d, 'empate')})`, ow ? q.l : q.w) : ''}</div><div class="f">${dots(h)}${dots(a)}</div>${one ? `<p>No turno: ${nwe(Aw.short)} ${one.hg} x ${one.ag} ${nwe(H.short)}</p>` : ''}</div>`;
  }).join('')}</div>`);
}
const atRdIt = (k, L) => { const l = pmS().rd[k]; if (!l || !l.length) return null; const r = 'Rodada ' + (atRd(L) + 1); return l.find(x => x[0] === r) || (ui().rnd == null ? l[l.length - 1] : null); };
function atXI(k) {
  const L = atLg(k), it = L && L.n && atRdIt(k, L); if (!it) return ''; const X1 = pmRoundXI(k, it), b = X1.find(x => x.best);
  return atBox(k, 'atxi', `${atHd(k, 'Time da rodada', it[0])}${pmPitch(k, X1)}<p class="ars">Craque da rodada: <b>${nwe(b.name)}</b> (${nwe(tn(b.club))}), nota ${b.nt.toFixed(1).replace('.', ',')}</p>`);
}
function atDest(k) {
  const L = atLg(k), it = L && L.n && atRdIt(k, L); if (!it || !it[2]) return ''; const r = +(it[0].match(/\d+/) || [0])[0] - 1, ms = L.rs[r] || [], of = c => ms.find(m => m.h === c || m.a === c);
  const col = (t, l, f) => `<div><h4>${t}</h4>${l.map(([id, c, v]) => { const p = P(id), m = of(c); return `<div class="p${atMe(c)}">${atC(c, 30)}<b>${f(v)}</b><strong>${nwe(p ? pmLast(p.name) : 'Jogador')}</strong>${m ? `<small>${nwe(T(m.h).short)} ${m.hg} x ${m.ag} ${nwe(T(m.a).short)}</small>` : ''}</div>`; }).join('') || '<small>Ninguém nesta rodada</small>'}</div>`;
  return atBox(k, '', `${atHd(k, 'Recordes da rodada', it[0])}<div class="atr">${col('Gols', it[2][0], v => v)}${col('Assistências', it[2][1], v => v)}${col('Notas', it[2][2], v => (v / 10).toFixed(1).replace('.', ','))}</div>`);
}
function atTop(k) {   // quantas rodadas cada clube terminou na zona de cima
  const L = atLg(k); if (!L || L.n < 3) return ''; const Z = atZones(k, 20), N = k === 'liga' ? 5 : Z[0][1] + 1, s = {}, c = {}; L.fx.flat().forEach(m => { s[m[0]] = s[m[0]] || [0, 0, 0, 0]; s[m[1]] = s[m[1]] || [0, 0, 0, 0]; });
  L.rs.forEach(r => { (r || []).forEach(m => { [[m.h, m.hg, m.ag], [m.a, m.ag, m.hg]].forEach(([id, f, g]) => { const x = s[id]; if (!x) return; x[0] += f > g ? 3 : f === g ? 1 : 0; x[1] += f > g ? 1 : 0; x[2] += f - g; x[3] += f; }); }); Object.keys(s).sort((a, b) => { for (let i = 0; i < 4; i++) if (s[a][i] !== s[b][i]) return s[b][i] - s[a][i]; return T(+b).rep - T(+a).rep; }).slice(0, N).forEach(id => { c[id] = (c[id] || 0) + 1; }); });
  const l = Object.entries(c).map(([id, n]) => [+id, n]).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return atBox(k, '', `${atHd(k, `Mais rodadas no G${N}`, `Em ${atPl(L.n, 'rodada')} disputadas`)}<div class="atc">${l.map(([id, n]) => `<div class="${atMe(id)}">${atC(id, 28)}<i style="width:${Math.max(6, n / l[0][1] * 100)}%"></i><b>${n}</b></div>`).join('')}</div>`);
}

// ===================== artes das copas =====================
function atDuelo(k) {   // Supercopa, Recopa, Intercontinental e toda final: os dois finalistas e a taça
  const t = atLast(k), C = atCup(k); if (!t || C.champ) return ''; const rec = k === 'rec' && C.l1, h = rec ? C.l1.h : t.h, a = rec ? C.l1.a : t.a, evs = G.cal.filter(e => (k === 'copa' ? e.type === 'copa' && e.stage === cupF() : e.type === 'x' && e.k === k && e.phase !== 'g' && (atTwo(k, C) || e.stage === C.ko.length - 1)));
  const sd = id => { const v = atVia(k, id); return `<div class="art">${atC(id, 84)}<b>${nwe(tn(id))}</b>${v ? `<small>${v}</small>` : ''}</div>`; }, two = evs.length > 1, ar = k === 'copa' ? venueStr((G.venues || {}).copa) : C.venue || (C.neu ? '' : T(h).arena) || '';
  const ln = two ? `<b>Ida: ${gsDate(evs[0].date)}${rec ? ` • ${C.l1.hg} x ${C.l1.ag}` : ''}</b><span>${nwe(T(h).arena || '')}, ${nwe(atLoc(h))}</span><b>Volta: ${gsDate(evs[1].date)}</b><span>${nwe(T(a).arena || '')}, ${nwe(atLoc(a))}</span>` : `<b>${evs[0] ? gsDate(evs[0].date) + ' • ' + hourOf(evs[0]) : ''}</b>${ar ? `<span>${nwe(ar)}</span>` : ''}`;
  return atBox(k, 'arfin', `${atHd(k, ['sup', 'rec', 'inter'].includes(k) ? atNm(k) : 'Grande final', k === 'sup' ? 'Duelo dos campeões • ' + G.year : k === 'rec' ? (flOn() ? 'Final • ' : 'Ida e volta • ') + G.year : k === 'inter' ? 'Final • ' + G.year : atNm(k) + ' ' + syr(k))}<div class="arm">${sd(h)}<div class="arc">${arCupSvg(arOf(k).cup, 150)}</div>${sd(a)}</div><div class="ard">${ln}</div>`);
}
function atPlacar(k, f, y, ar) {   // placar da final com quem marcou
  if (!f || f.hg == null || !T(f.h) || !T(f.a)) return ''; const g = id => (f.g || []).filter(x => x[0] === id).sort((x, z) => x[2] - z[2]).map(x => `${nwe(pmLast(x[1]))} ${x[2]}'`).join('<br>'), w = f.p ? (f.p[0] > f.p[1] ? f.h : f.a) : f.hg > f.ag ? f.h : f.a;
  return atBox(k, '', `${atHd(k, 'Fim de jogo', `Final ${atNm(k)} ${y}`)}<div class="arc atw">${arCupSvg(arOf(k).cup, 120)}</div><div class="ats"><span>${atC(f.h, 52)}</span><b>${f.hg}</b><em>x</em><b>${f.ag}</b><span>${atC(f.a, 52)}</span></div>${f.p ? `<p class="ars">Nos pênaltis: ${f.p[0]} x ${f.p[1]}</p>` : f.n ? '<p class="ars">Placar somado dos dois jogos</p>' : ''}<div class="atgo"><p>${g(f.h)}</p><p>${g(f.a)}</p></div><div class="ard"><b>${nwe(tn(w))} campeão</b>${ar ? `<span>${nwe(ar)}</span>` : ''}</div>`);
}
const atFim = k => { const h = atHist(k), x = h[h.length - 1]; return x ? atPlacar(k, x.f, x.y, x.venue || (x.y === G.year && k === 'copa' ? venueStr((G.venues || {}).copa) : '')) : ''; };
function atFase(k) {   // todos os confrontos da fase atual (ou da última), com datas e cidades
  const C = atCup(k); let L = atPhs(k), F = L[L.length - 1]; if (C && C.qual && !C.done && C.ties.length) F = { nm: C.ko[C.stage], ties: C.ties };
  if (!F || F.ties.length < 2) return ''; const D = arData(k), big = F.ties.length > 16, ts = F.ties.slice().sort((x, y) => (y.h === G.me || y.a === G.me) - (x.h === G.me || x.a === G.me)), sc = t => t.w != null || t.l1 ? arTieTx(t) : 'x';
  const side = (id, t, r) => `<span class="${t.w != null && t.w !== id ? 'o' : ''}">${r ? `<u>${nwe(big ? T(id).short : tn(id))}</u>${atC(id, big ? 20 : 34)}` : `${atC(id, big ? 20 : 34)}<u>${nwe(big ? T(id).short : tn(id))}</u>`}</span>`;
  return atBox(k, '', `${atHd(k, F.nm, D && D.dates ? D.dates : atNm(k) + ' ' + syr(k))}<div class="atn${big ? ' sm' : ''}">${ts.map(t => `<div class="${atMe(t.h, t.a)}">${side(t.h, t)}<b>${sc(t)}</b>${side(t.a, t, 1)}</div>`).join('')}</div>`);
}
function atChave(k) {   // chave refeita de trás para a frente a partir da final ou das semifinais; '' se ainda há mais times
  const L = atPhs(k), F = L[L.length - 1]; if (!F || F.ties.length > 2 || L.length < 2 || !F.ties.every(t => t.h && t.a)) return ''; const n = F.ties.length, top = L.length - 1, win = (p, id) => (L[p] ? L[p].ties : []).find(t => t.w === id);
  let D = 0; const P1 = [], nd = [[], []], root = n === 1 ? [F.ties[0].h, F.ties[0].a].map(id => ({ id, o: F.ties[0].w != null && F.ties[0].w !== id, p: top - 1 })) : F.ties.map(t => ({ id: t.w || 0, p: top, t }));
  const grow = (sd, x, d, i) => { (nd[sd][d] = nd[sd][d] || [])[i] = x; if (d > D) D = d; if (d >= 3) return; const t = x.t || (x.id && win(x.p, x.id)); if (!t) return; [t.h, t.a].forEach((id, j) => grow(sd, { id, o: t.w != null && t.w !== id, p: x.p - 1 }, d + 1, i * 2 + j)); };
  root.forEach((x, sd) => grow(sd, x, 0, 0)); if (D < 1) return '';
  const R1 = 1 << D, X1 = d => [[34], [36, 12], [38, 22, 8], [39.5, 28, 17, 6]][D][d], ln = [], sz = D === 3 ? 26 : 32; if (D === 3) X1.s = 1;
  [0, 1].forEach(sd => nd[sd].forEach((l, d) => l.forEach((x, i) => { const px = q => sd ? 100 - X1(q) : X1(q), y = (i + .5) / (1 << d) * 100; P1.push([px(d), y, x]); if (d) { const yp = (Math.floor(i / 2) + .5) / (1 << (d - 1)) * 100, xm = (px(d) + px(d - 1)) / 2; ln.push(`M${px(d)} ${y}H${xm}V${yp}H${px(d - 1)}`); } })));
  const w = n === 1 && F.ties[0].w;
  return `<div class="arb atk" style="--r:${R1}" data-d="${D}"${n === 1 || D === 3 ? ' data-f="1"' : ''}><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${ln.join('')}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>${P1.map(([x, y, q]) => `<div class="arn${q.id === G.me ? ' me' : ''}${q.o ? ' o' : ''}${q.id ? '' : ' v'}" style="left:${x}%;top:${y}%"${q.id ? ` title="${nwe(tn(q.id))}"` : ''}>${q.id ? atC(q.id, sz) : ''}</div>`).join('')}<div class="arc">${arCupSvg(arOf(k).cup, D === 3 ? 92 : 116)}</div></div>${w ? `<div class="atch">${atC(w, 64)}<b>${nwe(tn(w))}</b><span>Campeão</span></div>` : ''}`;
}
const atChv = k => { const D = arData(k), h = atChave(k) || (D && D.fix && D.ties.length > 1 ? arBrk(D) : ''); return h ? atBox(k, '', atHd(k, 'Chaveamento', atNm(k) + ' ' + syr(k)) + h) : ''; };
const atGrupos = k => { const C = arGrps(k); return C && typeof C.stage !== 'undefined' ? atBox(k, '', `${atHd(k, 'Grupos', atNm(k) + ' ' + syr(k))}<div class="argg">${C.groups.map((g, i) => `<div class="${g.includes(G.me) ? 'me' : ''}"><b>Grupo ${arGL(C, i)}</b>${arGrpRow(C, i)}</div>`).join('')}</div>`) : ''; };
function atCamp(k) {   // campanhas dos finalistas; antes da final, a do seu clube e a do adversário
  const L = atPhs(k), C = atCup(k); if (!L.length || atTwo(k, C)) return ''; const f = atLast(k), now = L[L.length - 1], mt = now.ties.find(t => t.h === G.me || t.a === G.me), ids = f ? [f.h, f.a] : mt ? [G.me, mt.h === G.me ? mt.a : mt.h] : []; if (!ids.length) return '';
  const gm = (h, a, s) => `<span>${atC(h, 22)}<b>${s ? s[0] + 'x' + s[1] : 'x'}</b>${atC(a, 22)}</span>`;
  const col = id => { const gi = C.groups && !C.lp ? C.groups.findIndex(g => g.includes(id)) : -1, s = C.st && C.st[id], b = []; if (C.groups && s && s.j) b.push(`<div><h5>${C.pl ? 'Classificação' : C.lp ? 'Fase de liga' : 'Grupo ' + arGL(C, gi)}</h5><p>${contGroup(C, Math.max(0, gi)).indexOf(id) + 1}º lugar, ${atPl(s.p, 'ponto')}</p></div>`);
    L.forEach(x => { const t = x.ties.find(q => q.h === id || q.a === id); if (!t) return; b.push(`<div><h5>${nwe(x.nm)}</h5>${t.l1 ? `<p>${gm(t.h, t.a, t.l1)}${gm(t.a, t.h, t.l2 ? [t.l2[1], t.l2[0]] : null)}</p>` : `<p>${gm(t.h, t.a, t.hg != null ? [t.hg, t.ag] : null)}</p>`}${t.pen ? `<small>Pênaltis: ${t.pen.join(' x ')}</small>` : ''}</div>`); });
    return `<div class="${id === G.me ? 'me' : ''}">${atC(id, 54)}<strong>${nwe(tn(id))}</strong>${b.join('')}</div>`; };
  return L.length < 2 && !C.groups ? '' : atBox(k, '', `${atHd(k, 'Campanhas', `${atNm(k)} ${syr(k)}`)}<div class="atq">${ids.map(col).join('')}</div>`);
}
const AT_PS = { BR: 'Brasil', AR: 'Argentina', UY: 'Uruguai', CL: 'Chile', CO: 'Colômbia', EC: 'Equador', PY: 'Paraguai', PE: 'Peru', BO: 'Bolívia', VE: 'Venezuela' }, atPs = t => t.foreign ? t.uf : 'BR';
function atPaises(k) {   // classificados de cada país no mapa da América do Sul
  if (!['lib', 'sula', ...EX_K].includes(k)) return ''; const C = getC(k), Q = getC(k + 'p'), o = {}; if (!C && !Q) return ''; const put = (id, f) => { const t = T(id), c = t && atPs(t); if (!AT_PS[c]) return; (o[c] = o[c] || {})[id] = o[c][id] || f; };
  ((C && C.groups ? C.groups.flat() : C && C.teams) || []).forEach(id => put(id, C.groups ? 'Fase de grupos' : 'Classificado')); if (Q) Q.teams.forEach(id => put(id, 'Fase preliminar'));
  const cs = Object.keys(o).sort((a, b) => Object.keys(o[b]).length - Object.keys(o[a]).length); if (cs.length < 3) return ''; const X0 = wmX(-82), Y0m = wmY(13), W = wmX(-34) - X0, H = wmY(-56) - Y0m, ctr = { BR: [-52, -10], AR: [-65, -35], UY: [-56, -33], CL: [-71, -30], CO: [-73, 4], EC: [-78.5, -1.5], PY: [-58, -23], PE: [-75, -10], BO: [-64.5, -17], VE: [-66, 7.5] };
  return atBox(k, '', `${atHd(k, 'Classificados', `${atNm(k)} ${G.year}, por país`)}<svg class="atm" viewBox="${X0} ${Y0m} ${W} ${H}" role="img" aria-label="Clubes por país">${Object.keys(AT_PS).map(c => `<path d="${WMAP[CISO[c]] || ''}" class="${o[c] ? '' : 'v'}"/>`).join('')}${cs.map(c => `<g transform="translate(${wmX(ctr[c][0])} ${wmY(ctr[c][1])})"><circle r="8.500"/><text y="4">${Object.keys(o[c]).length}</text></g>`).join('')}</svg><div class="atv">${cs.map(c => `<div class="${o[c][G.me] ? 'me' : ''}"><h5>${flag(AT_PS[c], 13)} ${AT_PS[c]}</h5><p>${Object.keys(o[c]).map(id => `<span title="${nwe(tn(+id))}: ${o[c][id]}" class="${o[c][id] === 'Fase preliminar' ? 'pr' : ''}">${atC(+id, 30)}</span>`).join('')}</p></div>`).join('')}</div>${Q ? '<p class="ars">Os escudos mais apagados entraram na fase preliminar.</p>' : ''}`);
}
function atRank(k) {
  if (k !== 'lib' && k !== 'sula') return ''; const l = G.teams.filter(t => t.foreign || (!t.ext && !t.lg && t.div >= 1)).sort((a, b) => b.rep - a.rep || a.id - b.id).slice(0, 30);
  return atBox(k, '', `${atHd(k, 'Top 30 do continente', 'Pela reputação dos clubes neste save')}<div class="at3">${l.map((t, i) => `<span class="${atMe(t.id)}" title="${nwe(t.name)}"><b>${i + 1}º</b>${crest(t, 28)}</span>`).join('')}</div>`);
}
function atClass(k) {   // cartaz de classificado do seu clube
  const C = COMPS[k].t !== 'L' && atCup(k); if (!C || C.champ || !(C.teams || []).includes(G.me) || !['lib', 'sula', 'rec', 'sup', 'mund', 'inter', 'ucl', 'uel', 'uecl', ...EX_K].includes(k)) return ''; const t = me(), o = G.contOut[k] || ''; if (/^Elimin/.test(o)) return '';
  return atBox(k, 'atcl', `${atHd(k, 'Classificado', syr(k) + '')}<div class="atbig">${crest(t, 150)}</div><div class="ard"><b>${nwe(t.name)}</b><span>${nwe(AT_PS[atPs(t)] || '')}${o ? ' • ' + nwe(o) : ''}</span></div>`);
}
function atEsc(k) {   // prováveis escalações do próximo jogo do seu clube nesta competição
  const nm = nextUserMatch(true); if (!nm || nm.k !== k || G.mode && G.mode !== 'av') return ''; const xi = id => { const t = T(id); return (id === G.me ? getLineup(t) : autoLineup(t, t.form)).map(P).filter(Boolean); }, A1 = xi(nm.h), B1 = xi(nm.a); if (A1.length < 11 || B1.length < 11) return '';
  const col = l => l.map(p => `<p><b>${nwe(pmLast(p.name))}</b><i>${p.pos}</i></p>`).join('');
  return atBox(k, '', `${atHd(k, 'Escalações', `${evInfo(nm.ev).st} • ${gsDate(nm.ev.date)}`)}<div class="ate"><div>${atC(nm.h, 50)}<strong>${nwe(tn(nm.h))}</strong>${col(A1)}</div><div>${atC(nm.a, 50)}<strong>${nwe(tn(nm.a))}</strong>${col(B1)}</div></div><p class="ars">Formação provável do adversário.</p>`);
}

// ===================== campeões e finais deste save =====================
function atGal(k) {
  const h = atHist(k), c = {}; h.forEach(x => { (c[x.champ] = c[x.champ] || []).push(x.y); }); const l = Object.keys(c).map(Number).sort((a, b) => c[b].length - c[a].length), now = h.some(x => x.y === G.year) ? '' : `<span><i>?</i><small>${syr(k)}</small></span>`;
  const by = {}; l.forEach(id => { (by[c[id].length] = by[c[id].length] || []).push(id); });
  return atBox(k, '', `${atHd(k, 'Todos os campeões', h.length ? `${atNm(k)} • ${atPl(h.length, 'edição', 'edições')} neste save` : 'A galeria começa com o primeiro campeão deste save')}<div class="arc atw">${arCupSvg(arOf(k).cup, 120)}</div><div class="atz">${h.slice(-29).map(x => `<span class="${atMe(x.champ)}" title="${nwe(tn(x.champ))}">${atC(x.champ, 40)}<small>${x.y}</small></span>`).join('')}${now}</div>${h.length > 1 ? `<div class="att2">${Object.keys(by).sort((a, b) => b - a).map(n => `<div><b>${n}</b><small>${+n === 1 ? 'título' : 'títulos'}</small><p>${by[n].map(id => atC(id, 28)).join('')}</p></div>`).join('')}</div>` : ''}`);
}
function atFinais(k) {
  if (COMPS[k].t === 'L') return ''; const h = atHist(k).filter(x => x.vice && T(x.vice)); if (h.length < 2) return '';
  return atBox(k, '', `${atHd(k, 'Todas as finais', atNm(k) + ' • só as deste save')}<div class="atfs">${h.slice(-30).map(x => { const f = x.f; return `<div class="${atMe(x.champ, x.vice)}"><p>${atC(f ? f.h : x.champ, 34)}<b>${f && f.hg != null ? `${f.hg}<i>x</i>${f.ag}` : '<i>x</i>'}</b>${atC(f ? f.a : x.vice, 34)}</p><small>${x.y}${f && f.p ? ` • pên. ${f.p.join('x')}` : ''}</small></div>`; }).join('')}</div>`);
}
function atPaisT(k) {   // títulos por país, nos torneios sul-americanos
  if (!['lib', 'sula', 'rec', ...EX_K].includes(k)) return ''; const h = atHist(k); if (h.length < 2) return ''; const o = {}; h.forEach(x => { const c = atPs(T(x.champ)); (o[c] = o[c] || []).push(x); });
  return atBox(k, '', `${atHd(k, 'Títulos por país', atNm(k) + ' • só os deste save')}<div class="atpt">${Object.keys(o).sort((a, b) => o[b].length - o[a].length).map(c => `<div><div class="n">${arCupSvg(arOf(k).cup, 74)}<b>${o[c].length}</b></div><div><h5>${flag(AT_PS[c] || c, 13)} ${AT_PS[c] || c}</h5><p>${o[c].map(x => `<span>${atC(x.champ, 28)}<small>${x.y}</small></span>`).join('')}</p></div></div>`).join('')}</div>`);
}
function atPatch(k) {   // escudos do atual campeão: o da taça e o dos anos em que venceu
  const h = atHist(k), x = h[h.length - 1]; if (!x) return ''; const t = T(x.champ), ys = h.filter(q => q.champ === x.champ).map(q => q.y), sh = 'M4 6Q50-6 96 6V62Q92 96 50 116 8 96 4 62z';
  return atBox(k, 'atph', `${atHd(k, 'Campeão ' + x.y, atNm(k))}<div class="atsh"><div><svg viewBox="0 0 100 120" aria-hidden="true"><path d="${sh}"/></svg>${arCupSvg(arOf(k).cup, 92)}</div><div><svg viewBox="0 0 100 120" aria-hidden="true"><path d="${sh}"/></svg><p>${ys.slice(-5).join('<br>')}</p></div></div><div class="atbig">${crest(t, 130)}</div><div class="ard"><b>${nwe(t.name)}</b><span>${atPl(ys.length, 'título')} neste save</span></div>`);
}

// ===================== aba =====================
const AT_L = [['agenda', 'Agenda', atAgenda], ['giro', 'Giro da rodada', atGiro, 1], ['tab', 'Classificação', atTabela], ['conf', 'Confrontos', atConf], ['esc', 'Escalações', atEsc], ['xi', 'Time da rodada', atXI, 1], ['dest', 'Recordes da rodada', atDest, 1], ['pub', 'Públicos', atPub, 1], ['med', 'Média de público', atMedia], ['top', 'Rodadas no topo', atTop]];
const AT_K = [['duelo', 'Final', atDuelo], ['cls', 'Classificado', atClass], ['fase', 'Confrontos da fase', atFase], ['chave', 'Chaveamento', atChv], ['grp', 'Grupos', atGrupos], ['camp', 'Campanhas', atCamp], ['esc', 'Escalações', atEsc], ['pais', 'Por país', atPaises], ['rank', 'Top 30', atRank], ['fim', 'Placar da final', atFim], ['fins', 'Todas as finais', atFinais], ['pt', 'Títulos por país', atPaisT]];
const AT_F = [['patch', 'Atual campeão', atPatch], ['gal', 'Campeões', atGal]];
const atLigaK = k => COMPS[k].t === 'L' || ((k === 'c' || k === 'd') && !(getC(k) && getC(k).ties && getC(k).ties.length));   // Séries C e D: artes de rodada até o mata-mata
function atList(k) { return (AT_ES[k] || (k === 'ucl' ? AT_U : k === 'uel' ? AT_UEL : k === 'uecl' ? AT_UEC : k === 'sup' ? AT_S : k === 'cop' ? AT_CO : (k === 'ENG' ? AT_PL : k === 'c' ? AT_SC : k === 'b' ? AT_B : pauC(k) ? AT_P : atLigaK(k) ? AT_L : AT_K).concat(k === 'c' ? [] : AT_F))).map(([id, l, f, r]) => { let h = ''; try { h = f(k); } catch (e) { NWERR.push('arte ' + id + ' ' + k + ': ' + e.message); } return h ? { id, l, h, r } : null; }).filter(Boolean); }
function viewArt(k) {
  const L = atList(k), u = ui(), S = pauC(k) ? pauLg(k) : UCL_CN[k] ? uclLg(k) : (atLigaK(k) || k === 'c') && atLg(k), n = S ? S.n : 0, r = n ? atRd(S) : 0, sel = n > 1 ? `<div class="atrd"><select class="sel" data-c="rnd" aria-label="Rodada das artes">${Array.from({ length: n }, (_, i) => `<option value="${i}" ${i === r ? 'selected' : ''}>Rodada ${i + 1}</option>`).join('')}</select></div>` : '';
  if (pcWide()) return '<div id="atw"></div>' + sel + `<div class="atall">${L.map(x => x.h).join('')}</div>`;
  const c = L.find(x => x.id === u.sub.at) || L[0]; return '<div id="atw"></div>' + subs(L.map(x => [x.id, x.l]), c.id, 'at') + (c.r ? sel : '') + c.h;
}

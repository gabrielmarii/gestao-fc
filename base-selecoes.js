/* Gestão FC: seleções de base. Sul-Americanos Sub-20 ('sa20') e Sub-17 ('sa17'), Liga Evolución Sub-15 ('le15'), Pré-Olímpico Sub-23 ('pre'),
   Copas do Mundo Sub-20 e Sub-17 masculinas ('cm20', 'cm17') e femininas ('cf20', 'cf17').
   Os eventos são do tipo 'nt', como os das outras seleções, e o torneio em andamento fica em G.nt[k] no mesmo formato (grupos, ties, ko): ntYear, ntBuild, ntEvents,
   ntPlay e as telas do index.html passam para cá quando a chave está em SJ. Edições encerradas em G.sj[k].
   - Na carreira são simuladas; o Pré-Olímpico é jogado por quem comanda a Seleção, como as Olimpíadas. No avulso, qualquer seleção joga todas.
   - Os Sul-Americanos dão as vagas das Copas do Mundo do mesmo ano (sjVagas) e o Pré-Olímpico, as das Olimpíadas do ano seguinte (olyBuild).
   - Formatos e datas da Conmebol e da Fifa para 2026 e 2027. Datas de cada rodada e o que ainda não foi divulgado são estimativas do jogo. Fora da sala online (sjOk). */
'use strict';
// n: nome • m: nome masculino • y: anos em que acontece • by: ano das datas em g (rodadas) e k (mata-mata) • f: formato • st: fases do mata-mata • q: quantas vagas dá • de: torneio que classifica os sul-americanos
const SJ = {
  sa20: { n: 'Sul-Americano Sub-20', m: 1, y: y => y % 2 === 1, by: 2027, g: ['01-22', '01-24', '01-27', '01-29', '01-31'], k: ['02-04', '02-07'], f: 'sa', st: ['Semifinal', 'Final'], para: 'cm20', q: 4 },
  sa17: { n: 'Sul-Americano Sub-17', m: 1, y: () => true, by: 2027, g: ['04-09', '04-11', '04-14', '04-16', '04-18'], k: ['04-22', '04-25'], f: 'sa', st: ['Semifinal', 'Final'], para: 'cm17', q: 7 },
  le15: { n: 'Liga Evolución Sub-15', y: () => true, by: 2025, g: ['09-24', '09-26', '09-28', '09-30', '10-02'], k: ['10-06'], f: 'le', st: ['Final'] },
  pre: { n: 'Pré-Olímpico Sub-23', m: 1, y: y => olyYear(y + 1), by: 2027, g: ['06-05', '06-08', '06-11', '06-14', '06-17', '06-21', '06-24', '06-27'], k: [], f: 'pre', st: [], q: 2 },
  cm20: { n: 'Copa do Mundo Sub-20', y: y => y % 2 === 1, by: 2027, g: ['09-17', '09-20', '09-23'], k: ['09-28', '10-02', '10-06', '10-09'], f: 'cm', st: ['Oitavas', 'Quartas', 'Semifinal', 'Final'], de: 'sa20', v: { UE: 5, AI: 4, AF: 4, CC: 4, CS: 4, OC: 2 }, t: 24 },
  cm17: { n: 'Copa do Mundo Sub-17', y: () => true, by: 2026, g: ['11-19', '11-22', '11-25'], k: ['11-29', '12-02', '12-05', '12-09', '12-13'], f: 'cm', st: ['16 avos', 'Oitavas', 'Quartas', 'Semifinal', 'Final'], de: 'sa17', v: { UE: 11, AF: 10, AI: 9, CC: 8, CS: 7, OC: 3 }, t: 48 },
  cf20: { n: 'Copa do Mundo Feminina Sub-20', w: 1, y: y => y % 2 === 0, by: 2026, g: ['09-05', '09-08', '09-11'], k: ['09-16', '09-19', '09-23', '09-27'], f: 'cm', st: ['Oitavas', 'Quartas', 'Semifinal', 'Final'], v: { UE: 5, AI: 4, AF: 4, CC: 4, CS: 4, OC: 2 }, t: 24 },
  cf17: { n: 'Copa do Mundo Feminina Sub-17', w: 1, y: () => true, by: 2026, g: ['10-17', '10-20', '10-23'], k: ['10-28', '10-31', '11-04', '11-07'], f: 'cm', st: ['Oitavas', 'Quartas', 'Semifinal', 'Final'], v: { AF: 5, UE: 5, AI: 4, CC: 4, CS: 4, OC: 2 }, t: 24 }
};
const SJ_K = Object.keys(SJ), sjOk = () => !!G && !G.on && !flOn() && (!G.mode || G.mode === 'sel');
const sjRec = k => (G.sj || {})[k] || [], sjRecY = (k, y) => sjRec(k).find(x => x.y === y), sjD = (k, md, y) => cdt(y, md, SJ[k].by);

// ===================== sedes, seleções e forças =====================
const SJ_CS = ['Chile', 'Peru', 'Uruguai', 'Argentina', 'Equador', 'Colômbia', 'Bolívia', 'Brasil'];   // rodízio (escolha do jogo) quando a Conmebol ainda não anunciou a sede
function sjSede(k, y) {   // [países anfitriões, texto]
  if (k === 'sa20') return y === 2027 ? [['Colômbia'], 'Colômbia (Medellín e Envigado)'] : (h => [[h], h])(SJ_CS[((y - 2029) / 2 % 8 + 8) % 8]);
  if (k === 'sa17') return [['Paraguai'], 'Paraguai']; if (k === 'le15') return [['Paraguai'], 'Paraguai (Luque)'];
  if (k === 'pre') return y === 2027 ? [['Equador'], 'Equador'] : (h => [[h], h])(SJ_CS[((y - 2031) / 4 % 8 + 8) % 8]);
  if (k === 'cm20') return y === 2027 ? [['Azerbaijão', 'Uzbequistão'], 'Azerbaijão e Uzbequistão'] : [[], 'sede a definir'];
  if (k === 'cm17') return y <= 2029 ? [['Catar'], 'Catar'] : [[], 'sede a definir'];
  if (k === 'cf17') return y <= 2029 ? [['Marrocos'], 'Marrocos'] : [[], 'sede a definir'];
  return [[], 'sede a definir'];
}
const SJ_X = [['África do Sul', 72, 'AF'], ['Camarões', 73, 'AF'], ['Argélia', 74, 'AF'], ['Tunísia', 72, 'AF'], ['Zâmbia', 68, 'AF'], ['Catar', 68, 'AI'], ['Emirados Árabes', 67, 'AI'], ['Coreia do Norte', 69, 'AI'], ['China', 66, 'AI'], ['Vietnã', 64, 'AI'], ['Jamaica', 68, 'CC'], ['Haiti', 67, 'CC'], ['El Salvador', 64, 'CC'], ['Azerbaijão', 66, 'UE']];   // seleções que só aparecem nas Copas do Mundo de base
let _sjP = null;
function sjPool(k) {   // [seleção, força da base, confederação]
  if (SJ[k].w) return Object.keys(WWS).map(n => [n, WWS[n] + (n === 'Coreia do Norte' ? 5 : 0), WWCF(n)]);   // a base feminina norte-coreana é das mais fortes do mundo
  return _sjP || (_sjP = [['Brasil', 86, 'CS']].concat(NATS.map(n => [n[0], n[1], NCF[n[0]]]), OLYX.map(n => n.slice()), EUX.map(n => [n[0], n[1], 'UE']), SJ_X));
}
const sjCf = (k, n) => (sjPool(k).find(x => x[0] === n) || [])[2], sjBase = (k, n) => Math.round(72 + ((sjPool(k).find(x => x[0] === n) || [0, 68])[1] - 75) * .6);   // na base as diferenças entre os países são menores
const sjForca = k => Object.fromEntries(sjPool(k).map(x => [x[0], sjBase(k, x[0]) + R.f(-4, 4)]));
function sjVagas(k, y) {   // classificados de um torneio; sem a edição no save (começou no meio do ano, avulso), ela é disputada em silêncio
  if (!sjRecY(k, y)) { const O = sjBuild(k, y, 1); sjEvents(k, y).forEach(e => sjPlay(Object.assign({ O }, e))); } return sjRecY(k, y).q;
}

// ===================== montagem =====================
const SJ_F4 = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const SJ_F5 = [[[0, 4], [1, 3]], [[3, 0], [4, 2]], [[1, 4], [2, 0]], [[3, 2], [0, 1]], [[1, 2], [4, 3]]];   // cinco seleções: uma folga por rodada
const sjGr = (g, fx) => ({ t: g.map(n => ({ n, p: 0, gd: 0, gp: 0, j: 0 })), res: [], fx: fx.map(md => md.map(([a, b]) => [g[a], g[b]])) });
function sjDuas(k, y, s, host) {   // dois grupos de 5
  if (k === 'sa20' && y === 2027) return [['Colômbia', 'Equador', 'Chile', 'Peru', 'Paraguai'], ['Brasil', 'Argentina', 'Bolívia', 'Venezuela', 'Uruguai']].map(g => R.shuffle(g));   // sorteio real
  if (k === 'le15') return [['Argentina', 'Bolívia', 'Chile', 'Paraguai', 'Uruguai'], ['Brasil', 'Colômbia', 'Equador', 'Peru', 'Venezuela']].map(g => R.shuffle(g));   // zonas Sul e Norte
  const o = CSN.slice().sort((a, b) => host.includes(b) - host.includes(a) || s[b] - s[a]), g = [[], []]; for (let i = 0; i < 10; i += 2) { const p = i ? R.shuffle([o[i], o[i + 1]]) : [o[0], o[1]]; g[0].push(p[0]); g[1].push(p[1]); } return g;
}
function sjMundo(k, y, s, host) {   // vagas por confederação e sorteio por potes, separando as confederações sempre que dá
  const c = SJ[k], out = [], resto = [], sa = c.de ? sjVagas(c.de, y) : null, P = sjPool(k);
  Object.keys(c.v).forEach(f => { const L = f === 'CS' && sa ? sa.slice() : P.filter(x => x[2] === f).map(x => x[0]).sort((a, b) => host.includes(b) - host.includes(a) || s[b] - s[a]); out.push(...L.slice(0, c.v[f])); if (f !== 'CS' || !sa) resto.push(...L.slice(c.v[f])); });
  resto.sort((a, b) => s[b] - s[a]); while (out.length < c.t) out.push(resto.shift());
  const ng = c.t / 4, o = out.sort((a, b) => host.includes(b) - host.includes(a) || s[b] - s[a]); let best = null;
  for (let i = 0; i < 60 && (!best || best.bad); i++) {
    const gr = Array.from({ length: ng }, () => []); let bad = 0;
    for (let p = 0; p < 4; p++) {
      const free = gr.map((_, j) => j), L = o.slice(p * ng, p * ng + ng);
      (p ? R.shuffle(L) : host.length ? L.slice(0, host.length).concat(R.shuffle(L.slice(host.length))) : R.shuffle(L)).forEach(n => { const f = sjCf(k, n), ok = free.filter(j => gr[j].filter(x => sjCf(k, x) === f).length < (f === 'UE' && ng === 12 ? 2 : 1)), j = ok.length ? ok[0] : free[0]; if (!ok.length) bad++; gr[j].push(n); free.splice(free.indexOf(j), 1); });
    }
    if (!best || bad < best.bad) best = { gr, bad };
  }
  return best.gr;
}
function sjBuild(k, y, q) {   // q: disputada em silêncio, fora do calendário
  const c = SJ[k], [host, sede] = sjSede(k, y), s = sjForca(k), gr = c.f === 'cm' ? sjMundo(k, y, s, host) : sjDuas(k, y, s, host), br = gr.some(g => g.includes('Brasil')), sv = {}; gr.flat().forEach(n => { sv[n] = s[n]; });
  const pad = c.f === 'pre' ? [[], [], []] : [];   // o Pré-Olímpico tem mais 3 rodadas, as do quadrangular final
  const O = { k, y, nm: c.n + ' ' + y, sede, hs: host, s: sv, stage: 'g', groups: gr.map(g => sjGr(g, (c.f === 'cm' ? SJ_F4 : SJ_F5).concat(pad))), ko: [], ties: [], done: false, br, brRes: br ? 'Fase de grupos' : 'Não classificado', lines: [] };
  if (q) O.q = 1; else (G.nt = G.nt || {})[k] = O; return O;
}
const sjEvents = (k, y) => SJ[k].g.map((d, i) => ({ type: 'nt', aux: true, k, phase: 'g', md: i, date: sjD(k, d, y) })).concat(SJ[k].k.map((d, i) => ({ type: 'nt', aux: true, k, phase: 'k', stage: i, date: sjD(k, d, y) })));
const sjGn = (k, i) => k === 'le15' ? ['Zona Sul', 'Zona Norte'][i] : k === 'pre' && i === 2 ? 'Quadrangular final' : 'Grupo ' + WWL[i];
const sjSt = ev => ev.phase === 'k' ? SJ[ev.k].st[ev.stage] : ev.k === 'pre' && ev.md > 4 ? 'Quadrangular final' : 'Fase de grupos';
const sjVem = k => !!G.cal && G.cal.some((e, i) => i >= G.ci && e.type === 'nt' && e.k === k);   // ainda tem jogos marcados neste ano
function sjCria(y) {   // monta o que já dá para montar: a Copa do Mundo espera o Sul-Americano do ano
  SJ_K.forEach(k => { const c = SJ[k]; if (ntCur(k) || sjRecY(k, y) || !sjVem(k)) return; if (c.de && !sjRecY(c.de, y) && sjVem(c.de)) return; sjBuild(k, y); });
}
function sjCal(cal, y) {   // chamada por ntCal
  if (!sjOk() || G.mode) return; SJ_K.forEach(k => { if (SJ[k].y(y)) { if (!SJ[k].de) sjBuild(k, y); sjEvents(k, y).forEach(e => cal.push(e)); } });
}
function sjMigrate() {   // save em andamento: entra o que ainda não começou neste ano
  if (!sjOk() || G.mode || !G.cal || G.ci >= G.cal.length) return; const y = G.year;
  SJ_K.forEach(k => { if (!SJ[k].y(y) || ntCur(k) || sjRecY(k, y) || G.cal.some(e => e.type === 'nt' && e.k === k)) return; const L = sjEvents(k, y); if (L[0].date > G.date) L.forEach(calIns); });
  sjCria(y);
}

// ===================== jogos =====================
function sjGame(O, a, b, ko, st) {
  const my = brN(), mine = !O.q && (a === my || b === my), sm = mine && G.sel && (G.mode === 'sel' || O.k === 'pre'), ps = sm ? xt().ps.sel || 0 : 0, f = n => O.s[n] + (O.hs.includes(n) ? 2 : 0), am = O.q ? null : ambNat(a, O.sede);
  const g = natGame(f(a), f(b), ko, a === my ? ps : 0, b === my ? ps : 0, am, sm ? brSide(a, b) : null, 1);
  if (mine) {
    const bg = a === my ? g : [g[1], g[0], g[2] ? [g[2][1], g[2][0]] : null], o = a === my ? b : a; O.lines.push(st + ': ' + wwSc(bg) + ' ' + o);
    if (sm) { selRec([o], bg, O.nm + ' • ' + st); xNatPush({ comp: O.nm, ck: O.k, round: st, a, b, g, venue: O.sede, u23: 1, am }); }
    if (ko || sm) pushNews(O.nm + ' • ' + st + ': ' + my + ' ' + wwSc(bg) + ' ' + o + '.', 'result');
  }
  return g;
}
const sjRk = g => olyRank(g.t).map(r => r.n);
function sjChaves(O) {   // fim dos grupos: primeira fase do mata-mata
  const f = SJ[O.k].f, g = O.groups.map(sjRk), T_ = (a, b, lb) => ({ a, b, lb });
  if (f === 'sa') return [T_(g[0][0], g[1][1], 'Semifinal'), T_(g[1][0], g[0][1], 'Semifinal'), T_(g[0][2], g[1][3], 'Repescagem'), T_(g[1][2], g[0][3], 'Repescagem')];
  if (f === 'le') return ['Final', 'Disputa do 3º lugar', 'Disputa do 5º lugar', 'Disputa do 7º lugar', 'Disputa do 9º lugar'].map((lb, i) => T_(g[0][i], g[1][i], lb)).reverse();
  return (O.groups.length === 6 ? euTies(O) : ww48(O).map(([a, b]) => ({ a, b }))).map(t => T_(t.a, t.b, SJ[O.k].st[0]));
}
function sjSegue(O, W, L) {   // próxima fase, com vencedores e perdedores na ordem das chaves
  const k = O.k, st = SJ[k].st, n = O.stage, T_ = (a, b, lb) => ({ a, b, lb });
  if (SJ[k].f === 'sa') return k === 'sa20' ? [T_(L[0], W[3], 'Decisão da vaga'), T_(L[1], W[2], 'Decisão da vaga'), T_(W[0], W[1], 'Final')] : [T_(L[2], L[3], 'Disputa do 7º lugar'), T_(W[2], W[3], 'Disputa do 5º lugar'), T_(L[0], L[1], 'Disputa do 3º lugar'), T_(W[0], W[1], 'Final')];
  if (st[n] === 'Semifinal') return [T_(L[0], L[1], 'Disputa do 3º lugar'), T_(W[0], W[1], 'Final')];
  const o = []; for (let i = 0; i < W.length; i += 2) o.push(T_(W[i], W[i + 1], st[n + 1])); return o;
}
function sjPlay(ev) {
  const k = ev.k, c = SJ[k], my = brN(); let O = ev.O || ntCur(k); if (!O && ev.phase === 'g' && !ev.md) O = sjBuild(k, +ev.date.slice(0, 4)); if (!O || O.done) return;
  if (ev.phase === 'g') {
    if (O.stage !== 'g') return;
    if (!ev.md && !O.q) { const i = O.groups.findIndex(g => g.t.some(r => r.n === my)); pushNews('Começa ' + (c.m ? 'o ' : 'a ') + O.nm + (O.sede === 'sede a definir' ? '' : ' (' + O.sede + ')') + ', com ' + Object.keys(O.s).length + ' seleções. ' + my + (i < 0 ? ' não se classificou.' : ': ' + sjGn(k, i).replace(/^Grupo/, 'Grupo') + ', com ' + lstj(O.groups[i].t.map(r => r.n).filter(n => n !== my)) + '.'), 'result'); }
    O.groups.forEach((g, gi) => (g.fx[ev.md] || []).forEach(([a, b]) => {
      const x = sjGame(O, a, b, false, sjGn(k, gi)), ra = g.t.find(r => r.n === a), rb = g.t.find(r => r.n === b);
      g.res.push([a, b, x[0], x[1]]); ra.j++; rb.j++; ra.gp += x[0]; rb.gp += x[1]; ra.gd += x[0] - x[1]; rb.gd += x[1] - x[0]; if (x[0] > x[1]) ra.p += 3; else if (x[0] < x[1]) rb.p += 3; else { ra.p++; rb.p++; }
    }));
    if (k === 'pre' && ev.md === 4) {   // os 2 primeiros de cada grupo fazem o quadrangular final, em turno único
      const g = O.groups.map(sjRk), q = [g[0][0], g[1][0], g[0][1], g[1][1]]; O.groups.push(sjGr(q, [[], [], [], [], [], [[0, 3], [1, 2]], [[0, 2], [1, 3]], [[0, 1], [2, 3]]])); if (O.br && q.includes(my)) O.brRes = 'Quadrangular final';
    } else if (ev.md === c.g.length - 1) {
      if (k === 'pre') { const q = sjRk(O.groups[2]), i = q.indexOf(my); if (i >= 0) O.brRes = ['Campeão', '2º lugar', '3º lugar', '4º lugar'][i]; sjFim(O, q[0], q[1], q[2], q.slice(0, 2)); return; }
      O.ties = sjChaves(O); O.stage = 0; const t = O.ties.find(t => t.a === my || t.b === my); if (O.br && t) O.brRes = t.lb;
    }
    return;
  }
  if (O.stage !== ev.stage) return; const W = [], L = [], rd = [];
  O.ties.forEach(t => { const x = sjGame(O, t.a, t.b, true, t.lb), wa = wwWa(x); t.g = x; t.w = wa ? t.a : t.b; W.push(t.w); L.push(wa ? t.b : t.a); rd.push([t.a, t.b, x[0], x[1], x[2], t.w, t.lb]); if (O.br && (t.a === my || t.b === my)) O.brRes = sjPos(t.lb, t.w === my); });
  O.ko.push({ st: c.st[ev.stage], m: rd });
  if (ev.stage < c.st.length - 1) { O.ties = sjSegue(O, W, L); O.stage++; const t = O.ties.find(t => t.a === my || t.b === my); if (O.br && t) O.brRes = t.lb; return; }
  const n = W.length - 1, i3 = O.ties.findIndex(t => t.lb === 'Disputa do 3º lugar'); O.ties = [];
  sjFim(O, W[n], L[n], i3 < 0 ? '' : W[i3], k === 'sa20' ? [W[2], L[2], W[0], W[1]] : k === 'sa17' ? [W[3], L[3], W[2], L[2], W[1], L[1], W[0]] : null);
}
const sjPos = (lb, w) => { const m = /do (\d)º lugar/.exec(lb); return m ? (+m[1] + (w ? 0 : 1)) + 'º lugar' : lb === 'Final' ? (w ? 'Campeão' : 'Final') : lb === 'Decisão da vaga' ? (w ? 'Vaga no Mundial' : 'Fora do Mundial') : lb; };
const sjBrT = r => ({ 'Campeão': 'título', Final: 'vice', 'Fase de grupos': 'parou na fase de grupos', 'Não classificado': 'não se classificou', 'Vaga no Mundial': 'garantiu vaga no Mundial', 'Fora do Mundial': 'perdeu a decisão da vaga', Repescagem: 'parou na repescagem', Semifinal: 'semifinal' })[r] || (/lugar/.test(r) ? r : 'parou nas ' + r.toLowerCase());
const sjCh = n => cpGen('sa20', { n }) === 'a' ? 'campeã' : 'campeão';
function sjFim(O, ch, vi, th, q) {
  const k = O.k, c = SJ[k]; O.done = true; O.champ = ch; O.vice = vi; O.third = th;
  const L = ((G.sj = G.sj || {})[k] = sjRec(k)); L.push(Object.assign({ y: O.y, champ: ch, vice: vi, third: th, br: O.brRes, sede: O.sede, groups: O.groups.map(g => ({ t: g.t.map(r => [r.n, r.p, r.gd, r.gp]) })), ko: O.ko }, q ? { q } : {})); L.sort((a, b) => a.y - b.y);
  L.slice(0, -4).forEach(x => { delete x.groups; delete x.ko; });   // tabelas só das 4 últimas edições, para o save não crescer
  if (O.q) return; const f = O.ko.length ? O.ko[O.ko.length - 1].m.slice(-1)[0] : null, my = brN(), u = G.sel && (G.mode === 'sel' || k === 'pre');
  if (u && f && f.includes(my)) try { const pre = O.ko.slice(0, -1); finRec({ k, nm: c.n, A: finTm(f[0], 1), B: finTm(f[1], 1), sc: [f[2], f[3]], pen: f[4], ch: f[5] === f[0] ? 'A' : 'B', pa: natPath(pre, f[0]), pb: natPath(pre, f[1]), mine: true, user: 1, sel: 1 }); } catch (e) { NWERR.push('final de base: ' + e.message); }
  pushNews(O.nm + ': ' + ch + ' é ' + sjCh(ch) + (f ? ', com ' + wwSc(f[5] === f[0] ? [f[2], f[3], f[4]] : [f[3], f[2], f[4] ? [f[4][1], f[4][0]] : null]) + ' em ' + vi + ' na final.' : ', com ' + vi + ' em segundo.') + (q ? ' Vagas ' + (k === 'pre' ? 'nas Olimpíadas de ' + (O.y + 1) : 'na ' + SJ[c.para].n) + ': ' + lstj(q) + '.' : '') + (ch === 'Brasil' ? '' : ' Brasil: ' + sjBrT(O.brRes) + '.'), ch === 'Brasil' ? 'title' : 'result');
  if (G.mode) return;
  if (u) { const s = G.sel, ok = q.includes('Brasil'); G.coach.rep = R.clamp(G.coach.rep + (ch === 'Brasil' ? 3 : ok ? 1 : -4), 5, 100); (s.cups = s.cups || []).push({ y: O.y, nm: O.nm, res: O.brRes }); if (ch === 'Brasil') s.tl.push({ y: O.y, k, n: O.nm }); }
  if (c.para) sjCria(O.y);
}
const sjVivo = (O, my) => O.done ? false : O.ko.length || O.ties.length ? O.ties.some(t => t.a === my || t.b === my) : (O.groups[2] && O.k === 'pre' ? [O.groups[2]] : O.groups).some(g => g.t.some(r => r.n === my));

// ===================== telas =====================
const sjTb = (rows, my) => `<table class="tbl">${rows.map(m => `<tr class="${m[0] === my || m[1] === my ? 'me' : ''}"><td class="l" style="text-align:right;width:40%">${m[5] === m[0] ? `<b class="gold">${nwe(m[0])}</b>` : nwe(m[0])} ${flag(m[0])}</td><td class="num"><b>${m[2] == null ? 'x' : m[2] + ' x ' + m[3]}</b>${m[4] ? `<div class="mu" style="font-size:11px">pên. ${m[4][0]}-${m[4][1]}</div>` : ''}</td><td class="l" style="width:40%">${flag(m[1])} ${m[5] === m[1] ? `<b class="gold">${nwe(m[1])}</b>` : nwe(m[1])}</td></tr>`).join('')}</table>`;
function sjFase(st, L, my) {   // uma fase; quando ela junta jogos diferentes (final, 3º lugar, repescagem), um subtítulo para cada tipo
  const lb = [...new Set(L.map(m => m[6]))].reverse(); return panelNP(st, '⚔️', lb.length > 1 ? lb.map(x => `<div class="lab" style="padding:0 14px">${x}</div>` + sjTb(L.filter(m => m[6] === x), my)).join('') : sjTb(L, my));
}
const sjZona = (k, i, n) => { const f = SJ[k].f; return f === 'cm' ? (i < 2 ? 1 : i === 2 ? 2 : 0) : f === 'sa' ? (i < 2 ? 1 : i < 4 ? 2 : 0) : f === 'le' ? (i < 1 ? 1 : 0) : i < 2 ? 1 : 0; };
const sjGrp = (k, g, i, my) => panelNP(sjGn(k, i), '🔤', `<table class="tbl"><tr><th class="l">Seleção</th><th>P</th>${g.t[0].j == null ? '' : '<th>J</th>'}<th>SG</th><th>GP</th></tr>${g.t.map((r, j) => { const z = sjZona(k, j); return `<tr class="${r.n === my ? 'me' : ''}"><td class="l" style="border-left:3px solid ${z === 1 ? 'var(--ok)' : z ? '#f0b840' : 'transparent'}">${fln(r.n)}</td><td><b>${r.p}</b></td>${r.j == null ? '' : `<td>${r.j}</td>`}<td>${r.gd}</td><td>${r.gp}</td></tr>`; }).join('')}</table>`);
const sjLeg = k => ({ cm: 'Verde: classificadas. Amarelo: em terceiro, passam as ' + (SJ[k].t === 48 ? 8 : 4) + ' melhores.', sa: 'Verde: semifinal. Amarelo: repescagem.', le: 'As campeãs das duas zonas fazem a final; as demais jogam por posição.', pre: 'Verde: quadrangular final e, nele, as vagas olímpicas.' })[SJ[k].f];
function sjJogos(O, my) {   // torneio em andamento ou edição do avulso: fase atual, resultados e grupos
  const by = (a, b) => b.p - a.p || b.gd - a.gd || b.gp - a.gp, i = O.groups.findIndex(g => g.t.some(r => r.n === my)), ix = O.groups.map((_, j) => j); if (O.k === 'pre') ix.reverse(); else if (i > 0) { ix.splice(i, 1); ix.unshift(i); }
  return `<div class="g2 avgr">${O.ties.length && !O.done ? sjFase('Próxima fase', O.ties.map(t => [t.a, t.b, null, null, null, null, t.lb]), my) : ''}${O.ko.slice().reverse().map(r => sjFase(r.st, r.m, my)).join('')}${ix.map(j => sjGrp(O.k, { t: O.groups[j].t.slice().sort(by) }, j, my)).join('')}</div><div class="mu" style="font-size:12px;padding:4px 18px 12px">Sede: ${nwe(O.sede)}. ${sjLeg(O.k)}</div>`;
}
const SJ_T = {
  sa20: 'As 10 seleções da Conmebol em 2 grupos de 5, em janeiro e fevereiro dos anos ímpares. As 2 primeiras de cada grupo fazem as semifinais. Terceiras e quartas jogam a repescagem, e as vencedoras decidem as duas últimas vagas contra as perdedoras das semifinais. São 4 vagas na Copa do Mundo Sub-20 do mesmo ano. Em 2027 valem a sede e os grupos reais.',
  sa17: 'As 10 seleções da Conmebol em 2 grupos de 5, todo ano, em abril, no Paraguai. As 2 primeiras de cada grupo fazem as semifinais e as terceiras e quartas jogam entre si pelas posições. As 7 primeiras vão à Copa do Mundo Sub-17 do mesmo ano.',
  le15: 'As 10 seleções da Conmebol divididas nas zonas Sul e Norte, em turno único, em setembro e outubro. As campeãs das zonas fazem a final; as demais jogam por posição, segunda contra segunda e assim por diante. No jogo ela é anual, com sede no Paraguai.',
  pre: 'As 10 seleções da Conmebol com jogadores até 23 anos, em junho do ano anterior às Olimpíadas. São 2 grupos de 5; as 2 primeiras de cada um fazem um quadrangular em turno único, e as 2 melhores dele vão às Olimpíadas. Em 2027 a sede é o Equador; o formato é o de 2024, porque o novo ainda não foi divulgado. Se você comanda a Seleção, joga os jogos do Brasil.',
  cm20: '24 seleções em 6 grupos de 4, nos anos ímpares. Passam as 2 primeiras de cada grupo e as 4 melhores terceiras; das oitavas em diante, jogo único com pênaltis. As 4 vagas da Conmebol saem do Sul-Americano Sub-20 do ano; as demais, da força de cada país com um pouco de sorte.',
  cm17: '48 seleções em 12 grupos de 4, todo ano, em novembro e dezembro, no Catar até 2029. Passam as 2 primeiras de cada grupo e as 8 melhores terceiras; dos 16 avos em diante, jogo único com pênaltis. As 7 vagas da Conmebol saem do Sul-Americano Sub-17 do ano; as demais, da força de cada país com um pouco de sorte.',
  cf20: '24 seleções em 6 grupos de 4, nos anos pares, em setembro. Passam as 2 primeiras de cada grupo e as 4 melhores terceiras; das oitavas em diante, jogo único com pênaltis. As vagas de cada continente saem da força das seleções com um pouco de sorte.',
  cf17: '24 seleções em 6 grupos de 4, todo ano, em outubro e novembro, no Marrocos até 2029. Passam as 2 primeiras de cada grupo e as 4 melhores terceiras; das oitavas em diante, jogo único com pênaltis. As vagas de cada continente saem da força das seleções com um pouco de sorte.'
};
function sjView(k) {
  const u = ui(), O = ntCur(k), c = SJ[k], L = sjRec(k).slice().reverse(), my = 'Brasil', on = O && !O.done; let h = '';
  if (on) h += panel(O.nm, '🏟️', `<div class="mu" style="font-size:13px">De ${fd(sjEvents(k, O.y)[0].date).slice(0, 5)} a ${fd(sjEvents(k, O.y).slice(-1)[0].date).slice(0, 5)}. Sede: ${nwe(O.sede)}. ${!O.br ? 'O Brasil não se classificou.' : sjVivo(O, my) ? 'Brasil: ' + O.brRes.toLowerCase() + '.' : 'Brasil: ' + sjBrT(O.brRes) + '.'}</div>${O.lines.length ? `<div class="lab">Jogos do Brasil</div><div style="font-size:13px">${O.lines.map(nwe).join('<br>')}</div>` : ''}`) + sjJogos(O, my);
  else if (c.de && c.y(G.year) && !sjRecY(k, G.year) && sjVem(k)) h += panel(c.n + ' ' + G.year, '⏳', `<span class="mu">Os grupos saem depois do ${SJ[c.de].n} deste ano.</span>`);
  if (L.length) {
    const w = L.find(x => x.y === u.sjy) || L[0];
    if (L.length > 1) h += `<div class="panel"><div class="pb"><select class="sel" data-c="sjy" style="max-width:100%;width:100%">${L.map(x => `<option value="${x.y}" ${x.y === w.y ? 'selected' : ''}>${c.n} ${x.y}</option>`).join('')}</select></div></div>`;
    h += panel(c.n + ' ' + w.y, '🏆', `<div style="font-size:18px">${flag(w.champ, 18)} <b class="gold">${nwe(w.champ)}</b> ${sjCh(w.champ)}</div><div class="mu" style="font-size:13px">Vice: ${nwe(w.vice)}${w.third ? ' • 3º ' + nwe(w.third) : ''}<br>Brasil: ${sjBrT(w.br)}${w.q ? `<br>Vagas ${k === 'pre' ? 'nas Olimpíadas' : 'no Mundial'}: ${w.q.map(nwe).join(', ')}` : ''}</div>`);
    h += panelNP('Campeões', '📜', `<table class="tbl">${L.map(x => `<tr><td class="num" style="width:50px">${x.y}</td><td class="l"><b class="${x.champ === 'Brasil' ? 'neon' : ''}">${fln(x.champ)}</b></td><td class="l mu" style="font-size:12px">vice ${nwe(x.vice)}</td></tr>`).join('')}</table>`);
    if (w.ko) h += `<div class="g2 avgr">${w.ko.slice().reverse().map(r => sjFase(r.st, r.m, my)).join('')}${w.groups.map((g, i) => sjGrp(k, { t: g.t.map(r => ({ n: r[0], p: r[1], gd: r[2], gp: r[3] })) }, i, my)).join('')}</div>`;
  }
  return h + panel('Como funciona', '📖', `<span class="mu">${SJ_T[k]}${on ? '' : ` Próxima edição: <b>${ntNext(k)}</b>.`} Para jogar com qualquer seleção, use "Jogar um campeonato", na tela inicial.</span>`);
}
C.sjy = v => { ui().sjy = +v; render(); };

// ===================== cadastro e visual =====================
const SJ_V = {   // [fundo, aro, segunda cor, categoria]
  sa20: ['#0B3D91', '#F2C230', '#35B24A', '20'], sa17: ['#0E7A3B', '#F2C230', '#2F86FF', '17'], le15: ['#C2410C', '#FFD23F', '#0F766E', '15'], pre: ['#12305F', '#5FD0FF', '#F2C230', '23'],
  cm20: ['#0F6B57', '#F2C94C', '#7DE3C3', '20'], cm17: ['#7A123A', '#F2C94C', '#FF8FB0', '17'], cf20: ['#5B2A9D', '#FFB84D', '#D9B8FF', '20'], cf17: ['#A61E6D', '#FFD27A', '#FFC1E3', '17']
};
const sjLogo = (k, [bg, ring, c2, cat]) => {   // emblemas próprios: bola com o mapa estilizado (Conmebol), anéis (Pré-Olímpico) e taça sobre o globo (Copas do Mundo)
  const n = `<text x="20" y="34.500" font-size="7.500" font-weight="900" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" fill="#fff">SUB-${cat}</text>`, b = `<circle cx="20" cy="20" r="18" fill="${bg}" stroke="${ring}" stroke-width="2.400"/>`;
  const d = SJ[k].f === 'cm' ? `<g fill="none" stroke="${c2}" stroke-width="1" opacity=".7"><circle cx="20" cy="15.500" r="10"/><ellipse cx="20" cy="15.500" rx="4.500" ry="10"/><path d="M10 15.500h20"/></g><path d="M15 6.500h10c0 6-2 9.500-3.700 11v3.500h2.700l1 3H15l1-3h2.700v-3.500C17 16 15 12.500 15 6.500z" fill="${ring}"/>`
    : k === 'pre' ? `<g fill="none" stroke-width="2"><circle cx="13.500" cy="13" r="4.600" stroke="${c2}"/><circle cx="26.500" cy="13" r="4.600" stroke="#fff"/><circle cx="20" cy="18.500" r="4.600" stroke="${ring}"/></g>`
      : `<path d="M16 5.500c4-1.500 8 0 9 3 .5 1.600 3.500 2 3.500 4.500 0 3.500-3 4-4 7-1 2.600-2.500 6.500-4.300 6.500-1.700 0-1-4-2-7-1-2.600-4.200-4-4.200-7.500 0-3 .8-5.800 2-6.500z" fill="${c2}"/><circle cx="20" cy="13.500" r="4.200" fill="#fff"/><path d="M20 11l2.200 1.600-.8 2.600h-2.800l-.8-2.600z" fill="${bg}"/>`;
  return `<svg class="clg" viewBox="0 0 40 40" role="img" aria-label="${SJ[k].n}" xmlns="http://www.w3.org/2000/svg">${b}${d}${n}</svg>`;
};
SJ_K.forEach(k => {
  const v = SJ_V[k], c = SJ[k]; NTN[k] = c.n; NTKO[k] = c.st; LGO[k] = ICON[k] = sjLogo(k, v); FINW[k] = 1.2; TR_V[k] = 'base';
  TH[k] = { c: [v[1], v[0], '#FFFFFF', v[2]], a: 0, b: 1, g: [0, 3], s: 3 }; BJ_COR[k] = [v[1], v[0], v[2], v[1]];
  CP_TI[k] = { sa20: ['sul-americano Sub-20', 'sul-americana Sub-20'], sa17: ['sul-americano Sub-17', 'sul-americana Sub-17'], le15: 'da Liga Evolución', pre: 'do Pré-Olímpico', cm20: 'do mundo Sub-20', cm17: 'do mundo Sub-17', cf20: 'do mundo Sub-20', cf17: 'do mundo Sub-17' }[k]; if (c.w) CP_FEM.add(k);
});
FLAG.Catar = FLAG.Catar || `<rect width="30" height="20" fill="#8A1538"/><path d="M0 0h9l3 1.110-3 1.110 3 1.110-3 1.110 3 1.110-3 1.110 3 1.110-3 1.110 3 1.110-3 1.110 3 1.110-3 1.110 3 1.110-3 1.110 3 1.110-3 1.110 3 1.110-3 1.110H0z" fill="#fff"/>`;
SPECIAL.push(...SJ_K); CALG.push(['Seleções de base', SJ_K]); AVSEL.push(...SJ_K); AVG.find(g => g[0] === 'BS')[2].push(...SJ_K); AVG.find(g => g[0] === 'FE')[2].push('cf20', 'cf17'); AVY.cf20 = 2028;

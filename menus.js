/* Gestão FC: os menus com a identidade de cada campeonato: topo da tela, quadro da campanha, abas, menu de baixo e fundo.
   applyTheme chama mnApply(k), que veste #app.game com a classe .mn-<família> (a mesma família de bjFam, em barra.js) e as cores.
   As cores vêm da barra Jogar (bjOf) e a arte do cartaz (arOf, em arte.js); a letra e as formas ficam no CSS (.mn-*, no index.html).
   Competição nova: basta ela existir em barra.js e arte.js. Se o topo ou o menu precisar de outra cor, uma linha em MN_COR. */
'use strict';

// competições que só tinham cores na barra: o tema da tela sai das mesmas cores
{
  const viva = l => l.slice().sort((a, b) => { const q = h => { const [, s, v] = _hsl(h); return s * (1 - Math.abs(2 * v - 1.1)); }; return q(b) - q(a); })[0];   // a cor mais forte serve de destaque quando o botão é branco
  const tema = (k, [a, b, c, d]) => { if (!TH[k]) TH[k] = { c: [_hsl(d)[1] < .2 ? viva([a, c, b]) : d, _hsl(b)[1] < .2 ? viva([a, b, c]) : b, '#FFFFFF', a], a: 0, b: 1, g: [3, 0], s: 0 }; };
  Object.keys(BJ_COR).forEach(k => tema(k, BJ_COR[k])); Object.keys(BJ_UF).forEach(u => tema('u' + u, bjUf('u' + u))); Object.keys(UF2).forEach(k => tema(k, bjUf(k)));
  [['bpo', 'b'], ['fcb', 'copa'], ['flib', 'lib'], ['fmund', 'mund'], ['libp', 'lib'], ['sulap', 'sula']].forEach(([a, b]) => { if (!TH[a]) TH[a] = TH[b]; });
}

// ===================== cores do topo e do menu =====================
// placa: fundo dos quadros do topo; nav: [fundo do menu, item aberto, letra do item aberto, demais itens]
const MN_COR = {
  lib: { p: '#0b0804' }, sula: { p: '#04103f' }, mund: { p: '#0c0904' }, inter: { p: '#150c07' }, sup: { p: '#0b0c0d' }, rec: { p: '#04205f' }, ucl: { p: '#04055c' }, uel: { p: '#0a0504' }, uecl: { p: '#00140c' }, epl: { p: '#2a002e' }, sec: { p: '#00005e' },
  copa: { p: '#ffffff', n: ['#0a1f57', '#ff7d18', '#0a1f57', '#ffd3a8'] }, pau: { p: '#0d0878' }, esp: { p: '#03031f' }, rey: { p: '#1d172c' }, spe: { p: '#14151f' }, kl: { p: '#0a0a0b' }, wc: { p: '#0b1038' }, cop: { p: '#5a0099', n: ['#6a00ad', '#ffe128', '#5a0099', '#ecdcff'] }, bz: { p: '#0b0560' }, fz: { p: '#03003a', n: ['#03003a', '#eeb128', '#03003a', '#cfd2f5'] }, olr: { p: '#0a3a8e', n: ['#0a3a8e', '#ffd400', '#08306f', '#dbeafb'] }, olp: { p: '#061f66', n: ['#061f66', '#f9a8cf', '#061f66', '#d3e6fb'] }
};
const _mnO = {};
function mnOf(k) {
  k = bjKey(k); const id = (k === 'cc' ? 'cc' + TH.cc.c[0] : k) + (k === 'fz' ? fzId() : k === 'oly' ? ogId() : k === 'ca' ? kaId() : '') + (ofOn() ? '' : '-'); if (_mnO[id]) return _mnO[id];
  if (k === 'cc') delete _arO.cc;   // o criador de campeonato troca de cor
  const B = bjOf(k), f = B.f, M = f === 'cam' ? kaMn() : MN_COR[f] || {}, g = f === 'kl' ? kgBg(0) : arOf(f === 'copa' ? 'copaz' : k).bg,   // g: fundo da tela; a: arte do topo
    a = f === 'copa' ? arOf(k).bg : f === 'cop' ? coTopo() : f === 'esp' && ofOn() ? esUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 107 100"><path fill="#ff4b44" d="${ES_M.ll[2]}"/></svg>`) + ' right -74px top -62px/300px no-repeat,#03031f' : g, p = M.p || /--bt:([^;]+)/.exec(B.s)[1], n = M.n || [p, 'var(--bb)', 'var(--bt)', 'var(--b2)'];
  // a arte do cartaz é em pé: no topo da tela ela ocupa a largura toda e mostra a parte de cima
  const top = a.replace(/ center\/cover( no-repeat)?/, ' center top/max(100%,400px) auto no-repeat') + (/#[0-9a-f]{6}$/.test(a) || /gradient\([^']*\)$/.test(a) ? '' : ',' + p), vu = f === 'x' || f === 'esp' ? `linear-gradient(90deg,${p}f2 46%,${p}00 88%),` : '';   // vu: véu atrás do nome e da data
  return (_mnO[id] = { f, s: `${B.s};--ma:${vu}${top};--mg:${g};--mp:${p};--nb:${n[0]};--na:${n[1]};--nt:${n[2]};--ni:${n[3]}` });
}
function mnApply(k) {   // depois de cada redesenho; sem competição (tela inicial, amistoso sem liga), fica o visual comum
  const e = APP(), ok = !!k && e.classList.contains('game') && bjTem(k), o = ok ? mnOf(k) : null;
  if (o) e.classList.add('mn', 'mn-' + o.f)
  const s = o ? o.s : ''; if (e.__mn !== s) { e.__mn = s; e.style.cssText = s; }
}

// ===================== quadro da campanha =====================
// Mostra o campeonato da tela: na liga, a régua da tabela com a sua posição; nas copas, o caminho até a final.
const MN_ZN = { Título: 'na liderança', Libertadores: 'zona da Libertadores', Champions: 'zona da Champions', Queda: 'zona de rebaixamento', Acesso: 'zona de acesso', 'Acesso direto': 'zona de acesso', Playoff: 'zona de playoff', Quadrangular: 'zona de classificação', 'Mata-mata': 'zona de classificação' };
const mnPts = n => n + (n === 1 ? ' ponto' : ' pontos');
function mnTab(k, st, id, zones) {   // régua: um traço por posição, com as zonas da tabela e o seu lugar em destaque
  const i = st.findIndex(t => t.id === id), z = zones.filter(q => i >= q[1] && i <= q[2]), nm = z.length ? z[0][0] === 'Título' ? 'Título' : z[z.length - 1][0] : '';
  const seg = st.map((t, j) => { const q = zones.find(x => j >= x[1] && j <= x[2]); return (j === i ? 'c ' : '') + (!q ? '' : q[0] === 'Queda' ? 'q' : q[0] === 'Título' ? 't' : 'z'); });
  return { seg, tx: st[i].s.j ? `${i + 1}º${MN_ZN[nm] ? '' : ' lugar'}, ${mnPts(st[i].s.p)}` : 'Estreia na competição', s2: st[i].s.j && MN_ZN[nm] || '' };
}
function mnCopa(k, C, nm) {   // caminho: uma etapa por fase
  const ko = C.ko || [], g = !!C.groups && C.groups.length > 0, ev = nm && nm.ev, n = ko.length + (g ? 1 : 0), mine = C.teams && C.teams.includes(G.me);
  const path = (c, all) => Array.from({ length: n }, (_, i) => i < c || all ? 'd' : i === c ? 'c' : '');
  if (C.champ != null) return { seg: path(n, 1), tx: C.champ === G.me ? 'Seu time é o campeão' : `${tn(C.champ)} é o campeão`, s2: '' };
  if (!ev && !mine) return { seg: path(typeof C.stage === 'number' ? C.stage + (g ? 1 : 0) : 0), tx: 'Seu time não disputa esta edição', s2: '' };
  if (ev ? ev.phase === 'g' : C.stage === 'g') {
    const gi = g ? C.groups.findIndex(x => x.includes(G.me)) : -1, s = gi >= 0 && C.st[G.me], gn = C.lp || !g || C.groups.length < 2 ? '' : 'Grupo ' + arGL(C, gi);
    return { seg: path(0), tx: s && s.j ? `${gn ? gn + ', ' : ''}${contGroup(C, gi).indexOf(G.me) + 1}º lugar` : (gn ? gn + ', ' : '') + (gn ? 'estreia' : 'Estreia na competição'), s2: s && s.j ? mnPts(s.p) : gn ? 'fase de grupos' : '' };
  }
  if (ev) return { seg: path((ev.stage || 0) + (g ? 1 : 0)), tx: evInfo(ev).st.replace(' de Final', '').replace(/ \((ida|volta)\)/, ', $1'), s2: koIdaTx(ev, nm) || (k === 'bpo' ? 'vale o acesso' : ev.stage === ko.length - 1 ? 'vale a taça' : 'próxima: ' + String(ko[ev.stage + 1] || '').replace(' de Final', '').toLowerCase()) };
  const cur = typeof C.stage === 'number' ? C.stage : 0, t = (C.ties || []).find(x => x.h === G.me || x.a === G.me);
  return { seg: path(cur + (g ? 1 : 0)), tx: t && (t.w == null || t.w === G.me) ? 'Aguardando a próxima fase' : 'Seu time foi eliminado', s2: '' };
}
function mnJogo(k) {   // o próximo jogo do seu clube nessa competição
  for (let i = G.ci; i < G.cal.length; i++) { const ev = G.cal[i], m = userMatchOf(ev); if (m && m.k === k) return Object.assign({}, m, { ev }); }
  return null;
}
function mnDados(k) {
  const t = me();
  if (k === DK[dv(t)]) { const st = standings(lkey(t)); return mnTab(k, st, t.id, oddsZones(k, st.length)); }
  if (flOn() && LGS.includes(k)) { const st = standings(k); return mnTab(k, st, t.id, oddsZones(k, st.length)); }
  if (k === 'copa') return G.cup ? mnCopa(k, Object.assign({}, G.cup, { ko: cupN(), groups: null }), mnJogo(k)) : null;
  const C = (COMPS[k] || k === 'bpo') && !['liga', 'b', 'c', 'd'].includes(k) && !LGS.includes(k) ? getC(k) : null; return C ? mnCopa(k, C, mnJogo(k)) : null;
}
const mnNome = k => { const C = k === 'est' ? G.cx && G.cx.est : null, u = C && 'u' + (C.uf || ''); return bjCn((C && COMPS[u] ? COMPS[u].n : k === DK[dv(me())] && DNF[dv(me())]) || cName(k) || ''); };
const mnBox = (k, nome, d, act) => `<div class="mns" ${act} role="button"><i class="mnl">${cIcon(k) || '🏆'}</i><div class="mnt"><b>${nwe(nome)}</b>${d ? `<span>${nwe(d.tx)}${d.s2 ? ` <em>${nwe(d.s2)}</em>` : ''}</span>` : ''}</div><u aria-hidden="true">›</u>${d && d.seg && d.seg.length > 1 ? `<div class="mnp${d.seg.length > 12 ? ' tb' : ''}" aria-hidden="true">${d.seg.map(c => `<i class="${c}"></i>`).join('')}</div>` : ''}</div>`;
function mnCamp() {   // carreira; técnico sem clube depois de cair na Europa não tem campeonato
  const k = ctxKey(); if (!k) return ''; let d = null; try { d = mnDados(k); } catch (e) { NWERR.push('quadro da campanha: ' + e.message); }
  return mnBox(k, mnNome(k), d, `data-a="dcomp" data-k="${k}"`);
}
function mnMd() {   // Feminino e Kings League
  const k = G.mode, i = mdMe(); let d = null;
  try {
    const l = k === 'fem' ? femStand(G.fem) : null, p = l ? l.indexOf(i) : klPos(G.kl, i) - 1, n = l ? l.length : G.kl.gr ? 0 : KLC.length, s = (l ? G.fem : G.kl).st[i];
    d = { seg: Array.from({ length: Math.max(0, n) }, (_, j) => (j === p ? 'c ' : '') + (l ? j < 8 ? 'z' : j >= n - 2 ? 'q' : '' : '')), tx: s && p >= 0 && (l ? s.j || s.v + s.e + s.d : klW(s) + klL(s)) ? `${p + 1}º ${!l && G.kl.gr ? 'no grupo' : 'lugar'}${l ? ', ' + mnPts(s.p) : ''}` : 'Estreia na competição', s2: '' };
  } catch (e) { NWERR.push('quadro da campanha: ' + e.message); }
  return mnBox(k, (k === 'kl' ? klNm(G.kl.sp) : MDN[k]) + ' ' + G.year, d, 'data-a="mdnav" data-p="comp"');
}
const mnAv = () => { const v = G.av; let d = null; try { d = { tx: avStage(), s2: '' }; } catch (e) { } return mnBox(v.k, bjCn(avNm(v.k)) + ' ' + avYr(), d, 'data-a="avnav" data-p="comp"'); };   // campeonato avulso

// ===================== seus campeonatos =====================
// Quadro do Painel com tudo o que o clube disputa na temporada e a situação em cada um: posição, fase, data de início ou como terminou.
const SCU = { b: 0 };   // b: campeonatos da base abertos
const scFs = s => String(s || '').split(' • ')[0].replace(/ de Final\b/i, '').replace(' Fase', ' fase').replace(/^Jogo de (ida|volta)$|^Final \((ida|volta)\)$/, 'Final').replace(/^([A-ZÀ-Ý])(?=[a-zà-ÿ])/, c => c.toLowerCase());
const scUp = s => s.charAt(0).toUpperCase() + s.slice(1);
const SCN = { ucl: 'Champions', facup: 'FA Cup', eflc: 'Copa da Liga' }, scNm = k => SCN[k] || mnNome(k).replace(/^Campeonato |^Copa (?=Libertadores|Sul-Am)/, '').replace(flOn() ? /^$/ : /^Supercopa d[aeo] (?!UEFA|Brasil).*/, m => m && 'Supercopa');   // nome curto: o quadro é estreito no computador
const scDt = d => d ? 'Começa ' + fd(d).slice(0, 5) : 'Em breve';
function scTab(k, key, nx) {   // pontos corridos e fases de grupos das Séries C e D
  const st = standings(key), t = tIn(key, G.me), p = st.findIndex(x => x.id === G.me) + 1, n = (G.fix[key] || []).length; if (!p) return null;
  if (!t.s.j) return [scDt(nx), 'x'];
  const end = n && st.every(x => x.s.j >= st[0].s.j) && t.s.j >= n - (st.length % 2) && !nx, q = oddsZones(k, st.length).find(z => z[0] === 'Queda'), dn = q && p - 1 >= q[1];
  if (end && p === 1 && (k === 'liga' || k === 'b' || LGS.includes(k))) return ['Campeão', 'g'];
  if (end && oddsZones(k, st.length).some(z => /^Acesso/.test(z[0]) && p - 1 <= z[2])) return ['Subiu', 'g'];
  if (end && dn) return ['Rebaixado', 'r'];
  const g = k === 'd' ? ' no ' + grpN(key).toLowerCase().replace(/ (\w)$/, (_, c) => ' ' + c.toUpperCase()) : key === 'C1' || key === 'C2' ? ' no grupo ' + (key === 'C1' ? 'A' : 'B') : '';
  return [p + 'º' + (g || (end ? ' lugar' : '')), dn && t.s.j > 4 ? 'r' : end ? 'x' : ''];
}
function scCopa(C, o) {   // o: ko (fases), nx (data do próximo jogo), me (é o seu time?), rk (ordem do grupo), d0 (data da primeira rodada), out (texto do jogo para quem caiu)
  const me_ = o.me, ko = o.ko || [], mine = t => me_(t.h) || me_(t.a), H = (C.hist || []).map(h => ({ n: h.name || h.nm, t: (h.ties || []).find(mine) })).filter(x => x.t);
  if (C.champ != null && me_(C.champ)) return ['Campeão', 'g']; if (C.champ != null && C.vice != null && me_(C.vice)) return ['Vice-campeão', 'y'];
  if ((C.promo || []).some(me_) && !(C.champ == null && (C.ties || []).some(t => mine(t) && t.w == null))) return ['Subiu', 'g'];
  const X = H.filter(x => x.t.w != null && !me_(x.t.w)).pop(); if (X) return ['Caiu: ' + scFs(X.n), 'x'];
  const gi = (C.groups || []).findIndex(g => g.some(me_)), id = gi < 0 ? null : C.groups[gi].find(me_), s = id != null && C.st && C.st[id];
  if (C.stage === 'g') {
    if (!s || !s.j) return [scDt(o.nx || o.d0), 'x'];
    return [`${o.rk(gi).indexOf(id) + 1}º${C.lp || C.groups.length < 2 ? '' : ' no grupo ' + (C.groups.length > 16 ? gi + 1 : arGL(C, gi))}`, ''];
  }
  if (C.qual && C.champ == null && (o.out === 'Classificado' || (H.length === ko.length && ko.length))) return ['Classificado', 'g'];   // fases preliminares: o clube já tem vaga nos grupos
  if (C.champ == null) {
    const st = +C.stage || 0, t = (C.ties || []).find(x => mine(x) && (x.w == null || me_(x.w))), e = Object.keys(C.ent || {}).find(q => +q >= st && C.ent[q].some(me_));
    if (t) return !H.length && !s && !t.l1 && t.w == null && !st ? [scDt(o.nx), 'x'] : [scUp(scFs(ko[st])), ''];
    if (e != null) return s || H.length ? [scUp(scFs(ko[e])), ''] : ['Entra: ' + scFs(ko[e]), 'x'];
    if (H.length && H[H.length - 1].t.w != null) return [scUp(scFs(ko[st])), ''];
  }
  return ['Caiu: ' + (s ? o.gr || (C.lp ? 'fase de liga' : 'fase de grupos') : scFs((o.out || '').replace(/^Eliminado:? ?(na )?/, '') || ko[0])), 'x'];
}
function scList() {   // [chave, nome, [situação, cor], ordem]: primeiro o que ainda está em jogo, pela data do próximo jogo; por último o que acabou
  const t = me(), own = DK[dv(t)], nx = {}, d0 = {}, lg = {}, out = []; lg[own || t.lg] = lkey(t); if (flOn()) LGS.forEach(l => { if (standings(l).some(x => x.id === G.me)) lg[l] = l; });
  for (let i = G.ci; i < G.cal.length; i++) {
    const ev = G.cal[i], m = userMatchOf(ev); if (m && !nx[m.k]) nx[m.k] = ev.date;
    if (ev.phase === 'g') (ev.type === 'cont' ? GK : [ev.k]).forEach(k => { if (!d0[k]) d0[k] = ev.date; });
  }
  const C_ = k => k === 'copa' ? G.cup : getC(k), ks = [...new Set(Object.keys(lg).concat('copa', Object.keys(G.cont || {}), Object.keys(G.cx || {})))];
  ks.forEach(k => {
    const C = C_(k), inC = C && C.teams && C.teams.includes(G.me); let s = null;
    try {
      if (inC) s = scCopa(C, { ko: k === 'copa' ? cupN() : C.ko, nx: nx[k], d0: d0[k], me: x => x === G.me, rk: g => contGroup(C, g), out: (G.contOut || {})[k], gr: k === 'c' ? 'quadrangular' : '' }); else if (lg[k] != null) s = scTab(k, lg[k], nx[k]);
    } catch (e) { NWERR.push('seus campeonatos: ' + k + ' ' + e.message); }
    if (s && s[0] === 'Classificado' && C.qual && Object.values(G.cont || {}).some(x => x !== C && !x.qual && x.teams && x.teams.includes(G.me))) return;   // já aparece na fase de grupos
    if (s) out.push([k, scNm(k), s, /^(Caiu|Camp|Vice|Reb|Subiu)/.test(s[0]) ? '9' : k === own || k === t.lg ? '0' : nx[k] || d0[k] || '8']);
  });
  return out.sort((a, b) => a[3] < b[3] ? -1 : a[3] > b[3] ? 1 : 0);
}
const scRow = ([k, n, s], act) => `<div class="${s[1] === 'x' ? 'x' : ''}" ${act || `data-a="dcomp" data-k="${k === 'bpo' ? 'b' : k}"`} role="button" title="${n}: ${nwe(s[0])}"><i>${cIcon(k) || '🏆'}</i><b>${n}</b><span class="${s[1]}">${nwe(s[0]).replace(/^Começa /, '<em>Começa </em>')}</span></div>`;
function scPainel() {   // carreira, modo livre e temporada online
  const l = scList(), pro = l.filter(x => !YOUTH.includes(x[0])), ba = l.filter(x => YOUTH.includes(x[0])), n = pro.length + (ba.length ? 1 : 0);
  return panelNP('Seus campeonatos', '🏆', `<div class="scl" style="--n:${n}">${pro.map(x => scRow(x)).join('')}${ba.length ? `<div class="scm" data-a="scbase" role="button" aria-expanded="${!!SCU.b}">${SCU.b ? 'Esconder a base ▴' : `Ver a base (${ba.length}) ▾`}</div>${SCU.b ? ba.map(x => scRow(x)).join('') : ''}` : ''}</div>`).replace('class="panel"', 'class="panel dh-cp"');
}
function scFem() {   // carreira do Feminino
  const l = [];
  try {
    const F = G.fem, i = mdMe(), nm = { fcb: 'Copa do Brasil', flib: 'Libertadores', fmund: 'Mundial de Clubes' }, st = femStand(F), s = F.st[i], p = st.indexOf(i) + 1, o = { ko: [F.ko && F.ko.nm], me: femMine };
    if (p) l.push(['fem', 'Brasileirão', F.champ != null || F.ko || F.khist.length ? (F.ko && F.champ == null && F.ko.ties.some(t => femMine(t.h) || femMine(t.a)) ? [scUp(scFs(F.ko.nm)), ''] : F.khist.some(h => h.ties.some(t => femMine(t.h) || femMine(t.a))) || (F.champ != null && femMine(F.champ)) ? scCopa({ champ: F.champ, vice: F.vice, stage: 0, hist: F.khist, ties: [] }, o) : [p + 'º lugar', p > st.length - 2 ? 'r' : 'x']) : s && s.j ? [p + 'º', p > st.length - 2 && s.j > 4 ? 'r' : ''] : ['Em breve', 'x']]);
    FXK.forEach(k => { const S = fxS(k); if (!S) { if (k === 'fcb') l.push([k, nm[k], [fxStatus(k), 'x']]); return; } if (!S.teams.some(fxMine)) return;
      const z = S.stage === 'g' && !S.teams.some(x => fxMine(x) && S.groups.some(g => g.includes(x))) ? ['Caiu: play-in', 'x'] : scCopa(S, { ko: S.ko, me: fxMine, rk: g => fxGS(S, g) }); l.push([k, nm[k], /^(Começa|Em breve)/.test(z[0]) ? [S.stage === 'g' ? 'Fase de grupos' : S.ko[0], ''] : z]); });
  } catch (e) { NWERR.push('seus campeonatos: ' + e.message); }
  return l.length ? panelNP('Seus campeonatos', '🏆', `<div class="scl">${l.map(x => scRow([x[0], x[1], [x[2][0].replace(/peão$/, 'peã'), x[2][1]]], `data-a="sccomp" data-k="${x[0]}"`)).join('')}</div>`) : '';
}
Object.assign(A, { scbase() { SCU.b = !SCU.b; const e = document.querySelector('.dh-cp'); if (e) { const x = document.createElement('div'); x.innerHTML = EI(scPainel()); e.replaceWith(x.firstElementChild); } }, sccomp(d) { const u = ui(); u.mdp = 'comp'; u.sub.mdc = d.k; render(); } });

// ===================== cartões e listas fora da carreira =====================
const mnBg = k => bjTem(k) ? (k === 'kl' ? kgBg(0) : arOf(k).bg) : '';   // arte em pé, para manchetes e cartões
function mnCd(k, alto) {   // [classes, style] de um cartão com a arte da competição; alto: cartão em pé (lista de campeonatos)
  return bjTem(k) ? [` mnc mn mn-${bjFam(k)}`, `${bjOf(k).s};${alto ? `--b0:${mnBg(k)};` : ''}`] : ['', ''];
}
function mnSec(k) {   // tela inicial: abre a lista de clubes com o tema e a faixa da liga escolhida (quem chama fecha a div)
  const o = thOf(k); if (!o || !bjTem(k)) return '<div>';
  return `<div class="mnst mn mn-${bjFam(k)}" style="${o.css}${bjOf(k).s}"><div class="mnfx"><i class="mnl">${cIcon(k)}</i><b>${nwe(cName(k))}</b>${bjCup(k)}</div>`;
}
if (!G && !AVU && !CCU) render();   // a tela inicial foi desenhada antes deste arquivo carregar

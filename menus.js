/* Gestão FC: os menus com a identidade de cada campeonato: topo da tela, quadro da campanha, abas, menu de baixo e fundo.
   applyTheme chama mnApply(k), que veste #app.game com a classe .mn-<família> (a mesma família de bjFam, em barra.js) e as cores.
   As cores vêm da barra Jogar (bjOf) e a arte do cartaz (arOf, em arte.js); a letra e as formas ficam no CSS (.mn-*, no index.html).
   Competição nova: basta ela existir em barra.js e arte.js. Se o topo ou o menu precisar de outra cor, uma linha em MN_COR. */
'use strict';

// competições que só tinham cores na barra: o tema da tela sai das mesmas cores
{
  const viva = l => l.slice().sort((a, b) => { const q = h => { const [, s, v] = _hsl(h); return s * (1 - Math.abs(2 * v - 1.1)); }; return q(b) - q(a); })[0];   // a cor mais forte serve de destaque quando o botão é branco
  const tema = (k, [a, b, c, d]) => { if (!TH[k]) TH[k] = { c: [_hsl(d)[1] < .2 ? viva([a, c, b]) : d, _hsl(b)[1] < .2 ? viva([a, b, c]) : b, '#FFFFFF', a], a: 0, b: 1, g: [3, 0], s: 0 }; };
  Object.keys(BJ_COR).forEach(k => tema(k, BJ_COR[k])); Object.keys(BJ_UF).forEach(u => tema('u' + u, bjUf('u' + u)));
  [['bpo', 'b'], ['fcb', 'copa'], ['flib', 'lib'], ['fmund', 'mund'], ['libp', 'lib'], ['sulap', 'sula']].forEach(([a, b]) => { if (!TH[a]) TH[a] = TH[b]; });
}

// ===================== cores do topo e do menu =====================
// placa: fundo dos quadros do topo; nav: [fundo do menu, item aberto, letra do item aberto, demais itens]
const MN_COR = {
  lib: { p: '#0b0804' }, sula: { p: '#04103f' }, mund: { p: '#0c0904' }, inter: { p: '#150c07' }, sup: { p: '#0b0c0d' }, rec: { p: '#04205f' }, ucl: { p: '#04055c' }, uel: { p: '#0a0504' }, epl: { p: '#2a002e' }, sec: { p: '#00005e' },
  copa: { p: '#ffffff', n: ['#0a1f57', '#ff7d18', '#0a1f57', '#ffd3a8'] }, pau: { p: '#0d0878' }, esp: { p: '#03031f' }, rey: { p: '#1d172c' }, spe: { p: '#14151f' }, kl: { p: '#0a0a0b' }, wc: { p: '#0b1038' }, cop: { p: '#5a0099', n: ['#6a00ad', '#ffe128', '#5a0099', '#ecdcff'] }, bz: { p: '#0b0560' }, fz: { p: '#03003a', n: ['#03003a', '#eeb128', '#03003a', '#cfd2f5'] }
};
const _mnO = {};
function mnOf(k) {
  k = bjKey(k); const id = (k === 'cc' ? 'cc' + TH.cc.c[0] : k) + (k === 'fz' ? fzId() : '') + (ofOn() ? '' : '-'); if (_mnO[id]) return _mnO[id];
  if (k === 'cc') delete _arO.cc;   // o criador de campeonato troca de cor
  const B = bjOf(k), f = B.f, M = MN_COR[f] || {}, g = f === 'kl' ? kgBg(0) : arOf(f === 'copa' ? 'copaz' : k).bg,   // g: fundo da tela; a: arte do topo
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
    const gi = g ? C.groups.findIndex(x => x.includes(G.me)) : -1, s = gi >= 0 && C.st[G.me], gn = C.lp || C.groups.length < 2 ? '' : 'Grupo ' + arGL(C, gi);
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
function mnCamp() {   // carreira
  const k = ctxKey(); let d = null; try { d = mnDados(k); } catch (e) { NWERR.push('quadro da campanha: ' + e.message); }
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

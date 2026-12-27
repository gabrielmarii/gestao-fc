/* Preparo do time: batedores de falta, pênalti e escanteio.
   A nota de cobrança é fixa por jogador (sai do nome, da posição e do overall) e pesa na partida: chance nos lances de bola parada,
   aproveitamento dos pênaltis e uma parte dos gols. No automático, o auxiliar escolhe só por posição e overall, sem olhar a nota. */
'use strict';
const BPK = { f: ['Faltas', '🎯'], p: ['Pênaltis', '🥅'], c: ['Escanteios', '🚩'] };
const BPB = {   // quanto a posição ajuda em cada cobrança
  f: { GL: -34, ZG: -5, LD: 4, LE: 4, VL: 1, MC: 7, MD: 6, ME: 6, AD: 6, AE: 6, CA: 2 },
  p: { GL: -34, ZG: -4, LD: 0, LE: 0, VL: 1, MC: 5, MD: 4, ME: 4, AD: 5, AE: 5, CA: 9 },
  c: { GL: -34, ZG: -9, LD: 6, LE: 6, VL: 0, MC: 7, MD: 8, ME: 8, AD: 7, AE: 7, CA: -5 }
};
const BPX = {   // especialistas conhecidos
  f: ['Lionel Messi', 'Memphis Depay', 'Rodrigo Garro', 'Arrascaeta', 'Neymar', 'Alan Patrick', 'James Ward-Prowse', 'Dominik Szoboszlai', 'Declan Rice', 'Reece James', 'Bruno Fernandes', 'Philippe Coutinho', 'Hulk', 'Alex Telles', 'Matheus Pereira', 'Nenê'],
  p: ['Raphael Veiga', 'Harry Kane', 'Cristiano Ronaldo', 'Neymar', 'Hulk', 'Jorginho', 'Bruno Fernandes', 'Kylian Mbappé', 'Alan Patrick', 'Memphis Depay'],
  c: ['Arrascaeta', 'Rodrigo Garro', 'Alan Patrick', 'Matheus Pereira', 'Declan Rice', 'Martin Ødegaard', 'Bruno Fernandes', 'Neymar', 'Alex Telles', 'James Ward-Prowse', 'Raphael Veiga', 'Lionel Messi']
};
const bpEst = (p, k) => p.ovr * .65 + (BPB[k][p.pos] || 0);   // o que o auxiliar enxerga
function bpSk(p, k) {   // nota de cobrança, de 5 a 99
  let h = k.charCodeAt(0) * 7919; for (let i = 0; i < p.name.length; i++) h = Math.imul(h ^ p.name.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  const r = BPX[k].includes(p.name) ? 1 : (h >>> 0) / 4294967296; return Math.round(R.clamp(bpEst(p, k) + 4 + r * 26, 5, 99));
}
const bpMine = t => t && t.id === G.me && G.bp || null;   // escolhas do técnico (pessoais: G.bp fica fora do mundo compartilhado do online)
function bpTk(ids, k, ch, no) {   // quem cobra entre os que estão em campo: o escolhido ou, sem ele, o do auxiliar. no: quem não pode ser
  const c = ch && ch[k]; if (c != null && c !== no && ids.includes(c)) return P(c);
  let b = null, v = -99; ids.forEach(id => { const p = id != null && id !== no && P(id); if (p && bpEst(p, k) > v) { v = bpEst(p, k); b = p; } }); return b;
}
// quanto as cobranças mudam os gols do time: 1 = o esperado para o nível dele, no máximo 13% para mais ou para menos
function bpMul(ids, ch) {
  const l = ids.map(id => id != null && P(id)).filter(Boolean), f = bpTk(ids, 'f', ch), c = bpTk(ids, 'c', ch); if (!f || !c) return 1;
  const base = l.reduce((a, p) => a + p.ovr, 0) / l.length * .65 + 24; return 1 + .13 * R.clamp(((bpSk(f, 'f') + bpSk(c, 'c')) / 2 - base) / 28, -1, 1);
}
const bpPen = p => p ? R.clamp(.95 + (bpSk(p, 'p') - 72) / 450, .82, .99) : .95;   // pênalti com o goleiro no outro canto
const bpAdd = (p, k) => p ? R.clamp((bpSk(p, k) - 68) / 260, -.1, .1) : 0;   // somado à chance nos lances de falta e escanteio
const BPHW = { GL: 0, ZG: 2.4, LD: .4, LE: .4, VL: 1, MC: .7, MD: .5, ME: .5, AD: .6, AE: .6, CA: 3.2 };
function bpHead(ids, no) {   // quem sobe para cabecear o escanteio
  const l = ids.filter(id => id != null && id !== no).map(P).filter(Boolean), w = l.map(p => (BPHW[p.pos] || 0) * Math.pow(p.ovr / 70, 2.5) + .01); let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  for (; i < w.length - 1; i++) { r -= w[i]; if (r <= 0) break; } return l[i] || null;
}
const bpWho = p => ({ pid: p.id, name: p.name, ovr: p.ovr });
function bpGoal(e, ids, ch) {   // parte dos gols sai de bola parada: falta direta ou escanteio
  const r = Math.random(); if (r > .2) return e; const f = r < .06, t = bpTk(ids, f ? 'f' : 'c', ch); if (!t) return e;
  const w = f ? t : bpHead(ids, t.id); if (!w) return e; e.pid = w.id; e.name = w.name; e.sp = f ? 'f' : 'c'; delete e.ast; delete e.astName; if (!f) { e.ast = t.id; e.astName = t.name; } return e;
}
const bpTx = e => e.sp === 'j' && ENYJ[e.jg] ? ', na jogada ensaiada <b>' + ENYJ[e.jg].n + '</b>' : e.sp === 'f' ? ', de falta' : e.sp === 'c' ? ', no escanteio cobrado por ' + nwe(e.astName) : e.sp === 'x' ? ', no cruzamento de ' + nwe(e.astName) : '';
const bpOrd = (ids, ch) => { const t = bpTk(ids, 'p', ch), v = p => (p === t ? 1e3 : 0) + bpSk(p, 'p'); return ids.map(id => id != null && P(id)).filter(Boolean).sort((a, b) => (a.pos === 'GL') - (b.pos === 'GL') || v(b) - v(a) || a.id - b.id); };   // ordem da disputa
function bpPanel() {
  const t = me(), lu = getLineup(t), B = G.bp || {}, col = v => v >= 80 ? 'var(--ok)' : v >= 65 ? 'var(--go)' : 'var(--da)';
  const row = k => { const a = bpTk(lu, k, null), c = B[k] != null && P(B[k]), on = c && c.club === t.id ? c : null, cur = bpTk(lu, k, B), v = cur ? bpSk(cur, k) : 0;
    const L = lu.filter(id => id != null).map(P), l = (on && !L.includes(on) ? L.concat(on) : L).sort((x, y) => bpSk(y, k) - bpSk(x, k));
    return `<div class="bpr"><span class="bpl">${BPK[k][1]} ${BPK[k][0]}</span><select class="sel" data-c="bp" data-k="${k}" aria-label="Batedor: ${BPK[k][0]}"><option value="">Automático${a ? ' (' + nwe(a.name) + ')' : ''}</option>${l.map(p => `<option value="${p.id}" ${on === p ? 'selected' : ''}>${nwe(p.name)} • ${bpSk(p, k)}${L.includes(p) ? '' : ', fora do time'}</option>`).join('')}</select><b style="color:${col(v)}">${v}</b></div>${on && !lu.includes(on.id) && cur ? `<div class="mu" style="font-size:12px;margin:-2px 0 6px">${nwe(on.name)} não está entre os titulares: ${nwe(cur.name)} cobra.</div>` : ''}`; };
  return panel('Bolas paradas', '🎯', `<style>.bpr{display:flex;gap:8px;align-items:center;margin-bottom:8px}.bpl{width:104px;flex:none;font-size:13px;font-weight:600}.bpr .sel{flex:1;min-width:0}.bpr>b{width:26px;text-align:right;font-size:16px}</style>${['f', 'p', 'c'].map(row).join('')}<button class="btn sm ghost" data-a="bpbest" style="width:100%">Escolher os de maior nota</button><div class="mu" style="font-size:12px;margin-top:8px">O número é a nota do jogador naquela cobrança. Bons batedores acertam mais pênaltis e fazem mais gols de falta e escanteio. No automático, o auxiliar escolhe pela posição e pelo overall. Quem cabeceia bem rende mais na área do que batendo o escanteio.</div>`) + enyPanel();
}
C.bp = function (v, el) { const B = G.bp = G.bp || {}; const k = el.dataset.k; if (v) B[k] = +v; else delete B[k]; save(); render(); };
A.bpbest = function () { const l = getLineup(me()).filter(id => id != null).map(P); G.bp = {}; ['f', 'p', 'c'].forEach(k => { G.bp[k] = l.slice().sort((x, y) => bpSk(y, k) - bpSk(x, k))[0].id; }); save(); render(); };

// ===================== jogadas ensaiadas =====================
// Uma de escanteio e uma de falta por vez. O treino sobe com os dias; a que sai do treino é esquecida aos poucos. Repetir a jogada em
// poucos dias tira a surpresa. O estado é pessoal: G.enj = { cn, fk: jogada no treino, f: { jogada: 0 a 100 }, u: { jogada: [datas de uso] }, d: última data }
const ENYJ = {   // g: opção do lance (LV_Q) cuja pista também favorece a jogada; w: quem finaliza
  cn1: { k: 'cn', n: 'Bloqueio no goleiro', d: 'Dois jogadores travam a saída do goleiro e a bola cai na pequena área.', g: 1, w: 'h' },
  cn2: { k: 'cn', n: 'Desvio no primeiro pau', d: 'Um toque de cabeça no primeiro pau engana a zaga e sobra para quem chega.', g: 0, w: 'h' },
  cn3: { k: 'cn', n: 'Curta e chute de fora', d: 'Cobrança curta, bola para trás e chute da entrada da área.', g: 2, w: 'p' },
  fk1: { k: 'fk', n: 'Barreira aberta', d: 'Os companheiros infiltrados saem na hora do chute e abrem um buraco na barreira.', g: 0, w: 't' },
  fk2: { k: 'fk', n: 'Ajeitada na segunda trave', d: 'Cruzamento longo para a segunda trave e cabeceio de quem vem de trás.', g: 1, w: 'h' },
  fk3: { k: 'fk', n: 'Rolada para o chute', d: 'O batedor finge que vai bater e rola para o companheiro livre.', g: 2, w: 'p' }
};
const enyDay = () => { const e = G.cal && G.cal[G.ci], d = Date.parse((e && e.date) || G.date || ''); return isNaN(d) ? 0 : Math.round(d / 864e5); };
function enyS() {   // estado com o treino em dia
  const b = G.enj = G.enj || { f: {}, u: {}, d: enyDay() }, t = enyDay(), n = R.clamp(t - b.d, 0, 60);
  if (t !== b.d) { b.d = t; if (n) Object.keys(ENYJ).forEach(j => { const v = b.f[j] || 0; if (b[ENYJ[j].k] === j) b.f[j] = Math.min(100, (v || 15) + n * 2.2); else if (v) b.f[j] = Math.max(0, v - n * .7); }); }
  return b;
}
const enyFam = j => Math.round(enyS().f[j] || 0), enyUsed = j => (enyS().u[j] || []).filter(d => Math.abs(enyDay() - d) <= 21).length;
const enyFor = ty => { const j = (ty === 'cn' || ty === 'fk') && G.enj && enyS()[ty]; return j && enyFam(j) >= 15 ? j : null; };
const enyP = (j, g) => .22 + .3 * enyFam(j) / 100 - .07 * Math.min(3, enyUsed(j)) + (ENYJ[j].g === g ? .06 : 0);   // chance de gol; as opções comuns valem .44 (certa) ou .225
const enyUse = j => { const b = enyS(); (b.u[j] = (b.u[j] || []).filter(d => Math.abs(enyDay() - d) <= 21)).push(enyDay()); };
const enyMul = () => G.enj ? 1 + .02 * (['cn', 'fk'].reduce((a, k) => a + (G.enj[k] ? enyFam(G.enj[k]) : 0), 0)) / 100 : 1;   // pequeno ganho nos gols do dia a dia, no máximo 4%
const enyBt = j => { const u = enyUsed(j); return `📘 ${ENYJ[j].n} <small style="margin-left:auto;color:var(--tx3);font-weight:500;white-space:nowrap">${enyFam(j)}% treinada${u ? ' • usada ' + u + 'x' : ''}</small>`; };
function enyGoal(e, j, tk, ids, pick) {   // quem faz o gol da jogada
  const w = ENYJ[j].w, x = w === 'h' ? bpHead(ids, tk.id) : w === 'p' ? P(pick().pid) : tk; e.sp = 'j'; e.jg = j; if (!x) return; e.pid = x.id; e.name = x.name;
  if (x.id === tk.id) { delete e.ast; delete e.astName; } else { e.ast = tk.id; e.astName = tk.name; }
}
function enyPanel() {
  const b = enyS(), row = (k, t) => { const j = b[k], v = j ? enyFam(j) : 0, u = j ? enyUsed(j) : 0;
    return `<div class="bpr"><span class="bpl">${t}</span><select class="sel" data-c="enj" data-k="${k}" aria-label="Jogada ensaiada: ${t}"><option value="">Nenhuma</option>${Object.keys(ENYJ).filter(x => ENYJ[x].k === k).map(x => `<option value="${x}" ${x === j ? 'selected' : ''}>${ENYJ[x].n}${enyFam(x) ? ' • ' + enyFam(x) + '%' : ''}</option>`).join('')}</select></div>${j ? `<div class="mu" style="font-size:12px;margin:-2px 0 6px">${ENYJ[j].d}</div><div class="bar"><i style="width:${v}%"></i></div><div class="mu" style="font-size:12px;margin:4px 0 12px">Treinada em <b>${v}%</b>${u ? `. Usada ${u}x nos últimos 21 dias: o rival já espera, a chance cai` : ''}.</div>` : ''}`; };
  return panel('Jogadas ensaiadas', '📘', row('cn', '🚩 Escanteio') + row('fk', '🎯 Falta') + `<div class="mu" style="font-size:12px">A jogada treina sozinha com o passar dos dias (cerca de 40 dias até 100%) e vira uma opção a mais nos lances de escanteio e falta. Bem treinada, tem mais chance de gol que as cobranças comuns. Trocar de jogada faz a antiga ser esquecida aos poucos.${G.on ? ' No confronto direto entre técnicos da sala, só os batedores valem.' : ''}</div>`);
}
C.enj = function (v, el) { const b = enyS(), k = el.dataset.k; if (v && ENYJ[v]) { b[k] = v; if (!b.f[v]) b.f[v] = 15; } else delete b[k]; save(); render(); };

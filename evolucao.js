// ===================== EVOLUÇÃO DOS JOGADORES =====================
// O overall muda durante a temporada (quatro avaliações, a cada 8 rodadas da Série A) e no fim do ano. O que conta:
// idade e posição (goleiro e zagueiro duram mais, ponta e lateral caem antes), minutos em campo, produção e a distância até o potencial.
// Online: roda dentro do acaso compartilhado. Só pode usar dados iguais em todos os aparelhos (p.a, p.g, p.as, p.cs, t.s);
// as notas das partidas (G.pm) e as notícias são pessoais e não entram na conta.
// p.o0 = overall do começo da temporada de quem ainda não tem histórico; G.evt = avaliações já feitas nesta temporada.
const EVAGE = { GL: [29, 35], ZG: [27, 32], LD: [26, 30], LE: [26, 30], VL: [26, 31], MC: [26, 31], MD: [26, 31], ME: [25, 30], AD: [25, 30], AE: [25, 30], CA: [26, 31] };   // cresce até, cai a partir de
const EVPRD = { GL: 0, ZG: .06, LD: .09, LE: .09, VL: .1, MC: .18, MD: .26, ME: .26, AD: .31, AE: .31, CA: .42 };   // gols + 0,6 x assistências por jogo: média medida no próprio jogo
const EVTK = .17, EVMAX = 97;   // parte do ano em cada avaliação; teto do overall
const EVPOS = {   // perfil dos atributos por posição, na ordem de GLAB
  GL: [4, -8, 0, 5, -2, -4], ZG: [-30, -9, -9, 5, 5, -11], LD: [-20, -1, 6, 1, 0, -2], LE: [-20, -1, 6, 1, 0, -2], VL: [-14, 3, -5, 7, 5, 0], MC: [-5, 5, -2, -5, -1, 4],
  MD: [2, 5, 0, -22, -8, 7], ME: [1, 3, 5, -16, -6, 5], AD: [2, -3, 8, -30, -8, 6], AE: [2, -3, 8, -30, -8, 6], CA: [7, -9, 2, -34, 4, 1]
};
const evDur = p => ((Math.imul(p.id, 2654435761) >>> 0) % 4) - 1;   // longevidade própria de cada jogador: de um ano a menos a dois a mais
const evSoft = v => v > 84 ? 84 + (v - 84) * .6 : v;   // potencial de craque é raro
function evFit(g, at, tgt) {   // desloca os atributos por igual até a média ponderada bater com o overall
  for (let n = 0; n < 6; n++) { const d = tgt - cpOvr(g, at); if (!d) break; at = at.map(x => R.clamp(x + d, 20, 99)); }
  return at;
}
function evAttr(pos, age, ovr) {
  const old = Math.max(0, age - (pos === 'GL' ? 35 : 30)), of = EVPOS[pos];
  return evFit(POSG[pos], of.map((x, i) => R.clamp(Math.round(ovr + x + R.rnd(-4, 4) - (i === 2 ? old * 1.5 : i === 4 ? old * .7 : 0)), 20, 99)), ovr);
}
function evPot(pos, age, ovr) {   // potencial de um jogador novo: quanto mais jovem, mais espaço; joia é exceção
  const n = EVAGE[pos][0] - age; if (n <= 0) return ovr;
  const g = 1.2 * n * (.3 + 1.3 * Math.pow(Math.random(), 1.5)) + (Math.random() < .04 && age <= 22 ? R.rnd(3, 7) : 0);
  return Math.max(ovr, Math.min(95, Math.round(evSoft(ovr + g))));
}
function evKid(t, ovr) {   // potencial do garoto que sobe num clube da máquina: em torno do nível do clube, às vezes bem acima
  const u = Math.random(), b = bov(t), x = b - 7 + R.clamp((60 - b) / 5, 0, 2.5) + 15 * u + (u > .93 ? R.rnd(2, 9) : 0) + rvYb(t);
  return R.clamp(Math.round(evSoft(x)), ovr + 1, 95);
}
// ---------- como está a temporada do jogador ----------
const evMx = t => t.squad.reduce((m, id) => Math.max(m, (P(id) || { a: 0 }).a || 0), 0);   // jogos de quem mais atuou no clube
const evShare = (p, mx) => mx < 3 ? .4 : Math.min(1, (p.a || 0) / mx);
function evIdx(p, t) {   // -1 (muito abaixo do esperado) a 1 (muito acima)
  if (!t || !p.a) return 0; const s = t.s && t.s.j >= 4 ? t.s : null, g = POSG[p.pos];
  const tm = s ? R.clamp((s.p / s.j - 1.37) / .9, -1, 1) : 0, df = s ? R.clamp((1.2 - s.gc / s.j) / .6, -1, 1) : 0;
  const ex = EVPRD[p.pos], pr = g === 'G' ? R.clamp(((p.cs || 0) / p.a - .3) / .25, -1, 1) : R.clamp(((p.g + .6 * (p.as || 0)) / p.a - ex) / (ex + .12), -1, 1);
  const w = g === 'A' ? [.7, .3, 0] : g === 'M' ? [.45, .4, .15] : g === 'D' ? [.15, .35, .5] : [.5, .2, .3];
  return (pr * w[0] + tm * w[1] + df * w[2]) * p.a / (p.a + 6);
}
const evYear = (p, sh, ix) => cotEv(p, evYear0(p, sh, ix));   // com a comissão técnica e o centro de treinamento do seu clube (comissao.js)
function evYear0(p, sh, ix) {   // variação esperada do overall num ano inteiro
  const [e, d0] = EVAGE[p.pos], d = d0 + evDur(p), gap = p.pot - p.ovr;
  if (p.age >= d) return -Math.min(3.8, .5 + .5 * (p.age - d + 1)) * (1 - .35 * ix * sh) * (sh < .15 ? 1.15 : 1);
  let x = gap > 0 ? gap * (p.age <= 18 ? .24 : p.age <= 20 ? .28 : p.age <= 22 ? .31 : p.age <= e ? .36 : .2) * (.5 + .7 * sh) * (1 + .3 * ix) : 0;
  if (p.age > 22) x += ix * sh * (ix < 0 ? .8 : p.ovr >= 86 ? .3 : .7) - (sh < .12 ? .3 : 0);   // no topo é difícil subir mais
  return x;
}
function evApply(p, x) {   // aplica a variação (a parte quebrada vira chance) e leva os atributos junto
  let d = Math.floor(x); if (Math.random() < x - d) d++;
  if (d > 0 && p.ovr + d > p.pot) { if (p.age > 22 && p.ovr >= p.pot && Math.random() < .35) p.pot = Math.min(EVMAX, p.ovr + 1); d = Math.max(0, Math.min(d, p.pot - p.ovr)); }
  const o = p.ovr, n = R.clamp(o + d, 20, Math.max(o, EVMAX)); d = n - o; if (!d) return 0;
  if (!(p.hist && p.hist.length) && p.o0 == null) p.o0 = o;
  if (p.cp) { p.at = p.at.map(v => R.clamp(v + d, CPMIN, CPMAX)); p.ovr = R.clamp(cpOvr(POSG[p.pos], p.at), 20, 99); }
  else {
    p.ovr = n; const up = d > 0;   // na queda o físico vai primeiro e a técnica fica; na subida cresce tudo
    p.at = evFit(POSG[p.pos], p.at.map((v, i) => R.clamp(v + d + (up ? R.rnd(-1, 1) : i === 2 ? -1 : i === 1 || i === 5 ? 1 : 0), 20, 99)), n);
  }
  p.pot = !p.cp && p.age > EVAGE[p.pos][0] + 2 ? p.ovr : Math.max(p.pot, p.ovr); return p.ovr - o;   // veterano não tem mais o que crescer
}
const evBase = p => p.hist && p.hist.length ? p.hist[p.hist.length - 1][1] : p.o0 == null ? p.ovr : p.o0;
const evD = p => p.ovr - evBase(p);   // quanto mudou desde o começo da temporada
function evEach(f) {
  const M = new Map(); Object.values(G.players).forEach(p => {
    const t = p.club ? T(p.club) : null; let mx = 0; if (t) { mx = M.get(t); if (mx == null) M.set(t, mx = evMx(t)); }
    f(p, t ? evShare(p, mx) : 0, evIdx(p, t));
  });
}
function evRound(rd) {   // durante a temporada
  if (!rvOn() || EUBT || rd % 8 !== 7 || rd > 31) return; const mine = [];
  evEach((p, sh, ix) => { const o = p.ovr, d = evApply(p, evYear(p, sh, ix) * EVTK); if (d && p.club === G.me) mine.push([p, o]); });
  G.evt = (G.evt || 0) + 1; evNews(mine); cotYouth();
}
function evNews(l) {
  if (!l.length) return; const s = l.sort((a, b) => (b[0].ovr - b[1]) - (a[0].ovr - a[1]) || b[0].ovr - a[0].ovr), f = ([p, o]) => p.name + ' (' + o + ' → ' + p.ovr + ')';
  const up = s.filter(([p, o]) => p.ovr > o), dn = s.filter(([p, o]) => p.ovr < o), li = x => x.slice(0, 4).map(f).join(', ') + (x.length > 4 ? ' e mais ' + (x.length - 4) : '');
  pushNews('Avaliação do elenco. ' + (up.length ? 'Subiram: ' + li(up) + '. ' : '') + (dn.length ? 'Caíram: ' + li(dn) + '.' : ''), 'club');
}
function evSeason(y, each) {   // fim de temporada: o resto da evolução do ano, um pouco de acaso e a revisão do potencial
  const f = Math.max(.3, 1 - EVTK * (G.evt || 0)); G.evt = 0;
  evEach((p, sh, ix) => {
    const b = evBase(p), e = EVAGE[p.pos][0], r = Math.random(), k = Math.random();
    evApply(p, evYear(p, sh, ix) * f + (r < .16 ? -1 : r > .84 ? 1 : 0));
    if (!p.cp && p.age <= e) { if (ix > .45 && sh > .6 && k < .6) p.pot = Math.min(95, p.pot + 1); else if (p.age >= 20 && k < (sh < .15 ? .55 : ix < 0 ? .4 : .2)) p.pot = Math.max(p.ovr, p.pot - 1); }   // nem toda promessa vinga
    p.age++; const s = p.age > e ? .5 : 1; p.pot = p.age > e + 2 ? p.ovr : Math.max(p.ovr, Math.round(p.ovr + (p.pot - p.ovr) * s));
    (p.hist = p.hist || []).push([y, p.ovr]); if (p.hist.length > 12) p.hist.shift(); delete p.o0;
    each(p, b);
  });
}
const evRet = p => { const x = p.age - (p.pos === 'GL' ? 3 : 0); return x >= 40 || (x >= 36 && Math.random() < (x - 35) * .25); };   // goleiro para mais tarde
// ---------- telas ----------
const evTag = p => { const d = evD(p); return d ? `<small class="evd ${d > 0 ? 'up' : 'dn'}" title="Mudança do overall nesta temporada">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</small>` : ''; };
function evBox(p) {   // por que o overall do jogador sobe ou cai
  const t = p.club ? T(p.club) : null, mx = t ? evMx(t) : 0, sh = t ? evShare(p, mx) : 0, ix = evIdx(p, t), [e, d0] = EVAGE[p.pos], y = evYear(p, sh, ix), d = evD(p), L = [];
  L.push(p.age <= e ? (p.pot > p.ovr ? 'Fase de crescimento: pode chegar a ' + p.pot + '.' : 'Já alcançou o potencial.') : p.age < d0 ? 'No auge da carreira.' : p.age < d0 + evDur(p) ? 'Veterano que ainda se mantém no auge.' : 'Fase de queda por causa da idade.');
  if (!t) L.push('Sem clube, evolui menos.'); else if (mx < 3) L.push('A temporada ainda está no começo.');
  else L.push('Jogou ' + (p.a || 0) + ' de ' + mx + ' partidas' + (sh >= .7 ? ': titular, evolui mais.' : sh >= .35 ? ': entra com frequência.' : ': joga pouco, o que atrapalha.'));
  if (p.a >= 5) L.push(ix > .3 ? 'Desempenho acima do esperado para a posição.' : ix < -.3 ? 'Desempenho abaixo do esperado para a posição.' : 'Desempenho dentro do esperado.');
  const tr = y >= .5 ? ['up', '▲ Tendência de alta'] : y <= -.5 ? ['dn', '▼ Tendência de queda'] : ['', 'Estável'];
  return `<div class="lab">Evolução</div><div class="evb"><div><b class="evd ${tr[0]}">${tr[1]}</b>${d ? `<span class="mu">Nesta temporada: ${evBase(p)} → ${p.ovr}</span>` : ''}</div><p>${L.join(' ')}</p></div>`;
}

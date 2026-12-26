// ===================== PESO DAS CONTRATAÇÕES =====================
// O que um reforço muda: força do time com e sem ele (a conta das partidas é a de strengthOf/STK, no index.html), vaga no time titular,
// torcida e vestiário na chegada, e o acompanhamento em Elenco › Mercado › Meus reforços. Nada aqui sorteia.
// G.rfs = { y: ano, f: torcida ganha no ano, m: moral ganha no ano, l: [{ p, c: clube, d: data, y, how, fee, a, g, as, w: [jogos, pontos com ele], x: [sem ele] }] }
// (pessoal na temporada online, está em ONMY).
const CTMAXF = 15, CTMAXM = 10;   // teto por temporada: comprar e vender sem parar não enche a torcida
function ctS() {
  if (!G.rfs) {   // save antigo: aproveita as contratações deste ano que estão no BID; os números contam a partir de agora
    G.rfs = { y: G.year, f: 0, m: 0, l: [] };
    try { (jd().bid || []).forEach(b => { const p = P(b.p); if (b.c === G.me && ['def', 'emp', 'liv'].includes(b.ty) && +String(b.d).slice(0, 4) === G.year && p && p.club === G.me && !G.rfs.l.some(e => e.p === p.id)) G.rfs.l.push(ctNew(p, b.ty === 'emp' ? 'emp' : b.ty === 'liv' ? 'livre' : 'compra', null, b.d)); }); } catch (e) { }
  }
  if (G.rfs.y !== G.year) { G.rfs.y = G.year; G.rfs.f = G.rfs.m = 0; }
  return G.rfs;
}
const ctNew = (p, how, fee, d) => ({ p: p.id, c: G.me, d: d || G.date, y: G.year, how, fee, a: 0, g: 0, as: 0, w: [0, 0], x: [0, 0] });
const ctVal = (p, s) => p.ovr * fit(p.pos, s);
// ---------- impacto no time ----------
let CTO = null;
function ctOpp() {   // ataque e defesa médios dos adversários da liga
  const t = me(), k = [G.me, G.year, G.ci, dv(t)].join('|'); if (CTO && CTO.k === k && CTO.g === G) return CTO;
  const L = G.teams.filter(x => x.id !== t.id && dv(x) === dv(t) && x.squad.length >= 11 && !x.ext === !t.ext), S = L.map(x => strengthOf(x, autoLineup(x, x.form))), av = f => S.length ? S.reduce((a, s) => a + s[f], 0) / S.length : 60;
  return CTO = { k, g: G, atk: av('atk'), def: av('def'), n: Math.max(2, L.length * 2) };
}
function ctPts(s) {   // pontos esperados por jogo contra a média da liga, metade em casa
  const o = ctOpp(), po = l => { const r = [Math.exp(-l)]; for (let i = 1; i < 10; i++) r.push(r[i - 1] * l / i); return r; };
  const one = (a, b) => { const x = po(a), y = po(b); let v = 0; x.forEach((p, i) => y.forEach((q, j) => { v += p * q * (i > j ? 3 : i === j ? 1 : 0); })); return v; };
  const f = s.atk - o.def, c = o.atk - s.def; return (one(1.45 * Math.exp(STK * f), 1.1 * Math.exp(STK * c)) + one(1.1 * Math.exp(STK * f), 1.45 * Math.exp(STK * c))) / 2;
}
function ctImp(p) {   // melhor time com e sem o jogador, todos descansados e sem lesões
  const t = me(), form = t.form || '4-4-2', slots = FORMS[form], ps = t.squad.map(P).filter(q => q && q.id !== p.id); if (ps.length < 11) return null;
  const fr = id => 1 / fgMul(P(id)), l0 = abSolve(ps, slots, ctVal), l1 = abSolve(ps.concat(p), slots, ctVal), s0 = strengthOf({ form }, l0, fr), s1 = strengthOf({ form }, l1, fr), i = l1.indexOf(p.id);
  const out = i < 0 ? null : P(l0.find(id => !l1.includes(id))), n = ctOpp().n;
  return { st: i >= 0, slot: slots[i], out, gain: out ? ctVal(p, slots[i]) - Math.min(...l0.map((id, j) => id === out.id ? ctVal(out, slots[j]) : 99)) : 0, star: p.ovr - s0.ovr, s0, s1, n, pts: i < 0 ? 0 : (ctPts(s1) - ctPts(s0)) * n };
}
const ctF = v => v.toFixed(1).replace('.', ',');
function ctTiles(I) {
  const c = (a, b, l) => `<div class="tile"><b style="font-size:clamp(12px,3.4vw,18px);white-space:nowrap" class="${b > a + .3 ? 'neon' : b < a - .3 ? 'red' : ''}">${Math.abs(b - a) > .3 ? ctF(a) + ' → ' + ctF(b) : ctF(a)}</b><span>${l}</span></div>`;
  return `<div class="grid3 ctt">${c(I.s0.atk, I.s1.atk, 'Ataque')}${c(I.s0.def, I.s1.def, 'Defesa')}<div class="tile"><b style="font-size:clamp(12px,3.4vw,18px)" class="${I.pts >= .5 ? 'neon' : ''}">${I.pts >= .05 ? '+' + ctF(I.pts) : '0'}</b><span>Pontos em ${I.n} jogos</span></div></div>`;
}
const ctWho = I => I.st ? 'chega para ser titular' : 'chega como reserva: hoje não muda o time titular';
function ctBox(p) {   // perfil de quem ainda não é seu
  try { if (!rvOn() || p.club === G.me || p.club && outMkt(T(p.club))) return ''; const I = ctImp(p); return I ? `<div class="lab">Peso no seu time</div>${I.st ? ctTiles(I) : '<div class="mu" style="font-size:12.5px">Hoje não mudaria o time titular.</div>'}` : ''; } catch (e) { return ''; }
}
// ---------- vaga no time ----------
let CTU = null;   // escalação de antes, para desfazer
function ctSlot(p) {   // em qual vaga da escalação atual ele mais melhora o time
  const t = me(), slots = FORMS[t.form], lu = getLineup(t); if (lu.includes(p.id)) return null; let b = null;
  lu.forEach((id, i) => { const q = P(id), g = ctVal(p, slots[i]) - (q ? ctVal(q, slots[i]) : 0); if (fit(p.pos, slots[i]) >= .9 && g > (b ? b.g : 1)) b = { i, g, q }; }); return b && Object.assign(b, { lu });
}
function ctPut(p) {   // só na escalação manual: na automática o auxiliar já escolhe o melhor time
  if (abOn() || p.inj || p.susp) return null; const b = ctSlot(p); if (!b) return null; const t = me();
  CTU = { g: G, p: p.id, l: b.lu.slice() }; t.lineup = b.lu.slice(); t.lineup[b.i] = p.id; return b.q;
}
// ---------- chegada ----------
function ctDone(p, how, fee) {   // reforço contratado: registra, escala e mexe com a torcida e o vestiário; devolve o que mostrar
  if (!rvOn() || p.club !== G.me) return ''; const S = ctS(), I = ctImp(p); S.l = S.l.filter(e => !(e.p === p.id && e.c === G.me)); S.l.unshift(ctNew(p, how, fee)); if (S.l.length > 40) S.l.length = 40; if (!I) return '';
  const k = how === 'emp' ? .5 : 1, big = I.star >= 6, rd = v => Math.round(v * 10) / 10, f0 = G.board.fans, m0 = G.morale == null ? 60 : G.morale;
  const df = rd(Math.min(CTMAXF - S.f, 100 - f0, k * (R.clamp(I.gain * .5, 0, 6) + (big ? 3 : 0)))), dm = rd(Math.min(CTMAXM - S.m, 100 - m0, k * (R.clamp(I.gain * .35, 0, 4) + (big ? 1.5 : 0))));
  if (df > 0) { G.board.fans = f0 + df; S.f += df; } if (dm > 0) { moraleAdd(dm); S.m += dm; }
  if (df >= 3) pushNews('Torcida empolgada com a chegada de ' + p.name + (I.st ? ', que chega para ser titular' : '') + '.', 'club');
  const q = ctPut(p), w = []; if (df > 0) w.push('torcida +' + ctF(df)); if (dm > 0) w.push('vestiário +' + ctF(dm));
  return `<div class="msg ok ctm"><b>${p.name} ${q ? 'já entrou na sua escalação, no lugar de ' + q.name : ctWho(I)}.</b>${w.length ? ' ' + w.join(' e ').replace(/^./, x => x.toUpperCase()) + '.' : ''}${q ? ` <button class="btn sm ghost" data-a="ctbk">Deixar no banco</button>` : ''}</div>${I.st ? ctTiles(I) : ''}`;
}
{
  const f = tryBuy;
  tryBuy = function (pid, offer, years, loan) {
    const p = P(pid), had = p && p.club, r = f(pid, offer, years, loan);
    if (r && r.st === 'ok') { try { r.ct = ctDone(P(pid), loan ? 'emp' : had ? 'compra' : 'livre', loan ? plVal(P(pid)) * .1 : had ? offer : 0); } catch (e) { NWERR.push('reforço: ' + e.message); } } return r;
  };
  const u = userResult;
  userResult = function (res, comp, round, div, fr) {   // o que cada reforço fez e os pontos do time com e sem ele
    const m = u(res, comp, round, div, fr);
    if (rvOn() && !fr) { try {
      const pt = m.r === 'V' ? 3 : m.r === 'E' ? 1 : 0, on = new Set((res.hl || []).concat(res.al || [], (res.sb || []).map(x => x.in)));
      ctS().l.forEach(e => { const p = P(e.p); if (e.c !== G.me || !p || p.club !== G.me) return; const z = on.has(e.p) ? e.w : e.x; z[0]++; z[1] += pt; if (z === e.w) e.a++; res.ev.forEach(v => { if (v.t !== 'g') return; if (v.pid === e.p) e.g++; if (v.ast === e.p) e.as++; }); });
    } catch (e) { NWERR.push('reforço: ' + e.message); } }
    return m;
  };
}
// ---------- telas ----------
const ctAvg = z => ctF(z[1] / z[0]), ctPl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
function ctLine(e, p) {
  const w = [ctPl(e.a, 'jogo', 'jogos')]; if (p.pos !== 'GL' || e.g) w.push(ctPl(e.g, 'gol', 'gols'), ctPl(e.as, 'assistência', 'assistências'));
  return w.join(' • ') + (e.w[0] ? `<br>Time com ele: <b>${ctAvg(e.w)}</b> pontos por jogo${e.x[0] ? `, sem ele: <b>${ctAvg(e.x)}</b> (${ctPl(e.x[0], 'jogo', 'jogos')})` : ''}` : e.x[0] ? '<br>Ainda não estreou' : '');
}
function ctMine(p) {   // perfil de um reforço seu
  try {
    if (!rvOn()) return ''; const e = ctS().l.find(x => x.p === p.id && x.c === G.me); if (!e) return ''; const I = ctImp(p); if (!I) return '';
    return `<div class="lab">Peso no time desde ${fd(e.d)}</div><div class="mu" style="font-size:12.5px;margin-bottom:6px">${ctLine(e, p)}</div>${I.st ? ctTiles(I) : ''}`;
  } catch (e) { return ''; }
}
function ctPanel() {
  const L = ctS().l.map(e => [e, P(e.p)]).filter(([e, p]) => p && e.c === G.me && p.club === G.me && e.y >= G.year - 1), all = new Set(L.map(x => x[1].id));
  if (!L.length) return panel('Meus reforços', '⭐', '<div class="mu">Nenhuma contratação nesta temporada nem na anterior. Quando você contratar, aqui aparece quanto cada reforço mudou o time: força, jogos, gols e os pontos com e sem ele.</div>');
  const t = me(), ps = t.squad.map(P), old = ps.filter(p => !all.has(p.id)), form = t.form || '4-4-2', sl = FORMS[form], fr = id => 1 / fgMul(P(id)); let top = '';
  if (old.length >= 11) {
    const s0 = strengthOf({ form }, abSolve(old, sl, ctVal), fr), s1 = strengthOf({ form }, abSolve(ps, sl, ctVal), fr), n = ctOpp().n;
    top = `<div class="mu" style="font-size:12.5px;margin-bottom:6px">Seu time titular sem e com ${L.length > 1 ? 'os ' + L.length + ' reforços' : 'o reforço'}:</div>` + ctTiles({ s0, s1, n, pts: (ctPts(s1) - ctPts(s0)) * n });
  }
  const lu = getLineup(t), rows = L.map(([e, p]) => {
    const I = ctImp(p), b = !abOn() && !p.inj && !p.susp && !lu.includes(p.id) ? ctSlot(p) : null, fee = e.how === 'emp' ? 'empréstimo' : e.how === 'livre' ? 'livre' : e.fee ? money(e.fee) : 'compra';
    return `<div class="rowb" data-a="player" data-id="${p.id}"><div style="width:34px">${p.pos}</div><div class="g"><b>${p.name}</b> <small>${fee} • ${fd(e.d)}</small><div>${stBadge(p)}<span class="badge b-c">${I && I.st ? 'titular' : 'reserva'}</span>${I && I.pts >= .5 ? ` <small class="neon">+${ctF(I.pts)} pontos em ${I.n} jogos</small>` : ''}</div><div><small>${ctLine(e, p)}</small></div>${b ? `<div style="margin-top:6px"><button class="btn sm" data-a="ctput" data-id="${p.id}">Colocar no lugar de ${b.q ? b.q.name : 'quem falta'}</button></div>` : ''}</div>${ov(p.ovr)}</div>`;
  }).join('');
  return panel('Meus reforços', '⭐', top) + panelNP('Um por um', '📈', rows) + '<div class="mu" style="font-size:12px;padding:0 4px">Os pontos são uma estimativa contra a média da sua divisão, com todos descansados. Pontos com e sem o jogador contam só jogos oficiais desde a chegada.</div>';
}
Object.assign(A, {
  ctbk(d, el) { if (CTU && CTU.g === G) { me().lineup = CTU.l; CTU = null; save(); } const m = $('.ctm'); if (m) m.innerHTML = 'Escalação mantida como estava. O reforço fica no banco.'; },
  ctput(d) { ctPut(P(+d.id)); save(); render(); }
});

// ===================== SUGESTÕES DE REFORÇOS =====================
// Elenco › Assistente › Reforços sugeridos. Usa a leitura do elenco de sqScan (index.html) e monta um plano: um reforço por
// carência, todos cabendo juntos na verba, com o motivo de cada escolha. Nada aqui sorteia nem muda o mundo do jogo.
// Só entra quem o clube conseguiria trazer de verdade (rfProf e rfReal): nível, salário, preço, tamanho do clube de origem e papel do
// jogador lá. Na proposta (tryBuy), rfRefuse usa a mesma conta com folga: só recusa quem está bem acima do clube.
// G.ab.sg = {st: estilo, b: parte do caixa em %, rl: 0 desliga a recusa, no: {id do jogador: ano em que foi descartado}} (G.ab é pessoal na temporada online).
const RFS = {   // peso do ganho agora, do futuro, da idade e do preço
  eq: { n: 'Equilibrado', d: 'Melhora o time agora sem esquecer idade e preço.', now: 1, fut: .3, old: .8, age: 30, cost: 5 },
  ja: { n: 'Ganhar já', d: 'Quem mais melhora o time hoje, mesmo veterano ou caro.', now: 1, fut: 0, old: .4, age: 33, cost: 1.5, cap: 25 },
  jo: { n: 'Jovens', d: 'Só jogadores de até 23 anos, de preferência com potencial para crescer.', now: .7, fut: .9, old: 0, age: 23, cost: 4, max: 23 },
  ba: { n: 'Gastar pouco', d: 'Livres, empréstimos e quem custa pouco pelo que joga.', now: 1, fut: .15, old: .6, age: 31, cost: 120 }
};
const RFB = [25, 50, 75, 100];
function rfCfg() { const a = abCfg(), s = a.sg = a.sg || {}; if (!RFS[s.st]) s.st = 'eq'; if (!RFB.includes(s.b)) s.b = 75; s.no = s.no || {}; return s; }
const rfOut = p => rfCfg().no[p.id] === G.year;
function rfBudget() {   // caixa que dá para gastar sem faltar dinheiro para as contas até o fim da temporada
  const t = me(), c = rfCfg(); let gap = 0, lr = 38;
  try {
    const j = gesProj(), av = blAvg(t), gate = av != null ? av : Math.max(0, rvGate(t)) / 25 + t.cap * 20 / 1e6; lr = j.lr;
    gap = Math.max(0, j.sal + j.viag + j.stad + j.cust - ((t.spon ? t.spon.val : 0) + tvRights(t)) / 38 * j.lr - blLeft(j.lr) - gate * j.hm);
  } catch (e) { }
  const free = Math.max(0, t.money - gap); return { cash: t.money, gap, free, lr, v: free * c.b / 100 };
}
// ---------- o que cabe no clube ----------
const RFE = { POR: 14, NED: 14, BEL: 14, TUR: 14, KSA: 20, UAE: 12, MEX: 8, USA: 8 };
function rfLv(t) {   // peso do clube no mercado: a reputação (medida dentro do país) corrigida pela força da liga
  if (mwBr(t)) return t.rep - (t.div === 1 ? 0 : t.div === 2 ? 4 : t.div === 3 ? 8 : 10); if (t.lg) return t.rep + 30; if (/2$/.test(t.ext || '')) return t.rep + 18;
  const c = mwC(t), g = (MWN[c] || [0, 5])[1]; return t.rep + (RFE[c] != null ? RFE[c] : g === 1 ? -4 : g === 2 ? 6 : 4);
}
function rfProf() {   // teto de nível, de preço e de salário do clube hoje, e até onde ele costuma buscar gente
  const t = me(), ov = rfTm(), B = rfBudget(), pay = payroll(t), gr = tvRights(t) + Math.max(t.spon ? t.spon.val : 0, sponBase(t)) + Math.max(0, rvGate(t)), br = !t.lg;
  const top = Math.max(0, ...t.squad.map(P).filter(p => p && !p.cp).map(p => p.wage)), wmax = Math.max(top * 1.3, .069 * Math.exp(.1 * (ov - 34)));   // no mínimo, o salário de um jogador 6 pontos acima do time
  return { t, br, B, pay, gr, wmax, lv: rfLv(t), omax: Math.round(ov + 8), fmax: Math.max(gr * (t.rep >= 80 ? .45 : .3), B.free * .15), room: Math.max(gr * .55 - pay, pay * .12), reach: !br || t.rep >= 75 ? 3 : t.div === 1 || t.rep >= 60 ? 2 : t.div === 2 ? 1 : 0, rk: new Map() };
}
const RFA = ['Busca só em clubes do Brasil e entre os livres.', 'Busca no Brasil, na América do Sul e entre os livres.', 'Busca no Brasil e na América do Sul. Da Europa e de outros países, só brasileiros e veteranos.', 'Busca em qualquer país, desde que o jogador tenha motivo para vir.'];
const rfRiv = (a, b) => RIVS.some(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
const rfHome = p => MWB.has(p.name) || !!p.brz;
function rfGap(p, F) {   // distância entre o clube dele e o seu, e quanta distância ele aceita: titular quase nada, reserva mais
  const o = T(p.club), br = mwBr(o), home = F.br && !br && rfHome(p); let l = F.rk.get(o); if (!l) F.rk.set(o, l = o.squad.map(i => (P(i) || { ovr: 0 }).ovr));
  const k = l.reduce((a, v) => a + (v > p.ovr), 1), role = k <= 3 ? 0 : k <= 11 ? 1 : k <= 18 ? 2 : 3, riv = rfRiv(o.name, F.t.name);
  return { o, br, home, role, riv, gap: rfLv(o) - F.lv, tol: [-10, -3, 12, 24][role] + (p.age >= 34 ? 16 : p.age >= 31 ? 8 : 0) + (home ? 14 : 0) + (p.contract <= 1 ? 4 : 0) + (o.money < 0 ? 6 : 0) };
}
const rfHard = () => rfCfg().rl !== 0;
function rfRefuse(p, loan) {   // o jogador recusa a proposta? Só na carreira. Nunca recusa quem aparece nas sugestões
  if (!p || p.cp || !mrOn() || !rfHard() || hum(p.club)) return ''; const F = rfProf();
  if (p.ovr > F.omax + 4) return `${p.name} não quer jogar no seu clube: procura um time mais forte. Melhore o elenco para convencer jogadores desse nível.`;
  if (!p.club) return ''; const g = rfGap(p, F); if (g.gap <= g.tol + (loan ? 20 : 10)) return '';
  return `${p.name} não quer trocar o ${g.o.name} pelo seu clube agora. ${g.role < 2 ? 'Ele é titular lá e só sairia para um clube de peso parecido.' : 'O seu clube ainda é pequeno demais para ele.'}`;
}
{
  const f = tryBuy;
  tryBuy = function (pid, offer, years, loan) {
    const p = P(pid); let no = ''; try { if (p && !jurCanBuy(p, loan)) no = rfRefuse(p, loan); } catch (e) { NWERR.push('recusa: ' + e.message); }
    return no ? { st: 'rej', msg: no } : f(pid, offer, years, loan);
  };
}
// O jogador viria? {b: aceita ser comprado, l: aceita empréstimo, w: motivos, no: por que está fora da realidade do clube}
function rfReal(p, F) {
  const w = [], x = { b: false, l: false, w, no: '' }, o = p.club ? T(p.club) : null;
  if (p.ovr > F.omax) { x.no = `nível muito acima do elenco (o clube costuma atrair até ${F.omax})`; return x; }
  if (rfWage(p) > F.wmax) { x.no = `salário de ${money(rfWage(p))}/ano, acima do teto do clube (${money(F.wmax)})`; if (!o || rfWage(p, 'emp') > F.wmax) return x; }
  if (!o) { x.b = true; return x; }
  const { br, home, role, riv, gap, tol: t0 } = rfGap(p, F), rg = br ? 0 : (MWN[mwC(o)] || [0, 9])[1], tol = t0 - (riv ? 8 : 0), tal = p.age <= 21 && p.pot >= p.ovr + 8;
  if (F.br && ((rg && F.reach < 1) || (rg > 1 && (F.reach < 2 || (F.reach < 3 && !home && p.age < 30))))) { x.no = 'joga longe do alcance do clube no mercado'; return x; }
  const ok = gap <= tol - (tal && role >= 2 ? 12 : 0) && !(riv && role < 2);   // clube grande não vende a joia que ainda é reserva: empresta
  x.l = role >= 2 && !riv && p.age <= 32 && gap > (role === 2 ? 8 : 0) && gap <= tol + 6 + (p.age <= 22 ? 8 : 0);
  const ask = askMe(p);
  if (!ok) x.no = riv ? `o ${o.name} é rival e não vende titular` : role < 2 ? `é titular no ${o.name}, que ${gap > 6 ? 'está em um patamar acima do seu clube' : 'briga no mesmo nível do seu clube'}` : tal ? `o ${o.name} aposta nele e não quer vender` : `o ${o.name} está em um patamar muito acima do seu clube`;
  else if (ask > F.fmax) x.no = `preço de ${money(ask)}, acima do que o clube costuma pagar em um jogador (${money(F.fmax)})`;
  x.b = !x.no;
  if (role === 3) w.push('sem espaço no ' + o.name); else if (role === 2) w.push('reserva no ' + o.name); else if (gap <= -8) w.push('seria um passo à frente na carreira');
  if (home) w.push('brasileiro, pode voltar ao país'); x.far = F.br ? (rg === 0 ? 0 : rg === 1 ? 1.5 : home ? 2 : 4) : o.lg === F.t.lg ? 0 : o.lg ? .5 : 2; return x;
}
function rfNeeds(S) {   // carências do elenco; se ele está quase completo, também os pontos mais fracos do time titular, para subir o nível
  const L = S.needs.slice(); if (L.length >= 2) return L; const has = new Set(L.map(n => n.pos));
  const U = [...new Set(FORMS[S.form])].filter(q => !has.has(q)).map(q => rfSlot(S, q)).sort((a, b) => a.ea - b.ea).slice(0, 3 - L.length);
  return L.concat(U.map(n => Object.assign(n, { s: 3, up: true, why: ['Não é carência, mas está entre os pontos mais fracos do time titular' + (P(n.w) ? ' (' + P(n.w).name + ', ' + Math.round(n.ea) + ')' : '')] })));
}
const rfWage = (p, how) => wageOf(p) * (how === 'emp' ? 1 : 1.15);   // salário que o jogador vai receber de verdade (tryBuy)
// Quanto o jogador p vale para a carência n: ganho no titular, ganho no reserva e futuro.
function rfScore(n, p, how, cost, bud, S0) {
  const S = RFS[S0], e = p.ovr * fit(p.pos, n.pos), top = n.low ? 99 : n.ea - 4, gs = Math.max(0, e - n.ea), gr = Math.max(0, Math.min(e, n.ea, top) - n.eb);
  const now = Math.min(gs, S.cap || 14) * (n.low ? 2 : .9) + Math.min(gr, 16) * (n.thin ? 1.3 : .8), fut = p.age <= 24 && how !== 'emp' ? Math.min(20, Math.max(0, p.pot - Math.max(p.ovr, n.ea - 2))) : 0;
  const u = (now * S.now + fut * S.fut) * (1 + Math.min(n.s, 20) / 25) * (how === 'emp' ? .75 : 1) - (how === 'emp' ? 0 : Math.max(0, p.age - S.age) * S.old) - cost / Math.max(bud, .1) * S.cost;
  return { p, how, cost, e, gs, gr, fut, u };
}
function rfPool(F) {   // quem viria de verdade: fora os descartados e os jogadores dos amigos da sala online
  return sqPool().filter(p => {
    if (p.ovr > F.omax || rfOut(p) || (p.club && (hum(p.club) || T(p.club).squad.length <= 14))) return false; const x = rfReal(p, F); if (!x.b && !x.l) return false; F.ok.set(p, x); return true;
  });
}
function rfCands(n, pool, bud, st, shut, F) {
  const out = [], old = RFS[st].max || 37; pool.forEach(p => {
    if (p.age > old) return; const f = fit(p.pos, n.pos); if (f < .9) return; const e = p.ovr * f, yg = p.age <= 21 && p.pot >= n.ea + 3 && e >= n.eb - 3; if (e < n.eb + 2 && !yg) return;
    const R = F.ok.get(p), add = (how, c) => { if (c > bud) return; if (rfWage(p, how) > Math.min(F.wmax, F.room)) return; const x = rfScore(n, p, how, c, bud, st); x.w = R.w; x.u -= R.far || 0; if (n.up && x.gs < 1.5 && !(yg && how !== 'emp')) return; if (shut && !p.club) x.u += 6; if (x.u > 0) out.push(x); };
    if (!p.club) { add('livre', 0); return; }
    const ask = Math.ceil(askMe(p) * 10) / 10; if (R.b && !mwNo(p)) add('compra', ask);
    if (R.l && (!R.b || ask > bud || st === 'ba' || F.t.rep < 60) && !mwNo(p, true)) add('emp', plVal(p) * .1);   // só empresta quem não é titular
  }); return out.sort((a, b) => b.u - a.u || a.p.id - b.p.id);
}
function rfPlan(needs, C, bud, room, wr) {   // melhor combinação: no máximo um por carência e um por clube (vender o primeiro encarece o segundo), sem passar da verba nem do espaço na folha (wr)
  const O = needs.map((n, i) => { const l = C[i], r = l.slice(0, 5); l.slice().sort((a, b) => b.u / (b.cost + .3) - a.u / (a.cost + .3)).some(x => { if (!r.includes(x)) r.push(x); return r.length >= 9; }); return r; });
  let best = [], bu = 0; const cur = [], max = O.map(l => l.length ? Math.max(...l.map(x => x.u)) : 0), rest = max.map((_, i) => max.slice(i).reduce((a, b) => a + b, 0)).concat(0);
  (function go(i, u, c, k, w) {
    if (u > bu + 1e-9) { bu = u; best = cur.slice(); } if (i >= O.length || k >= room || u + rest[i] <= bu) return;
    O[i].forEach(x => { const y0 = w + rfWage(x.p, x.how); if (c + x.cost > bud || y0 > wr || cur.some(y => y && (y.p === x.p || (x.p.club && y.p.club === x.p.club)))) return; cur[i] = x; go(i + 1, u + x.u, c + x.cost, k + 1, y0); cur.length = i; });
    cur[i] = null; go(i + 1, u, c, k, w); cur.length = i;
  })(0, 0, 0, 0, 0); return needs.map((_, i) => best[i] || null);
}
function rfPicks(pick, l, used, S0) {   // até 3 opções diferentes entre si: a do plano, uma mais barata, uma mais forte, uma para o futuro
  const r = [], ok = x => x && !used.has(x.p.id) && !r.some(y => y.p === x.p), put = (x, tag) => { if (r.length < 3 && ok(x)) r.push(Object.assign({}, x, { tag })); }, L = l.filter(x => !used.has(x.p.id));
  if (pick) { r.push(Object.assign({}, pick, { tag: 'No plano' })); } const b = r[0] || L[0]; if (!b) return r; if (!r.length) put(b, 'Melhor opção');
  const gain = x => x.gs * 2 + x.gr, mn = gain(b) * .5, by = f => L.filter(ok).filter(f);
  const cheap = () => put(by(x => x.cost <= b.cost * .6 && gain(x) >= mn && x.how !== 'emp').sort((x, y) => x.cost - y.cost)[0], 'Mais barato');
  const strong = () => put(by(x => x.e >= b.e + 2 && x.how !== 'emp').sort((x, y) => y.e - x.e || x.cost - y.cost)[0], 'Mais forte');
  const young = () => put(by(x => x.p.age <= 22 && x.how !== 'emp' && x.p.pot >= b.p.pot + 2).sort((x, y) => y.p.pot - x.p.pot || x.cost - y.cost)[0], 'Para o futuro');
  (S0 === 'ja' ? [strong, cheap, young] : S0 === 'jo' ? [young, cheap, strong] : [cheap, strong, young]).forEach(f => f());
  L.some(x => { put(x, x.how === 'emp' ? 'Empréstimo' : 'Alternativa'); return r.length >= 3; }); return r;
}
function rfRole(n, p) {   // o que muda no time com ele
  const e = p.ovr * fit(p.pos, n.pos), w = P(n.w), b = P(n.b), r = Math.round;
  if (r(e) > r(n.ea)) return w ? `titular no lugar de ${w.name} (${r(n.ea)} → ${r(e)})` : 'entra direto como titular';
  if (r(e) > r(n.eb)) return b ? `reserva melhor que ${b.name} (${r(n.eb)} → ${r(e)})` : 'primeiro reserva da posição';
  return p.age <= 23 ? 'chega para se desenvolver' : 'não supera quem já está na posição';
}
const rfImp = (n, p) => p.ovr - p.ovr * fit(p.pos, n.pos) >= 3 ? 'improvisado: é ' + NPOS[p.pos] : '';
function rfWhy(n, x) {
  const p = x.p, t = p.club ? T(p.club) : null, w = [rfRole(n, p), rfImp(n, p)].concat(x.w || []); if (p.age <= 23 && p.pot >= p.ovr + 5) w.push('potencial ' + p.pot);
  if ((p.g || 0) >= 5) w.push(p.g + ' gols na temporada'); else if ((p.as || 0) >= 5) w.push(p.as + ' assistências na temporada');
  if (t && x.how !== 'emp') { if (t.money < 0) w.push('clube no vermelho aceita menos'); else if (p.contract <= 1) w.push('fim de contrato, preço menor'); else if (rvOn() && rvAi(t) && p.ovr >= rvCut(t).a) w.push('entre os três melhores do ' + t.name); }
  if (x.how === 'emp') w.push('só até o fim da temporada'); else if (p.age >= 32) w.push(p.age + ' anos, solução curta'); if (p.inj) w.push('lesionado por ' + p.inj + (p.inj > 1 ? ' semanas' : ' semana'));
  return w.filter(Boolean).join(' • ');
}
let RFT = null; const rfTm = () => { const t = me(), k = [G.me, G.year, G.ci, t.squad.join()].join('|'); if (!RFT || RFT.k !== k || RFT.g !== G) RFT = { k, g: G, v: teamOvr(t) }; return RFT.v; };
function rfDeals(S, pool, bud, used, F) {   // negócios bons mesmo fora das carências: preço baixo para o que o jogador entrega
  const slots = FORMS[S.form], A = {}; slots.forEach((s, i) => { const p = P(S.A1[i]), v = p ? p.ovr * fit(p.pos, s) : 0; A[s] = Math.min(A[s] == null ? 99 : A[s], v); });
  return pool.filter(p => !used.has(p.id) && F.ok.get(p).b && rfWage(p) <= F.room && !(p.club && mwNo(p)) && A[p.pos] != null && p.age <= 32).map(p => {
    const c = askMe(p), v = plVal(p); if (c > bud || (p.club && c > v * 1.02)) return null; const g = p.ovr - A[p.pos], f = p.age <= 22 ? p.pot - A[p.pos] : 0; if (g < 1 && f < 6) return null;
    return { p, how: p.club ? 'compra' : 'livre', cost: Math.ceil(c * 10) / 10, w: F.ok.get(p).w, s: Math.max(g * 2, f) - (F.ok.get(p).far || 0) - c / Math.max(bud, .1) * 6 + (p.club ? 0 : 3) };
  }).filter(Boolean).sort((a, b) => b.s - a.s || a.p.id - b.p.id).filter((x, i, l) => l.findIndex(y => y.p.pos === x.p.pos) === i).slice(0, 4);   // um por posição
}
function rfCalc(S) {
  const t = me(), c = rfCfg(), F = rfProf(), B = F.B, needs = rfNeeds(S), room = Math.max(0, 32 - t.squad.length), cl = jurCanBuy({ club: 1 }, false), fr = jurCanBuy({ club: null }, false), shut = !!cl && !fr;
  F.ok = new Map(); const pool = rfPool(F), C = needs.map(n => rfCands(n, pool, B.v, c.st, shut, F)), plan = rfPlan(needs, C, B.v, room, F.room), used = new Set(plan.filter(Boolean).map(x => x.p.id));
  const opts = needs.map((n, i) => { const l = rfPicks(plan[i], C[i], used, c.st); l.forEach(x => used.add(x.p.id)); return l; });
  const buy = plan.filter(Boolean), slots = FORMS[S.form], val = (p, s) => p.ovr * fit(p.pos, s), avg = ps => abSolve(ps, slots, val).reduce((a, id, i) => a + (P(id) ? val(P(id), slots[i]) : 0), 0) / 11;
  const r = { S, B, F, C, needs, plan, opts, buy, room, cl, fr, cost: buy.reduce((a, x) => a + x.cost, 0), wage: buy.reduce((a, x) => a + rfWage(x.p, x.how), 0), f0: avg(S.ps), f1: avg(S.ps.concat(buy.map(x => x.p))) };
  r.deals = rfDeals(S, pool, B.v, used, F);
  // vender quem não joga para buscar alguém bem melhor na carência principal
  const X = S.extra.filter(p => !p.loan).map(p => [p, plVal(p) * .9]).sort((a, b) => b[1] - a[1]).slice(0, 2), sum = X.reduce((a, x) => a + x[1], 0);
  if (sum > .3 && S.needs[0] && room) {
    const n = S.needs[0], o = opts[0][0], b2 = B.v + sum, y = rfCands(n, pool, b2, c.st, shut, F).find(x => x.how === 'compra' && x.cost > B.v && !used.has(x.p.id) && (!o || x.e >= o.e + 2)); if (y) r.swap = { n, x: y, sell: X.map(x => x[0]), sum };
  }
  return r;
}
// ---------- tela ----------
const rfMore = (n, L, on) => L.length < 2 ? '' : `<button class="btn sm ghost rfm" data-a="rfmo" data-v="${n.pos}" aria-expanded="${!!on}">${on ? 'Mostrar só a principal' : 'Ver mais ' + (L.length > 2 ? 'duas opções' : 'uma opção') + (L.some(x => ['Mais barato', 'Mais forte', 'Para o futuro'].includes(x.tag)) ? ': ' + L.slice(1).map(x => x.tag.toLowerCase()).filter((x, i, l) => l.indexOf(x) === i).join(', ') : '')}</button>`;
const rfPrice = x => x.how === 'livre' ? 'Livre, sem custo' : x.how === 'emp' ? 'Empréstimo por ' + money(x.cost) : 'Compra por ' + money(x.cost);
function rfRow(n, x) {
  const p = x.p; return `<div class="rowb rfr${x.tag === 'No plano' ? ' on' : ''}" data-a="player" data-id="${p.id}"><div class="cl" style="flex-direction:column;gap:4px">${ftFace(p, 40)}${p.club ? cr(p.club, 20) : '<span style="font-size:16px">🆓</span>'}</div><div class="g">${x.tag ? `<span class="rft">${x.tag}</span>` : ''}<div><b>${p.name}</b> <small>${p.pos} • ${p.age} anos • ${p.club ? T(p.club).name + (mwBr(T(p.club)) ? '' : ' ' + mwFl(T(p.club))) : 'sem clube'}</small></div><div class="rfp">${rfPrice(x)} <small>salário ${money(rfWage(p, x.how))}/ano</small></div><div class="rfw">${rfWhy(n, x)}</div></div><div class="rfo">${ov(p.ovr)}<button class="rfx" data-a="rfno" data-id="${p.id}" aria-label="Não sugerir ${p.name}" title="Não sugerir de novo nesta temporada">✕</button></div></div>`;
}
function rfPanel(S) {   // [reforços por carência, oportunidades]
  const c = rfCfg(), R0 = rfCalc(S), B = R0.B, nn = Object.values(c.no).filter(y => y === G.year).length, chip = (a, v, on, l) => `<div class="chip ${on ? 'on' : ''}" data-a="${a}" data-v="${v}">${l}</div>`;
  const cfg = `<div class="lab">Como você quer contratar</div><div class="rfc">${Object.keys(RFS).map(k => chip('rfst', k, k === c.st, RFS[k].n)).join('')}</div><div class="mu" style="font-size:12px;margin:6px 0 0">${RFS[c.st].d}</div>
    <div class="lab">Verba para contratar: <b class="gold">${money(B.v)}</b></div><div class="rfc">${RFB.map(v => chip('rfb', v, v === c.b, v + '%')).join('')}</div><div class="mu" style="font-size:12px;margin:6px 0 0">Parte do caixa de ${money(B.cash)}${B.gap > .05 ? `, já separados ${money(B.gap)} para fechar as contas até o fim da temporada` : ''}.</div>`;
  const F = R0.F, prof = `<div class="lab">O que cabe no ${F.t.name}</div><div class="grid2 rfs" style="margin-top:0"><div class="tile"><b>até ${F.omax}</b><span>Overall</span></div><div class="tile"><b class="gold">${money(F.fmax)}</b><span>Teto por compra</span></div><div class="tile"><b>${money(F.wmax)}</b><span>Teto de salário/ano</span></div><div class="tile"><b>${money(F.room)}</b><span>Espaço na folha/ano</span></div></div><div class="mu" style="font-size:12px;margin:6px 0 0">${F.br ? RFA[F.reach] : RFA[3]} Os limites sobem quando o clube cresce, arrecada mais e melhora o time.</div>${mrOn() ? `<div class="lab">Jogador bem acima do clube recusa a proposta</div><div class="rfc">${chip('rfrl', 1, rfHard(), 'Sim')}${chip('rfrl', 0, !rfHard(), 'Não')}</div>` : ''}`;
  const msg = (R0.cl ? `<div class="msg">${R0.cl.msg}${R0.fr ? '' : ' Por isso os jogadores livres ganham preferência no plano.'}</div>` : '') + (!R0.room ? '<div class="msg err">Elenco cheio (32). Venda ou dispense alguém antes de contratar.</div>' : '');
  const f = v => v.toFixed(1).replace('.', ','), sum = R0.buy.length ? `<div class="grid2 rfs"><div class="tile"><b>${R0.buy.length}</b><span>${R0.buy.length > 1 ? 'Reforços' : 'Reforço'}</span></div><div class="tile"><b class="gold">${money(R0.cost)}</b><span>Investimento</span></div><div class="tile"><b>+${money(R0.wage)}</b><span>Salários/ano</span></div><div class="tile"><b class="${R0.f1 > R0.f0 + .05 ? 'neon' : ''}">${f(R0.f0)} → ${f(R0.f1)}</b><span>Força titular</span></div></div><div class="mu" style="font-size:12px;margin:6px 0 10px">Os marcados como "No plano" cabem juntos na verba e na folha. Sobram ${money(B.cash - R0.cost)} no caixa.</div>` : '';
  const open = ui().rfo || {}, need = R0.needs.map((n, i) => {
    if (n.up && !R0.opts[i].length) return ''; const lv = n.up ? ['Subir o nível', 'b-c'] : sqLv(n.s), ys = (G.youth || []).filter(y => fit(y.pos, n.pos) >= .9 && y.ovr >= n.eb - 4).sort((a, b) => b.ovr - a.ovr).slice(0, 1), L = R0.opts[i];
    return `<div class="sqn"><div><b>${POSN[n.pos]}</b> <span class="badge ${lv[1]}">${lv[0]}</span></div><div class="mu" style="font-size:12.5px">${n.why.join('; ')}.</div>${ys.map(y => `<div class="rowb" style="cursor:default"><div class="g"><b>${y.name}</b> <small>${y.pos} • ${y.age} anos • potencial ${y.pot}</small><div><small>Da sua base, sem custo de transferência</small></div></div>${ov(y.ovr)}<button class="btn sm" data-a="promote" data-id="${y.id}">Promover</button></div>`).join('')}${L.slice(0, open[n.pos] ? 3 : 1).map(x => rfRow(n, x)).join('') + rfMore(n, L, open[n.pos]) || (ys.length ? '' : '<div class="mu" style="font-size:12.5px;padding:6px 0">Ninguém ao alcance do clube melhora esta posição agora. Aumente a verba, mude o estilo ou venda um jogador sem espaço para abrir vaga na folha.</div>')}</div>`;
  }).join('');
  const w = R0.swap, sw = w ? `<div class="sqn"><b>Vender para comprar melhor</b><div class="mu" style="font-size:12.5px">Com a venda de ${w.sell.map(p => p.name).join(' e ')} (cerca de ${money(w.sum)}), que quase não ${w.sell.length > 1 ? 'jogam' : 'joga'}, dá para buscar:</div>${rfRow(w.n, w.x)}</div>` : '';
  return [panel('Reforços sugeridos', '', cfg + prof + msg + sum + (need || '<div class="mu" style="margin-top:8px">Nenhuma posição precisa de reforço agora.</div>') + sw + (need ? '<div class="mu" style="font-size:12px;margin-top:6px">Toque no jogador para ver o perfil e fazer a proposta. O ✕ tira o nome da lista nesta temporada.</div>' : '') + (nn ? `<div style="margin-top:8px"><button class="btn sm ghost" data-a="rfre">Voltar a sugerir os ${nn} descartado${nn > 1 ? 's' : ''}</button></div>` : ''))
    , (R0.deals.length ? panel('Oportunidades do mercado', '', '<div class="mu" style="font-size:12.5px">Bons jogadores ao alcance do clube por um preço bom, mesmo sem carência na posição.</div>' + R0.deals.map(x => rfRow(rfSlot(S, x.p.pos), x)).join('')) : '')];
}
function rfSlot(S, pos) {   // titular e reserva mais fracos da posição (ou da função mais parecida) na formação atual
  const sl = FORMS[S.form], q = sl.slice().sort((a, b) => fit(pos, b) - fit(pos, a))[0], ix = sl.map((s, i) => s === q ? i : -1).filter(i => i >= 0), e = id => { const p = P(id); return p ? p.ovr * fit(p.pos, q) : 0; };
  const a = ix.map(i => S.A1[i]).sort((x, y) => e(x) - e(y))[0], b = ix.map(i => S.B1[i]).sort((x, y) => e(x) - e(y))[0]; return { pos: q, ea: e(a), eb: e(b), w: a, b, s: 0, low: false, thin: false };
}
function rfAdvice(p) {   // parecer no perfil de um jogador de outro clube
  try {
    if (!G || G.mode || p.club === G.me || (p.club && mwNo(p))) return ''; const S = sqScan(), n = rfSlot(S, p.pos), e = p.ovr * fit(p.pos, n.pos), B = rfBudget(), ask = askMe(p), v = plVal(p), fr = p.club && hum(p.club), w = [rfRole(n, p), rfImp(n, p)].filter(Boolean);
    if (p.age <= 23 && p.pot >= p.ovr + 5) w.push('pode chegar a ' + p.pot); if (p.age >= 32) w.push(p.age + ' anos, solução curta');
    if (p.club && !fr) w.push(ask <= v * 1.02 ? 'preço bom' : ask <= v * 1.35 ? 'preço justo' : 'preço alto, é peça importante do clube');
    if (!p.club || fr); else if (ask > B.cash) w.push('não cabe no caixa'); else if (ask > B.free) w.push('a compra aperta as contas até o fim da temporada'); else w.push('cabe no caixa');
    const F = rfProf(), X = fr ? { b: true, no: '' } : rfReal(p, F), rj = !X.l && !!rfRefuse(p); if (X.no) w.splice(1, w.length, X.no);   // fora da realidade: só o que ele mudaria no time e o motivo
    const up = e > n.ea + .5, fut = p.age <= 23 && p.pot >= n.ea + 3, ok = up || fut || e > n.eb + 2, afford = !p.club || fr || ask <= B.free;
    return `<div class="msg ${ok && afford && !X.no ? 'ok' : ''}"><b>${!ok && !rj ? 'Não é prioridade' : X.no ? (rj ? 'Recusaria a proposta' : X.l ? 'Só por empréstimo' : 'Fora da realidade do clube') : !afford ? 'Bom jogador, mas pesado para o caixa' : up ? 'Vale a contratação' : fut ? 'Boa aposta para o futuro' : 'Bom para o elenco'}:</b> ${w.join('; ')}.</div>`;
  } catch (e) { return ''; }
}
Object.assign(A, {
  rfrl(d) { rfCfg().rl = +d.v; save(); render(); },
  rfst(d) { rfCfg().st = d.v; save(); render(); }, rfb(d) { rfCfg().b = +d.v; save(); render(); },
  rfmo(d) { const u = ui(); u.rfo = u.rfo || {}; u.rfo[d.v] = !u.rfo[d.v]; render(); },
  rfno(d) { rfCfg().no[d.id] = G.year; save(); render(); }, rfre() { rfCfg().no = {}; save(); render(); }
});

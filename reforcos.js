// ===================== SUGESTÕES DE REFORÇOS =====================
// Elenco › Assistente › Reforços sugeridos. Usa a leitura do elenco de sqScan (index.html) e monta um plano: um reforço por
// carência, todos cabendo juntos na verba, com o motivo de cada escolha. Nada aqui sorteia nem muda o mundo do jogo.
// G.ab.sg = {st: estilo, b: parte do caixa em %, no: {id do jogador: ano em que foi descartado}} (G.ab é pessoal na temporada online).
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
    const j = gesProj(), gate = t.attN ? t.attSum / t.attN * (t.price || 50) / 1e6 : Math.max(0, rvGate(t)) / 25 + t.cap * 20 / 1e6; lr = j.lr;
    gap = Math.max(0, j.sal + j.viag + j.stad + j.cust - ((t.spon ? t.spon.val : 0) + tvRights(t)) / 38 * j.lr - gate * j.hm);
  } catch (e) { }
  const free = Math.max(0, t.money - gap); return { cash: t.money, gap, free, lr, v: free * c.b / 100 };
}
const rfWage = (p, how) => wageOf(p) * (how === 'emp' ? 1 : 1.15);   // salário que o jogador vai receber de verdade (tryBuy)
// Quanto o jogador p vale para a carência n: ganho no titular, ganho no reserva e futuro.
function rfScore(n, p, how, cost, bud, S0) {
  const S = RFS[S0], e = p.ovr * fit(p.pos, n.pos), top = n.low ? 99 : n.ea - 4, gs = Math.max(0, e - n.ea), gr = Math.max(0, Math.min(e, n.ea, top) - n.eb);
  const now = Math.min(gs, S.cap || 14) * (n.low ? 2 : .9) + Math.min(gr, 16) * (n.thin ? 1.3 : .8), fut = p.age <= 24 && how !== 'emp' ? Math.min(20, Math.max(0, p.pot - Math.max(p.ovr, n.ea - 2))) : 0;
  const u = (now * S.now + fut * S.fut) * (1 + Math.min(n.s, 20) / 25) * (how === 'emp' ? .75 : 1) - (how === 'emp' ? 0 : Math.max(0, p.age - S.age) * S.old) - cost / Math.max(bud, .1) * S.cost;
  return { p, how, cost, e, gs, gr, fut, u };
}
function rfPool() {   // quem pode ser contratado: fora os descartados e os jogadores dos amigos da sala online
  const t = me(), mx = t.rep >= 65 ? 99 : teamOvr(t) + 14; return sqPool().filter(p => p.ovr <= mx && !rfOut(p) && !(p.club && (hum(p.club) || T(p.club).squad.length <= 14)));
}
function rfCands(n, pool, bud, st, shut) {
  const out = [], old = RFS[st].max || 37; pool.forEach(p => {
    if (p.age > old) return; const f = fit(p.pos, n.pos); if (f < .9) return; const e = p.ovr * f, yg = p.age <= 21 && p.pot >= n.ea + 3 && e >= n.eb - 3; if (e < n.eb + 2 && !yg) return;
    const add = (how, c) => { if (c > bud) return; const x = rfScore(n, p, how, c, bud, st); if (shut && !p.club) x.u += 6; if (x.u > 0) out.push(x); };
    if (!p.club) { add('livre', 0); return; }
    const ask = Math.ceil(askMe(p) * 10) / 10; add('compra', ask);
    if ((ask > bud || st === 'ba') && !(rvAi(T(p.club)) && p.ovr >= rvCut(T(p.club)).a) && !mwNo(p, true)) add('emp', plVal(p) * .1);   // clube não empresta os seus três melhores
  }); return out.sort((a, b) => b.u - a.u || a.p.id - b.p.id);
}
function rfPlan(needs, C, bud, room) {   // melhor combinação: no máximo um por carência e um por clube (vender o primeiro encarece o segundo), sem passar da verba
  const O = needs.map((n, i) => { const l = C[i], r = l.slice(0, 5); l.slice().sort((a, b) => b.u / (b.cost + .3) - a.u / (a.cost + .3)).some(x => { if (!r.includes(x)) r.push(x); return r.length >= 9; }); return r; });
  let best = [], bu = 0; const cur = [], max = O.map(l => l.length ? Math.max(...l.map(x => x.u)) : 0), rest = max.map((_, i) => max.slice(i).reduce((a, b) => a + b, 0)).concat(0);
  (function go(i, u, c, k) {
    if (u > bu + 1e-9) { bu = u; best = cur.slice(); } if (i >= O.length || k >= room || u + rest[i] <= bu) return;
    O[i].forEach(x => { if (c + x.cost > bud || cur.some(y => y && (y.p === x.p || (x.p.club && y.p.club === x.p.club)))) return; cur[i] = x; go(i + 1, u + x.u, c + x.cost, k + 1); cur.length = i; });
    cur[i] = null; go(i + 1, u, c, k); cur.length = i;
  })(0, 0, 0, 0); return needs.map((_, i) => best[i] || null);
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
  const p = x.p, t = p.club ? T(p.club) : null, w = [rfRole(n, p), rfImp(n, p)]; if (p.age <= 23 && p.pot >= p.ovr + 5) w.push('potencial ' + p.pot);
  if ((p.g || 0) >= 5) w.push(p.g + ' gols na temporada'); else if ((p.as || 0) >= 5) w.push(p.as + ' assistências na temporada');
  if (t && x.how !== 'emp') { if (t.money < 0) w.push('clube no vermelho aceita menos'); else if (p.contract <= 1) w.push('fim de contrato, preço menor'); else if (rvOn() && rvAi(t) && p.ovr >= rvCut(t).a) w.push('entre os três melhores do ' + t.name); }
  if (x.how === 'emp') w.push('só até o fim da temporada'); else if (p.age >= 32) w.push(p.age + ' anos, solução curta'); if (p.inj) w.push('lesionado por ' + p.inj + (p.inj > 1 ? ' semanas' : ' semana'));
  if (p.ovr > rfTm() + 14 && me().rep < 65) w.push('pode recusar: quer clube maior');
  return w.filter(Boolean).join(' • ');
}
let RFT = null; const rfTm = () => { const t = me(), k = [G.me, G.year, G.ci, t.squad.join()].join('|'); if (!RFT || RFT.k !== k || RFT.g !== G) RFT = { k, g: G, v: teamOvr(t) }; return RFT.v; };
function rfDeals(S, pool, bud, used) {   // negócios bons mesmo fora das carências: preço baixo para o que o jogador entrega
  const slots = FORMS[S.form], A = {}; slots.forEach((s, i) => { const p = P(S.A1[i]), v = p ? p.ovr * fit(p.pos, s) : 0; A[s] = Math.min(A[s] == null ? 99 : A[s], v); });
  return pool.filter(p => !used.has(p.id) && A[p.pos] != null && p.age <= 32).map(p => {
    const c = askMe(p), v = plVal(p); if (c > bud || (p.club && c > v * 1.02)) return null; const g = p.ovr - A[p.pos], f = p.age <= 22 ? p.pot - A[p.pos] : 0; if (g < 1 && f < 6) return null;
    return { p, how: p.club ? 'compra' : 'livre', cost: Math.ceil(c * 10) / 10, s: Math.max(g * 2, f) - c / Math.max(bud, .1) * 6 + (p.club ? 0 : 3) };
  }).filter(Boolean).sort((a, b) => b.s - a.s || a.p.id - b.p.id).filter((x, i, l) => l.findIndex(y => y.p.pos === x.p.pos) === i).slice(0, 4);   // um por posição
}
function rfCalc(S) {
  const t = me(), c = rfCfg(), B = rfBudget(), room = Math.max(0, 32 - t.squad.length), cl = jurCanBuy({ club: 1 }, false), fr = jurCanBuy({ club: null }, false), shut = !!cl && !fr;
  const pool = rfPool(), C = S.needs.map(n => rfCands(n, pool, B.v, c.st, shut)), plan = rfPlan(S.needs, C, B.v, room), used = new Set(plan.filter(Boolean).map(x => x.p.id));
  const opts = S.needs.map((n, i) => { const l = rfPicks(plan[i], C[i], used, c.st); l.forEach(x => used.add(x.p.id)); return l; });
  const buy = plan.filter(Boolean), slots = FORMS[S.form], val = (p, s) => p.ovr * fit(p.pos, s), avg = ps => abSolve(ps, slots, val).reduce((a, id, i) => a + (P(id) ? val(P(id), slots[i]) : 0), 0) / 11;
  const r = { S, B, C, plan, opts, buy, room, cl, fr, cost: buy.reduce((a, x) => a + x.cost, 0), wage: buy.reduce((a, x) => a + rfWage(x.p, x.how), 0), f0: avg(S.ps), f1: avg(S.ps.concat(buy.map(x => x.p))) };
  r.deals = rfDeals(S, pool, B.v, used);
  // vender quem não joga para buscar alguém bem melhor na carência principal
  const X = S.extra.filter(p => !p.loan).map(p => [p, plVal(p) * .9]).sort((a, b) => b[1] - a[1]).slice(0, 2), sum = X.reduce((a, x) => a + x[1], 0);
  if (sum > .3 && S.needs[0] && room) {
    const n = S.needs[0], o = opts[0][0], b2 = B.v + sum, y = rfCands(n, pool, b2, c.st, shut).find(x => x.how === 'compra' && x.cost > B.v && !used.has(x.p.id) && (!o || x.e >= o.e + 2)); if (y) r.swap = { n, x: y, sell: X.map(x => x[0]), sum };
  }
  return r;
}
// ---------- tela ----------
const rfMore = (n, L, on) => L.length < 2 ? '' : `<button class="btn sm ghost rfm" data-a="rfmo" data-v="${n.pos}" aria-expanded="${!!on}">${on ? 'Mostrar só a principal' : 'Ver mais ' + (L.length > 2 ? 'duas opções' : 'uma opção') + (L.some(x => ['Mais barato', 'Mais forte', 'Para o futuro'].includes(x.tag)) ? ': ' + L.slice(1).map(x => x.tag.toLowerCase()).filter((x, i, l) => l.indexOf(x) === i).join(', ') : '')}</button>`;
const rfPrice = x => x.how === 'livre' ? 'Livre, sem custo' : x.how === 'emp' ? 'Empréstimo por ' + money(x.cost) : 'Compra por ' + money(x.cost);
function rfRow(n, x) {
  const p = x.p; return `<div class="rowb rfr${x.tag === 'No plano' ? ' on' : ''}" data-a="player" data-id="${p.id}"><div class="cl" style="flex-direction:column;gap:4px">${ftFace(p, 40)}${p.club ? cr(p.club, 20) : '<span style="font-size:16px">🆓</span>'}</div><div class="g">${x.tag ? `<span class="rft">${x.tag}</span>` : ''}<div><b>${p.name}</b> <small>${p.pos} • ${p.age} anos • ${p.club ? T(p.club).name + (mwBr(T(p.club)) ? '' : ' ' + mwFl(T(p.club))) : 'sem clube'}</small></div><div class="rfp">${rfPrice(x)} <small>• salário ${money(rfWage(p, x.how))}/ano</small></div><div class="rfw">${rfWhy(n, x)}</div></div><div class="rfo">${ov(p.ovr)}<button class="rfx" data-a="rfno" data-id="${p.id}" aria-label="Não sugerir ${p.name}" title="Não sugerir de novo nesta temporada">✕</button></div></div>`;
}
function rfPanel(S) {   // [reforços por carência, oportunidades]
  const c = rfCfg(), R0 = rfCalc(S), B = R0.B, nn = Object.values(c.no).filter(y => y === G.year).length, chip = (a, v, on, l) => `<div class="chip ${on ? 'on' : ''}" data-a="${a}" data-v="${v}">${l}</div>`;
  const cfg = `<div class="lab">Como você quer contratar</div><div class="rfc">${Object.keys(RFS).map(k => chip('rfst', k, k === c.st, RFS[k].n)).join('')}</div><div class="mu" style="font-size:12px;margin:6px 0 0">${RFS[c.st].d}</div>
    <div class="lab">Verba para contratar: <b class="gold">${money(B.v)}</b></div><div class="rfc">${RFB.map(v => chip('rfb', v, v === c.b, v + '%')).join('')}</div><div class="mu" style="font-size:12px;margin:6px 0 0">Parte do caixa de ${money(B.cash)}${B.gap > .05 ? `, já separados ${money(B.gap)} para fechar as contas até o fim da temporada` : ''}.</div>`;
  const msg = (R0.cl ? `<div class="msg">${R0.cl.msg}${R0.fr ? '' : ' Por isso os jogadores livres ganham preferência no plano.'}</div>` : '') + (!R0.room ? '<div class="msg err">Elenco cheio (32). Venda ou dispense alguém antes de contratar.</div>' : '');
  const f = v => v.toFixed(1).replace('.', ','), sum = R0.buy.length ? `<div class="rfs"><div class="tile"><b>${R0.buy.length}</b><span>${R0.buy.length > 1 ? 'Reforços' : 'Reforço'}</span></div><div class="tile"><b class="gold">${money(R0.cost)}</b><span>Investimento</span></div><div class="tile"><b>+${money(R0.wage)}</b><span>Salários/ano</span></div><div class="tile"><b class="${R0.f1 > R0.f0 + .05 ? 'neon' : ''}">${f(R0.f0)} → ${f(R0.f1)}</b><span>Força titular</span></div></div><div class="mu" style="font-size:12px;margin:6px 0 10px">Os marcados como "No plano" cabem juntos na verba. Sobram ${money(B.cash - R0.cost)} no caixa.</div>` : '';
  const open = ui().rfo || {}, need = S.needs.map((n, i) => {
    const lv = sqLv(n.s), ys = (G.youth || []).filter(y => fit(y.pos, n.pos) >= .9 && y.ovr >= n.eb - 4).sort((a, b) => b.ovr - a.ovr).slice(0, 1), L = R0.opts[i];
    return `<div class="sqn"><div><b>${POSN[n.pos]}</b> <span class="badge ${lv[1]}">${lv[0]}</span></div><div class="mu" style="font-size:12.5px">${n.why.join('; ')}.</div>${ys.map(y => `<div class="rowb" style="cursor:default"><div class="g"><b>${y.name}</b> <small>${y.pos} • ${y.age} anos • potencial ${y.pot}</small><div><small>Da sua base, sem custo de transferência</small></div></div>${ov(y.ovr)}<button class="btn sm" data-a="promote" data-id="${y.id}">Promover</button></div>`).join('')}${L.slice(0, open[n.pos] ? 3 : 1).map(x => rfRow(n, x)).join('') + rfMore(n, L, open[n.pos]) || (ys.length ? '' : '<div class="mu" style="font-size:12.5px;padding:6px 0">Ninguém melhora esta posição com essa verba. Aumente a verba, mude o estilo ou venda um jogador sem espaço.</div>')}</div>`;
  }).join('');
  const w = R0.swap, sw = w ? `<div class="sqn"><b>💡 Vender para comprar melhor</b><div class="mu" style="font-size:12.5px">Com a venda de ${w.sell.map(p => p.name).join(' e ')} (cerca de ${money(w.sum)}), que quase não ${w.sell.length > 1 ? 'jogam' : 'joga'}, dá para buscar:</div>${rfRow(w.n, w.x)}</div>` : '';
  return [panel('Reforços sugeridos', '🎯', cfg + msg + sum + (need || '<div class="mu" style="margin-top:8px">Nenhuma posição precisa de reforço agora.</div>') + sw + (need ? '<div class="mu" style="font-size:12px;margin-top:6px">Toque no jogador para ver o perfil e fazer a proposta. O ✕ tira o nome da lista nesta temporada.</div>' : '') + (nn ? `<div style="margin-top:8px"><button class="btn sm ghost" data-a="rfre">Voltar a sugerir os ${nn} descartado${nn > 1 ? 's' : ''}</button></div>` : ''))
    , (R0.deals.length ? panel('Oportunidades do mercado', '💎', '<div class="mu" style="font-size:12.5px">Bons jogadores saindo por menos do que valem, mesmo sem carência na posição.</div>' + R0.deals.map(x => rfRow(rfSlot(S, x.p.pos), x)).join('')) : '')];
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
    const up = e > n.ea + .5, fut = p.age <= 23 && p.pot >= n.ea + 3, ok = up || fut || e > n.eb + 2, afford = !p.club || fr || ask <= B.free;
    return `<div class="msg ${ok && afford ? 'ok' : ''}"><b>🧠 ${!ok ? 'Não é prioridade' : !afford ? 'Bom jogador, mas pesado para o caixa' : up ? 'Vale a contratação' : fut ? 'Boa aposta para o futuro' : 'Bom para o elenco'}:</b> ${w.join('; ')}.</div>`;
  } catch (e) { return ''; }
}
Object.assign(A, {
  rfst(d) { rfCfg().st = d.v; save(); render(); }, rfb(d) { rfCfg().b = +d.v; save(); render(); },
  rfmo(d) { const u = ui(); u.rfo = u.rfo || {}; u.rfo[d.v] = !u.rfo[d.v]; render(); },
  rfno(d) { rfCfg().no[d.id] = G.year; save(); render(); }, rfre() { rfCfg().no = {}; save(); render(); }
});

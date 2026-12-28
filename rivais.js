// ===================== DINHEIRO E MERCADO DOS RIVAIS =====================
// Os clubes da máquina têm receitas (TV, patrocínio, bilheteria, premiações) e despesas (folha, estádio, custeio), contratam
// quem melhora o time deles, vendem quando precisam e investem o que sobra em estrutura, que melhora os jovens do clube.
// Vale na carreira e na temporada online. Nos modos sem caixa (G.mode) o mercado antigo continua como era.
// Online: roda dentro do acaso compartilhado, então nada aqui pode depender de G.me, da ordem dos elencos nem de estado pessoal.
// t.fz = finanças da temporada do clube {y, r: receitas, d: despesas, c: compras, v: vendas, nc, nv}; t.est = nível da estrutura (0 a 10);
// G.rvl = negócios entre clubes da máquina, do mais novo para o mais antigo: [ano, janela, data, id, nome, posição, idade, overall, de, para, valor, tipo].
const rvOn = () => !!G && !G.mode;
const RVOP = .42;        // parte da receita que vai para custeio (comissão, centro de treinamento, viagens, impostos, dívidas)
const RVLOG = 400;       // negócios guardados
const RVPZ = { 1: [40, 30, 25, 20, 18, 16, 14, 12, 10, 9, 8, 7, 6, 5, 4.5, 4, 3.5, 3, 2.5, 2], 2: [10, 7, 6, 5, 4.5, 4, 3.5, 3, 2.8, 2.5, 2.3, 2, 1.8, 1.6, 1.4, 1.2, 1, .9, .8, .7], 3: PRZ3, 4: PRZ4 };
const rv2 = v => Math.round(v * 100) / 100;
const rvAi = t => !!t && !hum(t.id) && !!(t.div || t.lg || t.foreign);   // clubes com vida financeira própria
function rvFz(t) { if (!t.fz || t.fz.y !== G.year) t.fz = { y: G.year, r: 0, d: 0, c: 0, v: 0, nc: 0, nv: 0 }; return t.fz; }
function rvPay(id, v, k) {   // premiação de competição (o seu clube recebe por fin)
  const t = T(id); if (!v || !rvOn() || EUBT || !rvAi(t) || (k && YOUTH.includes(k))) return;
  t.money = rv2(t.money + v); rvFz(t).r += v;
}
function rvPrizes(l, pz, f) { l.forEach((t, i) => rvPay(t.id, (pz[i] || 0) * (f || 1))); }
function rvGate(t) {   // bilheteria líquida da temporada: os jogos em casa do campeonato e das copas
  const n = t.div === 4 ? 12 : t.div ? 25 : 24, fill = R.clamp(.3 + t.rep * .0056, .1, .95);
  return n * (t.cap * fill * (t.price || 50) - t.cap * 20) / 1e6;
}
const rvGross = t => tvRights(t) + sponBase(t) + Math.max(0, rvGate(t));
function rvRound() {   // a cada rodada da Série A, junto com as contas do seu clube
  if (!rvOn() || EUBT) return;
  G.teams.forEach(t => {
    if (!rvAi(t)) return; const r = rvGross(t), d = payroll(t) + r * (t.money < 0 ? RVOP * .6 : RVOP), z = rvFz(t);   // no vermelho o clube corta custos
    z.r += r / 38; z.d += d / 38; t.money = Math.round((t.money + (r - d) / 38) * 1e4) / 1e4;
  });
}
// Custeio do seu clube: a mesma parte da receita que os rivais pagam. As viagens, que você já paga por jogo, são descontadas.
// G.opx = {y, c: clube, i: resultado dos jogos já contado, v: viagens já contadas, s: viagens pagas a mais, que abatem o próximo custeio}
const rvCut2 = () => RVOP * [.6, 1, 1.15][G.diff == null || G.on ? 1 : G.diff] * (me().money < 0 ? .6 : 1);
function rvCost() {
  if (!rvOn() || EUBT) return; try { blRound(); } catch (e) { NWERR.push('sócio-torcedor: ' + e.message); }
  const t = me(), L = G.ledger, inc = (L.ing || 0) + (L.soc || 0) + (L.stad || 0), vg = -(L.viag || 0); let x = G.opx;
  if (!x || x.c !== t.id || x.y !== G.year) {   // temporada nova começa do zero; save antigo ou clube novo não paga o que já passou
    const nw = !x && (inc || vg || L.tv > (tvRights(t) / 38) * 1.5), same = x ? x.c === t.id : !nw; if (nw) pushNews('Conselho aprova novo orçamento: o clube passa a pagar custeio a cada rodada (comissão técnica, centro de treinamento e impostos), como os rivais.', 'club');
    x = G.opx = { y: G.year, c: t.id, i: same ? 0 : inc, v: same ? 0 : vg, s: 0 };
  }
  const c = rvCut2() * ((t.spon.val + tvRights(t)) / 38 + Math.max(0, inc - x.i)) - (vg - x.v) - x.s; x.i = inc; x.v = vg; x.s = Math.max(0, -c);
  if (c > 0) fin('cust', -c);
}
function rvLeft(lr, hm, tr) {   // custeio previsto até o fim da temporada
  if (!rvOn()) return 0; const t = me(), a = blAvg(t), g = a == null ? 0 : a - t.cap * 20 / 1e6;
  return Math.max(0, rvCut2() * ((t.spon.val + tvRights(t)) / 38 * lr + blLeft(lr) + Math.max(0, g) * hm) - tr);
}
// ---------- quanto cada clube pede pelo jogador ----------
const RVC = new WeakMap();
function rvCut(t) {   // overall do 3º e do 11º melhor do elenco
  const s = t.squad, k = [G.year, G.ci, s.length, s[0], s[s.length - 1]].join(); let c = RVC.get(t);
  if (!c || c.k !== k) { const o = s.map(i => (P(i) || { ovr: 0 }).ovr).sort((a, b) => b - a); c = { k, a: o[2] || 0, b: o[10] || 0 }; RVC.set(t, c); }
  return c;
}
function askOf(p) {   // titular e craque custam mais; clube endividado, reserva e fim de contrato custam menos
  if (!p.club) return 0; const t = T(p.club), v = plVal(p); if (!rvOn() || !rvAi(t)) return v * 1.15;
  const c = rvCut(t); let m = p.ovr >= c.a ? 1.5 : p.ovr >= c.b ? 1.3 : 1.05;
  if (t.money < 0) m -= .25; else if (t.money > 3 * payroll(t) + 20) m += .15;
  if (p.contract <= 1) m -= .15; if (p.age <= 22 && p.pot >= p.ovr + 6) m += .2;
  return v * R.clamp(m, .85, 1.85);
}
// ---------- janela de transferências ----------
const rvBy = (a, b) => b.ovr - a.ovr || a.id - b.id;
function rvDrop(t) {   // dispensa de quem sobra (não depende da ordem do elenco)
  const c = {}, l = t.squad.map(P); l.forEach(p => { c[p.pos] = (c[p.pos] || 0) + 1; }); const ps = l.filter(p => !p.cp && !p.loan && p.bidd !== G.date).sort((a, b) => a.ovr - b.ovr || a.id - b.id);
  const w = ps.find(p => c[p.pos] > cmpOf(t)[p.pos]) || ps.find(p => c[p.pos] > (p.pos === 'GL' ? 2 : 1)); if (!w) return false; transfer(w, null, 0); G.free.push(w.id); return true;
}
function rvDeal(p, b, fee, yrs, win, d, ty) {
  const a = T(p.club); fee = rv2(fee); G.rvl = G.rvl || [];
  if (rvAi(a)) { a.money = rv2(a.money + fee); const z = rvFz(a); z.v += fee; z.nv++; }
  if (rvAi(b)) { b.money = rv2(b.money - fee); const z = rvFz(b); z.c += fee; z.nc++; }
  transfer(p, b.id, yrs, wageOf(p)); p.mvd = d;
  if (a.lg && b.lg && fee < 15 && !T(G.me).lg) return;   // entre europeus, só os grandes negócios ficam no histórico (na sala online ninguém comanda europeu)
  G.rvl.unshift([G.year, win, d, p.id, p.name, p.pos, p.age, p.ovr, a.id, b.id, fee, ty]); if (G.rvl.length > RVLOG) G.rvl.length = RVLOG;
}
// Uma passada do mercado: cada clube, em ordem sorteada, tenta reforçar a posição em que está mais fraco.
function rvMarket(pool, win, d, moved, done) {
  const ST = new Map(), by = {}; POS.forEach(q => { by[q] = []; });
  const info = t => {   // titulares por posição, média do time e receita
    let s = ST.get(t); if (s) return s; const n = {}, g = {}; FORMS[t.form].forEach(q => { n[q] = (n[q] || 0) + 1; });
    t.squad.map(P).sort(rvBy).forEach(p => { (g[p.pos] = g[p.pos] || []).push(p); }); const need = []; let sum = 0, k = 0;
    Object.keys(n).sort().forEach(q => { for (let i = 0; i < n[q]; i++) { const p = (g[q] || [])[i], o = p ? p.ovr : 40; sum += o; k++; if (i === n[q] - 1) need.push([q, o]); } });
    s = { need, g, n, avg: sum / k, gr: rvGross(t) }; ST.set(t, s); return s;
  };
  pool.forEach(t => t.squad.forEach(id => { const p = P(id); if (p && by[p.pos] && !p.loan && !p.cp && p.age <= 33 && !moved.has(p.id) && !(p.mvd && daysTo(p.mvd, d) < 300)) by[p.pos].push(p); }));
  POS.forEach(q => by[q].sort((a, b) => a.id - b.id));
  const sold = {}, ord = pool.map(t => [t, Math.random() - Math.min(1, Math.max(0, t.money) / 250)]).sort((a, b) => a[1] - b[1] || a[0].id - b[0].id).map(x => x[0]);
  for (let ps = 0; ps < (win === 'pre' ? 3 : 2); ps++) ord.forEach(b => {
    const go = (win === 'pre' ? [.85, .6, .4] : [.5, .3])[ps] * (b.div === 1 || b.lg ? 1 : b.div === 2 || b.foreign ? .7 : .35); if (Math.random() > go || tbOn(b.id)) return;
    const cash = Math.max(0, b.money - payroll(b) * .4) * .6; if (cash < .1) return;
    const B = info(b), pay = payroll(b), N = B.need.map(([q, o]) => [q, o, B.avg - o + R.f(0, 5)]).sort((x, y) => y[2] - x[2])[0], q = N[0], cur = N[1], L = by[q]; if (!L.length) return;
    let best = null, bs = 0; const off = R.rnd(0, L.length - 1), n = Math.min(L.length, 420);
    for (let i = 0; i < n; i++) {
      const p = L[(off + i) % L.length], a = T(p.club); if (a === b || p.ovr < cur + 2 || p.ovr > B.avg + 9 || moved.has(p.id) || (sold[a.id] || 0) >= 3 || a.squad.length <= (a.lite ? 14 : 18)) continue;
      const deb = a.money < 0, tit = p.ovr >= rvCut(a).b; if (b.rep < a.rep - (deb || !tit ? 16 : 3)) continue;
      const ask = askOf(p); if (ask > cash || pay + p.wage > B.gr * .5) continue;
      const s = Math.min(9, p.ovr - cur) * 2 + (p.age <= 23 ? Math.min(8, p.pot - p.ovr) * .7 : 0) - Math.max(0, p.age - 29) * 1.2 - ask / cash * 7 + 6 + R.f(0, 3); if (!best || s > bs) { best = p; bs = s; }
    }
    if (!best) return; const p = best, a = T(p.club), fee = Math.min(cash, askOf(p) * R.f(.97, 1.1)); rvDeal(p, b, fee, R.rnd(2, 4), win, d, 'transf'); moved.add(p.id); sold[a.id] = (sold[a.id] || 0) + 1; ST.delete(a); ST.delete(b);
    done.push({ ty: 'transf', p, a, b, v: fee, yrs: p.contract, ovr: p.ovr });
  });
}
function rvExport(from, eu, n, win, d, moved, done) {   // a Europa leva as joias: dinheiro novo para o clube vendedor
  const c = from.flatMap(t => t.squad.length > 20 ? t.squad.map(P) : []).filter(p => p && p.ovr >= 70 && p.age <= 27 && !p.loan && !p.cp && !moved.has(p.id) && !(p.mvd && daysTo(p.mvd, d) < 300)).map(p => [p, p.ovr + Math.max(0, p.pot - p.ovr) * .6 + R.f(0, 12)]).sort((a, b) => b[1] - a[1] || a[0].id - b[0].id);
  for (const [p] of c) {
    if (n <= 0) break; const a = T(p.club), fee = askOf(p) * R.f(1.2, 1.7), bs = eu.filter(b => b.money > fee * 1.5 && b.rep >= a.rep - 8 && !tbOn(b.id)); if (!bs.length) continue;
    const b = R.pick(bs); rvDeal(p, b, fee, R.rnd(3, 5), win, d, 'export'); moved.add(p.id); n--; done.push({ ty: 'export', p, a, b, v: fee, yrs: p.contract, ovr: p.ovr });
  }
}
function rvImport(br, eu, n, win, d, moved, done) {   // brasileiro com cofre cheio busca reforço experiente na Europa
  const L = eu.flatMap(t => t.squad.length > 20 ? t.squad.map(P) : []).filter(p => p && p.age >= 29 && p.age <= 34 && p.ovr >= 72 && p.ovr <= 83 && !p.loan && !moved.has(p.id) && !(p.mvd && daysTo(p.mvd, d) < 300) && p.ovr < rvCut(T(p.club)).a).sort((a, b) => a.id - b.id);
  const B = br.filter(t => t.div && t.money > 110 && !tbOn(t.id)).map(t => [t, t.money * R.f(.4, 1)]).sort((a, b) => b[1] - a[1] || a[0].id - b[0].id).map(x => x[0]);
  for (const b of B) {
    if (n <= 0) break; const S = {}; FORMS[b.form].forEach(q => { S[q] = (S[q] || 0) + 1; }); const sq = b.squad.map(P).sort(rvBy), cur = {}; let sum = 0;
    Object.keys(S).sort().forEach(q => { const l = sq.filter(p => p.pos === q).slice(0, S[q]); cur[q] = l.length < S[q] ? 40 : l[l.length - 1].ovr; sum += l.reduce((x, p) => x + p.ovr, 0); }); const avg = sum / 11, cash = b.money * .5, pay = payroll(b), gr = rvGross(b);
    const c = L.filter(p => cur[p.pos] != null && !moved.has(p.id) && p.ovr >= cur[p.pos] + 3 && p.ovr <= avg + 9 && askOf(p) * 1.2 <= cash && pay + p.wage <= gr * .5).map(p => [p, (p.ovr - cur[p.pos]) * 1.5 - (p.age - 29) * 1.5 + R.f(0, 5)]).sort((x, y) => y[1] - x[1] || x[0].id - y[0].id)[0]; if (!c) continue;
    const p = c[0], a = T(p.club), fee = Math.min(cash, askOf(p) * R.f(1.05, 1.2)); rvDeal(p, b, fee, R.rnd(2, 3), win, d, 'import'); moved.add(p.id); n--; done.push({ ty: 'transf', p, a, b, v: fee, yrs: p.contract, ovr: p.ovr });
  }
}
function rvWindow(win, d) {
  const br = G.teams.filter(t => !t.ext && rvAi(t)), eu = G.teams.filter(t => t.lg && rvAi(t)), moved = new Set(), done = [], doneE = [];
  rvExport(br, eu.filter(t => t.rep >= 65), win === 'pre' ? 4 : 5, win, d, moved, done);
  rvImport(br, eu, win === 'pre' ? 5 : 4, win, d, moved, done);
  rvMarket(br, win, d, moved, done); rvMarket(eu, win, d, moved, doneE);
  br.concat(eu).forEach(t => {   // acerta os elencos: garotos do clube cobrem os buracos e o excedente fica livre
    const cm = cmpOf(t), full = Object.values(cm).reduce((a, b) => a + b, 0), c = {}; t.squad.forEach(i => { c[P(i).pos] = (c[P(i).pos] || 0) + 1; });
    for (const q in cm) while ((c[q] || 0) < cm[q] && (t.squad.length < full - 1 || (c[q] || 0) < (q === 'GL' ? 2 : 1))) { t.squad.push(mkPlayer(q, Math.max(36, bov(t) + R.rnd(-9, 0)), R.rnd(18, 24), t.id, { name: nameFor(t) }).id); c[q] = (c[q] || 0) + 1; }
    while (t.squad.length > (t.lite ? 18 : 28)) if (!rvDrop(t)) break;
  });
  const pl = T(G.me).lg, mx = pl ? doneE.concat(done).filter(x => x.a.lg === pl || x.b.lg === pl) : done; if (!mx.length) return;   // notícias: só a tela muda conforme o seu clube
  const S = mx.slice().sort((x, y) => y.v - x.v || x.p.id - y.p.id), dv = T(G.me).div, cl = x => dv && (x.a.div === dv || x.b.div === dv), top = S.slice(0, win === 'pre' ? 4 : 3), own = S.filter(x => cl(x) && !top.includes(x)).slice(0, 3);
  top.concat(own).forEach(x => nwNow(x.ty, { P: x.p.name, pos: NPOS[x.p.pos], age: x.p.age, A: tmv(x.a), B: tmv(x.b), fee: money(x.v), end: String(G.year + x.yrs) }, 'mercado', [x.a.id, x.b.id], 0, d));
  const L = S.slice(0, 5); nwNow(win === 'pre' ? 'window_pre' : 'window_mid', { list: L.map(x => x.p.name + ' (' + x.a.name + ' para ' + x.b.name + ', ' + money(x.v) + ')').join('; ') }, 'mercado', L.slice(0, 3).map(x => x.b.id), 0, d);
}
// ---------- fim de temporada: o que sobra vira estrutura ----------
function rvSeason() {
  if (!rvOn()) return;
  G.teams.forEach(t => {
    if (!rvAi(t)) return; const alvo = startMoney(t.rep) * (t.lg ? .9 : 1.1) + 5, ex = Math.max(0, t.money - alvo) * .6; t.est = Math.max(0, (t.est || 0) * .75);
    if (ex > 0) { t.money = rv2(t.money - ex); rvFz(t).d += ex; t.est = Math.min(10, t.est + ex / (t.rep * .55)); }   // clube maior precisa de mais dinheiro para o mesmo salto
  });
}
const rvYb = t => rvOn() && rvAi(t) ? Math.round((t.est || 0) * .5) : 0;   // reforço no overall e no potencial dos jovens que sobem
// ---------- propostas pelos seus jogadores ----------
function rvOffer(p, me) {   // só quem tem dinheiro e ganharia com o jogador faz proposta; devolve [clube, valor] ou null
  const v = plVal(p), min = v * (p.listed ? .85 : 1.1);
  const L = G.teams.filter(t => rvAi(t) && !outMkt(t) && t.rep >= me.rep - (p.listed ? 40 : 15) && t.money * .6 >= min && !tbOn(t.id)); if (!L.length) return null;
  const S = L.map(t => { const o = t.squad.map(P).filter(q => q && q.pos === p.pos).sort(rvBy)[0]; return [t, p.ovr - (o ? o.ovr : 40)]; }).filter(x => x[1] >= (p.listed ? -4 : 0)); if (!S.length) return null;
  const [b, g] = R.pick(S.sort((x, y) => y[1] - x[1] || x[0].id - y[0].id).slice(0, 8)); return [b, rv2(Math.min(b.money * .6, v * (p.listed ? R.f(.9, 1.25) : R.f(1.15, 1.5) + Math.min(.3, Math.max(0, g) * .03))))];
}
// ---------- telas ----------
function rvDealRow(x) {
  const [, , d, id, nm, pos, age, o, a, b, fee, ty] = x, on = P(id);
  return `<div class="rowb" ${on ? `data-a="player" data-id="${id}"` : 'style="cursor:default"'}><div class="cl" style="gap:3px">${cr(a, 24)}<span class="mu">›</span>${cr(b, 24)}</div><div class="g"><b>${nm}</b> <small>${pos} • ${age} anos</small><div><small>${T(a).name} para ${T(b).name}${ty === 'export' || ty === 'import' ? ' ✈️' : ''} • ${fd(d).slice(0, 5)}</small></div></div><b class="gold" style="font-size:13px;white-space:nowrap">${money(fee)}</b>${ov(o)}</div>`;
}
function rvPanel() {
  const m = me(), u = ui(), f = u.sub.rvf === 'all' ? 'all' : 'div', key = lkey(m), mine = t => lkey(t) === key, l = (G.div[key] || []).map(T).filter(Boolean).sort((a, b) => b.money - a.money);
  const L = G.ledger || {}, sh = v => money(v).replace('R$', ''), val = t => t.id === m.id ? [-(L.comp || 0), L.vend || 0] : hum(t.id) ? null : t.fz && t.fz.y === G.year ? [t.fz.c, t.fz.v] : [0, 0];
  const tb = panelNP('Dinheiro dos clubes da sua divisão', '💰', `<table class="tbl"><tr><th class="pcx">#</th><th class="l">Clube</th><th>Caixa</th><th>Comprou</th><th>Vendeu</th><th>Força</th></tr>${l.map((t, i) => { const v = val(t); return `<tr class="${t.id === m.id ? 'me' : ''}" data-a="club" data-id="${t.id}"><td class="pcx">${i + 1}</td><td class="l"><div class="cl">${crest(t, 22)}<span>${t.name}</span></div></td><td class="${t.money < 0 ? 'red' : ''}">${hum(t.id) && t.id !== m.id ? '—' : sh(t.money)}</td><td>${v && v[0] ? sh(v[0]) : '—'}</td><td>${v && v[1] ? sh(v[1]) : '—'}</td><td>${ov(teamOvr(t))}</td></tr>`; }).join('')}</table><div class="pb mu" style="font-size:12px">Valores em reais. Compras e vendas desta temporada. Clube com o cofre cheio pede mais pelos titulares; reserva e jogador em fim de contrato saem mais barato.</div>`);
  const all = G.rvl || [], ls = all.filter(x => f === 'all' || mine(T(x[8])) || mine(T(x[9]))).slice(0, 40);
  const chips = `<div class="subs" style="padding:8px 10px 2px"><div class="chip ${f === 'div' ? 'on' : ''}" data-a="sub" data-k="rvf" data-v="div">Sua divisão</div><div class="chip ${f === 'all' ? 'on' : ''}" data-a="sub" data-k="rvf" data-v="all">Todos os clubes</div></div>`;
  return tb + panelNP('Últimos negócios dos rivais', '🔁', chips + (ls.map(rvDealRow).join('') || '<div class="pb mu">Nenhum negócio ainda. Os rivais contratam na abertura da temporada e na janela do meio do ano.</div>'));
}
function rvClub(t) {   // quadro de finanças na ficha do clube
  if (!rvOn() || !rvAi(t)) return ''; const z = t.fz && t.fz.y === G.year ? t.fz : { c: 0, v: 0, nc: 0, nv: 0 };
  return `<div class="lab">Finanças</div><div class="grid2" style="margin-bottom:8px"><div class="tile"><b class="${t.money < 0 ? 'red' : 'gold'}">${money(t.money)}</b><span>Caixa</span></div><div class="tile"><b>${money(payroll(t))}</b><span>Folha/ano</span></div><div class="tile"><b>${z.nc ? money(z.c) : '—'}</b><span>Comprou (${z.nc})</span></div><div class="tile"><b>${z.nv ? money(z.v) : '—'}</b><span>Vendeu (${z.nv})</span></div></div>`;
}

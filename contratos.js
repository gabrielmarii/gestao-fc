// ===================== CONTRATOS E MULTA RESCISÓRIA =====================
// Cada jogador do seu clube tem uma multa fixada na assinatura. O valor dele muda com a idade e o overall, a multa não: quando ela fica barata,
// um rival com dinheiro pode pagar e levar, sem pedir licença. O rival avisa antes; nesse prazo dá para renovar com multa maior, vender logo ou esperar.
// Vale só na carreira (mrOn). Na temporada online e nos outros modos a renovação continua como era.
// p.mr = multa (R$ mi), p.mrd = data da última assinatura, p.mrk = peso da multa no salário atual.
// G.mrs = { y: ano, n: multas pagas no ano, l: data da última investida, t: investida em curso { p, b: clube, d: início, due: prazo, fee, w: vontade de sair }, ev: aviso a mostrar, cd: { jogador: data em que volta a negociar } }
const mrOn = () => rvOn() && !G.on && !G.av && !G.hy;
const MRL = [['Baixa', 1.6, .92], ['Padrão', 2.5, 1], ['Alta', 4, 1.15], ['Blindada', 7, 1.35]];   // [nome, vezes o valor, peso no salário]
const MRX = 1.9;         // até quantas vezes o valor um rival aceita pagar de multa
const MRFREE = 90;       // dias depois da assinatura sem investida e sem nova negociação
const MRMAX = 2, MRGAP = 40, MRDAYS = 10;   // investidas por temporada, dias entre elas e prazo do aviso
const mrDate = () => { const ev = G.cal && G.cal[G.ci]; return ev && ev.date > G.date ? ev.date : G.date; };
function mrS() { const s = G.mrs = G.mrs || { y: G.year, n: 0 }; if (s.y !== G.year) { s.y = G.year; s.n = 0; } s.cd = s.cd || {}; return s; }
const mrVal = p => p.age <= 23 && p.pot > p.ovr ? plVal(Object.assign({}, p, { ovr: (p.ovr + p.pot) / 2 })) : plVal(p);   // promessa vale pelo que pode virar
const mrRd = v => v >= 10 ? Math.round(v) : Math.round(v * 10) / 10 || .1;
const mrFull = p => p.mr || (p.mr = mrRd(mrVal(p) * MRL[1][1]));   // jogador de save antigo, da base ou recém-chegado: multa padrão
const mrNow = p => mrFull(p) * (p.contract <= 1 ? .6 : 1);           // no último ano de contrato a multa cai
const mrX = p => mrNow(p) / mrVal(p);
const mrNew = p => p.mrd && daysTo(p.mrd, G.date) < MRFREE;
const mrEnd = c => G.year + Math.max(1, c) - 1;                       // contrato de 1 ano acaba no fim desta temporada
const mrPlayers = () => me().squad.map(P).filter(p => p && !p.loan);
// ---------- quem pode pagar ----------
let MRC = null;
function mrRiv() {   // clubes com vida financeira própria e o melhor deles em cada posição
  const k = [G.me, G.year, G.ci].join(); if (MRC && MRC.g === G && MRC.k === k) return MRC.l;
  const m = me(), l = G.teams.filter(t => rvAi(t) && (!t.ext || t.lg) && t.id !== m.id && t.rep >= m.rep - 6 && t.money > 1 && !tbOn(t.id)).map(t => { const b = {}; t.squad.forEach(i => { const p = P(i); if (p && !(b[p.pos] >= p.ovr)) b[p.pos] = p.ovr; }); return { t, b }; });
  MRC = { g: G, k, l }; return l;
}
function mrSuit(p) {   // rivais que têm o dinheiro da multa e onde ele brigaria pela vaga
  if (p.cp || p.loan || p.inj >= 8 || p.age > 33 || mrNew(p) || mrX(p) > MRX) return []; const f = mrNow(p);
  return mrRiv().filter(x => x.t.money * .65 >= f && p.ovr >= (x.b[p.pos] || 40) - 1 && p.ovr <= (x.b[p.pos] || 40) + 14).map(x => x.t);
}
const mrKey = p => p.ovr >= rvCut(me()).b;   // só quem está entre os 11 melhores do elenco atrai investida
function mrRisk(p) {   // [nível 0 a 3, texto]
  const t = mrS().t; if (t && t.p === p.id) return [3, 'Investida em curso']; if (p.cp) return [0, 'Intocável']; if (mrNew(p)) return [0, 'Protegido'];
  const n = mrKey(p) ? mrSuit(p).length : 0; return !n ? [0, 'Seguro'] : mrX(p) < 1.55 ? [2, 'Risco alto'] : [1, 'Risco médio'];
}
const mrTag = p => { const r = mrRisk(p); return `<span class="badge mrt r${r[0]}">${r[1]}</span>`; };
function mrWill(p, b) {   // chance de o jogador aceitar a mudança
  const m = me(), mo = G.morale == null ? 60 : G.morale; return R.clamp(.5 + (b.rep - m.rep) * .02 + (b.lg && !m.lg ? .12 : 0) - (mo - 60) * .005 - (p.age >= 31 ? .08 : 0), .15, .92);
}
const mrWt = w => w >= .65 ? 'quer ir' : w >= .4 ? 'está em dúvida' : 'prefere ficar';
// ---------- investida ----------
const mrFew = p => { const s = me().squad; return s.length <= 16 || (p.pos === 'GL' && s.filter(i => P(i).pos === 'GL').length <= 2); };
function mrTick() {
  if (!mrOn() || G.fired) return; const s = mrS(), d = mrDate(), ev = G.cal[G.ci]; if (s.t) { mrDue(s, d); return; }
  if (!mainL(ev) || s.n >= MRMAX || !jurOpen() || (s.l && daysTo(s.l, d) < MRGAP)) return;
  if (Math.random() > [.07, .12, .17][G.diff == null ? 1 : G.diff]) return;
  const c = mrPlayers().filter(p => mrKey(p) && !mrFew(p)).map(p => [p, mrSuit(p)]).filter(x => x[1].length).map(x => [x[0], x[1], (x[0].ovr - 50) * (2.2 - mrX(x[0])) * R.f(.6, 1.4)]).sort((a, b) => b[2] - a[2])[0]; if (!c) return;
  const p = c[0], b = R.pick(c[1].sort((x, y) => y.rep - x.rep || x.id - y.id).slice(0, 5)), fee = rv2(mrNow(p));
  s.t = { p: p.id, b: b.id, d, due: addDays(d, MRDAYS), fee, w: mrWill(p, b) }; s.l = d; s.ev = { k: 'warn' };
  pushNews(b.name + ' prepara o pagamento da multa de ' + p.name + ' (' + money(fee) + '). Prazo: ' + fd(s.t.due) + '.', 'market');
  mrNw('umr_w', p, b, fee, d);
}
function mrNw(ty, p, b, fee, d) { try { nwNow(ty, { A: tmv(me()), B: tmv(b), P: p.name, pos: NPOS[p.pos], age: p.age, fee: money(fee), $x: { pl: p.id } }, 'mercado', [G.me, b.id], 1, d); } catch (e) { NWERR.push('multa: ' + e.message); } }
function mrStop(k, x) { const s = mrS(), t = s.t; s.t = null; s.ev = Object.assign({ k, p: t.p, b: t.b, fee: t.fee }, x); }
function mrDue(s, d) {
  const t = s.t, p = P(t.p), b = T(t.b); if (!p || p.club !== G.me || p.loan) { s.t = null; return; } if (d < t.due) return;
  const fee = mrNow(p); if (fee > t.fee * 1.02 || b.money * .75 < fee || mrFew(p)) { mrQuit(p, b); return; }
  if (Math.random() < t.w) mrPay(p, b, d); else { mrStop('stay'); pushNews(p.name + ' recusou ' + tmv(b).o + ' e decidiu ficar.', 'market'); mrNw('umr_s', p, b, t.fee, d); }
}
function mrQuit(p, b) { mrStop('quit'); pushNews(tmv(b).O + ' desistiu de pagar a multa de ' + p.name + '.', 'market'); }
function mrPay(p, b, d) {
  const s = mrS(), m = me(), fee = rv2(mrNow(p)), x = { nm: p.name, pos: p.pos, ovr: p.ovr }; mrStop('gone', x); s.ev.fee = fee; s.n++;
  fin('vend', fee); b.money = rv2(b.money - fee); if (rvAi(b)) { const z = rvFz(b); z.c += fee; z.nc++; } const inL = m.lineup && m.lineup.includes(p.id);
  transfer(p, b.id, R.rnd(3, 4), Math.max(p.wage, wageOf(p) * 1.2)); p.mvd = d; G.offers = G.offers.filter(o => o.pid !== p.id); if (inL) m.lineup = autoLineup(m, m.form);
  G.board.fans = R.clamp(G.board.fans - 4, 0, 100); moraleAdd(-3); pushNews(tmv(b).O + ' pagou a multa de ' + money(fee) + ' e levou ' + p.name + '.', 'market'); mrNw('umr_g', p, b, fee, d);
}
// ---------- renovação ----------
const mrStar = p => p.ovr > teamOvr(me()) + 8 ? 1.25 : 1;
function mrYears(p) { const a = Math.max(2, p.contract), l = [2, 3, 4, 5].filter(y => y >= a && p.age + y <= 40); return l.length ? l : [Math.min(5, a)]; }
function mrAsk(p, y, i) {   // salário pedido: promessa cobra por vínculo longo, veterano cobra por vínculo curto, multa alta custa mais
  const th = mrS().t, b = Math.max(p.wage / (p.mrk || 1) * (p.age >= 32 ? .9 : 1), wageOf(p) * 1.1 * mrStar(p));
  const f = p.age <= 23 && p.pot >= p.ovr + 5 ? 1 + Math.max(0, y - 3) * .06 : p.age >= 30 ? (y <= 2 ? 1.08 : y >= 4 ? .94 : 1) : 1;
  return Math.max(.04, b * f * MRL[i][2] * (th && th.p === p.id ? 1.1 : 1));
}
const mrMin = p => .87 + (Math.imul(p.id * 31 + G.year, 2654435761) >>> 0) / 4294967296 * .1;   // até onde ele cede: de 87% a 97% do pedido
let MRN = null;   // conversa aberta { p, y, i, k: % do pedido, l: luvas (parte do salário anual), n: tentativas, m: resposta }
const mrWage = n => { const v = mrAsk(P(n.p), n.y, n.i) * n.k; return v >= 1 ? Math.round(v * 100) / 100 : Math.round(v * 1000) / 1000; };
function mrNo(p) {
  if (!p || p.club !== G.me || p.loan) return 'Este jogador não tem contrato com o seu clube.'; const th = mrS().t;
  if (mrNew(p) && !(p.contract <= 1)) return p.name + ' assinou há pouco tempo. Nova conversa a partir de ' + fd(addDays(p.mrd, MRFREE)) + '.';
  const c = mrS().cd[p.id]; if (c && c > G.date && !(th && th.p === p.id && !th.no)) return p.name + ' encerrou a conversa e só volta a negociar em ' + fd(c) + '.'; return '';
}
function mrOpen(id) {
  const p = P(id), no = mrNo(p); if (no) { alert2(no); return; } const ys = mrYears(p), th = mrS().t;
  if (!MRN || MRN.p !== id || MRN.g !== G) MRN = { g: G, p: id, y: ys.includes(3) ? 3 : ys[0], i: th && th.p === id ? 2 : 1, k: 1, l: 0, n: 3, m: '' }; mrDraw();
}
function mrDraw() {
  const n = MRN, p = P(n.p), w = mrWage(n), ch = (a, v, on, t, s) => `<div class="chip ${on ? 'on' : ''}" role="button" tabindex="0" data-a="${a}" data-v="${v}">${t}${s ? `<small>${s}</small>` : ''}</div>`, th = mrS().t, mul = mrRd(mrVal(p) * MRL[n.i][1]), lv = w * n.l;
  const bk = $('#modal .sheet'), y = bk ? bk.scrollTop : 0;
  openModal(`${X()}<div class="cl">${ftFace(p, 64)}<div><h3>${p.name}</h3><div class="mu">${POSN[p.pos]} • ${p.age} anos • overall ${p.ovr}</div></div></div>
  ${th && th.p === p.id && !n.m ? `<div class="msg err">${tmv(T(th.b)).O} paga a multa de ${money(th.fee)} em ${fd(th.due)} se nada mudar.</div>` : ''}
  <table class="tbl mrc"><tr><th class="l"></th><th>Hoje</th><th>Proposta</th></tr><tr><td class="l">Contrato até</td><td>${mrEnd(p.contract)}</td><td><b>${mrEnd(n.y)}</b></td></tr><tr><td class="l">Salário por ano</td><td>${money(p.wage)}</td><td><b>${money(w)}</b></td></tr><tr><td class="l">Multa</td><td>${money(mrNow(p))}</td><td><b class="${mul < mrNow(p) ? 'red' : 'neon'}">${money(mul)}</b></td></tr></table>
  <div class="mrg"><div><div class="lab">Contrato até</div><div class="mrr">${mrYears(p).map(v => ch('mry', v, n.y === v, mrEnd(v))).join('')}</div></div>
  <div><div class="lab">Multa rescisória</div><div class="mrr">${MRL.map((x, i) => ch('mri', i, n.i === i, x[0], money(mrRd(mrVal(p) * x[1])))).join('')}</div><div class="mu mrh">Multa maior afasta os rivais, mas o jogador cobra mais salário.</div></div></div>
  ${n.m ? `<div class="msg err">${n.m}</div>` : ''}<div class="mrg"><div><div class="lab">Salário • ele pede <b class="gold">${money(mrAsk(p, n.y, n.i))}</b></div><div class="mrs"><button class="btn sm ghost" data-a="mrk" data-v="-1" aria-label="Oferecer menos" ${n.k <= .7 ? 'disabled' : ''}>−</button><div><b>${money(w)}/ano</b><small>${Math.round(n.k * 100)}% do pedido</small></div><button class="btn sm ghost" data-a="mrk" data-v="1" aria-label="Oferecer mais" ${n.k >= 1.2 ? 'disabled' : ''}>+</button></div></div>
  <div><div class="lab">Luvas, pagas agora</div><div class="mrr">${[[0, 'Sem luvas'], [.25], [.5], [1]].map(([v, t]) => ch('mrl', v, n.l === v, t || money(w * v))).join('')}</div></div></div>
  <div class="sp"></div><button class="btn gold" style="width:100%" data-a="mrgo">Fazer proposta${lv ? ' (' + money(lv) + ' de luvas)' : ''}</button><div class="mu mrh" style="text-align:center">${n.n === 3 ? 'Ele ouve até 3 propostas.' : n.n === 1 ? 'Última tentativa.' : 'Restam ' + n.n + ' tentativas.'} Caixa: ${money(me().money)}</div>`);
  const s = $('#modal .sheet'); if (s) s.scrollTop = y;
}
function mrSign(p, y, i, w, lv) {
  const bd = p.bidd, s = mrS(), th = s.t && s.t.p === p.id ? s.t : null; renew(p.id, y); p.bidd = bd;   // ele já estava registrado: renovar não tira do próximo jogo
  p.wage = w; p.mr = mrRd(mrVal(p) * MRL[i][1]); p.mrk = MRL[i][2]; p.mrd = G.date; p.listed = false; if (lv) fin('sal', -lv); delete s.cd[p.id]; MRN = null; G.offers = G.offers.filter(o => o.pid !== p.id);
  if (th && mrNow(p) > th.fee * 1.02) { const b = T(th.b); s.t = null; pushNews(tmv(b).O + ' desistiu de ' + p.name + ' depois da renovação.', 'market'); return b; } return null;
}
function mrGo() {
  const n = MRN, p = n && P(n.p); if (!p || n.g !== G || mrNo(p)) { closeModal(); return; } const w = mrWage(n), lv = w * n.l; if (lv > me().money) { n.m = 'O caixa não cobre essas luvas.'; mrDraw(); return; }
  const r = (w + lv / n.y * 1.15) / mrAsk(p, n.y, n.i), f = mrMin(p), th = mrS().t;
  if (r >= Math.min(1, f) - 1e-3) {
    const b = mrSign(p, n.y, n.i, w, lv); save();
    openModal(`${X()}<h3>✍️ ${p.name} renovou</h3><div class="msg ok">Contrato até ${mrEnd(p.contract)}, com multa de <b>${money(p.mr)}</b>.${b ? ` ${tmv(b).O} desistiu do negócio.` : th && th.p === p.id ? ` A multa nova não supera a oferta: ${tmv(T(th.b)).o} continua no negócio.` : ''}</div><div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`); return;
  }
  n.n--; if (n.n <= 0) {
    const s = mrS(); s.cd[p.id] = addDays(G.date, 30); if (s.t && s.t.p === p.id) s.t.no = 1; MRN = null; save();
    openModal(`${X()}<h3>Conversa encerrada</h3><div class="msg err">${p.name} não aceitou nenhuma proposta e só volta a negociar em ${fd(s.cd[p.id])}.</div><div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`); return;
  }
  n.m = f - r < .04 ? 'Está perto. Falta pouco para ele aceitar.' : f - r < .12 ? 'Ele achou pouco. Aumente o salário ou as luvas.' : 'Ele se ofendeu com o valor.'; mrDraw();
}
// ---------- telas ----------
function mrModal() {   // aviso depois da rodada (chamado por playDay)
  const s = mrS(), e = s.ev; s.ev = null; if (!e) return;
  if (e.k === 'warn') { mrWarn(); return; }
  const p = P(e.p), b = T(e.b); if (!b || (!p && e.k !== 'gone')) return; const ok = `<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`;
  if (e.k === 'gone') openModal(`${X()}<h3>${e.nm} foi embora</h3><div class="cl" style="margin:10px 0">${crest(b, 52)}<div>${tmv(b).O} pagou a multa de <b class="gold">${money(e.fee)}</b> e levou o seu ${NPOS[e.pos]}. O dinheiro já está no caixa.</div></div><div class="mu">A torcida e o vestiário sentiram a saída.</div><div class="sp"></div><button class="btn gold" style="width:100%" data-a="mrsub" data-v="${e.pos}" data-o="${e.ovr}">Procurar substituto</button>${ok}`);
  else openModal(`${X()}<h3>${p.name} fica</h3><div class="msg ok">${e.k === 'stay' ? `Ele recusou ${tmv(b).o} e segue no clube. Vale renovar com multa maior antes da próxima investida.` : `${tmv(b).O} desistiu de pagar a multa.`}</div>${e.k === 'stay' && !mrNo(p) ? `<div class="sp"></div><button class="btn gold" style="width:100%" data-a="renewui" data-id="${p.id}">✍️ Renovar agora</button>` : ''}${ok}`);
}
function mrWarn() {
  const t = mrS().t; if (!t) return; const p = P(t.p), b = T(t.b), no = mrNo(p);
  openModal(`${X()}<h3>🚨 Querem levar ${p.name}</h3><div class="mrw">${ftFace(p, 78)}<b aria-hidden="true">›</b>${crest(b, 66)}</div><div class="msg err">${tmv(b).O} vai pagar a multa de <b>${money(t.fee)}</b> em <b>${fd(t.due)}</b>. Multa paga, você não pode impedir a saída.</div>
  <div class="grid3" style="margin:10px 0"><div class="tile"><b>${ov(p.ovr)}</b><span>Overall</span></div><div class="tile"><b style="font-size:16px">${money(plVal(p))}</b><span>Valor</span></div><div class="tile"><b style="font-size:16px">${mrEnd(p.contract)}</b><span>Contrato até</span></div></div><div class="mu">${p.name} ${mrWt(t.w)}. Renove com uma multa acima de ${money(t.fee)} e ${tmv(b).o} desiste.</div><div class="sp"></div>
  ${no ? `<div class="msg">${no}</div>` : `<button class="btn gold" style="width:100%" data-a="renewui" data-id="${p.id}">✍️ Renovar com multa maior</button><div class="sp"></div>`}<div class="grid2"><button class="btn ghost" data-a="mrsell">Vender já</button><button class="btn ghost" data-a="close">Esperar</button></div>`);
}
function mrBox(p) {   // ficha do jogador do seu clube
  if (!mrOn() || p.club !== G.me || p.loan) return ''; const x = mrX(p), r = mrRisk(p);
  return `<div class="lab">Contrato e multa</div><div class="mrb"><div><b>${money(mrNow(p))}</b> ${mrTag(p)}</div><small>Contrato até ${mrEnd(p.contract)}. A multa é ${x.toFixed(1).replace('.', ',')} vezes o valor dele${p.contract <= 1 ? ' e caiu porque este é o último ano' : ''}.${r[0] === 1 || r[0] === 2 ? ' Há rivais com dinheiro para pagar.' : ''}</small></div>`;
}
function mrPanel() {
  const s = mrS(), t = s.t, L = mrPlayers().map(p => [p, mrRisk(p)]), f = ['risk', 'end'].includes(ui().sub.mrf) ? ui().sub.mrf : 'all', nr = L.filter(x => x[1][0]).length, ne = L.filter(x => x[0].contract <= 1).length;
  const l = L.filter(x => f === 'all' || (f === 'risk' ? x[1][0] : x[0].contract <= 1)).sort((a, b) => b[1][0] - a[1][0] || b[0].ovr - a[0].ovr);
  const top = t && P(t.p) ? panel('Investida em curso', '🚨', `<div class="cl">${ftFace(P(t.p), 52)}${crest(T(t.b), 40)}<div style="flex:1;min-width:0"><b>${P(t.p).name}</b><div class="mu">${tmv(T(t.b)).O} paga ${money(t.fee)} em ${fd(t.due)}.</div></div></div><button class="btn sm gold" style="width:100%;margin-top:10px" data-a="mrwarn">Resolver</button>`) : '';
  return top + panelNP('Contratos', '✍️', `<div class="mrr" style="padding:8px 10px 4px">${[['all', 'Todos (' + L.length + ')'], ['risk', 'Em risco (' + nr + ')'], ['end', 'Acabam em ' + G.year + ' (' + ne + ')']].map(([k, n]) => `<div class="chip ${f === k ? 'on' : ''}" data-a="sub" data-k="mrf" data-v="${k}">${n}</div>`).join('')}</div>`
    + (l.map(([p]) => `<div class="rowb" data-a="player" data-id="${p.id}">${ftFace(p, 38)}<div class="g"><b>${p.name}</b> <small>${p.pos} • ${p.age} anos</small><div><small>Até <b class="${p.contract <= 1 ? 'red' : ''}">${mrEnd(p.contract)}</b> • ${money(p.wage)}/ano • multa ${money(mrNow(p))}</small></div><div>${mrTag(p)}</div></div>${ov(p.ovr)}${mrNo(p) ? '' : `<button class="btn sm" data-a="renewui" data-id="${p.id}">Renovar</button>`}</div>`).join('') || `<div class="pb mu">${f === 'risk' ? 'Nenhum titular em risco agora.' : 'Nenhum contrato acaba nesta temporada.'}</div>`)
    + `<div class="pb mu" style="font-size:12px">A multa é fixada na assinatura. Se o jogador se valoriza, ela fica barata e um rival pode pagar. No último ano de contrato ela cai para 60%. Quem acabou de assinar fica protegido por ${MRFREE} dias.</div>`);
}
// ---------- ligações com o resto do jogo ----------
{
  const m = marketTick; marketTick = function () { m(); try { mrTick(); } catch (e) { NWERR.push('multa: ' + e.message); } };
  const t = transfer; transfer = function (p, to, y, w) { t(p, to, y, w); if (!mrOn()) return; delete p.mr; delete p.mrk; delete p.mrd; if (to === G.me) { mrFull(p); p.mrd = G.date; } };
  const j = jobAccept; jobAccept = function (...a) { const c = G.me, r = j.apply(this, a); if (G && G.me !== c && G.mrs) { G.mrs.t = null; G.mrs.ev = null; MRN = null; } return r; };
  const r = A.renewui; A.renewui = function (d, e, x) { if (mrOn()) mrOpen(+d.id); else r.call(A, d, e, x); };
  Object.assign(NWTP, {
    umr_w: [['bq', '{B.O} quer pagar a multa de {P}', 'O clube prepara o depósito de {fee} para tirar o {pos} {A.d}. Com a multa paga, a diretoria não pode impedir a saída.'], ['apf', '{A.O} corre para segurar {P}', '{B.O} avisou que vai pagar os {fee} da multa. A saída é renovar com um valor maior antes do prazo.']],
    umr_g: [['bq', '{B.O} paga a multa e leva {P}', 'O depósito de {fee} encerrou o contrato do {pos} de {age} anos com {A.o}. A torcida lamentou a saída.'], ['rf', '{P} deixa {A.o} por {fee}', 'O valor da multa foi pago à vista {B.p}. {A.O} agora procura um substituto.']],
    umr_s: [['rf', '{P} diz não e fica', '{B.O} estava pronto para pagar {fee}, mas o {pos} preferiu seguir {A.e}.']]
  }); _tc('tra', 'umr_g umr_s'); _tc('mer', 'umr_w'); ['umr_w', 'umr_g'].forEach(k => NWNOT.add(k)); NWHB.umr_w = 7; NWHB.umr_g = 9;
  Object.assign(A, {
    mry(d) { MRN.y = +d.v; MRN.m = ''; mrDraw(); }, mri(d) { MRN.i = +d.v; MRN.m = ''; mrDraw(); }, mrl(d) { MRN.l = +d.v; MRN.m = ''; mrDraw(); },
    mrk(d) { MRN.k = R.clamp(Math.round((MRN.k + d.v * .05) * 100) / 100, .7, 1.2); MRN.m = ''; mrDraw(); }, mrgo() { mrGo(); }, mrwarn() { mrWarn(); },
    mrsell() { const t = mrS().t, p = t && P(t.p); if (!p) { closeModal(); return; } if (mrFew(p)) { alert2('Seu elenco está curto demais para liberar um jogador agora.'); return; } if (T(t.b).money < mrNow(p)) { mrQuit(p, T(t.b)); mrModal(); return; } mrPay(p, T(t.b), G.date); save(); mrModal(); },
    mrsub(d) { const u = ui(); u.page = 'squad'; u.sub.squad = 'market'; u.sub.mkv = 'pl'; Object.assign(u.mk, { q: '', g: POSG[d.v], src: 'cash', sort: 'ovr', age: 40, ovr: 0 }); closeModal(); }
  });
  const s = document.createElement('style'); s.textContent = `.mrr{display:flex;flex-wrap:wrap;gap:6px}.mrr .chip{flex:1 1 auto;min-height:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;white-space:nowrap}.mrr .chip{line-height:1.25}.mrr .chip:has(small){min-height:50px}.mrc td{padding-top:7px;padding-bottom:7px}.mrr .chip small{display:block;font-size:11px;color:inherit;opacity:.85}
.mrs{display:grid;grid-template-columns:52px 1fr 52px;gap:8px;align-items:center;text-align:center}.mrs b{display:block;font-size:18px}.mrs small,.mrb small{color:var(--tx2);font-size:12.5px}.mrs .btn{font-size:22px;min-height:44px}.mrs .btn:disabled{opacity:.4}
@media(min-width:700px){.mrg{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}.mrg .mrr .chip{flex:1 1 40%}.mrg .mrh{display:none}}.mrh{font-size:12px;margin-top:6px}.mrc{margin:10px 0 2px}.mrb b{font-size:19px;color:var(--go)}.mrw{display:flex;align-items:center;justify-content:center;gap:16px;margin:12px 0}.mrw>b{font-size:34px;color:var(--da)}
.badge.mrt{border:1px solid var(--okb);background:var(--oks);color:var(--ok)}.badge.mrt.r1{border-color:var(--gob);background:var(--gos);color:var(--go)}.badge.mrt.r2,.badge.mrt.r3{border-color:var(--dab);background:var(--das);color:var(--da)}`; document.head.appendChild(s);
}

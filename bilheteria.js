/* Gestão FC: preço dos ingressos por setor e sócio-torcedor (Gestão › Estádio e sócios).
   Decisões ficam no clube, em t.bl = { p: [popular, arquibancada, camarote], g: acréscimo em jogo grande, pr: data do jogo em promoção, f: mensalidade, d: desconto do sócio }.
   O objeto é sempre trocado inteiro (blSet), nunca alterado por dentro: no online ele vai no cartão da rodada (ONTK) e entra no cálculo do público dos dois lados.
   O que evolui sozinho (número de sócios, campanha, memória da torcida) é pessoal e fica em G.bls (ONMY).
   t.price continua existindo e é o preço médio, usado nas contas dos clubes da máquina e nas estimativas.
   Preço justo de cada setor depende da popularidade: r = preço / (fator do setor × blF(t)); 0,45 a 0,7 é justo, acima de 0,9 é abusivo. */
'use strict';

const BLS = [   // sh: parte do estádio, f: preço em relação à média, e: quanto o público foge do preço, w: peso no humor da torcida
  { n: 'Popular', i: '🥁', sh: .3, f: .55, e: 1.3, w: .55, mx: 150 },
  { n: 'Arquibancada', i: '🏟️', sh: .55, f: 1, e: 1, w: .4, mx: 250 },
  { n: 'Camarote e VIP', i: '🥂', sh: .15, f: 1.9, e: .75, w: .05, mx: 500 }];
const BLG = [0, .25, .5, 1], BLD = [0, .25, .5, 1];
const BLCUT = .7;        // parte da mensalidade que sobra depois de taxas e benefícios
const BLCAMP = 10;       // rodadas de uma campanha de adesão
const BLNEWS = [1e4, 25e3, 5e4, 75e3, 1e5, 15e4, 2e5];
const bl5 = v => Math.max(5, Math.round(v / 5) * 5);
const blF = t => 50 + t.pop * .6;
const blRef = t => 20 + t.pop * .35;   // mensalidade de referência
const blAvgP = p => Math.round(BLS.reduce((s, x, i) => s + x.sh * p[i], 0));
function blOf(t) { return t.bl || { p: BLS.map(s => Math.min(s.mx, bl5(s.f * (t.price || 50)))), g: 0, pr: null, f: bl5(blRef(t)), d: .25 }; }
function blSet(o) { const t = me(); t.bl = Object.assign({}, blOf(t), o); t.price = blAvgP(t.bl.p); }

const blKo = ev => !!ev && (ev.type === 'copa' || (ev.type !== 'liga' && ev.type !== 'fr' && !!ev.phase && ev.phase !== 'g'));
const blBig = (h, a, ev) => nwRiv(h, a) ? 2 : blKo(ev) ? 1 : 0;   // 2 clássico, 1 mata-mata
const blMul = (t, big, ev) => (big ? 1 + blOf(t).g : 1) * (ev && ev.date && blOf(t).pr === ev.date ? .5 : 1);
function blSec(t, big, ev) {   // cada setor no jogo: preço, relação com o preço de referência e procura (1 = preço bom)
  const b = blOf(t), m = blMul(t, big, ev);
  return BLS.map((s, i) => { const p = b.p[i] * m, r = p / (s.f * blF(t)); return { p, r, el: R.clamp(1 + s.e * (.6 - r), .04, 1.05) }; });
}
const blR = S => S.reduce((s, x, i) => s + BLS[i].w * x.r, 0);   // peso do preço no bolso da torcida
const blEl = S => S.reduce((s, x, i) => s + BLS[i].sh * x.el, 0);
const blOnFill = (h, a, ev) => R.clamp(blEl(blSec(h, blBig(h, a, ev), ev)), .15, 1.05);   // online: depende só do clube, igual nos dois aparelhos

// ---------- sócios ----------
function blTgt(t, o) {   // para onde o número de sócios caminha
  const b = Object.assign({}, blOf(t), o), r = BLS.reduce((s, x, i) => s + x.w * b.p[i] / (x.f * blF(t)), 0), z = G.bls && G.bls.c === t.id ? G.bls : null;
  const x = b.f / (blRef(t) * (.75 + b.d * R.clamp(r / .55, .5, 1.8)));   // desconto vale mais quando o ingresso é caro
  return Math.round(900 * Math.exp(.051 * t.pop) * R.clamp(1.6 - .75 * x, .04, 1.35) * (.45 + 1.1 * G.board.fans / 100) * (1 + .08 * formScore()) * (z && z.cp > 0 ? 1.18 : 1));
}
function blS() {
  let z = G.bls; const t = me(); if (z && z.c === t.id) return z;
  const old = !z && (G.mlog || []).length; z = G.bls = null; const n = Math.round(blTgt(t) * .8);
  z = G.bls = { c: t.id, n, cp: 0, lp: null, pt: 0, mx: BLNEWS.filter(v => v <= n).length, h: [n] };
  pushNews((old ? 'Novo programa de sócio-torcedor do ' : 'Sócio-torcedor do ') + t.name + ': ' + fN(n) + ' sócios pagam R$' + blOf(t).f + ' por mês. Ajuste os planos e os ingressos em Gestão › Estádio e sócios.', 'club');
  return z;
}
const blInc = (n, f) => n * f * 12 * BLCUT / 1e6;   // receita anual, em milhões
const blCampC = t => Math.max(.03, Math.round(blTgt(t) * blOf(t).f * .4 / 1e4) / 100);
function blRound() {   // a cada rodada da liga, junto com as outras contas do clube (rvCost)
  const t = me(), z = blS(), b = blOf(t), T0 = blTgt(t), k = T0 > z.n ? (z.cp > 0 ? .1 : .06) : T0 < z.n * .85 ? .12 : .05;
  z.n = Math.max(0, Math.round(z.n + (T0 - z.n) * k)); z.h.push(z.n); if (z.h.length > 38) z.h.shift();
  fin('soc', blInc(z.n, b.f) / 38);
  if (z.cp > 0 && !--z.cp) pushNews('Campanha de adesão encerrada: o ' + t.name + ' tem ' + fN(z.n) + ' sócios.', 'club');
  while (z.mx < BLNEWS.length && z.n >= BLNEWS[z.mx]) { pushNews('Marca histórica: o ' + t.name + ' passou de ' + fN(BLNEWS[z.mx]) + ' sócios-torcedores!', 'club'); if (!G.on) nwNow('ubilm', { A: tmv(t), n: fN(BLNEWS[z.mx]) }, 'clube', [G.me], 1); z.mx++; }
}

// ---------- partida em casa ----------
function blGo(t, big) {   // sócios que vão ao jogo
  const z = G.bls && G.bls.c === t.id ? G.bls : null; return z ? Math.min(t.cap * .7, z.n * (.3 + .05 * formScore() + (big ? .1 : 0) + .22 * blOf(t).d)) : 0;
}
function blFill(t, opp, ev) {   // ocupação esperada na carreira (sem clima e sem a variação do dia)
  const big = blBig(t, opp, ev), dem = t.pop * .006 + .25 + opp.rep * .002 + formScore() * .06 + (G.board.fans - 50) * .001 + (big === 2 ? .1 : big ? .08 : 0);
  const f = R.clamp(dem * blEl(blSec(t, big, ev)), .03, 1); return R.clamp(f + .3 * blGo(t, big) / t.cap * (1 - f), .03, 1);
}
function blRev(t, opp, att, ev) {   // renda (em milhões) e sócios presentes
  const big = blBig(t, opp, ev), S = blSec(t, big, ev), w = S.map((x, i) => BLS[i].sh * Math.min(1, x.el)), sw = w.reduce((a, b) => a + b, 0) || 1;
  const m = Math.round(Math.min(blGo(t, big), att * .85)), pm = (w[0] * S[0].p + w[1] * S[1].p) / ((w[0] + w[1]) || 1);
  return { rev: Math.max(0, S.reduce((s, x, i) => s + att * w[i] / sw * x.p, 0) - m * blOf(t).d * pm) / 1e6, m };
}
function blMood(t, big, ev) {   // efeito do preço no humor da torcida, por jogo em casa
  const r = blR(blSec(t, big, ev)); return (r < .5 ? Math.min(.9, (.5 - r) * 3) : r > .7 ? -Math.min(2.2, (r - .7) * 6) : 0) + (ev && blOf(t).pr === ev.date ? 1 : 0);
}
function blAfter(t, opp, ev) {   // depois do jogo em casa: preço, reajuste e protesto
  const z = blS(), b = blOf(t), F = v => { G.board.fans = R.clamp(G.board.fans + v, 0, 100); }; F(blMood(t, blBig(t, opp, ev), ev));
  const p = BLS.reduce((s, x, i) => s + x.w * b.p[i] / x.f, 0), r = p / blF(t), v = z.lp ? p / z.lp - 1 : 0;
  if (v > .12) { F(-Math.min(5, v * 12)); pushNews('Torcida reclama do reajuste: os ingressos do ' + t.name + ' subiram ' + Math.round(v * 100) + '%.', 'club'); }
  else if (v < -.12) { F(Math.min(2.5, -v * 6)); pushNews('Torcida aprova: os ingressos do ' + t.name + ' ficaram ' + Math.round(-v * 100) + '% mais baratos.', 'club'); }
  z.lp = p;
  if (r <= .9) z.pt = 0;
  else if (++z.pt % 4 === 0) { F(-3); z.n = Math.round(z.n * .97); pushNews('Protesto na porta do estádio: a torcida do ' + t.name + ' pede ingressos mais baratos, e sócios cancelam o plano.', 'club'); if (!G.on) nwNow('ubilp', { A: tmv(t), p: 'R$' + t.price }, 'clube', [G.me], 1); }
}
function blAvg(t) {   // renda média por jogo em casa na temporada; null sem jogos
  const l = (G.mlog || []).filter(m => m.att && !m.fr); if (l.length) return l.reduce((s, m) => s + (m.rev != null ? m.rev : m.att * (t.price || 50) / 1e6), 0) / l.length;
  return t.attN ? t.attSum / t.attN * (t.price || 50) / 1e6 : null;
}
const blLeft = lr => G.bls && G.bls.c === G.me ? blInc(G.bls.n, blOf(me()).f) / 38 * lr : 0;   // mensalidades até o fim da temporada
const blEnd = r => r && r.rev ? ` • Renda: ${money(r.rev)}` + (r.soc ? ` • ${fN(r.soc)} sócios` : '') : '';   // fim de jogo

NWTP.ubilm = [['apf', '{A.O} passa de {n} sócios-torcedores', 'O programa bate a marca e reforça o caixa. Com mais sócios, o estádio também fica mais cheio.']];
NWTP.ubilp = [['apf', 'Torcida {A.d} protesta contra o preço dos ingressos', 'Faixas na porta do estádio pedem entradas mais baratas. O preço médio está em {p}.']];
_tc('bas', 'ubilm'); _tc('cri', 'ubilp');

// ---------- tela ----------
const BLU = { k: '', nx: null };
function blNext() {   // próximo jogo oficial em casa
  const k = G.year + '.' + G.ci + '.' + G.me; if (BLU.k === k) return BLU.nx; BLU.k = k; BLU.nx = null;
  for (let i = G.ci; i < G.cal.length; i++) { const ev = G.cal[i], m = userMatchOf(ev); if (m && m.h === G.me && !m.arena && m.k !== 'fr' && !YOUTH.includes(m.k)) { BLU.nx = { ev, a: m.a, comp: m.comp }; break; } }
  return BLU.nx;
}
const blVd = r => r < .45 ? ['Barato', 'ok'] : r <= .7 ? ['Justo', 'ok'] : r <= .9 ? ['Caro', 'go'] : ['Abusivo', 'da'];
const blTag = r => { const v = blVd(r); return `<i class="bl-v" style="color:var(--${v[1]})">${v[0]}</i>`; };
const blMoodTx = v => v >= .3 ? ['😃 gosta do preço', 'ok'] : v > -.3 ? ['🙂 aceita o preço', 'tx2'] : v > -1.2 ? ['😠 acha caro', 'go'] : ['🤬 está revoltada', 'da'];
function blFore() {   // previsão do próximo jogo em casa
  const t = me(), nx = blNext(); if (!nx) return '<div class="mu">Sem mais jogos em casa marcados nesta temporada.</div>';
  const o = T(nx.a), big = blBig(t, o, nx.ev), att = Math.round(pubOf(t, o, null, nx.ev).n), v = blRev(t, o, att, nx.ev), md = blMoodTx(blMood(t, big, nx.ev));
  return `<div class="bl-h">Próximo em casa: <b>${tn(nx.a)}</b>, ${fd(nx.ev.date).slice(0, 5)}${big ? ` <span class="tag">${big === 2 ? 'Clássico' : 'Mata-mata'}</span>` : ''}</div>
  <div class="grid3"><div class="tile"><b>${fN(att)}</b><span>Público (${Math.round(att / t.cap * 100)}%)</span></div><div class="tile"><b class="neon">${money(v.rev)}</b><span>Renda prevista</span></div><div class="tile"><b>${fN(v.m)}</b><span>Sócios no jogo</span></div></div>
  <div class="bl-m">A torcida <b style="color:var(--${md[1]})">${md[0]}</b></div>`;
}
function blSoc() {   // quadro de números do sócio-torcedor
  const t = me(), z = blS(), b = blOf(t), g = blTgt(t), up = g > z.n * 1.02 ? ['↗ sobe até ' + fN(g), 'ok'] : g < z.n * .98 ? ['↘ cai até ' + fN(g), 'da'] : ['→ estável', 'tx2'], mx = Math.max(1, ...z.h);
  return `<div class="grid3"><div class="tile"><b>${fN(z.n)}</b><span>Sócios</span></div><div class="tile"><b class="neon">${money(blInc(z.n, b.f) / 12)}</b><span>Receita por mês</span></div><div class="tile"><b class="neon">${money((G.ledger || {}).soc || 0)}</b><span>Na temporada</span></div></div>
  <div class="bl-m">Com estes planos: <b style="color:var(--${up[1]})">${up[0]}</b></div>
  ${z.h.length > 2 ? `<div class="bl-g" role="img" aria-label="Sócios nas últimas ${z.h.length} rodadas">${z.h.map(v => `<i style="height:${Math.max(4, v / mx * 100)}%"></i>`).join('')}</div>` : ''}`;
}
const blChips = (a, l, cur, f) => `<div class="bl-c">${l.map(v => `<div class="chip ${v === cur ? 'on' : ''}" data-a="${a}" data-v="${v}" role="button">${f(v)}</div>`).join('')}</div>`;
function blPanel() {
  const t = me(), b = blOf(t), z = blS(), nx = blNext(), pr = nx && b.pr === nx.ev.date, avg = t.attN ? Math.round(t.attSum / t.attN) : 0, ls = (G.mlog || []).filter(m => m.att).slice(0, 6), cc = blCampC(t);
  return `<div class="bl-w">` + panel('Preço dos ingressos', '🎟️', BLS.map((s, i) => `<div class="bl-s"><div><span>${s.i} ${s.n} <small class="mu">${Math.round(s.sh * 100)}% dos lugares</small></span><span><i id="blt${i}">${blTag(b.p[i] / (s.f * blF(t)))}</i> <b class="gold" id="blp${i}">R$${b.p[i]}</b></span></div><input type="range" min="${i ? 15 : 5}" max="${s.mx}" step="5" value="${b.p[i]}" data-bl="${i}" aria-label="Preço: ${s.n}"></div>`).join('')
    + `<div class="lab">Acréscimo em clássicos e mata-matas</div>` + blChips('blbig', BLG, b.g, v => v ? '+' + v * 100 + '%' : 'Nenhum')
    + `<div id="blf" class="bl-f">${blFore()}</div>` + (nx ? `<button class="btn sm ${pr ? 'gold' : ''}" style="width:100%" data-a="blpromo" aria-pressed="${!!pr}">${pr ? '✓ Promoção marcada: tudo pela metade' : '🏷️ Promoção no próximo jogo: tudo pela metade'}</button>` : '')
    + '<div class="mu bl-x">Preço alto rende mais por pessoa, mas esvazia o estádio e irrita a torcida. Reajuste grande de uma vez também pega mal.</div>')
    + panel('Sócio-torcedor', '💳', `<div id="bls">${blSoc()}</div><div class="bl-s"><div><span>Mensalidade</span><b class="gold" id="blpf">R$${b.f}</b></div><input type="range" min="10" max="150" step="5" value="${b.f}" data-bl="f" aria-label="Mensalidade do sócio"></div>
      <div class="lab">Desconto do sócio no ingresso</div>` + blChips('bldesc', BLD, b.d, v => v === 1 ? 'Grátis' : v ? v * 100 + '%' : 'Nenhum')
    + `<button class="btn sm" style="width:100%" data-a="blcamp" ${z.cp > 0 ? 'disabled' : ''}>${z.cp > 0 ? `📣 Campanha no ar: faltam ${z.cp} rodadas` : `📣 Campanha de adesão (${money(cc)})`}</button>
      <div class="mu bl-x">Sócio paga todo mês, mesmo na má fase, e ajuda a encher o estádio. Desconto maior atrai mais gente e tira renda da bilheteria. ${Math.round((1 - BLCUT) * 100)}% da mensalidade vai para taxas e benefícios.</div>`)
    + panel('Estádio e Torcida', '🏟️', `<div class="grid3"><div class="tile"><b>${(t.cap / 1000).toFixed(1).replace('.', ',')}k</b><span>Capacidade</span></div><div class="tile"><b>${Math.round(G.board.fans)}%</b><span>Humor da torcida</span></div><div class="tile"><b>${avg ? Math.round(avg / t.cap * 100) + '%' : '—'}</b><span>Ocupação média</span></div></div><div class="lab">${t.arena} • popularidade ${Math.round(t.pop)}</div>
      <button class="btn gold sm" data-a="expand">Ampliar +2.000 lugares (${money(2 * 3.2 * (1 + t.cap / 60000))})</button>`)
    + panelNP('Últimos públicos', '🧾', `<div class="pb">${ls.map(m => `<div class="att"><div><div style="display:flex;justify-content:space-between;gap:8px"><span>vs ${tn(m.a)}</span><span>${fN(m.att)}${m.rev != null ? ' • <b class="neon">' + money(m.rev) + '</b>' : ''}</span></div><div class="bar"><i style="width:${m.att / t.cap * 100}%"></i></div></div><b>${Math.round(m.att / t.cap * 100)}%</b></div>`).join('') || '<span class="mu">Sem jogos em casa ainda.</span>'}</div>`) + '</div>';
}
function blDraw() {   // só os números: a barra que está sendo arrastada não pode ser refeita
  const q = (id, h) => { const e = document.getElementById(id); if (e) e.innerHTML = EI(h); }, t = me(), b = blOf(t);
  BLS.forEach((s, i) => { q('blp' + i, 'R$' + b.p[i]); q('blt' + i, blTag(b.p[i] / (s.f * blF(t)))); }); q('blpf', 'R$' + b.f); q('blf', blFore()); q('bls', blSoc());
}
document.addEventListener('input', e => {
  const x = e.target, k = x && x.dataset && x.dataset.bl; if (k == null || !G) return;
  if (k === 'f') blSet({ f: +x.value }); else { const p = blOf(me()).p.slice(); p[+k] = +x.value; blSet({ p }); }
  blDraw();
});
document.addEventListener('change', e => { if (e.target && e.target.dataset && e.target.dataset.bl != null && G) { save(); render(); } });
Object.assign(A, {
  blbig(d) { blSet({ g: +d.v }); render(); }, bldesc(d) { blSet({ d: +d.v }); render(); },
  blpromo() { const nx = blNext(); if (!nx) return; blSet({ pr: blOf(me()).pr === nx.ev.date ? null : nx.ev.date }); render(); },
  blcamp() { const t = me(), z = blS(), c = blCampC(t); if (z.cp > 0) return; if (t.money < c) return alert2('Orçamento insuficiente.'); fin('soc', -c); z.cp = BLCAMP; pushNews('O ' + t.name + ' lança campanha de adesão ao sócio-torcedor.', 'club'); render(); }
});
{ const s = document.createElement('style'); s.textContent = `.bl-s{margin:10px 0}.bl-s>div{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13.5px}.bl-s small{font-size:11.5px}.bl-s input{display:block;height:28px;margin:0}
.bl-s i{font-style:normal}.bl-v{font-size:12px;font-weight:600;margin-right:4px}.bl-c{display:flex;gap:6px;margin:4px 0 12px}.bl-c .chip{flex:1;justify-content:center;text-align:center;padding-left:4px;padding-right:4px}
.bl-f{margin:4px 0 10px;padding:10px;border-radius:6px;background:var(--s2)}.bl-f .tile{background:var(--s1)}.bl-h{font-size:13px;margin-bottom:8px}.bl-m{font-size:13px;margin-top:8px}.bl-x{font-size:12px;margin-top:10px}
.bl-g{display:flex;align-items:flex-end;gap:2px;height:44px;margin-top:8px}.bl-g i{flex:1;background:var(--ok);border-radius:1px 1px 0 0}
@media (min-width:820px){.bl-w{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin:12px 16px}.bl-w>.panel{margin:0}}`; document.head.appendChild(s); }

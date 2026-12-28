/* Gestão FC: comissão técnica e centro de treinamento (Gestão › Comissão e CT).
   Só na carreira: na temporada online os aparelhos simulam o mesmo mundo e estes efeitos são pessoais, então cotOn() devolve falso e tudo fica como antes.
   Fica guardado no clube, sem mudar a versão do save (nasce sozinho em saves antigos):
   t.cot = { cp, ac, md: nível 0 a 5 dos campos, da academia e do departamento médico; ob: obra { k, l: nível novo, s: início, e: fim } ou null;
             st: { au, pr, me } profissionais { n: nome, a: idade, q: qualidade, t: especialidade, w: salário por ano, e: último ano do contrato } }
   A base usa o nível que já existia (t.youthLvl, 1 a 5). G.cotm = { k: clube e período, l: candidatos por cargo }; G.cotd = obra terminada que ainda não foi mostrada.
   Efeitos (só no seu clube): evolução (evYear), chance e tempo de lesão (simMatch e partida ao vivo), recuperação do desgaste (abRest), cansaço ao vivo e base. */
'use strict';

const cotOn = () => !!G && !G.mode && !G.on && !G.av && !G.hy && !G.cc && !!G.me && !!T(G.me);
const cotMe = t => cotOn() && !!t && t.id === G.me;
const COT_R = {   // cargos: peso do salário e especialidades
  au: { n: 'Auxiliar técnico', i: '📋', c: 1.3, d: 'Faz o elenco evoluir mais nos treinos.', t: { jov: ['Formador', 'quem tem até 21 anos evolui ainda mais'], vet: ['Experiente', 'os veteranos caem mais devagar'] } },
  pr: { n: 'Preparador físico', i: '🏃', c: 1, d: 'Menos lesões e recuperação mais rápida do desgaste.', t: { prv: ['Prevenção', 'reduz ainda mais as lesões'], rec: ['Recuperação', 'o elenco descansa ainda mais rápido'] } },
  me: { n: 'Médico', i: '🩺', c: 1, d: 'Os machucados voltam antes.', t: { cir: ['Cirurgião', 'encurta ainda mais as lesões longas'], fis: ['Fisioterapeuta', 'lesões curtas duram uma semana a menos'] } }
};
const COT_S = {   // setores do CT: custo base por nível, dias de obra (fixo, por nível)
  cp: { n: 'Campos de treino', i: '⚽', c: 6, d: [45, 25], x: 'O elenco evolui mais.' },
  ac: { n: 'Academia', i: '🏋️', c: 5, d: [45, 25], x: 'Menos lesões e descanso mais rápido.' },
  md: { n: 'Departamento médico', i: '🏥', c: 4, d: [45, 25], x: 'Lesões mais curtas.' },
  bs: { n: 'Centro de formação', i: '🌱', c: 15, d: [60, 20], x: 'Promessas melhores, que evoluem mais na temporada.' }
};
function cotS(t) {   // estado do clube; clube grande já tem um CT melhor
  t = t || me(); let c = t.cot; if (!c) { const l = t.rep >= 80 ? 3 : t.rep >= 65 ? 2 : t.rep >= 45 ? 1 : 0; c = t.cot = { cp: l, ac: l, md: l, ob: null, st: {} }; }
  Object.keys(c.st).forEach(k => { if (c.st[k].e < G.year) delete c.st[k]; }); return c;   // contrato vencido (cotSeason avisa antes)
}
const cotLv = (k, t) => k === 'bs' ? (t || me()).youthLvl || 1 : cotS(t)[k];
const cotQ = p => p ? R.clamp((p.q - 35) / 60, 0, 1) : 0;

// ---------- efeitos ----------
const cotGrow = () => { const c = cotS(); return .04 * c.cp + .22 * cotQ(c.st.au); };   // parte a mais de evolução
function cotEv(p, x) {   // evYear: variação do overall no ano
  if (!x || p.club !== G.me || !cotOn()) return x; const g = cotGrow(), a = cotS().st.au, tr = a && a.t;
  return x > 0 ? x * (1 + g + (tr === 'jov' && p.age <= 21 ? .1 : 0)) : x * (1 - g * .5 - (tr === 'vet' ? .15 : 0));
}
function cotInj(t) {   // multiplica a chance de lesão
  if (!cotMe(t)) return 1; const c = cotS(), p = c.st.pr; return (1 - .05 * c.ac) * (1 - .25 * cotQ(p)) * (p && p.t === 'prv' ? .92 : 1);
}
function cotDur(t, w) {   // tempo de lesão, em semanas
  if (!cotMe(t)) return w; const c = cotS(), m = c.st.me; let x = w * (1 - .06 * c.md) * (1 - .35 * cotQ(m));
  if (m && m.t === 'cir' && w >= 5) x *= .85; if (m && m.t === 'fis' && w <= 4) x -= 1; return R.clamp(Math.round(x), 1, w);
}
function cotRec(p) {   // multiplica a recuperação do desgaste
  if (!cotOn() || p.club !== G.me) return 1; const c = cotS(), r = c.st.pr; return 1 + .04 * c.ac + .22 * cotQ(r) + (r && r.t === 'rec' ? .1 : 0);
}
const cotTir = t => cotMe(t) ? 1 - .02 * cotS().ac - .08 * cotQ(cotS().st.pr) : 1;   // cansaço durante a partida ao vivo
const cotNY = () => cotOn() ? 5 + (cotLv('bs') >= 3 ? 1 : 0) + (cotLv('bs') >= 5 ? 1 : 0) : 5;   // promessas por temporada
function cotYouth() {   // as promessas também evoluem nas avaliações da temporada (evRound)
  if (!cotOn() || !G.youth || !G.youth.length) return; const f = (.012 + .006 * cotLv('bs')) * (1 + cotGrow()), up = [];
  G.youth.forEach(y => {
    const x = Math.max(0, y.pot - y.ovr) * f * R.f(.4, 1.6), d = Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); if (!d) return;
    y.ovr = Math.min(y.pot, y.ovr + d); up.push(y); Object.keys(G.yt || {}).forEach(k => { if (Array.isArray(G.yt[k])) G.yt[k].forEach(q => { if (q.pr === y.id) q.ovr = Math.min(80, q.ovr + d); }); });
  });
  if (up.length) pushNews('Base: ' + up.slice(0, 3).map(y => y.name + ' (' + y.ovr + ')').join(', ') + (up.length > 3 ? ' e mais ' + (up.length - 3) : '') + ' evoluíram nos treinos.', 'club');
}

// ---------- dinheiro e tempo ----------
const cotWage = (r, q) => rv2(Math.max(.05, COT_R[r].c * .4 * Math.pow(q / 50, 5)));
const cotPayY = () => cotOn() ? Object.values(cotS().st).reduce((s, p) => s + p.w, 0) : 0;   // salários da comissão por ano
function cotPay(rd) {   // a cada rodada da liga, junto com a folha dos jogadores
  if (!cotOn() || EUBT) return; const w = cotPayY(); if (w) fin('cot', -w / 38);
  if (rd === 29) { const l = Object.entries(cotS().st).filter(x => x[1].e <= G.year); if (l.length) pushNews('Comissão técnica: contrato terminando com ' + l.map(([k, p]) => p.n + ' (' + COT_R[k].n.toLowerCase() + ')').join(', ') + '. Renove em Gestão › Comissão e CT.', 'market'); }
}
const cotSc = () => R.clamp(Math.pow(me().rep / 75, 3), .2, 1.6);   // clube maior constrói mais caro
const cotCost = k => { const n = cotLv(k) + (k === 'bs' ? 0 : 1); return k === 'bs' ? 15 * n : rv2(COT_S[k].c * n * cotSc()); };
const cotDays = k => COT_S[k].d[0] + COT_S[k].d[1] * (cotLv(k) + 1);
function cotBuild(k) {
  const c = cotS(), t = me(), v = cotCost(k), l = cotLv(k); if (!COT_S[k] || l >= 5) return 'Este setor já está no nível máximo.';
  if (c.ob) return 'Já existe uma obra em andamento. Espere ela terminar para começar outra.'; if (t.money < v) return 'Orçamento insuficiente.';
  const n = cotDays(k); fin('base', -v); c.ob = { k, l: l + 1, s: G.date, e: addDays(G.date, n) };
  pushNews('Começa a obra no CT: ' + COT_S[k].n + ', nível ' + (l + 1) + '. Entrega prevista para ' + fd(c.ob.e) + '.', 'club'); return null;
}
function cotTick() {   // depois de cada dia de jogos
  if (!cotOn()) return; const c = cotS(), o = c.ob; if (!o || o.e > G.date) return; c.ob = null;
  if (o.k === 'bs') me().youthLvl = Math.max(me().youthLvl || 1, o.l); else c[o.k] = Math.max(c[o.k], o.l);
  G.cotd = { k: o.k, l: o.l }; pushNews('Obra concluída no CT: ' + COT_S[o.k].n + ' chega ao nível ' + o.l + '.', 'title');
}
function cotSeason(y0) {   // virada do ano: contratos que acabaram e a experiência de quem fica
  if (!cotOn()) return; const c = me().cot; if (!c) return;
  Object.keys(c.st).forEach(k => {
    const p = c.st[k]; p.a++; if (p.e <= y0) { delete c.st[k]; pushNews(p.n + ' (' + COT_R[k].n.toLowerCase() + ') deixou o clube ao fim do contrato.', 'market'); return; }
    p.q = R.clamp(p.q + (p.a < 50 ? R.rnd(0, 2) : p.a > 62 ? R.rnd(-2, 0) : R.rnd(-1, 1)), 35, 95);
  });
}

// ---------- contratar ----------
function cotNew(r) {   // profissional disposto a trabalhar num clube deste tamanho
  const q = R.clamp(Math.round(18 + me().rep * .5 + R.f(-12, 16) + (Math.random() < .1 ? 12 : 0)), 36, 95), a = R.rnd(34, 64), tr = Math.random() < .55 ? R.pick(Object.keys(COT_R[r].t)) : '';
  return { n: nameFor(me()), a, q, t: tr, w: rv2(cotWage(r, q) * R.f(.85, 1.2)) };
}
function cotMk() {   // candidatos: a lista muda na virada do ano, no meio da temporada e quando você troca de clube
  const k = G.me + '|' + G.date.slice(0, 4) + (+G.date.slice(5, 7) >= 7 ? 'b' : 'a'); if (G.cotm && G.cotm.k === k) return G.cotm.l;
  const l = {}; Object.keys(COT_R).forEach(r => { l[r] = [0, 1, 2, 3].map(() => cotNew(r)).sort((a, b) => b.q - a.q); }); G.cotm = { k, l }; return l;
}
const cotFine = p => rv2(p.w * .5 * Math.max(1, p.e - G.year + 1));   // rescisão: metade dos salários até o fim do contrato
function cotHire(r, i) {
  const l = cotMk()[r], p = l && l[i], c = cotS(); if (!p) return 'Este profissional não está mais disponível.'; const old = c.st[r], f = old ? cotFine(old) : 0;
  if (me().money < p.w + f) return 'Orçamento insuficiente: é preciso ter em caixa um ano de salário' + (f ? ' e a rescisão de ' + old.n : '') + '.';
  if (f) fin('cot', -f); l.splice(i, 1); c.st[r] = Object.assign({}, p, { e: G.year + 1 });
  pushNews(COT_R[r].n + ' novo na comissão: ' + p.n + ', ' + p.a + ' anos, assina até o fim de ' + (G.year + 1) + '.' + (old ? ' ' + old.n + ' deixa o clube.' : ''), 'club'); return null;
}
function cotFire(r) {
  const c = cotS(), p = c.st[r]; if (!p) return null; const f = cotFine(p); if (me().money < f) return 'Orçamento insuficiente para a rescisão.';
  fin('cot', -f); delete c.st[r]; pushNews(p.n + ' (' + COT_R[r].n.toLowerCase() + ') foi dispensado.', 'club'); return null;
}
const cotAsk = (r, p) => rv2(Math.max(p.w, cotWage(r, p.q)) * 1.05);
function cotRenew(r) {
  const p = cotS().st[r]; if (!p || p.e > G.year) return null; p.w = cotAsk(r, p); p.e = G.year + 2; pushNews(p.n + ' renova com a comissão técnica até o fim de ' + p.e + '.', 'club'); return null;
}

// ---------- telas ----------
const cotStar = q => { const n = R.clamp(Math.round((q - 30) / 12), 1, 5); return `<span class="cots" role="img" aria-label="${n} de 5 estrelas">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`; };
const cotPc = v => Math.round(v * 100) + '%';
function cotEff() {   // [evolução, chance de lesão, tempo de lesão, descanso] como frações
  const t = me(), c = cotS(), m = c.st.me, r = c.st.pr; return [cotGrow(), 1 - cotInj(t), 1 - (1 - .06 * c.md) * (1 - .35 * cotQ(m)), .04 * c.ac + .22 * cotQ(r) + (r && r.t === 'rec' ? .1 : 0)];
}
function cotFace(p, s) { let u = ''; try { u = rsImg({ name: p.n, age: p.a, club: G.me }, s * 2); } catch (e) { } return u ? `<img class="cotf" src="${u}" width="${s}" height="${s}" alt="">` : ''; }
const cotTr = (r, p) => p.t && COT_R[r].t[p.t] ? `<div><small><b>${COT_R[r].t[p.t][0]}</b>: ${COT_R[r].t[p.t][1]}</small></div>` : '';
function cotMap() {   // vista de cima do CT: cada setor tem cinco lotes, construídos conforme o nível
  const o = cotS().ob, W = 340, H = 214, Z = [['cp', 0, 0], ['ac', 1, 0], ['md', 0, 1], ['bs', 1, 1]];
  const lot = (k, i, x, y, l) => {
    const w = 28, h = 40, on = i < l, ob = o && o.k === k && i === l; if (!on) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${ob ? 'url(#cotob)' : 'rgba(0,0,0,.13)'}" stroke="${ob ? '#FFD21F' : 'rgba(255,255,255,.45)'}" stroke-width="1.3" ${ob ? '' : 'stroke-dasharray="3 3"'}/>`;
    const sh = `<rect x="${x + 2}" y="${y + 3}" width="${w}" height="${h}" rx="3" fill="rgba(0,0,0,.28)"/>`, cx = x + w / 2, cy = y + h / 2;
    if (k === 'cp') return sh + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#2FA84F"/><path d="M${x} ${y + 10}h${w}M${x} ${y + 30}h${w}" stroke="#279445" stroke-width="7"/><path d="M${x + 2.5} ${y + 2.5}h${w - 5}v${h - 5}h${5 - w}zM${x + 2.5} ${cy}h${w - 5}M${cx - 5} ${y + 2.5}v5h10v-5M${cx - 5} ${y + h - 2.5}v-5h10v5" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="4" fill="none" stroke="#fff" stroke-width="1.2"/>`;
    if (k === 'ac') return sh + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#2348E8"/><path d="M${cx} ${y}v${h}" stroke="#1B3BCB" stroke-width="2"/><g stroke="#fff" stroke-linecap="round"><path d="M${cx - 6} ${cy}h12" stroke-width="2.4"/><path d="M${cx - 6} ${cy - 5}v10M${cx + 6} ${cy - 5}v10" stroke-width="3"/><path d="M${cx - 9.5} ${cy - 3}v6M${cx + 9.5} ${cy - 3}v6" stroke-width="2.4"/></g>`;
    if (k === 'md') return sh + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#F4F6FF"/><path d="M${x} ${y + 7}h${w}M${x} ${y + h - 7}h${w}" stroke="#D5DDF7" stroke-width="1.5"/><path d="M${cx} ${cy - 7}v14M${cx - 7} ${cy}h14" stroke="#D91F3A" stroke-width="5"/>`;
    return sh + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#FFD21F"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="22" fill="#2FA84F"/><path d="M${x + 3} ${y + 14}h${w - 6}" stroke="#fff" stroke-width="1.2"/><circle cx="${cx}" cy="${y + 14}" r="3" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M${cx} ${y + 28}l2.3 4.4 4.8.6-3.5 3.3.9 4.6-4.5-2.2-4.5 2.2.9-4.6-3.5-3.3 4.8-.6z" transform="translate(0 -1.5)" fill="#0E1547"/>`;
  };
  const zs = Z.map(([k, a, b]) => { const x0 = 5 + a * 168, y0 = 5 + b * 104, l = cotLv(k); return `<g data-a="cotsec" data-k="${k}" style="cursor:pointer"><rect x="${x0}" y="${y0}" width="162" height="100" rx="6" fill="rgba(255,255,255,.1)"/><rect x="${x0 + 6}" y="${y0 + 7}" width="150" height="19" rx="3" fill="#0E1547"/><text x="${x0 + 12}" y="${y0 + 20.5}" fill="#fff" font-size="11.5" font-weight="700">${k === 'md' ? 'Dep. médico' : COT_S[k].n}</text><text x="${x0 + 151}" y="${y0 + 20.5}" fill="#FFD21F" font-size="11.5" font-weight="700" text-anchor="end">${l}/5</text>${[0, 1, 2, 3, 4].map(i => lot(k, i, x0 + 5.5 + i * 30.8, y0 + 43, l)).join('')}</g>`; }).join('');
  return `<svg class="cotm" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa do centro de treinamento"><defs><pattern id="cotob" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#0E1547"/><rect width="4" height="8" fill="#FFD21F"/></pattern></defs><rect width="${W}" height="${H}" rx="7" fill="#5E8F3C"/><path d="M170 0v${H}M0 107h${W}" stroke="#D9CBA3" stroke-width="7"/>${zs}</svg>`;
}
function cotWork() {   // obra em andamento
  const o = cotS().ob; if (!o) return ''; const tt = Math.max(1, daysTo(o.s, o.e)), d = R.clamp(daysTo(o.s, G.date), 0, tt);
  return `<div class="att cotw"><div><div style="display:flex;justify-content:space-between;gap:8px"><span>🚧 ${COT_S[o.k].n}, nível ${o.l}</span><b>pronta em ${fd(o.e)}</b></div><div class="bar"><i style="width:${d / tt * 100}%"></i></div></div></div>`;
}
function cotSecRow(k) {
  const S = COT_S[k], l = cotLv(k), o = cotS().ob, mx = l >= 5, on = o && o.k === k;
  return `<div class="rowb" data-a="cotsec" data-k="${k}"><span class="coti">${S.i}</span><div class="g"><b>${S.n}</b><div><small>Nível ${l}/5 • ${S.x}</small></div></div>${on ? '<span class="badge b-c">em obra</span>' : mx ? '<span class="badge b-c">máximo</span>' : `<button class="btn sm" data-a="cotsec" data-k="${k}">${money(cotCost(k))}</button>`}</div>`;
}
function pCot() {
  const c = cotS(), E = cotEff(), t = me(), tl = [['📈', '+' + cotPc(E[0]), 'Evolução do elenco'], ['🛡️', '-' + cotPc(E[1]), 'Chance de lesão'], ['⏱️', '-' + cotPc(E[2]), 'Tempo parado'], ['🔋', '+' + cotPc(E[3]), 'Descanso']];
  const st = Object.keys(COT_R).map(r => {
    const p = c.st[r], X0 = COT_R[r]; if (!p) return `<div class="rowb" data-a="cotrole" data-r="${r}"><span class="coti">${X0.i}</span><div class="g"><b>${X0.n}</b><div><small>Vaga aberta. ${X0.d}</small></div></div><button class="btn sm gold" data-a="cotrole" data-r="${r}">Contratar</button></div>`;
    return `<div class="rowb" data-a="cotrole" data-r="${r}">${cotFace(p, 42)}<div class="g"><b>${nwe(p.n)}</b> ${cotStar(p.q)}<div><small>${X0.n} • ${money(p.w)}/ano • até ${p.e}</small></div></div>${p.e <= G.year ? `<button class="btn sm gold" data-a="cotren" data-r="${r}">Renovar</button>` : `<button class="btn sm ghost" data-a="cotrole" data-r="${r}">Ver</button>`}</div>`;
  }).join('');
  const inj = t.squad.map(P).filter(p => p && p.inj).sort((a, b) => b.inj - a.inj);
  return panel('Efeito no seu time', '📊', `<div class="grid2">${tl.map(([i, v, n]) => `<div class="tile"><b>${v}</b><span>${i} ${n}</span></div>`).join('')}</div>`)
    + panelNP('Comissão técnica', '👔', st, money(cotPayY()) + '/ano')
    + panelNP('Centro de treinamento', '🏗️', `<div class="pb">${cotMap()}${cotWork()}</div>` + Object.keys(COT_S).map(cotSecRow).join(''))
    + panelNP('Jogadores machucados', '🏥', inj.map(p => `<div class="rowb" data-a="player" data-id="${p.id}">${ftFace(p, 36)}<div class="g"><b>${p.name}</b> <small>${p.pos}</small></div><b class="red" style="font-size:13px;white-space:nowrap">${p.inj} ${p.inj === 1 ? 'semana' : 'semanas'}</b>${ov(p.ovr)}</div>`).join('') || '<div class="pb mu">Nenhum jogador machucado.</div>');
}
function cotBase() {   // quadro da aba Base
  const l = cotLv('bs'), o = cotS().ob; return panel('Categorias de Base', '🌱', `<div class="grid2"><div class="tile"><b>Nível ${l}/5</b><span>Centro de formação</span></div><div class="tile"><button class="btn sm gold" data-a="cotsec" data-k="bs" ${l >= 5 || (o && o.k === 'bs') ? 'disabled' : ''}>${o && o.k === 'bs' ? 'Em obra' : l >= 5 ? 'Nível máximo' : 'Melhorar (' + money(cotCost('bs')) + ')'}</button></div></div>${o && o.k === 'bs' ? cotWork() : ''}<div class="mu" style="margin-top:8px;font-size:12px">Níveis maiores trazem promessas melhores e fazem elas evoluírem mais durante a temporada. Nos níveis 3 e 5 chega uma promessa a mais por ano.</div>`);
}
const COT_X = {   // o que muda de um nível para o outro
  cp: l => `Evolução do elenco: <b>+${4 * l}%</b>`, ac: l => `Chance de lesão: <b>-${5 * l}%</b><br>Descanso: <b>+${4 * l}%</b>`, md: l => `Tempo parado: <b>-${6 * l}%</b>`,
  bs: l => `Potencial das promessas: <b>+${3 * l}</b><br>Promessas por ano: <b>${5 + (l >= 3 ? 1 : 0) + (l >= 5 ? 1 : 0)}</b>`
};
function cotSecModal(k) {
  const S = COT_S[k], l = cotLv(k), o = cotS().ob, v = l < 5 ? cotCost(k) : 0;
  openModal(`${X()}<h3>${S.i} ${S.n}</h3><div class="mu">${S.x}</div><div class="sp"></div><div class="grid2"><div class="tile"><b>Nível ${l}</b><span>${COT_X[k](l)}</span></div>${l < 5 ? `<div class="tile"><b class="gold">Nível ${l + 1}</b><span>${COT_X[k](l + 1)}</span></div>` : '<div class="tile"><b class="gold">Máximo</b><span>Nada mais a construir</span></div>'}</div>
  ${l < 5 ? `<div class="msg" style="margin-top:10px">Custa <b>${money(v)}</b> e leva <b>${cotDays(k)} dias</b>. Só dá para fazer uma obra por vez.</div>` : ''}${o ? cotWork() : ''}<div class="sp"></div>${l < 5 && !o ? `<button class="btn gold" style="width:100%" data-a="cotgo" data-k="${k}">Começar a obra</button>` : ''}`);
}
function cotRoleModal(r) {
  const X0 = COT_R[r], p = cotS().st[r], l = cotMk()[r];
  openModal(`${X()}<h3>${X0.i} ${X0.n}</h3><div class="mu">${X0.d}</div>${p ? `<div class="lab">No clube</div><div class="rowb" style="cursor:default">${cotFace(p, 46)}<div class="g"><b>${nwe(p.n)}</b> ${cotStar(p.q)}<div><small>${p.a} anos • ${money(p.w)}/ano • até ${p.e}</small></div>${cotTr(r, p)}</div></div><div style="display:flex;gap:8px;margin-top:8px">${p.e <= G.year ? `<button class="btn gold sm" style="flex:1" data-a="cotren" data-r="${r}">Renovar (${money(cotAsk(r, p))}/ano)</button>` : ''}<button class="btn red sm" style="flex:1" data-a="cotfire" data-r="${r}">Dispensar (${money(cotFine(p))})</button></div>` : ''}
  <div class="lab">Disponíveis agora</div>${l.map((q, i) => `<div class="rowb" style="cursor:default">${cotFace(q, 46)}<div class="g"><b>${nwe(q.n)}</b> ${cotStar(q.q)}<div><small>${q.a} anos • ${money(q.w)}/ano</small></div>${cotTr(r, q)}</div><button class="btn sm ${p ? '' : 'gold'}" data-a="cothire" data-r="${r}" data-i="${i}">${p ? 'Trocar' : 'Contratar'}</button></div>`).join('') || '<div class="mu">Ninguém disponível no momento.</div>'}
  <div class="mu" style="font-size:12px;margin-top:8px">Contrato até o fim da próxima temporada. A lista muda em janeiro e em julho, e clubes maiores atraem profissionais melhores.${p ? ' Trocar paga a rescisão do atual: ' + money(cotFine(p)) + '.' : ''}</div>`);
}
function cotDone() {   // obra entregue: aparece depois do dia de jogos
  const d = G.cotd; delete G.cotd; if (!d) return closeModal(); const S = COT_S[d.k];
  openModal(`<h3>Obra concluída!</h3><div class="mu">${S.n} chega ao nível ${d.l}. ${S.x}</div><div class="sp"></div>${cotMap()}<div class="sp"></div><button class="btn gold" style="width:100%" data-a="close">Continuar</button>`);
}
const cotAct = r => { if (r) alert2(r); else { closeModal(); render(); } };
Object.assign(A, {
  cotsec(d) { cotSecModal(d.k); }, cotgo(d) { cotAct(cotBuild(d.k)); }, cotrole(d) { cotRoleModal(d.r); }, cothire(d) { cotAct(cotHire(d.r, +d.i)); }, cotfire(d) { cotAct(cotFire(d.r)); }, cotren(d) { cotAct(cotRenew(d.r)); }
});
document.head.insertAdjacentHTML('beforeend', `<style>.cotm{display:block;width:100%;max-width:560px;margin:0 auto;border-radius:7px}.cotm text{font-family:var(--ui)}.cots{color:var(--go);font-size:12.5px;letter-spacing:.5px;white-space:nowrap}.cots i{font-style:normal;opacity:.28}.cotf{flex:0 0 auto;border-radius:50%}.coti{flex:0 0 auto;width:42px;height:42px;display:grid;place-items:center;font-size:22px;border-radius:5px;background:var(--s2)}.cotw{margin:10px 0 0;grid-template-columns:1fr}</style>`);

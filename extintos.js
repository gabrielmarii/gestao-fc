/* Gestão FC: torneios sul-americanos extintos, de volta ao calendário: Supercopa Libertadores ('slib'), Copa Mercosul ('merc'), Copa Conmebol ('conm') e Copa Ouro ('ouro').
   Cada um pode ser ligado ou desligado por carreira: G.ext = { slib: 1, ... }. A escolha aparece ao criar a carreira (exForm) e em Config. (exPanel). Save antigo começa sem nenhum.
   O motor é o das outras copas (mkC2, playV2, koRun2, no index.html). Aqui ficam quem joga, os sorteios, as datas, os textos e a cara de cada torneio.
   - Supercopa e Copa Ouro ocupam a parada do meio do ano e não acontecem em ano de Copa do Mundo. Mercosul e Conmebol são do segundo semestre: o sorteio sai em 20 de junho,
     quando já se sabe quem continua na Libertadores e na Sul-Americana, porque ninguém disputa duas ao mesmo tempo.
   - Só valem os campeões deste save. Fora do online e do modo livre (exOk). */
'use strict';
const EX_N = { slib: 'Supercopa Libertadores', merc: 'Copa Mercosul', conm: 'Copa Conmebol', ouro: 'Copa Ouro' };
const EX_TX = {
  slib: 'Os campeões da Libertadores em mata-mata de ida e volta, no meio do ano.',
  merc: '20 clubes de grande torcida em grupos e mata-mata, de julho a dezembro.',
  conm: '16 clubes que ficaram fora das outras copas, em mata-mata, de agosto a dezembro.',
  ouro: 'Os 4 campeões continentais do ano anterior em Manaus, em julho.'
};
const EX_WC = y => y % 4 === 2;   // Copa do Mundo no meio do ano
const exOk = () => !!G && !G.on && !flOn() && (!G.mode || G.mode === 'av');
const exOn = k => exOk() && !!(G.ext && G.ext[k]);
const exNoAno = (k, y) => !((k === 'slib' || k === 'ouro') && EX_WC(y));   // há edição nesse ano?
const exHid = k => BS_K.includes(k) ? !bsOk() && !getC(k) && !(G.hist[k] || []).length : EX_K.includes(k) && !(G.ext && G.ext[k]) && !getC(k) && !(G.hist[k] || []).length;   // desligado e sem história no save: não aparece nas listas
const exAv = k => Object.fromEntries((k === 'ouro' ? EX_K : [k]).filter(x => EX_K.includes(x)).map(x => [x, 1]));   // "Jogar um campeonato": a Copa Ouro precisa dos campeões das outras três

// ===================== quem joga =====================
const exSA = () => G.teams.filter(t => t.foreign || (!t.ext && !t.lg && !t.l2));
const exForte = (a, b) => T(b).rep - T(a).rep || a - b;
function exVivos() {   // clubes que ainda estão na Libertadores ou na Sul-Americana
  const s = new Set(); ['lib', 'sula'].forEach(k => { const C = G.cont && G.cont[k]; if (!C || C.champ) return; (C.stage === 'g' ? C.teams : C.ties.flatMap(t => t.w != null ? [t.w] : [t.h, t.a]).concat(C.ent ? Object.values(C.ent).flat() : [])).forEach(id => s.add(id)); }); return s;
}
const exCamp = k => (G.hist[k] || []).filter(x => x.y < G.year).sort((a, b) => b.y - a.y);   // edições deste save, da mais nova para a mais antiga
function exSlib() {   // campeões da Libertadores deste save, depois os vices; o que faltar vem da força dos clubes, com limite por país
  const fora = new Set(G.cx.mund ? G.cx.mund.teams : []), out = [], n = c => out.filter(id => ctryOf(id) === c).length, put = id => { if (out.length < 16 && id && T(id) && !fora.has(id) && !out.includes(id)) out.push(id); };
  exCamp('lib').forEach(x => put(x.champ)); exCamp('lib').forEach(x => put(x.vice));
  const l = exSA().map(t => t.id).sort(exForte); l.forEach(id => { const c = ctryOf(id); if (n(c) < (c === 'BR' || c === 'AR' ? 5 : 2)) put(id); }); l.forEach(put); return out;
}
function exMerc(fora) {   // convite pelo tamanho da torcida, com as vagas por país de 2001
  const out = [], l = exSA().filter(t => !fora.has(t.id) && (t.foreign || t.div === 1 || t.div === 2)).sort((a, b) => b.pop - a.pop || a.id - b.id);
  Object.entries({ BR: 7, AR: 6, CL: 3, PY: 2, UY: 2 }).forEach(([c, n]) => l.filter(t => ctryOf(t.id) === c).slice(0, n).forEach(t => out.push(t.id)));
  l.forEach(t => { if (out.length < 20 && !out.includes(t.id) && t.foreign) out.push(t.id); }); l.forEach(t => { if (out.length < 20 && !out.includes(t.id)) out.push(t.id); }); return out;
}
function exConm(fora) {   // campeões do Nordeste e da Copa Verde, os melhores da Série A que sobraram e clubes dos outros nove países
  const br = [], out = [], ok = id => id && T(id) && !fora.has(id), liga = (standings(1) || []).concat(standings(2) || []).map(t => t.id);
  ['ne', 'verde'].forEach(k => { const C = G.cx[k], id = C && C.champ && [C.champ, C.vice].find(x => ok(x) && !br.includes(x)); if (id) br.push(id); });
  liga.forEach(id => { if (br.length < 5 && ok(id) && !br.includes(id)) br.push(id); }); out.push(...br);
  const l = G.teams.filter(t => t.foreign && ok(t.id)).map(t => t.id).sort(exForte); Object.entries({ AR: 3, CO: 1, CL: 1, UY: 1, PY: 1, EC: 1, PE: 1, BO: 1, VE: 1 }).forEach(([c, n]) => l.filter(id => ctryOf(id) === c).slice(0, n).forEach(id => out.push(id)));
  l.concat(liga).forEach(id => { if (out.length < 16 && ok(id) && !out.includes(id)) out.push(id); }); return out;
}
const EX_L = ['lib', 'slib', 'merc', 'conm', 'sula'];   // de onde vêm os campeões da Copa Ouro
function exOuro() {   // campeões do ano passado; quem ganhou duas ou faltou dá lugar ao campeão da Sul-Americana e, depois, aos vices
  const H = k => exCamp(k).find(x => x.y === G.year - 1), out = [], put = id => { if (out.length < 4 && id && T(id) && !out.includes(id)) out.push(id); }; if (!H('lib')) return [];
  EX_L.forEach(k => put((H(k) || {}).champ)); ['lib', 'sula', 'slib', 'merc', 'conm'].forEach(k => put((H(k) || {}).vice)); return out;
}
const exTri = id => { const n = exCamp('lib').filter(x => x.champ === id).length, v = exCamp('lib').filter(x => x.vice === id).length; return n ? (n > 1 ? n + ' vezes campeão' : 'Campeão') + ' da Libertadores' : v ? 'Vice da Libertadores' : 'Convidado'; };   // como o clube chegou à Supercopa
function exPares(ids) {   // a metade mais forte decide em casa; sem adversário do mesmo país quando dá
  const s = ids.slice().sort(exForte), n = s.length >> 1, top = s.slice(0, n), lo = s.slice(n); let best = null, bn = 99;
  for (let i = 0; i < 200 && bn; i++) { const p = R.shuffle(lo), c = p.filter((id, j) => ctryOf(id) === ctryOf(top[j])).length; if (c < bn) { bn = c; best = p; } }
  return R.shuffle(top.map((id, j) => newTie(best[j], id)));
}

// ===================== montagem =====================
const EX_KO = ['Oitavas de Final', 'Quartas de Final', 'Semifinal', 'Final'];
function exMake(k) {   // cria a edição do ano; Mercosul e Conmebol ficam à espera do sorteio de junho
  delete G.cx[k]; if (!exNoAno(k, G.year)) return;
  if (k === 'slib') { const l = exSlib(); if (l.length === 16) { G.cx.slib = mkC2('slib', { teams: l, ko: EX_KO.slice(), legs: [2, 2, 2, 2], ties: exPares(l) }); enter('slib', EX_KO[0]); } }
  if (k === 'ouro') { const l = exOuro(); if (l.length === 4) { G.cx.ouro = mkC2('ouro', { teams: l, ko: ['Semifinal', 'Final'], legs: [1, 1], ties: [newTie(l[0], l[3]), newTie(l[1], l[2])], x: { neu: 1, venue: 'Arena da Amazônia (Manaus)' } }); enter('ouro', 'Semifinal'); } }
  if (k === 'merc') G.cx.merc = mkC2('merc', { teams: [], ko: EX_KO.slice(1), legs: [2, 2, 2], x: { stage: 'g', adv: 'merc', wait: 1 } });
  if (k === 'conm') G.cx.conm = mkC2('conm', { teams: [], ko: EX_KO.slice(), legs: [2, 2, 2, 2], x: { wait: 1 } });
}
function exBuild() { EX_K.forEach(k => { if (exOn(k)) exMake(k); }); }   // chamada por buildExtra2
function exDraw(k) {   // sorteio de junho
  const C = G.cx[k], fora = exVivos(); ['merc', 'conm'].forEach(q => { if (q !== k && G.cx[q]) G.cx[q].teams.forEach(id => fora.add(id)); });
  const l = k === 'merc' ? exMerc(fora) : exConm(fora), n = k === 'merc' ? 20 : 16; delete C.wait; if (l.length < n) { delete G.cx[k]; return; }
  C.teams = l; l.forEach(id => { C.st[id] = { p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }; });
  if (k === 'merc') { C.groups = drawGroups(l, 5, { max: c => c === 'BR' || c === 'AR' ? 2 : 1 }); C.fix = grpFix(C.groups, 6); } else C.ties = exPares(l);
  const br = l.filter(id => ctryOf(id) === 'BR').map(tn); pushNews((k === 'merc' ? 'Sorteados os 5 grupos da Copa Mercosul ' : 'Sorteadas as oitavas da Copa Conmebol ') + G.year + '. Brasileiros: ' + br.join(', ') + '.', l.includes(G.me) ? 'club' : 'result');
  enter(k, k === 'merc' ? 'Fase de grupos' : EX_KO[0]);
}
function exTick() {   // chamada por calTick, depois de cada evento
  if (!exOk() || !G.cx || !G.nc || G.date < cdt(G.year, '06-20')) return 0; let n = 0; ['merc', 'conm'].forEach(k => { if (G.cx[k] && G.cx[k].wait) { exDraw(k); n++; } }); return n;
}
function exGrupos(C, Rk) {   // Mercosul: 5 primeiros e os 3 melhores segundos; o melhor pega o pior e quem saiu do mesmo grupo não se cruza nas quartas
  const v = id => { const s = C.st[id]; return [s.p, s.v, s.gp - s.gc, s.gp, T(id).rep]; }, by = (a, b) => { const x = v(a), y = v(b), i = x.findIndex((q, j) => q !== y[j]); return i < 0 ? 0 : y[i] - x[i]; };
  const q = Rk.map(r => r[0]).sort(by).concat(Rk.map(r => r[1]).sort(by).slice(0, 3)), g = id => C.groups.findIndex(x => x.includes(id)); let p = null;
  for (const o of [[7, 6, 5, 4], [6, 7, 5, 4], [7, 5, 6, 4], [5, 7, 6, 4], [6, 5, 7, 4], [5, 6, 7, 4]]) if (!p && o.every((j, i) => g(q[i]) !== g(q[j]))) p = o; p = p || [7, 6, 5, 4];
  C.ties = [0, 3, 1, 2].map(i => newTie(q[p[i]], q[i])); return q;
}

// ===================== datas (cdt mantém o dia da semana de 2027) =====================
function exDatas(k, y) {   // { g: grupos, k: mata-mata }
  if (k === 'slib') return { k: y % 4 === 3 ? [['06-19', '06-26'], ['06-29', '07-01'], ['07-04', '07-06'], ['07-09', '07-12']] : [['06-19', '06-22'], ['06-26', '06-29'], ['07-03', '07-06'], ['07-10', '07-13']] };   // sem Copa do Mundo, Copa América ou Mundial, a volta das oitavas da Copa do Brasil cai em 23/6
  if (k === 'ouro') return { k: ['07-15', '07-18'] };
  if (k === 'merc') return { g: ['07-21', '08-11', '08-18', '09-08', '09-15', '10-13'], k: [['10-20', '11-17'], ['12-08', '12-12'], ['12-15', '12-19']] };
  return { k: [['08-11', '08-18'], ['09-08', '09-15'], ['10-13', '10-20'], ['11-17', '12-08']] };
}
function exEventos(k) {
  if (!getC(k)) return []; const y = G.year, d = exDatas(k, y), e = (phase, i, md, leg) => Object.assign({ type: 'x', aux: true, k, phase, date: cdt(y, md) }, phase === 'g' ? { md: i } : { stage: i }, leg == null ? {} : { leg });
  return (d.g || []).map((m, i) => e('g', i, m)).concat(d.k.flatMap((p, s) => Array.isArray(p) ? p.map((m, j) => e('k', s, m, j)) : [e('k', s, p)]));
}
const exCal = cal => { if (exOk()) EX_K.forEach(k => { if (exOn(k)) exEventos(k).forEach(e => cal.push(e)); }); };   // chamada por buildCalR

// ===================== ligar e desligar =====================
// devolve 1 quando a mudança já vale nesta temporada; 0 quando fica para a próxima
function exSet(k, on) {
  G.ext = G.ext || {}; if (on) G.ext[k] = 1; else delete G.ext[k]; if (!G.nc || !G.f2 || !G.cx || !G.cal || G.ci >= G.cal.length) return 0;
  const C = getC(k), i0 = G.cal.findIndex(e => e.type === 'x' && e.k === k);
  if (on) {
    if (C) return 1; if (!exNoAno(k, G.year)) return 0; const d = exDatas(k, G.year), d0 = cdt(G.year, (d.g || d.k.flat())[0]); if (daysTo(G.date, d0) < 4) return 0;   // já passou ou está em cima
    exMake(k); if (!getC(k)) return 0; exEventos(k).forEach(calIns); exTick(); reschedule(); return 1;
  }
  if (!C) return 1; if (i0 >= 0 && i0 < G.ci) return 0;   // já começou: termina normalmente
  G.cal = G.cal.filter((e, i) => i < G.ci || e.type !== 'x' || e.k !== k); delete G.cx[k]; delete G.contOut[k]; return 1;
}
function exSit(k) {   // situação de um torneio, para Config. e para as telas
  const C = getC(k), on = !!(G.ext && G.ext[k]), y = G.year;
  if (C && C.champ) return `${tn(C.champ)} venceu a edição de ${y}.` + (on ? '' : ' Não volta no ano que vem.');
  if (C) return (C.wait ? `Sorteio em 20 de junho de ${y}.` : `Edição de ${y} em andamento.`).replace('em andamento', G.cal.findIndex(e => e.type === 'x' && e.k === k) >= G.ci ? 'definida, ainda não começou' : 'em andamento') + (on ? '' : ' Termina esta edição e não volta no ano que vem.');
  if (!on) return 'Desligado.'; let n = y + 1; while (!exNoAno(k, n)) n++; return `Próxima edição em ${n}.`;
}
const exCurto = k => { const C = getC(k); if (C && C.wait) return 'Sorteio em 20/06'; let n = G.year + 1; while (!exNoAno(k, n)) n++; return G.ext && G.ext[k] ? 'Volta em ' + n : 'Desligado'; };   // para o cartão da lista de competições
const exChip = (k, on, act) => `<button type="button" class="exo${on ? ' on' : ''}" data-a="${act}" data-k="${k}" aria-pressed="${on ? 'true' : 'false'}"><i class="exc">${arCupSvg(arCupOf(k), 46)}</i><span><b>${EX_N[k]}</b><small>${EX_TX[k]}</small></span><em>${on ? 'No save' : 'Fora'}</em></button>`;
const exForm = () => { const e = pick.ext = pick.ext || exAv('ouro'); return `<div class="lab">Torneios extintos</div><div class="exg" id="exg">${EX_K.map(k => exChip(k, e[k], 'pext')).join('')}</div><div class="mu" style="font-size:12px;margin-top:6px">Toque para tirar ou colocar cada um nesta carreira. Dá para mudar depois em Config.</div>`; };
const exPick = () => { const e = pick.ext || exAv('ouro'), o = {}; EX_K.forEach(k => { if (e[k]) o[k] = 1; }); return o; };   // escolha do formulário, só com os ligados
const exPanel = () => exOk() && G.mode !== 'av' ? panel('Torneios extintos', '🏺', `<div class="exg">${EX_K.map(k => exChip(k, G.ext && G.ext[k], 'extset').replace('</small>', `</small><small class="exs">${nwe(exSit(k))}</small>`)).join('')}</div><div class="mu" style="font-size:12px;margin-top:8px">Se o torneio ainda não começou neste ano, a mudança vale na hora. Senão, vale na próxima temporada. Supercopa e Copa Ouro não acontecem em ano de Copa do Mundo.</div>`) : '';
Object.assign(A, {
  pext(d) { const e = pick.ext; e[d.k] = e[d.k] ? 0 : 1; const b = $('#exg'); if (b) b.innerHTML = EX_K.map(k => exChip(k, e[k], 'pext')).join(''); },
  extset(d) { const k = d.k, on = !(G.ext && G.ext[k]), now = exSet(k, on); save(); render(); if (!now) alert2(on ? `${EX_N[k]} entra no seu save. ${exSit(k)}` : `A edição deste ano da ${EX_N[k]} já começou e vai até o fim. Depois ela sai do seu save.`); }
});

// ===================== cadastro =====================
const EX_Q = {
  slib: '16 clubes: todos os campeões da Libertadores deste save, depois os vices. As vagas que sobrarem vão aos clubes mais fortes da América do Sul, com limite por país. Mata-mata de ida e volta, decidido no agregado e nos pênaltis, em junho e julho. Não há edição em ano de Copa do Mundo, e quem está no Mundial de Clubes fica fora.',
  merc: '20 convidados pelo tamanho da torcida entre os clubes que já saíram da Libertadores e da Sul-Americana: 7 do Brasil, 6 da Argentina, 3 do Chile, 2 do Paraguai e 2 do Uruguai. São 5 grupos de 4, em ida e volta. Passam os 5 primeiros e os 3 melhores segundos. Quartas, semifinal e final em ida e volta. O sorteio sai em 20 de junho.',
  conm: '16 clubes que estão fora da Libertadores, da Sul-Americana e da Copa Mercosul: 5 do Brasil (campeões da Copa do Nordeste e da Copa Verde e os mais bem colocados do Brasileirão), até 3 da Argentina e 1 de cada um dos outros 8 países. Se faltar, entram os mais fortes que estiverem livres. Mata-mata de ida e volta, com pênaltis. O sorteio sai em 20 de junho.',
  ouro: 'Os campeões do ano anterior da Libertadores, da Supercopa Libertadores, da Mercosul e da Conmebol. Se um clube ganhou duas, ou se faltar um torneio, entram o campeão da Sul-Americana e depois os vices. Semifinal e final em jogo único na Arena da Amazônia, em Manaus. Não há edição em ano de Copa do Mundo.'
};
const exSvg = (k, s) => `<svg class="clg" viewBox="0 0 40 40" role="img" aria-label="${EX_N[k]}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
Object.assign(CP, { slib: [0, 0, 0, 2, 3.5, 6, 16], merc: [.5, .2, 2, 3, 5, 14], conm: [0, 0, 0, .6, 1.2, 2.5, 7], ouro: [0, 0, 0, 2, 6] });

// ----- logos: desenhos próprios, sem o ano; o da Conmebol refaz o logo original (exLogo) e segue a opção Escudos e logos oficiais -----
const EX_BL = (x, y, r, c, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${(r * .09).toFixed(2)}"/><g transform="translate(${x} ${y}) scale(${(r / 31.7).toFixed(4)})"><path fill="${c}" d="M0-28l11.200 6.300L8 -12.300H-7.500L-10.800-21.700zM-25 1.300l10.800-1.700 7.500 13.400L-13.300 20.800-24.700 14.700zM25 1.300L14.200-.4 6.700 13l6.600 7.800 11.400-6.100zM-7.500 28.600h15L10 31H-10z"/><path fill="none" stroke="${c}" stroke-width="1.700" d="M0-31v3M-10.800-21.700L-21-20M11.200-21.700L21-20M-7.500-12.300L-14.200-.4M8-12.300L14.200-.4M-6.700 13H6.700M-13.300 20.800l5.800 7.800M13.300 20.800l-5.800 7.800M-25 1.300L-29-9M25 1.300L29-9"/></g>`;
const EX_C = 'M198.300 12.500Q170 5.300 141.700 5.300C95 5.300 24.200 25 24.200 66.700C24.200 110 95 125.300 141.700 125.300Q180 125 196.700 116.700L202.800 94.200Q195 93 188.300 101Q170 118.700 141.700 118.700C105 118.700 67.500 97 67.500 66.700C67.500 35 105 10.800 141.700 10.800Q170 11 186 25Q195 32.500 202.800 31.700z';
const exCC = (r, n) => `<path fill="${n}" transform="matrix(-1 0 0 1 210 0)" d="${EX_C}"/><path fill="${r}" d="${EX_C}"/>`;   // os dois C entrelaçados, em 210 x 131
const exLogo = () => { const g = `${exCC('#e60000', '#0a0078')}<text x="105" y="152" text-anchor="middle" textLength="206" lengthAdjust="spacingAndGlyphs" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="22" fill="#0a0078">COPA CONMEBOL</text>`; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -20 222 200" width="444" height="400"><g stroke="#fff" stroke-width="9" stroke-linejoin="round">${g}</g><path fill="#fff" d="M105 12C70 20 62 45 62 66s14 48 43 54c29-6 43-33 43-54s-8-46-43-54z"/>${g}${EX_BL(105, 65, 31.7, '#0a0078', '#fff')}</svg>`; };   // com contorno branco, para aparecer também em fundo escuro
LGO.slib = exSvg('slib', '<path d="M20 1l2.600 3.200-1.300 3.200h-2.600L17.400 4.200z" fill="#c9ced6"/><path d="M10.500 14.500c-6-2.500-8 2-6.500 6.500 1.300 4 4 6.500 7.500 7M29.500 14.500c6-2.500 8 2 6.500 6.500-1.300 4-4 6.500-7.500 7" fill="none" stroke="#8f97a3" stroke-width="2.400"/><path d="M9.500 12.500q10.500-9 21 0l-1 3h-19z" fill="#f1f3f6"/><path d="M10.500 15.500h19q1 8-2.500 13-2 2.500-3.500 3h-7q-1.500-.5-3.500-3-3.500-5-2.500-13z" fill="#c9ced6"/><path d="M14 16q-.5 8 3 14h-1.500q-4-3.500-3.500-14z" fill="#fff"/><path d="M20 17.500l1.300 2.700 3 .4-2.200 2 .6 3-2.700-1.500-2.700 1.500.6-3-2.200-2 3-.4z" fill="#66752f"/><path d="M13 32.500h14l1.500 6h-17z" fill="#4a5622"/>');
LGO.merc = exSvg('merc', '<path d="M20 28L2 12.500l3.500-4z" fill="#b9831a"/><path d="M20 28L6 8.500 11.500 6z" fill="#f2c14a"/><path d="M20 28L12.500 5.500 18 5z" fill="#d9a02c"/><path d="M20 28l2-23 5.500.5z" fill="#ffe08a"/><path d="M20 28l8.500-22L34 8.500z" fill="#e3aa35"/><path d="M20 28L34.500 8.500l3.500 4z" fill="#b9831a"/><path d="M16.500 27h7l-1.500 7h-4z" fill="#f2c14a"/><path d="M12 34h16l1.500 5h-19z" fill="#1746c4"/>' + EX_BL(20, 7, 5.6, '#7a4c08', '#ffe08a'));
LGO.ouro = exSvg('ouro', EX_BL(20, 8.5, 7, '#8a5a0c', '#ffd766') + '<path d="M6 11.500h28q-1 11-10 13.500h-8Q7 22.500 6 11.500z" fill="#e8b33c"/><path d="M9 13.500q1.500 7 6.500 9.500-3-4.500-3-9.500z" fill="#fff0b8"/><path d="M17.500 25h5v7h-5z" fill="#0f5c43"/><path d="M12 32h16l3 3v4H9v-4z" fill="#14785a"/><path d="M9 35h22" stroke="#e8b33c" stroke-width="1.200"/>');
LGO.conm = exSvg('conm', `<g transform="translate(1 8.800) scale(.181)">${exCC('#e60000', '#3b49d8')}${EX_BL(105, 65, 31.7, '#0a0078', '#fff')}</g>`);
if (OF_LIB) { OFC['c:conm'] = _ofu['c:conm'] = 'data:image/svg+xml,' + encodeURIComponent(exLogo()); LGO.conm = LGO.conm.replace('<svg ', '<svg data-of="c:conm" '); }

// ----- competições: listas do jogo -----
EX_K.forEach((k, i) => {
  COMPS[k] = { n: EX_N[k], r: 'SA', t: k === 'merc' ? 'G' : 'K', ic: LGO[k] }; CONTN[k] = CN[k] = EX_N[k]; CKN[EX_N[k]] = k; ICON[k] = LGO[k]; QTXT[k] = EX_Q[k];
  AT_NM[k] = ['Supercopa', 'Mercosul', 'Conmebol', 'Copa Ouro'][i]; CP_TI[k] = ['da Supercopa Libertadores', 'da Mercosul', 'da Conmebol', 'da Copa Ouro'][i]; TR_V[k] = ['lib', 'sula', 'sula', 'taca'][i];
  NWW[k] = [1.1, .95, .7, 1.05][i]; FINW[k] = [1.6, 1.3, 1, 1.4][i]; AR_CK[k] = BJ_FAM[k] = BJ_CUP[k] = k;
});
KEYS.splice(KEYS.indexOf('rec') + 1, 0, ...EX_K); CALG[2][1].splice(CALG[2][1].indexOf('rec') + 1, 0, ...EX_K); AVG.find(g => g[0] === 'SA')[2].push(...EX_K); AVY.ouro = 2028;
Object.assign(BC, {
  slib: { base: [], pool: ['Globo', 'ESPN', 'Disney+', 'SporTV'], n: 2 }, merc: { base: [], pool: ['SBT', 'ESPN', 'CazéTV', 'Disney+'], n: 2 },
  conm: { base: [], pool: ['ESPN', 'Disney+', 'CazéTV'], n: 1 }, ouro: { base: [], pool: ['Globo', 'SporTV', 'CazéTV'], n: 2 }
});
Object.assign(TH, {
  slib: { c: ['#7C8C3A', '#2B3317', '#FFFFFF', '#C9CED6'], a: 0, b: 1, g: [3, 0], s: 0 },   // verde-oliva, oliva escuro, branco, prata
  merc: { c: ['#F2C14A', '#0B2C8C', '#FFFFFF', '#1E5BE0'], a: 0, b: 1, g: [0, 3], s: 0 },   // dourado, azul, branco, azul vivo
  conm: { c: ['#E60000', '#0A0078', '#FFFFFF', '#3B49D8'], a: 0, b: 1, g: [3, 0], s: 3 },   // vermelho, azul-marinho, branco, azul vivo
  ouro: { c: ['#E8B33C', '#0A3A2B', '#FFFFFF', '#14785A'], a: 0, b: 1, g: [0, 3], s: 2 }    // dourado, ônix escuro, branco, ônix
});

// ----- taças reais e as desenhadas, para quando os logos oficiais estão desligados -----
Object.assign(AR_FOTO, { slib: ['taca-supercopa-lib.png', 222 / 440, 1], merc: ['taca-mercosul.png', 179 / 440, 1], conm: ['taca-conmebol.png', 146 / 440, 1], ouro: ['taca-ouro.png', 203 / 440, 1] });
AR_CUP.slib = AR_CUP.copa;
AR_CUP.merc = [['G', 'M50 74L10 44l8-14z'], ['G', 'M50 74L20 28l14-9z'], ['G', 'M50 74L37 18l12-3z'], ['G', 'M50 74l1-59 12 3z'], ['G', 'M50 74l16-55 14 9z'], ['G', 'M50 74l32-44 8 14z'], ['G', 'M50 2a14 14 0 1 1 0 28 14 14 0 1 1 0-28z'], ['D', 'M50 74L19 29M50 74L35 18M50 74V30M50 74l15-56M50 74l31-45', 1.200], ['K', 'M38 72h24v6H38z'], ['G', 'M42 78h16l-3 24 6 22H39l6-22z'], ['K', 'M32 124h36v10H32zM24 134h52v16H24z']];
AR_CUP.conm = [['S', 'M34 36h5v78h-5zM43 36h5v78h-5zM52 36h5v78h-5zM61 36h5v78h-5z'], ['S', 'M50 2a22 22 0 1 1 0 44 22 22 0 1 1 0-44z'], ['D', 'M50 13l9 7-3 10H44l-3-10zM50 2v11M59 20l12-2M56 30l6 11M44 30l-6 11M41 20l-12-2', 1.400], ['K', 'M29 112h42v14H29zM22 126h56v24H22z']];
AR_CUP.ouro = [['G', 'M50 2a18 18 0 1 1 0 36 18 18 0 1 1 0-36z'], ['G', 'M14 18h72q-4 32-30 36H44Q18 50 14 18z'], ['W', 'M24 24q3 15 14 23', 2.400], ['G', 'M46 54h8v56h-8zM38 76h24v10H38z'], ['K', 'M40 60h20v14H40zM40 90h20v14H40z'], ['G', 'M34 124q6-14 16-18 10 4 16 18z'], ['K', 'M22 124h56l6 8v18H16v-18z']];

// ----- cara de cada torneio: cartaz (arte.js), barra Jogar (barra.js), topo (menus.js), partida ao vivo (aovivo.js) e pódio (campeao.js) -----
const EX_BG = {
  slib: () => {   // verde-oliva com faixas em ferradura, como o alto da taça, e linhas prateadas
    const f = (x, y, n, r) => Array.from({ length: n }, (_, i) => `<path d="M${x - r - i * 13} ${y + 150}V${y}a${r + i * 13} ${r + i * 13} 0 0 1 ${2 * (r + i * 13)} 0v150" stroke-width="${(7 - i * .8).toFixed(1)}" opacity="${(.62 - i * .07).toFixed(2)}"/>`).join('');
    return ['<radialGradient id="b" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#6f7f36"/><stop offset=".55" stop-color="#3d4a1e"/><stop offset="1" stop-color="#1a210c"/></radialGradient><linearGradient id="a" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f8fb"/><stop offset=".5" stop-color="#8f97a3"/><stop offset="1" stop-color="#dfe3e9"/></linearGradient>',
      `<path fill="url(#b)" d="M0 0h400v500H0z"/><g fill="none" stroke="url(#a)">${f(404, 30, 7, 16)}<g transform="rotate(180 -4 470)">${f(-4, 470, 7, 16)}</g></g><path d="M0 0h150L0 150z" fill="#1a210c" opacity=".5"/><path d="M400 500H250l150-150z" fill="#1a210c" opacity=".5"/>`];
  },
  merc: () => {   // azul com os gomos dourados da taça abrindo em leque nos cantos
    const g = (x, y, a0, n, da, r) => Array.from({ length: n }, (_, i) => { const a = a0 + i * da, p = q => `${(x + Math.cos(q) * r).toFixed(0)} ${(y + Math.sin(q) * r).toFixed(0)}`; return `<path d="M${x} ${y}L${p(a)} ${p(a + da * .86)}z" fill="url(#${i % 2 ? 'a' : 'c'})" opacity="${i % 2 ? .95 : .7}"/>`; }).join('');
    return ['<radialGradient id="b" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#2464ee"/><stop offset=".55" stop-color="#0d35a8"/><stop offset="1" stop-color="#051650"/></radialGradient><linearGradient id="a" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset="1" stop-color="#c98f22"/></linearGradient><linearGradient id="c" x2="1" y2="1"><stop offset="0" stop-color="#d9a02c"/><stop offset="1" stop-color="#8a5a0c"/></linearGradient>',
      `<path fill="url(#b)" d="M0 0h400v500H0z"/>${g(430, -30, 1.65, 6, .24, 170)}${g(-58, 558, -1.5, 6, .24, 170)}`];
  },
  conm: () => ['<radialGradient id="b" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1d1bb0"/><stop offset=".6" stop-color="#0c0a72"/><stop offset="1" stop-color="#050338"/></radialGradient>',   // azul-marinho com os dois C do logo nos cantos
    `<path fill="url(#b)" d="M0 0h400v500H0z"/><g fill="none"><circle cx="432" cy="-34" r="104" stroke="#e60000" stroke-width="44"/><circle cx="432" cy="-34" r="137" stroke="#fff" stroke-width="7"/><circle cx="-82" cy="582" r="104" stroke="#e60000" stroke-width="44"/><circle cx="-82" cy="582" r="137" stroke="#fff" stroke-width="7"/><circle cx="432" cy="-34" r="168" stroke="#3b49d8" stroke-width="22" opacity=".55"/><circle cx="-82" cy="582" r="168" stroke="#3b49d8" stroke-width="22" opacity=".55"/></g>`],
  ouro: () => {   // ônix verde com veios de ouro, como a base da taça
    const R1 = lvRng(1996), v = Array.from({ length: 9 }, (_, i) => { let x = -20, y = 20 + i * 58 + R1() * 30, p = `M${x} ${y.toFixed(0)}`; while (x < 420) { x += 40 + R1() * 40; y += (R1() - .6) * 60; p += `L${x.toFixed(0)} ${y.toFixed(0)}`; } return `<path d="${p}" stroke-width="${(1 + R1() * 2.6).toFixed(1)}" opacity="${(.35 + R1() * .5).toFixed(2)}"/>`; }).join('');
    const pl = Array.from({ length: 12 }, () => { const x = R1() * 400, y = R1() * 500, z = 50 + R1() * 90, a = R1() * 6; return `<path d="M${[0, 1.5, 3, 4.6].map(q => (x + Math.cos(a + q) * z).toFixed(0) + ' ' + (y + Math.sin(a + q) * z).toFixed(0)).join('L')}z" fill="${R1() < .5 ? '#1c9a72' : '#021a12'}" opacity="${(.12 + R1() * .2).toFixed(2)}"/>`; }).join('');
    return ['<radialGradient id="b" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#14785a"/><stop offset=".55" stop-color="#0a4232"/><stop offset="1" stop-color="#03150f"/></radialGradient><linearGradient id="a" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#c98a1c"/><stop offset="1" stop-color="#f7cf62"/></linearGradient>',
      `<path fill="url(#b)" d="M0 0h400v500H0z"/>${pl}<g fill="none" stroke="url(#a)" stroke-linejoin="round">${v}</g><rect x="-60" y="130" width="520" height="250" fill="#052a1f" opacity=".45"/>`];
  }
};
// letra, letra menor, destaque, título, fundo dos quadros
const EX_AR = {
  slib: ['#fff', '#e3e8d0', '#e4e9ef', 'linear-gradient(180deg,#fff,#c3c9d1 60%,#8f97a3)', '#161c0a'], merc: ['#fff', '#d5e0ff', '#ffd766', 'linear-gradient(180deg,#fff3c4,#f2c14a 60%,#c98f22)', '#051650'],
  conm: ['#fff', '#d9dcff', '#ffffff', 'linear-gradient(180deg,#fff,#fff)', '#080550'], ouro: ['#fff', '#dcefe6', '#f7cf62', 'linear-gradient(180deg,#fff0b8,#e8b33c 55%,#b9831a)', '#04231a']
};
const exFam = k => { const [d, s] = EX_BG[k](), v = EX_AR[k]; return { cup: k, fam: k, bg: "url('data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><defs>${d}</defs>${s}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "') center/cover no-repeat", css: `--ar1:${v[0]};--ar2:${v[1]};--ara:${v[2]};--art:${v[3]};--ark:${v[4]};` }; };
function exBar(k) {   // família da barra Jogar: [fundo, letra, letra menor, botão, letra do botão, borda]
  if (k === 'slib') { const g = bjG('a', [[0, '#f6f8fb'], [.5, '#8f97a3'], [1, '#dfe3e9']], 'x2="1" y2="1"'), a = (x, n) => bjN(n, i => `<path d="M${x - 14 - i * 9} 70V30a${14 + i * 9} ${14 + i * 9} 0 0 1 ${28 + i * 18} 0v40" stroke-width="${4.5 - i * .6}" opacity="${(.7 - i * .1).toFixed(1)}"/>`); return [`${bjR(230, `<g fill="none" stroke="url(#a)">${a(186, 5)}</g>`, g)},${bjL(60, `<g fill="none" stroke="url(#a)">${a(-4, 4)}</g>`, g)},linear-gradient(100deg,#2b3317,#55642a 60%,#2b3317)`, '#fff', '#e3e8d0', 'linear-gradient(180deg,#fff,#cdd3da 60%,#a3abb6)', '#161c0a', '#8f97a3']; }
  if (k === 'merc') { const g = bjG('a', [[0, '#ffe9a3'], [1, '#c98f22']], 'x2="1" y2="1"') + bjG('c', [[0, '#d9a02c'], [1, '#8a5a0c']], 'x2="1" y2="1"'); return [`${bjR(230, bjN(6, i => `<path d="M206 76L${96 + i * 34} ${-10 - (i % 5 ? 0 : 0)}h30z" fill="url(#${i % 2 ? 'a' : 'c'})" opacity=".9"/>`), g)},${bjL(50, '<path d="M-6 70L0 0h16zM-6 70L22 0h14z" fill="url(#a)" opacity=".85"/>', g)},linear-gradient(100deg,#0b2c8c,#1e5be0 60%,#0b2c8c)`, '#fff', '#d5e0ff', 'linear-gradient(180deg,#fff0b8,#f2c14a 60%,#d9a02c)', '#051650', '#5b82ff']; }
  if (k === 'conm') return [`${bjR(230, '<g fill="none"><circle cx="226" cy="32" r="62" stroke="#e60000" stroke-width="30"/><circle cx="226" cy="32" r="83" stroke="#fff" stroke-width="5"/><circle cx="226" cy="32" r="100" stroke="#3b49d8" stroke-width="14" opacity=".6"/></g>')},${bjL(50, '<g fill="none"><circle cx="-22" cy="32" r="38" stroke="#e60000" stroke-width="16"/><circle cx="-22" cy="32" r="51" stroke="#fff" stroke-width="3"/></g>')},linear-gradient(100deg,#080550,#1a18a0 60%,#0a0078)`, '#fff', '#d9dcff', 'linear-gradient(180deg,#fff,#e6e8ff)', '#0a0078', '#3b49d8'];
  const g = bjG('a', [[0, '#fff0b8'], [.5, '#c98a1c'], [1, '#f7cf62']]); return [`${bjR(230, '<g fill="none" stroke="url(#a)" stroke-linejoin="round"><path d="M96 70l30-26 26 6 34-34 44-6" stroke-width="3"/><path d="M60 70l40-40 34 4 30-40" stroke-width="1.600" opacity=".7"/><path d="M150 70l28-18 52 4" stroke-width="1.600" opacity=".8"/></g><path d="M150 0h80v40l-46-8z" fill="#1c9a72" opacity=".4"/>', g)},${bjL(70, '<path d="M0 20l22 12 14 34" fill="none" stroke="url(#a)" stroke-width="2.600"/>', g)},linear-gradient(100deg,#04231a,#0f5c43 60%,#052a1f)`, '#fff', '#dcefe6', 'linear-gradient(180deg,#fff0b8,#e8b33c 60%,#c98a1c)', '#03150f', '#2aa67f'];
}
Object.assign(MN_COR, { slib: { p: '#161c0a' }, merc: { p: '#051650' }, conm: { p: '#080550' }, ouro: { p: '#03150f' } });
Object.assign(AL_O, {
  slib: () => ['<linearGradient id="a" x2="1" y2="1"><stop stop-color="#f6f8fb"/><stop offset=".5" stop-color="#8f97a3"/><stop offset="1" stop-color="#dfe3e9"/></linearGradient>', `<g fill="none" stroke="url(#a)">${alLn(6, i => `M${-14 - i * 11} 210V100a${14 + i * 11} ${14 + i * 11} 0 0 1 ${28 + i * 22} 0v110`, i => 5 - i * .6)}</g>`],
  merc: () => ['<linearGradient id="a" x2="1" y2="1"><stop stop-color="#ffe9a3"/><stop offset="1" stop-color="#b9831a"/></linearGradient>', bjN(6, i => { const p = q => `${(-14 + Math.cos(q) * 104).toFixed(0)} ${(210 + Math.sin(q) * 104).toFixed(0)}`, a = -1.5 + i * .24; return `<path fill="url(#a)" opacity="${i % 2 ? .95 : .6}" d="M-14 210L${p(a)} ${p(a + .2)}z"/>`; })],
  conm: () => ['', '<g fill="none"><circle cx="-34" cy="168" r="56" stroke="#e60000" stroke-width="26"/><circle cx="-34" cy="168" r="75" stroke="#fff" stroke-width="5"/><circle cx="-34" cy="168" r="92" stroke="#3b49d8" stroke-width="14" opacity=".6"/></g>'],
  ouro: () => ['<linearGradient id="a" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#c98a1c"/><stop offset="1" stop-color="#f7cf62"/></linearGradient>', '<path d="M0 96l40 34 12 70H0z" fill="#1c9a72" opacity=".35"/><g fill="none" stroke="url(#a)" stroke-linejoin="round"><path d="M-4 60l34 32 8 40 40 72" stroke-width="3.400"/><path d="M-4 110l26 18 6 30 24 46" stroke-width="2"/><path d="M-4 20l52 58 12 44 46 40 20 44" stroke-width="1.400" opacity=".7"/></g>']
});
Object.assign(AL_F, {
  slib: { l: 'arch', bg: 'radial-gradient(75% 110% at 50% 30%,#6f7f36,#3d4a1e 60%,#1a210c)', s: 'rgba(18,23,8,.76)', ac: '#e4e9ef', ak: '#161c0a', p: ['#e4e9ef', '#161c0a'], r: '3px', o: ['slib'], g: ['v12', '#1a6c36', '#1f7b3e'], b: ['#2b3317', '#e4e9ef'], c: 'sq' },
  merc: { l: 'arch', bg: 'radial-gradient(75% 110% at 50% 30%,#2464ee,#0d35a8 60%,#051650)', s: 'rgba(4,18,66,.76)', ac: '#ffd766', ak: '#051650', p: ['none', 'g'], r: '8px', o: ['merc'], g: ['d', '#1a7038', '#1f7d3e'], b: ['#0b2c8c', '#ffd766'], c: 'cut' },
  conm: { l: 'arch', bg: 'radial-gradient(75% 110% at 50% 30%,#1d1bb0,#0c0a72 60%,#050338)', s: 'rgba(5,3,56,.76)', ac: '#ffffff', ak: '#0a0078', mb: '#e60000', p: ['#fff', '#0a0078'], r: '16px', o: ['conm'], g: ['c', '#1a7038', '#20803f'], b: ['#0a0078', '#fff'], c: 'pill' },
  ouro: { l: 'arch', bg: 'radial-gradient(75% 110% at 50% 30%,#14785a,#0a4232 60%,#03150f)', s: 'rgba(3,21,15,.78)', ac: '#f7cf62', ak: '#03150f', p: ['none', 'g'], r: '6px', o: ['ouro'], g: ['h', '#186935', '#1d763b'], b: ['#04231a', '#f7cf62'], c: 'cut' }
});
Object.assign(CP_S, {
  slib: () => `<g fill="none" stroke="#dfe3e9">${bjN(6, i => `<path d="M${92 - i * 14} 300V146a${88 + i * 14} ${88 + i * 14} 0 0 1 ${176 + i * 28} 0v154" stroke-width="${8 - i}" opacity="${(.75 - i * .1).toFixed(2)}"/>`)}</g>`,
  merc: () => bjN(9, i => { const a = -Math.PI + (i + .5) * Math.PI / 9, w = .15, p = q => `${(180 + Math.cos(q) * 190).toFixed(0)} ${(250 + Math.sin(q) * 236).toFixed(0)}`; return `<path d="M180 260L${p(a - w)} ${p(a + w)}z" fill="${i % 2 ? '#5b8cff' : '#0b2c8c'}" opacity=".8"/>`; }),
  conm: () => '<g fill="none"><path d="M98 60A122 122 0 1 1 98 240" stroke="#5a68ff" stroke-width="34"/><path d="M262 60A122 122 0 1 0 262 240" stroke="#e60000" stroke-width="34"/></g><circle cx="180" cy="150" r="84" fill="#fff" opacity=".16"/>',
  ouro: c => cpRays(16, 230, .07, c, .22) + `<circle cx="180" cy="150" r="106" fill="#0a4232" stroke="${c}" stroke-width="4"/>`
});
Object.assign(CP_F, {
  slib: { s: 'reto', p: [['linear-gradient(180deg,#fff,#cdd3da 55%,#a3abb6)', '#161c0a'], ['linear-gradient(180deg,#7c8c3a,#4a5622)', '#fff'], ['linear-gradient(180deg,#7c8c3a,#4a5622)', '#fff']], c: ['#e4e9ef', '#ffffff', '#a9ba5c'], f: 'est' },
  merc: { s: 'corte', p: [['linear-gradient(160deg,#fff0b8,#f2c14a 45%,#c98f22)', '#051650'], ['linear-gradient(160deg,#4d84ff,#1746c4)', '#fff'], ['linear-gradient(160deg,#3b72f0,#0d35a8)', '#fff']], c: ['#ffd766', '#ffffff', '#4d84ff'], f: 'tri' },
  conm: { s: 'mole', p: [['#ffffff', '#0a0078'], ['#e60000', '#fff'], ['#3b49d8', '#fff']], c: ['#ffffff', '#e60000', '#5a68ff'], f: 'bola' },
  ouro: { s: 'placa', p: [['linear-gradient(160deg,#fff0b8,#e8b33c 50%,#b9831a)', '#03150f'], ['linear-gradient(160deg,#1c9a72,#0f5c43)', '#fff'], ['linear-gradient(160deg,#1c9a72,#0f5c43)', '#fff']], c: ['#f7cf62', '#fff0b8', '#1c9a72'], f: 'los' }
});

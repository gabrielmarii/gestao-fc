/* Gestão FC: copas de clubes da base que faltavam no calendário: Copa do Brasil Sub-17 ('copa17') e Sub-15 ('copa15'), Supercopas do Brasil Sub-20 ('sup20') e Sub-17 ('sup17'),
   Libertadores Sub-20 ('lib20'), Copa Intercontinental Sub-20 ('int20') e Recopa Sul-Americana Sub-20 ('rec20', criada para o jogo: a Conmebol não tem uma). As chaves ficam em BS_K e, como as outras da base, em YOUTH (index.html).
   O motor é o das outras copas (mkC2, playV2, koRun2) e os jogos são os da base (simYouth). Cada copa usa o elenco de base da categoria (YKM, no index.html).
   - Copas do Brasil e Libertadores nascem no começo do ano (bsBuild). Supercopas, Recopa e Intercontinental, quando os dois campeões do ano ficam conhecidos (bsTick).
   - Formatos de 2026: calendário da CBF, Copa do Brasil Sub-15 (documentos técnicos da CBF) e regulamento da Conmebol. Fora da sala online (bsOk). */
'use strict';
const BS_N = { copa17: 'Copa do Brasil Sub-17', copa15: 'Copa do Brasil Sub-15', sup20: 'Supercopa do Brasil Sub-20', sup17: 'Supercopa do Brasil Sub-17', lib20: 'Libertadores Sub-20', int20: 'Copa Intercontinental Sub-20', rec20: 'Recopa Sul-Americana Sub-20' };
const bsOk = () => !!G && !G.on && !flOn() && (!G.mode || G.mode === 'av');

// ===================== quem joga =====================
const bsHist = (k, y) => (G.hist[k] || []).find(x => x.y === y);
const bsBR = () => G.teams.filter(t => !t.ext && !t.foreign);
const bsMe = () => { const t = T(G.me); return G.mode !== 'av' && t && !t.ext && !t.foreign && !t.lg && !t.l2; };   // o seu clube tem vaga garantida nas copas do Brasil, como no Brasileiro Sub-20
const bsForca = L => L.map(t => ({ id: t.id, v: t.rep + R.f(-9, 9) })).sort((a, b) => b.v - a.v).map(x => x.id);
function bsIds17() { const l = bsForca(bsBR()).slice(0, 32); if (bsMe()) humPut(l, 32); return l; }
function bsIds15() {   // o melhor de cada estado e mais 5 clubes; 8 grupos regionais, na ordem geográfica dos estados
  const o = bsForca(bsBR()), uf = id => T(id).uf, out = UFO.map(u => o.find(id => uf(id) === u)).filter(Boolean);
  if (bsMe() && !out.includes(G.me)) out[out.findIndex(id => uf(id) === me().uf)] = G.me;
  o.forEach(id => { if (out.length < 32 && !out.includes(id)) out.push(id); });
  return out.sort((a, b) => UFO.indexOf(uf(a)) - UFO.indexOf(uf(b)) || T(b).rep - T(a).rep);
}
// Libertadores Sub-20: um clube de cada país da Conmebol, o campeão do ano anterior e mais um do país-sede. Em 2027 valem os classificados reais que existem no jogo.
const BS_SA = ['AR', 'BO', 'BR', 'CL', 'CO', 'EC', 'PE', 'PY', 'UY', 'VE'];
const BS_27 = { BR: 'Vasco', AR: 'Huracán', CL: 'Santiago Wanderers', CL2: 'Universidad Católica', CO: 'Deportes Tolima', EC: 'LDU Quito', PE: 'Academia Cantolao', PY: 'Cerro Porteño', PY2: 'Nacional (PAR)', UY: 'Peñarol' };
const BS_SD = [   // sede: 2027 é a real; depois, rodízio
  ['PY', 'Paraguai', 'Estadio Defensores del Chaco (Assunção)', 'Estadio La Nueva Olla (Assunção)'], ['UY', 'Uruguai', 'Estadio Centenario (Montevidéu)', 'Gran Parque Central (Montevidéu)'], ['CL', 'Chile', 'Estadio Nacional (Santiago)', 'Estadio El Teniente (Rancagua)'],
  ['BR', 'Brasil', 'Arena Barueri (Barueri)', 'Estádio Nabi Abi Chedid (Bragança Paulista)'], ['PE', 'Peru', 'Estadio Nacional (Lima)', 'Estadio Alejandro Villanueva (Lima)'], ['CO', 'Colômbia', 'Estadio Metropolitano de Techo (Bogotá)', 'Estadio El Campín (Bogotá)'], ['EC', 'Equador', 'Estadio Banco Guayaquil (Quito)', 'Estadio Rodrigo Paz Delgado (Quito)']];
const bsSede = y => BS_SD[(y - 2027 + 70) % 7];
function bsLib() {   // [clubes, grupos]
  const y = G.year, out = [], put = id => { if (id && T(id) && !out.includes(id)) { out.push(id); return 1; } return 0; }, nm = n => (G.teams.find(t => t.name === n) || {}).id;
  const rank = c => c === 'BR' ? bsForca(bsBR().filter(t => t.div === 1)) : saRank(c), h = bsHist('lib20', y - 1), sd = bsSede(y)[0];
  if (h) put(h.champ);
  BS_SA.forEach(c => {
    const s = c === 'BR' && (bsHist('sup20', y - 1) || bsHist('sub20', y - 1)), l = [s && s.champ, s && s.vice, y === 2027 && nm(BS_27[c]), ...rank(c)]; l.some(put);
    if (c === sd || (y === 2027 && !h && c === 'CL')) [y === 2027 && nm(BS_27[c + '2']), ...rank(c)].some(put);
  });
  if (out.length !== 12) return null;
  return [out, drawGroups(out, 3, { max: () => 1 })];
}
function bsGrupos(C, Rk) {   // passam os 3 primeiros e o melhor segundo; 1º do A x melhor segundo e 1º do B x 1º do C
  const v = id => { const s = C.st[id]; return [s.p, s.gp - s.gc, s.gp, T(id).rep]; }, by = (a, b) => { const x = v(a), y = v(b), i = x.findIndex((q, j) => q !== y[j]); return i < 0 ? 0 : y[i] - x[i]; };
  const W = Rk.map(r => r[0]), s = Rk.map(r => r[1]).sort(by)[0]; C.ties = [newTie(W[0], s), newTie(W[1], W[2])]; return W.concat(s);
}

// ===================== montagem =====================
Object.assign(KOW, { copa17: ['Primeira Fase', 'Oitavas de Final', 'Quartas de Final', 'Semifinal', 'Final'], copa15: ['Oitavas de Final', 'Quartas de Final', 'Semifinal', 'Final'], sup20: ['Final'], sup17: ['Final'], lib20: ['Semifinal', 'Final'], int20: ['Final'], rec20: ['Final'] });
Object.assign(CP, { copa17: [0, 0, 0, .03, .06, .1, .2, .6], copa15: [.005, .002, .02, .03, .05, .1, .3], sup20: [0, 0, 0, .5], sup17: [0, 0, 0, .3], lib20: [.03, .01, .1, .2, 1], int20: [0, 0, 0, 1.2], rec20: [0, 0, 0, .8] });
function bsMake(k) {
  if (k === 'copa17') { const l = bsIds17(), t = l.slice(0, 16), b = R.shuffle(l.slice(16)); if (l.length === 32) G.cx.copa17 = mkC2(k, { teams: l, ko: KOW[k].slice(), legs: [1, 2, 2, 2, 1], ties: R.shuffle(t.map((id, i) => newTie(b[i], id))) }); }
  if (k === 'copa15') { const l = bsIds15(), g = [0, 1, 2, 3, 4, 5, 6, 7].map(i => l.slice(i * 4, i * 4 + 4)); if (l.length === 32) G.cx.copa15 = mkC2(k, { groups: g, fix: grpFix(g, 3), ko: KOW[k].slice(), legs: [1, 1, 1, 1], x: { adv: 'c15', neuFrom: 1, venue: 'Granja Comary (Teresópolis)', b3: 1 } }); }
  if (k === 'lib20') { const l = bsLib(), s = bsSede(G.year); if (l) { G.cx.lib20 = mkC2(k, { groups: l[1], fix: grpFix(l[1], 3), ko: KOW[k].slice(), legs: [1, 1], x: { adv: 'l20', neu: 1, venue: s[2], vs: [s[2], s[3]], sede: s[1], b3: 1 } }); } }
  if (getC(k)) enter(k, G.cx[k].groups ? 'Fase de grupos' : KOW[k][0]);
}
function bsBuild() { if (bsOk()) ['copa17', 'copa15', 'lib20'].forEach(bsMake); }   // chamada por buildExtra2
function bsFinal(k, a, b, x, tx) {   // decisão entre os dois campeões: a Recopa em ida e volta, as demais em jogo único
  G.cx[k] = mkC2(k, { teams: [a, b], ko: ['Final'], legs: [k === 'rec20' ? 2 : 1], ties: [newTie(a, b)], x }); pushNews(BS_N[k] + ' ' + G.year + ': ' + tn(a) + tx[0] + ' x ' + tn(b) + tx[1] + '.', [a, b].includes(G.me) ? 'club' : 'result'); enter(k, 'Final');
}
function bsSup(k, l, c) {   // campeão do Brasileiro (manda o jogo) x campeão da Copa do Brasil; se for o mesmo, joga o vice do Brasileiro
  const L = getC(l), C = getC(c); if (G.cx[k] || !L || !C || !L.champ || !C.champ || !bsVem(k)) return;
  const s = L.champ === C.champ; bsFinal(k, L.champ, s ? L.vice : C.champ, null, [s ? ' (campeão do Brasileiro e da Copa)' : ' (campeão do Brasileiro)', s ? ' (vice do Brasileiro)' : ' (campeão da Copa do Brasil)']);
}
function bsInt() {   // campeão da Libertadores Sub-20 x campeão da Youth League; anos ímpares na casa do sul-americano, pares na do europeu
  const L = getC('lib20'), U = bsHist('uyl', G.year); if (G.cx.int20 || !L || !L.champ || !U || !T(U.champ) || !bsVem('int20')) return;
  const h = G.year % 2 ? [L.champ, U.champ] : [U.champ, L.champ], tx = id => id === L.champ ? ' (campeão da Libertadores Sub-20)' : ' (campeão da Youth League)'; bsFinal('int20', h[0], h[1], null, h.map(tx));
}
function bsRec() {   // campeão da Libertadores Sub-20 (decide em casa) x campeão do ano anterior; se for o mesmo clube, ou na primeira edição, entra o vice
  const L = getC('lib20'), a = bsHist('lib20', G.year - 1); if (G.cx.rec20 || !L || !L.champ || !bsVem('rec20')) return;
  const o = a && T(a.champ) && a.champ !== L.champ ? a.champ : L.vice; bsFinal('rec20', o, L.champ, null, [o === L.vice ? ' (vice da Libertadores Sub-20)' : ' (campeão de ' + (G.year - 1) + ')', ' (campeão da Libertadores Sub-20)']);
}
function bs3(k) {   // disputa do 3º lugar entre os eliminados na semifinal, simulada antes da final
  const C = getC(k), n = C && C.ko.length - 1; if (!C || !C.b3 || C.x3 || C.stage !== n || C.champ) return;
  const S = C.hist[C.hist.length - 1].ties.map(t => t.w === t.h ? t.a : t.h), res = simC(k, T(S[0]), T(S[1]), { cup: true, nl: true, neu: true }), t = Object.assign(newTie(S[0], S[1]), { hg: res.hg, ag: res.ag, pen: res.pen, w: res.w }); C.x3 = t;
  if (S.includes(G.me)) { const w = t.w === G.me; G.contOut[k] = w ? '3º lugar' : '4º lugar'; if (res.ym) { res.ym.round = 'Disputa do 3º lugar'; yLog(res.ym); } pushNews(CONTN[k] + ', disputa do 3º lugar: ' + tn(t.h) + ' ' + t.hg + ' x ' + t.ag + ' ' + tn(t.a) + (t.pen ? ' (pênaltis ' + t.pen.join(' x ') + ')' : '') + '.', 'result'); }
}
function bsTick() {   // chamada por calTick, depois de cada evento
  if (!bsOk() || !G.cx) return; const m = NWQ.k; try { bs3('copa15'); bs3('lib20'); } finally { NWQ.k = m; }
  bsSup('sup20', 'sub20', 'copa20'); bsSup('sup17', 'sub17', 'copa17'); bsRec(); bsInt();
}

// ===================== datas (cdt mantém o dia da semana de 2027) =====================
const BS_D = {
  lib20: { g: ['03-08', '03-11', '03-14'], k: ['03-18', '03-21'] },
  copa17: { k: ['02-23', ['03-16', '03-23'], ['04-20', '04-27'], ['05-11', '05-18'], '05-25'] },
  copa15: { g: ['04-26', '05-10', '05-24'], k: ['06-14', '07-26', '07-29', '08-01'] },
  rec20: { k: [['04-07', '04-14']] }, int20: { k: ['09-02'] }, sup20: { k: ['12-09'] }, sup17: { k: ['12-16'] }
};
const bsD0 = k => cdt(G.year, [].concat((BS_D[k].g || BS_D[k].k)[0])[0]);
const bsVem = k => G.cal.some((e, i) => i >= G.ci && e.type === 'x' && e.k === k);   // a data ainda está no calendário
function bsEventos(k) {
  const y = G.year, d = BS_D[k], e = (phase, i, md, leg) => Object.assign({ type: 'x', aux: true, k, phase, date: cdt(y, md) }, phase === 'g' ? { md: i } : { stage: i }, leg == null ? {} : { leg });
  return (d.g || []).map((m, i) => e('g', i, m)).concat(d.k.flatMap((p, s) => Array.isArray(p) ? p.map((m, j) => e('k', s, m, j)) : [e('k', s, p)]));
}
const bsCal = cal => { if (bsOk()) BS_K.forEach(k => { if (getC(k) || !BS_D[k].g && BS_D[k].k.length === 1) bsEventos(k).forEach(e => cal.push(e)); }); };   // chamada por buildCalR
function bsMigrate() {   // save em andamento: entra o que ainda não começou neste ano
  if (!bsOk() || G.mode || !G.f2 || !G.nc || !G.cx || !G.cal || G.ci >= G.cal.length) return; let n = 0;
  BS_K.forEach(k => {
    if (getC(k) || G.cal.some(e => e.type === 'x' && e.k === k) || daysTo(G.date, bsD0(k)) < 4) return;
    if (k === 'int20' || k === 'rec20' ? !getC('lib20') : k === 'sup17' && !getC('copa17')) return;   // sem um dos torneios que classificam, não há edição neste ano
    if (BS_D[k].g || BS_D[k].k.length > 1) { bsMake(k); if (!getC(k)) return; } bsEventos(k).forEach(calIns); n++;
  });
  if (n) bsTick();
}

// ===================== textos =====================
const BS_ES = { sup20: 'Sai do Brasileiro Sub-20 e da Copa do Brasil Sub-20 deste ano. Jogo em 9 de dezembro.', sup17: 'Sai do Brasileiro Sub-17 e da Copa do Brasil Sub-17 deste ano. Jogo em 16 de dezembro.', int20: 'Campeão da Libertadores Sub-20 contra campeão da Youth League deste ano. Jogo em setembro.', rec20: 'Campeão da Libertadores Sub-20 deste ano contra o campeão do ano anterior. Jogos em abril.' };
const bsSit = k => G.cal && bsVem(k) && BS_ES[k] ? BS_ES[k] : 'A primeira edição neste save começa em ' + (G.year + 1) + '.';
const bsCurto = k => G.cal && bsVem(k) ? (k === 'rec20' ? 'Em abril' : k === 'int20' ? 'Em setembro' : 'Em dezembro') : 'Estreia em ' + (G.year + 1);
Object.assign(QTXT, {
  copa17: '32 clubes (os melhores do país por reputação, mais o seu), de fevereiro a maio. Primeira fase e final em jogo único; oitavas, quartas e semifinal em ida e volta. Joga o seu elenco Sub-17. O campeão vai à Supercopa Sub-17.',
  copa15: '32 clubes, com representantes de todos os estados, em 8 grupos regionais de turno único, a partir de abril. Os 2 primeiros vão às oitavas. Tudo em jogo único, com pênaltis; das quartas em diante, em sede única, na Granja Comary. O 3º lugar é simulado. Joga o seu elenco Sub-15, com nomes criados pelo jogo.',
  sup20: 'Jogo único em dezembro entre o campeão do Brasileiro Sub-20, que joga em casa, e o campeão da Copa do Brasil Sub-20. Se for o mesmo clube, entra o vice do Brasileiro. O vencedor vai à Libertadores Sub-20 do ano seguinte.',
  sup17: 'Jogo único em dezembro entre o campeão do Brasileiro Sub-17, que joga em casa, e o campeão da Copa do Brasil Sub-17. Se for o mesmo clube, entra o vice do Brasileiro.',
  lib20: '12 clubes em março, em sede única: um de cada país da Conmebol, o campeão do ano anterior e mais um do país-sede. O Brasil manda o campeão da Supercopa Sub-20. São 3 grupos de 4 em turno único; passam os 3 primeiros e o melhor segundo. Semifinal e final em jogo único, com pênaltis. O 3º lugar é simulado. Em 2027 a sede é o Paraguai e valem os classificados reais que existem no jogo.',
  int20: 'Jogo único em setembro entre o campeão da Libertadores Sub-20 e o campeão da UEFA Youth League do ano. Em ano ímpar, na casa do sul-americano; em ano par, na do europeu.',
  rec20: 'Ida e volta em abril entre o campeão da Libertadores Sub-20, que decide em casa, e o campeão do ano anterior. Se for o mesmo clube, ou na primeira edição do save, entra o vice. Criada para o jogo: na vida real a Conmebol não tem uma Recopa de base.'
});

// ===================== cadastro e visual =====================
const bsSvg = (k, s) => `<svg class="clg" viewBox="0 0 40 40" role="img" aria-label="${BS_N[k]}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
const bsNum = (x, y, s, f, t) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" fill="${f}">${t}</text>`;
const bsLarga = (bg, ring, t) => `<circle cx="20" cy="20" r="18" fill="${bg}" stroke="${ring}" stroke-width="3"/><path d="M12.500 10h15c0 7-3 11-7.500 11S12.500 17 12.500 10z" fill="#F2C230"/><path d="M12.800 11.500c-5 0-5 7 1.500 8M27.200 11.500c5 0 5 7-1.500 8" fill="none" stroke="#F2C230" stroke-width="2.200"/><path d="M18.300 21h3.400v4h-3.400zM14 25h12l1.500 5h-15z" fill="#F2C230"/>${bsNum(20, 17.400, 7, bg, t)}`;
const bsSupS = (bg, ring, t) => `<path d="M20 2l15.500 5v12c0 9.500-6.500 16-15.500 19C11 35 4.500 28.500 4.500 19V7z" fill="${bg}" stroke="${ring}" stroke-width="2.400"/><path d="M13.500 9h13q.8 8-4 11.500V24h3l1.200 3.500H13.300L14.500 24h3v-3.500Q12.700 17 13.500 9z" fill="#F4F6FA"/><path d="M20 10.500l1.200 2.400 2.700.4-2 1.900.5 2.600-2.400-1.200-2.400 1.200.5-2.600-2-1.900 2.700-.4z" fill="${bg}"/>${bsNum(20, 34, 6.500, '#fff', t)}`;
Object.assign(LGO, {
  copa17: bsSvg('copa17', bsLarga('#1D5B2A', '#8BD63F', '17')), copa15: bsSvg('copa15', bsLarga('#7A2E0E', '#FF9F2E', '15')),
  sup20: bsSvg('sup20', bsSupS('#0B4F8A', '#19B5A0', '20')), sup17: bsSvg('sup17', bsSupS('#1F6B34', '#F2C230', '17')),
  lib20: bsSvg('lib20', `<circle cx="20" cy="20" r="18" fill="#111" stroke="#E2BC4A" stroke-width="2.200"/><circle cx="20" cy="7" r="2" fill="#E2BC4A"/><path d="M17 9.500h6l-1 2.500h-4zM13.500 12.500h13c0 5.500-2.800 8.200-4.700 9.200v2.600h-3.600v-2.600c-1.900-1-4.700-3.700-4.700-9.200z" fill="#E2BC4A"/><path d="M13.500 14c-3 0-3.500 3.600 0 5M26.500 14c3 0 3.500 3.600 0 5" fill="none" stroke="#E2BC4A" stroke-width="1.500"/><path d="M14.500 24.300h11l1 2.700h-13z" fill="#D12F2F"/>${bsNum(20, 34.500, 7, '#fff', 'SUB-20').replace('font-size="7"', 'font-size="6"')}`),
  int20: bsSvg('int20', `<circle cx="20" cy="20" r="18" fill="#101B4D" stroke="#5FD0FF" stroke-width="2"/><g fill="none" stroke="#5B6BA8" stroke-width="1.200"><circle cx="20" cy="17" r="10.500"/><ellipse cx="20" cy="17" rx="4.800" ry="10.500"/><path d="M9.500 17h21"/></g><path d="M20 8l2.600 5.300 5.900.9-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.9z" fill="#F2C230"/>${bsNum(20, 34, 6, '#fff', 'SUB-20')}`),
  rec20: bsSvg('rec20', `<path d="M20 2l15.500 5v12c0 9.500-6.500 16-15.500 19C11 35 4.500 28.500 4.500 19V7z" fill="#0B2F7A" stroke="#9FD0FF" stroke-width="2.400"/><path d="M20 6c3 3.500 4.500 6.500 4.500 9.500a4.500 4.500 0 0 1-9 0C15.500 12.500 17 9.500 20 6z" fill="#F4F6FA"/><path d="M11 13c0 7 3.500 10 7.500 10.500V25H15l-1.200 3h12.400L25 25h-3.500v-1.500C25.500 23 29 20 29 13" fill="none" stroke="#F2C230" stroke-width="2"/>${bsNum(20, 34, 6, '#fff', '20')}`)
});
if (OF_LIB) ['copa17', 'copa15'].forEach(k => { LGO[k] = LGO[k].replace('<svg ', `<svg data-of="c:${k}" `); });   // com os logos oficiais ligados: a taça da Copa do Brasil com a categoria (OFA, no index.html)
BS_K.forEach((k, i) => {
  COMPS[k] = { n: BS_N[k], r: ['BR', 'BR', 'BR', 'BR', 'SA', 'WD', 'SA'][i], t: k === 'copa15' || k === 'lib20' ? 'G' : 'K', ic: LGO[k] }; CONTN[k] = CN[k] = BS_N[k]; CKN[BS_N[k]] = k; ICON[k] = LGO[k];
  AT_NM[k] = ['Copa Sub-17', 'Copa Sub-15', 'Supercopa Sub-20', 'Supercopa Sub-17', 'Libertadores Sub-20', 'Intercontinental Sub-20', 'Recopa Sub-20'][i];
  CP_TI[k] = ['da Copa do Brasil Sub-17', 'da Copa do Brasil Sub-15', 'da Supercopa Sub-20', 'da Supercopa Sub-17', 'da América Sub-20', 'Intercontinental Sub-20', 'da Recopa Sub-20'][i];
  TR_V[k] = ['copa', 'base', 'taca', 'taca', 'lib', 'taca', 'taca'][i]; NWW[k] = [.4, .3, .5, .4, .6, .6, .5][i]; if (i < 2) AR_CK[k] = BJ_FAM[k] = 'copa'; if (k === 'lib20') AR_CK[k] = BJ_FAM[k] = 'lib';
});
Object.assign(BC, {
  copa17: { base: ['SporTV'], pool: ['CazéTV', 'GE TV', 'Nosso Futebol'], n: 1 }, copa15: { base: [], pool: ['CBF TV', 'CazéTV', 'GE TV'], n: 1 }, sup20: { base: ['SporTV'], pool: ['CazéTV', 'GE TV'], n: 1 },
  sup17: { base: ['SporTV'], pool: ['CazéTV', 'GE TV'], n: 1 }, lib20: { base: [], pool: ['ESPN', 'Disney+', 'SporTV'], n: 1 }, int20: { base: [], pool: ['ESPN', 'Disney+', 'SporTV'], n: 1 }, rec20: { base: [], pool: ['ESPN', 'Disney+', 'SporTV'], n: 1 }
});
Object.assign(TH, {
  copa17: { c: ['#8BD63F', '#1D5B2A', '#F2C230', '#FFFFFF'], a: 0, b: 1, g: [0, 2], s: 2 }, copa15: { c: ['#FF9F2E', '#7A2E0E', '#F2C230', '#FFFFFF'], a: 0, b: 1, g: [0, 2], s: 2 },
  sup20: { c: ['#19B5A0', '#0B4F8A', '#FFFFFF', '#F2C230'], a: 0, b: 1, g: [0, 2], s: 0 }, sup17: { c: ['#F2C230', '#1F6B34', '#FFFFFF', '#8BD63F'], a: 0, b: 1, g: [0, 2], s: 0 },
  lib20: { c: ['#E2BC4A', '#0A0A0A', '#FFFFFF', '#D12F2F'], a: 0, b: 0, g: [3, 0], s: 3, sat: .42 }, int20: { c: ['#5FD0FF', '#101B4D', '#F2C230', '#FFFFFF'], a: 0, b: 1, g: [0, 2], s: 0 },
  rec20: { c: ['#9FD0FF', '#0B2F7A', '#F2C230', '#FFFFFF'], a: 0, b: 1, g: [0, 2], s: 0 }
});

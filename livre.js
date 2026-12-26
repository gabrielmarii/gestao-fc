/* Gestão FC: modo livre, na temporada online (G.on.fl) e na carreira sozinho (G.fl).
   Os clubes dos técnicos disputam todas as competições de clubes numa temporada só: Série A, Copa do Brasil, estadual, Copa do Nordeste, Copa Verde,
   Sul-Sudeste, Supercopa, Recopa, Libertadores, Sul-Americana, Mundial, Intercontinental, Champions, Europa League, Conference, as cinco grandes ligas da
   Europa e as copas e supercopas nacionais delas. flOn() (index.html) diz se o modo está ligado; o motor chama as funções fl* nos pontos em que o mundo muda.
   - A sala é livre quando o texto do clube traz o quarto campo L ("Flamengo|200|2|L"). Quem entra também manda o L: é assim que se sabe que a versão dele aceita.
   - Em cada competição o técnico ocupa a vaga do clube mais fraco (humPut). Nas ligas da Europa ele é convidado: a campanha fica em G.gt[liga][clube],
     porque t.s é a da Série A. Quem cedeu a vaga continua na liga no ano seguinte (flTable).
   - A Europa joga de janeiro a dezembro (sem G.eu), com as ligas em turno único, e as supercopas viram um torneio de 4 clubes.
   - flCal() refaz as datas: no máximo um jogo de cada técnico por dia. Por isso nada é remarcado e o cansaço passa mais rápido (abRest).
   - Sozinho não há troca de clube nem demissão, porque as vagas são do clube escolhido no começo.
   No online tudo aqui precisa dar o mesmo resultado em todos os aparelhos: usar flI() e hum(), nunca G.me. */
'use strict';
const FL_SUP = ['sup', 'rec', 'usup', 'csh', 'dfls', 'tdc', 'sita', 'sesp'];
const FL_UE = ['ucl', 'uel', 'uecl', 'facup', 'eflc', 'cdr', 'cit', 'dfb', 'cdf'];
// ordem das telas; 'est' vira o estadual de cada técnico
const FL_G = [['Brasil', ['liga', 'copa', 'est', 'ne', 'verde', 'ss', 'sup']], ['América do Sul e mundo', ['lib', 'sula', 'rec', 'mund', 'inter']], ['Europa', ['ucl', 'uel', 'uecl', 'usup']], ['Ligas europeias', LGS.slice()], ['Copas e supercopas da Europa', ['facup', 'eflc', 'csh', 'cdr', 'sesp', 'cit', 'sita', 'dfb', 'dfls', 'cdf', 'tdc']]];
const flI = () => G.on ? G.on.ids : [G.me];   // clubes comandados por técnicos
const flZ = () => ({ p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 });

// ---------- tabelas dos convidados ----------
const flGuest = (l, id) => Object.create(T(id), { s: { value: G.gt[l][id], writable: true, enumerable: true } });   // o mesmo clube, com a campanha dele naquela liga
function flIds(l) {   // lista com convidados: procura pelo número do clube, não pelo objeto
  const at = t => l.findIndex(x => x.id === (t && t.id));
  Object.defineProperties(l, { indexOf: { value: at }, includes: { value: t => at(t) >= 0 } }); return l;
}
function flTable(l) {   // a liga sem os convidados, com quem cedeu a vaga de volta no meio da tabela (vagas europeias, acesso e queda)
  const on = new Set(G.div[l] || []), out = G.teams.filter(t => t.lg === l && !on.has(t.id)).sort((a, b) => b.rep - a.rep);
  if (!(G.res[l] && G.res[l].length)) return G.teams.filter(t => t.lg === l).sort((a, b) => b.rep - a.rep);
  const st = G.div[l].map(T).filter(t => !hum(t.id)).sort((a, b) => b.s.p - a.s.p || b.s.v - a.s.v || (b.s.gp - b.s.gc) - (a.s.gp - a.s.gc) || b.s.gp - a.s.gp || b.rep - a.rep);
  st.splice(st.length >> 1, 0, ...out); return st;
}

// ---------- começo do ano ----------
function flPrep() {   // antes de montar as competições: todos os técnicos na Série A e fora das fases preliminares
  const by = (a, b) => b.rep - a.rep, br = d => G.teams.filter(t => !t.foreign && !t.ext && t.div === d && !hum(t.id)).sort(by);
  humT().forEach(h => { const d0 = h.div || 5; if (d0 === 1) return; for (let d = 1; d < d0; d++) { const x = br(d).pop(); if (x) x.div = d + 1; } h.div = 1; delete h.grp; delete h.cg; });
  if (G.qual && G.qual.libP) G.qual.libP = G.qual.libP.filter(id => !hum(id));
  G.eu = null; G.gt = {};
}
const flKey = f => flOn() ? id => hum(id) ? 'H' : f(id) : f;   // sorteio de grupos: um técnico em cada grupo
function flSplit(ties) {   // primeira fase das copas: os técnicos não se enfrentam logo de cara
  if (flOn()) ties.forEach(t => { if (!hum(t.h) || !hum(t.a)) return; const o = ties.find(x => !hum(x.h) && !hum(x.a)); if (o) { const x = o.h; o.h = t.a; t.a = x; } });
  return ties;
}
function flTwo(a, b) { flI().forEach((id, i) => { const l = i % 2 ? b : a; let j = l.length - 1; while (j > 0 && hum(l[j])) j--; l[j] = id; }); }   // Copa Verde: um na Copa Norte, outro na Centro-Oeste
const flPick = (l, n) => { const out = []; l.forEach(id => { if (out.length < n && id && T(id) && !hum(id) && !out.includes(id)) out.push(id); }); return out; };
function flSup4(k, real, venue, pz) {   // supercopa: os técnicos e os campeões de verdade, semifinal e final em jogo único
  const n = FL_SUP.indexOf(k), o = flI(), h = o.map((_, i) => o[(i + n) % o.length]), r = flPick(real, 4 - h.length); if (h.length + r.length < 4) return;
  const L = h.length < 2 ? [[h[0], r[0]], [r[1], r[2]]] : h.length > 2 ? [[h[0], r[0]], [h[1], h[2]]] : [[h[0], r[0]], [h[1], r[1]]];
  G.cx[k] = mkC2(k, { teams: L.flat(), ko: ['Semifinal', 'Final'], ties: L.map(x => newTie(x[0], x[1])), x: { neu: 1, venue, pz } }); enter(k, 'Semifinal');
}
function flSup() {   // Supercopa do Brasil e Recopa
  const q = G.qual || {}, rk = f => G.teams.filter(f).sort((a, b) => b.rep - a.rep).map(t => t.id), pz = v => [0, 0, 0, v / 3, v];
  flSup4('sup', (q.sup || []).concat(rk(t => !t.foreign && !t.ext && t.div === 1)), 'Estádio Mané Garrincha (Brasília)', pz(CP.sup[3]));
  flSup4('rec', (q.rec || []).concat(rk(t => t.foreign)), 'Estadio Centenario (Montevidéu)', pz(CP.rec[4]));
}
function flSups() {   // supercopas europeias
  const q = G.qual || {}, ns = q.nsup || {}, top = k => G.cont[k] ? G.cont[k].teams.slice().sort((a, b) => T(b).rep - T(a).rep) : [];
  [['csh', 'ENG', 'Wembley (Londres)'], ['dfls', 'GER', 'Allianz Arena (Munique)'], ['tdc', 'FRA', 'Parc des Princes (Paris)'], ['sesp', 'ESP', 'Riad (Arábia Saudita)'], ['sita', 'ITA', 'Riad (Arábia Saudita)']].forEach(([k, l, v]) => flSup4(k, (ns[l] || []).concat(lgTable(l)), v, CP.esup));
  flSup4('usup', (q.usup || []).concat(top('ucl')), venueStr(rotV(UECV, 2)), CP.esup);
}
function flInter(C) {   // Intercontinental: cada técnico entra por uma porta (1ª fase, Dérbi das Américas, 2ª fase)
  const [a, b, c] = flI(), OC = C.reps.OC, r1 = a, cn = b || C.reps.CN, r2 = c || C.r2;
  C.ties = [newTie(r1, OC)]; C.reps.CN = cn; C.r2 = r2; C.teams = [OC, r1, r2, cn]; C.st = {}; C.teams.forEach(id => { C.st[id] = flZ(); }); enter('inter', G.me === a ? C.ko[0] : G.me === b ? C.ko[2] : C.ko[1]);
}
function flChamp(C, k) {   // vaga do campeão da Libertadores ou da Champions; se ele já entrou por outra porta, vai o seguinte
  const S = G.cont[k]; if (!S || !S.champ) return null;
  return [S.champ, S.vice].concat(S.hist.slice().reverse().flatMap(h => h.ties.map(t => t.w === t.h ? t.a : t.h))).find(id => id && T(id) && !C.teams.includes(id)) || null;
}
function flEuro() {   // ligas (turno único), copas da UEFA, copas nacionais, supercopas e Youth League
  LGS.forEach(l => {
    const ids = humPut(G.teams.filter(t => t.lg === l).sort((a, b) => b.rep - a.rep).map(t => t.id), G.teams.filter(t => t.lg === l).length);
    G.div[l] = ids; G.fix[l] = roundRobin(ids).slice(0, ids.length - 1); G.res[l] = []; G.gt[l] = {}; flI().forEach(id => { G.gt[l][id] = flZ(); });
  });
  EUB = 1; try { buildUEFA2(); buildEuroCups(); buildYX(); } finally { EUB = 0; }
}

// ---------- calendário: um jogo por dia ----------
// [competição, datas]; numa fase de ida e volta as datas vêm em par. As datas são o ideal: flCal empurra o que cair no mesmo dia.
const FL_D = {
  sup: ['01-20', '01-28'], rec: ['02-17', '02-24'], csh: ['01-08', '01-26'], usup: ['03-02', '03-12'], tdc: ['04-10', '04-25'], dfls: ['05-21', '06-14'], sita: ['07-15', '07-30'], sesp: ['08-14', '08-28'],
  ucl: [['07-06', '07-13'], ['08-03', '08-10'], ['09-07', '09-14'], ['10-12', '10-19'], '11-28'], uel: [['07-08', '07-15'], ['08-05', '08-12'], ['09-09', '09-16'], ['10-14', '10-21'], '11-21'], uecl: [['07-01', '07-10'], ['08-01', '08-08'], ['09-05', '09-12'], ['10-10', '10-17'], '11-14'],
  uyl: ['07-21', '08-18', '09-15', '10-13', '11-10']
};
const FL_GD = { ucl: ['01-12', '06-22'], uel: ['01-15', '06-25'], uecl: ['01-18', '06-15'], uyl: ['01-27', '06-16'] };   // fase de liga: primeira e última data
const FL_CD = { facup: ['02-06', '11-15'], eflc: ['01-30', '10-24'], cdr: ['02-12', '11-07'], cit: ['01-25', '10-31'], dfb: ['02-20', '11-11'], cdf: ['02-26', '11-04'] };   // copas nacionais
const FL_LD = { ENG: ['01-09', '12-12'], ESP: ['01-10', '12-09'], ITA: ['01-11', '12-06'], GER: ['01-13', '12-10'], FRA: ['01-14', '12-07'] };
const flMix = (y, a, b, i, n) => addDays(y + '-' + a, n < 2 ? 0 : Math.round(i * abDays(y + '-' + a, y + '-' + b) / (n - 1)));   // a i-ésima de n datas espalhadas entre a e b
function flEvents(y) {   // Europa e supercopas
  const out = [], X = (k, phase, i, date, leg) => { const e = { type: 'x', aux: true, k, phase, date }; e[phase === 'g' ? 'md' : 'stage'] = i; if (leg != null) e.leg = leg; out.push(e); };
  LGS.forEach(l => (G.fix[l] || []).forEach((_, r, L) => out.push({ type: 'liga', l, round: r, date: flMix(y, ...FL_LD[l], r, L.length) })));
  Object.keys(FL_GD).forEach(k => { const C = getC(k); if (C) C.fix.forEach((_, i, L) => X(k, 'g', i, flMix(y, ...FL_GD[k], i, L.length))); });
  Object.keys(FL_D).forEach(k => { const C = getC(k); if (C) FL_D[k].slice(0, C.ko.length).forEach((p, s) => [].concat(p).forEach((d, j) => X(k, 'k', s, y + '-' + d, Array.isArray(p) ? j : null))); });
  Object.keys(FL_CD).forEach(k => { const C = getC(k); if (!C) return; const L = C.ko.flatMap((_, s) => C.legs[s] === 2 ? [[s, 0], [s, 1]] : [[s]]); L.forEach(([s, j], i) => X(k, 'k', s, flMix(y, ...FL_CD[k], i, L.length), j)); });
  return out;
}
function flCal(cal) {
  const y = G.year, by = (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0, ufs = new Set(humT().map(t => flK('est', t.id))), day = d => abDays(y + '-01-01', d), iso = n => addDays(y + '-01-01', n);
  const mine = e => e.type === 'liga' ? e.l === 1 || LGS.includes(e.l) : e.type === 'copa' ? e.stage >= 4 : e.type === 'x' && (ufs.has(e.k) || ['ne', 'verde', 'ss', 'lib', 'sula', 'mund', 'inter'].includes(e.k) || FL_SUP.includes(e.k) || FL_UE.includes(e.k));
  const all = cal.filter(e => !FL_SUP.includes(e.k)).concat(flEvents(y)), rest = all.filter(e => !mine(e)), S = [], est = {};
  all.filter(mine).sort(by).forEach(e => {   // estaduais diferentes dividem o dia: cada técnico só joga o seu
    if (ufs.has(e.k)) { const o = est[e.date]; if (o && !o.ev.some(x => x.k === e.k)) { o.ev.push(e); return; } S.push(est[e.date] = { d: day(e.date), ev: [e] }); } else S.push({ d: day(e.date), ev: [e] });
  });
  for (let i = 0, p = 1; i < S.length; i++) p = S[i].d = Math.max(p + 1, S[i].d);   // a partir de 3 de janeiro
  for (let i = S.length - 1, n = day(y + '-12-28'); i >= 0; i--) n = S[i].d = Math.min(n - 1, S[i].d);   // e no máximo até 27 de dezembro
  S.forEach(s => s.ev.forEach(e => { e.date = iso(s.d); }));
  return rest.concat(S.flatMap(s => s.ev)).sort(by);
}

// ---------- fim do ano ----------
function flPrizes(titles, sum) {   // colocação e título nas ligas europeias
  LGS.forEach(l => { const p = standings(l).findIndex(t => t.id === G.me); if (p < 0) return; const v = (RVPZ[1][p] || 0) * 1.15; if (v) fin('prem', v); sum.lines.push([EUN[l] + ': ' + (p + 1) + 'º lugar', 'Premiação ' + money(v)]); if (!p) titles.push('Campeão da ' + EUN[l]); });
}

// ---------- situação em cada competição ----------
const flK = (k, id) => k === 'est' && G.on ? 'u' + T(id).uf : k, flC = k => k === 'copa' ? G.cup : getC(k);
function flSit(k, id) {   // [texto, tom]: tom w = campeão, on = vivo, off = fora
  k = flK(k, id);
  if (k === 'liga' || LGS.includes(k)) { const key = k === 'liga' ? 1 : k, st = standings(key), p = st.findIndex(t => t.id === id), end = (G.res[key] || []).length >= (G.fix[key] || []).length; return p < 0 ? null : !st[p].s.j ? ['Vai estrear', 'on'] : end && !p ? ['Campeão', 'w'] : [(p + 1) + 'º lugar', end ? 'off' : 'on']; }
  const C = flC(k); if (!C || !(C.teams || []).includes(id)) return null; if (C.champ === id) return ['Campeão', 'w'];
  const ko = k === 'copa' ? cupN() : C.ko, sh = s => String(s || '').split(' • ')[0].replace(' de Final', ''), lost = (C.hist || []).findIndex(h => h.ties.some(t => (t.h === id || t.a === id) && t.w != null && t.w !== id));
  if (lost >= 0) return [lost === ko.length - 1 ? 'Vice' : 'Caiu: ' + sh(C.hist[lost].name).toLowerCase(), 'off'];
  if (C.stage === 'g') { const gi = C.groups ? C.groups.findIndex(g => g.includes(id)) : -1, s = gi >= 0 && C.st[id]; return s && s.j ? [contGroup(C, gi).indexOf(id) + 1 + 'º ' + (C.lp ? 'na fase de liga' : 'do grupo'), 'on'] : [C.lp ? 'Fase de liga' : 'Fase de grupos', 'on']; }
  if (C.groups && C.q && !C.q.includes(id) && !C.ties.some(t => t.h === id || t.a === id)) return ['Caiu: ' + (C.lp ? 'fase de liga' : 'grupos'), 'off'];
  if (C.champ) return ['Fora', 'off']; if (k === 'copa' && C.stage < 4) return ['Entra na 5ª fase', 'on'];
  let s = C.stage; if (k === 'inter' && !C.ties.some(t => t.h === id || t.a === id)) s = id === C.r2 && s < 1 ? 1 : id === C.reps.CN && s < 2 ? 2 : s; else if (C.ent && !C.ties.some(t => t.h === id || t.a === id)) { const e = Object.keys(C.ent).find(x => +x > s && C.ent[x].includes(id)); if (e) s = +e; }
  return [sh(ko[s]) || 'Em disputa', 'on'];
}
const flAll = () => FL_G.flatMap(g => g[1]), flNum = () => flAll().length;
const flCount = id => flAll().map(k => flSit(k, id)).reduce((a, s) => { if (s) a[s[1] === 'w' ? 0 : s[1] === 'on' ? 1 : 2]++; return a; }, [0, 0, 0]);   // [títulos, vivo, fora]
function flPanel() {   // aba do modo livre: todas as competições, com a situação de cada técnico
  const ids = G.on ? [G.me].concat(onOts()) : [G.me], nm = id => id === G.me ? 'Você' : onNm(id), cell = (k, id) => { const s = flSit(k, id); return `<td class="${s ? s[1] : 'off'}">${s ? (s[1] === 'w' ? '🏆 ' : '') + s[0] : 'Fora'}</td>`; };
  const name = k => k === 'est' ? 'Estadual' : k === 'liga' ? 'Brasileirão' : cName(k), ic = k => k === 'est' ? compLogo(flK('est', G.me), '') || '🏟️' : compLogo(k, name(k)) || '🏆';
  return panel('Todas as competições', '🔥', `<table class="tbl fltb"><tr><th class="l">Vivo em</th>${ids.map(id => { const c = flCount(id); return `<th><b>${c[1]}</b> de ${flNum()}<small>${nm(id)}</small></th>`; }).join('')}</tr>${FL_G.map(([g, ks]) => `<tr class="flg"><td colspan="${ids.length + 1}">${g}</td></tr>` + ks.map(k => `<tr data-a="dcomp" data-k="${k === 'est' ? flK('est', G.me) : k}"><td class="l"><div class="cl">${ic(k)}<span class="n">${nwe(name(k))}</span></div></td>${ids.map(id => cell(k, id)).join('')}</tr>`).join('')).join('')}</table>`);
}
const flIntro = solo => `<div class="msg ok">${solo ? 'O seu clube disputa' : 'Você e seus amigos disputam'} <b>${flNum()} competições</b> na mesma temporada: Brasileirão, Copa do Brasil, estadual, regionais, Libertadores, Sul-Americana, Mundial, Champions, as cinco grandes ligas da Europa e todas as copas delas.</div><div class="mu" style="font-size:12px;margin-top:6px">No máximo um jogo por dia, e dá para simular os que você não quiser jogar.${solo ? ' O clube joga a Série A mesmo que comece em outra divisão.' : ' Todos precisam estar com o jogo atualizado.'}</div>`;

// ---------- simular em sequência (só da tela deste aparelho) ----------
// ONS.sim = { v: até onde vai, n: jogos que faltam, k: jogos simulados, tl: títulos que eu já tinha }. onDrain chama onSimGo a cada dia com jogo meu.
const FL_SIM = [['1', 'Só este jogo', 'Mostra o resultado e volta para você.'], ['10', 'Próximos 10 jogos', 'Para antes se vocês se enfrentarem.'], ['ko', 'Até o próximo mata-mata', 'Simula ligas e fases de grupos.'], ['duo', 'Até o próximo confronto direto', 'Você só volta para jogar contra um amigo.']];
const flSimM = (L, act) => openModal(`${X()}<h3>⏩ Simular</h3><div class="mu">O auxiliar escala o time e a partida é decidida sem você. Dá para parar quando quiser.</div>${L.map(([v, t, s]) => `<div class="rowb" data-a="${act}" data-v="${v}" role="button"><div class="g"><b>${t}</b><div><small>${s}</small></div></div><span class="gold" style="font-size:22px">›</span></div>`).join('')}`);
function onSimAsk() { const um = onMine(); if (um && !onPvp(um)) flSimM(FL_SIM, 'onsimgo'); }
function onSimOn(v) {
  const o = G.on, um = onMine(), ev = G.cal[G.ci]; if (o.over || !um || o.done[o.slot] || o.sent === o.rd || onPvp(um)) return;
  if (v === '1') { onPrep(ev, um); ONS.qk = 1; onReady(null); render(); return; }
  ONS.sim = { v, n: +v || Infinity, k: 0, tl: onTl(G.me).length }; onSimGo(); render();
}
function onSimOff(tx) { ONS.sim = null; if (tx) onToast(tx); }
const onSimTo = () => { const s = ONS.sim, pd = G.on.done[G.on.slot] ? onPend(G.on.done) : []; return (s.k ? atPl(s.k, 'jogo') + ' • ' : '') + (pd.length ? 'esperando ' + onNks(pd) : { 10: 'próximos 10 jogos', ko: 'até o próximo mata-mata', duo: 'até o confronto direto' }[s.v]); };
function onSimGo() {   // joga o dia de hoje sem tela; devolve true quando algo mudou
  const o = G.on, s = ONS.sim, um = onMine(), ev = G.cal[G.ci]; if (!um || o.sent === o.rd || o.duel) return false;
  if (onPvp(um)) { onSimOff('⚔️ Confronto direto! É a sua vez de jogar.'); return true; }
  if (s.n <= 0) { onSimOff('⏩ Simulação encerrada'); return true; }
  if (s.v === 'ko' && s.k && (ev.type === 'copa' || ev.phase === 'k')) { onSimOff('🏆 Mata-mata: ' + nwe(um.comp) + '. É a sua vez de jogar.'); return true; }
  onPrep(ev, um); s.n--; s.k++; onReady(null); return true;
}
function onSimTx(ev0) {   // placar do dia num aviso curto
  const s = ONS.sim, l = onDay(ev0.date), t = onTl(G.me); if (G.on.over) { onSimOff(); return; }
  if (t.length > s.tl) { s.tl = t.length; onToast('🏆 Campeão: ' + t[t.length - 1] + '!'); } else if (l.length) onToast('⏩ ' + l.map(onRs).join('<br>'));
}

// ---------- sozinho: carreira no modo livre ----------
const flCard = () => `<div class="stit">Modo livre<i></i></div><div class="cont flbt" data-a="flnew" role="button" style="margin:0 0 10px"><div class="fli">🔥</div><div class="g"><b>Todas as competições numa temporada só</b><div class="mu" style="font-size:12px">Carreira sozinho. Vai para o Save ${SLOT}</div></div><span class="gold" style="font-size:22px">›</span></div>`;
function flForm() {
  openModal(`${X()}<h3>🔥 Modo livre</h3>${flIntro(1)}<div class="lab">Seu nome</div><input type="text" id="onn" maxlength="24" autocomplete="off" value="${nwe(pick.coach || '')}"><div class="lab">Seu clube</div>${onSel()}<div class="lab">Seu elenco</div>${elChips('ondrs', 0, 'ondr')}
  <div class="lab">Dificuldade</div><div class="subs" id="fldf" style="padding:0 0 4px">${['Fácil', 'Normal', 'Difícil'].map((t, i) => `<div class="chip ${pick.diff == i ? 'on' : ''}" data-a="fldif" data-v="${i}">${t}</div>`).join('')}</div>
  <div class="lab">Dinheiro extra (opcional)</div><input type="number" id="onmv" inputmode="numeric" min="0" max="${INJ_MAX}" placeholder="Em R$ milhões (máx. ${INJ_MAX})" autocomplete="off"><div class="sp"></div><button class="btn gold" style="width:100%" data-a="flgo">Começar no Save ${SLOT}</button>`); onPk(); const e = $('#onl .on'); if (e) $('#onl').scrollTop = Math.max(0, e.offsetTop - $('#onl').offsetTop - 60);
}
// simular em sequência: FLS = { v: até onde vai, n: jogos que faltam, k: jogos simulados, m: mês em que começou, g: a carreira }
let FLS = null;
const FL_SIM1 = [['1', 'Só este jogo', 'Mostra o resultado e volta para você.'], ['10', 'Próximos 10 jogos', 'Cerca de dez dias do calendário.'], ['ko', 'Até o próximo mata-mata', 'Simula ligas e fases de grupos.'], ['mes', 'Até o fim do mês', 'Para no primeiro jogo do mês seguinte.'], ['fim', 'Até o último jogo do ano', 'Você volta a tempo de renovar contratos.']];
const flPro = ev => { const m = ev && userMatchOf(ev); return m && !YOUTH.includes(m.k) ? m : null; };   // jogo do time principal
function flDay() {   // um dia do calendário sem tela
  const ev = G.cal[G.ci], y = G.year, out = advance(); G.press = null; if (G.jr) G.jr.nu = 0; return { ev, out, end: G.year !== y };
}
function flStop(tx) { if (FLS) clearTimeout(FLS.t); FLS = null; if (tx) onToast(tx); render(); }
function flGo(v) {
  if (!flOn() || G.on || FLS || !flPro(G.cal[G.ci])) return;
  if (v === '1') { const r = flDay(); playDay(r.out, r.ev, true, false); if (r.end) { closeModal(); return; } resultsModal(r.out); return; }
  FLS = { v, n: +v || Infinity, k: 0, tl: (me().tl || []).length, m: G.date.slice(0, 7), g: G }; render(); FLS.t = setTimeout(flStep, 30);
}
function flStep() {
  const s = FLS; if (!s) return; if (!G || G !== s.g) { FLS = null; return; }
  const ev = G.cal[G.ci], um = flPro(ev);
  if (um && s.k) {
    if (s.n <= 0) return flStop('⏩ Simulação encerrada');
    if (s.v === 'ko' && (ev.type === 'copa' || ev.phase === 'k')) return flStop('🏆 Mata-mata: ' + nwe(um.comp) + '. É a sua vez de jogar.');
    if (s.v === 'mes' && ev.date.slice(0, 7) !== s.m) return flStop('⏩ Simulação encerrada');
    if (s.v === 'fim' && !G.cal.slice(G.ci + 1).some(flPro)) return flStop('🏁 Último jogo do ano. É a sua vez de jogar.');
  }
  let r; try { r = flDay(); } catch (e) { NWERR.push('simular: ' + e.message); return flStop('A simulação parou por um erro.'); }
  if (um) { s.n--; s.k++; } FINQ.length = 0; XQ.length = 0;   // as cerimônias dos dias simulados não ficam guardadas para depois
  if (r.end) { FLS = null; playDay(r.out, r.ev, true, false); closeModal(); return; }   // virou o ano: mostra o resumo
  const tl = me().tl || []; if (tl.length > s.tl) { s.tl = tl.length; onToast('🏆 Campeão: ' + nwe(cName(tl[tl.length - 1][1])) + '!'); }
  else if (r.out.user && um) { const m = r.out.user.m; onToast('⏩ ' + nwe(T(m.h).name) + ' ' + m.hg + ' x ' + m.ag + ' ' + nwe(T(m.a).name)); }
  const n = $('#flsn'); if (n) n.textContent = flSimN(); s.t = setTimeout(flStep, 30);   // só o texto: redesenhar a barra a cada jogo faria o toque em Parar se perder
}
const flSimN = () => `${atPl(FLS.k, 'jogo')} • ${fd(G.date)} • ${{ 10: 'próximos 10 jogos', ko: 'até o próximo mata-mata', mes: 'até o fim do mês', fim: 'até o último jogo do ano' }[FLS.v]}`;
{ const b = actBar; actBar = function () {
  if (!flOn() || G.on || G.fired) return b(); const s = FLS;
  if (s) return `<div class="act"><div class="t"><b>⏩ Simulando</b><span class="mu" id="flsn">${flSimN()}</span></div><button class="btn red" data-a="flstop">Parar</button></div>`;
  return flPro(G.cal[G.ci]) ? b().replace(/<button class="btn gold" data-a="play">/, m => '<button class="btn ghost" data-a="flsim" title="Simular" aria-label="Simular" style="margin-right:6px">⏩<span class="bjs">Simular</span></button>' + m) : b();
}; }
Object.assign(A, {
  flnew() { flForm(); }, flsim() { flSimM(FL_SIM1, 'flsimgo'); }, flsimgo(d) { closeModal(); flGo(d.v); }, flstop() { flStop(); },
  fldif(d) { pick.diff = +d.v; document.querySelectorAll('#fldf .chip').forEach(c => c.classList.toggle('on', c.dataset.v === d.v)); },
  flgo() {
    const nk = $('#onn').value.replace(/[<>&"'`\\]/g, '').trim(), c = onClubs.find(x => x.n === $('#onc').value), el = $('#ondr .on[data-v=e]') ? 1 : 0; if (!c) return;
    pick.coach = nk || 'Júnior'; const e = $('#coach'); if (e) e.value = pick.coach; pick.id = c.id; pick.div = c.d; pick.inj = injClean($('#onmv').value); A.start({ fl: 1, el });
  }
});
{ const s = document.createElement('style'); s.textContent = '.flbt{margin:8px 0 0;border-color:var(--gold)}.fli{font-size:26px;width:36px;text-align:center}.fltb td,.fltb th{white-space:normal}.fltb td:not(.l){text-align:center;font-size:12.5px;line-height:1.25}.fltb th{line-height:1.2}.fltb th b{font-size:17px;color:var(--ok)}.fltb th small{display:block;font-weight:400;opacity:.75}.fltb tr[data-a]{cursor:pointer}.fltb .off{opacity:.5}.fltb .w{color:var(--gold);font-weight:700}.fltb .flg td{text-align:left;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.6;padding-top:12px}'; document.head.appendChild(s); }

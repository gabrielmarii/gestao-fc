// ===================== JOGAR UM CAMPEONATO: cada competição separada da carreira, com save próprio =====================
// Você escolhe uma competição e um participante e joga só ela. Quatro famílias, que usam o mesmo motor da carreira:
//   'c' clubes (G.mode = 'av'): o mundo inteiro roda ao fundo, com calendário, sorteios e vagas de verdade, mas só os jogos da competição param para você;
//   'f' femininas (G.mode = 'fem' com G.av): Brasileirão Feminino e as três copas;
//   'l' ligas e copas que não existem na carreira (G.mode = 'cc' com G.lx): regras em ligas.js, clubes em ligas-dados.js;
//   's' seleções (G.mode = 'sel'): Copa do Mundo, Finalíssima, Copa América, Eurocopa, Eliminatórias, Olimpíadas, Copa Feminina e as de base (base-selecoes.js), com qualquer seleção.
// Estado em G.av: { k: competição, f: família, my: seu time, ed: edições, done: resumo da edição que acabou, ... }.
// Saves: um por competição, no IndexedDB 'gestaofc-avulso'; os resumos da lista ficam no localStorage (AVX).
const AVX = 'gestaofc5_avx', AVLS = 'gestaofc5_av_', AVDBN = 'gestaofc-avulso';
const AVG = [['BR', 'Brasil', ['liga', 'b', 'c', 'd', 'copa', 'ne', 'verde', 'ss', 'sup']], ['UF', 'Estaduais', UFK], ['SA', 'América do Sul', ['lib', 'sula', 'rec']], ['EU', 'Europa', LGS.concat(['ucl', 'uel', 'uecl', 'usup', 'facup', 'eflc', 'csh', 'cdr', 'sesp', 'cit', 'sita', 'dfb', 'dfls', 'cdf', 'tdc'])], ['E2', 'Europa: 2ª divisão', ['zENG', 'zESP', 'zITA', 'zGER', 'zFRA']], ['WD', 'Mundo', ['mund', 'inter']], ['AS', 'Ásia', ['acle', 'acl2']], ['AF', 'África', ['cafcl', 'cafcc']], ['CN', 'Concacaf', ['ccc', 'cac']], ['OC', 'Oceania', ['ofcp', 'ofcl']],
  ['SE', 'Seleções', ['wc', 'fz', 'ca', 'euro', 'elim', 'oly', 'wwc']], ['FE', 'Feminino', ['fem', 'wbr', 'fcb', 'flib', 'fmund', 'wwc', 'wucl', 'wENG', 'wESP', 'wGER', 'wFRA', 'wITA']], ['BS', 'Base', ['cop', 'sub20', 'sub17', 'copa20', 'copa17', 'copa15', 'sup20', 'sup17', 'lib20', 'int20', 'rec20', 'uyl']], ['KL', 'Kings League', ['kl']]];
const AVY = { sup: 2028, rec: 2028, mund: 2029, wc: 2030, ca: 2028, euro: 2028, fz: 2030, oly: 2028, fmund: 2028 };   // primeira edição, quando não é 2027
const AVPR = { lib: ['libp'], sula: ['sulap'], b: ['bpo'] };   // fases que o motor guarda como competição à parte
const AVLG = Object.assign({ liga: 1, b: 2, c: 3, d: 4 }, Object.fromEntries(LGS.map(l => [l, l])));
const AVSEL = ['wc', 'ca', 'euro', 'fz', 'elim', 'oly', 'wwc'], AVFEM = ['fem', 'fcb', 'flib', 'fmund'];
const avFam = k => AVSEL.includes(k) ? 's' : AVFEM.includes(k) ? 'f' : typeof LXC !== 'undefined' && LXC[k] ? 'l' : 'c';
const avClub = f => f === 'c' || f === 'l';   // famílias em que o time é um clube de G.teams
const avNm = k => cName(k), avPlural = n => n === 1 ? '1 edição' : n + ' edições';
let avT = null, avBack = false, avIx = null;   // relógio do mundo ao fundo; true quando a lista foi aberta por dentro da carreira

// ---------- saves ----------
const avList = () => { if (!avIx) { try { avIx = JSON.parse(localStorage.getItem(AVX) || '[]'); } catch (e) { avIx = []; } if (!Array.isArray(avIx)) avIx = []; } return avIx; };
const avListPut = l => { avIx = l; try { localStorage.setItem(AVX, JSON.stringify(l)); } catch (e) { } };
let avDbP = null;
function avIdb(mode, fn) {
  if (!avDbP) avDbP = new Promise((ok, no) => { const r = indexedDB.open(AVDBN, 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error || new Error('bloqueado')); });
  return avDbP.then(db => new Promise((ok, no) => { const t = db.transaction('s', mode), q = fn(t.objectStore('s')); t.oncomplete = () => ok(q ? q.result : undefined); t.onerror = t.onabort = () => no(t.error); }), e => { avDbP = null; throw e; });
}
const avLsKey = k => AVLS + k;
function avWrite(raw, g) {   // chamada por svWrite: grava o campeonato e atualiza a linha dele na lista
  if (AVU && AVU.v !== 'hub') return;   // edição ainda sendo preparada: o save anterior continua valendo
  const v = g.av, k = v.k, win = v.ed.filter(e => e.win).length;
  avListPut([{ k, my: avRef(v.f, v.my), y: avYr(), st: v.done ? (v.done.cn ? (avClub(v.f) ? 'Campeão: ' : 'Título: ') + v.done.cn : 'Encerrado') : avStage(), n: v.ed.length, win, t: Date.now() }].concat(avList().filter(x => x.k !== k)));
  avIdb('readwrite', s => s.put(raw, k)).then(() => { try { localStorage.removeItem(avLsKey(k)); } catch (e) { } }).catch(() => { try { localStorage.setItem(avLsKey(k), raw.charAt(0) === 'Z' ? raw : 'Z' + lzPack(lzEsc(raw))); } catch (e) { svFail(e); } });
}
function avRead(k) {
  let l = null; try { l = localStorage.getItem(avLsKey(k)); } catch (e) { }
  return l ? Promise.resolve(l) : avIdb('readonly', s => s.get(k)).catch(() => null);
}
function avErase(k) { avListPut(avList().filter(x => x.k !== k)); try { localStorage.removeItem(avLsKey(k)); } catch (e) { } return avIdb('readwrite', s => s.delete(k)).catch(() => { }); }

// ---------- identidade dos times nas três famílias ----------
const avRef = (f, i) => avClub(f) ? ccMini(T(i)) : f === 'f' ? { n: fxNm(i), i } : { n: i };   // o que a lista precisa para desenhar o time sem abrir o save
const avRefCr = (k, r, s) => avClub(avFam(k)) ? crest(r, s) : avFam(k) === 'f' ? fxCr(r.i, s) : flag(r.n, s);
const avCr = (i, s) => avClub(G.av.f) ? crest(T(i), s) : G.av.f === 'f' ? fxCr(i, s) : flag(i, s);
const avTn = i => nwe(avClub(G.av.f) ? T(i).name : G.av.f === 'f' ? fxNm(i) : i);
const avYr = () => { const v = G.av; return v.f === 'c' ? String(syr(v.k)) : v.f === 'l' ? G.year + (LXC[v.k].eu ? '/' + String(G.year + 1).slice(2) : '') : v.k === 'elim' ? G.elim ? '' + G.elim.W : '' + G.year : String(G.year); };

// ---------- família 'c': clubes, com o mundo inteiro rodando ao fundo ----------
// Enquanto o mundo roda, o cargo (G.me) fica com um clube fantasma, o mais fraco possível. Assim o seu clube é tratado como qualquer outro
// fora da competição, e clubes de qualquer país podem ser escolhidos. AVP: tudo o que o motor guarda "do técnico" e troca de mãos junto com G.me.
const AVP = ['yt', 'ylu', 'ylog', 'youth', 'mlog', 'mlogP', 'morale', 'contOut', 'cupOut', 'board', 'offers', 'fw'];
const avKey = () => { const k = G.av.k, e = G.cx && G.cx.est; return isUF(k) && e && 'u' + e.uf === k ? 'est' : k; };   // o estadual do estado do fantasma é guardado como 'est'
const avKeys = () => [avKey()].concat(AVPR[G.av.k] || []);
const avC = () => G.av.k === 'copa' ? G.cup : getC(avKey());
const avYth = () => YOUTH.includes(G.av.k), avEu = () => EUK.has(G.av.k);
function avIs(ev) { const k = G.av.k; return ev.type === 'liga' ? ev.l != null && ev.l === AVLG[k] : ev.type === 'copa' ? k === 'copa' : ev.type === 'x' && avKeys().includes(ev.k); }
function avGhost() {
  const k = G.av.k, uf = isUF(k) ? k.slice(1) : null, br = G.teams.filter(t => !t.foreign && !t.ext && t.id !== G.av.my), by = (a, b) => a.rep - b.rep;
  return ((uf && br.filter(t => t.uf === uf).sort((a, b) => (b.div < 5 ? b.div : 0) - (a.div < 5 ? a.div : 0) || a.rep - b.rep)[0]) || br.filter(t => t.div === 4).sort(by)[0]).id;
}
function avAs(who) {   // passa o cargo para o fantasma ('gh') ou para o seu clube ('me')
  const v = G.av; if (v.on === who || (who === 'me' && v.my == null)) return;
  if (who === 'gh') v.sn = me().squad.map(id => { const p = P(id); return [id, p.inj, p.susp, p.y]; });   // lesões e cartões do seu elenco só andam nos seus jogos
  const o = {}; AVP.forEach(x => { o[x] = G[x]; if (v.own[x] === undefined) delete G[x]; else G[x] = v.own[x]; });
  v.own = o; v.on = who; G.me = who === 'gh' ? v.gh : v.my;
  if (who === 'me') {
    const t = me(); (v.sn || []).forEach(([id, i, s, y]) => { const p = P(id); if (p && p.club === t.id) { p.inj = i; p.susp = s; p.y = y; } });
    avSpon(t);
  }
}
function avClear() { FINQ.length = XQ.length = NTQ.length = nwq.length = 0; if (G.pm) G.pm.q = []; delete G.achQ; delete G.press; delete G.jd; if (G.jr) G.jr.nu = 0; G.summary = null; G.jobNew = false; }
function avLean() {   // o que esta modalidade não usa sai do save
  ['fem', 'kl', 'fx', 'jobs', 'selInv', 'scouts'].forEach(k => { delete G[k]; }); G.news = (G.news || []).slice(0, 10); G.nw = []; G.hof = []; G.free = (G.free || []).slice(0, 40);
  const fr = new Set(G.free); Object.keys(G.players).forEach(i => { const p = G.players[i]; if (!p.club && !fr.has(p.id)) { delete G.players[i]; return; } if (p.hist && p.hist.length > 4) p.hist = p.hist.slice(-4); });
}
function avTicks(ev, sus, mine) {   // depois de cada evento: suspensões e lesões andam (as do seu elenco, só quando ele joga)
  const skip = G.av.my, days = daysTo(G.av.ld || ev.date, ev.date) >= 3; if (days || !G.av.ld) G.av.ld = ev.date;
  sus.forEach(p => { if (p.susp > 0 && (p.club !== skip || mine)) p.susp--; });
  Object.values(G.players).forEach(p => { if (p.inj > 0 && (p.club === skip ? mine : days)) p.inj--; });
}
const avSus = () => Object.values(G.players).filter(p => p.susp > 0);
function avSpon(t) {   // o motor lê o patrocínio e o histórico de confrontos do clube comandado (o seu ou o fantasma)
  if (!t.spon) t.spon = { name: '', val: 0, bonus: 0, base: 1 };   // aqui não há dinheiro
  t.h2h = t.h2h || {}; G.teams.forEach(x => { if (x.id !== t.id && !t.h2h[x.id]) t.h2h[x.id] = { w: 0, d: 0, l: 0, rec: [] }; });
}
function avBgEv() {   // um evento do mundo, sem notícias nem partidas ao vivo
  const v = G.av;
  if (G.ci >= G.cal.length) { v.gh = v.on === 'gh' ? avGhostGo() : v.gh; endSeason(); avClear(); avLean(); return; }
  const ev = G.cal[G.ci], sus = avSus(), out = { ev, user: null, results: [] };
  if (!['fr', 'fk', 'nt', 'oly'].includes(ev.type)) { NWQ.on = false; NWQ.k = null; PMR = {}; JUR.d = null; JUR.um = null; if (ev.type === 'eut') v.tu = (v.tu || 0) + 1; runEv0(ev, out); PMR = {}; avTicks(ev, sus, false); }
  G.date = addDays(ev.date, 1); G.ci++; calTick(ev); avClear();
}
function avGhostGo() { const id = avGhost(); avSpon(T(id)); if (id !== G.me) { G.me = id; G.youth = []; delete G.yt; delete G.ylu; } return id; }   // antes da virada do ano: o fantasma volta a ser o clube mais fraco
const avReady = () => { const v = G.av; return !!v.done || (G.ci < G.cal.length && avIs(G.cal[G.ci]) && (!!avMine() || (!v.auto && !AV_C.alive()))); };   // rodadas sem jogo seu passam sozinhas enquanto você estiver vivo
const avMine = () => { const ev = G.cal[G.ci]; return ev && avIs(ev) ? userMatchOf(ev) : null; };
function avLeft() {   // ainda há jogo desta edição no calendário?
  let end = G.cal.length; if (avEu()) { const e = G.cal.findIndex((x, i) => i >= G.ci && x.type === 'eut'); if (e < 0) return true; end = e; if (G.year === G.av.y0) return true; }
  for (let i = G.ci; i < end; i++) if (avIs(G.cal[i])) return true; return false;
}
function avChamp() {   // [campeão, vice] quando a edição terminou; null enquanto houver disputa
  const v = G.av, C = AVLG[v.k] && !['c', 'd'].includes(v.k) ? null : avC();
  if (C && C.champ) return [C.champ, C.vice || (v.k === 'copa' && C.ties[0] ? (C.ties[0].w === C.ties[0].h ? C.ties[0].a : C.ties[0].h) : 0)];
  if (avLeft()) return null;
  if (AVLG[v.k] && !['c', 'd'].includes(v.k)) { const s = standings(AVLG[v.k]); return [s[0].id, s[1].id]; }
  return [0, 0];
}
function avRunC() {   // joga o próximo evento da competição; tem de funcionar também dentro do ensaio da partida ao vivo
  const v = G.av, ev = G.cal[G.ci], sus = avSus(), out = { ev, user: null, results: [] };
  runEv(ev, out); avTicks(ev, sus, !!out.user); G.date = addDays(ev.date, 1); G.ci++; calTick(ev);
  if (out.user) { v.mt = v.mt || []; v.mt.unshift(avLogOf(out.user.m)); if (v.mt.length > 60) v.mt.length = 60; }
  return out;
}
const avLogOf = m => ({ d: m.date || G.date, h: m.h, a: m.a, hg: m.hg, ag: m.ag, pen: m.pen || null, r: m.r, rd: typeof m.round === 'number' ? 'Rodada ' + m.round : m.round || '', ko: m.ko });
const avStr = t => avYth() ? youthStr(YK(G.av.k), t) : teamOvr(t);
function avTeamsC() {   // quem pode ser escolhido: todos os participantes desta edição, inclusive das fases preliminares
  const k = G.av.k, L = AVLG[k]; let ids;
  if (L) ids = G.teams.filter(t => t.div === L || t.lg === L).map(t => t.id);
  else ids = avKeys().flatMap(x => { const C = x === 'copa' ? G.cup : getC(x); return C ? (C.teams || []).concat(...(C.groups || [])) : []; });
  if (k === 'inter' && (G.euW || {}).ucl) ids.push(G.euW.ucl);
  return [...new Set(ids)].map(T).filter(Boolean).map(t => ({ id: t.id, n: t.name, s: avStr(t), u: t.foreign || t.ext ? clubKind(t) : t.uf }));
}
function avTakeC(id) {   // assume um clube para esta edição
  const v = G.av; avAs('gh'); v.my = +id; v.sn = null; if (v.gh === v.my) { v.gh = avGhost(); G.me = v.gh; avSpon(me()); }
  v.own = { mlog: [], mlogP: [], ylog: [], morale: 60, contOut: {}, cupOut: null, board: { dir: 80, fans: 80 }, offers: [], youth: [] };
  const t = T(v.my); t.squad.forEach(i => { const p = P(i); p.inj = p.susp = p.y = 0; }); avAs('me'); genYouth(); G.ycfg = { auto: 0 };
  avSpon(t);
  if (!t.lineup) t.lineup = autoLineup(t, t.form);
  avKeys().forEach(k => { const C = k === 'copa' ? G.cup : getC(k); if (!C || !C.teams || !C.teams.includes(v.my)) return; const st = C.stage === 'g' ? 'Fase de grupos' : k === 'copa' ? cupNm(C.stage) : (C.ko || [])[C.stage] || ''; if (k === 'copa') G.cupOut = st; else G.contOut[k] = st; });
}
function avFaseC() {   // campanha do seu clube na edição que acabou
  const v = G.av, L = AVLG[v.k]; let s = '';
  if (L) { const t = me(), p = standings(lkey(t)).indexOf(t) + 1; s = p + 'º lugar' + (v.k === 'c' && t.cg ? ' no grupo' : v.k === 'd' ? ' no grupo' : ''); if (G.contOut[v.k]) s += ' • ' + G.contOut[v.k]; if (v.k === 'b' && G.contOut.bpo) s += ' • playoff: ' + G.contOut.bpo; }
  else if (v.k === 'copa') s = G.cupOut || ''; else s = G.contOut[avKey()] || (AVPR[v.k] && G.contOut[AVPR[v.k][0]]) || '';
  return s;
}
const AV_C = {
  mine() { const m = avMine(), ev = G.cal[G.ci], v_ = G.av.my; if (!m) return null; const nf = evInfo(ev) || {}; return { h: m.h, a: m.a, lb: nf.st || nf.n || '', d: ev.date, ar: m.arena || T(m.h).arena, ev, m, ko: ev.leg === 1 ? avTieTx(((ev.type === 'copa' ? G.cup : getC(ev.k)).ties || []).find(t => (t.h === v_ || t.a === v_) && t.w == null)) : '' }; },
  lb() { const ev = G.cal[G.ci]; if (!ev || !avIs(ev)) return ''; const nf = evInfo(ev) || {}; return nf.st || nf.n || ''; },
  alive() {   // o seu time ainda pode ter jogo nesta edição?
    const v = G.av, L = AVLG[v.k]; for (let i = G.ci; i < G.cal.length; i++) if (avIs(G.cal[i]) && userMatchOf(G.cal[i])) return true;
    if (L && !['c', 'd', 'b'].includes(v.k)) return true;
    const out = avKeys().some(k => { const C = k === 'copa' ? G.cup : getC(k); if (!C || C.champ) return false; if (C.ent && Object.keys(C.ent).some(s => +s > C.stage && C.ent[s].includes(v.my))) return true; if (C.stage === 'g') return C.teams.includes(v.my); return (C.ties || []).some(t => (t.h === v.my || t.a === v.my) && (t.w == null || t.w === v.my)); });
    return out || (L && G.cal.slice(G.ci).some(e => e.type === 'liga' && avIs(e))) || (v.k === 'inter' && (G.euW || {}).ucl === v.my);
  },
  view() { const ks = avKeys().filter(k => k !== 'bpo' && (k === G.av.k || k === 'est' || getC(k))); if (ks.length < 2) return compView(ks[0]); const u = ui().sub, c = ks.includes(u.avk) ? u.avk : ks.find(k => { const C = getC(k); return C && !C.champ && C.teams.includes(G.me); }) || ks[0]; return subs(ks.map(k => [k, k === G.av.k ? 'Fase principal' : 'Fases preliminares']), c, 'avk') + compView(c); },
  team() { if (!avYth()) return ccTeam(); ui().sub.ysq = YK(G.av.k); return yTeamPanel(); },
  next() { const o = []; for (let i = G.ci; i < G.cal.length && o.length < 6; i++) { const ev = G.cal[i]; if (!avIs(ev)) continue; const m = userMatchOf(ev); if (m) o.push({ h: m.h, a: m.a, lb: (evInfo(ev) || {}).st || '', d: ev.date }); } return o; },
  fase: avFaseC, teams: avTeamsC, take: avTakeC
};

// ---------- família 'f': Brasileirão Feminino e copas femininas ----------
// G.mode = 'fem' para reaproveitar o motor e as telas; G.xt.fem é o seu time (a partir de 100, clube convidado ou estrangeiro da lista FXE).
const avW = () => ({ fem: 'fem', fcb: 'cb', flib: 'lib', fmund: 'mund' })[G.av.k];
const avS = () => G.av.k === 'fem' ? null : G.fx[avW()];
function avBuildF() {   // monta a edição do ano: tabela ou sorteio e as datas só desta competição
  const v = G.av, w = avW(); G.md.q = v.q = fkEvents(G.year, 'fem').filter(e => e.w === w); v.r = 0; G.date = addDays(v.q[0].date, -1);
  if (w === 'cb') fxCbBuild(true); else if (w === 'lib') fxLibBuild(true); else if (w === 'mund') { XQUIET = true; try { fxMundBuild(true); } finally { XQUIET = false; } }
  if (w !== 'fem' && !G.fx[w]) throw new Error('sem participantes'); avClear();
}
function avPrepF(k) {
  const y = AVY[k] || 2027; G = { mode: 'fem', v: 1, year: y, date: y + '-01-02', diff: 1, teams: [{ id: 1, name: '', short: '', money: 0, rep: 50, ext: true, foreign: true, squad: [], tl: [], h2h: {} }], me: 1, players: {}, news: [], nw: [], nwId: 0, ledger: {}, coach: { name: avCoach() },
    xt: { ps: { fem: 0, kl: 0, sel: 0 }, log: [], auto: 0, fem: -1 }, md: { r: 0, cs: { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }, tl: [], hist: [], sp: {}, q: [] }, av: { k, f: 'f', my: null, ed: [] }, ui: {} };
  G.fem = femInit(); G.fem.y = y - 1; femSeason(G.fem); G.fem.r = 0; fxSeason(); G.fx.r = 0; avBuildF();
}
function avNextF() { G.year += G.av.k === 'fmund' ? 4 : 1; femSeason(G.fem); G.fem.r = 0; G.fx.r = 41; fxSeason(); G.fx.r = 0; avBuildF(); }
function avMatchF(ev) {   // jogo do seu time neste evento: { h, a, lb, t? }
  const my = G.av.my, has = p => p && p.includes(my), leg = (t, nm, two, j) => t ? { h: two && !j ? t.a : t.h, a: two && !j ? t.h : t.a, lb: nm + (two ? j ? ' (volta)' : ' (ida)' : ''), t } : null, tie = L => (L || []).find(t => t.w == null && (t.h === my || t.a === my));
  if (ev.w === 'fem') {
    const F = G.fem; if (ev.r < F.fix.length) { const m = F.fix[ev.r].find(has); return m ? { h: m[0], a: m[1], lb: 'Rodada ' + (ev.r + 1) } : null; }
    const x = FEM_KR.find(q => q[0] === ev.r || q[1] === ev.r); return x && F.ko && F.ko.nm === x[2] ? leg(tie(F.ko.ties), F.ko.nm, true, ev.r === x[1] ? 1 : 0) : null;
  }
  const S = avS(); if (!S || S.champ != null) return null;
  if (S.sch) {
    const g = S.sch.g.indexOf(ev.r), s = S.sch.k.indexOf(ev.r);
    if (g >= 0) { const m = S.stage === 'g' && S.gf.flatMap(x => x[g] || []).find(has); return m ? { h: m[0], a: m[1], lb: 'Fase de grupos • ' + (g + 1) + 'ª rodada' } : null; }
    return s >= 0 && S.stage === s ? leg(tie(S.ties), S.ko[s]) : null;
  }
  const s = FX_R.cb.findIndex(l => l.includes(ev.r)); return s >= 0 && S.stage === s ? leg(tie(S.ties), S.ko[s], S.legs[s] === 2, FX_R.cb[s].indexOf(ev.r)) : null;
}
const avLbX = m => m ? m.lb : '';
function avLbF() {
  const ev = G.av.q[G.av.r], S = avS(); if (!ev) return ''; if (S) return S.stage === 'g' ? 'Fase de grupos' : S.ko[S.stage];
  return ev.r < G.fem.fix.length ? 'Rodada ' + (ev.r + 1) : G.fem.ko ? G.fem.ko.nm : 'Mata-mata';
}
function avAliveF() {
  const my = G.av.my, S = avS(), F = G.fem, inT = L => (L || []).some(t => (t.h === my || t.a === my) && (t.w == null || t.w === my));
  if (S) return S.champ == null && (S.stage === 'g' ? S.groups.flat().includes(my) : inT(S.ties)); return F.champ == null && (!F.ko || inT(F.ko.ties));
}
const avRdyX = () => { const v = G.av; return !!v.done || v.r >= v.q.length || !!avF().mine() || (!v.auto && !avF().alive()); };
const avTieTx = t => t && t.l1 ? `Ida: ${avTn(t.h)} ${t.l1[0]} x ${t.l1[1]} ${avTn(t.a)}` : '';
const avNextX = fn => () => { const v = G.av, o = []; for (let i = v.r; i < v.q.length && o.length < 6; i++) { const m = fn(v.q[i]); if (m) o.push({ h: m.h, a: m.a, lb: m.lb, d: v.q[i].date }); } return o; };
const avMineX = fn => () => { const v = G.av, ev = v.q[v.r], m = ev && !v.done ? fn(ev) : null; return m ? { h: m.h, a: m.a, lb: m.lb, d: ev.date, ko: avTieTx(m.t), ar: m.ar } : null; };
function avRunX() {   // joga um evento e devolve as partidas do seu time (também no ensaio da partida ao vivo)
  const v = G.av, ev = v.q[v.r]; G.date = ev.date; JUR.d = ev.date; XC = {}; PMR = {}; XQ.length = 0;
  try { if (v.f === 'f') { fkEv(ev); try { pmEnd({ type: 'md' }); } catch (e) { NWERR.push('prêmios: ' + e.message); } } else avStepS(ev); } finally { JUR.d = null; XQUIET = false; }
  v.r++; return XQ.splice(0);
}
function avAfterX(L) {
  const v = G.av; v.mt = v.mt || []; L.forEach(x => { v.mt.unshift({ d: x.date, h: v.f === 'f' ? x.hid : x.H.n, a: v.f === 'f' ? x.aid : x.A.n, hg: x.hg, ag: x.ag, pen: x.pen || null, r: xRes(x), rd: x.round }); }); if (v.mt.length > 60) v.mt.length = 60;
  avClear(); avCheck();
}
function avGoX(quick) {
  if (!avF().mine()) { avAfterX(avRunX()); if (G.av.done) delete G.av.done.pop; save(); render(); if (G.av.done) avEndModal(); return; }
  const end = L => { avAfterX(L); if (G.av.done && G.av.done.pop) { delete G.av.done.pop; queue.push(avEndModal); } save(); setTimeout(avSettle, 0); };
  if (!quick && lvStart(avRunX, L => { end(L); return { xs: L }; })) return;
  const L = avRunX(); end(L); render(); if (!L.length) return;
  if (quick) mdResModal(L, 'Resultado'); else { queue.unshift(...L.slice(1).map(x => () => xLive(x))); xLive(L[0]); }
}
const AV_F = {
  mine: avMineX(avMatchF), next: avNextX(avMatchF), lb: avLbF, alive: avAliveF, rdy: avRdyX, slice() { avAfterX(avRunX()); },
  champ() { const S = avS() || G.fem; return S.champ != null ? [S.champ, S.vice] : G.av.r >= G.av.q.length ? [null, null] : null; },
  teams: () => (avS() ? (avS().sch ? avS().groups.flat() : avS().teams) : G.fem.a1).map(i => ({ id: i, n: fxNm(i), s: Math.round(fxStr(i)), u: i < 100 ? FEMC[i][2] : fxE(i).uf || FXKN[fxE(i).k] || fxE(i).k })),
  take(i) { G.av.my = G.xt.fem = i; G.teams[0].name = fxNm(i); G.teams[0].short = fxT(i).short; },
  view: () => fkView(G.av.k),
  team() { return G.av.my < 100 ? mdSquad() + panel('Postura', '🧠', xPsSel('fem')) : panel('Seu time', '👥', `<div class="cl">${avCr(G.av.my, 40)}<b>${avTn(G.av.my)}</b>${ov(Math.round(fxStr(G.av.my)))}</div><div class="mu" style="font-size:13px;margin:10px 0">A escalação deste clube é automática. Você comanda a postura e as decisões durante as partidas.</div>${xPsSel('fem')}`); },
  fase() {
    const my = G.av.my, S = avS(), F = G.fem; if (S) { if (S.vice === my) return 'Vice-campeã'; const h = S.hist.filter(x => x.ties.some(t => t.h === my || t.a === my)).pop(); return h ? h.nm : 'Fase de grupos'; }
    const p = femStand(F).indexOf(my) + 1, h = F.khist.filter(x => x.ties.some(t => t.h === my || t.a === my)).pop(); return p + 'º na primeira fase' + (F.vice === my ? ' • vice-campeã' : h ? ' • ' + h.nm : '') + (F.rel && F.rel.includes(my) ? ' • rebaixada' : '');
  },
  top() { const S = avS(), l = S ? Object.values(G.fx.sc[avW()] || {}).sort((a, b) => b.g - a.g)[0] : G.fem.pl.slice().sort((a, b) => b.g - a.g)[0]; return l && l.g ? [l.n, fxNm(l.c), l.g] : null; }
};
const FXKN = { ARG: 'Argentina', CHI: 'Chile', COL: 'Colômbia', PAR: 'Paraguai', URU: 'Uruguai', PER: 'Peru', BOL: 'Bolívia', EQU: 'Equador', VEN: 'Venezuela', EUR: 'Europa', ASI: 'Ásia', AFR: 'África', CON: 'América do Norte e Central', OCE: 'Oceania' };

// ---------- família 's': seleções ----------
// brN() (index.html) diz qual é a seleção comandada. G.selS é a força do Brasil, medida uma vez nos clubes; G.selP são os convocados.
const AVNM = { es: 'Argentina,Uruguai,Colômbia,Equador,Paraguai,Chile,Peru,Venezuela,Bolívia,Espanha,México,Costa Rica,Panamá,Honduras,El Salvador', en: 'Inglaterra,Estados Unidos,Canadá,Austrália,Nova Zelândia,Irlanda,Escócia,País de Gales,Jamaica,Fiji,Ilhas Salomão', fr: 'França,Bélgica,Suíça,Haiti', de: 'Alemanha,Áustria', it: 'Itália', pt: 'Portugal', nl: 'Holanda', tr: 'Turquia', ar: 'Marrocos,Egito,Arábia Saudita,Iraque,Irã,Argélia', jp: 'Japão' };
const AVNP = {
  af: [['Kwame', 'Emeka', 'Moussa', 'Ibrahima', 'Samuel', 'Abdou', 'Chidi', 'Kofi', 'Cheikh', 'Yaya', 'Victor', 'Sadio'], ['Mensah', 'Okafor', 'Diallo', 'Traoré', 'Koné', 'Ndiaye', 'Boateng', 'Eze', 'Diop', 'Owusu', 'Touré', 'Banda', 'Keita', 'Adeyemi', 'Sarr', 'Phiri']],
  as: [['Min-ho', 'Ji-hoon', 'Wei', 'Hao', 'Sung-min', 'Jun', 'Tuan', 'Hyun-woo', 'Lei', 'Dong-hyun', 'Minh', 'Jin'], ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Wang', 'Li', 'Zhang', 'Chen', 'Kang', 'Nguyen', 'Han', 'Yoon', 'Liu', 'Reyes', 'Santos']],
  no: [['Erik', 'Lars', 'Magnus', 'Mikkel', 'Jonas', 'Emil', 'Henrik', 'Oskar', 'Anders', 'Kasper', 'Sander', 'Viktor'], ['Hansen', 'Larsen', 'Nilsen', 'Andersen', 'Berg', 'Lindqvist', 'Jensen', 'Olsen', 'Eriksson', 'Holm', 'Dahl', 'Virtanen', 'Nyström', 'Haugen', 'Sigurdsson', 'Lund']]
};
const AVNG = { af: 'Senegal,Nigéria,Gana,Costa do Marfim,Mali,Camarões,Zâmbia,África do Sul,Malawi', as: 'Coreia do Sul,Coreia do Norte,China,Vietnã,Filipinas', no: 'Dinamarca,Noruega,Suécia,Islândia,Finlândia' };
const avFemN = () => G.av.k === 'wwc' || !!(SJ[G.av.k] && SJ[G.av.k].w);
function avSquad(n) {   // convocados fictícios com nomes do idioma do país; no feminino, inicial e sobrenome para as seleções de fora
  const inL = o => Object.keys(o).find(k => o[k].split(',').includes(n)), a = inL(AVNG), b = inL(AVNM), po = a ? AVNP[a] : NM[b || 'x'], used = new Set(), ro = ['G', 'G', 'G'].concat(Array(8).fill('D'), Array(7).fill('M'), Array(5).fill('A')), W = { A: 3, M: 1.6, D: .5, G: .03 };
  return ro.map(p => { let s, i = 0; do { s = avFemN() ? (n === 'Brasil' ? R.pick(FNF) + ' ' + R.pick(LN) : R.pick([...'ABCEHIJKLMNRST']) + '. ' + R.pick(po[1])) : R.pick(po[0]) + ' ' + R.pick(po[1]); } while (used.has(s) && i++ < 60); used.add(s); return { n: s, w: W[p], p }; });
}
const avO = () => G.av.k === 'oly' ? G.olyCur : (G.nt || {})[G.av.k];
const avSelS = n => { const O = G.av.k === 'elim' ? null : avO(); return O && O.s[n] && !(n === 'Brasil' && G.av.k !== 'oly' && G.av.k !== 'wwc' && !SJ[G.av.k]) ? O.s[n] : SJ[G.av.k] ? sjBase(G.av.k, n) : natBase(n); };
const AVED = ['03-25', '03-30', '06-08', '09-05', '10-10', '11-14'];   // datas das Eliminatórias: 6 rodadas por ano, nos 3 anos antes da Copa
function avBuildS() {
  const v = G.av, k = v.k, y = G.year; v.r = 0; v.repl = null;
  if (k === 'elim') { G.elim = elimInit(elimW(y)); v.q = Array.from({ length: 18 }, (_, i) => ({ type: 'el', i, y: y + Math.floor(i / 6), date: (y + Math.floor(i / 6)) + '-' + AVED[i % 6] })); }
  else if (k === 'wc') { G.sel = null; const E = G.elim = elimInit(y); while (!E.done) elimRound(E, true); G.news = []; ntBuild(k, y); v.q = ntEvents(k, y); }   // as vagas sul-americanas saem de Eliminatórias simuladas na hora
  else if (k === 'oly') { olyBuild(y); v.q = olyEvents(y); } else if (k === 'wwc') { wwBuild(y); v.q = wwEvents(y); } else { ntBuild(k, y); v.q = ntEvents(k, y); }
  G.date = addDays(v.q[0].date, -1); avClear();
}
function avPrepS(k) {
  const nm = avCoach(), y = AVY[k] || 2027, dm = { id: 1, name: '', short: '', money: 0, rep: 50, ext: true, foreign: true, squad: [], tl: [], h2h: {} }; let s = 84, a = null, u = null;
  G = { v: 16, year: 2027, nid: 1, players: {}, teams: [], hist: {}, sc: {}, cx: {}, coach: { name: nm, rep: 70, hist: [] }, diff: 1, news: [], free: [], ledger: {}, ui: {} };
  if (k !== 'wwc' && (!SJ[k] || k === 'pre')) { mkClubs(); s = selStr(); const by = l => l.map(x => ({ n: x.n, w: x.w, p: x.w === 3 ? 'A' : x.w === 1.6 ? 'M' : x.w === .5 ? 'D' : 'G' })); a = by(selNames(0)); u = by(selNames(1)); }
  G = { mode: 'sel', v: 1, year: y, date: y + '-01-02', diff: 1, teams: [dm], me: 1, players: {}, news: [], nw: [], nwId: 0, ledger: {}, coach: { name: nm, rep: 70, hist: [] }, xt: { ps: { fem: 0, kl: 0, sel: 0 }, log: [], auto: 0 }, sel: null, selS: s, selBR: a && { a, u }, av: { k, f: 's', my: null, ed: [] }, ui: {} };
  avBuildS();
}
function avNextS() { G.year = SJ[G.av.k] ? ntNext(G.av.k) : G.av.k === 'elim' ? G.elim.W + 1 : G.year + 4; delete G.elim; avBuildS(); }
function avStepS(ev) { G.year = +ev.date.slice(0, 4); if (ev.type === 'el') elimRound(G.elim, false); else if (ev.type === 'oly') olyPlay(ev); else ntPlay(ev); }
function avMatchS(ev) {
  const my = G.av.my, has = p => p && (p[0] === my || p[1] === my);
  if (ev.type === 'el') { const m = G.elim.fix[ev.i].find(has); return m ? { h: m[0], a: m[1], lb: (ev.i + 1) + 'ª rodada' } : null; }
  const O = avO(); if (O.done) return null; const tl = t => t ? { h: t.a, a: t.b, lb: t.lb ? t.lb : ev.type === 'oly' ? OLYST[ev.stage] : ev.k === 'wwc' ? wwKO(O.y)[ev.stage] : NTKO[ev.k][ev.stage], ar: t.c || '' } : null;
  if (ev.phase === 'p') { const t = O.po && !O.po[0].w && O.po.find(x => has([x.a, x.b])); return t ? { h: t.a, a: t.b, lb: 'Repescagem' } : null; }
  if (ev.phase === 'g') { for (let g = 0; g < O.groups.length; g++) { const m = ev.k === 'wwc' ? O.groups[g].fx.find(f => f[2] === ev.date && !f[4] && has(f)) : O.stage === 'g' && O.groups[g].fx[ev.md].find(has); if (m) return { h: m[0], a: m[1], lb: SJ[ev.k] ? sjGn(ev.k, g) : 'Grupo ' + WWL[g], ar: ev.k === 'wwc' ? m[3] : '' }; } return null; }
  if (ev.type === 'oly' ? O.ko.length !== ev.stage : O.stage !== ev.stage) return null; return tl(O.ties.find(t => !t.w && has([t.a, t.b]) && (ev.k !== 'wwc' || t.d === ev.date)));
}
function avFzIn(n) {   // Finalíssima: a seleção escolhida entra como campeã da copa do continente dela, disputada de novo até ela vencer
  const y = G.year, e = ntUE(n), O = avO(); if (O.ties[0].a === n || O.ties[0].b === n) return;
  ntSim(e ? 'euro' : 'ca', y - 2, n); fzBuild(y);
}
function avSwapIn(n) {   // seleção que não estava classificada entra no lugar da mais fraca da mesma confederação (ou da mais fraca de todas)
  const O = avO(), all = O.groups.flatMap(g => g.t.map(r => r.n)); if (all.includes(n) || (O.po && O.po.some(t => t.a === n || t.b === n))) return;
  const k_ = G.av.k, cf = x => SJ[k_] ? sjCf(k_, x) : k_ === 'wwc' ? WWCF(x) : x === 'Brasil' ? 'CS' : NCF[x] || (OLYX.find(o => o[0] === x) || [])[2], s = x => avSelS(x), c = all.filter(x => x !== O.host && !(O.sede || '').includes(x) && !(k_ === 'euro' && (EUHOST[O.y] || []).includes(x)) && x !== 'Brasil').sort((a, b) => s(a) - s(b)), o = c.find(x => cf(x) === cf(n)) || c[0];
  O.groups.forEach(g => { g.t.forEach(r => { if (r.n === o) r.n = n; }); g.fx.forEach(md => (Array.isArray(md[0]) ? md : [md]).forEach(p => { if (p[0] === o) p[0] = n; if (p[1] === o) p[1] = n; })); });
  O.s[n] = SJ[k_] ? sjBase(k_, n) : G.av.k === 'wwc' ? WWS[n] : natBase(n) - (G.av.k === 'oly' ? 5 : 0); delete O.s[o]; G.av.repl = o;
}
const AV_S = {
  mine: avMineX(avMatchS), next: avNextX(avMatchS), rdy: avRdyX, slice() { avAfterX(avRunX()); },
  lb() { const v = G.av, ev = v.q[v.r]; if (!ev) return ''; if (ev.type === 'el') return (ev.i + 1) + 'ª rodada'; const O = avO(); return SJ[ev.k] ? sjSt(ev) : ev.phase === 'p' ? 'Repescagem' : ev.phase === 'g' ? 'Fase de grupos' : ev.type === 'oly' ? OLYST[ev.stage] : ev.k === 'wwc' ? wwKO(O.y)[ev.stage] : NTKO[ev.k][ev.stage]; },
  alive() { const my = G.av.my; if (G.av.k === 'elim') return !G.elim.done; const O = avO(); if (SJ[G.av.k]) return sjVivo(O, my); if (O.done) return false; if (O.po && !O.po[0].w && O.po.some(t => t.a === my || t.b === my)) return true; if (O.ko.length || O.ties.length) return O.ties.some(t => (t.a === my || t.b === my) && (!t.w || t.w === my)) || (O.pend || []).includes(my); return O.groups.some(g => g.t.some(r => r.n === my)); },
  champ() {
    if (G.av.k === 'elim') { if (!G.elim.done) return null; const s = elimStand(G.elim); return [s[0], s[1]]; } const O = avO(); if (!O.done) return null;
    if (G.av.k === 'oly') { const r = G.oly[G.oly.length - 1]; return [r.champ, r.silver]; } return [O.champ, O.vice];
  },
  fase() { const my = G.av.my; if (G.av.k === 'elim') { const E = G.elim, p = elimStand(E).indexOf(my) + 1; return p + 'º lugar • ' + (E.q.includes(my) ? 'classificada para a Copa' : 'fora da Copa'); } const O = avO(); if (O.po && O.po.some(t => (t.a === my || t.b === my) && t.w && t.w !== my)) return 'Repescagem'; return O.brRes === 'Final' ? 'Vice-campeã' : O.brRes; },
  top: () => null,
  teams() {
    const k = G.av.k, O = avO(); let l; if (k === 'elim') l = CSN; else if (SJ[k] && SJ[k].f === 'cm') l = sjPool(k).map(x => x[0]); else if (k === 'ca' || SJ[k]) l = O.groups.flatMap(g => g.t.map(r => r.n)); else if (k === 'euro') l = euPool().map(x => x[0]);
    else if (k === 'fz') return ['euro', 'ca'].flatMap(c => ntRecY(c, O.y - 2).groups.flatMap(g => g.t.map(r => ({ id: r[0], n: r[0], s: Math.round(natBase(r[0])), u: [O.ties[0].a, O.ties[0].b].includes(r[0]) ? `Campeã da ${NTN[c]} ${O.y - 2}` : `Entra como campeã da ${NTN[c]}` })))); else if (k === 'wwc') l = O.po ? O.groups.flatMap(g => g.t.map(r => r.n)).filter(n => !/ ou /.test(n)).concat(O.po.flatMap(t => [t.a, t.b])) : Object.keys(WWS); else l = ['Brasil'].concat(NATS.map(n => n[0]), OLYX.map(n => n[0]));
    const on = O && new Set(O.groups.flatMap(g => g.t.map(r => r.n)));
    return l.map(n => ({ id: n, n, s: Math.round(O && O.s[n] ? avSelS(n) : SJ[k] ? sjBase(k, n) : k === 'wwc' ? WWS[n] : natBase(n)), u: !on || on.has(n) ? (on && k !== 'elim' ? 'Classificada' : '') : O.po && O.po.some(t => t.a === n || t.b === n) ? 'Joga a repescagem' : 'Entra como convidada' }));
  },
  take(n) {
    const v = G.av; v.my = n; if (v.k === 'fz') { avFzIn(n); const O = avO(); O.br = true; O.brRes = 'Final'; } else if (v.k !== 'elim') { avSwapIn(n); const O = avO(); O.br = true; O.brRes = 'Fase de grupos'; }
    G.teams[0].name = n; G.teams[0].short = n.slice(0, 3).toUpperCase(); G.sel = { y0: G.year, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, log: [], tl: [], cups: [] };
    if (n === 'Brasil' && G.selBR) G.selP = G.selBR; else if (!G.selP || v.pn !== n) { const a = avSquad(n); G.selP = { a, u: a }; } v.pn = n;
  },
  view: avViewS,
  team() { const u = G.av.k === 'oly' || G.av.k === 'pre' ? G.selP.u : G.selP.a, N = { G: 'Goleiros', D: 'Defensores', M: 'Meio-campo', A: 'Ataque' }, fe = avFemN(); if (fe) N.G = 'Goleiras', N.D = 'Defensoras'; return `<div class="g2">${panel('Convocação', '👥', `<div class="cl">${avCr(G.av.my, 40)}<b>${avTn(G.av.my)}</b>${ov(Math.round(avSelS(G.av.my)))}</div>${['G', 'D', 'M', 'A'].map(p => { const l = u.filter(x => x.p === p); return l.length ? `<div class="lab">${N[p]}</div><div style="font-size:14px">${l.map(x => nwe(x.n)).join(', ')}</div>` : ''; }).join('')}`)}${panel('Postura', '🧠', `<div class="mu" style="font-size:13px;margin-bottom:8px">A escalação é automática. Você escolhe a postura antes do jogo e decide os lances durante a partida.</div>${xPsSel('sel')}`)}</div>`; }
};
function avViewS() { return SJ[G.av.k] ? (G.av.repl ? `<div class="msg" style="margin:0 16px 10px">${nwe(G.av.my)} entrou como convidada no lugar de ${nwe(G.av.repl)}.</div>` : '') + sjJogos(avO(), G.av.my) : G.av.k === 'wc' ? cmTabs(avViewS0, [['tab', 'Jogos e grupos'], ['art', 'Artes']]) : G.av.k === 'ca' ? kaTabs(avViewS0, [['tab', 'Jogos e grupos'], ['art', 'Artes']]) : G.av.k === 'fz' ? fzView() : G.av.k === 'oly' ? ogView() : avViewS0(); }
function avViewS0() {   // grupos, chaves e campeãs de qualquer torneio de seleções, com a sua em destaque
  const v = G.av, k = v.k, my = v.my, me_ = m => m[0] === my || m[1] === my ? 'me' : '';
  const T_ = L => `<table class="tbl">${L.map(m => `<tr class="${me_(m)}"><td class="l" style="text-align:right;width:40%">${m[5] === m[0] && m[5] ? `<b class="gold">${m[0]}</b>` : m[0]} ${flag(m[0])}</td><td class="num"><b>${m[2] == null ? 'x' : m[2] + ' x ' + m[3]}</b>${m[4] ? `<div class="mu" style="font-size:11px">pên. ${m[4][0]}-${m[4][1]}</div>` : ''}</td><td class="l" style="width:40%">${flag(m[1])} ${m[5] === m[1] && m[5] ? `<b class="gold">${m[1]}</b>` : m[1]}</td></tr>`).join('')}</table>`;
  if (k === 'elim') {
    const E = G.elim, t = E.t, tab = panelNP('Eliminatórias para a Copa de ' + E.W, '📋', `<table class="tbl"><tr><th>#</th><th class="l">Seleção</th><th>P</th><th>J</th><th>V</th><th>SG</th></tr>${elimStand(E).map((n, i) => `<tr class="${n === my ? 'me' : ''}"><td style="border-left:3px solid ${i < 6 ? 'var(--ok)' : i === 6 ? '#f0b840' : 'transparent'}">${i + 1}</td><td class="l">${fln(n)}</td><td><b>${t[n].p}</b></td><td>${t[n].j}</td><td>${t[n].v}</td><td>${t[n].gp - t[n].gc}</td></tr>`).join('')}</table><div class="pb mu" style="font-size:12px">Os 6 primeiros vão à Copa. O 7º joga a repescagem.</div>`, 'rodada ' + E.r + ' de 18');
    return `<div class="g2"><div class="gc">${tab}</div><div class="gc">${E.po ? panelNP('Repescagem', '🎟️', T_([[E.po.n, E.po.opp, E.po.g[0], E.po.g[1], E.po.g[2], E.po.won ? E.po.n : E.po.opp]])) : ''}${E.res.slice().reverse().slice(0, 4).map((r, j) => panelNP((E.res.length - j) + 'ª rodada', '⚽', T_(r))).join('')}</div></div>`;
  }
  const O = avO(), po = O.po ? panelNP('Repescagem', '🎟️', T_(O.po.map(t => t.g ? [t.a, t.b, t.g[0], t.g[1], t.g[2], t.w] : [t.a, t.b]))) : '';
  const nx = !O.done && O.ties.length && !O.ties.every(t => t.w) ? panelNP('Fase atual: ' + (k === 'oly' ? OLYST[O.ko.length] : k === 'wwc' ? wwKO(O.y)[O.stage] : NTKO[k][O.stage]), '⚔️', T_(O.ties.map(t => t.g ? [t.a, t.b, t.g[0], t.g[1], t.g[2], t.w] : [t.a, t.b]))) : '';
  const ko = O.ko.slice().reverse().map(r => panelNP(r.st, '⚔️', T_(r.m))).join(''), q = k === 'oly' ? 'Os 2 primeiros e os 2 melhores terceiros avançam.' : k === 'wwc' && wwPl(O.y) ? 'Os 2 primeiros e os 8 melhores terceiros avançam.' : k === 'euro' ? 'Os 2 primeiros e os 4 melhores terceiros avançam.' : 'Os 2 primeiros avançam.';
  const gr = O.groups.map((g, i) => panelNP('Grupo ' + WWL[i], '🔤', `<table class="tbl"><tr><th class="l">Seleção</th><th>P</th><th>J</th><th>SG</th><th>GP</th></tr>${g.t.slice().sort((a, b) => b.p - a.p || b.gd - a.gd || b.gp - a.gp).map((r, j) => `<tr class="${r.n === my ? 'me' : ''}"><td class="l" style="${j < 2 && r.j ? 'font-weight:700' : ''}">${/ ou /.test(r.n) ? r.n : fln(r.n)}</td><td><b>${r.p}</b></td><td>${r.j}</td><td>${r.gd}</td><td>${r.gp}</td></tr>`).join('')}</table>`)).join('');
  return (v.repl ? `<div class="msg" style="margin:0 16px 10px">${nwe(my)} entrou como convidada no lugar de ${nwe(v.repl)}.</div>` : '') + `<div class="g2 avgr">${nx}${ko}${po}${gr}</div><div class="mu" style="font-size:12px;padding:4px 18px 12px">Sede: ${nwe(O.sede || O.name || '')}. ${q}</div>`;
}

// ---------- telas de espera: o mundo anda em fatias curtas para o aparelho não travar ----------
const avWait = () => new Promise(r => setTimeout(r, 0));
async function avWorld(stop) {   // roda o mundo ao fundo até stop() valer; false = cancelado
  const U = AVU, d0 = G.date, y0 = G.year; avAs('gh'); let n = 0;
  while (!stop()) {
    const t = performance.now(); while (performance.now() - t < 45 && !stop()) { avBgEv(); if (++n > 8000) throw new Error('competição não encontrada no calendário'); }
    if (AVU !== U) return false;
    U.d = G.date; const b = document.querySelector('#avd'); if (b) b.textContent = fd(G.date); else render(); await avWait();
    if (AVU !== U) return false;
  }
  return AVU === U;
}
const avStartNow = () => { const v = G.av, e = avEu(); return (e ? (v.tu || 0) > (v.t0 || 0) : G.year > (v.y0 || 0)) && G.ci < G.cal.length && avIs(G.cal[G.ci]); };
async function avPrepC(k) {   // mundo novo e avanço até a primeira edição
  const nm = avCoach(); AVB = k; try { newGame(() => { G.av = { k, f: 'c', my: null, ed: [], on: 'gh', own: {} }; return (G.av.gh = avGhost()); }, nm, 1); } finally { AVB = null; }
  clearTimeout(saveT); saveT = null; avClear(); avLean();
  if (!await avWorld(avStartNow)) return false; avLean(); return true;
}
const avCoach = () => String((typeof pick !== 'undefined' && pick.coach) || '').trim() || 'Treinador';
async function avOpenNew(k, keep) {   // k: campeonato novo; keep: próxima edição do que está aberto
  clearTimeout(avT); avT = null; const U = AVU = { v: 'load', k, d: keep ? G.date : '', keep }; lastPage = null; $('#modal').innerHTML = ''; queue = []; render(); await avWait(); await avWait();
  try {
    const f = avFam(k); let ok = true;
    if (keep) { const v = G.av; v.done = null; v.auto = 0; if (f === 'c') { v.t0 = v.tu || 0; ok = await avWorld(avStartNow); if (ok) avLean(); } else ({ f: avNextF, s: avNextS, l: lxNext })[f](); }
    else if (f === 'c') ok = await avPrepC(k); else ({ f: avPrepF, s: avPrepS, l: lxPrep })[f](k);
    if (!ok || AVU !== U) return;
    G.av.y0 = G.year; AVU = { v: 'pick', k, keep, q: '' };
  } catch (e) { NWERR.push('campeonato avulso: ' + (e.stack || e.message)); if (AVU !== U) return; AVU = { v: 'hub', g: 'BR', err: 1 }; G = null; }
  lastPage = null; render();
}
function avSettle() {   // entre uma rodada e outra da competição, o resto do mundo joga
  clearTimeout(avT); avT = null; if (!G || !G.av || AVU || LVS) return; const v = G.av;
  if (avF().rdy()) { v.auto = 0; return; }
  avT = setTimeout(() => {
    avT = null; if (!G || G.av !== v || AVU || LVS) return; const t = performance.now(); let fin_ = false;
    try { while (performance.now() - t < 45 && !avF().rdy()) fin_ = avF().slice() || fin_; }
    catch (e) { NWERR.push('mundo ao fundo: ' + (e.stack || e.message)); v.auto = 0; if (v.f === 'c') { avAs('me'); G.ci++; } }
    if (avF().rdy()) { v.auto = 0; save(); if (!LVS) render(); if (v.done && v.done.pop) { delete v.done.pop; if (document.querySelector('#modal .ov')) queue.push(avEndModal); else avEndModal(); } } else avSettle();
  }, 0);
}
AV_C.rdy = avReady;
AV_C.slice = () => {
  const ev = G.cal[G.ci]; if (ev && avIs(ev)) { avRunC(); avClear(); avCheck(); return; }
  avAs('gh'); try { avBgEv(); } finally { avAs('me'); }
};
const avF = () => G.av.f === 'c' ? AV_C : G.av.f === 'f' ? AV_F : G.av.f === 'l' ? AV_L : AV_S;

// ---------- jogar ----------
function avCheck() {   // a edição acabou? guarda o resumo na lista de edições
  const v = G.av; if (v.done) return; const c = v.f === 'c' ? avChamp() : avF().champ(); if (!c) return;
  const [ch, vi] = c, L = v.mt || [], cnt = r => L.filter(m => m.r === r).length, sc = avF().top ? avF().top() : avTopC();
  const e = { y: avYr(), ch, vi, cn: ch || ch === 0 ? avTn0(ch) : '', vn: vi || vi === 0 ? avTn0(vi) : '', my: v.my, mn: avTn0(v.my), win: ch != null && ch === v.my, fase: avF().fase(), v: cnt('V'), e: cnt('E'), d: cnt('D'), art: sc };
  if (e.win && v.f === 'l') e.fase = 'Campeão' + (/subiu/.test(e.fase) ? ' • subiu de divisão' : ''); else if (e.win) e.fase = v.f === 'c' ? 'Campeão' : v.k === 'elim' ? e.fase : 'Campeã'; else if (v.f === 'c' && vi === v.my) e.fase = 'Vice-campeão'; v.ed.unshift(e); if (v.ed.length > 60) v.ed.length = 60; v.done = Object.assign({ pop: 1 }, e);
}
const avTn0 = i => avClub(G.av.f) ? (T(i) ? T(i).name : '') : G.av.f === 'f' ? fxNm(i) : i;
function avTopC() { try { const l = avYth() ? null : topScorers(avKey(), 1)[0]; return l ? [l[0].name, T(l[0].club) ? T(l[0].club).name : '', l[1]] : null; } catch (e) { return null; } }
function avGo(quick) {
  const v = G.av; if (!v || v.done || v.auto || !avF().rdy()) return;
  if (v.f === 'l') { lxGo(quick); return; }
  if (v.f !== 'c') { avGoX(quick); return; }
  const m = avMine(); if (m && !quick && finGate()) return; if (m && !quick) alPre();
  if (m && !quick && lvStart(avRunC, r => { avAfter(r); return { user: r.user, results: r.results, xs: [] }; })) return;
  const out = avRunC(); avAfter(out); render(); if (!quick && out.user) liveMatch(out); else avResModal(out);
}
function avAfter(out) {
  finAfter(out, out.ev); const q = queue.slice(); avClear(); queue = q; avCheck(); if (G.av.done && G.av.done.pop) { delete G.av.done.pop; queue.push(avEndModal); } save(); setTimeout(avSettle, 0);
}
function avResModal(out) {
  const rr = out.results.flatMap(x => x.rr || []), my = rr.filter(ccMine), t = my[0] && AVLG[G.av.k] === 4 ? new Set(standings(lkey(me())).map(x => x.id)) : null, l = my.concat(rr.filter(r => !ccMine(r) && (!t || t.has(r.h)))).slice(0, 24);
  openModal(`${X()}<h3>${(evInfo(out.ev) || {}).st || 'Resultados'}</h3>${l.length ? ccRowsT(l) : '<div class="mu">Nenhum jogo nesta data.</div>'}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`, thOf(avKey()) ? avKey() : null);
}

// ---------- telas ----------
function avScreen() {   // lista de campeonatos, espera e escolha do time
  const y = window.scrollY, k = 'avu' + AVU.v; APP().className = 'ccw'; APP().innerHTML = EI(AVU.v === 'hub' ? avHub() : AVU.v === 'load' ? avLoadScr() : avPickScr()); applyTheme(AVU.v !== 'hub' && thOf(AVU.k) ? AVU.k : null);
  if (lastPage !== k) { window.scrollTo(0, 0); lastPage = k; } else window.scrollTo(0, y);
}
const avIcoB = (k, s) => `<span class="avi" style="--z:${s}px">${cIcon(k)}</span>`;
function avHub() {
  const l = avList(), g = AVG.find(x => x[0] === AVU.g) || AVG[0], has = k => l.find(x => x.k === k);
  const row = x => `<div class="cont${mnCd(x.k)[0]}" data-a="avopen" data-k="${x.k}" style="${mnCd(x.k)[1]}margin-bottom:8px">${avIcoB(x.k, 34)}<div class="g"><b>${avNm(x.k)} ${x.y}</b><div class="mu cl" style="font-size:12px;gap:6px">${avRefCr(x.k, x.my, 16)}<span>${nwe(x.my.name || x.my.n)}</span></div><div class="mu" style="font-size:12px">${nwe(x.st)}${x.n ? ' • ' + avPlural(x.n) : ''}${x.win ? ' • ' + x.win + (x.win === 1 ? ' título' : ' títulos') : ''}</div></div><button class="btn ghost sm" data-a="avdel" data-k="${x.k}" aria-label="Apagar ${avNm(x.k)}" style="padding:6px 10px">🗑️</button></div>`;
  return `<div class="start"><button class="btn ghost sm" data-a="avback">‹ ${avBack ? 'Voltar à carreira' : 'Tela inicial'}</button><h1 style="font-size:32px;margin-top:14px">JOGAR UM CAMPEONATO</h1><div class="sub">Escolha uma competição e jogue só ela, com qualquer participante</div>
  ${AVU.err ? '<div class="msg err">Não consegui abrir esse campeonato. Tente de novo.</div>' : ''}
  ${l.length ? `<div class="stit">Continuar<i></i></div>${l.map(row).join('')}` : ''}
  <div class="stit">Todos os campeonatos<i></i></div><div class="subs" style="padding:0 0 10px;flex-wrap:wrap">${AVG.map(x => `<div class="chip ${x === g ? 'on' : ''}" data-a="avgrp" data-v="${x[0]}" role="button">${x[1]}</div>`).join('')}</div>
  <div class="avg">${g[2].map(k => { const s = has(k); return `<div class="${mnCd(k, 1)[0]}" style="${mnCd(k, 1)[1]}" data-a="avopen" data-k="${k}" role="button">${avIcoB(k, 40)}<b>${avNm(k)}</b><small>${k === 'kl' ? 'Carreira própria' : s ? 'Em andamento' : 'Começa em ' + (AVY[k] || 2027)}</small></div>`; }).join('')}</div>
  <div class="mu" style="font-size:12px;margin-top:12px">Cada campeonato tem o próprio save neste aparelho e não muda nada na sua carreira. Não há mercado, finanças nem demissão: é só futebol.</div></div>`;
}
function avLoadScr() {
  const c = avFam(AVU.k) === 'c';
  return `<div class="start" style="text-align:center;padding-top:16vh">${avIcoB(AVU.k, 84)}<h1 style="font-size:28px;margin-top:16px">${avNm(AVU.k)}</h1><div class="sub" style="margin-top:8px">${c ? 'O resto do futebol está sendo jogado até a competição começar' : 'Preparando a competição'}</div><div class="avl"><i></i></div><b id="avd" class="gold" style="font:600 20px var(--disp)">${AVU.d ? fd(AVU.d) : 'Montando os elencos'}</b><div class="sp"></div><div class="sp"></div><button class="btn ghost sm" data-a="avcancel">Cancelar</button></div>`;
}
function avPickList() {
  const q = norm(AVU.q || '').trim(), l = AVU.l.filter(x => !q || norm(x.n + ' ' + (x.u || '')).includes(q));
  return l.length ? l.map(x => `<div data-a="avpick" data-id="${nwe(String(x.id)).replace(/"/g, '&quot;')}" role="button">${avCr(x.id, 28)}<div class="g"><b>${nwe(x.n)}</b><small>${nwe(x.u || '')}</small></div>${ov(x.s)}</div>`).join('') : '<div class="mu" style="cursor:default">Nenhum time encontrado.</div>';
}
function avPickScr() {
  const v = G.av, f = v.f; AVU.l = AVU.l || avF().teams().sort((a, b) => b.s - a.s); const cur = AVU.keep && AVU.l.find(x => x.id === v.my), out = AVU.keep && !cur;
  return `<div class="start"><button class="btn ghost sm" data-a="avcancel">‹ ${AVU.keep ? 'Sair' : 'Cancelar'}</button><div style="text-align:center;margin-top:10px">${avIcoB(AVU.k, 64)}</div><h1 style="font-size:28px;margin-top:8px">${avNm(AVU.k)} ${avYr()}</h1><div class="sub">${f === 's' ? 'Qual seleção você comanda?' : 'Qual time você comanda?'}</div>
  ${cur ? `<button class="btn gold" style="width:100%" data-a="avpick" data-id="${nwe(String(cur.id)).replace(/"/g, '&quot;')}">▶ Continuar com ${nwe(cur.n)}</button><div class="stit">Ou troque de time<i></i></div>` : ''}
  ${out ? `<div class="msg">${(avF().outTx && avF().outTx()) || avTn(v.my) + ' não se classificou para esta edição. Escolha outro participante.'}</div>` : ''}
  ${AVU.l.length > 12 ? `<div class="srch" style="margin-bottom:8px"><input type="text" id="avq" placeholder="Buscar entre ${AVU.l.length} participantes" value="${nwe(AVU.q || '')}" autocomplete="off" aria-label="Buscar time"></div>` : ''}<div class="ccl" id="avl">${avPickList()}</div>
  ${v.k === 'inter' ? '<div class="mu" style="font-size:12px;margin-top:8px">O campeão da Libertadores só é conhecido durante o ano e por isso não aparece na lista.</div>' : ''}</div>`;
}
const avStage = () => { const v = G.av; return v.done ? 'Encerrado' : avF().rdy() ? avF().lb() : 'Em andamento'; };
const avThm = () => { const k = G.av.f === 'c' ? avKey() : G.av.k; return thOf(k) ? k : null; };
const avSide = (i, lb) => `<div${avClub(G.av.f) ? ` data-a="${G.av.f === 'l' ? 'lxclub' : 'club'}" data-id="${i}" style="cursor:pointer"` : ''}>${avCr(i, 64)}<div class="tn">${avTn(i).toUpperCase()}</div>${lb ? `<div class="mu" style="font-size:12px">${lb}</div>` : ''}</div>`;
const avMRow = m => `<tr><td><i class="${m.r}" style="font-style:normal;font-weight:700">${m.r}</i></td><td class="l" style="text-align:right">${avTn(m.h)}</td><td>${avCr(m.h, 20)}</td><td class="num" style="width:66px"><b>${m.hg} - ${m.ag}</b>${m.pen ? `<div class="mu" style="font-size:10px">pên. ${m.pen[0]}-${m.pen[1]}</div>` : ''}</td><td>${avCr(m.a, 20)}</td><td class="l">${avTn(m.a)}</td></tr>`;
const avOwn = k => isSP(k) || ['ucl', 'uel', 'uecl', 'sup', 'ENG', 'c', 'cop', 'b', 'bpo'].includes(k) || esK(k);
function avHome() {
  const v = G.av, F = avF(), rdy = F.rdy(), m = !v.done && rdy ? F.mine() : null; let a;
  if (v.done) a = panel('Edição encerrada', '🏆', avDoneBody(v.done) + `<div class="sp"></div><button class="btn gold" style="width:100%" data-a="avnext">▶ Próxima edição</button>`);
  else if (!rdy) a = panel('O resto do futebol está jogando', '⏳', `<div class="mu">Já volto com a próxima rodada: ${fd(G.date)}.</div><div class="avl"><i></i></div>`);
  else if (m) {
    const s = i => avClub(v.f) ? 'Força ' + Math.round(v.f === 'l' ? teamOvr(T(i)) : avStr(T(i))) : v.f === 'f' ? 'Força ' + Math.round(fxStr(i)) : 'Força ' + Math.round(avSelS(i));
    const wx = avClub(v.f) ? wxAt(m.m.arena ? vLoc(m.m.arena) : locOf(T(m.h)), m.d) : null, inf = `${m.ko ? `<div>🔁 ${m.ko}</div>` : ''}${m.ar ? `<div>🏟️ ${nwe(m.ar)}</div>` : ''}${wx ? `<div>${ambWxTx(wx)}</div>` : ''}${avClub(v.f) ? `<div>💪 <span>${moInfo(T(m.h), T(m.a))}</span></div>` : ''}`, body = `<div class="match">${avSide(m.h, s(m.h))}<div>${avIcoB(v.k, 40)}<div class="gold" style="font-weight:700;font-size:12px;margin-top:4px">${m.lb.toUpperCase()}</div><div class="mu" style="font-size:12px">${fd(m.d)}</div></div>${avSide(m.a, s(m.a))}</div>${inf ? `<div class="info">${inf}</div>` : ''}`;
    const nm = v.f === 'c' && avOwn(avKey()) && nextUserMatch(v.k !== 'cop'), pau = nm && avOwn(nm.k) && nm.h === m.h && nm.a === m.a ? arCard(jkSafe(nm.ev, nm), nm, nm.ev, wx ? `<div class="info" style="margin:0"><div>${ambWxTx(wx)}</div></div>` : '') : '';   // competições com identidade própria: o mesmo cartaz da carreira
    a = (v.k === 'wc' && cmHome()) || (v.k === 'ca' && kaHome()) || (v.k === 'fz' && fzHome()) || (v.k === 'oly' && ogHome()) || pau || (m.kn ? arLx(m, wx ? ambWxTx(wx) : '') : panel('Próximo jogo', '⚽', body));
  } else { const al = F.alive(); a = panel(al ? 'Rodada sem jogo do seu time' : 'Seu time está fora', '⏳', `<div class="mu">${al ? 'Simule a rodada ou vá direto ao seu próximo jogo.' : 'A competição continua. Vá até o fim para ver quem fica com a taça.'} Agora: <b>${F.lb()}</b>.</div>`); }
  const nx = v.done ? [] : F.next().slice(m ? 1 : 0), mt = (v.mt || []).slice(0, 6);
  const tab = avClub(v.f) ? avMini() : v.f === 'f' ? (v.k === 'fem' ? femTable() : '') : '';
  return `${sqMd()}<div class="g2"><div class="gc">${a}${nx.length ? panelNP('Depois disso', '📅', `<table class="tbl">${nx.map(x => `<tr><td class="mu" style="font-size:12px">${fd(x.d)}</td><td class="l">${avTn(x.h)} x ${avTn(x.a)}</td><td class="mu" style="font-size:12px">${x.lb}</td></tr>`).join('')}</table>`) : ''}</div><div class="gc">${tab}${mt.length ? panelNP('Seus últimos jogos', '🕑', `<table class="tbl">${mt.map(avMRow).join('')}</table>`) : ''}</div></div>`;
}
function avMini() {   // tabela curta do Início: a liga ou o seu grupo
  const v = G.av, t = me(), pan = (tt, l, row) => { const i = Math.max(0, l.indexOf(v.my)), n = l.length, a = n <= 8 ? 0 : i < 6 ? 0 : Math.min(i - 5, n - 8); return panelNP(tt, '📋', `<table class="tbl"><tr><th>#</th><th class="l">Clube</th><th>P</th><th>J</th><th>SG</th></tr>${l.slice(a, a + 8).map((id, j) => { const s = row(id); return `<tr class="${id === v.my ? 'me' : ''}" data-a="${v.f === 'l' ? 'lxclub' : 'club'}" data-id="${id}"><td>${a + j + 1}</td><td class="l"><div class="cl">${avCr(id, 20)}<span class="n">${avTn(id)}</span></div></td><td><b>${s.p}</b></td><td>${s.j}</td><td>${s.gp - s.gc}</td></tr>`; }).join('')}</table>`); };
  try {
    if (v.f === 'l') return lxMini(pan);
    if (AVLG[v.k]) return pan('Classificação', standings(lkey(t)).map(x => x.id), id => T(id).s);
    const C = avC(); if (!C || C.stage !== 'g' || !C.groups) return ''; const g = C.groups.findIndex(x => x.includes(v.my)); if (g < 0) return '';
    const z = { p: 0, j: 0, gp: 0, gc: 0 }, st = C.st || {}, o = C.groups[g].slice().sort((a, b) => { const x = st[a] || z, y = st[b] || z; return y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp; });
    return pan(C.groups.length > 1 ? 'Seu grupo' : 'Classificação', o, id => st[id] || z);
  } catch (e) { return ''; }
}
const avResumo = e => `<div class="grid3"><div class="tile"><b>${e.v}</b><span>Vitórias</span></div><div class="tile"><b>${e.e}</b><span>Empates</span></div><div class="tile"><b>${e.d}</b><span>Derrotas</span></div></div><div class="mu" style="margin-top:8px;font-size:13px">${nwe(e.mn)}: <b>${nwe(e.fase || 'participou')}</b>${e.art ? `<br>Artilharia: ${nwe(e.art[0])} (${nwe(e.art[1])}), ${e.art[2]} ${e.art[2] === 1 ? 'gol' : 'gols'}` : ''}</div>`;
const avDoneBody = e => `<div style="text-align:center">${e.cn ? `${avCr(e.ch, 60)}<div style="font:700 24px var(--disp);margin-top:6px" class="gold">${nwe(e.cn)}</div><div class="mu">${e.win ? 'A TAÇA É SUA!' : 'Título de ' + e.y}${e.vn ? ' • vice: ' + nwe(e.vn) : ''}</div>` : '<div class="mu">Edição sem campeão definido.</div>'}</div><div class="sp"></div>${avResumo(e)}`;
function avEndModal() {
  const v = G && G.av, e = v && v.done; if (!e) return; const seen = FIN.cer === e, bt = '<button class="btn ghost" data-a="close">Ver a competição</button><button class="btn gold" data-a="avnext">▶ Próxima edição</button>'; FIN.cer = null;
  if (e.cn && !seen) { cpAv(e, avResumo(e), bt); return; }   // a final do seu time já teve a tela de campeão: aqui basta o resumo
  openModal(`${X()}<div style="text-align:center;padding:6px 0">${avIcoB(v.k, 72)}<h3 style="margin:8px 0">${avNm(v.k)} ${e.y}</h3></div>${avDoneBody(e)}<div class="sp"></div><div class="grid2">${bt}</div>`, avThm());
}
function avHist() {
  const v = G.av, w = v.ed.filter(e => e.win).length, mt = v.mt || [];
  return `<div class="g2">${panelNP('Edições', '📜', v.ed.length ? `<div class="pb"><div class="grid2"><div class="tile"><b>${v.ed.length}</b><span>${v.ed.length === 1 ? 'Edição' : 'Edições'}</span></div><div class="tile"><b class="gold">${w}</b><span>${w === 1 ? 'Título' : 'Títulos'}</span></div></div></div><table class="tbl"><tr><th>Ano</th><th class="l">Campeão</th><th class="l">Você</th></tr>${v.ed.map(e => `<tr class="${e.win ? 'me' : ''}"><td>${e.y}</td><td class="l">${e.cn ? `<div class="cl">${avCr(e.ch, 20)}<span class="n">${nwe(e.cn)}</span></div>` : ''}</td><td class="l" style="font-size:13px">${nwe(e.mn)}<div class="mu" style="font-size:12px">${nwe(e.fase || '')}</div></td></tr>`).join('')}</table>` : '<div class="pb mu">A primeira edição ainda está em andamento.</div>')}
  ${panelNP('Jogos desta edição', '🕑', mt.length ? `<table class="tbl">${mt.map(avMRow).join('')}</table>` : '<div class="pb mu">Você ainda não jogou nesta edição.</div>')}</div>`;
}
function avSet() {
  const v = G.av, D = ['Fácil', 'Normal', 'Difícil'];
  return panel('Seu perfil', '👤', `<div class="lab" style="margin-top:0">Nome do treinador</div><input type="text" value="${nwe(G.coach.name).replace(/"/g, '&quot;')}" maxlength="24" data-c="mdname" autocomplete="off">${avClub(v.f) ? `<div class="lab">Dificuldade</div><div class="seg">${D.map((d, i) => `<div class="${G.diff === i ? 'on' : ''}" data-a="avdiff" data-v="${i}" role="button"><b>${d}</b></div>`).join('')}</div>` : `<div class="lab">Postura do time</div>${xPsSel(v.f === 'f' ? 'fem' : 'sel')}`}`) + lvSetPanel() + smPanel() + ambPanel()
    + panel('Este campeonato', '⚙️', `<div class="mu" style="font-size:13px;margin-bottom:10px">Ele salva sozinho neste aparelho, separado da carreira e dos outros campeonatos.</div><div class="grid2"><button class="btn" data-a="avexit">🏠 Sair</button><button class="btn red" data-a="avdel" data-k="${v.k}">🗑️ Apagar</button></div>`);
}
function avAct() {
  const v = G.av, F = avF();
  if (v.done) return `<div class="act"><div class="t"><b>${v.done.win ? 'Você é campeão!' : nwe(v.done.cn || 'Edição encerrada')}</b><span class="mu">${avNm(v.k)} ${v.done.y}</span></div><button class="btn gold" data-a="avnext">▶ Próxima edição</button>${PCKH}</div>`;
  if (!F.rdy()) return `<div class="act"><div class="t"><b>Avançando o calendário</b><span class="mu">${fd(G.date)}</span></div><button class="btn gold" disabled>Aguarde</button>${PCKH}</div>`;
  const m = F.mine();
  if (m) { const o = m.h === v.my ? m.a : m.h; return `<div ${bjA(v.k)}>${avCr(o, 30)}<div class="t"><b>${bjV(m.h === v.my)}${avTn(o)}</b><span class="mu">${m.lb} • ${bjD(m.d)}</span></div>${bjCup(v.k)}<button class="btn ghost" data-a="avsim" title="Simular sem assistir" aria-label="Simular sem assistir" style="margin-right:6px">⏩</button><button class="btn gold" data-a="avplay">▶ Jogar</button>${PCKH}</div>`; }
  return `<div ${bjA(v.k)}><div class="t"><b>${F.lb()}</b><span class="mu">Sem jogo do seu time</span></div>${bjCup(v.k)}<button class="btn ghost" data-a="avsim" style="margin-right:6px">⏩ Rodada</button><button class="btn gold" data-a="avskip">⏭ ${F.alive() ? 'Meu jogo' : 'Até o fim'}</button>${PCKH}</div>`;
}
function avRender() {   // chamada por render() quando G.av existe
  if (G.av.f === 'c') avAs('me');
  const v = G.av, u = ui(), p = u.avp || 'home', y = window.scrollY, nv = [['home', '🏠', 'Início'], ['comp', '🏆', 'Tabela'], ['team', '👥', 'Meu time'], ['hist', '📜', 'Histórico'], ['set', '⚙️', 'Config.']];
  APP().className = 'game' + (p === 'home' ? '' : ' hdc');
  APP().innerHTML = EI(`<div class="hd"><div class="top">${avCr(v.my, 68)}<div class="idt"><h1>${avTn(v.my)}</h1><div class="coach">${nwe(G.coach.name)} <i>•</i> <span>📅 ${fd(G.date)}</span></div></div></div>${mnAv()}</div><main class="pg pg-md">${{ home: avHome, comp: () => avF().view(), team: () => avF().team(), hist: avHist, set: avSet }[p]()}</main>` + avAct()
    + `<div class="nav n5">${nv.map(([q, i, l]) => `<div class="${p === q ? 'on' : ''}" data-a="avnav" data-p="${q}"><b>${i}</b>${l}</div>`).join('')}</div>`);
  applyTheme(avThm()); if (lastPage !== 'av' + p) { window.scrollTo(0, 0); lastPage = 'av' + p; } else window.scrollTo(0, y);
  if (!avF().rdy() && !avT) avSettle();
}
const avCard = c => { const n = avList().length; return `<div class="cont" data-a="avhub" style="margin-bottom:8px"><div style="font-size:28px;width:40px;text-align:center">🏆</div><div class="g"><b>Jogar um campeonato</b><div class="mu" style="font-size:12px">${n ? n + (n === 1 ? ' campeonato em andamento' : ' campeonatos em andamento') + (c ? '' : '. Continue ou comece outro') : c ? 'Escolha e jogue' : 'Só a Libertadores, só a Champions, só o estadual, a Copa do Mundo: escolha um e jogue, com save próprio'}</div></div><span class="gold" style="font-size:22px">›</span></div>`; };
const avHubGo = () => { clearTimeout(avT); avT = null; G = null; AVU = { v: 'hub', g: avHubG }; queue = []; $('#modal').innerHTML = ''; lastPage = null; render(); };
let avHubG = 'BR';
function avLoad(k) {
  const U = AVU; avRead(k).then(raw => { if (AVU !== U) return; const g = raw && unpackSave(raw); if (!g || !g.av) throw new Error('vazio'); G = g; G.ui = G.ui || {}; AVU = null; lastPage = null; render(); avSettle(); })
    .catch(e => { NWERR.push('abrir campeonato: ' + e.message); G = null; AVU = { v: 'hub', g: avHubG, err: 1 }; render(); });
}
Object.assign(A, {
  avhub() { if (G && (G.mode || G.on)) return; avBack = !!G; if (G) save(true); avHubGo(); },
  avback() { const b = avBack; avBack = false; AVU = null; lastPage = null; if (b && !load()) G = null; render(); },
  avgrp(d) { AVU.g = avHubG = d.v; render(); },
  avopen(d, e) {
    if (e && e.target.closest && e.target.closest('button')) return; const k = d.k;
    if (k === 'kl') { AVU = null; avBack = false; G = null; lastPage = null; render(); A.mdopen({ k: 'kl' }); return; }
    if (avList().some(x => x.k === k)) avLoad(k); else avOpenNew(k);
  },
  avcancel() { avHubGo(); },
  avpick(d) { const id = G.av.f === 's' ? d.id : +d.id, v = G.av; if (!AVU.l.some(x => x.id === id)) return; v.mt = []; avF().take(id); AVU = null; ui().avp = 'home'; ui().sub = ui().sub || {}; lastPage = null; save(true); render(); },
  avnav(d) { ui().avp = d.p; $('#modal').innerHTML = ''; render(); },
  avplay() { avGo(false); }, avsim() { avGo(true); },
  avskip() { const v = G.av; if (v.done || !avF().rdy()) return; v.auto = 1; render(); avSettle(); },
  avnext() { if (G.av.done) avOpenNew(G.av.k, true); },
  avdiff(d) { G.diff = +d.v; save(); render(); },
  avexit() { save(true); avHubGo(); },
  avdel(d) { openModal(`${X()}<h3>Apagar ${avNm(d.k)}?</h3><div class="mu">As edições, os títulos e o jogo em andamento deste campeonato serão apagados. A carreira e os outros campeonatos não mudam.</div><div class="sp"></div><button class="btn red" style="width:100%" data-a="avdelgo" data-k="${d.k}">Sim, apagar</button>`); },
  avdelgo(d) { clearTimeout(saveT); saveT = null; avErase(d.k); avHubGo(); }
});
document.addEventListener('input', e => { if (e.target.id === 'avq' && AVU) { AVU.q = e.target.value; const l = $('#avl'); if (l) l.innerHTML = EI(avPickList()); } });
{ const s = document.createElement('style'); s.textContent = `.avi{display:inline-flex;align-items:center;justify-content:center;width:var(--z);height:var(--z);font-size:calc(var(--z)*.8);flex:0 0 auto}.avi svg,.avi img{width:100%!important;height:100%!important;object-fit:contain}
.avg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.avg>div{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:14px 8px;border:1px solid var(--bd2);border-radius:14px;background:var(--s1);cursor:pointer}.avg>div:hover{border-color:var(--ac)}.avg b{font-size:14px;line-height:1.2}.avg small{color:var(--mu);font-size:12px}
.avl{height:4px;border-radius:4px;background:var(--bd2);overflow:hidden;margin:16px auto;max-width:240px}.avl i{display:block;height:100%;width:40%;background:var(--ac);border-radius:4px;animation:avl 1.1s ease-in-out infinite alternate}@keyframes avl{from{transform:translateX(0)}to{transform:translateX(150%)}}@media(prefers-reduced-motion:reduce){.avl i{animation:none;width:100%}}`; document.head.appendChild(s); }

/* Vestiário: satisfação de cada jogador, conversas, capitão, promessas e reunião com o grupo (Elenco › Vestiário).
   Só na carreira (fora do online e dos outros modos). Tudo em G.vt, criado sozinho em saves antigos:
   { c: clube, x: { id: { h: satisfação 0 a 100, b: jogos seguidos sem entrar, f: fase -1 a 1, t: data da última conversa } }, cap: capitão escolhido, capD,
     tr: palavra do técnico 0 a 100, pr: promessas, q: pedidos de conversa, n: contador, gt: última reunião, av: 0 sem aviso depois do jogo, pop: último aviso, log }
   Efeitos na partida: jogador muito insatisfeito rende até 3% menos e muito satisfeito 1% mais (vtMul, dentro de fgMul); o clima do grupo e o capitão mexem na moral. */
'use strict';
const vtOn = () => !!(G && !G.mode && !G.on && !G.av && !G.hy && G.teams && T(G.me));
function vtS() {
  let V = G.vt; if (!V || V.c !== G.me) V = G.vt = { c: G.me, x: {}, cap: null, tr: 60, pr: [], q: [], n: 0, gt: null, av: V && V.av === 0 ? 0 : 1, pop: null, log: [] };
  return V;
}
const vtX = id => { const V = vtS(); return V.x[id] || (V.x[id] = { h: 62, b: 0, f: 0 }); };
const vtH = p => { const x = G.vt && G.vt.c === G.me && G.vt.x[p.id]; return x ? x.h : 62; };   // satisfação de um jogador seu
const vtAdd = (p, v) => { const x = vtX(p.id), a = x.h; x.h = Math.round(R.clamp(x.h + v, 0, 100) * 10) / 10; return Math.round(x.h - a); };
function vtMul(p) { const V = G.vt, x = V && p.club === G.me && V.c === G.me && !G.on && !G.mode && V.x[p.id]; return !x ? 1 : x.h < 30 ? .97 : x.h < 40 ? .985 : x.h >= 80 ? 1.01 : 1; }
const vtPl = (n, a) => n + ' ' + a + (n === 1 ? '' : 's');
const vtDays = d => d ? daysTo(d, G.date) : 999;

// ---------- jeito de cada um: fixo, sai do nome ----------
// l: quanto sofre no banco; c: reação à cobrança; e: reação ao elogio
const VTJ = {
  pro: { n: 'Profissional', d: 'Aceita cobrança e trabalha calado.', l: .7, c: 1, e: .8 },
  exi: { n: 'Exigente', d: 'Quer ser titular e não gosta de ser cobrado.', l: 1.45, c: -1, e: 1.3 },
  amb: { n: 'Ambicioso', d: 'Pensa grande: quer jogar e ganhar.', l: 1.25, c: .5, e: 1 },
  tra: { n: 'Tranquilo', d: 'Tem paciência para esperar a vez.', l: .5, c: .2, e: 1 },
  bri: { n: 'Brincalhão', d: 'Alegra o grupo e prefere leveza a bronca.', l: .9, c: -.4, e: 1.2 },
  lid: { n: 'Líder', d: 'O grupo escuta o que ele fala.', l: .8, c: .9, e: .9 }
};
const vtRnd = (p, s) => { let h = s * 7919; for (let i = 0; i < p.name.length; i++) h = Math.imul(h ^ p.name.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const vtJ = p => ['pro', 'exi', 'amb', 'tra', 'bri', 'lid', 'pro', 'tra', 'amb'][Math.floor(vtRnd(p, 3) * 9)];
const vtLid = p => Math.round(R.clamp(18 + (Math.min(p.age, 35) - 18) * 2.3 + (p.ovr - teamOvr(me())) * .8 + (vtJ(p) === 'lid' ? 22 : vtJ(p) === 'pro' ? 8 : 0) + vtRnd(p, 5) * 16, 5, 99));   // liderança
function vtRoles() {   // [titulares ideais, segundo time], sem contar lesão nem cansaço
  const t = me(), s = FORMS[t.form || '4-4-2'], ps = t.squad.map(P).filter(Boolean), v = (p, k) => p.ovr * fit(p.pos, k), a = new Set(abSolve(ps, s, v)); return [a, new Set(abSolve(ps.filter(p => !a.has(p.id)), s, v))];
}
const vtLids = () => me().squad.map(P).filter(p => p && !p.loan).map(p => [p, vtLid(p)]).sort((a, b) => b[1] - a[1] || a[0].id - b[0].id);
function vtCap() { const V = vtS(), p = V.cap != null && P(V.cap); if (p && p.club === G.me) return p; const l = vtLids(), r = vtRoles()[0], z = l.find(x => r.has(x[0].id)) || l[0]; return z ? z[0] : null; }   // sem escolha, o titular com mais liderança
const vtNmH = h => h >= 80 ? 'Muito satisfeito' : h >= 60 ? 'Satisfeito' : h >= 40 ? 'Normal' : h >= 30 ? 'Incomodado' : 'Insatisfeito';
function vtMood() { const [a, b] = vtRoles(); let s = 0, n = 0; me().squad.map(P).forEach(p => { if (!p) return; const w = a.has(p.id) ? 2 : b.has(p.id) ? 1 : .5; s += vtH(p) * w; n += w; }); return n ? s / n : 60; }
const vtNmG = v => v >= 72 ? 'Grupo fechado' : v >= 60 ? 'Clima bom' : v >= 50 ? 'Clima normal' : v >= 42 ? 'Clima pesado' : 'Vestiário rachado';
const vtLog = (tx, ok) => { const V = vtS(); V.log.unshift({ d: G.date, tx, ok: ok ? 1 : 0 }); if (V.log.length > 12) V.log.length = 12; };

// ---------- promessas ----------
// jog: { p, need, of, n, m } | ref: { p, g: setor, min, by, sq: elenco na hora } | fic: { p, by } | ven: { p, by, min: valor, o: proposta }
const VTG = { G: 'gol', D: 'defesa', M: 'meio-campo', A: 'ataque' };
const vtPr = (id, k) => vtS().pr.find(x => x.p === id && (!k || x.k === k));
function vtProm(k, p, o) {
  const V = vtS(); V.pr = V.pr.filter(x => !(x.p === p.id && (x.k === k || k === 'fic' && x.k === 'ven' || k === 'ven' && x.k === 'fic'))); V.pr.push(Object.assign({ k, p: p.id, nm: p.name, d: G.date, y: G.year }, o));
}
const vtPrTx = x => x.k === 'jog' ? `${x.need} jogos como titular nos próximos ${x.of}` : x.k === 'ref' ? `Contratar um reforço para ${x.g === 'G' ? 'o ' : x.g === 'M' ? 'o ' : x.g === 'A' ? 'o ' : 'a '}${VTG[x.g]}, com overall ${x.min} ou mais` : x.k === 'fic' ? 'Não vender nem emprestar' : 'Liberar se chegar uma proposta de ' + money(x.min) + ' ou mais';
const vtPrSt = x => x.k === 'jog' ? `${x.n} de ${x.need} cumpridos • prazo: mais ${vtPl(x.of - x.m, 'jogo')}` : 'até ' + fd(x.by);
function vtEnd(x, ok) {   // promessa cumprida ou quebrada
  const V = vtS(), p = P(x.p), nm = p ? p.name : x.nm; V.pr = V.pr.filter(y => y !== x); V.tr = R.clamp(V.tr + (ok ? 6 : -14), 0, 100);
  if (p && p.club === G.me) vtAdd(p, ok ? 16 : -26);
  if (!ok) { const j = p ? vtLid(p) / 100 : .4; me().squad.map(P).forEach(q => { if (q && q.id !== x.p) vtAdd(q, -2 - 3 * j); }); moraleAdd(-2 - 2 * j); } else if (x.k === 'ref') { me().squad.map(P).forEach(q => vtAdd(q, 3)); moraleAdd(2); }
  vtLog(`${ok ? 'Promessa cumprida' : 'Promessa quebrada'} com ${nm}: ${vtPrTx(x).toLowerCase()}.`, ok); pushNews(`Vestiário: você ${ok ? 'cumpriu' : 'quebrou'} a promessa feita a ${nm}.`, 'club');
}
function vtChk() {   // promessas que dependem de mercado e de prazo
  vtS().pr.slice().forEach(x => {
    const p = P(x.p), here = p && p.club === G.me;
    const mu = !here && G.mrs && G.mrs.ev; if (mu && mu.k === 'gone' && mu.p === x.p) { vtS().pr = vtS().pr.filter(y => y !== x); vtLog(`${x.nm} saiu porque um rival pagou a multa. O grupo sabe que não foi culpa sua.`, 1); return; }
    if (x.k === 'fic' && !here && x.y !== G.year && !(p && p.club)) { vtS().pr = vtS().pr.filter(y => y !== x); return; }   // aposentou ou acabou o contrato na virada do ano
    if (x.k === 'fic') { if (!here) vtEnd(x, false); else if (G.date > x.by) vtEnd(x, true); return; }
    if (x.k === 'ven') {
      if (!here) return vtEnd(x, true); const o = G.offers.find(z => z.pid === x.p); if (o) { if (o.fee >= x.min) { x.o = o.id; x.oc = o.club; x.fee = o.fee; } return; }
      if (x.o != null) { const c = T(x.oc); if (jurCanSell() || !c || c.money < x.fee) x.o = null; else return vtEnd(x, false); }   // a proposta sumiu com a janela aberta e o comprador com dinheiro: foi você que não vendeu
      if (G.date > x.by) vtS().pr = vtS().pr.filter(y => y !== x); return;
    }
    if (x.k === 'ref') { const s = new Set(x.sq); if (me().squad.some(id => { const q = P(id); return q && !s.has(id) && POSG[q.pos] === x.g && q.ovr >= x.min; })) vtEnd(x, true); else if (G.date > x.by) vtEnd(x, false); return; }
    if (!here) vtS().pr = vtS().pr.filter(y => y !== x);
  });
}
function vtAb(p, imp) {   // a escalação automática ajuda a cumprir a promessa de jogos
  const V = G.vt, x = V && V.pr.length && V.c === G.me && V.pr.find(y => y.k === 'jog' && y.p === p.id); return !x ? 1 : x.need - x.n >= x.of - x.m - 1 ? 1.5 : imp >= .9 ? 1.02 : 1.1;
}

// ---------- depois de cada evento do calendário ----------
function vtAfter(ev, out) {
  if (!vtOn() || G.fired) return; const V = vtS(), t = me(), in_ = new Set(t.squad); Object.keys(V.x).forEach(id => { if (!in_.has(+id)) delete V.x[id]; });
  V.q = V.q.filter(q => { const p = P(q.p); if (!p || p.club !== G.me) return false; if (vtDays(q.d) <= 30) return true; vtAdd(p, -6); vtLog(`${p.name} pediu uma conversa e ficou sem resposta.`, 0); return false; });
  if (V.cap != null && !in_.has(V.cap)) { V.cap = null; vtLog('O capitão deixou o clube. A braçadeira passou para ' + (vtCap() || { name: 'outro jogador' }).name + '.', 1); }
  vtChk(); const m = out.user && out.user.m, res = out.user && out.user.res; if (!m || m.yth || m.fr || !res) return;
  const st = new Set(res.h === G.me ? res.hl : res.al), sb = new Set((res.sb || []).filter(x => x.team === G.me).map(x => x.in)), [A1, B1] = vtRoles(), w = m.r === 'V' ? 1 : m.r === 'D' ? -1 : 0, gl = {};
  res.ev.forEach(e => { if (e.team !== G.me) return; if (e.t === 'g') { gl[e.pid] = (gl[e.pid] || 0) + 1; if (e.ast) gl[e.ast] = (gl[e.ast] || 0) + .6; } else if (e.t === 'r') gl[e.pid] = (gl[e.pid] || 0) - 2; });
  const hurt = new Set(res.ev.filter(e => e.t === 'i' || e.t === 'r').map(e => e.pid));
  t.squad.map(P).forEach(p => {
    if (!p) return; const x = vtX(p.id), J = VTJ[vtJ(p)], kid = p.age <= 20 && !A1.has(p.id), av = st.has(p.id) || sb.has(p.id) || !(p.inj || p.susp || hurt.has(p.id) || p.bidd && p.bidd >= ev.date); let v = (60 - x.h) * .045 + w * .7;
    if (st.has(p.id)) { v += A1.has(p.id) ? .6 : 2.4; x.b = 0; x.f = R.clamp(x.f * .65 + (w * .22 + (gl[p.id] || 0) * .3), -1, 1); }
    else if (sb.has(p.id)) { v += .8; x.b = 0; x.f = R.clamp(x.f * .8 + (gl[p.id] || 0) * .3, -1, 1); }
    else if (av) { x.b++; v -= (A1.has(p.id) ? 3 : kid ? .5 : B1.has(p.id) ? 1.15 : .5) * J.l * (x.b > 12 && !kid && p.pos !== 'GL' ? 2.2 : x.b > 4 ? 1.4 : 1); x.f *= .9; }
    if (p.listed) v -= 1; vtAdd(p, v);
    const y = vtPr(p.id, 'jog'); if (y && av) { y.m++; if (st.has(p.id)) y.n++; if (y.n >= y.need) vtEnd(y, true); else if (y.of - y.m < y.need - y.n) vtEnd(y, false); }
  });
  // clima do grupo e capitão na moral
  const c = vtCap(); let d = R.clamp((vtMood() - 62) / 20, -1.2, .8);
  if (c && st.has(c.id)) { const L = vtLid(c); if (w < 0) { const k = R.clamp((L - 74) / 14, -1, 1.6); d += k; if (k > .6 && Math.random() < .3) vtLog(`${c.name} reuniu o time depois da derrota e segurou o clima.`, 1); } } else if (w < 0) d -= .4;
  moraleAdd(d); vtAsk(A1, B1);
}
function vtReq(k, p, o) { const V = vtS(); if (V.q.length > 3 || V.q.some(q => q.p === p.id)) return false; V.q.push(Object.assign({ i: ++V.n, k, p: p.id, d: G.date }, o)); return true; }
function vtAsk(A1, B1) {   // quem bate na porta do técnico: no máximo um por jogo
  const V = vtS(), ps = me().squad.map(P).filter(p => p && !p.loan), free = p => vtDays(vtX(p.id).t) > 28 && !vtPr(p.id);
  const low = ps.filter(p => vtH(p) < 40 && vtX(p.id).b >= 3 && free(p) && !p.listed).sort((a, b) => vtH(a) - vtH(b))[0];
  if (low && Math.random() < .5) return vtReq(vtH(low) < 26 && !p20(low) ? 'sai' : 'jog', low);
  const of = G.offers.map(o => [o, P(o.pid)]).find(([o, p]) => p && A1.has(p.id) && !p.listed && free(p) && V.ofs !== o.id);
  if (of) { V.ofs = of[0].id; if (Math.random() < .6) return vtReq('ofe', of[1], { c: of[0].club }); }
  const kid = ps.filter(p => p20(p) && !A1.has(p.id) && p.pot >= p.ovr + 8 && vtX(p.id).b >= 5 && free(p)).sort((a, b) => b.pot - a.pot)[0];
  if (kid && Math.random() < .07) return vtReq('gar', kid);
  const w = janNow(G.date, me()), wk = w && G.year + w[0], c = vtCap();
  if (wk && V.rw !== wk && c && !V.pr.some(x => x.k === 'ref') && !tbOn(G.me) && daysTo(G.date, janEnd(w)) >= 12 && Math.random() < .3) { V.rw = wk; const n = sqScan().needs[0]; if (n) { const g = POSG[n.pos]; return vtReq('ref', c, { g, by: janEnd(w), min: vtMin(g) }); } }
}
const p20 = p => p.age <= 20;
function vtMin(g) { const l = [...vtRoles()[0]].map(P).filter(p => p && POSG[p.pos] === g).map(p => p.ovr).sort((a, b) => a - b); return Math.round(l.length ? l[0] : teamOvr(me())); }   // reforço de verdade: do nível do titular mais fraco do setor

// ---------- conversas ----------
const vtK = () => .7 + vtS().tr / 200;   // quem cumpre a palavra é mais ouvido
const vtSay = {   // pedidos: [fala, opções]
  jog: p => ['Professor, treino bem toda semana e continuo no banco. O que falta para eu jogar?', [['jog', 'Prometo: você será titular em 3 dos próximos 6 jogos', 'promessa'], ['tre', 'Mostre mais no treino e a vaga vem', ''], ['gru', 'Preciso de você pronto. O grupo conta com você', ''], ['ven', 'Se chegar proposta, eu libero você', 'promessa']]],
  gar: p => ['Professor, acho que já dá para me testar entre os profissionais.', [['ga2', 'Prometo: 2 jogos como titular nos próximos 8', 'promessa'], ['pac', 'Sua hora vai chegar. Tenha paciência', ''], ['tre', 'Primeiro precisa treinar mais forte', '']]],
  sai: p => ['Professor, assim não dá mais. Quero procurar outro clube.', [['jog', 'Fique. Prometo 3 jogos como titular nos próximos 6', 'promessa'], ['ven', 'Tudo bem. Coloco você à venda e libero se chegar proposta', 'promessa'], ['nao', 'Você tem contrato e vai cumprir', '']]],
  ofe: (p, q) => [`O ${T(q.c) ? T(q.c).name : 'outro clube'} me procurou. Qual é o plano para mim aqui?`, [['fic', 'Você é importante. Prometo não vender você nesta temporada', 'promessa'], ['ven', 'Se a proposta for boa, eu libero', 'promessa'], ['dep', 'Ainda não decidi. Foco no campo', '']]],
  ref: (p, q) => [`Falo pelo grupo: precisamos de um reforço para ${q.g === 'D' ? 'a' : 'o'} ${VTG[q.g]}.`, [['ref', `Prometo: reforço com overall ${q.min} ou mais até ${fd(q.by)}`, 'promessa'], ['con', 'Confio em quem está aqui', ''], ['cai', 'O clube não tem dinheiro para isso agora', '']]]
};
const vtSea = () => { const y = String(G.date).slice(0, 4), md = String(G.date).slice(5, 10); return me().lg ? (md > '06-30' ? +y + 1 : y) + '-06-30' : y + '-12-20'; };
function vtAns(k, p, q) {   // resposta do técnico: { t: reação, d: mudança na satisfação }
  const j = vtJ(p), J = VTJ[j], K = vtK(), V = vtS(), nice = V.tr >= 40; let t = '', v = 0, g = 0;
  if (k === 'jog' || k === 'ga2') { const o = k === 'jog' ? { need: 3, of: 6 } : { need: 2, of: 8 }; vtProm('jog', p, Object.assign(o, { n: 0, m: 0 })); v = (nice ? 14 : 6) * K; t = nice ? 'Era o que eu precisava ouvir. Não vou decepcionar.' : 'Já ouvi promessa antes. Desta vez quero ver.'; }
  else if (k === 'tre') { v = J.c > 0 ? 5 * J.c * K : 6 * J.c; t = J.c >= .9 ? 'Combinado. Vou mostrar no treino.' : J.c > 0 ? 'Tudo bem. Vou trabalhar mais.' : 'Mais do que eu já faço? Difícil entender.'; }
  else if (k === 'gru') { v = (j === 'exi' || j === 'amb' ? -2 : 6 * K); t = v > 0 ? 'Pode contar comigo, professor.' : 'Quero ajudar jogando, não esperando.'; }
  else if (k === 'pac') { v = j === 'exi' || j === 'amb' ? -4 : 5 * K; t = v > 0 ? 'Entendi. Vou seguir aprendendo.' : 'Espero que não demore.'; }
  else if (k === 'ven') { vtProm('ven', p, { by: vtSea(), o: null, min: Math.round(plVal(p) * 9) / 10 }); p.listed = true; v = 8; t = 'Agradeço a sinceridade. Enquanto estiver aqui, vou honrar a camisa.'; }
  else if (k === 'nao') { v = -9; g = -2; t = 'Então vamos ficar assim. Mas todo mundo no vestiário sabe como eu me sinto.'; }
  else if (k === 'fic') { vtProm('fic', p, { by: vtSea() }); v = 12 * K; t = 'Fico feliz. Aqui é a minha casa.'; }
  else if (k === 'dep') { v = -4; t = 'Certo. Só não quero ser o último a saber.'; }
  else if (k === 'ref') { vtProm('ref', p, { g: q.g, min: q.min, by: q.by, sq: me().squad.slice() }); v = 6 * K; g = 2; t = 'Vou avisar o pessoal. Todo mundo vai gostar de ouvir isso.'; }
  else if (k === 'con') { const ok = formScore() >= 0; v = ok ? 3 : -3; g = ok ? 1 : -1; t = ok ? 'O grupo vai responder em campo.' : 'O grupo está no limite, professor.'; }
  else if (k === 'cai') { v = 0; t = 'Pelo menos é a verdade. Vamos com o que temos.'; V.tr = Math.min(100, V.tr + 1); }
  // conversas puxadas pelo técnico
  else if (k === 'elo') { const f = vtX(p.id).f; v = f > .15 ? 8 * J.e * K : f > -.15 ? 3 * J.e : -4; t = f > .15 ? 'Obrigado, professor. Dá vontade de correr ainda mais.' : v > 0 ? 'Valeu. Sei que posso render mais.' : 'O senhor viu o mesmo jogo que eu? Estou devendo.'; }
  else if (k === 'cob') { const f = vtX(p.id).f; v = f > .15 ? -8 : J.c > 0 ? 6 * J.c * K : 8 * J.c; t = f > .15 ? 'Estou em boa fase e levo bronca? Não entendi.' : J.c > 0 ? 'O senhor tem razão. Vou reagir.' : 'Não precisava falar assim.'; if (v > 0) vtX(p.id).f = Math.min(1, f + .3); }
  else if (k === 'apo') { const low = vtH(p) < 50 || vtX(p.id).f < -.15 || p.inj; v = low ? 8 * K : 1; t = p.inj ? 'Obrigado pela força. Vou voltar melhor.' : low ? 'Estava precisando dessa conversa.' : 'Estou bem, professor. Pode ficar tranquilo.'; }
  if (g) { moraleAdd(g); me().squad.map(P).forEach(r => { if (r && r.id !== p.id) vtAdd(r, g * .8); }); }
  const d = vtAdd(p, v); vtX(p.id).t = G.date; if (q) V.q = V.q.filter(z => z !== q); return { t, d, g };
}
const VTT = { elo: '👏 Elogiar a fase dele', cob: '📢 Cobrar mais empenho', apo: '🤝 Dar apoio' };
const vtBar = (h, w) => `<div class="bar" style="flex:1${w ? ';max-width:' + w + 'px' : ''}"><i style="width:${Math.round(h)}%;background:${h >= 60 ? 'var(--ok)' : h >= 40 ? 'var(--go)' : 'var(--da)'}"></i></div>`;
const vtHd = p => `<div class="cl">${ftFace(p, 64)}<div style="flex:1;min-width:0"><h3 style="margin:0">${nwe(p.name)}</h3><div class="mu">${POSN[p.pos]} • ${p.age} anos • ${VTJ[vtJ(p)].n}</div><div style="display:flex;gap:8px;align-items:center;margin-top:6px">${vtBar(vtH(p))}<small>${vtNmH(vtH(p))}</small></div></div></div>`;
function vtReqModal(i) {
  const q = vtS().q.find(x => x.i === +i), p = q && P(q.p); if (!p || p.club !== G.me) return; const [say, op] = vtSay[q.k](p, q);
  openModal(`${X()}${vtHd(p)}<div class="msg" style="margin-top:12px">“${nwe(say)}”</div><div class="lab">O que você responde?</div>${op.map((o, n) => `<div class="rowb" data-a="vtans" data-i="${q.i}" data-k="${o[0]}">${pcK(n)}<div class="g">${o[1]}${o[2] ? ' <span class="badge b-c">🤞 promessa</span>' : ''}</div></div>`).join('')}<div class="mu" style="font-size:12px;margin-top:8px">${VTJ[vtJ(p)].d} Promessa quebrada pesa no grupo inteiro.</div>`);
}
function vtTalkModal(id) {
  const p = P(+id); if (!p || p.club !== G.me || !vtOn()) return; const x = vtX(p.id), q = vtS().q.find(z => z.p === p.id); if (q) return vtReqModal(q.i); const w = 14 - vtDays(x.t), pr = vtPr(p.id);
  const st = [x.f > .15 ? 'Está em boa fase.' : x.f < -.15 ? 'Está em má fase.' : 'Fase normal.', x.b > 2 ? `Não entra há ${x.b} jogos.` : '', p.inj ? 'Está lesionado.' : ''].filter(Boolean).join(' '), c = vtCap();
  openModal(`${X()}${vtHd(p)}<div class="mu" style="margin-top:10px">${VTJ[vtJ(p)].d} ${st}</div>${pr ? `<div class="msg"><b>🤞 Sua promessa:</b> ${vtPrTx(pr).toLowerCase()}. ${pr.k === 'jog' ? vtPrSt(pr) : 'Vale ' + vtPrSt(pr)}.</div>` : ''}
  ${w > 0 ? `<div class="msg">Vocês conversaram há pouco. Espere mais ${vtPl(w, 'dia')} para chamar de novo.</div>` : `<div class="lab">Chamar para uma conversa</div>${Object.keys(VTT).map((k, n) => `<div class="rowb" data-a="vttk" data-id="${p.id}" data-k="${k}">${pcK(n)}<div class="g">${VTT[k]}</div></div>`).join('')}${x.b > 0 && !pr && !p.inj ? `<div class="rowb" data-a="vttk" data-id="${p.id}" data-k="jog">${pcK(3)}<div class="g">🤞 Prometer 3 jogos como titular nos próximos 6</div></div>` : ''}`}
  <div class="sp"></div><div class="grid2">${c && c.id === p.id ? '<button class="btn sm ghost" disabled>É o capitão</button>' : p.loan ? '' : `<button class="btn sm" data-a="vtcap" data-id="${p.id}">Dar a braçadeira</button>`}<button class="btn sm ghost" data-a="player" data-id="${p.id}">Ficha do jogador</button></div>`);
}
const vtSgn = (v, n) => v ? `<div class="msg ${v > 0 ? 'ok' : 'err'}">${v > 0 ? '+' : ''}${v} ${n}</div>` : '';
function vtRes(p, r) { openModal(`${X()}${vtHd(p)}<div class="msg" style="margin-top:12px">“${r.t}”</div>${vtSgn(r.d, 'na satisfação dele')}${vtSgn(r.g, 'na moral do elenco')}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`); }

// ---------- reunião com o grupo ----------
const VTM = [['cob', '📢 Cobrar postura', 'Bom depois de resultados ruins'], ['con', '🤝 Passar confiança', 'Bom com a moral baixa'], ['met', '🎯 Reforçar a meta da temporada', 'Bom em boa fase'], ['chu', '🍖 Churrasco com o elenco', 'Une o grupo, mas a torcida cobra se a fase for ruim']];
function vtMeet(k) {
  const V = vtS(); if (vtDays(V.gt) < 21) return null; const f = formScore(), mo = G.morale == null ? 60 : G.morale, K = vtK(); let v = 0, h = 0, fa = 0, t = '';
  if (k === 'cob') { const ok = f <= -.2 && V.tr >= 35; v = ok ? 5 * K : f > .1 ? -4 : -1; h = ok ? 1 : -3; t = ok ? 'Silêncio no começo, aplausos no fim. O grupo entendeu o recado.' : f > .1 ? 'O time vem bem e não entendeu a bronca.' : 'A bronca passou sem mexer com ninguém.'; }
  else if (k === 'con') { v = mo < 50 ? 5 * K : 1; h = mo < 50 ? 3 : 1; t = mo < 50 ? 'Dá para ver nos rostos: a confiança voltou um pouco.' : 'O grupo já estava confiante. Valeu pelo carinho.'; }
  else if (k === 'met') { v = f >= .2 ? 4 * K : -1; h = f >= .2 ? 2 : 0; t = f >= .2 ? 'O elenco comprou a ideia. Todos falam na mesma meta.' : 'Com esses resultados, a meta parece longe para eles.'; }
  else { h = 5; v = 1; if (f < -.1) { fa = -4; t = 'O grupo se divertiu, mas a foto do churrasco irritou a torcida.'; } else t = 'Pagode, risada e mesa cheia. O grupo sai mais unido.'; }
  V.gt = G.date; v = Math.round(v); moraleAdd(v); me().squad.map(P).forEach(p => vtAdd(p, h)); if (fa) G.board.fans = R.clamp(G.board.fans + fa, 0, 100); vtLog('Reunião com o grupo: ' + VTM.find(x => x[0] === k)[1].replace(/^\S+ /, '').toLowerCase() + '.', v + h > 0); return { t, v, h, fa };
}
function vtSetCap(id) {
  const V = vtS(), o = vtCap(), n = P(id); if (!n || n.club !== G.me || o === n) return null; const had = V.cap != null, fast = had && vtDays(V.capD) < 60; V.cap = id; V.capD = G.date;
  const r = [`${n.name}: ${vtSgnT(vtAdd(n, 8))}`]; if (o) r.push(`${o.name}: ${vtSgnT(vtAdd(o, (had ? -12 : -5) * (['pro', 'tra'].includes(vtJ(o)) ? .5 : 1)))}`); if (fast) { moraleAdd(-3); r.push('Trocar de capitão tão rápido confundiu o grupo: -3 na moral'); }
  pushNews(`${n.name} é o novo capitão do ${me().name}${o ? ', no lugar de ' + o.name : ''}.`, 'club'); vtLog(`${n.name} recebeu a braçadeira de capitão.`, 1); return r;
}
const vtSgnT = v => (v >= 0 ? '+' : '') + v + ' na satisfação';

// ---------- telas ----------
const vtN = () => vtOn() && G.vt && G.vt.c === G.me ? G.vt.q.length : 0;
const vtBadge = p => { if (!G.vt || !vtOn() || p.club !== G.me) return ''; return (G.vt.cap === p.id ? '<span class="badge b-c" title="Capitão">© capitão</span> ' : '') + (vtH(p) < 30 ? '<span class="badge b-i">insatisfeito</span> ' : ''); };
function vtMine(p) {   // quadro na ficha de um jogador seu
  if (!vtOn()) return ''; return `<div style="display:flex;gap:10px;align-items:center;margin-top:10px"><div style="flex:1"><small class="mu">Satisfação: <b>${vtNmH(vtH(p))}</b></small>${vtBar(vtH(p))}</div><button class="btn sm" data-a="vttalk" data-id="${p.id}">💬 Conversar</button></div>`;
}
function vtPanel() {
  if (!vtOn()) return panel('Vestiário', '🚪', '<div class="mu">O vestiário só existe na carreira.</div>');
  vtChk(); const V = vtS(), g = vtMood(), c = vtCap(), L = vtLids().slice(0, 4), w = 21 - vtDays(V.gt), mo = Math.round(G.morale == null ? 60 : G.morale), ps = me().squad.map(P).filter(Boolean).sort((a, b) => vtH(a) - vtH(b) || b.ovr - a.ovr);
  const row = (p, x, r) => `<div class="rowb" data-a="vttalk" data-id="${p.id}">${ftFace(p, 36)}<div class="g"><b>${nwe(p.name)}</b> <small>${p.pos}</small><div><small>${x}</small></div></div>${r || ''}</div>`;
  const a = panel('Clima do vestiário', '🚪', `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:18px">${vtNmG(g)}</b><span class="mu">${Math.round(g)}%</span></div><div style="display:flex;margin:6px 0 10px">${vtBar(g)}</div><div class="grid2"><div class="tile"><b>${mo}%</b><span>Moral do elenco</span></div><div class="tile"><b>${Math.round(V.tr)}%</b><span>Peso da sua palavra</span></div></div><div class="mu" style="font-size:12px;margin-top:8px">O clima mexe na moral depois de cada jogo. Insatisfeito rende até 3% menos em campo; muito satisfeito, 1% mais. Cumprir promessas aumenta o peso da sua palavra.</div>`)
    + (V.q.length ? panel('Querem falar com você', '💬', V.q.map(q => { const p = P(q.p); return p ? `<div class="rowb" data-a="vtreq" data-i="${q.i}">${ftFace(p, 40)}<div class="g"><b>${nwe(p.name)}</b><div><small>${{ jog: 'Quer jogar mais', gar: 'Pede uma chance', sai: 'Quer sair do clube', ofe: 'Recebeu sondagem', ref: 'Fala pelo grupo' }[q.k]} • ${vtPl(Math.max(1, 31 - vtDays(q.d)), 'dia')} para responder</small></div></div><button class="btn sm gold">Ouvir</button></div>` : ''; }).join('')) : '')
    + (V.pr.length ? panel('Suas promessas', '🤞', V.pr.map(x => { const p = P(x.p); return p ? row(p, `${vtPrTx(x)}<br>${vtPrSt(x)}`) : ''; }).join('') + (V.pr.some(x => x.k === 'jog') && abOn() ? '<div class="mu" style="font-size:12px;margin-top:8px">A escalação automática dá preferência a quem recebeu promessa de jogos.</div>' : '')) : '')
    + panel('Capitão e líderes', '👑', L.concat(c && !L.some(x => x[0] === c) ? [[c, vtLid(c)]] : []).map(([p, l]) => row(p, `${VTJ[vtJ(p)].n} • liderança ${l}`, c === p ? '<span class="badge b-c">© capitão</span>' : `<button class="btn sm ghost" data-a="vtcap" data-id="${p.id}">Escolher</button>`)).join('') + `<div class="mu" style="font-size:12px;margin-top:8px">Em campo, um capitão com liderança alta segura a moral depois das derrotas.${V.cap == null ? ' Você ainda não escolheu: o auxiliar indicou ' + (c ? nwe(c.name) : 'ninguém') + '.' : ''}</div>`);
  const b = panel('Reunião com o grupo', '📣', w > 0 ? `<div class="mu">A última reunião foi há pouco. A próxima pode ser em ${vtPl(w, 'dia')}.</div>` : VTM.map(x => `<div class="rowb" data-a="vtmeet" data-k="${x[0]}"><div class="g"><b>${x[1]}</b><div><small>${x[2]}</small></div></div></div>`).join(''))
    + panelNP('Como está cada um', '👥', `<div style="padding:0 12px 8px">${ps.map(p => row(p, `${vtNmH(vtH(p))} • ${VTJ[vtJ(p)].n}${vtX(p.id).b > 2 ? ' • sem entrar há ' + vtX(p.id).b + ' jogos' : ''}`, `<div style="width:64px;display:flex">${vtBar(vtH(p))}</div>`)).join('')}</div>`)
    + (V.log.length ? panel('O que aconteceu', '📖', V.log.slice(0, 8).map(e => `<div style="padding:5px 0;border-top:1px solid var(--bd);font-size:13px"><small class="mu">${fd(e.d).slice(0, 5)}</small> <span class="${e.ok ? '' : 'red'}">${nwe(e.tx)}</span></div>`).join('')) : '')
    + panel('Avisos depois do jogo', '🔔', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">Quando um jogador pedir uma conversa, a janela abre depois da partida. Desligado, o pedido fica só aqui.</div><button class="btn sm ${V.av ? 'gold' : 'ghost'}" data-a="vtav">${V.av ? 'Ligado' : 'Desligado'}</button></div>`);
  return `<style>.vtg{display:grid;gap:0}@media(min-width:900px){.vtg{grid-template-columns:1fr 1fr;align-items:start}}</style><div class="vtg"><div>${a}</div><div>${b}</div></div>`;
}
function vtPop() {   // aviso depois da partida: no máximo um a cada 10 dias
  if (!vtOn() || G.fired || !G.vt || !G.vt.av) return null; const V = vtS(), q = V.q.find(x => !x.s); if (!q || vtDays(V.pop) < 10) return null; q.s = 1; V.pop = G.date; return () => vtReqModal(q.i);
}
Object.assign(A, {
  vttalk(d) { vtTalkModal(d.id); }, vtreq(d) { vtReqModal(d.i); },
  vtans(d) { const q = vtS().q.find(x => x.i === +d.i), p = q && P(q.p); if (!p) return closeModal(); if (!vtSay[q.k](p, q)[1].some(o => o[0] === d.k)) return; const r = vtAns(d.k, p, q); save(); vtRes(p, r); },
  vttk(d) { const p = P(+d.id); if (!p || p.club !== G.me || vtDays(vtX(p.id).t) < 14) return; const r = vtAns(d.k, p, null); save(); vtRes(p, r); },
  vtmeet(d) { const r = vtMeet(d.k); if (!r) return; save(); openModal(`${X()}<h3>📣 Reunião com o grupo</h3><div class="msg">${r.t}</div>${vtSgn(r.v, 'na moral do elenco')}${vtSgn(r.h, 'na satisfação de cada jogador')}${vtSgn(r.fa, 'na torcida')}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`); },
  vtcap(d) { const r = vtSetCap(+d.id); if (!r) return; save(); openModal(`${X()}<h3>👑 Novo capitão</h3>${r.map(x => `<div class="msg">${nwe(x)}</div>`).join('')}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`); },
  vtav() { const V = vtS(); V.av = V.av ? 0 : 1; save(); render(); }
});
// multa rescisória (contratos.js): jogador satisfeito resiste mais à investida de um rival, insatisfeito quer ir
{ const r0 = renew; renew = function (id, y) { r0(id, y); if (vtOn()) vtAdd(P(id), 6); }; }   // contrato novo agrada
if (typeof mrWill === 'function') { const w0 = mrWill; mrWill = (p, b) => R.clamp(w0(p, b) - (vtOn() ? (vtH(p) - 60) * .007 : 0), .08, .95); }

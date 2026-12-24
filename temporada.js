/* Gestão FC — temporada online com amigo.
   Dois técnicos, um só campeonato, uma temporada. Cada aparelho simula o mesmo mundo: o acaso sai da semente da sala, então os sorteios
   e resultados são iguais nos dois. O servidor (Supabase, online/supabase-completo.sql) só guarda uma fila numerada de jogadas:
     op    mexida no elenco (contratar, vender, dispensar...). A ordem da fila decide: quem chegou primeiro leva o jogador.
     prop  proposta por um jogador do amigo;  nao  recusa
     fim   "terminei esta rodada", com a escalação e, se jogou ao vivo, o placar;  auto  o amigo sumiu e a rodada segue sem esperar
     pede / mundo  se algum dia os dois mundos ficarem diferentes, quem entrou recebe o mundo de quem criou a sala;  sair  desistência
   A rodada vira quando os dois terminam. O estado fica em G.on; no resto do jogo, hum(id) diz se o clube é de um dos dois. */
'use strict';
const TSB = { url: 'https://oksowsgbbyxnwispgzir.supabase.co', key: 'sb_publishable_3LuDylFJ8_7oa2NV-VoXjA_Ruj_q7G-' };   // chave pública: só permite chamar as funções ts_*
const ONLOB = 'gestaofc5_sala', ONINF = 'gestaofc5_on_i', ONSITE = 'https://gabrielmarii.github.io/gestao-fc/', ONFAR = 90;   // ONFAR: segundos sem sinal para considerar que o amigo saiu
const ONS = { room: null, err: 0, busy: 0, t: null, q: [], pend: {}, lob: null, skip: 0, doing: 0, fresh: 0 };   // estado só da tela (não vai no save)

// ---------- servidor ----------
async function onRpc(fn, body) {
  const h = { 'Content-Type': 'application/json', apikey: TSB.key }; if (TSB.key.startsWith('ey')) h.Authorization = 'Bearer ' + TSB.key;
  const c = new AbortController(), to = setTimeout(() => c.abort(), 20000);
  try {
    const r = await fetch(TSB.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(body), signal: c.signal }), j = await r.json().catch(() => null);
    if (!r.ok) { const e = new Error((j && j.message) || 'http ' + r.status); e.sv = r.status < 500 && r.status !== 429; throw e; } return j;
  } finally { clearTimeout(to); }
}
const ONERR = { sala_nao_existe: 'Não achei essa sala. Confira o código.', sala_cheia: 'Essa sala já tem dois jogadores.', clube_ocupado: 'Seu amigo já escolheu esse clube. Escolha outro.', muitas_salas: 'Muita gente criando sala agora. Tente de novo daqui a pouco.' };
const onMsg = e => ONERR[e.message] || (e.sv ? 'O servidor recusou o pedido (' + nwe(e.message) + ').' : 'Sem conexão com o servidor. Confira a internet e tente de novo.');

// ---------- acaso compartilhado ----------
// Dentro de keyed() o acaso é o do mundo (igual nos dois aparelhos); dentro de priv() volta a ser só deste aparelho.
// Os números de jogador também têm duas contagens: a do mundo e a de cada técnico (promessas, olheiros...), para nunca repetir.
const ONR = Math.random; let ONW = false;
const onHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
function onSide(w) { if (ONW === w) return; const o = G.on; if (w) { o.pn = G.nid; G.nid = o.wn; } else { o.wn = G.nid; G.nid = o.pn; } ONW = w; }
function keyed(key, f) {
  if (!G || !G.on) return f(); const mr = Math.random, w = ONW; Math.random = lvRng(onHash(G.on.seed + '|' + key)); onSide(true);
  try { return f(); } finally { onSide(w); Math.random = mr; }
}
function priv(f) { if (!G || !G.on || !ONW) return f(); const mr = Math.random; Math.random = ONR; onSide(false); try { return f(); } finally { onSide(true); Math.random = mr; } }
const onKey = (k, f) => function (...a) { return G && G.on ? keyed(k(...a), () => f.apply(this, a)) : f.apply(this, a); };
const onPriv = f => function (...a) { return priv(() => f.apply(this, a)); };
{ const c = p => () => p + G.ci;
  { const f = runEv; runEv = onKey(c('ev'), function (ev, out) { const o = G.on; if (o) o.ids.forEach(id => { const m = G.me; let u = null; G.me = id; try { u = userMatchOf(ev); } finally { G.me = m; } if (u) { const l = o.last[id] = o.last[id] || []; l.unshift(ev.date); l.length = Math.min(3, l.length); } }); return f(ev, out); }); }
  jurTick = onKey(c('jur'), jurTick); calTick = onKey(c('cal'), calTick); nwNegStart = onKey(w => 'neg' + w + G.ci, nwNegStart); nwWindow = onKey(w => 'jan' + w + G.ci, nwWindow);
  youthStr = onKey((k, t) => 'ys' + YK(k) + t.id, youthStr); yRoster = onKey((k, id) => 'yr' + YK(k) + id, yRoster);
  const f = simMatch; simMatch = onKey((h, a) => 'm' + G.ci + ':' + h.id + ':' + a.id, function (h, a, o) { const r = f(h, a, o); if (G.on) onCount(r); return r; });
  // só da sua tela: notícias, imprensa, moral, finanças, base, propostas
  userResult = onPriv(userResult); nwNow = onPriv(nwNow); nwAdd = onPriv(nwAdd); nwFlush = onPriv(nwFlush); nwTable = onPriv(nwTable); nwMatch = onPriv(nwMatch); nwUser = onPriv(nwUser); nwPortal = onPriv(nwPortal);
  nwKO = onPriv(nwKO); nwFinal = onPriv(nwFinal); nwGroups = onPriv(nwGroups); nwPreview = onPriv(nwPreview); nwAfter = onPriv(nwAfter); nwBack = onPriv(nwBack); nwLowPhase = onPriv(nwLowPhase); jrBuild = onPriv(jrBuild);
  marketTick = onPriv(marketTick); scTick = onPriv(scTick); scSeason = onPriv(scSeason); pressCheck = onPriv(pressCheck); jobExpire = onPriv(jobExpire); genYouth = onPriv(genYouth); chargeTrip = onPriv(chargeTrip); achCheck = onPriv(achCheck);
  sqAlert = onPriv(sqAlert); jurNewsD = onPriv(jurNewsD); jurNewsJ = onPriv(jurNewsJ); finPre = onPriv(finPre); finPost = onPriv(finPost); sedeNews = onPriv(sedeNews); regAnnounce = onPriv(regAnnounce); }

// ---------- quem é quem ----------
const onOt = () => G.on.ids[1 - G.on.slot], onNk = () => nwe(G.on.nicks[1 - G.on.slot]);
function onCoach(t) { const i = G.on.ids.indexOf(t.id); if (i >= 0) return G.on.nicks[i]; if (!t.cn) { const r = ambRng('cn' + t.id + G.on.seed); t.cn = FN[Math.floor(r() * FN.length)] + ' ' + LN[Math.floor(r() * LN.length)]; } return t.cn; }
const onAs = (id, f) => { const m = G.me; G.me = id; try { return f(); } finally { G.me = m; } };
const onClubs = (() => { const l = CLUBS.map((c, i) => ({ id: i + 1, n: c[0], d: c[6], r: c[5] })).concat(LOW.map((c, j) => ({ id: lowId(j), n: c[0], d: c[7], r: c[5] }))); return l.sort((a, b) => a.d - b.d || b.r - a.r); })();
function onCount(r) {   // campanha dos dois técnicos (jogos oficiais) e os confrontos diretos
  const o = G.on, m = { d: ambDate(), h: r.h, a: r.a, hg: r.hg, ag: r.ag, pen: r.pen || null, k: NWQ.k };
  o.ids.forEach(id => { if (r.h !== id && r.a !== id) return; const s = o.sc[id], f = r.h === id ? r.hg : r.ag, c = r.h === id ? r.ag : r.hg; s.j++; s.gp += f; s.gc += c; s[f > c ? 'v' : f < c ? 'd' : 'e']++; o.lm[id] = m; });
  if (o.ids.includes(r.h) && o.ids.includes(r.a)) o.du.push(m);
}
const ONTN = { liga: 'Brasileirão', b: 'Série B', c: 'Série C', d: 'Série D', copa: 'Copa do Brasil', est: 'Estadual' }, onTl = id => (T(id).tl || []).filter(x => x[0] === G.year).map(x => ONTN[x[1]] || CONTN[x[1]] || x[1]);
const onPts = id => { const s = G.on.sc[id]; return s.v * 3 + s.e + onTl(id).length * 20; };
const onPos = id => { const t = T(id), l = standings(lkey(t)), i = l.indexOf(t); return i < 0 ? '—' : (i + 1) + 'º'; };

// ---------- começo e retomada ----------
function onStart(L, room) {   // os dois entraram: cada aparelho cria o mesmo mundo a partir da semente
  if (G) { save(true); G = null; }
  const js = room.jogadores.slice().sort((a, b) => a.lugar - b.lugar), ids = js.map(j => onClubs.find(c => c.n === j.clube).id);
  ONB = { code: room.codigo, tok: L.token, slot: L.lugar, ids, nicks: js.map(j => j.nick), seed: +room.semente, seq: 0, rd: 0, done: [null, null], out: [], props: [], last: {}, lm: {}, sc: {}, du: [], ops: [], h: '', hs: {}, wn: 1, pn: 1e6 * (L.lugar + 1) + 1, log: [] };
  ids.forEach(id => { ONB.sc[id] = { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }; });
  Math.random = lvRng(+room.semente); ONW = true;
  try { newGame(ids[L.lugar], js[L.lugar].nick, 1); onSide(false); } finally { Math.random = ONR; ONW = false; ONB = null; }
  G.sack = 0; G.ycfg = { auto: 1 }; xt().auto = 1; G.on.h = onSum().h;
  try { localStorage.removeItem(ONLOB); } catch (e) { } save(true); onInf(); queue = []; lastPage = null; ONS.q = []; ONS.room = room; $('#modal').innerHTML = ''; render(); onKick();
  openModal(`${X()}<h3>👥 Começou a temporada!</h3><div class="msg ok">Você comanda o <b>${me().name}</b>. ${onNk()} comanda o <b>${T(onOt()).name}</b>.</div><div class="mu" style="font-size:14px">• O mercado é um só: quem contratar primeiro leva.<br>• A rodada vira quando os dois terminam o jogo do dia.<br>• Para levar um jogador do seu amigo, mande uma proposta: ele aceita ou recusa.<br>• No confronto direto valem a escalação e a tática de antes do jogo, e os dois veem a mesma partida.</div><div class="sp"></div><button class="btn gold" style="width:100%" data-a="close">Bora!</button>`);
}
function onInf() { try { localStorage.setItem(ONINF, JSON.stringify({ c: me().name, o: G.on.nicks[1 - G.on.slot], oc: T(onOt()).name, code: G.on.code, d: G.date, over: G.on.over || 0 })); } catch (e) { } }
const onInfo = () => { try { return localStorage.getItem(ONKEY) ? JSON.parse(localStorage.getItem(ONINF)) || {} : null; } catch (e) { return null; } };
const onLob = () => { try { return JSON.parse(localStorage.getItem(ONLOB)); } catch (e) { return null; } };
function onResume() {
  if (G) save(true); clearTimeout(saveT); saveT = null; const k = SKEY; let ok = false; SKEY = ONKEY; try { ok = load(); } finally { SKEY = k; }
  if (!ok || !G.on) { G = null; render(); alert2('Não foi possível abrir a temporada online.'); return; }
  queue = []; lastPage = null; ONS.q = []; ONS.room = null; ONS.skip = 0; render(); onKick();
}

// ---------- fila de jogadas ----------
const onRnd = () => ONR().toString(36).slice(2, 10) + ONR().toString(36).slice(2, 8);
function onSend(t, d, k) { k = k || onRnd(); G.on.out.push({ t, k, d }); save(); onKick(); return k; }
function onKick(ms) { clearTimeout(ONS.t); ONS.t = setTimeout(onLoop, ms || 0); }
async function onLoop() {
  if (!G || !G.on) return; if (ONS.busy) { ONS.again = 1; return; } ONS.again = 0; const g = G, o = G.on; ONS.busy = 1; let more = false, dead = false; const e0 = ONS.err, a0 = onAway();
  try {
    while (o.out.length) { const x = o.out[0]; await onRpc('ts_enviar', { p_token: o.tok, p_tipo: x.t, p_chave: x.k, p_dados: x.d }); if (G !== g) return; o.out.shift(); save(); }
    const from = ONS.q.length ? ONS.q[ONS.q.length - 1].s : o.seq, r = await onRpc('ts_ler', { p_token: o.tok, p_desde: from }); if (G !== g) return;
    ONS.room = r.sala; ONS.err = 0; ONS.q.push(...r.jogadas); more = r.jogadas.length >= 40; ONS.fresh = 1;
  } catch (e) { if (G !== g) return; ONS.err = 1; if (e.message === 'token_invalido') { dead = true; ONS.err = 2; } else if (e.sv && o.out.length) { NWERR.push('sala: ' + e.message); const x = o.out.shift(); onDone(x.k, { st: 'err', msg: onMsg(e) }); } }
  finally { ONS.busy = 0; }
  if (more || ONS.again) { onKick(); if (more) return; }
  try { onDrain(); } catch (e) { NWERR.push('sala: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  if (e0 !== ONS.err || a0 !== onAway()) onDraw();
  if (!dead && G === g) onKick(ONS.again || o.out.length && !ONS.err ? 0 : document.hidden ? 20000 : ONS.err ? 6000 : o.over ? 30000 : o.done[o.slot] ? 2500 : 5000);
}
function onDrain() {
  if (LVS) return; let ch = false; const o = G.on;
  while (ONS.q.length && !LVS) { const r = ONS.q.shift(); if (r.s <= o.seq) continue; try { onApply(r); } catch (e) { NWERR.push('jogada ' + r.t + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } o.seq = r.s; ch = true; }
  if (!ONS.fresh) return;
  if (ch) { save(); onInf(); }
  if (!o.over && !o.done[o.slot] && !onMine()) { onReady(null); ch = true; }   // dia sem jogo do seu clube: não faz o amigo esperar
  if (ch) onDraw();
}
function onDraw() { const a = document.activeElement; if (!G || !G.on || LVS || (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && a.closest('#app'))) return; render(); }
const onMine = () => { const ev = G.cal[G.ci]; return ev ? userMatchOf(ev) : null; };
const onDone = (k, r) => { const f = ONS.pend[k]; if (f) { delete ONS.pend[k]; f(r); } };
const onAway = () => { const j = ONS.room && ONS.room.jogadores.find(x => x.lugar === 1 - G.on.slot); return !!j && j.longe > ONFAR; };

function onApply(r) {
  const o = G.on, mine = r.l === o.slot, d = r.d;
  if (r.t === 'op') { onOp(r, mine, d); return; }
  if (r.t === 'prop') {
    const p = P(d.pid), own = o.ids[1 - r.l]; if (!p || p.club !== own || p.loan) { if (mine) onDone(r.k, { st: 'err', msg: 'O jogador não está mais disponível.' }); return; }
    if (mine) { o.props = o.props.filter(x => x.pid !== d.pid); o.props.push({ pid: d.pid, fee: d.fee, rd: o.rd }); onDone(r.k, { st: 'ok', msg: 'Proposta de ' + money(d.fee) + ' enviada para ' + onNk() + '. Você será avisado da resposta.' }); }
    else { G.offers = G.offers.filter(x => !(x.on && x.pid === d.pid)); G.offers.push({ id: 9e6 + r.s, pid: d.pid, club: o.ids[r.l], fee: d.fee, exp: 1e9, on: 1, rd: o.rd }); const m = onNk() + ' oferece ' + money(d.fee) + ' por ' + p.name; pushNews(m + '. Responda em Elenco › Propostas.', 'market'); onToast('📨 ' + m); }
    return;
  }
  if (r.t === 'nao') { const p = P(d.pid); if (mine) G.offers = G.offers.filter(x => !(x.on && x.pid === d.pid)); else if (o.props.some(x => x.pid === d.pid)) { o.props = o.props.filter(x => x.pid !== d.pid); onToast('✋ ' + onNk() + ' recusou a proposta por ' + (p ? p.name : 'um jogador')); pushNews(o.nicks[r.l] + ' recusou a sua proposta por ' + (p ? p.name : 'um jogador') + '.', 'market'); } return; }
  if (r.t === 'fim' || r.t === 'auto') {
    const w = r.t === 'auto' ? 1 - r.l : r.l; if (d.rd !== o.rd || o.done[w] || o.over) return;
    if (r.t === 'fim' && !mine) { if (d.cv !== onCv()) o.cvx = 1; else delete o.cvx; if (d.h && d.h !== o.h) { NWERR.push('mundo diferente na rodada ' + o.rd); o.df = (o.df || 0) + 1; if (o.slot === 1) onAsk(); } }
    o.done[w] = r.t === 'auto' ? { auto: 1 } : { pl: d.pl || null, card: d.card }; if (r.t === 'auto' && w === o.slot) o.miss = 1;
    if (o.done[0] && o.done[1]) onTurn(); return;
  }
  if (r.t === 'pede') { if (o.slot === 0) onSend('mundo', { at: r.s, rd: o.rd, w: onWorld() }); return; }
  if (r.t === 'mundo') { if (o.slot === 1 && d.w) { o.ask = 0; if (d.rd !== o.rd || o.ops.some(s => s > d.at)) onAsk(); else onSet(d.w); } return; }
  if (r.t === 'sair') { o.gone = o.gone || [0, 0]; o.gone[r.l] = 1; if (!mine) { onToast('👋 ' + onNk() + ' saiu da temporada. Você pode seguir sozinho.'); if (!o.done[r.l]) { o.done[r.l] = { auto: 1 }; if (o.done[o.slot]) onTurn(); } } }
}

// ---------- rodada ----------
let ONCV = 0; const onCv = () => ONCV || (ONCV = onHash([...document.scripts].filter(s => !s.src && s.text.length > 5e4).map(s => s.text).join('')));   // versão do jogo (os dois precisam ter a mesma)
const ONTK = ['form', 'style', 'lineup', 'cap', 'youthLvl'];
function onCard1() { const t = me(), c = { money: t.money, pop: t.pop, price: t.price }; ONTK.forEach(k => { c[k] = t[k]; }); c.pl = t.squad.map(P).map(p => [p.id, p.contract, p.wage, p.fg || 0, p.listed ? 1 : 0]); return c; }
function onReady(pl) {   // terminei esta rodada
  const o = G.on, ev = G.cal[G.ci]; if (!ev || o.over || o.sent === o.rd) return; o.sent = o.rd; onSend('fim', { rd: o.rd, h: o.h, cv: onCv(), pl, card: onCard1() }, 'f' + o.rd);
}
function onPrep(ev, um) { try { abRecover(ev); if (um && abOn()) abApply(ev, um); } catch (e) { NWERR.push('escalação automática: ' + e.message); } }
function onTurn() {   // os dois terminaram: o dia vale para os dois
  const o = G.on, ev0 = G.cal[G.ci], dn = o.done, my = dn[o.slot], ot = dn[1 - o.slot], um = userMatchOf(ev0), live = !!(my.pl && um), t = me(), now = {}; let out = null;
  if (ot.card) { const x = T(onOt()); ONTK.concat('money', 'pop', 'price').forEach(k => { x[k] = ot.card[k]; }); ot.card.pl.forEach(([id, c, w, f, l]) => { const p = P(id); if (p && p.club === x.id) { p.contract = c; p.wage = w; p.fg = f; p.listed = !!l; } }); }
  if (my.card) ONTK.forEach(k => { now[k] = t[k]; t[k] = my.card[k]; });   // vale o que foi combinado na hora do "terminei"; mudança feita depois fica para o próximo jogo
  o.done = [null, null]; o.rd++; if (o.gone) o.gone.forEach((g, i) => { if (g) o.done[i] = { auto: 1 }; }); LVP = { st: 'final', pl: Object.assign({}, dn[0].pl, dn[1].pl) };
  try { out = advance(); } finally { LVP = null; }
  if (my.card) ONTK.forEach(k => { t[k] = now[k]; });
  o.props = o.props.filter(x => o.rd - x.rd < 6 && P(x.pid) && P(x.pid).club === onOt()); G.offers = G.offers.filter(x => !x.on || o.rd - x.rd < 6);
  o.h = onSum().h; o.ops = []; const more = ONS.q.length > 3;
  if (o.over) { queue.push(onEndModal); }
  playDay(out, ev0, more, false); if (more) { queue = queue.filter(f => f === onEndModal); ONS.skip++; if (o.over && ONS.q.length) return; if (!o.over) return; }
  const f = () => onRound(out, ev0);
  if (um && out.user && !live && !more && !o.miss) queue.unshift(() => liveMatch(out), f); else if (um) queue.unshift(f);
  else if (o.lm[onOt()] && !o.over) { const m = o.lm[onOt()]; if (m.d === ev0.date) onToast('⚽ ' + onRs(m)); }
  o.miss = 0; if (!document.querySelector('#modal .ov') && queue.length) nextModal(queue.shift());
}
const onRs = m => T(m.h).name + ' ' + m.hg + ' x ' + m.ag + ' ' + T(m.a).name + (m.pen ? ' (' + m.pen[0] + '-' + m.pen[1] + ' nos pênaltis)' : '');
function onRound(out, ev0) {
  const o = G.on, du = o.du.length && o.du[o.du.length - 1].d === ev0.date, ln = id => { const m = o.lm[id]; return m && m.d === ev0.date ? `<div class="rowb" style="cursor:default">${crest(T(id), 30)}<div class="g"><small>${du ? 'Placar final' : id === G.me ? 'Você' : onNk()}</small><div><b>${onRs(m)}</b></div></div></div>` : `<div class="rowb" style="cursor:default">${crest(T(id), 30)}<div class="g"><small>${id === G.me ? 'Você' : onNk()}</small><div class="mu">Não jogou hoje</div></div></div>`; };
  openModal(`${X()}<h3>${du ? '⚔️ Confronto direto' : '👥 Rodada encerrada'}</h3><div class="mu">${fd(ev0.date)}</div>${du ? ln(G.me) : ln(G.me) + ln(onOt())}${onTable()}<div class="sp"></div><button class="btn ghost sm" style="width:100%" data-a="onres">Ver todos os resultados</button><div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`);
  ONS.out = out;
}
function onEnd() {   // fim da temporada (não há virada de ano nesse modo)
  const o = G.on; o.over = 1; [[1, 'liga'], [2, 'b']].forEach(([d, k]) => { const c = standings(d)[0]; if (c && !(c.tl = c.tl || []).some(x => x[0] === G.year && x[1] === k)) c.tl.push([G.year, k]); });
}
function onEndModal() {
  const o = G.on, a = onPts(G.me), b = onPts(onOt()), w = a > b ? 1 : a < b ? -1 : 0;
  openModal(`${X()}<h3 class="gold">🏁 Fim da temporada ${G.year}</h3><div class="msg ${w > 0 ? 'ok' : w < 0 ? 'err' : ''}" style="font-size:17px;text-align:center"><b>${w > 0 ? '🏆 Você venceu o duelo!' : w < 0 ? onNk() + ' venceu o duelo' : 'Duelo empatado!'}</b></div>${onTable()}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Ver a temporada</button>`);
}

// ---------- mercado: ensaia aqui, entra na fila e só vale quando a fila confirma ----------
const ONFN = { tryBuy, acceptOffer, release, loanOut, promoteYouth, scSign, jurDefend, jurRecorrer }, onBad = (f, r) => f === 'tryBuy' ? !r || r.st !== 'ok' : !!r;
function onRun(x) { const mr = Math.random, n = G.nid; Math.random = lvRng(x.seed); G.nid = x.nid; try { return ONFN[x.f](...x.a); } finally { G.nid = Math.max(n, G.nid); Math.random = mr; } }
function onTry(f, a) {   // ensaio numa cópia: devolve a resposta e o que mudaria no mundo
  const g0 = G, x = { f, a, seed: Math.floor(ONR() * 4294967296), nid: G.nid }, keep = [NTQ, NWERR, nwq].map(l => [l, l.slice()]), q0 = queue.slice(), id = G.me; let r;
  try {
    G = typeof structuredClone === 'function' ? structuredClone(g0) : JSON.parse(JSON.stringify(g0)); LVP = { st: 'probe', cx: [] }; r = onRun(x); if (onBad(f, r)) return { r };
    const A0 = new Set(T(id).squad), g1 = G, S0 = g0.teams[id - 1].squad, B0 = new Set(S0), st = p => ({ contract: p.contract, wage: p.wage, loan: p.loan || null, listed: !!p.listed });
    x.mv = [...A0].filter(i => !B0.has(i)).map(i => { const p = P(i), q = g0.players[i]; return q ? { pid: i, from: q.club || null, to: id, st: st(p) } : { pid: i, np: p, to: id }; }).concat(S0.filter(i => !A0.has(i)).map(i => ({ pid: i, from: id, to: g1.players[i].club || null, st: st(g1.players[i]) })));
    x.mny = g1.teams.filter(t => t.id !== id && Math.abs(t.money - g0.teams[t.id - 1].money) > 1e-9).map(t => [t.id, t.money - g0.teams[t.id - 1].money]);
    const cs0 = {}; (g0.jd ? g0.jd.cs : []).forEach(c => { cs0[c.id] = c; }); x.cs = (g1.jd ? g1.jd.cs : []).filter(c => c.c === id && cs0[c.id] && (c.def !== cs0[c.id].def || c.rc !== cs0[c.id].rc)).map(c => ({ id: c.id, def: c.def, rc: c.rc, rj: c.rj }));
    return { r, x: JSON.parse(JSON.stringify(x)) };
  } finally { G = g0; LVP = null; keep.forEach(([l, c]) => { l.length = 0; l.push(...c); }); queue = q0; }
}
function onDo(f, a) {
  if (ONS.doing) return Promise.resolve({ st: 'err', msg: 'Calma, a jogada anterior ainda está sendo confirmada.' });
  if (ONS.err || !ONS.room) return Promise.resolve({ st: 'err', msg: 'Sem conexão com a sala. O mercado volta quando a internet voltar.' });
  const t = onTry(f, a); if (!t.x) return Promise.resolve(t.r); ONS.doing = 1;
  return onWait(onSend('op', t.x)).finally(() => { ONS.doing = 0; });
}
const onWait = k => new Promise(ok => { ONS.pend[k] = ok; setTimeout(() => onDone(k, { st: 'err', msg: 'A internet está lenta. A jogada ficou na fila e entra assim que a conexão voltar.' }), 25000); });
function onOp(r, mine, x) {
  const o = G.on, lost = x.mv.find(m => m.np ? false : !P(m.pid) || (P(m.pid).club || null) !== m.from), eq = m => (P(m.pid).club || null) === m.to;
  if (lost) { if (mine) { const p = P(lost.pid), w = p && p.club === onOt() ? onNk() + ' foi mais rápido: ' + p.name + ' já é do ' + T(p.club).name + '.' : (p ? p.name : 'O jogador') + ' não está mais disponível.'; onDone(r.k, { st: 'err', msg: w, lost: 1 }); pushNews(w.replace(/<[^>]+>/g, ''), 'market'); } return; }
  o.ops.push(r.s); let res = null; const nm = x.mv[0] && (x.mv[0].np || P(x.mv[0].pid));
  if (mine) {
    try { res = onRun(x); } catch (e) { NWERR.push('jogada: ' + e.message); }
    if (!x.mv.every(m => P(m.pid) && eq(m))) { onEff(x.mv.filter(m => !P(m.pid) || !eq(m)), x.mny); res = x.f === 'tryBuy' ? { st: 'ok', msg: 'Negócio confirmado.' } : null; }   // o amigo já registrou: aqui tem de valer também
    onDone(r.k, res);
  } else {
    onEff(x.mv, x.mny); x.cs.forEach(c => { const q = jd().cs.find(z => z.id === c.id); if (q) ['def', 'rc', 'rj'].forEach(k => { if (c[k] != null) q[k] = c[k]; }); });
    const m = x.mv[0]; if (m && nm) { const tx = m.to === G.me ? 'Negócio fechado: ' + nm.name + ' é seu' : m.to === o.ids[r.l] ? o.nicks[r.l] + (m.np ? ' promoveu ' : ' contratou ') + nm.name : m.from === o.ids[r.l] ? o.nicks[r.l] + (m.to ? ' negociou ' + nm.name + ' com o ' + T(m.to).name : ' dispensou ' + nm.name) : '';
      if (tx) { pushNews(tx + '.', 'market'); onToast('🔁 ' + nwe(tx)); } }
  }
  x.mv.forEach(m => { const p = P(m.pid); if (m.np || !p) return; o.log.unshift({ d: G.date, n: p.name, pos: p.pos, ov: p.ovr, f: m.from, t: m.to, fee: (x.mny[0] || [0, 0])[1] }); if (o.log.length > 40) o.log.length = 40; o.props = o.props.filter(z => z.pid !== m.pid); G.offers = G.offers.filter(z => z.pid !== m.pid); });
}
function onEff(mv, mny) {
  mv.forEach(m => {
    if (m.np) { if (!P(m.pid)) { G.players[m.pid] = m.np; T(m.to).squad.push(m.pid); } return; }
    const p = P(m.pid); JUR.ln = !!m.st.loan; try { transfer(p, m.to, m.st.contract, m.st.wage); } finally { JUR.ln = false; } p.loan = m.st.loan; p.listed = m.st.listed; if (!m.to && !G.free.includes(p.id)) G.free.push(p.id);
    if (m.from === G.me) { const t = me(); if (t.lineup && t.lineup.includes(p.id)) t.lineup = autoLineup(t, t.form); }
  });
  mny.forEach(([id, v]) => { if (id === G.me) fin(v < 0 ? 'comp' : 'vend', v); else T(id).money += v; });
}
function onOffer(pid, fee, yrs) {   // proposta por um jogador do amigo
  const p = P(pid), t = me(), o = G.on, x = jurCanBuy(p, false); if (x) return x; if (p.loan) return { st: 'err', msg: 'Jogador emprestado: não pode ser negociado.' };
  const op = o.props.filter(z => z.pid !== pid); if (t.squad.length + op.length >= 32) return { st: 'err', msg: 'Elenco cheio (máx. 32), contando as propostas em aberto.' };
  if (!(fee > 0)) return { st: 'err', msg: 'Digite o valor da proposta.' }; if (fee > t.money - op.reduce((s, z) => s + z.fee, 0)) return { st: 'err', msg: 'Orçamento insuficiente, contando as propostas em aberto.' };
  if (ONS.err || !ONS.room) return { st: 'err', msg: 'Sem conexão com a sala.' };
  return onWait(onSend('prop', { pid, fee: +(+fee).toFixed(3), yrs }));
}
async function onShow(p) { const el = $('#msg'); if (el) el.innerHTML = '<div class="msg">Confirmando com a sala…</div>'; const g = G, r = await p; if (G !== g) return; if ($('#msg')) { showMsg(r); $('#msg').scrollIntoView({ block: 'nearest' }); } else if (r.st !== 'ok') onToast(r.msg); onDraw(); }

// ---------- conferência dos dois mundos ----------
const ONMY = new Set('me coach board news offers nw nwId nwSeen nst nwc nwapr nwd jr ledger ledM ui mlog mlogP youth yt ylu ycfg ylog ach achQ st press scout cs jobs jobN jobNew cand cdNew sack sackMsg sackWhy ult fired morale ab abD spon sponOffers contOut cupOut on nid jd summary fin fw sel selInv selBan selTl selMor selHist drawSeen regSeen amb diff xt cp cpOld inj wn pm aw hof v estWin estCur estName euSnap'.split(' '));
const ONJD = ['tb', 'cs', 'cn', 'pm', 'pts'], onHs = o => JSON.stringify(o, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(8) : k === 'rl' ? undefined : v);
function onSum() {   // resumo do mundo: igual nos dois aparelhos quando está tudo certo
  const h = {}, on = id => G.on.ids.includes(id); Object.keys(G).sort().forEach(k => { if (!ONMY.has(k) && !['players', 'teams', 'ys', 'yr'].includes(k)) h[k] = onHash(onHs(G[k])); });
  h.jd = onHash(onHs(ONJD.map(k => (jd()[k])))); h.nid = G.on.wn; h.sc = onHash(onHs([G.on.sc, G.on.du, G.on.last]));
  let s = ''; Object.values(G.players).forEach(p => { s += [p.id, p.name, p.club, p.ovr, p.inj, p.susp, p.g, p.gl, p.as, p.y, p.ca, on(p.club) ? '' : p.contract].join() + ';'; }); h.pl = onHash(s); if (ONS.dbg) ONS.dbg.pl = s;
  s = ''; G.teams.forEach(t => { s += [t.id, t.div, t.rep, onHs(t.s), t.squad.slice().sort((a, b) => a - b).join('.'), on(t.id) ? '' : [t.money.toPrecision(8), t.form, t.style].join()].join() + ';'; }); h.tm = onHash(s); if (ONS.dbg) ONS.dbg.tm = s;
  h.h = onHash(Object.keys(h).sort().map(k => k + h[k]).join()).toString(36); G.on.hs = h; return h;
}
function onAsk() { const o = G.on; if (o.ask) return; o.ask = 1; onSend('pede', { rd: o.rd }); }
const ONTP = ['money', 'pop', 'price', 'cap', 'form', 'style', 'lineup', 'spon', 'youthLvl', 'h2h', 'attSum', 'attN', 'coach'], ONPP = ['contract', 'wage', 'fg', 'listed', 'focus', 'bn'];
function onWorld() { const w = { on: {} }; Object.keys(G).forEach(k => { if (!ONMY.has(k)) w[k] = G[k]; }); w.jd = {}; ONJD.forEach(k => { w.jd[k] = jd()[k]; }); ['wn', 'sc', 'du', 'last', 'lm', 'h'].forEach(k => { w.on[k] = G.on[k]; }); return packSave(w); }
function onSet(raw) {   // recebe o mundo de quem criou a sala, sem perder o que é só seu
  const w = unpackSave(raw), t0 = me(), pl = {}; t0.squad.forEach(i => { const p = P(i); if (p) pl[i] = ONPP.map(k => p[k]); });
  Object.keys(w).forEach(k => { if (k !== 'on' && k !== 'jd') G[k] = w[k]; }); Object.assign(jd(), w.jd); Object.assign(G.on, w.on);
  const t = me(); ONTP.forEach(k => { if (t0[k] !== undefined) t[k] = t0[k]; }); t.squad.forEach(i => { const p = P(i); if (p && pl[i]) ONPP.forEach((k, n) => { if (pl[i][n] !== undefined) p[k] = pl[i][n]; else delete p[k]; }); });
  setEst(); G.on.fix = (G.on.fix || 0) + 1; save();
}

// ---------- telas ----------
function onToast(tx) { let b = document.getElementById('onts'); if (!b) { b = document.createElement('div'); b.id = 'onts'; b.setAttribute('role', 'status'); document.body.appendChild(b); } b.innerHTML = EI(tx); b.className = 'on'; clearTimeout(onToast.t); onToast.t = setTimeout(() => { b.className = ''; }, 4500); }
function onTable() {
  const o = G.on, c = [G.me, onOt()], row = (l, f, hi) => { const v = c.map(f), n = v.map(x => parseFloat(x)); return `<tr><td class="${hi && n[0] !== n[1] && (n[0] > n[1]) === (hi > 0) ? 'neon' : ''}"><b>${v[0]}</b></td><td class="mu" style="text-align:center">${l}</td><td class="${hi && n[0] !== n[1] && (n[1] > n[0]) === (hi > 0) ? 'neon' : ''}" style="text-align:right"><b>${v[1]}</b></td></tr>`; }, S = id => o.sc[id];
  const hd = (id, r) => `<div style="flex:1;min-width:0;text-align:center">${crest(T(id), 44)}<div><b>${id === G.me ? 'Você' : onNk()}</b></div><small class="mu">${T(id).name}</small></div>`;
  return `<div style="display:flex;align-items:center;margin:10px 0">${hd(G.me)}<div style="text-align:center"><div class="num" style="font-size:26px;font-weight:700">${onPts(c[0])} x ${onPts(c[1])}</div><small class="mu">pontos do duelo</small></div>${hd(onOt())}</div>
  <table class="tbl onduel">${row('Vitórias', id => S(id).v, 1)}${row('Empates', id => S(id).e)}${row('Derrotas', id => S(id).d, -1)}${row('Gols', id => S(id).gp + ' / ' + S(id).gc)}${row('Posição na liga', id => onPos(id) + ' ' + ({ 1: 'A', 2: 'B', 3: 'C', 4: 'D' })[T(id).div])}${row('Títulos', id => onTl(id).length, 1)}</table>${c.map(id => onTl(id).length ? `<div class="msg ok">🏆 ${T(id).name}: ${onTl(id).join(', ')}</div>` : '').join('')}<div class="mu" style="font-size:12px;margin-top:6px">Pontos do duelo: 3 por vitória, 1 por empate e 20 por título.</div>`;
}
function onStatus() {   // [bolinha, texto] sobre o amigo
  const o = G.on, d = o.done[1 - o.slot]; if (ONS.err === 2) return ['🔴', 'sala encerrada']; if (ONS.err) return ['🔴', 'você está sem conexão']; if (!ONS.room) return ['⚪', 'conectando…']; if (o.gone && o.gone[1 - o.slot]) return ['⚫', onNk() + ' saiu'];
  return onAway() ? ['⚪', onNk() + ' está offline'] : ['🟢', onNk() + (o.over ? ' online' : d ? ' já terminou' : ' ainda joga')];
}
function onTab() {
  const o = G.on, s = onStatus(), nx = []; for (let i = G.ci; i < G.cal.length && nx.length < 3; i++) { const ev = G.cal[i], m = userMatchOf(ev); if (m && (m.h === onOt() || m.a === onOt())) nx.push([ev, m]); }
  const cn = id => id == null ? 'Livre' : id === G.me ? 'Você' : id === onOt() ? onNk() : T(id).name;
  return panel('Duelo com ' + onNk(), '👥', `<div class="mu">${s[0]} ${s[1]}</div>${o.cvx ? '<div class="msg err">Vocês estão com versões diferentes do jogo. Atualizem os dois aparelhos para evitar diferenças.</div>' : ''}${onTable()}`)
    + panel('Confronto direto', '⚔️', (o.du.map(m => `<div class="rowb" style="cursor:default"><div class="g"><b>${onRs(m)}</b><div><small>${fd(m.d)} • ${CONTN[m.k] || ONTN[m.k] || ''}</small></div></div></div>`).join('') + nx.map(([ev, m]) => `<div class="rowb" style="cursor:default"><div class="g"><b>${T(m.h).name} x ${T(m.a).name}</b><div><small>${fd(ev.date)} • ${m.comp}</small></div></div><span class="badge b-c">marcado</span></div>`).join('')) || '<div class="mu">Nenhum jogo entre vocês marcado por enquanto. Pode sair nas copas.</div>')
    + panel('Suas propostas em aberto', '📨', o.props.map(z => `<div class="rowb" data-a="player" data-id="${z.pid}"><div class="g"><b>${P(z.pid).name}</b><div><small>${money(z.fee)} • esperando ${onNk()}</small></div></div></div>`).join('') || `<div class="mu">Abra um jogador do ${T(onOt()).name} para mandar uma proposta.</div>`)
    + panel('Mercado dos dois', '🔁', o.log.slice(0, 15).map(z => `<div class="rowb" style="cursor:default"><div class="g"><b>${z.n}</b> <small>${z.pos} • ${z.ov}</small><div><small>${cn(z.f)} → ${cn(z.t)} • ${fd(z.d).slice(0, 5)}</small></div></div></div>`).join('') || '<div class="mu">Ninguém se mexeu ainda.</div>')
    + panel('Sala ' + o.code, '🔑', `<button class="btn ghost" style="width:100%" data-a="slotswap">Voltar à tela inicial</button><div class="sp"></div><button class="btn red" style="width:100%" data-a="onquit">Sair de vez desta temporada</button>`);
}
{ const h = header; header = function () { if (!G.on) return h(); const s = onStatus(); return h().replace('</div></div>', `</div><div class="onst" data-a="tab" data-v="on">${s[0]} ${s[1]}</div></div>`); };
  const b = actBar; actBar = function () {
    if (!G.on) return b(); const o = G.on, bar = (t1, t2, bt) => `<div class="act"><div class="t"><b>${t1}</b><span class="mu">${t2}</span></div>${bt}</div>`;
    if (o.over) return bar('Temporada encerrada', 'Veja quem levou o duelo', '<button class="btn gold" data-a="onend">🏁 Resultado</button>');
    const my = o.done[o.slot] || o.sent === o.rd; if (!my && onMine()) return b();
    const far = (onAway() || ONS.err === 2) && o.done[o.slot] && !o.done[1 - o.slot];
    return bar(o.done[o.slot] ? 'Esperando ' + onNk() : 'Enviando…', far ? onNk() + ' está offline' : 'Enquanto isso, mexa no elenco e no mercado', far && ONS.err !== 2 ? '<button class="btn gold" data-a="onauto">⏩ Seguir</button>' : '<span class="onsp" aria-hidden="true"></span>');
  }; }
const onNo = () => alert2('Isso fica desligado na temporada online, para os dois jogarem com as mesmas regras.');
{ const W = (k, f) => { const o = A[k]; A[k] = function (d, e, x) { return G && G.on ? f(d, e, x, o) : o.call(A, d, e, x); }; };
  ['jobacc', 'selacc', 'cdopen', 'cdgo', 'cpnew', 'cpok', 'sackset', 'jurjan', 'ambset', 'xauto', 'yauto', 'playq', 'exportsave', 'importsave', 'xfem', 'xkl'].forEach(k => { if (A[k]) W(k, onNo); });
  W('newgame', () => A.slotswap());
  W('play', () => {
    const o = G.on, um = onMine(), ev = G.cal[G.ci]; if (o.over) { onEndModal(); return; } if (!um || o.done[o.slot] || o.sent === o.rd) return;
    if (finGate()) return; onPrep(ev, um); const pvp = um.h === onOt() || um.a === onOt(), g = G;
    if (!pvp && lvStart(() => advance(), () => ({}))) { const rd = o.rd; if (LVS) LVS.send = pl => { if (G !== g) return; if (o.rd === rd) onReady(pl); }; return; }
    onReady(null); render(); if (pvp) onToast('⚔️ Escalação enviada. O jogo começa quando ' + onNk() + ' também entrar.');
  });
  W('buy', d => { const p = P(+d.id), v = +($('#off').value || 0), y = +$('#yrs').value; onShow(p.club === onOt() ? Promise.resolve(onOffer(p.id, v, y)) : onDo('tryBuy', [p.id, v, y, false])); });
  W('buy2', d => { const id = +document.querySelector('[data-a=buy]').dataset.id; onShow(onDo('tryBuy', [id, +d.ask + .001, +$('#yrs').value, false])); });
  W('loanin', d => { if (P(+d.id).club === onOt()) { showMsg({ st: 'err', msg: 'Com o seu amigo só vale compra. Mande uma proposta.' }); return; } onShow(onDo('tryBuy', [+d.id, 0, 1, true])); });
  const S = (k, f, ar, then) => W(k, async d => { const g = G, r = await onDo(f, ar(d)); if (G !== g) return; if (r) alert2(r.msg || r); else then(); });
  S('acc', 'acceptOffer', d => [+d.id], () => render()); S('releasego', 'release', d => [+d.id], () => closeModal()); S('loanout', 'loanOut', d => [+d.id], () => closeModal()); S('promote', 'promoteYouth', d => [d.id], () => render()); S('scsign', 'scSign', d => [d.id], () => render());
  S('jurdef', 'jurDefend', d => [+d.id], () => render()); S('jurrec', 'jurRecorrer', d => [+d.id], () => render());
  W('rej', (d, e, x, o) => { const z = G.offers.find(q => q.id === +d.id); if (z && z.on) { onSend('nao', { pid: z.pid }); G.offers = G.offers.filter(q => q !== z); render(); } else o.call(A, d, e, x); }); }
{ const f = C.diff; C.diff = (v, e) => { if (G && G.on) { onNo(); render(); } else f(v, e); }; }
{ const f = closeModal; closeModal = function () { const l = !!liveTimer; f(); if (G && G.on && !l) setTimeout(() => { if (G && G.on && !LVS && ONS.q.length) onDrain(); }, 0); }; }

// ---------- sala: criar, entrar, esperar ----------
function onCard() {
  if (!TSB.url) return ''; const s = onInfo(), l = onLob(), x = v => nwe(String(v == null ? '' : v)); let b;
  if (l) b = `<div class="cont" data-a="onlobby"><div style="font-size:28px;width:36px;text-align:center">⏳</div><div class="g"><b>Sala ${x(l.codigo)}</b><div class="mu" style="font-size:12px">Esperando seu amigo entrar</div></div><span class="gold" style="font-size:22px">›</span></div>`;
  else b = (s ? `<div class="cont" data-a="onresume" style="margin-bottom:8px"><div style="font-size:28px;width:36px;text-align:center">👥</div><div class="g"><b>${x(s.c)} x ${x(s.oc)}</b><div class="mu" style="font-size:12px">${s.over ? 'Encerrada' : 'Continuar'} • contra ${x(s.o)}</div></div><span class="btn gold sm">▶ Jogar</span></div>` : '')
    + `<div class="grid2"><button class="btn ${s ? 'ghost' : 'gold'}" data-a="onnew">Criar sala</button><button class="btn ghost" data-a="onjoin">Entrar com código</button></div>`;
  return `<div class="stit">Temporada online com amigo<i></i></div>${b}<div class="mu" style="font-size:12px;margin:6px 0 10px">Uma temporada, os dois no mesmo campeonato e com um mercado só: se um levar o jogador, o outro não leva.</div>`;
}
const onSel = () => `<select class="sel" id="onc" style="max-width:100%;width:100%">${[1, 2, 3, 4].map(d => `<optgroup label="Série ${'ABCD'[d - 1]}">${onClubs.filter(c => c.d === d).map(c => `<option ${c.id === pick.id ? 'selected' : ''}>${c.n}</option>`).join('')}</optgroup>`).join('')}</select>`;
function onForm(code) {
  const j = code != null, s = onInfo();
  openModal(`${X()}<h3>${j ? 'Entrar na sala do amigo' : 'Criar sala'}</h3>${s && !s.over ? '<div class="msg err">Você já tem uma temporada online em andamento. Ao começar outra, ela será substituída.</div>' : ''}${j ? `<div class="lab">Código da sala</div><input type="text" id="onk" maxlength="6" autocapitalize="characters" autocomplete="off" value="${nwe(code)}" style="text-transform:uppercase;letter-spacing:4px;font-size:20px">` : ''}
  <div class="lab">Seu nome</div><input type="text" id="onn" maxlength="16" autocomplete="off" value="${nwe(pick.coach || '')}"><div class="lab">Seu clube</div>${onSel()}<div class="sp"></div><div id="onm"></div><button class="btn gold" style="width:100%" id="ongo" data-a="${j ? 'onjoingo' : 'onnewgo'}">${j ? 'Entrar e começar' : 'Criar sala'}</button><div class="mu" style="font-size:12px;margin-top:8px">Dificuldade normal e sem dinheiro extra, igual para os dois.</div>`);
}
async function onGo(fn, body, then) {
  const b = $('#ongo'), m = $('#onm'), say = t => { if ($('#onm')) $('#onm').innerHTML = `<div class="msg err">${t}</div>`; }, nk = $('#onn').value.replace(/[<>&"'`\\]/g, '').trim(); if (!nk) { say('Digite o seu nome.'); return; }
  b.disabled = true; m.innerHTML = '<div class="msg">Falando com o servidor…</div>'; try { const r = await onRpc(fn, Object.assign(body, { p_nick: nk, p_clube: $('#onc') ? $('#onc').value : '' })); then(r); } catch (e) { say(onMsg(e)); if ($('#ongo')) $('#ongo').disabled = false; }
}
function onLobby() {
  const l = onLob(); if (!l) return; const tx = 'Bora jogar uma temporada um contra o outro no Brassfut? Entra na minha sala: ' + l.codigo + '\n' + ONSITE + '?sala=' + l.codigo;
  openModal(`${X()}<h3>Sala criada</h3><div class="mu">Passe este código para o seu amigo:</div><div class="num" style="font-size:44px;letter-spacing:8px;text-align:center;font-weight:700;margin:10px 0" id="oncode">${nwe(l.codigo)}</div><div class="grid2"><a class="btn gold" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(tx)}">WhatsApp</a><button class="btn ghost" data-a="oncopy">Copiar convite</button></div><div class="msg" style="margin-top:10px">⏳ Esperando seu amigo entrar. A temporada começa sozinha.</div><button class="btn ghost sm" style="width:100%" data-a="oncancel">Cancelar sala</button>`);
  ONS.inv = tx; onLobT();
}
function onLobT() { clearTimeout(ONS.lob); ONS.lob = setTimeout(async () => { const l = onLob(); if (!l || G) return; try { const r = await onRpc('ts_ler', { p_token: l.token, p_desde: 0 }); if (G || !onLob()) return; if (r.sala.jogadores.length === 2) { onStart(l, r.sala); return; } } catch (e) { if (e.message === 'token_invalido') { try { localStorage.removeItem(ONLOB); } catch (z) { } render(); return; } } onLobT(); }, 2500); }
Object.assign(A, {
  onnew() { onForm(); }, onjoin() { onForm(''); }, onlobby() { onLobby(); }, onresume() { onResume(); }, onend() { onEndModal(); }, onres() { if (ONS.out) resultsModal(ONS.out); },
  onnewgo() { onGo('ts_criar', {}, r => { localStorage.setItem(ONLOB, JSON.stringify({ token: r.token, lugar: r.lugar, codigo: r.sala.codigo })); render(); onLobby(); }); },
  onjoingo() { const k = $('#onk').value.trim().toUpperCase(); if (k.length !== 6) { $('#onm').innerHTML = '<div class="msg err">O código tem 6 letras e números.</div>'; return; } onGo('ts_entrar', { p_codigo: k }, r => onStart(r, r.sala)); },
  oncopy() { nwCopy(ONS.inv); }, oncancel() { clearTimeout(ONS.lob); try { localStorage.removeItem(ONLOB); } catch (e) { } closeModal(); },
  onauto() { const o = G.on; onSend('auto', { rd: o.rd }, 'a' + o.rd); render(); },
  onquit() { openModal(`${X()}<h3>Sair de vez?</h3><div class="mu">A temporada some deste aparelho e ${onNk()} segue sozinho. Para só dar uma pausa, use <b>Voltar à tela inicial</b>.</div><div class="sp"></div><button class="btn red" style="width:100%" data-a="onquitgo">Sair de vez</button>`); },
  async onquitgo() { const o = G.on; clearTimeout(saveT); saveT = null; G = null; queue = []; try { localStorage.removeItem(ONKEY); localStorage.removeItem(ONINF); } catch (e) { } $('#modal').innerHTML = ''; render(); try { await onRpc('ts_enviar', { p_token: o.tok, p_tipo: 'sair', p_chave: 'sair', p_dados: {} }); } catch (e) { } }
});
{ const s = document.createElement('style'); s.textContent = '#onts{position:fixed;left:50%;top:12px;transform:translate(-50%,-140%);z-index:9999;width:max-content;max-width:min(92vw,460px);background:#10231a;color:#fff;border:1px solid var(--gold);border-radius:12px;padding:10px 14px;font-size:14px;box-shadow:0 8px 24px #0009;transition:transform .25s;pointer-events:none}#onts.on{transform:translate(-50%,0)}.onst{display:inline-block;font-size:12px;cursor:pointer;margin-top:2px;opacity:.9;white-space:nowrap}#app .onduel td,#modal .onduel td{padding:5px 4px;width:30%;text-align:center!important}#app .onduel td:nth-child(2),#modal .onduel td:nth-child(2){width:40%}.onsp{width:22px;height:22px;border-radius:50%;border:3px solid #fff3;border-top-color:var(--gold);animation:onsp 1s linear infinite;flex:none;margin:0 10px}@keyframes onsp{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.onsp{animation:none}#onts{transition:none}}'; document.head.appendChild(s); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && G && G.on) onKick(); });
if (!G) { render(); if (onLob()) onLobT(); const m = /[?&]sala=([A-Za-z0-9]{6})\b/.exec(location.search); if (m) { try { history.replaceState(null, '', location.pathname); } catch (e) { } if (!onLob()) onForm(m[1].toUpperCase()); } }

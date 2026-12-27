/* Gestão FC — temporada online com amigo.
   Dois ou três técnicos, um só campeonato, uma temporada depois da outra. Cada aparelho simula o mesmo mundo: o acaso sai da semente da sala, então os
   sorteios e resultados são iguais em todos. O servidor (Supabase, online/supabase-completo.sql) só guarda uma fila numerada de jogadas:
     op    mexida no elenco (contratar, vender, dispensar...). A ordem da fila decide: quem chegou primeiro leva o jogador.
     prop  proposta por um jogador de um amigo;  nao  recusa
     fim   "terminei esta rodada", com a escalação e, se jogou ao vivo, o placar;  auto  o amigo do lugar w sumiu e a rodada segue sem esperar
     lv    lance do confronto direto ao vivo (relógio, postura, trocas, escolhas), ver CONFRONTO DIRETO
     prox  "quero a próxima temporada", com contratos e caixa; com todos, o ano vira igual em cada aparelho (onYear)
     pede / mundo  se algum dia os mundos ficarem diferentes, quem entrou recebe o mundo de quem criou a sala (onBoss);  sair  desistência
   A rodada vira quando todos terminam. O estado fica em G.on, com uma posição por lugar (0 criou a sala, 1 e 2 entraram); no resto do jogo, hum(id) diz se o
   clube é de um dos técnicos. O tamanho da sala vai no texto do clube de quem criou ("Flamengo|200|3"); sem ele, a sala é de dois.
   O quarto campo com L ("Flamengo|200|3|L|") é o modo livre, com todas as competições na mesma temporada (livre.js). O quinto com E ("Palmeiras||3||E")
   diz que aquele técnico vai montar o elenco um por um antes de começar (elenco.js). Esta versão manda sempre os cinco campos: quem manda menos está desatualizado. */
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
const ONERR = { sala_nao_existe: 'Não achei essa sala. Confira o código.', sala_cheia: 'Essa sala já está completa.', clube_ocupado: 'Esse clube já foi escolhido nesta sala. Escolha outro.', muitas_salas: 'Muita gente criando sala agora. Tente de novo daqui a pouco.' };
const onMsg = e => ONERR[e.message] || (e.sv ? 'O servidor recusou o pedido (' + nwe(e.message) + ').' : 'Sem conexão com o servidor. Confira a internet e tente de novo.');

// ---------- acaso compartilhado ----------
// Dentro de keyed() o acaso é o do mundo (igual em todos os aparelhos); dentro de priv() volta a ser só deste aparelho.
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
  const f = simMatch; simMatch = onKey((h, a) => 'm' + G.ci + ':' + h.id + ':' + a.id, function (h, a, o) { const r = f(h, a, o); if (G.on) onCount(r); if (LVP && LVP.rs) LVP.rs.push(r); return r; });
  // só da sua tela: notícias, imprensa, moral, finanças, base, propostas
  userResult = onPriv(userResult); nwNow = onPriv(nwNow); nwAdd = onPriv(nwAdd); nwFlush = onPriv(nwFlush); nwTable = onPriv(nwTable); nwMatch = onPriv(nwMatch); nwUser = onPriv(nwUser); nwPortal = onPriv(nwPortal);
  nwKO = onPriv(nwKO); nwFinal = onPriv(nwFinal); nwGroups = onPriv(nwGroups); nwPreview = onPriv(nwPreview); nwAfter = onPriv(nwAfter); nwBack = onPriv(nwBack); nwLowPhase = onPriv(nwLowPhase); jrBuild = onPriv(jrBuild);
  marketTick = onPriv(marketTick); scTick = onPriv(scTick); scSeason = onPriv(scSeason); pressCheck = onPriv(pressCheck); jobExpire = onPriv(jobExpire); genYouth = onPriv(genYouth); chargeTrip = onPriv(chargeTrip); achCheck = onPriv(achCheck);
  nwSeasonEnd = onPriv(nwSeasonEnd); nwQual = onPriv(nwQual); nwRetire = onPriv(nwRetire); nwLowRel = onPriv(nwLowRel); computeAwards = onPriv(computeAwards);   // virada de ano
  sqAlert = onPriv(sqAlert); jurNewsD = onPriv(jurNewsD); jurNewsJ = onPriv(jurNewsJ); finPre = onPriv(finPre); finPost = onPriv(finPost); sedeNews = onPriv(sedeNews); regAnnounce = onPriv(regAnnounce); evNews = onPriv(evNews); }

// ---------- quem é quem ----------
// Lugar = posição em ids, nicks, done, px e gone. Os outros técnicos: onSl() dá os lugares, onOts() os clubes; onNi/onNm dão o nome pelo lugar e pelo clube.
const onJoin = (l, e) => l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + (e || ' e ') + l[l.length - 1], onGone = i => !!(G.on.gone && G.on.gone[i]);
const onSl = () => G.on.ids.map((_, i) => i).filter(i => i !== G.on.slot), onOts = () => onSl().map(i => G.on.ids[i]), onIsOt = id => id !== G.me && G.on.ids.includes(id);
const onNi = i => nwe(G.on.nicks[i]), onNm = id => onNi(G.on.ids.indexOf(id)), onNks = l => onJoin(l.map(onNi)), onTri = () => G.on.ids.length > 2, onTds = () => onTri() ? 'os três' : 'os dois';
const onLive = () => G.on.ids.map((_, i) => i).filter(i => !onGone(i)), onBoss = () => onLive()[0];   // onBoss: o lugar que manda o mundo certo e cria a próxima sala
const onPend = l => onSl().filter(i => !onGone(i) && !(l && l[i]));   // quem ainda falta (l = o.done ou o.px)
const onDuN = () => onTri() ? 'disputa' : 'duelo';
function onCoach(t) { const i = G.on.ids.indexOf(t.id); if (i >= 0) return G.on.nicks[i]; if (!t.cn) { const r = ambRng('cn' + t.id + G.on.seed); t.cn = FN[Math.floor(r() * FN.length)] + ' ' + LN[Math.floor(r() * LN.length)]; } return t.cn; }
const onAs = (id, f) => { const m = G.me; G.me = id; try { return f(); } finally { G.me = m; } };
const onClubs = (() => { const l = CLUBS.map((c, i) => ({ id: i + 1, n: c[0], d: c[6], r: c[5] })).concat(LOW.map((c, j) => ({ id: lowId(j), n: c[0], d: c[7], r: c[5] }))); return l.sort((a, b) => a.d - b.d || b.r - a.r); })();
function onCount(r) {   // campanha dos técnicos da sala (jogos oficiais) e os confrontos diretos
  const o = G.on, m = { d: ambDate(), h: r.h, a: r.a, hg: r.hg, ag: r.ag, pen: r.pen || null, k: NWQ.k };
  o.ids.forEach(id => { if (r.h !== id && r.a !== id) return; const s = o.sc[id], f = r.h === id ? r.hg : r.ag, c = r.h === id ? r.ag : r.hg; s.j++; s.gp += f; s.gc += c; s[f > c ? 'v' : f < c ? 'd' : 'e']++; o.lm[id] = m; });
  if (o.ids.includes(r.h) && o.ids.includes(r.a)) o.du.push(m);
}
const ONTN = { liga: 'Brasileirão', b: 'Série B', c: 'Série C', d: 'Série D', copa: 'Copa do Brasil', est: 'Estadual' }, onTl = id => (T(id).tl || []).filter(x => x[0] === G.year).map(x => ONTN[x[1]] || CONTN[x[1]] || x[1]);
const onPts = id => { const s = G.on.sc[id]; return s.v * 3 + s.e + onTl(id).length * 20; };
const onPos = id => { const t = T(id), l = standings(lkey(t)), i = l.indexOf(t); return i < 0 ? '—' : (i + 1) + 'º'; };

// Dinheiro inicial: quem cria a sala escolhe e ele vai junto do clube na sala ("Flamengo|200"); sem valor, cada clube começa com o seu normal.
// O terceiro campo é o número de jogadores ("Flamengo|200|3"). Quem entra numa sala de 3 manda o seu clube como "Palmeiras||3": é assim que o servidor sabe que a versão do jogo aceita 3.
const ONMX = 3, onSize = room => { const j = room.jogadores.find(x => x.lugar === 0), n = j ? +j.clube.split('|')[2] : 0; return n > 2 ? Math.min(ONMX, n) : 2; }, onLv = room => room.jogadores.some(x => x.lugar === 0 && x.clube.split('|')[3] === 'L'), onDr = j => j.clube.split('|')[4] === 'E', onClubN = j => j.clube.split('|')[0];
const ONMON = [0, 50, 100, 200, 500, 1000], onCaixa = room => { const j = room.jogadores.find(x => x.lugar === 0); return j ? injClean(j.clube.split('|')[1]) : 0; };
const onTxt = z => '|' + (z.cx || '') + '|' + (z.n || 2) + '|' + (z.fl ? 'L' : '') + '|' + (z.dr ? 'E' : '');   // o que vai junto do nome do clube
const onMonTx = v => v ? 'Todos começam com <b>' + money(v) + '</b> em caixa.' : 'Cada clube começa com o seu orçamento normal.';
// ---------- começo e retomada ----------
function onStart(L, room) {   // todos entraram: cada aparelho cria o mesmo mundo a partir da semente
  if (G) { save(true); G = null; }
  if ((onLv(room) || room.jogadores.some(onDr)) && room.jogadores.some(j => j.clube.split('|').length < 5)) { try { localStorage.removeItem(ONLOB); } catch (e) { } $('#modal').innerHTML = ''; render(); alert2('Alguém entrou com uma versão antiga do jogo, que não tem o modo livre nem a montagem do elenco. Atualizem todos os aparelhos e criem outra sala.'); return; }
  const js = room.jogadores.slice().sort((a, b) => a.lugar - b.lugar), ids = js.map(j => onClubs.find(c => c.n === j.clube.split('|')[0]).id), cx = onCaixa(room);
  ONB = { code: room.codigo, tok: L.token, slot: L.lugar, ids, nicks: js.map(j => j.nick), seed: +room.semente, seq: 0, rd: 0, done: ids.map(() => null), out: [], props: [], last: {}, lm: {}, sc: {}, du: [], ops: [], h: '', hs: {}, wn: 1, pn: 1e6 * (L.lugar + 1) + 1, log: [] }; if (onLv(room)) ONB.fl = 1; if (js.some(onDr)) { ONB.dr = js.map(j => onDr(j) ? 1 : 0); ONB.dp = js.map(() => []); }
  ids.forEach(id => { ONB.sc[id] = { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }; });
  Math.random = lvRng(+room.semente); ONW = true;
  try { newGame(ids[L.lugar], js[L.lugar].nick, 1); if (cx) ids.forEach(id => { T(id).money = cx; }); onSide(false); } finally { Math.random = ONR; ONW = false; ONB = null; }
  G.on.lc = ids.map(onCard1); G.sack = 0; G.ycfg = { auto: 1 }; xt().auto = 1; G.on.h = onSum().h;
  try { localStorage.removeItem(ONLOB); } catch (e) { } save(true); onInf(); queue = []; lastPage = null; ONS.q = []; ONS.room = room; $('#modal').innerHTML = ''; render(); onKick();
  openModal(`${X()}<h3>${flOn() ? '🔥 Começou o modo livre!' : '👥 Começou a temporada!'}</h3><div class="msg ok">Você comanda o <b>${me().name}</b>. ${onSl().map(i => `${onNi(i)} comanda o <b>${T(G.on.ids[i]).name}</b>.`).join(' ')} ${onMonTx(cx)}</div><div class="mu" style="font-size:14px">${flOn() ? `• O seu clube está em <b>${flNum()} competições</b> nesta temporada. A lista fica em Início › ${onTri() ? 'Disputa' : 'Duelo'}.<br>• É no máximo um jogo por dia, e o elenco descansa mais rápido.<br>• Não quer jogar todos? Toque em ⏩ para simular só um jogo ou vários de uma vez.<br>` : ''}• O mercado é um só: quem contratar primeiro leva.<br>• A rodada vira quando ${onTds()} terminam o jogo do dia.<br>• Para levar um jogador de um amigo, mande uma proposta: ele aceita ou recusa.<br>• No confronto direto os dois técnicos jogam a mesma partida ao vivo: cada um comanda o seu time.${onTri() ? ' Quem está de fora acompanha o placar.' : ''}</div><div class="sp"></div><button class="btn gold" style="width:100%" data-a="${elOpen() ? 'elgo' : 'close'}">${elOpen() ? 'Montar meu elenco' : 'Bora!'}</button>`);
}
function onInf() { try { localStorage.setItem(ONINF, JSON.stringify({ c: me().name, o: onJoin(onSl().map(i => G.on.nicks[i])), ocs: onOts().map(id => T(id).name), code: G.on.code, d: G.date, over: G.on.over || 0 })); } catch (e) { } }
const onInfo = () => { try { return localStorage.getItem(ONKEY) || SVDB.raw.on ? JSON.parse(localStorage.getItem(ONINF)) || {} : null; } catch (e) { return null; } };
const onLob = () => { try { return JSON.parse(localStorage.getItem(ONLOB)); } catch (e) { return null; } };
function onResume() {
  if (G) save(true); clearTimeout(saveT); saveT = null; const k = SKEY; let ok = false; SKEY = ONKEY; try { ok = load(); } finally { SKEY = k; }
  if (!ok || !G.on) { G = null; render(); alert2('Não foi possível abrir a temporada online.'); return; }
  queue = []; lastPage = null; ONS.q = []; ONS.room = null; ONS.skip = 0; ONS.px = 0; render(); onKick();
}

// ---------- fila de jogadas ----------
const onRnd = () => ONR().toString(36).slice(2, 10) + ONR().toString(36).slice(2, 8);
function onSend(t, d, k) { k = k || onRnd(); G.on.out.push({ t, k, d }); save(); onKick(); return k; }
function onKick(ms) { clearTimeout(ONS.t); ONS.t = setTimeout(onLoop, ms || 0); }
async function onLoop() {
  if (!G || !G.on) return; if (ONS.busy) { ONS.again = 1; return; } ONS.again = 0; const g = G, o = G.on, tok = o.tok, off = () => G !== g || o.tok !== tok; ONS.busy = 1; let more = false, dead = false; const e0 = ONS.err, a0 = onAways();
  try {
    if (o.over && !ONS.px) { const r = await onRpc('ts_ler', { p_token: tok, p_desde: Math.max(0, onSq() - 40) }); if (off()) return; ONS.px = 1; onIn(r).forEach(x => { if (x.t === 'prox' && x.s <= o.seq) onPx(x); }); if (o.vira) { delete o.vira; onTroca(); save(true); if (off()) return; } }   // pedido que chegou quando este aparelho tinha uma versão sem próxima temporada
    while (o.out.length) { const x = o.out[0]; await onRpc('ts_enviar', { p_token: tok, p_tipo: x.t, p_chave: x.k, p_dados: x.d }); if (off()) return; o.out.shift(); save(); }
    const from = (ONS.q.length ? ONS.q[ONS.q.length - 1].s : o.seq) - (o.sb || 0), r = await onRpc('ts_ler', { p_token: tok, p_desde: from }); if (off()) return;
    ONS.room = r.sala; ONS.err = 0; ONS.q.push(...onIn(r)); await onNova(off); if (off()) return; more = r.jogadas.length >= 40; ONS.fresh = 1;
  } catch (e) { if (off()) return; ONS.err = 1; if (e.message === 'token_invalido') { dead = true; ONS.err = 2; } else if (e.sv && o.out.length) { NWERR.push('sala: ' + e.message); const x = o.out.shift(); onDone(x.k, { st: 'err', msg: onMsg(e) }); } }
  finally { ONS.busy = 0; if (G === g && o.tok !== tok) onKick(); }
  if (more || ONS.again) { onKick(); if (more) return; }
  try { onDrain(); } catch (e) { NWERR.push('sala: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  if (e0 !== ONS.err || a0 !== onAways()) onDraw(); if (o.duel && G === g) try { ddWatch(); } catch (e) { NWERR.push('confronto dos amigos: ' + e.message); }
  if (!dead && G === g) onKick(ONS.again || o.out.length && !ONS.err ? 0 : document.hidden ? 20000 : o.duel && !ONS.err ? 800 : ONS.err ? 6000 : o.over ? o.px ? 2500 : 8000 : o.done[o.slot] ? 1200 : 4000);
}
// ---------- troca de sala ----------
// O servidor guarda até 6000 jogadas por sala. Para a disputa não ter fim, quando a sala enche os técnicos combinam outra por dentro da fila:
// onBoss() cria ('sala' com o código), os outros entram e confirmam ('salaok'). A mudança acontece na virada do ano, no mesmo ponto da
// fila para todos. o.nx = sala combinada {c: código, n: tamanho, tok, sl: meu lugar nela, mp, ok}; o.sb = jogadas das salas anteriores (o.seq
// continua contando dali); o.mp = [lugar no servidor] -> lugar na disputa, porque a ordem de entrada pode mudar (o.lg é a forma antiga, só para dois).
const ONTROCA = () => flOn() ? 400 : 2500, onSq = () => G.on.seq - (G.on.sb || 0);
const onSlot = l => { const o = G.on; return o.mp ? o.mp[l] == null ? l : o.mp[l] : o.lg == null ? l : l === o.lg ? o.slot : 1 - o.slot; };
const onIn = r => { const b = G.on.sb || 0; return r.jogadas.map(x => Object.assign(x, { s: x.s + b, l: onSlot(x.l) })); };
const onBase = i => onClubs.find(c => c.id === G.on.ids[i]).n;
async function onNova(off) {   // combina a próxima sala, só perto do fim da temporada (sala parada por 60 dias é apagada)
  const o = G.on, x = o.nx, lv = onLive(), boss = lv[0] === o.slot, lone = lv.length < 2;
  if (x && x.tok) { const k = x.c + (o.over ? 1 : 0); if (boss && !x.ok && ONS.nxs !== k) { ONS.nxs = k; onSend('sala', { c: x.c, n: x.n }); } return; }   // repete o convite: o amigo pode ter recebido numa versão antiga
  if (!(x || onSq() > ONTROCA() && ONS.err !== 2 && (o.over || +G.date.slice(5, 7) >= 11))) return;
  try {
    if (!x && boss) {
      const n = lv.length, r = await onRpc('ts_criar', { p_nick: o.nicks[o.slot], p_clube: onBase(o.slot) + onTxt({ cx: 0, n, fl: o.fl }) }); if (off()) return; o.nx = { c: r.sala.codigo, tok: r.token, n, sl: 0, mp: { 0: o.slot } };
      if (lone) { o.nx.ok = 1; save(true); if (ONS.em && ONS.em.isConnected) onEndModal(); } else { ONS.nxs = o.nx.c + (o.over ? 1 : 0); onSend('sala', { c: o.nx.c, n }); save(true); }
    } else if (x && !boss) { const r = await onRpc('ts_entrar', { p_codigo: x.c, p_nick: o.nicks[o.slot], p_clube: onBase(o.slot) + onTxt({ n: x.n }) }); if (off()) return; x.tok = r.token; x.sl = r.lugar; onSend('salaok', { c: x.c, l: x.sl }); save(true); }
  } catch (e) { if (!off() && x && (e.message === 'sala_cheia' || e.message === 'sala_nao_existe')) { o.nx = null; onSend('salano', { c: x.c }); } }   // a entrada se perdeu no caminho: pede outra sala
}
function onTroca() {   // na virada do ano: passa para a sala combinada
  const o = G.on, x = o.nx; if (!x || !x.ok || !x.tok) return; const mp = Object.assign(x.lg != null ? { 0: o.slot } : { 0: onBoss() }, x.mp); o.tok = x.tok; o.code = x.c; o.sb = o.seq; o.mp = []; Object.keys(mp).forEach(l => { o.mp[l] = mp[l]; }); delete o.lg; o.nx = null;
  o.out = o.out.filter(z => !['pede', 'mundo', 'prox', 'fim', 'auto', 'sala', 'salaok', 'salano'].includes(z.t)); ONS.q = []; ONS.again = 1; if (o.ask) { o.ask = 0; onAsk(); }
}
function onDrain() {
  if (LVS) return; let ch = false, lv = true; const o = G.on, d0 = o.duel;
  while (ONS.q.length && !LVS) { const r = ONS.q.shift(); if (r.s <= o.seq) continue; if (r.t !== 'lv') lv = false; try { onApply(r); } catch (e) { NWERR.push('jogada ' + r.t + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } o.seq = r.s; if (o.vira) { delete o.vira; onTroca(); save(true); } ch = true; }
  if (!ONS.fresh) return;
  if (ch) { save(); onInf(); }
  if (elOpen()) { if (ch) onDraw(); return; }   // montando o elenco: a primeira rodada espera
  if (!o.over && !o.done[o.slot] && !onMine()) { onReady(null); ch = true; }   // dia sem jogo do seu clube: não faz o amigo esperar
  else if (ONS.sim && onSimGo()) ch = true;
  if (ch && !(lv && d0 && o.duel === d0 && !ddMy())) onDraw();   // de fora do confronto, cada lance só atualiza o placar (ddWatch)
  if (ddMy() && (!DV || DV.D !== o.duel || !ddEl())) ddOpen();   // a tela pode ter ficado presa no confronto anterior
}
function onDraw() { const a = document.activeElement; if (!G || !G.on || LVS || (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && a.closest('#app'))) return; render(); }
const onMine = () => { const ev = G.cal[G.ci]; return ev ? userMatchOf(ev) : null; };
const onDone = (k, r) => { const f = ONS.pend[k]; if (f) { delete ONS.pend[k]; f(r); } };
const onLonge = i => { const j = ONS.room && ONS.room.jogadores.find(x => onSlot(x.lugar) === i); return j ? j.longe : 0; };   // segundos sem sinal de quem está no lugar i
const onAway = i => onLonge(i) > ONFAR, onAways = () => onSl().map(i => +onAway(i)).join(''), onFar = l => l.length > 0 && l.every(onAway);

function onApply(r) {
  const o = G.on, mine = r.l === o.slot, d = r.d;
  if (r.t === 'op') { if (d.f === 'pega') elOn(r, mine, d); else onOp(r, mine, d); return; }
  if (r.t === 'prop') {
    const p = P(d.pid), own = d.to || o.ids.find((id, i) => i !== r.l); if (!p || p.club !== own || p.loan) { if (mine) onDone(r.k, { st: 'err', msg: 'O jogador não está mais disponível.' }); return; }
    if (mine) { o.props = o.props.filter(x => x.pid !== d.pid); o.props.push({ pid: d.pid, fee: d.fee, rd: o.rd }); onDone(r.k, { st: 'ok', msg: 'Proposta de ' + money(d.fee) + ' enviada para ' + onNm(own) + '. Você será avisado da resposta.' }); }
    else if (own === G.me) { G.offers = G.offers.filter(x => !(x.on && x.pid === d.pid && x.club === o.ids[r.l])); G.offers.push({ id: 9e6 + r.s, pid: d.pid, club: o.ids[r.l], fee: d.fee, exp: 1e9, on: 1, rd: o.rd }); const m = onNi(r.l) + ' oferece ' + money(d.fee) + ' por ' + p.name; pushNews(m + '. Responda em Elenco › Propostas.', 'market'); onToast('📨 ' + m); }
    return;
  }
  if (r.t === 'nao') { const p = P(d.pid); if (mine) G.offers = G.offers.filter(x => !(x.on && x.pid === d.pid && (!d.c || x.club === d.c))); else if ((!d.c || d.c === G.me) && o.props.some(x => x.pid === d.pid)) { o.props = o.props.filter(x => x.pid !== d.pid); onToast('✋ ' + onNi(r.l) + ' recusou a proposta por ' + (p ? p.name : 'um jogador')); pushNews(o.nicks[r.l] + ' recusou a sua proposta por ' + (p ? p.name : 'um jogador') + '.', 'market'); } return; }
  if (r.t === 'fim' || r.t === 'auto') {
    o.fs = r.s;
    const w = r.t === 'auto' ? d.w == null ? 1 - r.l : d.w : r.l; if (r.t === 'auto' && w === onBoss()) o.ax = d.rd; if (d.rd !== o.rd && r.t === 'fim' && r.l === onBoss() && !mine && !o.over && o.ax !== d.rd) onAsk();   // rodada diferente de quem criou: pede o mundo certo
    if (d.rd !== o.rd || o.done[w] || o.over) return;
    if (r.t === 'fim' && !mine) { onVer(r); if (d.h && d.h !== o.h) { NWERR.push('mundo diferente na rodada ' + o.rd); o.df = (o.df || 0) + 1; if (r.l === onBoss()) onAsk(); } }
    o.done[w] = r.t === 'auto' ? { auto: 1 } : { pl: d.pl || null, card: d.card, cv: d.cv }; if (d.card) { o.lc = o.lc || []; o.lc[w] = d.card; } if (r.t === 'auto' && w === o.slot) o.miss = 1;
    if (o.ids.every((_, i) => o.done[i])) onAll(); return;
  }
  if (r.t === 'lv') { o.ops.push(r.s); ddStep(r); return; }
  if (r.t === 'prox') { onPx(r); return; }
  if (r.t === 'sala') { if (!mine) { if (!o.nx || o.nx.c !== d.c) o.nx = { c: d.c, n: d.n || 2, mp: { 0: r.l } }; else if (o.nx.tok && !o.nx.ok) onSend('salaok', { c: d.c, l: o.nx.sl == null ? 1 : o.nx.sl }); } return; }
  if (r.t === 'salaok') { const x = o.nx; if (x && x.c === d.c) { x.mp = x.mp || {}; x.mp[d.l == null ? 1 : d.l] = r.l; const l = Object.values(x.mp); if (onLive().every(i => i === onBoss() || l.includes(i))) x.ok = 1; } if (ONS.em && ONS.em.isConnected) onEndModal(); return; }
  if (r.t === 'salano') { if (o.nx && o.nx.c === d.c) o.nx = null; return; }
  if (r.t === 'pede') { if (o.slot === onBoss()) onSend('mundo', { at: r.s, rd: o.rd, w: onWorld(), dl: o.duel || null, dn: o.done }); return; }
  if (r.t === 'mundo') { if (!mine && o.ask && d.w) { o.ask = 0; if (o.fs > d.at || (d.rd !== o.rd && !d.dn) || o.ops.some(s => s > d.at && !(o.lvs || []).some(z => z.s === s))) setTimeout(() => { if (G && G.on === o) onAsk(); }, 3000); else { const rd = o.rd; onSet(d.w); if (d.rd !== rd) { onBack(d); return; } if (o.duel && d.dl) { const l = o.lvs; o.duel = d.dl; o.lvs = []; if (DV) ddShut(); l.filter(z => z.s > d.at).forEach(ddStep); } } } return; }
  if (r.t === 'sair') { if (onGone(r.l)) return; o.gone = o.gone || o.ids.map(() => 0); o.gone[r.l] = 1; if (o.nx && !o.nx.ok) o.nx = null; if (!mine) {
      const l = onPend(); onToast('👋 ' + onNi(r.l) + ' saiu da temporada. ' + (l.length ? 'Você e ' + onNks(l) + ' continuam.' : 'Você pode seguir sozinho.'));
      if (o.over) { if (o.px) { o.px[r.l] = { auto: 1 }; if (o.ids.every((_, i) => o.px[i])) { onYear(); return; } } if (ONS.em && ONS.em.isConnected) onEndModal(); }
      else if (o.duel) { const s = ddSide(o.duel, r.l); if (s >= 0) keyed('ddx' + o.rd, () => ddAuto(o.duel, s, 2)); } else if (!o.done[r.l]) { o.done[r.l] = { auto: 1 }; if (o.ids.every((_, i) => o.done[i])) onAll(); } } }
}
function onBack(d) {   // este aparelho estava em outra rodada: volta para a de quem mandou o mundo
  const o = G.on, l = o.lvs || []; if (DV) ddShut(); o.rd = d.rd; o.done = d.dn; o.duel = d.dl || null; o.lvs = []; if (!o.done[o.slot]) { o.sent = null; o.kx = (o.kx || 0) + 1; } o.out = o.out.filter(z => z.t !== 'fim' && z.t !== 'auto'); if (o.duel) l.filter(z => z.s > d.at).forEach(ddStep);
}
function onVer(r) { const o = G.on, c = o.cvl = o.cvl || {}; c[r.l] = r.d.cv !== onCv() ? 1 : 0; o.cvx = onSl().some(i => c[i] && !onGone(i)) ? 1 : 0; }   // o amigo está em outra versão do jogo?

// ---------- rodada ----------
const ONV = 13;   // aumentar quando este arquivo mudar as regras da sala
let ONCV = 0; const onCv = () => ONCV || (ONCV = onHash(ONV + [...document.scripts].filter(s => !s.src && s.text.length > 5e4).map(s => s.text).join('')));   // versão do jogo (todos precisam ter a mesma)
const ONTK = ['form', 'style', 'lineup', 'cap', 'youthLvl'];
function onCard1(id) { const t = T(id || G.me), c = { money: t.money, pop: t.pop, price: t.price }; ONTK.forEach(k => { c[k] = t[k]; }); c.pl = t.squad.map(P).map(p => [p.id, p.contract, p.wage, p.fg || 0, p.listed ? 1 : 0]); return c; }
function onReady(pl) {   // terminei esta rodada
  const o = G.on, ev = G.cal[G.ci]; if (!ev || o.over || o.sent === o.rd) return; o.sent = o.rd; onSend('fim', { rd: o.rd, h: o.h, cv: onCv(), pl, card: onCard1() }, 'f' + o.rd + (o.kx ? '.' + o.kx : ''));
}
function onPrep(ev, um) { try { abRecover(ev); if (um && abOn()) abApply(ev, um); } catch (e) { NWERR.push('escalação automática: ' + e.message); } }
function onWith(dn, f) {   // roda f com a escalação e a tática que cada um tinha no "terminei"; mudança feita depois fica para o próximo jogo
  const o = G.on, t = me(), now = {}, lc = o.lc || [], mc = dn[o.slot].card || lc[o.slot];
  for (const i of onSl()) { const oc = dn[i].card || lc[i], x = T(o.ids[i]); if (!oc) continue; ONTK.concat('money', 'pop', 'price').forEach(k => { x[k] = oc[k]; }); oc.pl.forEach(([id, c, w, f, l]) => { const p = P(id); if (p && p.club === x.id) { p.contract = c; p.wage = w; p.fg = f; p.listed = !!l; } }); }
  if (mc) { ONTK.forEach(k => { now[k] = t[k]; t[k] = mc[k]; }); mc.pl.forEach(z => { const p = P(z[0]); if (p && p.club === t.id) p.fg = z[3]; }); }   // o cansaço vale o do envio: ao reabrir o jogo, a fila é refeita sem passar pela tela
  try { return f(); } finally { if (mc) ONTK.forEach(k => { t[k] = now[k]; }); }
}
const onPvp = m => !!m && G.on.ids.includes(m.h) && G.on.ids.includes(m.a), onDuo = ev => G.on.ids.map(id => onAs(id, () => userMatchOf(ev))).find(onPvp);   // confronto entre dois técnicos da sala neste dia
function onAll() {   // todos terminaram: confronto direto é jogado ao vivo; nos outros dias a rodada vira
  const o = G.on, um = onDuo(G.cal[G.ci]), dv = new Set(o.done.map(d => d.cv).filter(Boolean)).size > 1;   // versões diferentes: decide pelo que está na fila, para todos os aparelhos fazerem a mesma coisa
  if (um && !dv) { let ok = false; try { ok = ddNew(um); } catch (e) { NWERR.push('confronto: ' + e.message); } if (ok) return; } onTurn();
}
function onTurn(dl) {   // o dia vale para todos; dl: placar do confronto direto que acabou de ser jogado
  const o = G.on, ev0 = G.cal[G.ci], dn = o.done, my = dn[o.slot], um = userMatchOf(ev0), live = !!(um && (my.pl || (dl && DV))); let out = null;
  onWith(dn, () => {
    o.done = o.ids.map((_, i) => onGone(i) ? { auto: 1 } : null); o.rd++; LVP = { st: 'final', pl: Object.assign({}, ...dn.map(d => d.pl), dl) }; { const k = dl && Object.keys(dl)[0], z = k && dl[k].pen; if (z) { const q = k.split(':'); LVP.pk = { h: +q[1], a: +q[2], p: z }; } }
    try { out = advance(); } finally { LVP = null; }
  });
  if (DV && dl) DV.out = out;
  o.props = o.props.filter(x => o.rd - x.rd < 6 && P(x.pid) && onIsOt(P(x.pid).club)); G.offers = G.offers.filter(x => !x.on || o.rd - x.rd < 6);
  const qk = ONS.qk; ONS.qk = 0; o.h = onSum().h; o.ops = []; const more = ONS.q.length > 3 || !!(ONS.sim && !(DV && dl));   // more: atrasado na fila ou simulando em sequência, sem telas
  if (o.over) { queue.push(onEndModal); }
  playDay(out, ev0, more, false); if (more) { queue = queue.filter(f => f === onEndModal); ONS.skip++; if (ONS.sim) onSimTx(ev0); if (o.over && ONS.q.length) return; if (!o.over) return; }
  const f = () => onRound(out, ev0);
  if (um && out.user && !live && !more && !o.miss && !qk) queue.unshift(() => liveMatch(out), f); else if (um) queue.unshift(f);
  else if (!o.over) { const l = onDay(ev0.date); if (l.length) onToast('⚽ ' + l.map(onRs).join('<br>')); }
  o.miss = 0; if (!document.querySelector('#modal .ov') && queue.length) nextModal(queue.shift());
}
const onRs = m => T(m.h).name + ' ' + m.hg + ' x ' + m.ag + ' ' + T(m.a).name + (m.pen ? ' (' + m.pen[0] + '-' + m.pen[1] + ' nos pênaltis)' : '') + (m.ko ? '<small style="display:block">' + koRs(m) + ' • passou: ' + T(m.ko.w ? m.a : m.h).name + '</small>' : '');
const onDay = d => [...new Set(G.on.ids.map(id => G.on.lm[id]).filter(m => m && m.d === d))];   // jogos dos técnicos neste dia, sem repetir o confronto direto
function onRound(out, ev0) {
  const o = G.on, day = onDay(ev0.date), du = day.some(m => onPvp(m) && (m.h === G.me || m.a === G.me)), who = id => id === G.me ? 'Você' : onNm(id), row = (id, l, h) => `<div class="rowb" style="cursor:default">${crest(T(id), 30)}<div class="g"><small>${l}</small><div>${h}</div></div></div>`;
  const ln = [G.me].concat(onOts()).map(id => { const m = o.lm[id]; if (!m || m.d !== ev0.date) return row(id, who(id), '<span class="mu">Não jogou hoje</span>'); if (onPvp(m)) return id === m.h ? row(id, du && !onTri() ? 'Placar final' : 'Confronto direto: ' + who(m.h) + ' x ' + who(m.a), `<b>${onRs(m)}</b>`) : ''; return row(id, who(id), `<b>${onRs(m)}</b>`); }).join('');
  openModal(`${X()}<h3>${du ? '⚔️ Confronto direto' : '👥 Rodada encerrada'}</h3><div class="mu">${fd(ev0.date)}</div>${ln}${onTable()}<div class="sp"></div><button class="btn ghost sm" style="width:100%" data-a="onres">Ver todos os resultados</button><div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`);
  ONS.out = out;
}
function onEnd() {   // fim da temporada: o ano só vira quando todos pedirem a próxima
  const o = G.on; o.over = 1; [[1, 'liga'], [2, 'b']].concat(flOn() ? LGS.map(l => [l, l]) : []).forEach(([d, k]) => { const c = standings(d)[0]; if (c && !(c.tl = c.tl || []).some(x => x[0] === G.year && x[1] === k)) c.tl.push([G.year, k]); });
}
const onTop = p => { const m = Math.max(...p); return p.map((v, i) => v === m ? i : -1).filter(i => i >= 0); };   // lugares com mais pontos (mais de um = empate)
const onWon = () => (G.on.hist || []).reduce((w, h) => { const t = onTop(h.p); if (t.length === 1) w[t[0]]++; return w; }, G.on.ids.map(() => 0));   // temporadas vencidas por lugar
const ONMAXS = 5000;   // sem a troca de sala combinada, perto de 6000 jogadas não dá para começar outra temporada
function onEndModal() {
  const o = G.on, tp = onTop(o.ids.map(onPts)), w = tp.length > 1 ? 0 : tp[0] === o.slot ? 1 : -1, y = G.year + 1, sent = o.px && o.px[o.slot] || o.out.some(x => x.t === 'prox'), pd = onPend(o.px), ot = onSl().filter(i => !onGone(i) && o.px && o.px[i]), gone = !onPend().length;
  const wt = w > 0 ? `🏆 Você venceu ${onTri() ? 'a disputa' : 'o duelo'}!` : w < 0 ? `${onNi(tp[0])} venceu ${onTri() ? 'a disputa' : 'o duelo'}` : !onTri() ? 'Duelo empatado!' : tp.length > 2 ? 'Os três empataram!' : 'Empate entre ' + onJoin(tp.map(i => i === o.slot ? 'você' : onNi(i)));
  const ct = me().squad.map(P).filter(p => p && !p.loan && p.contract <= 1 && p.age < 36);
  const nx = ONS.err === 2 ? '' : onSq() > ONMAXS && !(o.nx && o.nx.ok) ? `<div class="msg">Preparando a próxima temporada… ${gone ? 'Só um instante.' : `Para continuar, ${onNks(onPend())} ${onPend().length > 1 ? 'precisam' : 'precisa'} abrir o jogo com internet e na versão mais nova.`}</div>`
    : sent ? `<div class="msg ok">Você já pediu a temporada ${y}. ${pd.length ? `Esperando ${onNks(pd)}.` : 'Virando o ano…'}</div>${onFar(pd) ? `<button class="btn gold" style="width:100%" data-a="onnexta">⏩ Seguir sem esperar</button><div class="sp"></div>` : ''}`
    : `${ot.length ? `<div class="msg ok">${onNks(ot)} já ${ot.length > 1 ? 'querem' : 'quer'} jogar ${y}. ${pd.length ? 'Faltam você e ' + onNks(pd) + '.' : 'Só falta você!'}</div>` : ''}${ct.length ? `<div class="msg err">${ct.length === 1 ? '1 jogador seu fica' : ct.length + ' jogadores seus ficam'} sem contrato na virada. <button class="btn ghost sm" style="width:100%;margin-top:8px" data-a="onct">✍️ Ver e renovar</button></div>` : ''}<button class="btn gold" style="width:100%" data-a="onnext">▶ Jogar a temporada ${y}</button><div class="mu" style="font-size:12px;margin:6px 0 10px;text-align:center">Mesmos clubes, elencos, dinheiro e histórico. Começa quando ${onTds()} tocarem aqui.</div>`;
  openModal(`${X()}<h3 class="gold">🏁 Fim da temporada ${G.year}</h3><div class="msg ${w > 0 ? 'ok' : w < 0 ? 'err' : ''}" style="font-size:17px;text-align:center"><b>${wt}</b></div>${onTable()}<div class="sp"></div>${nx}<button class="btn ghost" style="width:100%" data-a="close">Ver a temporada</button>`); ONS.em = $('#modal').firstChild;
}
// ---------- próxima temporada ----------
function onPx(r) {   // alguém pediu a próxima temporada (d.a: pediu também pelo amigo do lugar d.w, que está offline)
  const o = G.on, d = r.d; if (!o.over || d.y !== G.year) return; const w = !d.a ? r.l : d.w == null ? 1 - r.l : d.w; o.px = o.px || o.ids.map(() => null); if (o.px[w]) return;
  o.px[w] = d.a ? { auto: 1 } : { card: d.card }; if (!d.a && w !== o.slot) onVer(r);
  if (o.gone) o.gone.forEach((g, i) => { if (g && !o.px[i]) o.px[i] = { auto: 1 }; });
  if (o.ids.every((_, i) => o.px[i])) { onYear(); return; }
  if (w !== o.slot) { ONS.nxs = 0; if (!d.a) onToast('📅 ' + onNi(w) + ' quer jogar a temporada ' + (G.year + 1)); } if (ONS.em && ONS.em.isConnected) onEndModal();
}
function onYear() {   // vira o ano: mesma conta em todos os aparelhos, com os contratos que cada um mandou
  const o = G.on, y = G.year; o.hist = (o.hist || []).concat({ y, p: o.ids.map(onPts), v: o.ids.map(id => o.sc[id].v), tl: o.ids.map(onTl), ps: o.ids.map(id => onPos(id) + ' ' + 'ABCD'[T(id).div - 1]) });
  o.ids.forEach((id, i) => { const c = o.px[i].card || (o.lc || [])[i]; if (!c) return; if (id !== G.me) ['money', 'pop', 'price'].concat(ONTK).forEach(k => { T(id)[k] = c[k]; }); c.pl.forEach(([q, ct, wg]) => { const p = P(q); if (p && p.club === id) { p.contract = ct; p.wage = wg; } }); });
  keyed('ano' + y, endSeason);
  o.vira = 1; o.over = 0; o.px = null; o.sent = null; o.props = []; o.ops = []; o.du = []; o.lm = {}; o.lvs = []; G.offers = []; G.sack = 0; G.jobNew = false; ONS.px = 0;
  o.ids.forEach(id => { o.sc[id] = { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }; }); o.done = o.ids.map((_, i) => onGone(i) ? { auto: 1 } : null); o.lc = o.ids.map(onCard1); o.h = onSum().h;
  G.drawSeen = G.year; lastPage = null; save(true); onInf(); $('#modal').innerHTML = ''; queue = [onYearModal]; render(); nextModal(summaryModal);
}
function onYearModal() {
  if (!(G.on.hist || []).length) return; const sr = id => `<b>${T(id).name}</b> (Série ${'ABCD'[T(id).div - 1]})`;
  openModal(`${X()}<h3 class="gold">📅 Temporada ${G.year}</h3><div class="mu">Você segue no ${onJoin([sr(G.me)].concat(onSl().map(i => onNi(i) + ' no ' + sr(G.on.ids[i]))))}.</div>${onHist()}<div class="sp"></div><button class="btn gold" style="width:100%" data-a="close">Bora!</button>`);
}
function onHist() {   // placar geral e temporadas já jogadas
  const o = G.on, w = onWon(), l = [o.slot].concat(onSl()), nm = i => i === o.slot ? 'Você' : onNi(i);
  return `<div style="text-align:center;margin:10px 0"><div class="num" style="font-size:30px;font-weight:700">${l.map(i => w[i]).join(' x ')}</div><small class="mu">temporadas vencidas, ${['você'].concat(onSl().map(onNi)).join(' x ')}</small></div>` + o.hist.slice().reverse().map(h => `<div class="rowb" style="cursor:default"><div class="g"><b>${h.y}: ${l.map(i => h.p[i]).join(' x ')}</b> <small>pontos ${onTri() ? 'da disputa' : 'do duelo'}</small>${l.map(i => `<div><small>${nm(i)}: ${h.ps[i]}${h.tl[i].length ? ' • 🏆 ' + h.tl[i].join(', ') : ''}</small></div>`).join('')}</div></div>`).join('');
}
function onCtList() {   // contratos que acabam na virada
  const l = me().squad.map(P).filter(p => p && !p.loan && p.contract <= 1 && p.age < 36).sort((a, b) => b.ovr - a.ovr);
  openModal(`${X()}<h3>Contratos acabando</h3><div class="mu">Quem não renovar sai do clube quando a temporada ${G.year + 1} começar.</div>${l.map(p => `<div class="rowb" data-a="renewui" data-id="${p.id}"><div class="g"><b>${p.name}</b> <small>${p.pos} • ${p.age} anos</small></div>${ov(p.ovr)}<span class="btn sm">✍️ Renovar</span></div>`).join('') || '<div class="msg ok">Tudo certo: ninguém fica sem contrato.</div>'}<div class="sp"></div><button class="btn ghost" style="width:100%" data-a="onend">Voltar</button>`);
}

// ---------- CONFRONTO DIRETO: dois técnicos na mesma partida (com três na sala, o terceiro acompanha o placar) ----------
// A partida é uma conta que só depende da fila da sala: cada jogada 'lv' (três minutos de relógio, postura, troca, escolha...) muda o estado D
// (G.on.duel) do mesmo jeito em todos os aparelhos, com o acaso da semente. Por isso qualquer um pode tocar o relógio, e se um cair o outro segue.
// Lados: 0 mandante, 1 visitante. D.au[lado]: 0 comandado, 1 automático porque caiu, 2 automático por escolha. A tela (DV) só passa o filme.
let DV = null; const DLB = 3, DLAWAY = 14, DLQ = { face: 'dface', cont: 'dcont', cn: 'dcn', pen: 'dpen' };
const ddMy = () => !!(G.on.duel && G.on.duel.ids.includes(G.me));   // sou um dos dois técnicos do confronto?
const ddSide = (D, slot) => D.ids.indexOf(G.on.ids[slot]), ddTm = (D, s) => Object.assign({}, T(D.ids[s]), { form: D.fm[s], style: D.sty[s] }), ddOff = (D, s) => !!(D.au[s] || D.sk);
const ddSend = (d, k) => { if (G.on.duel) onSend('lv', Object.assign({ rd: G.on.duel.rd }, d), k && 'd' + G.on.duel.rd + k); };
function ddNew(um) {   // ensaia o dia numa cópia para saber as condições do jogo (clima, público, escalações)
  const o = G.on, g0 = G, cx = [], rs = [], keep = [XQ, FINQ, NTQ, NWERR, nwq].map(l => [l, l.slice()]), q0 = queue.slice(), fin0 = Object.assign({}, FIN), key = 'c:' + um.h + ':' + um.a; let r = null, fi = '', lm = null;
  onWith(o.done, () => { try { G = typeof structuredClone === 'function' ? structuredClone(g0) : JSON.parse(JSON.stringify(g0)); r = lvSim(() => advance(), 1, { st: 'probe', cx, rs }); lm = G.on.lm[um.h]; fi = FINQ.some(z => z.user) ? '🏆 FINAL' : FIN.liga ? '🔥 RODADA DECISIVA' : ''; }
    finally { G = g0; keep.forEach(([l, c]) => { l.length = 0; l.push(...c); }); queue = q0; Object.keys(FIN).forEach(k => delete FIN[k]); Object.assign(FIN, fin0); } });
  const c = cx.find(x => x.key === key), z = rs.find(x => x.h === um.h && x.a === um.a); let u = r && r.user;
  if (!u || u.res !== z) { let rd = ''; try { rd = evInfo(G.cal[G.ci]).st || ''; } catch (e) { } u = z && lm ? { res: Object.assign({}, z, { ko: lm.ko }), m: { comp: um.comp, round: rd } } : null; }   // de fora do confronto: o jogo não é o "seu", mas a conta é a mesma
  if (!c || !u) return false; const en = {}, ids = [um.h, um.a];
  c.hl.concat(c.al).forEach(id => { if (id != null) en[id] = 100 - (P(id).fg || 0) * .3; });
  o.lvs = []; o.duel = JSON.parse(JSON.stringify({ rd: o.rd, key, ids, nk: ids.map(id => o.nicks[o.ids.indexOf(id)]), c: { hl: c.hl, al: c.al, opt: c.opt, amb: c.amb, isV: c.isV }, wx: u.res.wx, pub: u.res.pub, ar: u.res.arena ? u.res.arena + ' • local neutro' : T(um.h).arena, comp: u.m.comp, rdn: typeof u.m.round === 'number' ? 'Rodada ' + u.m.round : u.m.round || '', fi, cup: c.opt && c.opt.cup ? 1 : 0, ko: u.res.ko ? { l: u.res.ko.l, f: u.res.ko.f, x: u.res.ko.x } : null,
    fm: [c.h.form || '4-4-2', c.a.form || '4-4-2'], sty: [c.h.style || 'eq', c.a.style || 'eq'], lu: [c.hl, c.al], en, ment: [0, 0], call: [null, null], cd: [0, 0], tk: [0, 0], talk: ['', ''], subs: [5, 5], gone: [{}, {}], yel: {}, sb: [], ev: [], sc: [0, 0], st: { sh: [0, 0], on: [0, 0], f: [0, 0], ps: 0, n: 0 },
    min: 0, ph: 'play', b: 0, n: 0, Q: [], ask: null, aq: 0, nq: 0, lq: -9, go: [0, 0], au: ids.map(id => o.done[o.ids.indexOf(id)].auto ? 1 : 0), sk: 0, log: [] }));
  ddLog(o.duel, 0, '⚔️ ' + o.duel.nk.map(nwe).join(' x ') + ': os dois técnicos estão em campo.'); if (o.duel.ko) ddLog(o.duel, 0, koLog(o.duel.ko, ids.map(id => T(id).name))); return true;
}
function ddStep(r) {   // aplica uma jogada da fila
  const o = G.on, D = o.duel, d = r.d; if (!D || d.rd !== D.rd || D.ph === 'end') return; (o.lvs = o.lvs || []).push({ s: r.s, l: r.l, d });
  keyed('dl' + D.rd + ':' + D.n++, () => ddDo(D, ddSide(D, r.l), d)); if (D.ph === 'end') ddEnd(D); else if (DV) ddPan();
}
const ddF = f => { if (DV) DV.F.push(f); }, ddE = e => { if (DV) DV.F.push({ e: Object.assign({}, e) }); };
function ddLog(D, m, h, q) { const x = `<div><b>${m}'</b>${h}</div>`; D.log.unshift(x); if (D.log.length > 90) D.log.length = 90; if (q === 1) ddF({ l: x }); else if (q !== 2 && DV) ddPut(x); }   // q: 1 espera a vez no filme; 2 o filme já conta
function ddDo(D, s, d) {
  if (s < 0 && !['t', 'au', 'to', 'hto'].includes(d.a)) return;   // quem está de fora só toca o relógio
  const nk = nwe(D.nk[s]), mm = Math.max(1, D.min), say = h => { ddLog(D, D.min, h); if (DV && s !== DV.my) ddFlash(h); };
  if (d.a === 't') { if (d.n !== D.b || D.ph !== 'play') return; D.b++; if (d.all && D.au[1 - s]) { D.sk = 1; ddRun(D, 400); } else ddRun(D, DLB); return; }
  if (d.a === 'au') { if (d.v) ddAuto(D, ddSide(D, d.w), d.v); else if (d.w === G.on.ids.indexOf(D.ids[s]) && D.au[s]) { D.au[s] = 0; say(`🎮 ${nk} voltou ao comando`); } return; }
  if (d.a === 'to') { if (D.ph === 'ask' && D.ask.id === d.i) { if (d.all && D.au[1 - s]) D.sk = 1; ddSolve(D); } return; }
  if (d.a === 'hto') { if (D.ph === 'ht') ddGo(D, 0, 1); return; }
  if (d.a === 'an') { if (D.ph !== 'ask' || D.ask.id !== d.i || D.ask.an[s] != null || !(d.v >= 0 && d.v < 3)) return; D.ask.an[s] = d.v; if (D.ask.an[0] != null && D.ask.an[1] != null) ddSolve(D); return; }
  if (d.a === 'go') { if (D.ph === 'ht') ddGo(D, s); return; }
  if (D.au[s]) return;
  if (d.a === 'm') { if (!LV_MENT[d.v] || D.ment[s] === d.v) return; D.ment[s] = d.v; say(`📋 ${nk}: ${LV_MENT[d.v][0].replace(/^\S+ /, '').toLowerCase()}`); }
  else if (d.a === 's') { if (!STY[d.v] || D.sty[s] === d.v) return; D.sty[s] = d.v; say(`📋 ${nk} muda o estilo: ${STY[d.v][0].toLowerCase()}`); }
  else if (d.a === 'c') { if (!LV_CALL[d.i] || D.cd[s] > 0) return; D.call[s] = { i: d.i, to: D.min + LV_DUR }; D.cd[s] = LV_CD; say(`🗣️ ${nk} ${LV_CALL[d.i][4]}`); }
  else if (d.a === 'tk') { const t = LV_TALK[d.i]; if (D.ph !== 'ht' || !t || D.talk[s]) return; const x = D.sc[s] - D.sc[1 - s], v = t[1][x < 0 ? 0 : x > 0 ? 2 : 1]; D.tk[s] += v; D.talk[s] = v > 0 ? t[2] : t[3]; }
  else if (d.a === 'sub') { const p = P(d.id); if (!D.subs[s] || !p || D.lu[s][d.i] === undefined || (D.lu[s][d.i] == null && D.gone[s][d.i] !== 'i') || !ddBench(D, s, d.i).includes(p)) return; ddSub(D, s, d.i, p, say, mm); }
}
function ddAuto(D, s, v) { if (D.au[s] >= v) return; const was = D.au[s]; D.au[s] = v; if (!was) { const h = v === 2 ? `🤖 ${nwe(D.nk[s])} deixou o time no automático` : `📡 ${nwe(D.nk[s])} caiu: o time segue no automático`; ddLog(D, D.min, h); if (DV && s !== DV.my) ddFlash(h); }
  Object.keys(D.gone[s]).forEach(i => { if (D.gone[s][i] === 'i') ddAiSub(D, s, true); }); if (D.ph === 'ask') { if (D.ask.an[s] == null) D.ask.an[s] = R.rnd(0, 2); if (D.ask.an[1 - s] != null) ddSolve(D); } else if (D.ph === 'ht') ddGo(D, s); }
function ddGo(D, s, all) { D.go[s] = 1; if (all || ddOff(D, 0)) D.go[0] = 1; if (all || ddOff(D, 1)) D.go[1] = 1; if (D.go[0] && D.go[1]) { D.ph = 'play'; ddF({ h2: 1 }); ddLog(D, 46, '▶ Começa o 2º tempo', 1); } }
const ddEm = D => id => { const e = D.en[id] == null ? 100 : D.en[id]; return e >= 66 ? 1 : 1 - (66 - e) / 66 * .24; };
function ddForce(D) {
  const t = [ddTm(D, 0), ddTm(D, 1)], r = simLam(t[0], t[1], D.lu[0], D.lu[1], D.c.opt, D.c.amb, ddEm(D)), L = [r.lh, r.la]; let ps = simPoss(t[0], t[1], r.sh, r.sa);
  [0, 1].forEach(s => { const m = LV_MENT[D.ment[s]][1], b = D.call[s] ? LV_CALL[D.call[s].i] : null, k = Math.exp(.035 * D.tk[s]); L[s] *= m[0] * (b ? b[1] : 1) * k; L[1 - s] *= m[1] * (b ? b[2] : 1) / k; ps += (s ? -1 : 1) * (D.ment[s] * 3 + (b && D.call[s].i === 3 ? 6 : 0)); });
  return { L, ps: R.clamp(ps, 22, 78) };
}
function ddPick(D, s, ex) {
  const W = ex ? AW : SW, em = ddEm(D), l = D.lu[s].map(id => id == null ? null : P(id)), w = l.map(p => !p || (ex && p.id === ex.pid) ? 0 : (W[p.pos] == null ? .3 : W[p.pos]) * Math.pow(p.ovr / 70, 2.5) * em(p.id) + (p.pos === 'GL' ? .002 : .02));
  let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; for (; i < w.length - 1; i++) { r -= w[i]; if (r <= 0) break; } const p = l[i] || l.find(Boolean); return { pid: p.id, name: p.name };
}
function ddGoal(D, s, who, pen) { const p = who || ddPick(D, s), e = { m: D.min, t: 'g', team: D.ids[s], s, pid: p.pid, name: p.name }; if (!pen && Math.random() < .7) { const q = ddPick(D, s, p); if (q.name !== p.name) { e.ast = q.pid; e.astName = q.name; } } return e; }
const ddBench = (D, s, i) => { const used = new Set(D.c.hl.concat(D.c.al, D.lu[s], D.sb.map(z => z.in), D.sb.map(z => z.out))), sl = FORMS[D.fm[s]], v = p => p.ovr * fgMul(p) * fit(p.pos, sl[i]); return T(D.ids[s]).squad.map(P).filter(p => p && !used.has(p.id) && !p.inj && !p.susp && !bidWait(p)).sort((a, b) => v(b) - v(a) || a.id - b.id); };
function ddSub(D, s, i, p, say, m) { const o = D.lu[s][i]; if (D.en[p.id] == null) D.en[p.id] = 100 - (p.fg || 0) * .3; D.lu[s][i] = p.id; delete D.gone[s][i]; D.subs[s]--; D.sb.push({ m: m || Math.max(1, D.min), team: D.ids[s], in: p.id, out: o != null ? o : null }); say(`🔁 ${T(D.ids[s]).short}: entra ${nwe(p.name)}${o != null ? ', sai ' + nwe(P(o).name) : ''}`); }
function ddAiSub(D, s, inj) {   // trocas do time que está no automático
  if (!D.subs[s]) return; const sl = FORMS[D.fm[s]]; let i = inj ? D.lu[s].findIndex((id, j) => id == null && D.gone[s][j] === 'i') : -1; if (inj && i < 0) return;
  if (!inj) { let w = 101; D.lu[s].forEach((id, j) => { if (id != null && sl[j] !== 'GL' && D.en[id] < w) { w = D.en[id]; i = j; } }); if (i < 0) return; }
  const b = ddBench(D, s, i)[0], v = p => p.ovr * fgMul(p) * fit(p.pos, sl[i]), c = D.lu[s][i] != null ? P(D.lu[s][i]) : null; if (!b || (c && v(b) < v(c) * .86)) return; ddSub(D, s, i, b, h => ddLog(D, D.min, h, 1));
}
function ddRun(D, k) {
  while (k-- > 0 && D.ph === 'play') {
    if (!D.Q.length) ddMin(D); while (D.Q.length && D.ph === 'play') { const z = D.Q.shift(); if (z.q) ddAsk(D, z.q); else ddHit(D, z); } if (D.ph !== 'play') return;
    if (D.min >= 90) { ddFin(D); return; }
    if (D.min === 45 && !D.ht) { D.ht = 1; D.ph = 'ht'; ddLog(D, 45, '⏸ Intervalo', 1); ddF({ ht: 1 }); if (ddOff(D, 0)) ddGo(D, 0); else if (ddOff(D, 1)) ddGo(D, 1); }
    if (D.min === 30 || D.min === 75) D.lu.forEach(l => l.forEach(id => { if (id != null) D.en[id] = Math.min(100, D.en[id] + 3); }));
  }
}
function ddHit(D, e) {   // efeito de um lance no placar e nos times (o filme mostra depois)
  const T0 = T(D.ids[e.s]).short, who = e.name ? nwe(e.name) + ' (' + T0 + ')' : T0, down = k => { const i = D.lu[e.s].indexOf(e.pid); if (i >= 0) { D.lu[e.s][i] = null; D.gone[e.s][i] = k; } };
  D.ev.push(e); ddE(e);
  if (e.t === 'g') { D.sc[e.s]++; ddLog(D, e.m, `⚽ <b>GOL!</b> ${who}${e.pn ? ' de pênalti' : ''}`, 2); } else if (e.t === 'v') ddLog(D, e.m, e.vk === 'an' ? `🖥️ <b>VAR</b> anula gol do ${T0}` : `🖥️ <b>VAR</b> cancela pênalti para o ${T0}`, 2);
  else if (e.t === 'y') { D.yel[e.pid] = 1; ddLog(D, e.m, '🟨 Cartão amarelo: ' + who, 2); } else if (e.t === 'r') { down('r'); ddLog(D, e.m, '🟥 Expulsão: ' + who, 2); }
  else if (e.t === 'i') { down('i'); ddLog(D, e.m, `🏥 Lesão: ${who}, ${e.w} semana(s)`, 2); if (ddOff(D, e.s)) ddAiSub(D, e.s, true); }
}
function ddMin(D) {   // sorteia o que acontece neste minuto (mesmas contas da partida contra a máquina, valendo para os dois lados)
  const amb = D.c.amb, y0 = amb.y || 0, isV = D.c.isV, Q = D.Q, roll = p => Math.random() < p; D.min++; const min = D.min; ddF({ m: min });
  [0, 1].forEach(s => { if (D.cd[s] > 0) D.cd[s]--; if (D.call[s] && min >= D.call[s].to) D.call[s] = null;
    if (ddOff(D, s)) { const d = D.sc[s] - D.sc[1 - s], v = min >= 72 && d < 0 ? 1 : min >= 80 && d === 1 ? -1 : 0; if (min >= 72) D.ment[s] = v; if (min === 60 || min === 68 || min === 76) ddAiSub(D, s); } });
  const f = ddForce(D), am = (s, k) => ddF({ am: { s, k } }); D.st.ps += f.ps; D.st.n++; D.dom = f.L[0] / (f.L[0] + f.L[1] || 1) * 100; D.ps = f.ps;
  for (const s of roll(.5) ? [0, 1] : [1, 0]) { const r = f.L[s], ids = D.lu[s].filter(id => id != null), E = (t, id, z) => Object.assign({ m: min, t, team: D.ids[s], s, pid: id, name: P(id).name }, z), qok = min - D.lq >= 5 && !Q.some(z => z.q);
    if (roll(r * .6 / 90)) { const e = ddGoal(D, s), v = Math.random(); if (isV && v < .065) { varMk(e, 'an'); e.t = 'v'; delete e.ast; delete e.astName; } else { if (isV && v < .16) varMk(e, 'ok'); D.st.sh[s]++; D.st.on[s]++; } Q.push(e); }
    else if (D.nq < 8 && qok && min > 3 && min < 90 && roll(r * 1.25 / 90)) { D.nq++; D.lq = min; Q.push({ q: { s, ty: R.pick(['face', 'cont', 'cn']) } }); }
    else if (qok && roll((isV ? .125 : .05) / 90)) { D.lq = min; Q.push({ q: { s, ty: 'pen', vr: isV && roll(.6) ? 1 : 0 } }); }
    if (isV && roll(.05 / 90)) Q.push(varMk({ m: min, t: 'v', team: D.ids[s], s }, 'pc'));
    if (roll((r * 2.3 + 4.2) / 90)) { const o = roll(.38); D.st.sh[s]++; if (o) D.st.on[s]++; am(s, o ? 'sv' : roll(.16) ? 'pt' : 'wd'); }
    if (roll((r + 1.2) / 90)) am(s, 'cn'); if (roll((12 + y0 * 6) / 90)) { D.st.f[s]++; if (roll(.2)) am(1 - s, 'fl'); }
    if (ids.length && roll((1.7 + y0 + (D.sty[s] === 'pre' ? .6 : D.sty[s] === 'ret' ? .2 : 0)) / 90)) { let id = R.pick(ids); if (D.yel[id]) id = R.pick(ids); if (!D.yel[id]) Q.push(E('y', id)); }
    if (ids.length > 8 && roll(.07 / 90)) Q.push(E('r', R.pick(ids)));
    ids.forEach(id => { if (roll(.0075 / 90 * (amb.inj || 1) * (D.sty[s] === 'pre' ? 1.5 : 1) * (D.en[id] < 55 ? 1.5 : 1)) && !Q.some(e => e.pid === id)) Q.push(E('i', id, { w: R.rnd(2, 9) })); });
  }
  D.lu.forEach((l, s) => { const q = D.sty[s], c = D.call[s], dr = .42 * (q === 'pre' ? 1.22 : q === 'ret' ? .88 : 1) * (D.ment[s] > 0 ? 1.15 : D.ment[s] < 0 ? .88 : 1) * (c ? LV_CALL[c.i][3] : 1) * (amb.hot ? 1.2 : 1);
    l.forEach((id, i) => { if (id == null) return; const p = P(id); D.en[id] = Math.max(5, D.en[id] - dr * (FORMS[D.fm[s]][i] === 'GL' ? .2 : 1) * (p.age >= 32 ? 1.15 : p.age <= 23 ? .93 : 1)); }); });
}
function ddAsk(D, q) {   // lance decisivo: quem ataca e quem defende escolhem ao mesmo tempo, sem ver a escolha do outro
  const p = ddPick(D, q.s), A = LV_Q[q.ty], B = LV_Q[DLQ[q.ty]], a = D.ask = { id: ++D.aq, s: q.s, ty: q.ty, vr: q.vr, p, an: [null, null] };
  if (q.vr) ddLog(D, D.min, `🖥️ <b>VAR</b> chama o árbitro e <b>marca pênalti</b> para o ${T(D.ids[q.s]).short}`, 1);
  if (q.ty !== 'pen') { a.ca = R.rnd(0, A.c.length - 1); a.cd = R.rnd(0, B.c.length - 1); }
  D.ph = 'ask'; ddF({ ask: a.id }); [0, 1].forEach(s => { if (ddOff(D, s)) a.an[s] = R.rnd(0, 2); }); if (a.an[0] != null && a.an[1] != null) ddSolve(D);
}
function ddSolve(D) {
  const a = D.ask, s = a.s, A = LV_Q[a.ty], B = LV_Q[DLQ[a.ty]], pen = a.ty === 'pen'; [0, 1].forEach(z => { if (a.an[z] == null) a.an[z] = R.rnd(0, 2); }); if (a.pk) { ddPkSolve(D); return; }
  const x = a.an[s], y = a.an[1 - s], ga = pen ? x !== y : x === A.c[a.ca][1], gd = pen ? x === y : y === B.c[a.cd][1], lv = z => { const l = D.lu[z].filter(id => id != null).map(P); return l.reduce((q, p) => q + p.ovr, 0) / (l.length || 1); };
  const pr = pen ? (x === y ? 0 : .95) : R.clamp((ga ? .4 : .26) * (gd ? .75 : 1.2) + R.clamp((lv(s) + moraleMod(T(D.ids[s])) - lv(1 - s) - moraleMod(T(D.ids[1 - s]))) / 260, -.08, .08), .08, .6), ok = Math.random() < pr, w = ok ? 'g' : (pen ? x === y : Math.random() < .55) ? 'sv' : 'wd', cl = t => t.replace(/^\S+\uFE0F? (?=Bater|Goleiro)/, '').toLowerCase();
  D.st.sh[s]++; if (w !== 'wd') D.st.on[s]++; D.ask = null; D.ph = 'play';
  ddLog(D, D.min, `🎯 ${nwe(D.nk[s])}: ${cl(A.o[x])} • ${nwe(D.nk[1 - s])}: ${cl(B.o[y])}`, 1);
  if (ok) { const e = ddGoal(D, s, a.p, pen); if (pen) e.pn = 1; D.ev.push(e); D.sc[s]++; ddLog(D, D.min, `⚽ <b>GOL!</b> ${nwe(e.name)} (${T(D.ids[s]).short})${pen ? ' de pênalti' : ''}`, 2); ddF({ so: 'g', s, ty: a.ty, e: Object.assign({}, e) }); }
  else { if (pen) D.ev.push({ m: D.min, t: 'pp', team: D.ids[s], s, pid: a.p.pid, name: a.p.name, w }); ddF({ so: w, s, ty: a.ty, nm: a.p.name }); ddLog(D, D.min, (w === 'sv' ? '🧤 O goleiro defende' : '😱 Pra fora') + (gd ? `. Boa leitura de ${nwe(D.nk[1 - s])}` : ga ? '. A escolha foi boa, faltou capricho' : ''), 1); }
  if (a.ty === 'cont' && y === 0) { const l = D.lu[1 - s].filter((id, j) => id != null && FORMS[D.fm[1 - s]][j] !== 'GL' && !D.yel[id]); D.st.f[1 - s]++; if (l.length) { const id = R.pick(l); ddHit(D, { m: D.min, t: 'y', team: D.ids[1 - s], s: 1 - s, pid: id, name: P(id).name }); } }
  if (D.min >= 90 && !D.Q.length) ddFin(D);
}
// ---- disputa de pênaltis: uma cobrança por vez; quem bate escolhe o canto e quem defende escolhe para onde o goleiro pula ----
function ddFin(D) {   // 90 minutos: acabou ou vai aos pênaltis?
  const k = D.ko, a = k ? [k.l[0] + D.sc[0], k.l[1] + D.sc[1]] : D.sc; if (!(k || D.cup) || a[0] !== a[1] || (k && k.x && D.sc[1] !== k.l[0])) { D.ph = 'end'; return; }
  const ord = s => D.lu[s].filter(id => id != null).map(P).sort((x, y) => (x.pos === 'GL') - (y.pos === 'GL') || (SW[y.pos] || .3) * y.ovr - (SW[x.pos] || .3) * x.ovr || x.id - y.id).map(p => p.id);
  D.pk = { sc: [0, 0], k: [[], []], f: R.rnd(0, 1), ord: [ord(0), ord(1)] }; ddLog(D, 90, '🥅 Empate: a vaga será decidida nos <b>pênaltis</b>. ' + T(D.ids[D.pk.f]).name + ' começa batendo.', 1); ddF({ pk: D.pk.k.map(x => x.slice()), ini: 1 }); ddPkNext(D);
}
const ddPkEnd = K => { const n = K.k.map(x => x.length), d = K.sc[0] - K.sc[1]; if (n[0] >= 5 && n[1] >= 5) return n[0] === n[1] && d !== 0; return d > 5 - n[1] || -d > 5 - n[0]; };
function ddPkNext(D) {
  const K = D.pk; if (ddPkEnd(K)) { D.pen = K.sc.slice(); D.ph = 'end'; ddLog(D, 90, `🏆 ${T(D.ids[D.pen[0] > D.pen[1] ? 0 : 1]).name} vence nos pênaltis: ${D.pen[0]} x ${D.pen[1]}`, 1); return; }
  const s = K.k[0].length === K.k[1].length ? K.f : 1 - K.f, p = P(K.ord[s][K.k[s].length % K.ord[s].length]), a = D.ask = { id: ++D.aq, s, ty: 'pen', pk: 1, p: { pid: p.id, name: p.name }, an: [null, null] };
  D.ph = 'ask'; ddF({ ask: a.id }); [0, 1].forEach(z => { if (ddOff(D, z)) a.an[z] = R.rnd(0, 2); }); if (a.an[0] != null && a.an[1] != null) ddSolve(D);
}
function ddPkSolve(D) {
  const a = D.ask, K = D.pk, s = a.s, x = a.an[s], y = a.an[1 - s], ok = Math.random() < (x === y ? 0 : .95), w = ok ? 'g' : x === y ? 'sv' : 'wd', ds = ['à esquerda', 'no meio', 'à direita'], n = K.k[s].length + 1; D.ask = null; D.ph = 'pk';
  K.k[s].push(ok ? 1 : 0); if (ok) K.sc[s]++;
  ddF({ so: w, s, ty: 'pen', nm: a.p.name, pk: K.k.map(z => z.slice()) });
  ddLog(D, 90, `${ok ? '✅' : '❌'} ${n}ª de ${T(D.ids[s]).short}: ${nwe(a.p.name)} bate ${ds[x]}, goleiro ${y === 1 ? 'fica no meio' : 'pula ' + ds[y]}. <b>${ok ? 'Gol' : w === 'sv' ? 'Defendeu' : 'Para fora'}!</b> ${K.sc[0]} x ${K.sc[1]}`, 1);
  ddPkNext(D);
}
// bolinhas da disputa: nas alternadas todas continuam na tela (até 10), para nenhum pênalti perdido sumir da conta
const ddDots = (k, s) => { const n = Math.max(5, k[0].length, k[1].length), c = Math.min(n, 10); return `<span class="ddpk${n > 5 ? ' mn' : ''}">${Array.from({ length: c }, (_, i) => { const v = k[s][n - c + i]; return `<i class="${v == null ? '' : v ? 'g' : 'e'}"></i>`; }).join('')}</span>`; };
const ddPkTx = (D, k) => { const n = k.map(x => x.reduce((a, b) => a + b, 0)); return `${ddDots(k, 0)}<b>Pênaltis ${n[0]} x ${n[1]}</b>${ddDots(k, 1)}`; };
function ddPkUp(k) { const e = $('#ddpk'); if (e) { e.hidden = false; e.innerHTML = ddPkTx(DV.D, k); } const g = $('#lvag'), d = $('#lvdw'), z = $('#dzst'); if (z) z.hidden = !DV.over; if (g) g.hidden = !DV.over; if (d) d.hidden = true; }
function ddEnd(D) {   // apito final: o placar entra no dia de verdade
  const o = G.on, st = D.st, ev = D.ev.map(e => { const x = Object.assign({}, e); delete x.s; delete x.pn; return x; });
  ddF({ end: 1 }); o.duel = null; o.lvs = []; D.log.unshift(`<div><b>90'</b>🏁 Fim de jogo</div>`);
  onTurn({ [D.key]: { g: D.sc.slice(), pen: D.pen, ev, st: { poss: R.clamp(Math.round(st.ps / Math.max(1, st.n)), 22, 78), shH: st.sh[0], shA: st.sh[1], onH: st.on[0], onA: st.on[1], fH: st.f[0], fA: st.f[1] }, hl: D.c.hl, al: D.c.al, amb: D.c.amb, sb: D.sb } });
}
function ddWatch() {   // terceiro técnico, de fora do confronto: placar na barra e relógio se os dois que jogam caírem
  const o = G.on, D = o.duel, e = $('#ddw'); if (!D || ddMy()) return; if (e) e.innerHTML = ddWTx(D); if (ONS.err || document.hidden || Date.now() - (ONS.dw || 0) < 2000) return;
  const sl = D.ids.map(id => o.ids.indexOf(id)); if (!sl.every(i => onGone(i) || onLonge(i) > 40)) return; ONS.dw = Date.now();
  const s = [0, 1].find(z => !D.au[z]); if (s !== undefined) ddSend({ a: 'au', w: sl[s], v: 1 }); else if (D.ph === 'play') ddSend({ a: 't', n: D.b }); else if (D.ph === 'ask') ddSend({ a: 'to', i: D.ask.id }); else if (D.ph === 'ht') ddSend({ a: 'hto' });
}
const ddWTx = D => `${T(D.ids[0]).short} <b>${D.sc[0]} x ${D.sc[1]}</b> ${T(D.ids[1]).short} • ${D.pk ? `pênaltis ${D.pk.sc[0]} x ${D.pk.sc[1]}` : D.ph === 'ht' ? 'intervalo' : D.min + "'"}`;
// ---- tela do confronto: passa o filme (DV.F) no ritmo da partida e manda os comandos para a sala ----
const ddEl = () => !!DV && !!DV.el && DV.el.isConnected, ddFast = () => DV.F.filter(f => f.m).length > 8;
function ddShut() { if (!DV) return; clearInterval(DV.t); if (DV.pc) DV.pc.stop(); DV = null; LVU = null; }
function ddOpen() {
  const D = G.on.duel, H = T(D.ids[0]), A_ = T(D.ids[1]), my = D.ids.indexOf(G.me); ddShut(); clearInterval(liveTimer); liveTimer = null;
  const dz = dzMake({ T: [H, A_].map(dzClub), my, rd: D.rdn, comp: D.comp, ko: D.ko, one: !D.ko && !!D.cup, fin: D.fi || '', venue: D.ar, pub: D.pub, ck: kOfName(D.comp), ns: 'c', nx: dzNext() });
  openModal(`<div class="lvh">${dz ? dzBan(dz) : ''}<div class="mu lvcp">${D.comp}${D.rdn && !dz ? ' • ' + D.rdn : ''} • ${D.ar || ''}</div>
  <div class="scoreb"><div>${crest(H, 46)}<div class="tn num">${H.name}</div></div><div><div class="sc"><span id="sh">${D.sc[0]}</span> - <span id="sa">${D.sc[1]}</span></div><div class="gold" id="mn" style="font-weight:700">${D.min}'</div></div><div>${crest(A_, 46)}<div class="tn num">${A_.name}</div></div></div>
  ${koBar(D.ko, D.sc, [H.name, A_.name])}${dz ? dzBar(dz) : ''}<div class="lvag" id="ddpk" hidden></div>${ambLine(D.wx, D.pub)}<div id="lvdw"><div class="lvd"><small>${H.short}</small><span id="lvdb"><i style="width:${D.dom || 50}%"></i></span><small>${A_.short}</small></div></div><div id="ddst" class="mu"></div></div>${pchWrap()}<div class="lvp" id="lvp"></div><div id="ctl"></div>`, kOfName(D.comp));
  alSkin({ k: kOfName(D.comp), comp: D.comp, rd: D.rdn, ven: D.ar, T: [H, A_].map(dzClub), ids: D.ids, dz });
  if (dz) { dzSkin(dz); dzUp(dz, D.sc); }
  smOn({ my, T: [H.name, A_.name], k: kOfName(D.comp), sc: D.sc, pub: D.pub, wx: D.wx, eu: smEu(D.ids[0]), dz }); if (!D.min) SM.ini();
  DV = { dz, D, my, F: [], sc: D.sc.slice(), min: D.min, log: D.log.slice(), tab: 'jogo', out_: -1, el: $('#mn'), nx: Date.now() + 1500, t0: Date.now(), ht: D.ph === 'ht' ? Date.now() : 0, hold: false, au: 0, tk: {}, act: D.ev.map(e => [e.m, e.s, e.t]) };
  const mk = () => { DV.pco = { H, A: A_, n: 11, form: D.fm, poss: D.ps || 50, amb: [], wx: D.wx, pub: D.pub, dz, nr: 1, who: () => D.lu }; DV.pc = pchMake(DV.pco); if (DV.pc && DV.min) DV.pc.sync(DV.min, DV.min > 45); };
  LVU = {
    tab(v) { DV.tab = v; DV.out_ = -1; ddPan(); }, ment(v) { if (D.ment[my] !== v) ddCmd({ a: 'm', v }); }, sty(v) { ddCmd({ a: 's', v }); }, call(i) { if (!D.cd[my]) ddCmd({ a: 'c', i }); }, talk(i) { ddCmd({ a: 'tk', i }); },
    out(i) { if (D.ph === 'end' || (!D.subs[my] && i >= 0)) return; DV.out_ = i; ddPan(); }, in(id) { const i = DV.out_; if (i < 0) return; DV.out_ = -1; ddCmd({ a: 'sub', i, id }); }, ans(i) { ddAns(i); },
    go() { if (DV.ht && !D.go[my]) { ddSend({ a: 'go' }, 'g' + G.on.slot); DV.gone = 1; ddPan(); } }
  };
  window.__hydraGo = null; window.__speed = () => { }; window.__skip = () => { if (D.au[1 - my] && D.ph !== 'end') { DV.sk = 1; if (D.ph === 'play') ddSend({ a: 't', n: D.b, all: 1 }); else ddSend(D.ph === 'ht' ? { a: 'go' } : { a: 'to', i: D.ask.id, all: 1 }); } };
  window.__pchTog = () => { const w = $('#pchw'); if (!w) return; if (DV.pc) { const p = DV.pc; DV.pc = null; p.stop(); p.flush(true); DV.hold = false; pchSet(0); w.hidden = true; } else { pchSet(1); w.hidden = false; mk(); } ddFoot(); };
  if (pchOn()) mk(); if (D.pk) { DV.min = 90; ddPkUp(D.pk.k); } if (D.ph === 'ask') { DV.F.push({ ask: D.ask.id }); } ddPan(); DV.t = setInterval(ddTick, 100);
}
function ddCmd(d) { const D = DV.D; if (D.ph === 'end') return; if (D.au[DV.my]) ddSend({ a: 'au', w: G.on.slot, v: 0 }); ddSend(d); DV.wt = Date.now(); ddPan(); }
function ddAns(i, auto) { const D = DV.D, a = D.ask; if (!a || DV.ask !== a.id || a.an[DV.my] != null || DV.ans === a.id) return; DV.ans = a.id; ddSend({ a: 'an', i: a.id, v: i }, 'q' + a.id + '.' + G.on.slot); if (auto) ddFlash('⏱️ Sem resposta: o auxiliar escolheu por você'); ddPan(); }
function ddPut(x) { DV.log.unshift(x); const e = $('#evs'); if (e) { const d = document.createElement('div'); d.innerHTML = EI(x); e.prepend(d.firstChild); } }
function ddFlash(h) { DV.fl = [h, Date.now() + 5000]; ddSt(); }
function ddSt() { const e = $('#ddst'); if (!e) return; const D = DV.D, s = 1 - DV.my, on = DV.fl && DV.fl[1] > Date.now(), h = on ? DV.fl[0] : DV.over ? '' : `${D.au[s] ? '🤖' : '🟢'} ${nwe(D.nk[s])}: ${D.au[s] ? 'time no automático' : LV_MENT[D.ment[s]][0].replace(/^\S+ /, '') + ' • ' + STY[D.sty[s]][0]} • ${D.subs[s]} trocas`; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = EI(h); e.classList.toggle('on', !!on); } }
function ddFoot() {
  const f = $('#ctl'), D = DV.D; if (!f) return; const go = DV.ht && D.ph === 'ht', sk = D.au[1 - DV.my] && !DV.over ? '<button class="btn ghost sm" data-a="skip" style="flex:1">⏭ Pular</button>' : '';
  const h = DV.over ? '<button class="btn" style="flex:1" data-a="close">Continuar</button>' : go ? (D.go[DV.my] || DV.gone ? `<button class="btn ghost sm" style="flex:2" disabled>Esperando ${nwe(D.nk[1 - DV.my])}…</button>` : '<button class="btn sm" style="flex:2" data-a="lvgo">▶ Começar o 2º tempo</button>') + sk
    : `<button class="btn ghost sm" style="flex:1" data-a="ddauto">${D.au[DV.my] ? '🎮 Voltar a comandar' : '🤖 Automático'}</button>${pchBtn()}${sk}`;
  if (f.dataset.h !== h) { f.dataset.h = h; f.innerHTML = EI(h); }
}
function ddPan() {
  const el = $('#lvp'); if (!el || !DV) return; const D = DV.D, my = DV.my, a = D.ask && D.ask.id === DV.ask ? D.ask : null, on = !!a; el.classList.toggle('ask', on); ddFoot(); ddSt();
  let h; const act = document.activeElement; if (act && act.tagName === 'SELECT' && el.contains(act) && !on && !DV.over) return;
  if (on) {
    const mine = a.s === my, q = LV_Q[mine ? a.ty : DLQ[a.ty]], k = mine ? a.ca : a.cd, dn = a.an[my] != null || DV.ans === a.id, ov = nwe(D.nk[1 - my]);
    h = `<div class="lvq"><small>${a.pk ? `PÊNALTIS • ${D.pk.k[a.s].length + 1}ª COBRANÇA` : `${mine ? 'LANCE DECISIVO' : 'PERIGO'} • ${DV.min}'`}</small><h4>${a.pk ? mine ? 'Você bate' : 'Você defende' : q.n}</h4>` + (dn ? `<p>Escolha feita. Esperando ${ov}…</p>` : `<p>${mine ? '<b>' + nwe(a.p.name) + '</b> está com a bola. ' : ''}${a.ty === 'pen' ? (mine ? `${ov} está escolhendo o lado do goleiro.` : `${nwe(a.p.name)} vai bater. ${ov} está escolhendo o canto.`) : q.c[k][0]}</p><div class="lvo">${q.o.map((o, i) => `<button data-a="lvans" data-i="${i}"><kbd>${i + 1}</kbd>${o}</button>`).join('')}</div><div class="lvt"><i style="animation-duration:${LV_ASK}s;animation-delay:-${((Date.now() - DV.at) / 1000).toFixed(1)}s"></i></div><div class="mu" style="font-size:12px">${ov} também está escolhendo agora.</div>`) + '</div>';
  } else {
    const tabs = [['jogo', '📋 Jogo'], ['time', '👥 Time' + (DV.over ? '' : ' (' + D.subs[my] + ')')], ['num', '📊 Números']];
    h = `<div class="lvtb">${tabs.map(t => `<button class="${DV.tab === t[0] ? 'on' : ''}" data-a="lvtab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div><div class="lvc" id="lvc">${DV.tab === 'time' ? ddTeam() : DV.tab === 'num' ? `<div id="lvn">${ddNum()}</div>` : ddCmds() + ddMom() + `<div class="evs" id="evs">${DV.log.join('')}</div>`}</div>`;
  }
  if (DV.h !== h) { const c = $('#lvc'), y = c ? c.scrollTop : 0; DV.h = h; el.innerHTML = EI(h); if ($('#lvc')) $('#lvc').scrollTop = y; }
}
function ddCmds() {
  const D = DV.D, s = DV.my, c = D.call[s]; if (DV.over) return '';
  if (DV.ht && D.ph === 'ht' && !D.talk[s]) return `<div class="lab" style="margin-top:2px">Intervalo: o que dizer ao time?</div><div class="lvo">${LV_TALK.map((t, i) => `<button data-a="lvtalk" data-i="${i}"><kbd>${i + 1}</kbd>${t[0]}</button>`).join('')}</div>`;
  return `${DV.ht && D.ph === 'ht' ? `<div class="msg ok">${D.talk[s]}</div>` : ''}<div class="lvr"><span class="lvl">Postura</span><div class="lvseg">${[-1, 0, 1].map(v => `<button class="${D.ment[s] === v ? 'on' : ''}" data-a="lvment" data-v="${v}">${LV_MENT[v][0]}</button>`).join('')}</div></div>
  <div class="lvr"><span class="lvl">Estilo</span><select class="sel" data-c="lvsty" aria-label="Estilo de jogo">${Object.keys(STY).map(k => `<option value="${k}" ${k === D.sty[s] ? 'selected' : ''}>${STY[k][0]}</option>`).join('')}</select></div>
  <div class="lvg">${LV_CALL.map((b, i) => `<button class="${c && c.i === i ? 'on' : ''}" data-a="lvcall" data-i="${i}" ${D.cd[s] > 0 ? 'disabled' : ''}>${b[0]}</button>`).join('')}</div><div class="mu lvcd">${c ? 'Efeito do grito por mais ' + (c.to - D.min) + ' min' : D.cd[s] > 0 ? 'Próximo grito em ' + D.cd[s] + ' min' : 'Grite da beira do campo: o efeito dura ' + LV_DUR + ' minutos.'}</div>`;
}
function ddTeam() {
  const D = DV.D, s = DV.my, sl = FORMS[D.fm[s]], L = D.lu[s], i0 = DV.out_, ok = D.subs[s] && !DV.over, col = e => e >= 70 ? 'var(--ok)' : e >= 55 ? 'var(--go)' : 'var(--da)';
  const row = (p, l, a) => { const e = D.en[p.id] == null ? 100 - (p.fg || 0) * .3 : D.en[p.id]; return `<div class="lvp1" ${a}><span class="lvs">${l}</span><span class="g">${nwe(p.name)}${D.yel[p.id] ? ' 🟨' : ''}</span><span class="lvb"><i style="width:${Math.round(e)}%;background:${col(e)}"></i></span>${ov(p.ovr)}</div>`; };
  if (i0 >= 0) { const b = ddBench(D, s, i0); return `<div class="lab" style="margin-top:2px">Quem entra ${L[i0] != null ? 'no lugar de ' + nwe(P(L[i0]).name) : 'na vaga'} (${sl[i0]})?</div>${b.slice(0, 12).map(p => row(p, p.pos, `data-a="lvin" data-id="${p.id}" role="button" tabindex="0"`)).join('') || '<div class="mu">Ninguém disponível no banco.</div>'}<div class="sp"></div><button class="btn ghost sm" data-a="lvout" data-i="-1" style="width:100%">Voltar</button>`; }
  return `<div class="mu" style="font-size:12.5px;margin-bottom:4px">${DV.over ? 'Como o time terminou a partida.' : D.subs[s] ? 'Toque em um jogador para trocar. A bola não para: escolha rápido.' : 'As 5 trocas já foram feitas.'}</div>` + L.map((id, i) => { const p = id != null && P(id), t = ok ? `data-a="lvout" data-i="${i}" role="button" tabindex="0"` : ''; return p ? row(p, sl[i], t) : `<div class="lvp1" style="opacity:.6" ${D.gone[s][i] === 'i' ? t : ''}><span class="lvs">${sl[i]}</span><span class="g">${D.gone[s][i] === 'i' ? '🏥 Vaga aberta (machucado)' : '🟥 Expulso'}</span></div>`; }).join('');
}
const ddMom = () => lvMom(DV.act, T(DV.D.ids[0]).short, T(DV.D.ids[1]).short);
function ddNum() {
  const D = DV.D, st = D.st, ps = Math.round(st.n ? st.ps / st.n : 50); const L = [[ps, 100 - ps, 'Posse %'], [st.sh[0], st.sh[1], 'Finalizações'], [st.on[0], st.on[1], 'No alvo'], [st.f[0], st.f[1], 'Faltas']]; let t = '', b = '';
  if (DV.over) { const z = DV.out && DV.out.user ? DV.out.user.res : {}, g = [DV.sc[DV.my], DV.sc[1 - DV.my]], pn = z.pen || (z.ko && z.ko.p), w = pn ? pn[DV.my] - pn[1 - DV.my] : g[0] - g[1];
    koUp(z.ko, DV.sc, D.ids.map(i => T(i).name), 1); t = `<div class="lvres">${w > 0 ? '<span class="neon">VITÓRIA!</span>' : w < 0 ? '<span class="red">DERROTA</span>' : '<span class="gold">EMPATE</span>'}${pn ? `<div class="mu" style="font-size:14px">Pênaltis: ${pn[0]} x ${pn[1]}</div>` : ''}</div>`; const sd = e => e.s, k = lvCards(D.ev, sd); t += lvGoals(D.ev, sd); L.push([k[0], k[1], 'Cartões']); b = lvTop(z); }
  return t + lvStats(L) + b + ddMom();
}
function ddTick() {
  const D = DV.D, o = G && G.on, now = Date.now(); if (!o) { ddShut(); return; } if (!ddEl()) { ddShut(); if (ddMy()) ddOpen(); return; }
  if (o.duel === D) ddClock(D, o, now); ddSt();
  if (DV.hold && ddFast()) { DV.hold = false; if (DV.pc) DV.pc.flush(false); } if (DV.hold || (now < DV.nx && !ddFast())) return;
  while (DV && DV.F.length && !DV.hold && (Date.now() >= DV.nx || ddFast())) ddShow(DV.F.shift(), ddFast());
}
function ddClock(D, o, now) {   // relógio, prazos e quedas: qualquer aparelho pode mandar, a fila ignora o que chegar repetido
  const my = DV.my, ot = 1 - my, os = o.ids.indexOf(D.ids[ot]), once = (k, f, ms) => { if (DV.tk[k] && now - DV.tk[k] < (ms || 5000)) return; DV.tk[k] = now; f(); }, left = DV.F.filter(f => f.m).length;
  if (document.hidden || ONS.err) return;
  if (D.au[my] === 1) once('volta', () => ddSend({ a: 'au', w: o.slot, v: 0 }));
  if (!D.au[ot]) { if (now - DV.t0 > 3000 && onLonge(os) > DLAWAY) once('caiu', () => ddSend({ a: 'au', w: os, v: 1 })); }
  if (D.ph === 'play' && left <= 1 && !DV.hold && now - DV.t0 > (D.b ? 0 : 3000)) { if (DV.rb !== D.b) { DV.rb = D.b; DV.rt = now; } if (o.slot < os || D.au[ot] || now - DV.rt > 1500) once('t' + D.b, () => ddSend({ a: 't', n: D.b, all: DV.sk && D.au[ot] ? 1 : 0 })); }
  if (D.ph === 'ask' && DV.ask === D.ask.id) { if (now - DV.at > LV_ASK * 1000) ddAns(Math.floor(ONR() * 3), true); if (now - DV.at > (LV_ASK + 9) * 1000) once('to' + D.ask.id, () => ddSend({ a: 'to', i: D.ask.id })); }
  if (D.ph === 'ht' && DV.ht && now - DV.ht > 40000) once('hto', () => ddSend({ a: 'hto' }));
}
function ddShow(f, fast) {   // um quadro do filme
  const D = DV.D, pc = fast ? null : DV.pc, free = V => () => { if (DV === V && V.hold) { V.hold = false; V.nx = Date.now() + 300; } }, V = DV, tm = s => T(D.ids[s]).short;
  const one = h => { let k = 0; return () => { if (!k++) h(); }; }, sync = () => { V.sc = D.sc.slice(); ['#sh', '#sa'].forEach((q, i) => { const e = $(q); if (e) e.textContent = V.sc[i]; }); koUp(D.ko, V.sc, D.ids.map(i => T(i).name)); };   // one: o campo pode avisar o mesmo gol duas vezes
  const score = (s, n) => { V.sc[s] += n; if (n > 0) V.act.push([V.min, s, 'g']); else { const i = V.act.map(a => a[1] === s && a[2] === 'g').lastIndexOf(true); if (i >= 0) V.act.splice(i, 1); } const e = $(s ? '#sa' : '#sh'); if (e) e.textContent = V.sc[s]; koUp(D.ko, V.sc, D.ids.map(i => T(i).name)); if (V.dz) dzUp(V.dz, V.sc, n > 0 ? s : null); if (!fast) SM.gol(s, n); }, put = (m, h) => { if (DV === V) ddPut(`<div><b>${m}'</b>${h}</div>`); };
  if (f.m) { V.min = f.m; V.el.textContent = f.m + "'"; if (!V.F.some(x => x.e || x.so)) sync(); V.nx = Date.now() + (V.F.filter(x => x.m).length > 4 ? 250 : 620); if (V.pco) V.pco.poss = D.ps || 50; if (pc) pc.min(f.m); const b = $('#lvdb'); if (b) b.firstElementChild.style.width = (D.dom || 50) + '%'; if (f.m === 1) ambTalk(D.wx, D.pub, tm(0)).concat(moTalk(D.ids.map(i => moOf(T(i))), tm(0), tm(1))).forEach(h => put(1, h)); if (!V.ask && f.m % 3 === 0) ddPan(); return; }
  if (f.l) { ddPut(f.l); return; } if (f.am) { V.act.push([V.min, f.am.s, f.am.k]); if (pc) pc.add(f.am); return; }
  if (f.ask) { if (!D.ask || D.ask.id !== f.ask) return; V.ask = f.ask; V.at = Date.now(); V.h = ''; if (V.tab === 'time') V.tab = 'jogo'; const mine = D.ask.s === V.my; if (pc) pc.wait(D.ask.s, D.ask.ty, (mine ? '🎯 ' : '⚠️ ') + LV_Q[mine ? D.ask.ty : DLQ[D.ask.ty]].n, D.ask.p && D.ask.p.name); if (!fast) SM.ev('tenso', D.ask.s); ddPan(); return; }
  if (f.ini) { ddPkUp(f.pk); V.nx = Date.now() + 1200; return; }
  if (f.so && f.pk) { V.ask = 0; V.h = ''; ddPan(); const hit = one(() => { if (DV !== V) return; ddPkUp(f.pk); if (!fast) SM.pk(f.s, f.so); }); if (pc) { V.hold = true; pc.solve(f.s, 'pen', f.so, f.nm, hit, () => { hit(); free(V)(); }); } else { hit(); V.nx = Date.now() + 900; } return; }
  if (f.so) { V.ask = 0; V.h = ''; ddPan(); const g = f.so === 'g'; if (!g) V.act.push([V.min, f.s, f.so]); if (!g && !pc && !fast) SM.ev(f.so, f.s); const hit = one(() => { if (g) { score(f.s, 1); put(f.e.m, `⚽ <b>GOL!</b> ${nwe(f.e.name)} (${tm(f.s)})${f.e.pn ? ' de pênalti' : ''}`); } }); if (pc) { V.hold = true; pc.solve(f.s, f.ty, f.so, g ? f.e.name : f.nm, hit, free(V)); } else { hit(); V.nx = Date.now() + 900; } return; }
  if (f.ht) { if (!fast) SM.ev('ht', 0); V.ht = Date.now(); V.tab = 'jogo'; V.h = ''; if (pc) pc.still(1); ddPan(); return; }
  if (f.h2) { V.ht = 0; V.h = ''; if (pc) { pc.still(0); pc.half(); } if (!fast) SM.ev('h2', 0); ddPan(); return; }
  if (f.end) { V.over = 1; if (D.pk) ddPkUp(D.pk.k); V.ask = 0; V.tab = 'num'; V.h = ''; if (V.pc) V.pc.end(); V.el.textContent = 'Fim'; sync(); const d = $('#lvdw'); if (d) d.hidden = true; const e = $('#ddst'); if (e) e.hidden = true; ddPut(`<div><b>90'</b>🏁 Fim de jogo</div>`); ddPan(); clearInterval(V.t); if (V.dz) dzEnd(V.dz, V.sc, D.pen); else SM.end(smWin(V.sc)); return; }
  const e = f.e, who = nwe(e.name || '') + ' (' + tm(e.s) + ')', base = sf => { score(e.s, 1); put(e.m, `⚽ <b>GOL!</b> ${who}${sf || ''}`); };
  if (e.vk) { const cb = varCbs(e, { tm: tm(e.s), add: n => score(e.s, n), log: h => put(e.m, h), base }).map(one); if (pc) { V.hold = true; pc.vr(e.vk, e.s, e.name || '', cb, free(V)); } else cb.forEach(x => x()); return; }
  if (e.t === 'g') { if (pc) { V.hold = true; pc.goal(e.s, e.name, one(() => base()), free(V)); } else base(); return; }
  if (pc) pc.evt(e.t, e.s, e.name); else if (!fast) SM.ev(e.t, e.s); put(e.m, e.t === 'y' ? '🟨 Cartão amarelo: ' + who : e.t === 'r' ? '🟥 Expulsão: ' + who : `🏥 Lesão: ${who}, ${e.w} semana(s)`);
  if (e.t === 'i' && e.s === V.my && !D.au[V.my] && D.subs[V.my]) { V.tab = 'time'; V.out_ = Object.keys(D.gone[V.my]).map(Number).find(i => D.gone[V.my][i] === 'i'); if (V.out_ === undefined) V.out_ = -1; } ddPan();
}
A.ddauto = () => { if (DV && !DV.over) ddSend({ a: 'au', w: G.on.slot, v: DV.D.au[DV.my] ? 0 : 2 }); };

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
  if (G.on.over) return Promise.resolve({ st: 'err', msg: 'A temporada acabou. O mercado volta na próxima.' });
  if (ONS.doing) return Promise.resolve({ st: 'err', msg: 'Calma, a jogada anterior ainda está sendo confirmada.' });
  if (ONS.err || !ONS.room) return Promise.resolve({ st: 'err', msg: 'Sem conexão com a sala. O mercado volta quando a internet voltar.' });
  const t = onTry(f, a); if (!t.x) return Promise.resolve(t.r); ONS.doing = 1;
  return onWait(onSend('op', t.x)).finally(() => { ONS.doing = 0; });
}
const onWait = k => new Promise(ok => { ONS.pend[k] = ok; setTimeout(() => onDone(k, { st: 'err', msg: 'A internet está lenta. A jogada ficou na fila e entra assim que a conexão voltar.' }), 25000); });
function onOp(r, mine, x) {
  const o = G.on, lost = x.mv.find(m => m.np ? false : !P(m.pid) || (P(m.pid).club || null) !== m.from), eq = m => (P(m.pid).club || null) === m.to;
  if (lost) { if (mine) { const p = P(lost.pid), w = p && onIsOt(p.club) ? onNm(p.club) + ' foi mais rápido: ' + p.name + ' já é do ' + T(p.club).name + '.' : (p ? p.name : 'O jogador') + ' não está mais disponível.'; onDone(r.k, { st: 'err', msg: w, lost: 1 }); pushNews(w.replace(/<[^>]+>/g, ''), 'market'); } return; }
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
    if (m.to === G.me && m.from) ctDone(p, m.st.loan ? 'emp' : 'compra', -(mny.find(x => x[0] === G.me) || [0, 0])[1]);
  });
  mny.forEach(([id, v]) => { if (id === G.me) fin(v < 0 ? 'comp' : 'vend', v); else T(id).money += v; });
}
function onOffer(pid, fee, yrs) {   // proposta por um jogador de um amigo
  const p = P(pid), t = me(), o = G.on, x = jurCanBuy(p, false); if (x) return x; if (p.loan) return { st: 'err', msg: 'Jogador emprestado: não pode ser negociado.' };
  const op = o.props.filter(z => z.pid !== pid); if (t.squad.length + op.length >= 32) return { st: 'err', msg: 'Elenco cheio (máx. 32), contando as propostas em aberto.' };
  if (!(fee > 0)) return { st: 'err', msg: 'Digite o valor da proposta.' }; if (fee > t.money - op.reduce((s, z) => s + z.fee, 0)) return { st: 'err', msg: 'Orçamento insuficiente, contando as propostas em aberto.' };
  if (o.over) return { st: 'err', msg: 'A temporada acabou. O mercado volta na próxima.' };
  if (ONS.err || !ONS.room) return { st: 'err', msg: 'Sem conexão com a sala.' };
  return onWait(onSend('prop', { pid, fee: +(+fee).toFixed(3), yrs, to: p.club }));
}
async function onShow(p) { const el = $('#msg'); if (el) el.innerHTML = '<div class="msg">Confirmando com a sala…</div>'; const g = G, r = await p; if (G !== g) return; if ($('#msg')) { showMsg(r); $('#msg').scrollIntoView({ block: 'nearest' }); } else if (r.st !== 'ok') onToast(r.msg); onDraw(); }

// ---------- conferência dos mundos ----------
const ONMY = new Set('rfs opx me coach board news offers nw nwId nwSeen nst nwc nwapr nwd jr ledger ledM ui mlog mlogP sqP youth yt ylu ycfg ylog ach achQ st press scout cs jobs jobN jobNew cand cdNew sack sackMsg sackWhy ult fired morale ab abD spon sponOffers contOut cupOut on nid jd summary fin fw sel selInv selBan selTl selMor selHist drawSeen regSeen amb diff xt cp cpOld inj wn pm aw uch ueh uoh hof v estWin estCur estName euSnap'.split(' '));
const ONJD = ['tb', 'cs', 'cn', 'pm', 'pts'], onHs = o => JSON.stringify(o, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(8) : k === 'rl' ? undefined : v);
function onSum() {   // resumo do mundo: igual em todos os aparelhos quando está tudo certo
  if (G.cx.inter && G.cx.inter.v2) interPrep(G.cx.inter);   // o confronto é montado por quem olhar primeiro: aqui fica igual em todos
  const h = {}, on = id => G.on.ids.includes(id); Object.keys(G).sort().forEach(k => { if (!ONMY.has(k) && !(k === 'seasonHist' && G[k].length) && !['players', 'teams', 'ys', 'yr'].includes(k)) h[k] = onHash(onHs(G[k])); });
  h.jd = onHash(onHs(ONJD.map(k => (jd()[k])))); h.nid = G.on.wn; h.sc = onHash(onHs([G.on.sc, G.on.du, G.on.last]));
  if (G.on.hist) h.hi = onHash(onHs(G.on.hist)); let s = ''; Object.values(G.players).forEach(p => { s += [p.id, p.name, p.club, p.ovr, p.pot, p.inj, p.susp, p.g, p.gl, p.as, p.y, p.ca, on(p.club) ? '' : p.contract].join() + ';'; }); h.pl = onHash(s); if (ONS.dbg) ONS.dbg.pl = s;
  s = ''; G.teams.forEach(t => { s += [t.id, t.div, t.rep, onHs(t.s), t.squad.slice().sort((a, b) => a - b).join('.'), t.mo, on(t.id) ? '' : [t.money.toPrecision(8), t.form, t.style].join()].join() + ';'; }); h.tm = onHash(s); if (ONS.dbg) ONS.dbg.tm = s;
  h.h = onHash(Object.keys(h).sort().map(k => k + h[k]).join()).toString(36); G.on.hs = h; return h;
}
function onAsk() { const o = G.on; if (o.ask) return; o.ask = 1; onSend('pede', { rd: o.rd }); }
const ONTP = ['money', 'pop', 'price', 'cap', 'form', 'style', 'lineup', 'spon', 'youthLvl', 'h2h', 'attSum', 'attN', 'coach'], ONPP = ['contract', 'wage', 'fg', 'listed', 'focus', 'bn'];
function onWorld() { const w = { on: {} }; Object.keys(G).forEach(k => { if (!ONMY.has(k) && k !== 'seasonHist') w[k] = G[k]; }); w.jd = {}; ONJD.forEach(k => { w.jd[k] = jd()[k]; }); ['wn', 'sc', 'du', 'last', 'lm', 'h', 'hist', 'dp'].forEach(k => { if (G.on[k] !== undefined) w.on[k] = G.on[k]; }); return packSave(w); }
function onSet(raw) {   // recebe o mundo de quem criou a sala, sem perder o que é só seu
  const w = unpackSave(raw), t0 = me(), pl = {}; t0.squad.forEach(i => { const p = P(i); if (p) pl[i] = ONPP.map(k => p[k]); });
  Object.keys(w).forEach(k => { if (k !== 'on' && k !== 'jd') G[k] = w[k]; }); Object.assign(jd(), w.jd); Object.assign(G.on, w.on);
  const t = me(); ONTP.forEach(k => { if (t0[k] !== undefined) t[k] = t0[k]; }); t.squad.forEach(i => { const p = P(i); if (p && pl[i]) ONPP.forEach((k, n) => { if (pl[i][n] !== undefined) p[k] = pl[i][n]; else delete p[k]; }); });
  setEst(); G.on.fix = (G.on.fix || 0) + 1; save();
}

// ---------- telas ----------
function onToast(tx) { let b = document.getElementById('onts'); if (!b) { b = document.createElement('div'); b.id = 'onts'; b.setAttribute('role', 'status'); document.body.appendChild(b); } b.innerHTML = EI(tx); b.className = 'on'; clearTimeout(onToast.t); onToast.t = setTimeout(() => { b.className = ''; }, 4500); }
function onTable() {
  const o = G.on, c = [G.me].concat(onOts()), tri = onTri(), S = id => o.sc[id], pt = tri ? 'da disputa' : 'do duelo', nm = id => id === G.me ? 'Você' : onNm(id);
  const row = (l, f, hi) => { const v = c.map(f), n = v.map(x => parseFloat(x)), b = hi > 0 ? Math.max(...n) : Math.min(...n), td = (x, i) => `<td class="${hi && n[i] === b && n.filter(z => z === b).length === 1 ? 'neon' : ''}"><b>${x}</b></td>`, L = `<td class="mu">${l}</td>`; return `<tr>${tri ? L + v.map(td).join('') : td(v[0], 0) + L + td(v[1], 1)}</tr>`; };
  const hd = id => `<div style="flex:1;min-width:0;text-align:center">${crest(T(id), 44)}<div class="onnm"><b>${nm(id)}</b></div><small class="mu">${T(id).name}</small>${tri ? `<div class="num" style="font-size:26px;font-weight:700">${onPts(id)}</div>` : ''}</div>`;
  return `<div style="display:flex;align-items:${tri ? 'flex-start' : 'center'};margin:10px 0">${tri ? c.map(hd).join('') : `${hd(G.me)}<div style="text-align:center"><div class="num" style="font-size:26px;font-weight:700">${onPts(c[0])} x ${onPts(c[1])}</div><small class="mu">pontos do duelo</small></div>${hd(c[1])}`}</div>
  <table class="tbl onduel ${tri ? 'tri' : ''}">${tri ? `<tr><td></td>${c.map(id => `<td class="mu">${T(id).short}</td>`).join('')}</tr>` : ''}${row('Vitórias', id => S(id).v, 1)}${row('Empates', id => S(id).e)}${row('Derrotas', id => S(id).d, -1)}${row('Gols', id => S(id).gp + ' / ' + S(id).gc)}${row(tri ? 'Na liga' : 'Posição na liga', id => onPos(id) + ' ' + ({ 1: 'A', 2: 'B', 3: 'C', 4: 'D' })[T(id).div])}${row('Títulos', id => onTl(id).length, 1)}</table>${c.map(id => onTl(id).length ? `<div class="msg ok">🏆 ${T(id).name}: ${onTl(id).join(', ')}</div>` : '').join('')}<div class="mu" style="font-size:12px;margin-top:6px">Pontos ${pt}: 3 por vitória, 1 por empate e 20 por título.</div>`;
}
function onStatus() {   // bolinha e texto sobre os amigos
  const o = G.on; if (ONS.err === 2) return '🔴 sala encerrada'; if (ONS.err) return '🔴 você está sem conexão'; if (!ONS.room) return '⚪ conectando…';
  return onSl().map(i => { const n = onNi(i), D = o.duel; return onGone(i) ? `⚫ ${n} saiu` : onAway(i) ? `⚪ ${n} está offline` : `🟢 ${n}${o.over ? ' online' : D && D.ids.includes(o.ids[i]) && !ddMy() ? ' em campo' : o.done[i] ? ' já terminou' : o.dr && o.dr[i] && !o.rd ? ' monta o elenco' : ' ainda joga'}`; }).join(' • ');
}
function onTab() {
  const o = G.on, nx = []; for (let i = G.ci; i < G.cal.length && nx.length < 3; i++) { const ev = G.cal[i], m = onDuo(ev); if (m) nx.push([ev, m]); }
  const cn = id => id == null ? 'Livre' : id === G.me ? 'Você' : onIsOt(id) ? onNm(id) : T(id).name;
  return (o.hist && o.hist.length ? panel('Placar geral', '🏆', onHist()) : '') + panel((onTri() ? 'Disputa ' : 'Duelo ') + G.year + ' com ' + onNks(onSl()), '👥', `<div class="mu">${onStatus()}</div>${o.cvx ? '<div class="msg err">Vocês estão com versões diferentes do jogo. Atualizem todos os aparelhos para evitar diferenças.</div>' : ''}${onTable()}`) + (flOn() ? flPanel() : '')
    + panel(onTri() ? 'Confrontos diretos' : 'Confronto direto', '⚔️', (o.du.map(m => `<div class="rowb" style="cursor:default"><div class="g"><b>${onRs(m)}</b><div><small>${fd(m.d)} • ${CONTN[m.k] || ONTN[m.k] || ''}</small></div></div></div>`).join('') + nx.map(([ev, m]) => `<div class="rowb" style="cursor:default"><div class="g"><b>${T(m.h).name} x ${T(m.a).name}</b><div><small>${fd(ev.date)} • ${m.comp}</small></div></div><span class="badge b-c">marcado</span></div>`).join('')) || '<div class="mu">Nenhum jogo entre vocês marcado por enquanto. Pode sair nas copas.</div>') + (typeof duPanel === 'function' ? duPanel() : '')
    + panel('Suas propostas em aberto', '📨', o.props.map(z => `<div class="rowb" data-a="player" data-id="${z.pid}"><div class="g"><b>${P(z.pid).name}</b><div><small>${money(z.fee)} • esperando ${onNm(P(z.pid).club)}</small></div></div></div>`).join('') || `<div class="mu">Abra um jogador do ${onJoin(onOts().map(id => T(id).name), ' ou do ')} para mandar uma proposta.</div>`)
    + panel(onTri() ? 'Mercado dos três' : 'Mercado dos dois', '🔁', o.log.slice(0, 15).map(z => `<div class="rowb" style="cursor:default"><div class="g"><b>${z.n}</b> <small>${z.pos} • ${z.ov}</small><div><small>${cn(z.f)} → ${cn(z.t)} • ${fd(z.d).slice(0, 5)}</small></div></div></div>`).join('') || '<div class="mu">Ninguém se mexeu ainda.</div>')
    + panel('Sala ' + o.code, '🔑', `<button class="btn ghost" style="width:100%" data-a="slotswap">Voltar à tela inicial</button><div class="sp"></div><button class="btn red" style="width:100%" data-a="onquit">Sair de vez desta temporada</button>`);
}
{ const h = header; header = function () { if (!G.on) return h(); return h().replace('</div></div>', () => `</div><div class="onst" data-a="tab" data-v="on">${onStatus()}</div></div>`); };
  const b = actBar; actBar = function () {
    if (!G.on) return b(); const o = G.on, bar = (t1, t2, bt) => `<div class="act"><div class="t"><b>${t1}</b><span class="mu">${t2}</span></div>${bt}</div>`;
    if (o.over) { const px = o.px || [], pd = onPend(px), l = onSl().filter(i => !onGone(i) && px[i]); return bar(px[o.slot] ? 'Esperando ' + onNks(pd) : 'Temporada encerrada', px[o.slot] ? 'para começar ' + (G.year + 1) : l.length ? onNks(l) + (l.length > 1 ? ' já querem' : ' já quer') + ' jogar ' + (G.year + 1) : 'Resultado e próxima temporada', '<button class="btn gold" data-a="onend">🏁 Resultado</button>'); }
    if (elOpen()) return bar('Monte o seu elenco', elNum(), '<button class="btn gold" data-a="elgo">Escolher</button>');
    const my = o.done[o.slot] || o.sent === o.rd; if (ONS.sim) return bar('⏩ Simulando', onSimTo(), '<button class="btn red" data-a="onsimx">Parar</button>');
    if (!my && onMine()) return flOn() && !onPvp(onMine()) ? b().replace(/<button class="btn gold" data-a="play">/, m => '<button class="btn ghost" data-a="onsim" title="Simular" aria-label="Simular" style="margin-right:6px">⏩<span class="bjs">Simular</span></button>' + m) : b();
    if (o.duel && !ddMy()) return bar(onJoin(o.duel.nk.map(nwe), ' x '), `<span id="ddw">${ddWTx(o.duel)}</span>`, '<span class="onsp" aria-hidden="true"></span>');
    const pd = onPend(o.done), far = o.done[o.slot] && (onFar(pd) || ONS.err === 2);
    return bar(o.done[o.slot] ? 'Esperando ' + onNks(pd) : 'Enviando…', far ? onNks(pd) + (pd.length > 1 ? ' estão offline' : ' está offline') : 'Enquanto isso, mexa no elenco e no mercado', far && ONS.err !== 2 ? '<button class="btn gold" data-a="onauto">⏩ Seguir</button>' : '<span class="onsp" aria-hidden="true"></span>');
  }; }
const onNo = () => alert2('Isso fica desligado na temporada online, para todos jogarem com as mesmas regras.');
{ const W = (k, f) => { const o = A[k]; A[k] = function (d, e, x) { return G && G.on ? f(d, e, x, o) : o.call(A, d, e, x); }; };
  ['jobacc', 'selacc', 'cdopen', 'cdgo', 'cpnew', 'cpok', 'sackset', 'jurjan', 'ambset', 'xauto', 'yauto', 'playq', 'exportsave', 'importsave', 'xfem', 'xkl'].forEach(k => { if (A[k]) W(k, onNo); });
  W('newgame', () => A.slotswap());
  W('renewgo', (d, e, x, f) => { if (G.on.px && G.on.px[G.on.slot]) { alert2('Você já pediu a próxima temporada. Agora só depois da virada.'); return; } f.call(A, d, e, x); if (G.on.over) onCtList(); });
  W('play', () => {
    const o = G.on, um = onMine(), ev = G.cal[G.ci]; if (o.over) { onEndModal(); return; } if (elOpen()) { elModal(); return; } if (!um || o.done[o.slot] || o.sent === o.rd) return;
    if (finGate()) return; onPrep(ev, um); const pvp = onPvp(um), g = G;
    if (!pvp && lvStart(() => advance(), () => ({}))) { const rd = o.rd; if (LVS) LVS.send = pl => { if (G !== g) return; if (o.rd === rd) onReady(pl); }; return; }
    onReady(null); render(); if (pvp) onToast('⚔️ Você está em campo. O jogo começa quando ' + (onTri() ? 'todos terminarem a parte deles.' : onNks(onSl()) + ' também tocar em Jogar.'));
  });
  W('buy', d => { const p = P(+d.id), v = +($('#off').value || 0), y = +$('#yrs').value; onShow(onIsOt(p.club) ? Promise.resolve(onOffer(p.id, v, y)) : onDo('tryBuy', [p.id, v, y, false])); });
  W('buy2', d => { const id = +document.querySelector('[data-a=buy]').dataset.id; onShow(onDo('tryBuy', [id, +d.ask + .001, +$('#yrs').value, false])); });
  W('loanin', d => { if (onIsOt(P(+d.id).club)) { showMsg({ st: 'err', msg: 'Entre amigos só vale compra. Mande uma proposta.' }); return; } onShow(onDo('tryBuy', [+d.id, 0, 1, true])); });
  const S = (k, f, ar, then) => W(k, async d => { const g = G, r = await onDo(f, ar(d)); if (G !== g) return; if (r) alert2(r.msg || r); else then(); });
  S('acc', 'acceptOffer', d => [+d.id], () => render()); S('releasego', 'release', d => [+d.id], () => closeModal()); S('loanout', 'loanOut', d => [+d.id], () => closeModal()); S('promote', 'promoteYouth', d => [d.id], () => render()); S('scsign', 'scSign', d => [d.id], () => render());
  S('jurdef', 'jurDefend', d => [+d.id], () => render()); S('jurrec', 'jurRecorrer', d => [+d.id], () => render());
  W('rej', (d, e, x, o) => { const z = G.offers.find(q => q.id === +d.id); if (z && z.on) { onSend('nao', { pid: z.pid, c: z.club }); G.offers = G.offers.filter(q => q !== z); render(); } else o.call(A, d, e, x); }); }
{ const f = C.diff; C.diff = (v, e) => { if (G && G.on) { onNo(); render(); } else f(v, e); }; }
{ const f = closeModal; closeModal = function () { const l = !!liveTimer; f(); if (G && G.on && !l) setTimeout(() => { if (G && G.on && !LVS && ONS.q.length) onDrain(); }, 0); }; }

// ---------- sala: criar, entrar, esperar ----------
function onCard() {
  if (!TSB.url) return ''; const s = onInfo(), l = onLob(), x = v => nwe(String(v == null ? '' : v)), oc = s ? s.ocs || [s.oc] : []; let b;
  if (l) b = `<div class="cont" data-a="onlobby"><div style="font-size:28px;width:36px;text-align:center">⏳</div><div class="g"><b>Sala ${x(l.codigo)}${l.fl ? ' • 🔥 Modo livre' : ''}</b><div class="mu" style="font-size:12px">${l.n > 2 ? 'Esperando seus amigos entrarem' : 'Esperando seu amigo entrar'}</div></div><span class="gold" style="font-size:22px">›</span></div>`;
  else b = (s ? `<div class="cont" data-a="onresume" style="margin-bottom:8px">${oc.concat(s.c).every(onTm) ? `<div style="display:flex;gap:4px">${[s.c].concat(oc).map(c => onCr(c, 30)).join('')}</div>` : '<div style="font-size:28px;width:36px;text-align:center">👥</div>'}<div class="g"><b>${[s.c].concat(oc).map(x).join(' x ')}</b><div class="mu" style="font-size:12px">${s.over ? 'Encerrada' : 'Continuar'} • contra ${x(s.o)}</div></div><span class="btn gold sm">▶ Jogar</span></div>` : '')
    + `<div class="grid2"><button class="btn ${s ? 'ghost' : 'gold'}" data-a="onnew">Criar sala</button><button class="btn ghost" data-a="onjoin">Entrar com código</button></div><div class="cont flbt" data-a="onlivre" role="button"><div class="fli">🔥</div><div class="g"><b>Modo livre</b><div class="mu" style="font-size:12px">Todas as competições numa temporada só</div></div><span class="gold" style="font-size:22px">›</span></div>`;
  return `<div class="stit">Temporada online com amigos<i></i></div>${b}${typeof duCard === 'function' ? duCard() : ''}<div class="mu" style="font-size:12px;margin:6px 0 10px">De 2 a 3 jogadores no mesmo campeonato, uma temporada depois da outra, e com um mercado só: se um levar o jogador, ninguém mais leva.</div>`;
}
// escolha do clube, com escudo: o clube escolhido fica em #onc (nome) e a lista mostra uma série por vez
const onTm = n => { const c = CLUBS.find(x => x[0] === n), l = c || LOW.find(x => x[0] === n); return l ? { name: l[0], short: l[1], c1: l[3], c2: l[4], pat: l[c ? 7 : 6], uf: l[2] } : null; }, onCr = (n, z) => { const t = onTm(n); return t ? crest(t, z) : ''; };
const OCP = { d: 1, q: '', busy: [] };   // série aberta, busca e clubes já escolhidos na sala
function onRows() { const q = norm(OCP.q), v = $('#onc').value, l = onClubs.filter(c => q ? norm(c.n + ' ' + onTm(c.n).uf).includes(q) : c.d === OCP.d);
  return l.map(c => { const no = OCP.busy.includes(c.n); return `<div class="oncl ${c.n === v ? 'on' : ''} ${no ? 'no' : ''}" data-a="onpick" data-id="${c.id}" role="button" aria-pressed="${c.n === v}">${onCr(c.n, 30)}<div><b>${c.n}</b><small>${no ? 'É do seu amigo' : `Série ${'ABCD'[c.d - 1]} • ${onTm(c.n).uf}`}</small></div></div>`; }).join('') || '<div class="mu" style="padding:14px;grid-column:1/-1;text-align:center">Nenhum clube encontrado.</div>'; }
const onSelIn = () => { const n = $('#onc').value, c = onClubs.find(x => x.n === n); return `${onCr(n, 44)}<div class="g"><b style="font-size:18px">${n}</b><div class="mu" style="font-size:12px">Série ${'ABCD'[c.d - 1]} • ${onTm(n).uf}</div></div>`; };
function onPk(keep) { const e = $('#onl'); if (!e) return; const y = e.scrollTop; $('#onsel').innerHTML = EI(onSelIn()); e.innerHTML = EI(onRows()); e.scrollTop = keep ? y : 0; document.querySelectorAll('#onser .chip').forEach(c => c.classList.toggle('on', !OCP.q && +c.dataset.v === OCP.d)); }
const onSel = () => { const c = onClubs.find(x => x.id === pick.id) || onClubs[0]; OCP.d = c.d; OCP.q = ''; OCP.busy = []; return `<input type="hidden" id="onc" value="${c.n}"><div class="onsel" id="onsel"></div><div class="subs" id="onser" style="padding:8px 0 6px">${[1, 2, 3, 4].map(d => `<div class="chip" data-a="onser" data-v="${d}">Série ${'ABCD'[d - 1]}</div>`).join('')}</div><input type="text" id="onq" placeholder="Buscar clube ou estado" autocomplete="off"><div class="onl" id="onl"></div>`; };
function onForm(code, fl) {
  const j = code != null, s = onInfo();
  openModal(`${X()}<h3>${j ? 'Entrar na sala do amigo' : fl ? '🔥 Modo livre' : 'Criar sala'}</h3>${fl ? flIntro() : ''}<input type="hidden" id="onfl" value="${fl ? 1 : ''}">${s && !s.over ? '<div class="msg err">Você já tem uma temporada online em andamento. Ao começar outra, ela será substituída. O histórico dos duelos continua guardado.</div>' : ''}${j ? `<div class="lab">Código da sala</div><input type="text" id="onk" maxlength="6" autocapitalize="characters" autocomplete="off" value="${nwe(code)}" style="text-transform:uppercase;letter-spacing:4px;font-size:20px">` : ''}
  ${j ? '' : `<div class="lab">Quantos jogadores na sala?</div><div class="subs" id="onqt" style="padding:0 0 6px">${[2, 3].map(v => `<div class="chip ${v === 2 ? 'on' : ''}" data-a="onqtd" data-v="${v}">${v} jogadores</div>`).join('')}</div>`}<div class="lab">Seu nome</div><input type="text" id="onn" maxlength="16" autocomplete="off" value="${nwe(pick.coach || '')}"><div class="lab">Seu clube</div>${onSel()}<div class="lab">Seu elenco</div>${elChips('ondrs', 0, 'ondr', 1)}${j ? '<div id="oni"></div>' : `<div class="lab">Com quantos milhões todos começam?</div><div class="subs" id="onmc" style="padding:0 0 6px;flex-wrap:wrap">${ONMON.map(v => `<div class="chip ${v ? '' : 'on'}" data-a="onmon" data-v="${v}">${v === 1000 ? 'R$1 bi' : v ? money(v) : 'Normal do clube'}</div>`).join('')}</div><input type="number" id="onmv" inputmode="numeric" min="1" max="${INJ_MAX}" placeholder="Outro valor, em R$ milhões (máx. ${INJ_MAX})" autocomplete="off">`}<div class="sp"></div><div id="onm"></div><button class="btn gold" style="width:100%" id="ongo" data-a="${j ? 'onjoingo' : 'onnewgo'}">${j ? 'Entrar na sala' : 'Criar sala'}</button><div class="mu" style="font-size:12px;margin-top:8px">${j ? 'O dinheiro inicial é o que seu amigo escolheu ao criar a sala.' : 'O valor é o mesmo para todos, e os amigos veem antes de entrar.'} Dificuldade normal.</div>`); onPk(); const e = $('#onl .on'); if (e) $('#onl').scrollTop = Math.max(0, e.offsetTop - $('#onl').offsetTop - 60);
}
async function onGo(fn, body, then) {
  const b = $('#ongo'), m = $('#onm'), say = t => { if ($('#onm')) $('#onm').innerHTML = `<div class="msg err">${t}</div>`; }, nk = $('#onn').value.replace(/[<>&"'`\\]/g, '').trim(); if (!nk) { say('Digite o seu nome.'); return; }
  b.disabled = true; m.innerHTML = '<div class="msg">Falando com o servidor…</div>'; try {
    const dr = !!$('#ondr .on[data-v=e]'); let sf = onTxt(Object.assign({}, body, { dr })); if (fn === 'ts_entrar') { const v = await onRpc('ts_ver', { p_codigo: body.p_codigo }); if (v && v.jogadores.some(j => onClubN(j) === $('#onc').value)) throw new Error('clube_ocupado'); if (v) sf = onTxt({ n: onSize(v), dr }); }
    const r = await onRpc(fn, Object.assign({}, body, { cx: undefined, n: undefined, fl: undefined }, { p_nick: nk, p_clube: $('#onc').value + sf })); then(r); } catch (e) { say(onMsg(e)); if ($('#ongo')) $('#ongo').disabled = false; }
}
const onLobSet = (r, room) => localStorage.setItem(ONLOB, JSON.stringify({ token: r.token, lugar: r.lugar, codigo: room.codigo, cx: onCaixa(room), n: onSize(room), fl: onLv(room) ? 1 : 0, js: room.jogadores.map(j => ({ l: j.lugar, k: j.nick, c: onClubN(j), e: onDr(j) ? 1 : 0 })) }));
const onLobL = l => (l.js || []).map(j => `<div class="rowb" style="cursor:default">${onCr(j.c, 30)}<div class="g"><b>${l.lugar === j.l ? 'Você' : nwe(j.k)}</b><div><small>${nwe(j.c)}${j.e ? ' • vai montar o elenco' : ''}</small></div></div><span class="neon">✓</span></div>`).join('') + `<div class="msg" style="margin-top:10px">⏳ ${(l.n || 2) - (l.js || [0]).length > 1 ? 'Faltam 2 amigos' : 'Falta 1 amigo'}. A temporada começa sozinha quando a sala ficar completa.</div>`;
function onLobby() {
  const l = onLob(); if (!l) return; const cx = l.cx || 0, tri = l.n > 2, tx = 'Bora jogar uma temporada ' + (tri ? 'de 3 jogadores' : 'um contra o outro') + (l.fl ? ' no modo livre do Brassfut, com todas as competições?' : ' no Brassfut?') + ' Entra na minha sala: ' + l.codigo + (cx ? '. Todos começam com ' + money(cx) + '.' : '') + '\n' + ONSITE + '?sala=' + l.codigo;
  openModal(`${X()}<h3>${l.lugar ? 'Você entrou na sala' : 'Sala criada'}</h3>${l.fl ? '<div class="msg ok">🔥 <b>Modo livre</b>: todas as competições na mesma temporada.</div>' : ''}<div class="mu">Passe este código para ${tri ? l.lugar ? 'quem falta' : 'os seus 2 amigos' : 'o seu amigo'}:</div><div class="num" style="font-size:44px;letter-spacing:8px;text-align:center;font-weight:700;margin:10px 0" id="oncode">${nwe(l.codigo)}</div><div class="grid2"><a class="btn gold" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(tx)}">WhatsApp</a><button class="btn ghost" data-a="oncopy">Copiar convite</button></div><div class="mu" style="margin:10px 0;text-align:center">💰 ${onMonTx(cx)}</div><div id="onlj">${onLobL(l)}</div><button class="btn ghost sm" style="width:100%" data-a="oncancel">${l.lugar ? 'Sair da sala' : 'Cancelar sala'}</button>`);
  ONS.inv = tx; onLobT();
}
function onLobT() { clearTimeout(ONS.lob); ONS.lob = setTimeout(async () => { const l = onLob(); if (!l || G) return;
  try { const r = await onRpc('ts_ler', { p_token: l.token, p_desde: 0 }), z = onLob(); if (G || !z || z.token !== l.token) return; if (r.sala.jogadores.length >= onSize(r.sala)) { onStart(l, r.sala); return; } if (r.sala.jogadores.length !== (l.js || [0]).length) { onLobSet(l, r.sala); if ($('#onlj')) $('#onlj').innerHTML = EI(onLobL(onLob())); } }
  catch (e) { if (e.message === 'token_invalido') { const on = !!$('#onlj'); try { localStorage.removeItem(ONLOB); } catch (z) { } if (on) $('#modal').innerHTML = ''; render(); if (l.lugar) alert2('A sala foi cancelada por quem criou.'); return; } } onLobT(); }, 2500); }
async function onLobX() {   // desiste antes de começar: libera o lugar (quem criou apaga a sala); se a sala já encheu, avisa os outros
  const l = onLob(); clearTimeout(ONS.lob); try { localStorage.removeItem(ONLOB); } catch (e) { } closeModal(); render(); if (!l) return; let ok = false; try { ok = await onRpc('ts_desistir', { p_token: l.token }); } catch (e) { ok = e.message === 'token_invalido'; }
  if (!ok) try { await onRpc('ts_enviar', { p_token: l.token, p_tipo: 'sair', p_chave: 'sair', p_dados: {} }); } catch (e) { }
}
Object.assign(A, {
  onnew() { onForm(); }, onlivre() { onForm(null, 1); }, onsim() { onSimAsk(); }, onsimgo(d) { closeModal(); onSimOn(d.v); }, onsimx() { onSimOff(); render(); }, onjoin() { onForm(''); }, onlobby() { onLobby(); }, onresume() { onResume(); }, onend() { onEndModal(); }, onct() { onCtList(); },
  onnext() { const o = G.on; if (!o.over || o.px && o.px[o.slot] || o.out.some(x => x.t === 'prox')) return; onSend('prox', { y: G.year, cv: onCv(), card: onCard1() }, 'x' + G.year); onEndModal(); render(); },
  onnexta() { const o = G.on; if (o.over) onPend(o.px).filter(onAway).forEach(w => onSend('prox', { y: G.year, a: 1, w }, 'xa' + G.year + '.' + w)); },
  ondrs(d) { elPick('ondr', d); },
  onqtd(d) { document.querySelectorAll('#onqt .chip').forEach(c => c.classList.toggle('on', c.dataset.v === d.v)); },
  onser(d) { OCP.d = +d.v; OCP.q = $('#onq').value = ''; onPk(); }, onpick(d) { const c = onClubs.find(x => x.id === +d.id); if (OCP.busy.includes(c.n)) return; $('#onc').value = c.n; onPk(true); },
  onres() { if (ONS.out) resultsModal(ONS.out); },
  onmon(d) { document.querySelectorAll('#onmc .chip').forEach(c => c.classList.toggle('on', c.dataset.v === d.v)); $('#onmv').value = ''; },
  onnewgo() { const on = document.querySelector('#onmc .on'), cx = injClean($('#onmv').value) || (on ? +on.dataset.v : 0), n = +document.querySelector('#onqt .on').dataset.v; onGo('ts_criar', { cx, n, fl: !!$('#onfl').value }, r => { onLobSet(r, r.sala); render(); onLobby(); }); },
  onjoingo() { const k = $('#onk').value.trim().toUpperCase(); if (k.length !== 6) { $('#onm').innerHTML = '<div class="msg err">O código tem 6 letras e números.</div>'; return; } onGo('ts_entrar', { p_codigo: k }, r => { if (r.sala.jogadores.length >= onSize(r.sala)) { onStart(r, r.sala); return; } onLobSet(r, r.sala); render(); onLobby(); }); },
  oncopy() { nwCopy(ONS.inv); }, oncancel() { onLobX(); },
  onauto() { const o = G.on; onPend(o.done).filter(onAway).forEach(w => onSend('auto', { rd: o.rd, w }, 'a' + o.rd + '.' + w)); render(); },
  onquit() { openModal(`${X()}<h3>Sair de vez?</h3><div class="mu">A temporada some deste aparelho e ${onPend().length > 1 ? onNks(onPend()) + ' continuam' : onNks(onSl()) + ' segue'} sem você. O histórico dos duelos continua guardado. Para só dar uma pausa, use <b>Voltar à tela inicial</b>.</div><div class="sp"></div><button class="btn red" style="width:100%" data-a="onquitgo">Sair de vez</button>`); },
  async onquitgo() { const o = G.on; clearTimeout(saveT); saveT = null; G = null; queue = []; try { localStorage.removeItem(ONKEY); localStorage.removeItem(ONINF); } catch (e) { } delete SVDB.raw.on; svIdb('readwrite', st => st.delete('on')).catch(() => { }); $('#modal').innerHTML = ''; render(); for (const t of [o.tok, o.nx && o.nx.tok]) if (t) try { await onRpc('ts_enviar', { p_token: t, p_tipo: 'sair', p_chave: 'sair', p_dados: {} }); } catch (e) { } }
});
{ const s = document.createElement('style'); s.textContent = '.onsel{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--go);border-radius:12px}.onl{display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:232px;overflow-y:auto;margin-top:8px;overscroll-behavior:contain}.oncl{display:flex;align-items:center;gap:8px;padding:7px 8px;border:1px solid #ffffff1f;border-radius:10px;cursor:pointer;min-width:0}.oncl>div{min-width:0}.oncl b,.oncl small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oncl b{font-size:14px}.oncl small{font-size:11px;opacity:.7}.oncl.on{border-color:var(--go);background:#ffffff14}.oncl.no{opacity:.45;cursor:default}#ddst{font-size:12px;text-align:center;min-height:18px;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ddst.on{color:var(--go);font-weight:700}.ddpk{display:inline-flex;gap:3px;margin:0 7px;vertical-align:middle}.ddpk i{width:9px;height:9px;border-radius:50%;border:1px solid var(--tx3)}.ddpk .g{background:var(--ok);border-color:var(--ok)}.ddpk .e{background:var(--da);border-color:var(--da)}.lvag[hidden]{display:none}#ddpk:not([hidden])~#ddst:not(.on){display:none}#onts{position:fixed;left:50%;top:12px;transform:translate(-50%,-140%);z-index:9999;width:max-content;max-width:min(92vw,460px);background:#10231a;color:#fff;border:1px solid var(--gold);border-radius:12px;padding:10px 14px;font-size:14px;box-shadow:0 8px 24px #0009;transition:transform .25s;pointer-events:none}#onts.on{transform:translate(-50%,0)}.onst{display:inline-block;font-size:12px;cursor:pointer;margin-top:2px;opacity:.9}#app .onduel td,#modal .onduel td{padding:5px 4px;width:30%;text-align:center!important}#app .onduel td:nth-child(2),#modal .onduel td:nth-child(2){width:40%}#app .onduel.tri td,#modal .onduel.tri td{width:24%}#app .onduel.tri td:first-child,#modal .onduel.tri td:first-child{width:28%;text-align:left!important}.act .t #ddw,.act .t #ddw b{display:inline}.onnm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.onsp{width:22px;height:22px;border-radius:50%;border:3px solid #fff3;border-top-color:var(--gold);animation:onsp 1s linear infinite;flex:none;margin:0 10px}@keyframes onsp{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.onsp{animation:none}#onts{transition:none}}'; document.head.appendChild(s); }
// ao digitar o código, mostra a sala (quem criou, clube e dinheiro inicial) antes de entrar
async function onPeek() { const k = $('#onk'), e = $('#oni'); if (!k || !e) return; const c = k.value.trim().toUpperCase(); e.innerHTML = ''; if (c.length !== 6) { if (OCP.busy.length) { OCP.busy = []; onPk(true); } return; }
  try { const r = await onRpc('ts_ver', { p_codigo: c }); if (!$('#oni') || $('#onk').value.trim().toUpperCase() !== c) return; const js = r ? r.jogadores : [], j = js[0], n = j ? onSize(r) : 2; OCP.busy = js.map(onClubN); if (OCP.busy.includes($('#onc').value)) $('#onc').value = onClubs.find(x => !OCP.busy.includes(x.n)).n; onPk(true);
    $('#oni').innerHTML = EI(!j ? `<div class="msg err" style="margin-top:10px">${ONERR.sala_nao_existe}</div>` : js.length >= n ? `<div class="msg err" style="margin-top:10px">${ONERR.sala_cheia}</div>` : `<div class="msg ok" style="margin-top:10px;display:flex;align-items:center;gap:10px">${js.map(x => onCr(onClubN(x), 40)).join('')}<div>${onLv(r) ? '🔥 <b>Modo livre</b>: todas as competições numa temporada só.<br>' : ''}Sala de <b>${nwe(j.nick)}</b> para ${n} jogadores. ${js.map(x => `${nwe(x.nick)} vai de <b>${nwe(onClubN(x))}</b>${onDr(x) ? ' e vai montar o elenco' : ''}.`).join(' ')} 💰 ${onMonTx(onCaixa(r))}</div></div>`); } catch (x) { } }
document.addEventListener('input', e => { if (e.target.id === 'onk') onPeek(); else if (e.target.id === 'onq') { OCP.q = e.target.value.trim(); onPk(); } else if (e.target.id === 'onmv') document.querySelectorAll('#onmc .chip').forEach(c => c.classList.toggle('on', !e.target.value && c.dataset.v === '0')); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && G && G.on) onKick(); });
if (!G) { render(); if (onLob()) onLobT(); const m = /[?&]sala=([A-Za-z0-9]{6})\b/.exec(location.search); if (m) { try { history.replaceState(null, '', location.pathname); } catch (e) { } if (!onLob()) { onForm(m[1].toUpperCase()); onPeek(); } } }

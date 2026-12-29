/* Gestão FC: o auxiliar que escala o time (escalação automática da carreira e da temporada online). Prefixo ea.
   O index.html cuida do cansaço (abRecover, abFatigue), do plano de jogos (abPlan) e da importância (abImp); aqui ficam a escolha dos 11 e as explicações.
   - Poupar alguém tem preço: o titular cansado só sai se o time não perder força demais, e quem tem uma semana de descanso pela frente não precisa sair.
   - Trocar um jogador na mão vale para o próximo jogo (G.ab.mn) e não desliga mais o automático.
   - Cada jogador pode ficar marcado (G.ab.fx): 't' joga sempre que puder, 'f' fica fora da escalação automática.
   - Tática automática, ligada por padrão: formação (G.ab.fm) e estilo (G.ab.st) são escolhidos conforme o adversário, com a mesma conta de gols esperados da partida (simLam). Mudar na mão vale para o próximo jogo (G.ab.mn e G.ab.ms). O estilo funciona mesmo com a escalação automática desligada.
   Nada aqui sorteia: a partida ao vivo ensaia o dia numa cópia do save e precisa chegar ao mesmo time. G.ab é pessoal no online. */
'use strict';
const EA_FX = [['', 'Normal', 'o auxiliar decide'], ['t', '📌 Joga sempre', 'titular em todo jogo que puder'], ['f', '🚫 Não escalar', 'fica fora até você mudar']];
const eaKey = m => [G.me, G.year, m.k, m.h, m.a].join('|');
const eaMn = m => { const x = m && abCfg().mn; return x && x.k === eaKey(m) && FORMS[x.form] && x.lu.length === 11 ? x : null; };
const eaOn = () => !!(G && !G.mode && G.teams && (abCfg().on || abCfg().st));   // o auxiliar mexe em algo antes do jogo: escalação, formação ou só o estilo
const eaMs = m => { const x = m && abCfg().ms; return x && x.k === eaKey(m) && STY[x.y] ? x.y : ''; };   // estilo escolhido na mão para este jogo
const eaFx = id => (abCfg().fx || {})[id] || '';
const eaPin = p => !abOn() || p.club !== G.me ? '' : eaFx(p.id) === 't' ? '📌' : eaFx(p.id) === 'f' ? '🚫' : '';
const eaVx = p => G.vt && !G.on && !G.mode && G.vt.c === G.me && G.vt.x[p.id] || null;   // fase (f) e jogos seguidos no banco (b), do vestiário
const eaNm = id => nwe((P(id) || {}).name || '');

// ---------- importância na liga: o que ainda está em jogo na tabela ----------
function eaLeague(ev, m) {   // [importância, motivo]
  const key = flOn() && ev.l != null ? ev.l : lkey(me()), t = tIn(key, G.me), st = standings(key), n = st.length, pos = st.findIndex(x => x.id === G.me), tot = (G.fix[key] || []).length || 38, left = tot - (ev.round || 0);
  if (pos < 0 || n < 6) return [.6, '']; if ((ev.round || 0) < tot * .45) return [.58, 'primeira metade do campeonato'];
  const pt = x => x.s.p, mine = pt(t), reach = left * 3, near = Math.min(7, Math.max(3, reach * .5)), Z = oddsZones(LGS.includes(key) ? key : DK[dv(me())], n);
  const gap = b => pos <= b ? st[b + 1] ? mine - pt(st[b + 1]) : 99 : pt(st[b]) - mine;   // distância para quem está do outro lado da linha
  let v = 0, w = '';
  Z.forEach(([l, a, b]) => {
    if (l === 'Queda') { const g = gap(a - 1); if (g <= Math.min(near, 6) && g <= reach && .92 > v) { v = .92; w = 'briga contra o rebaixamento'; } }
    else if (b === 0) { const g = gap(0); if (g <= near && g <= reach && .93 > v) { v = left <= 5 ? .97 : .93; w = 'briga pelo título'; } }
    else { const g = gap(b); if (g <= Math.min(near, 6) && g <= reach && .8 > v) { v = left <= 5 ? .86 : .8; w = 'briga por vaga: ' + l; } }
  });
  if (!v) { const open = Z.some(([l, a, b]) => gap(l === 'Queda' ? a - 1 : b) <= reach); if (!open) return [.3, 'nada mais em jogo na tabela']; v = .62; }
  const o = m && st.find(x => x.id === (m.h === G.me ? m.a : m.h)); if (o && w && Math.abs(pt(o) - mine) <= 4) { v = Math.min(1, v + .05); w += ', confronto direto'; }
  return [v, w];
}

// ---------- formação e estilo contra o adversário ----------
function eaRival(ev, m) {   // o que não muda entre as opções; null se não dá para prever
  const o = T(m.h === G.me ? m.a : m.h); if (!o || !o.squad || o.squad.length < 11 || hum(o.id)) return null;
  const pv = ambPrev(Object.assign({}, m, { ev })), P0 = wxP(pv.wx), pub = pv.pub || { pts: 0 }, s = String(evInfo(ev).st || '').toLowerCase(), ida = koIda(ev, m), hm = m.h === G.me;
  return { o, hm, olu: autoLineup(o, o.form), amb: { wx: pv.wx, pub, g: P0.g, eq: P0.eq, hot: pv.wx && pv.wx.k === 'cal' }, opt: { neu: !!(m.arena || pub.neu), fr: m.k === 'fr' },
    dif: ida ? (hm ? 1 : -1) * (ida[0] - ida[1]) : null, ko: !!ida || (ev.type !== 'liga' && !/\(ida\)/.test(s) && /final|quartas|oitavas|avos|play-?off|repescagem/.test(s)) };
}
function eaOdds(R0, form, style, lu) {   // { w, d, l } em %, v = o que interessa (pontos na liga, classificação no mata-mata)
  const t = Object.assign(Object.create(me()), { form, style }), r = R0.hm ? simLam(t, R0.o, lu, R0.olu, R0.opt, R0.amb) : simLam(R0.o, t, R0.olu, lu, R0.opt, R0.amb), x = R0.hm ? r.lh : r.la, y = R0.hm ? r.la : r.lh;
  const po = l => { const a = [Math.exp(-l)]; for (let i = 1; i < 11; i++) a.push(a[i - 1] * l / i); return a; }, A0 = po(x), B0 = po(y); let w = 0, d = 0, l = 0, q = 0;
  A0.forEach((p, i) => B0.forEach((z, j) => { const c = p * z, g = i - j + (R0.dif || 0); if (i > j) w += c; else if (i === j) d += c; else l += c; q += g > 0 ? c : g === 0 ? c / 2 : 0; }));
  return { w: w * 100, d: d * 100, l: l * 100, v: R0.ko ? q : (3 * w + d) / 3 };
}
function eaBest(R0, forms, styles, av, cur) {   // melhor combinação com os disponíveis; cur = [formação, estilo] de hoje: pressionar (cartões e lesões) exige ganho maior e, na dica, mudar de formação também, como na aba Análise
  const fx = abCfg().fx || {}, val = (p, s) => { const f = fit(p.pos, s), v = p.ovr * fgMul(p) * f, k = fx[p.id]; return k === 'f' ? v * .4 : k === 't' && f >= .6 ? v + 1000 : v; }; let b = null;   // respeita os jogadores marcados
  forms.forEach(f => { const lu = abSolve(av, FORMS[f], val); if (lu.includes(null)) return; styles.forEach(s => { const o = eaOdds(R0, f, s, lu), k = o.v - (s === 'pre' && !(cur && cur[1] === 'pre') ? .01 : 0) - (cur && f !== cur[0] ? .017 : 0); if (!b || k > b.k + 1e-9) b = { form: f, style: s, lu, o, k }; }); });
  return b;
}
const eaOk = (p, ev) => !p.inj && !p.susp && !(p.bidd && p.bidd >= ev.date);
function eaAv(ev) { const all = me().squad.map(P).filter(Boolean), av = all.filter(p => eaOk(p, ev)); return av.length < 11 ? all : av; }

// ---------- a escolha dos 11 ----------
function eaNext(ev, off) {   // próximo jogo do time principal depois deste
  for (let i = G.cal.indexOf(ev) + 1; i < G.cal.length; i++) { const e = G.cal[i]; if (off && e.type === 'fr') continue; const m = userMatchOf(e); if (m && !YOUTH.includes(m.k)) return { e, m, d: abDays(ev.date, e.date), imp: abImp(e, m, false) }; }
  return null;
}
function eaPick(ev, m, full) {   // { lu, form, style, imp, iw, rest, md, nx, pend, mn, ban, why }; full = também explica
  const t = me(), a = abCfg(), md = abMode(ev, m), inf = {}, imp = abImp(ev, m, inf), av = eaAv(ev), fx = a.fx || {}, ids = new Set(av.map(p => p.id)), base = (p, s) => p.ovr * fgMul(p) * fit(p.pos, s);
  const mn = a.on ? eaMn(m) : { form: t.form || '4-4-2', lu: getLineup(t) }, ms = eaMs(m), sa = a.st && !ms; let form = mn ? mn.form : t.form || '4-4-2', style = ms || (sa ? 'eq' : t.style || 'eq'), R0 = null;   // contra um amigo no online não dá para prever: equilibrado
  if (a.fm || sa) try {
    R0 = eaRival(ev, m); const b = R0 && !mn && eaBest(R0, a.fm ? Object.keys(FORMS) : [form], sa ? Object.keys(STY) : [style], av); if (b) { form = b.form; style = b.style; } else if (a.fm && !mn) form = abBestForm(t);
  } catch (e) { NWERR.push('formação automática: ' + e.message); }
  const slots = FORMS[form], top = abSolve(av, slots, base), T1 = new Set(top), out = { form, style, imp, iw: inf.w || '', md, nx: inf.nx, top, ban: new Map(), pend: [], rest: [] };
  const sum = lu => lu.reduce((s, id, i) => s + (P(id) ? base(P(id), slots[i]) : 0), 0);
  if (mn) {   // escalação do técnico: só troca quem não pode jogar
    const us = new Set(mn.lu), lu = mn.lu.map(id => ids.has(id) ? id : null); out.mn = 1;
    lu.forEach((id, i) => { if (id != null) return; let b = null, bv = -1; av.forEach(p => { const v = base(p, slots[i]); if (!us.has(p.id) && v > bv) { bv = v; b = p; } }); if (b) { us.add(b.id); lu[i] = b.id; } });
    out.lu = lu;
    if (sa && R0 && !lu.includes(null)) { let bk = -1; Object.keys(STY).forEach(s => { const k = eaOdds(R0, form, s, lu).v - (s === 'pre' ? .01 : 0); if (k > bk + 1e-9) { bk = k; out.style = s; } }); }   // o time é do técnico, o estilo continua com o auxiliar
  } else {
    const low = md === 'res' || (a.rot && imp < .45), val = (p, s) => {
      const f = fit(p.pos, s), k = fx[p.id], x = eaVx(p); let v = p.ovr * fgMul(p) * f * vtAb(p, imp);
      if (x) v *= 1 + .012 * (x.f || 0) + (low && x.b >= 5 ? .03 : 0);   // empate técnico: a boa fase decide; jogo menor dá minutos a quem está parado
      if (low && p.age <= 21) v *= md === 'res' || a.rot === 2 ? 1.05 : p.pot - p.ovr >= 6 ? 1.03 : 1;
      if (md === 'res' && T1.has(p.id) && k !== 't') v *= .6;
      return k === 'f' ? v * .4 : k === 't' && f >= .6 ? v + 1000 : v;
    };
    let lu = abSolve(av, slots, val), np = 0;
    if (md !== 'res' && !lu.includes(null)) {
      const nx = eaNext(ev), no = nx && nx.e.type === 'fr' ? eaNext(ev, 1) : nx, gap = nx ? nx.d : 9;
      const thr = md === 'max' ? 90 : (md === 'rod' ? 45 : a.rot === 0 ? 95 : (a.rot === 1 ? 45 : 30) + imp * (a.rot === 1 ? 45 : 50)) + (gap >= 6 && a.rot < 2 ? 12 : 0), save = md !== 'max' && a.rot && nx && gap <= 4 && nx.imp - imp >= .2;
      const cap = md === 'max' || !a.rot ? 11 : (imp >= .6 ? 3 : 6) + (a.rot === 2 || md === 'rod' ? 3 : 0), c = [];
      lu.forEach(id => {
        const p = P(id), f = p.fg || 0; if (fx[id] === 't') return;
        if (no && md !== 'max' && (a.rot || md) && ev.type !== 'fr' && p.y === 2 && no.imp - imp >= .25) c.push([200 + p.ovr, id, 'pend', no.m.comp]);
        else if (f >= thr) c.push([f, id, 'fg']);
        else if (save && f > 20 && abRest({ fg: Math.min(100, f + 26), age: p.age, club: p.club }, gap) > 45) c.push([f - 100, id, 'nx', nx.m.comp]);
      });
      c.sort((x, y) => y[0] - x[0]);
      for (const [f, id, r, cp] of c) {   // cada descanso é aceito só se o preço em força do time couber na importância do jogo
        if (out.ban.size >= cap) break; if (r === 'pend' && np >= 2) continue; const l2 = abSolve(av.filter(p => p.id !== id && !out.ban.has(p.id)), slots, val); if (l2.includes(null)) continue;
        const lim = 4 + (1 - imp) * 12 * (a.rot === 2 || md === 'rod' ? 1.5 : 1) + (r === 'fg' ? Math.max(0, f - 70) * .5 : 0);
        if (sum(lu) - sum(l2) <= lim) { out.ban.set(id, [r, cp]); lu = l2; if (r === 'pend') np++; }
      }
    }
    out.lu = lu;
  }
  out.rest = top.filter(id => id != null && !out.lu.includes(id)); out.pend = out.rest.filter(id => (out.ban.get(id) || [])[0] === 'pend');
  if (full) try { out.tip = eaTip(ev, m, out, av); } catch (e) { NWERR.push('dica do auxiliar: ' + e.message); }
  if (full) try { out.why = eaWhy(out, ev, fx, low_(md, a, imp)); out.str = [sum(out.lu) / 11, sum(top) / 11]; } catch (e) { NWERR.push('explicação da escalação: ' + e.message); }
  return out;
}
const low_ = (md, a, imp) => md === 'res' || (a.rot && imp < .45);
function eaWhy(r, ev, fx, low) {   // compara com os 11 melhores do elenco inteiro: quem saiu, quem entrou e por quê
  const slots = FORMS[r.form], all = me().squad.map(P).filter(Boolean), X0 = abSolve(all, slots, (p, s) => p.ovr * fit(p.pos, s)), S0 = new Set(X0), S1 = new Set(r.lu), ins = r.lu.map((id, i) => [id, slots[i]]).filter(([id]) => !S0.has(id)), L = [];
  X0.forEach((id, i) => {
    if (S1.has(id)) return; const p = P(id), b = r.ban.get(id), s = slots[i]; let k = -1, kv = -1; ins.forEach(([q, z], j) => { const v = (z === s ? 2 : POSG[z] === POSG[s] ? 1 : 0) + fit(P(q).pos, s); if (v > kv) { kv = v; k = j; } });
    const [q, qs] = k >= 0 ? ins.splice(k, 1)[0] : [null, ''], Q = q != null && P(q), x = Q && eaVx(Q), pf = Math.round(100 - (p.fg || 0));
    const w = p.inj ? `lesionado (${p.inj} sem.)` : p.susp ? 'suspenso' : p.bidd && p.bidd >= ev.date ? 'à espera do BID' : r.mn ? 'escolha sua' : fx[id] === 'f' ? 'marcado para não jogar' : b && b[0] === 'pend' ? 'pendurado, guardado para ' + b[1] : b && b[0] === 'nx' ? 'descansa para ' + b[1] : b ? `cansado (${pf}% de fôlego)` : r.md === 'res' ? 'jogo de reservas' : q != null && fx[q] === 't' ? 'cede a vaga' : (p.fg || 0) > 45 ? `cansado (${pf}% de fôlego)` : vtMul(p) < 1 ? 'insatisfeito, rende menos' : (eaVx(p) || {}).f <= -.3 ? 'em má fase' : 'disputa parelha pela vaga';
    const y = !Q || r.mn ? '' : fx[q] === 't' ? 'joga sempre' : vtAb(Q, r.imp) > 1.03 ? 'promessa de jogos' : low && x && x.b >= 5 ? 'pouco usado, ganha minutos' : low && Q.age <= 21 ? 'jovem ganha minutos' : x && x.f >= .4 ? 'em boa fase' : '';
    L.push({ o: id, w, i: q, y, im: Q && fit(Q.pos, qs) < .85 ? qs : '' });
  });
  return L;
}

// ---------- trocas na mão, marcações e botões ----------
function eaHold(lu) {   // a troca vale para o próximo jogo e o automático continua ligado
  const nm = nextUserMatch(true), a = abCfg(); if (!nm) { a.on = 0; toastAb(); return; } a.mn = { k: eaKey(nm), form: me().form || '4-4-2', lu: lu.slice() };
}
function eaClean(nm) { const a = abCfg(); ['mn', 'ms'].forEach(k => { if (a[k] && (!nm || a[k].k !== eaKey(nm))) delete a[k]; }); }
function eaHoldSt(y) { const nm = nextUserMatch(true); if (!eaOn() || !abCfg().st) return; if (nm) abCfg().ms = { k: eaKey(nm), y }; else abCfg().st = 0; }   // o mesmo para o estilo
function eaTat(v) { const a = abCfg(); delete a.mn; delete a.ms; if (v) a.on = 1; a.fm = a.st = v; }   // liga ou desliga a tática automática inteira
function eaBar() {   // aviso em cima do campinho
  if (!abOn() || !eaMn(nextUserMatch(true))) return '';
  return `<div class="msg ok eab"><span>✋ <b>Escalação sua para o próximo jogo.</b> Depois dele, o auxiliar volta a escalar.</span><div class="grid2"><button class="btn sm" data-a="eaundo">Desfazer</button><button class="btn sm ghost" data-a="abtog">Sempre eu</button></div></div>`;
}
function eaMine(p) {   // quadro na ficha de um jogador seu
  if (!abOn() || p.club !== G.me) return ''; const v = eaFx(p.id);
  return `<div class="lab">Na escalação automática</div><div class="eax">${EA_FX.map(([k, n]) => `<button type="button" class="chip ${v === k ? 'on' : ''}" data-a="eafx" data-id="${p.id}" data-v="${k}">${n}</button>`).join('')}</div><div class="mu" style="font-size:12px;margin-top:4px">${nwe(p.name)}: ${EA_FX.find(x => x[0] === v)[2]}.</div>`;
}
Object.assign(A, {
  eaundo() { delete abCfg().mn; CPS.s = null; CPS.msg = ''; save(); render(); },
  eafx(d) { const a = abCfg(), id = +d.id; a.fx = a.fx || {}; if (d.v) a.fx[id] = d.v; else delete a.fx[id]; save(); if (d.k) render(); else playerModal(id); },
  east() { const a = abCfg(); a.st = a.st ? 0 : 1; delete a.ms; save(); render(); },
  eause(d) { const t = me(), a = abCfg(); delete a.mn; if (FORMS[d.f]) t.form = d.f; if (STY[d.s] && d.s !== t.style) { eaHoldSt(d.s); t.style = d.s; } t.lineup = autoLineup(t, t.form); save(); render(); }
});

// ---------- painel ----------
function eaTip(ev, m, r, av) {   // chance no próximo jogo e a melhor combinação de formação e estilo (chamada com o cansaço já no dia do jogo)
  const R0 = eaRival(ev, m), t = me(), a = abCfg(), pc = x => Math.round(x) + '%'; let h = '';
  const S1 = new Set(r.lu), low = Math.min(...r.lu.map(id => P(id)).filter(p => p.pos !== 'GL').map(p => p.ovr)), slots = FORMS[r.form];
  const no = r.mn ? [] : av.filter(p => !S1.has(p.id) && !r.ban.has(p.id) && p.pos !== 'GL' && !(a.fx || {})[p.id] && r.md !== 'res' && p.ovr >= low + 5 && !slots.includes(p.pos)).sort((x, y) => y.ovr - x.ovr).slice(0, 2);
  if (no.length) h += `<div class="mu" style="font-size:12px">Sem vaga da posição no ${r.form}: ${no.map(p => `<b>${nwe(p.name)}</b> (${p.pos}, ${p.ovr})`).join(' e ')}.</div>`;
  if (!R0 || r.lu.includes(null)) return h; const o = R0.o, now = eaOdds(R0, r.form, r.style, r.lu);
  h = `<div class="eac"><div style="width:${now.w}%" class="w"></div><div style="width:${now.d}%" class="d"></div><div style="width:${now.l}%" class="l"></div></div><div class="eal"><span>Vitória <b>${pc(now.w)}</b></span><span>Empate <b>${pc(now.d)}</b></span><span>Derrota <b>${pc(now.l)}</b></span></div><div class="mu" style="font-size:12px">${nwe(o.name)} deve jogar no ${o.form || '4-4-2'}, estilo ${(STY[o.style] || STY.eq)[0].toLowerCase()}.</div>` + h;
  if (r.mn || (a.fm && a.st)) return h;
  const b = eaBest(R0, Object.keys(FORMS), Object.keys(STY), av, [r.form, r.style]); if (!b || (b.form === r.form && b.style === r.style)) return h;
  const f0 = t.form, s0 = t.style, k0 = [a.fm, a.st]; let n;   // o time que o auxiliar escalaria de verdade com essa formação
  try { t.form = b.form; t.style = b.style; a.fm = a.st = 0; n = eaOdds(R0, b.form, b.style, eaPick(ev, m).lu); } finally { t.form = f0; t.style = s0; [a.fm, a.st] = k0; }
  if (n.v - now.v < .02) return h;
  const tx = R0.ko ? `a chance de passar vai de ${pc(now.v * 100)} para <b>${pc(n.v * 100)}</b>` : n.w - now.w >= 1 ? `a chance de vitória vai de ${pc(now.w)} para <b>${pc(n.w)}</b>` : `a chance de derrota cai de ${pc(now.l)} para <b>${pc(n.l)}</b>`;
  return h + `<div class="eat"><span>💡 Com <b>${b.form}</b> e <b>${STY[b.style][0].toLowerCase()}</b>, ${tx}.</span><button class="btn sm" data-a="eause" data-f="${b.form}" data-s="${b.style}">Usar</button></div>`;
}
function eaChanges(r) {
  const L = r.why || [], n = L.length; if (!n) return '<div class="msg ok" style="margin-top:8px">Força máxima: os 11 melhores do elenco estão em campo.</div>';
  return `<div class="lab">Mudanças no time ideal (${n})</div>${L.slice(0, 6).map(x => `<div class="ear" data-a="player" data-id="${x.i != null ? x.i : x.o}"><div><b>${eaNm(x.o)}</b> <small>${x.w}</small></div><i>➜</i><div>${x.i != null ? `<b>${eaNm(x.i)}</b> <small>${[x.y, x.im ? 'improvisado: ' + POSN[x.im].toLowerCase() : ''].filter(Boolean).join(', ') || P(x.i).pos + ' • ' + P(x.i).ovr}</small>` : ''}</div></div>`).join('')}${n > 6 ? `<div class="mu" style="font-size:12px">E mais ${n - 6}.</div>` : ''}`;
}
function eaPins() {
  const fx = abCfg().fx || {}, L = me().squad.map(P).filter(p => p && fx[p.id]);
  return `<div class="lab">Jogadores marcados</div>${L.length ? `<div class="eax">${L.map(p => `<button type="button" class="chip" data-a="eafx" data-id="${p.id}" data-v="" data-k="1" title="Tirar a marcação" aria-label="Tirar a marcação de ${nwe(p.name)}">${fx[p.id] === 't' ? '📌' : '🚫'} ${nwe(p.name)} ✕</button>`).join('')}</div>` : ''}<div class="mu" style="font-size:12px;margin-top:4px">Abra a ficha de um jogador do elenco para marcar "Joga sempre" ou "Não escalar".</div>`;
}
function abPanel(full) {
  const a = abCfg(), L = a.last, nm = a.on && full ? nextUserMatch(true) : null; let nx = '';
  if (nm) try {
    const r = abPick(nm.ev, nm, 1), o = T(nm.h === G.me ? nm.a : nm.h);
    nx = `<div class="lab">Próximo jogo</div><div style="font-size:14px"><b>${nm.h === G.me ? 'x' : 'em'} ${o ? nwe(o.name) : 'A definir'}</b> <span class="mu">${nm.comp}</span></div><div class="mu" style="font-size:13px">${r.mn ? 'Escalação sua' : 'Importância <b>' + abLab(r.imp) + '</b>' + (r.iw ? ': ' + r.iw : '')}${r.str ? ` • força do time <b>${Math.round(r.str[0])}</b> de ${Math.round(r.str[1])} possíveis` : ''}</div>`;
    nx += (r.tip || '') + eaChanges(r);
  } catch (e) { NWERR.push('painel da escalação: ' + e.message); }
  const row = (t, b, on, act) => `<div class="eao"><div class="mu">${t}</div><button class="btn sm ${on ? '' : 'ghost'}" data-a="${act}">${b}</button></div>`;
  const sty = row(a.st ? 'Estilo de jogo: o auxiliar escolhe o melhor contra cada adversário.' : `Estilo de jogo: sempre o seu (${(STY[me().style] || STY.eq)[0].toLowerCase()}).`, a.st ? 'Do auxiliar' : 'Meu', a.st, 'east');
  const seg = `<div class="lab">Rodízio</div><div class="seg" style="grid-template-columns:repeat(3,1fr);gap:6px">${ABR.map((x, i) => `<div class="${a.rot === i ? 'on' : ''}" data-a="abrot" data-v="${i}"><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')}</div>`;
  return panel('Escalação automática', '🤖', row(a.on ? 'Antes de cada jogo o auxiliar monta o time. Se você trocar alguém, a sua escolha vale para aquele jogo.' : 'Desligada: a escalação que você montar vale em todos os jogos (lesionados e suspensos são trocados sozinhos).', a.on ? 'Ligada' : 'Desligada', a.on, 'abtog')
    + (a.on ? nx + seg + row(a.fm ? 'Formação: o auxiliar escolhe a melhor contra cada adversário.' : `Formação: sempre a sua (${me().form || '4-4-2'}).`, a.fm ? 'Do auxiliar' : 'Minha', a.fm, 'abfm') + sty + (full ? eaPins() + abPrio() : '') : sty)
    + (full && L ? `<div class="mu" style="font-size:12px;margin-top:8px">Último jogo (${L.comp}, ${fd(L.d)}): ${L.mn ? 'escalação sua' : 'importância ' + abLab(L.imp / 100).toLowerCase() + (L.rest.length ? ', poupados ' + L.rest.map(nwe).join(', ') : ', time principal')}.</div>` : ''));
}

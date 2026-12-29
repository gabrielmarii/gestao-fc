/* Gestão FC — aba Calendário (carreira): mês com filtros por campeonato, meses do ano, datas possíveis, datas importantes
   e o botão de avançar até um dia. Os dados do clube vêm de calItems() no index.html; aqui ficam a tela e o avanço. Prefixo cld. */
const CLDW = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], cldWd = d => CLDW[new Date(d + 'T12:00:00Z').getUTCDay()], cldDm = d => fd(d).slice(0, 5);
const cldNeu = x => x.done ? !!(x.m.neu || x.m.trip && x.m.trip.sd) : !!x.um.arena, cldHm = x => x.home && !cldNeu(x), cldKey = x => x.yth ? 'Base' : x.comp;
const cldSc = m => m.h === G.me ? m.hg + '-' + m.ag : m.ag + '-' + m.hg;
function cldGuess(D) {   // { data: [{ k, st }] }: fases que ainda não têm confronto, mas em que o seu clube pode jogar se avançar. Jogos de volta com rival já conhecido entram direto em D
  const out = {}, live = new Set(); scList().forEach(x => { if (!/^(Caiu|Campe|Vice|Reb|Subiu|Classif)/.test(x[2][0])) live.add(x[0]); });
  for (let i = G.ci; i < G.cal.length; i++) {
    const ev = G.cal[i], cup = ev.type === 'copa', k = cup ? 'copa' : ev.k; if (!cup && !(ev.type === 'x' && ev.phase === 'k') || !live.has(k) || YOUTH.includes(k) && yAuto() || userMatchOf(ev)) continue;
    const C = cup ? G.cup : getC(k); if (!C || C.champ != null || C.qual && ev.stage >= C.ko.length) continue;
    const st = C.stage, my = st === 'g' ? null : (C.ties || []).find(t => (t.h === G.me || t.a === G.me) && t.w == null), en = Object.keys(C.ent || {}).find(q => C.ent[q].some(z => z === G.me) && (st === 'g' || +q >= st)), comp = cup ? 'Copa do Brasil' : CONTN[k] || k;
    if (my && ev.stage === st) { if (ev.leg === 1 && !my.l1) (D[ev.date] = D[ev.date] || []).push({ done: false, ev, um: { h: my.a, a: my.h, comp, k }, idx: i, opp: my.h === G.me ? my.a : my.h, home: my.a === G.me, comp, yth: YOUTH.includes(k), tp: null }); continue; }
    if (st !== 'g' && ev.stage <= st && !(en != null && ev.stage === +en) || en != null && ev.stage < +en) continue;
    (out[ev.date] = out[ev.date] || []).push({ k, comp, st: evInfo(ev).st, yth: YOUTH.includes(k) });
  }
  return out;
}
function cldRow(x) {   // um jogo na lista
  const d = x.done ? x.m.date : x.ev.date, aj = x.done ? !x.yth && adjOf(x.m.h, x.m.a, d) : x.ev.adj && adjOf(x.um.h, x.um.a, d), o = T(x.opp);
  const sdC = !x.done && G.cx && G.cx[x.um.k] && G.cx[x.um.k].sede, where = x.done ? (x.m.trip && x.m.trip.sd ? '🌍 ' + x.m.trip.to : x.m.neu ? 'Campo neutro' : x.home ? 'Em casa' : 'Fora') : x.um.arena ? (sdC ? '🌍 Sede: ' + sdC + ' • ' : 'Campo neutro • ') + x.um.arena : x.home ? 'Em casa' : 'Fora' + ((locOf(o) || {}).c ? ' • ' + locOf(o).c : '');
  const ph = x.done ? /^\d+$/.test(x.m.round) ? 'Rodada ' + x.m.round : x.m.round : x.ev.type === 'fr' ? '' : evInfo(x.ev).st, rv = !x.yth && rivNm(T(G.me).name, o.name), fin = /^Final\b/.test(ph || '');
  const tg = [x.nxt && ['próximo', 'b-c'], fin && ['final', 'cld-f'], rv && [rv, 'cld-r'], x.dbl && !x.done && ['2 jogos na semana', 'b-s bdd'], aj && [aj.to < aj.from ? 'antecipado' : 'remarcado', 'b-i']].filter(Boolean).map(t => `<span class="badge ${t[1]}">${t[0]}</span>`).join(' ');
  return `<div class="rowb cldr" data-a="club" data-id="${x.opp}"><div class="cldt"><b>${d.slice(8)}</b><small>${cldWd(d)}</small></div>${crest(o, 30)}<div class="g"><div class="cldn"><b>${o.name}</b>${tg ? ' ' + tg : ''}</div><small>${compLogo(x.done ? '' : x.um.k, x.comp)} ${x.yth ? 'Base • ' : ''}${x.comp}${ph ? ' • ' + ph : ''}</small><small>${where}${x.tp && x.tp.km >= 1 ? ` • ${tripIc(x.tp)} ${kmS(x.tp.km)}` : ''}${aj ? ' • era em ' + cldDm(aj.from) : ''}</small></div>${x.done ? `<span class="num clds">${cldSc(x.m)}${x.m.pen ? `<small>pên.</small>` : ''}</span><i class="cr ${x.m.r}">${x.m.r}</i>` : `<span class="cldh ${cldHm(x) ? 'h' : ''}">${cldNeu(x) ? 'Neutro' : x.home ? 'Casa' : 'Fora'}</span>`}</div>`;
}
const cldGRow = (d, g) => `<div class="rowb cldr cldg" data-a="cald" data-v="${d}"><div class="cldt"><b>${d.slice(8)}</b><small>${cldWd(d)}</small></div><i class="cldq">${compLogo(g.k, g.comp) || '?'}</i><div class="g"><div class="cldn">${g.comp}</div><small>${g.st} • se o seu time avançar</small></div></div>`;
function cldLoad(D) {   // peso dos próximos 30 dias: jogos oficiais, descanso e viagens
  const a = G.date, b = addDays(a, 30), L = Object.keys(D).sort().flatMap(d => D[d].filter(x => !x.yth && !(x.done ? x.m.fr : x.ev.type === 'fr')).map(x => ({ d, x }))), up = L.filter(o => !o.x.done && o.d >= a && o.d <= b);
  if (up.length < 2) return ''; const pv = L.filter(o => o.x.done).pop(), ds = up.map((o, i) => i ? up[i - 1].d : pv && pv.d).map((p, i) => p ? daysTo(p, up[i].d) - 1 : 99), mn = Math.min(...ds.filter(v => v >= 0)), km = up.reduce((s, o) => s + (o.x.tp ? o.x.tp.km : 0), 0), w = up[ds.indexOf(mn)];
  const v = up.length >= 9 || mn <= 2 && up.length >= 7 ? ['Sequência pesada: vale rodar o elenco.', 'da'] : up.length >= 6 || mn <= 2 ? ['Sequência puxada: cuidado com o desgaste.', 'go'] : ['Sequência tranquila: dá para repetir o time.', 'ok'];
  return panel('Próximos 30 dias', '🔋', `<div class="grid3"><div class="tile"><b>${up.length}</b><span>Jogos oficiais</span></div><div class="tile"><b>${mn}</b><span>${mn === 1 ? 'Dia' : 'Dias'} no menor descanso</span></div><div class="tile"><b>${km ? fN(Math.round(km)) : '0'}</b><span>km de viagem</span></div></div><div class="cldv" style="color:var(--${v[1]})">${v[0]}</div>${mn <= 2 && w ? `<div class="mu cldx">Menor descanso antes do jogo de ${cldDm(w.d)} contra o ${T(w.x.opp).name}.</div>` : ''}`);
}
function cldDates(D, GS) {   // próximas datas importantes: [{ d, i, t, s }]
  const out = [], td = G.date, t = me(), y = G.year, add = (d, i, a, s) => { if (d >= td && d.slice(0, 4) == y) out.push({ d, i, t: a, s: s || '' }); };
  try { if (jd().jan) janL(t).forEach(w => { add(y + '-' + w[0], '🔁', 'Abre a ' + w[2], 'Transferências liberadas'); add(y + '-' + w[1], '🔒', 'Fecha a ' + w[2], 'Último dia para registrar reforços'); }); } catch (e) { NWERR.push('calendário: ' + e.message); }
  const ff = G.cal.slice(G.ci).find(e => e.type === 'fr' && e.tag === 'fifa'); if (ff) add(ff.date, '🌍', 'Data FIFA', 'Seleções em campo');
  Object.keys(D).sort().forEach(d => D[d].forEach(x => { if (x.done || x.yth) return; const st = x.ev.type === 'fr' ? '' : evInfo(x.ev).st; if (/^Final\b/.test(st)) add(d, '🏆', st + ': ' + x.comp, 'Contra o ' + T(x.opp).name); }));
  const rv = Object.keys(D).sort().flatMap(d => D[d]).find(x => !x.done && !x.yth && rivNm(t.name, T(x.opp).name)); if (rv) add(rv.ev.date, '⚔', rivNm(t.name, T(rv.opp).name), rv.comp);
  const F = {}; Object.keys(GS).sort().forEach(d => GS[d].forEach(g => { if (!g.yth && /^Final\b/.test(g.st)) F[g.k] = [d, g]; })); Object.values(F).forEach(([d, g]) => add(d, '🏆', 'Final: ' + g.comp, 'Se o seu time chegar lá'));
  const L = G.cal.filter(e => e.type === 'liga' && !e.adj && (e.l == null || e.l === dv(t))).pop(); if (L) add(L.date, '🏁', 'Última rodada', DNF[dv(t)] || '');
  return out.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
}
function cldImp(L) {
  const all = ui().calI, l = all ? L : L.slice(0, 5); if (!L.length) return '';
  return panelNP('Datas importantes', '🔔', `<div class="pb cldi">${l.map(x => { const n = daysTo(G.date, x.d); return `<div class="rowb" data-a="dcal" data-v="${x.d}"><i>${x.i}</i><div class="g"><div>${x.t}</div><small>${x.s}</small></div><div class="cldw"><b>${cldDm(x.d)}</b><small>${n <= 0 ? 'hoje' : n === 1 ? 'amanhã' : 'em ' + n + ' dias'}</small></div></div>`; }).join('')}${L.length > 5 ? `<button class="btn ghost sm" style="width:100%;margin-top:8px" data-a="cldi">${all ? 'Mostrar menos' : 'Ver mais ' + (L.length - 5)}</button>` : ''}</div>`);
}
function cldOther(d) {   // o que mais acontece no dia (outros campeonatos)
  const s = new Set(); G.cal.forEach(e => { if (e.date !== d || e.type === 'fr' || e.type === 'eut' || e.type === 'liga' && e.adj) return; const n = e.type === 'liga' ? (DNF[e.l] || 'Liga') + ' • ' + evInfo(e).st : evInfo(e).n; if (n) s.add(n.replace(/ • $/, '')); });
  return [...s];
}
const cldCan = d => !G.on && !G.fired && G.cal[G.ci] && G.cal[G.ci].date < d && d <= G.cal[G.cal.length - 1].date;
function cldDay(d, D, GS) {   // quadro do dia escolhido
  const L = D[d] || [], gs = GS[d] || [], n = daysTo(G.date, d), o = cldOther(d), x = L.find(z => !z.yth && !z.done); let ex = '';
  if (x) {   // jogo por fazer: situação do rival, retrospecto, descanso e TV
    const t = T(x.opp), st = x.ev.type === 'liga' ? standings(flOn() && x.ev.l != null ? x.ev.l : lkey(me())) : [], ps = st.findIndex(z => z.id === t.id), h = (me().h2h || {})[t.id], pv = Object.keys(D).filter(q => q < d && D[q].some(z => !z.yth)).sort().pop(), J = jkSafe(x.ev, x.um);
    const inf = [ps >= 0 && st[ps].s.j ? `📋 ${ps + 1}º lugar, ${st[ps].s.p} pontos` : '', h && h.w + h.d + h.l ? `📊 Retrospecto: ${h.w} vitória${h.w === 1 ? '' : 's'}, ${h.d} empate${h.d === 1 ? '' : 's'} e ${h.l} derrota${h.l === 1 ? '' : 's'}` : '', pv ? `🔋 ${Math.max(0, daysTo(pv, d) - 1)} dias de descanso desde o jogo anterior` : '', '📺 ' + bcOf(x.um.k, x.ev, x.um.h, x.um.a).join(', ')].filter(Boolean);
    ex = `<div class="pb cldd">${J ? `<div class="cldj"><b>${J.t}</b>${J.s ? `<span>${J.s}</span>` : ''}</div>` : ''}${inf.map(s => `<div>${s}</div>`).join('')}</div>`;
  }
  const m = L.find(z => z.done && !z.yth); if (m && m.m.att) ex = `<div class="pb cldd"><div>👥 Público: ${fN(m.m.att)}</div>${m.m.rev != null ? `<div>💰 Renda: ${money(m.m.rev)}</div>` : ''}</div>`;
  return panelNP(`${cldUp(cldWd(d))}, ${cldDm(d)}`, '📅', L.map(cldRow).join('') + gs.map(g => cldGRow(d, g)).join('') + ex + (L.length || gs.length ? '' : '<div class="pb mu">Seu clube não joga neste dia.</div>')
    + (o.length ? `<div class="pb mu cldx">No dia: ${o.slice(0, 6).join('; ')}${o.length > 6 ? ' e mais ' + (o.length - 6) : ''}.</div>` : '')
    + `<div class="pb cldb">${cldCan(d) ? `<button class="btn gold" data-a="cldgo" data-v="${d}">⏩ Avançar até aqui</button>` : ''}<button class="btn ghost" data-a="cald" data-v="">Mês inteiro</button></div>`, n === 0 ? 'hoje' : n > 0 ? 'em ' + n + ' dia' + (n > 1 ? 's' : '') : 'há ' + -n + ' dia' + (n < -1 ? 's' : ''));
}
const cldUp = s => s.charAt(0).toUpperCase() + s.slice(1);
function pCal() {
  if (ui().calV === 'all') return pCalAll(); if (ui().calV === 'adj') return pCalAdj();
  const u = ui(), ym = calMonth(), [a, b] = calRange(), D0 = calItems(), G0 = cldGuess(D0), y = +ym.slice(0, 4), mo = +ym.slice(5, 7), today = G.date;
  // filtros: um por campeonato do clube na temporada
  const F = {}; Object.values(D0).flat().forEach(x => { const k = cldKey(x); if (!F[k]) F[k] = [x.yth || x.done ? '' : x.um.k, 0]; F[k][1]++; if (!F[k][0] && !x.done && !x.yth) F[k][0] = x.um.k; }); Object.values(G0).flat().forEach(g => { const k = g.yth ? 'Base' : g.comp; F[k] = F[k] || [g.yth ? '' : g.k, 0]; });
  if (u.calF && !F[u.calF]) u.calF = null;
  const f = u.calF, ok = k => !f || f === k, D = {}, GS = {}; Object.keys(D0).forEach(d => { const l = D0[d].filter(x => ok(cldKey(x))); if (l.length) D[d] = l; }); Object.keys(G0).forEach(d => { const l = G0[d].filter(g => ok(g.yth ? 'Base' : g.comp)); if (l.length) GS[d] = l; });
  const fl = `<div class="subs cldf"><div class="chip ${f ? '' : 'on'}" data-a="cldf" data-v="">Todos</div>${Object.keys(F).sort((p, q) => (p === 'Base') - (q === 'Base') || F[q][1] - F[p][1]).map(k => `<div class="chip ${f === k ? 'on' : ''}" data-a="cldf" data-v="${k}">${k === 'Base' ? '🎓' : compLogo(F[k][0], k)} ${k.replace(/^(Copa|Campeonato|Brasileirão) (?=Libertadores|Sul-Am|Série)/, '')}</div>`).join('')}</div>`;
  // meses do ano: resultados e jogos que faltam
  const by = {}; Object.keys(D).forEach(d => D[d].forEach(x => { if (x.yth && f !== 'Base') return; const m = by[d.slice(0, 7)] = by[d.slice(0, 7)] || { V: 0, E: 0, D: 0, n: 0 }; m.n++; if (x.done) m[x.m.r]++; }));
  const now = (G.cal[G.ci] ? G.cal[G.ci].date : G.date).slice(0, 7), ms = `<div class="cldy">${MES3.map((n, i) => { const k = G.year + '-' + String(i + 1).padStart(2, '0'), m = by[k], out = k < a || k > b, p = m ? m.n - m.V - m.E - m.D : 0; return `<button class="${k === ym ? 'on ' : ''}${k === now ? 'nw' : ''}" data-a="cldm" data-v="${k}" ${out ? 'disabled' : ''} aria-label="${MESES[i]}: ${m ? m.n : 0} jogos"><b>${n}</b><span>${m ? ['V', 'E', 'D'].map(r => m[r] ? `<i class="${r}" style="flex:${m[r]}"></i>` : '').join('') + (p ? `<i style="flex:${p}"></i>` : '') : ''}</span><small>${m ? m.n : '–'}</small></button>`; }).join('')}</div>`;
  // grade
  const first = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(), nd = new Date(Date.UTC(y, mo, 0)).getUTCDate(), mk = {}, imp = cldDates(D0, G0); imp.forEach(z => { if (!/🏆|⚔/.test(z.i)) mk[z.d] = z; });
  let cells = CLDW.map(w => `<div class="wd">${w[0].toUpperCase()}<s>${w.slice(1)}</s></div>`).join('') + '<div class="cd x"></div>'.repeat(first);
  for (let d = 1; d <= nd; d++) {
    const iso = ym + '-' + String(d).padStart(2, '0'), L = D[iso] || [], x = L.find(z => !z.yth) || L[0], g = !x && GS[iso] && (GS[iso].find(z => !z.yth) || GS[iso][0]), m = mk[iso]; let inner = '', big = '';
    if (x) {
      const o = T(x.opp), fin = /^Final\b/.test(x.done ? x.m.round || '' : x.ev.type === 'fr' ? '' : evInfo(x.ev).st), rv = !x.yth && rivNm(me().name, o.name); big = fin ? 'cvf' : rv ? 'cvr' : '';
      inner = `<em>${x.yth ? '🎓' : compLogo(x.done ? '' : x.um.k, x.comp)}</em>${crest(o, 26)}<u>${o.short}</u><small class="${x.done ? x.m.r : ''}">${x.done ? cldSc(x.m) : cldNeu(x) ? 'neutro' : x.home ? 'casa' : 'fora'}</small>${L.length > 1 ? `<q>+${L.length - 1}</q>` : ''}`;
    } else if (g) inner = `<em>${compLogo(g.k, g.comp)}</em><b>?</b><small>${g.st.replace(/ de Final\b/i, '').replace(/ \((ida|volta)\)$/, '').replace(/ Fase$/, ' fase').replace('Semifinal', 'Semi')}</small>`;
    else if (m) inner = `<b class="mk">${m.i}</b><small>${/^Abre/.test(m.t) ? 'abre' : /^Fecha/.test(m.t) ? 'fecha' : m.i === '🌍' ? 'FIFA' : ''}</small>`;
    const cl = ['cd', iso === today ? 'td' : '', u.calD === iso ? 'csel' : '', x ? (cldHm(x) ? 'hm' : 'aw') : g ? 'gs' : '', iso < today && !x ? 'pa' : '', x && x.yth ? 'yt' : '', x && x.done ? 'r' + x.m.r : '', big].filter(Boolean).join(' ');
    cells += `<div class="${cl}" data-a="cald" data-v="${iso}" role="button" aria-label="${d} de ${MESES[mo - 1]}${x ? ': ' + T(x.opp).name : ''}"><i>${d}</i>${inner}</div>`;
  }
  const nav = (dir, on) => `<button class="btn ghost sm" data-a="calm" data-v="${dir}" ${on ? '' : 'disabled'} aria-label="${dir > 0 ? 'Próximo mês' : 'Mês anterior'}">${dir > 0 ? '›' : '‹'}</button>`;
  const M = Object.keys(D).filter(d => d.slice(0, 7) === ym).sort().flatMap(d => D[d]).filter(x => !x.yth || f === 'Base'), dn = M.filter(x => x.done), s = r => dn.filter(x => x.m.r === r).length, gf = dn.reduce((q, x) => q + (x.m.h === G.me ? x.m.hg : x.m.ag), 0), gc = dn.reduce((q, x) => q + (x.m.h === G.me ? x.m.ag : x.m.hg), 0), hm = M.filter(cldHm).length, km = M.reduce((q, x) => q + (x.tp ? x.tp.km : 0), 0);
  const head = `<div class="calh">${nav(-1, ym > a)}<div class="cldc"><b>${MESES[mo - 1]} ${y}</b>${ym !== now ? '<span class="chip" data-a="calm" data-v="0">Ir para hoje</span>' : dn.length ? `<small>${s('V')}V ${s('E')}E ${s('D')}D • ${gf} gol${gf === 1 ? '' : 's'} feito${gf === 1 ? '' : 's'}, ${gc} sofrido${gc === 1 ? '' : 's'}</small>` : ''}</div>${nav(1, ym < b)}</div>`;
  const leg = `<div class="calleg"><span><i class="lg hm"></i>Em casa</span><span><i class="lg aw"></i>Fora</span><span><i class="lg gs"></i>Se avançar</span><span><i class="lg cvr"></i>Clássico</span><span><i class="lg cvf"></i>Final</span><span><i class="lg td"></i>Hoje</span></div>`;
  const days = [...new Set(Object.keys(D).concat(Object.keys(GS)))].filter(d => d.slice(0, 7) === ym).sort(), rows = days.map(d => (D[d] || []).map(cldRow).join('') + (GS[d] || []).map(g => cldGRow(d, g)).join('')).join('');
  const list = u.calD ? cldDay(u.calD, D0, G0) : panelNP('Jogos de ' + MESES[mo - 1], '🗓️', (rows || '<div class="pb mu">Seu clube não tem jogos neste mês.</div>') + (km ? `<div class="pb mu cldx">Viagens no mês: <b class="gold">${kmS(Math.round(km))}</b>. Detalhes em Gestão › Logística.</div>` : ''));
  return `<div class="cldu">${calTog()}${fl}</div>` + `<div class="cldp"><div class="c1">${panelNP('Calendário', '📅', ms + head + `<div class="calg">${cells}</div>` + leg, `${M.length} jogo${M.length === 1 ? '' : 's'} • ${hm} em casa • ${M.length - hm} fora`)}</div><div class="c2"><div id="cldl">${list}</div>${cldLoad(D0)}${cldImp(imp)}</div></div>`;
}

// ---------- avançar até um dia ----------
// Joga os dias sem abrir as partidas, em pedaços curtos para a tela não travar. Para antes de uma final do clube e quando chega algo que pede decisão.
let CLS = null;
function cldAsk(d) {
  if (!cldCan(d)) return; const D = calItems(), L = Object.keys(D).filter(q => q < d).sort().flatMap(q => D[q].filter(x => !x.done));
  if (!L.length) { cldRun(d); return; }
  openModal(`${X()}<h3>⏩ Avançar até ${cldDm(d)}?</h3><div class="mu">${L.length === 1 ? 'Este jogo do seu clube será simulado' : `Estes ${L.length} jogos do seu clube serão simulados`} sem você assistir:</div><div class="cldk">${L.slice(0, 8).map(x => `<div><span>${cldDm(x.ev.date)}</span>${crest(T(x.opp), 20)}<b>${T(x.opp).name}</b><small>${x.yth ? 'Base • ' : ''}${x.comp}</small></div>`).join('')}${L.length > 8 ? `<div class="mu">e mais ${L.length - 8}</div>` : ''}</div><div class="msg">Paro antes de uma final e também se chegar proposta por um jogador ou um ultimato da diretoria.</div><button class="btn gold" style="width:100%" data-a="cldrun" data-v="${d}">Avançar</button><div class="sp"></div><button class="btn ghost" style="width:100%" data-a="close">Cancelar</button>`);
}
function cldRun(d) {
  if (CLS || !cldCan(d)) return; CLS = { g: G, d, y: G.year, from: G.date, q: queue.splice(0), L: [], of: new Set((G.offers || []).map(o => o.id)), ult: !!G.ult, mrs: G.mrs && G.mrs.ev, why: '' };
  openModal(`<h3>⏩ Avançando até ${cldDm(d)}</h3><div class="mu" id="cldx">${fd(G.date)}</div><div class="bar" style="margin:12px 0"><i id="cldz" style="width:0%"></i></div><button class="btn ghost" style="width:100%" data-a="cldstop">Parar aqui</button>`);
  setTimeout(cldStep, 30);
}
function cldStep() {
  const S = CLS; if (!S) return; if (G !== S.g) { CLS = null; return; }   // trocou de save no meio
  if (!document.getElementById('cldz')) S.why = S.why || 'stop'; const t0 = performance.now(); let end = !!S.why;
  while (!end && performance.now() - t0 < 60) {
    const ev = G.cal[G.ci]; if (!ev || ev.date >= S.d || G.year !== S.y) { end = true; break; }
    const um = userMatchOf(ev), J = um && !YOUTH.includes(um.k) ? jkSafe(ev, um) : null; if (J && J.k === 'fin') { S.why = 'fin'; break; }
    try { const out = advance(); playDay(out, ev, true, false); if (out.user) S.L.push(out.user.m); } catch (e) { NWERR.push('avançar: ' + e.message); S.why = 'err'; }
    S.q.push(...queue.splice(0));
    if (G.fired) S.why = 'fired'; else if (G.year !== S.y || G.summary) S.why = 'year'; else if (G.ult && !S.ult) S.why = 'ult'; else if (G.mrs && G.mrs.ev && G.mrs.ev !== S.mrs) S.why = 'mrs'; else if ((G.offers || []).some(o => !S.of.has(o.id))) S.why = 'offer';
    end = !!S.why;
  }
  if (S.why) end = true; if (!end) { const z = document.getElementById('cldz'), x = document.getElementById('cldx'); if (z) z.style.width = Math.min(100, daysTo(S.from, G.date) / Math.max(1, daysTo(S.from, S.d)) * 100) + '%'; if (x) x.textContent = fd(G.date); setTimeout(cldStep, 0); return; }
  cldEnd(S);
}
const CLDY = { fin: 'Parei antes da final: essa é sua.', offer: 'Parei porque chegou proposta por um jogador seu. Veja em Elenco › Mercado.', ult: 'Parei porque a diretoria deu um ultimato.', mrs: 'Parei porque um rival pagou a multa de um jogador seu.', stop: 'Você parou no meio do caminho.', err: 'Parei porque um dia não pôde ser simulado.', year: 'A temporada acabou.', fired: '' };
function cldEnd(S) {
  CLS = null; const Q = S.q.filter((f, i) => S.q.indexOf(f) === i), tie = Q.filter(f => /arTiesModal/.test(f)).pop(); queue = Q.filter(f => !/arTiesModal/.test(f) || f === tie);   // de vários sorteios de confrontos, fica só o último
  const u = ui(); if (G.year === S.y) { u.calM = (S.why ? G.date : S.d).slice(0, 7); u.calD = S.why ? null : S.d; } lastPage = u.page; save();
  const n = r => S.L.filter(m => m.r === r).length;
  if (!S.L.length && !CLDY[S.why]) { closeModal(); return; }
  openModal(`${X()}<h3>${S.why ? fd(G.date) : 'Chegamos a ' + cldDm(S.d)}</h3>${CLDY[S.why] ? `<div class="msg">${CLDY[S.why]}</div>` : ''}${S.L.length ? `<div class="grid3">${[['V', 'Vitórias'], ['E', 'Empates'], ['D', 'Derrotas']].map(([r, t]) => `<div class="tile"><b>${n(r)}</b><span>${t}</span></div>`).join('')}</div><div class="cldk">${S.L.slice(-12).map(m => { const o = T(m.h === G.me ? m.a : m.h); return `<div><span>${cldDm(m.date)}</span>${crest(o, 20)}<b>${o.name}</b><small>${m.yth ? 'Base • ' : ''}${m.comp}</small><em>${cldSc(m)}</em><i class="cr ${m.r}">${m.r}</i></div>`; }).join('')}</div>` : ''}<div class="sp"></div><button class="btn gold" style="width:100%" data-a="close">Continuar</button>`);
}
const cldShow = () => { if (ui().calD) { const e = document.getElementById('cldl'); if (e) e.scrollIntoView({ block: 'nearest', behavior: noMotion() ? 'auto' : 'smooth' }); } };
Object.assign(A, {
  cldf(d) { ui().calF = d.v || null; render(); }, cldi() { const u = ui(); u.calI = !u.calI; render(); },
  cldm(d) { const u = ui(); u.calM = d.v; u.calD = null; render(); },
  cald(d) { const u = ui(); u.calD = d.v && u.calD !== d.v ? d.v : null; render(); cldShow(); },
  dcal(d) { const u = ui(); u.page = 'cal'; u.calV = ''; u.calF = null; u.calM = d.v.slice(0, 7); u.calD = d.v; render(); },
  cldgo(d) { cldAsk(d.v); }, cldrun(d) { cldRun(d.v); }, cldstop() { if (CLS) CLS.why = 'stop'; }
});
{ let x0 = null, y0 = 0;   // no celular, deslizar a grade troca de mês
  document.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = e.touches.length === 1 && e.target.closest && e.target.closest('.pg-cal .calg') ? t.clientX : null; y0 = t.clientY; }, { passive: true });
  document.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.8) return; const b = document.querySelector(`[data-a=calm][data-v="${dx < 0 ? 1 : -1}"]`); if (b && !b.disabled) b.click(); }, { passive: true }); }
{ const s = document.createElement('style'); s.textContent = `.cldp{min-width:0}.cldf .chip{gap:6px;display:inline-flex;align-items:center;white-space:nowrap}
.cldy{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;padding:2px 8px 0}.cldy button{appearance:none;border:1px solid transparent;border-radius:6px;background:var(--s2);color:var(--tx);padding:5px 0 4px;min-width:0;min-height:46px;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:3px}
.cldy b{font-size:10px;letter-spacing:-.01em}.cldy small{font-size:11px;color:var(--tx2);line-height:1}.cldy span{display:flex;gap:1px;width:76%;height:4px;border-radius:2px;overflow:hidden}.cldy span i{background:var(--bd2);min-width:2px}.cldy i.V{background:var(--ok)}.cldy i.E{background:var(--tx3)}.cldy i.D{background:var(--da)}
.cldy .nw b{color:var(--go)}.cldy .on{border-color:var(--ac);background:var(--acs)}.cldy :disabled{opacity:.4;cursor:default}
.cldc{text-align:center;display:grid;gap:3px;justify-items:center}.cldc>b{font:700 20px var(--disp)}.cldc small{font-size:12px;color:var(--tx2)}.cldc .chip{height:26px;font-size:11.5px}
.calg .wd s{display:none}.pg-cal .cd{position:relative;min-height:66px;justify-content:center;padding:13px 1px 4px;gap:1px}.pg-cal .cd>i{position:absolute;left:3px;top:3px;padding:0}.pg-cal .cd>em{position:absolute;right:2px;top:2px;font-style:normal;line-height:0;font-size:13px}.pg-cal .cd>em :is(svg,img){width:14px!important;height:14px!important}
.pg-cal .cd>u{display:none}.pg-cal .cd>q{position:absolute;right:3px;bottom:3px;quotes:none;font-size:9.5px;font-weight:700;color:var(--go)}.pg-cal .cd>q::before,.pg-cal .cd>q::after{content:none}.pg-cal .cd>small{max-width:100%;overflow:hidden}
.cd.rV{border-bottom:3px solid var(--ok)}.cd.rE{border-bottom:3px solid var(--tx3)}.cd.rD{border-bottom:3px solid var(--da)}.cd.gs{border-style:dashed;border-color:var(--bd2);background:transparent}.cd.gs>b{font-size:16px;color:var(--tx3);line-height:1.2}.cd.gs>small{color:var(--tx2);font-weight:600;font-size:9.5px}.cd .mk{line-height:0;font-size:18px}
.cd.cvr{box-shadow:inset 0 0 0 2px var(--da)}.cd.cvf{box-shadow:inset 0 0 0 2px var(--in)}.cd.td{box-shadow:inset 0 0 0 2px var(--go)}.lg.gs{border:1px dashed var(--tx3)}.lg.cvr{box-shadow:inset 0 0 0 2px var(--da)}.lg.cvf{box-shadow:inset 0 0 0 2px var(--in)}
.cd.csel{outline:2px solid var(--ac);outline-offset:1px}.cldr{align-items:center;gap:10px;padding-left:12px;padding-right:12px}.cldr .g{min-width:0;flex:1}.cldr .g small{display:block;overflow-wrap:anywhere}.cldt{width:30px;text-align:center;flex:0 0 auto}.cldt b{display:block;font-size:17px;line-height:1.1}.cldt small{font-size:11px;color:var(--tx2)}.cldn{line-height:1.35}.cldn .badge{white-space:nowrap}
.badge.cld-r{background:var(--das);color:var(--da);border-color:var(--dab)}.badge.cld-f{background:var(--ins);color:var(--in);border-color:var(--inb)}
.clds{font-size:19px;text-align:right;white-space:nowrap}.clds small{display:block;font-size:10px;color:var(--tx2)}.cldh{font-size:12px;font-weight:700;color:var(--tx2);white-space:nowrap}.cldh.h{color:var(--go)}.cldg{opacity:.85}.cldq{width:30px;text-align:center;font-style:normal;flex:0 0 auto}
.cldd{display:grid;gap:7px;font-size:13px}.cldj{display:grid;gap:2px;padding:8px 10px;border-radius:6px;background:var(--s2);border-left:4px solid var(--da)}.cldj span{color:var(--tx2);font-size:12.5px}.cldx{font-size:12.5px}.cldb{display:flex;flex-wrap:wrap;gap:8px}.cldb .btn{flex:1 1 130px;font-size:14px;white-space:nowrap;padding-left:10px;padding-right:10px}.cldv{font-size:13.5px;font-weight:600;margin-top:9px}.pg-cal .panel>.cldx{padding-top:4px}
.cldi{padding-top:0}.cldi .rowb>i{font-style:normal;width:22px;text-align:center}.cldi .g{min-width:0;flex:1}.cldi .g small,.cldw small{display:block}.cldw{text-align:right;white-space:nowrap}
.cldk{display:grid;gap:7px;margin:12px 0;font-size:13.5px}.cldk>div{display:flex;align-items:center;gap:8px}.cldk span{color:var(--tx2);font-size:12.5px;width:36px}.cldk b{min-width:0}.cldk small{flex:1;color:var(--tx2);text-align:right;font-size:12px}.cldk em{font-style:normal;font-weight:700;width:30px;text-align:right}
#cldl{scroll-margin:12px 0 170px}
@media (min-width:900px) and (min-height:980px){.cldp>.c1{position:sticky;top:0}}
@media (min-width:900px){.cldu{display:flex;align-items:flex-start;min-width:0}.cldu>:first-child{padding-top:14px!important;flex:0 0 auto;padding-right:0!important}.cldu>.cldf{flex:1;min-width:0}.cldp{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);align-items:start}.cldp>div{min-width:0}.cldp>.c2 .panel{margin-left:0}.calg .wd s{display:inline;text-decoration:none}.pg-cal .cd>em :is(svg,img){width:18px!important;height:18px!important}.pg-cal .cd>em{right:5px;top:5px}.pg-cal .cd>i{left:6px;top:5px;font-size:12px}.pg-cal .cd>small{font-size:11.5px}.cldy b{font-size:12px}.cldc{display:flex;align-items:baseline;gap:12px}.pg-cal .calh{padding:8px 12px 4px}}
`; document.head.appendChild(s); }

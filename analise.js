/* Gestão FC: analista de desempenho (Elenco › Análise). Só lê o jogo: nunca muda resultado, sorteio nem força dos times.
   Tudo é calculado dentro do aparelho, sem internet, com a mesma conta que decide as partidas (simLam): por isso o conselho vale de verdade em campo.
   Cada jogo oficial guarda em G.mlog[i].an o que a análise precisa (some sozinho na virada do ano, junto com o mlog; saves antigos começam a guardar no próximo jogo):
   { x: [gols esperados do seu clube, do rival], s: [posse, finalizações suas, do rival, no alvo suas, do rival], g/c: minutos dos gols feitos/sofridos,
     f: formação, y: estilo, oy: estilo do rival, k: cartões do seu time, p: [[id, nota x10, gols, assistências]] }
   Gols esperados: média de gols que o jogo daria se fosse repetido muitas vezes, conforme força, tática, moral, cansaço, viagem e mando. */
'use strict';

let ANLX = null;   // últimos gols esperados calculados para um jogo do seu clube (simMatch preenche; anlAfter guarda no jogo certo)
const anlOn = () => !!G && !G.mode && !G.av && !G.hy && !G.cc && !!G.me && !!T(G.me);
const anlSim = (h, a, lh, la) => { ANLX = { h: h.id, a: a.id, l: [lh, la], f: [h.form, a.form], y: [h.style, a.style] }; };
function anlAfter(out) {   // depois do dia de jogos: guarda os números da sua partida
  const X0 = ANLX; ANLX = null; if (!anlOn() || !out.user || out.user.m.fr || out.user.m.yth) return;
  const { res, m } = out.user, i = res.h === G.me ? 0 : 1, o = 1 - i, r2 = v => Math.round(v * 100) / 100, z = { g: [], c: [], k: 0 };
  res.ev.forEach(e => { if (e.t === 'g') (e.team === G.me ? z.g : z.c).push(e.m); else if ((e.t === 'y' || e.t === 'r') && e.team === G.me) z.k++; });
  if (X0 && X0.h === res.h && X0.a === res.a) { z.x = [r2(X0.l[i]), r2(X0.l[o])]; z.f = X0.f[i]; z.y = X0.y[i] || 'eq'; z.oy = X0.y[o] || 'eq'; }
  const s = res.st; if (s && s.shH != null) { const H = [s.shH, s.shA], N = [s.onH, s.onA]; z.s = [Math.round(i ? 100 - s.poss : s.poss), H[i], H[o], N[i], N[o]]; }
  const mv = LVMV && LVMV.res === res ? LVMV.mv : null;
  if (mv) z.p = Object.keys(mv.sc).filter(id => mv.info[id].tid === G.me && P(+id)).map(id => [+id, Math.round(pmGrade(res, mv, id)), mv.g[id] || 0, mv.a[id] || 0]);
  m.an = z;
}

// ---------- contas ----------
const anl1 = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ','), anlPl = (n, a, b) => n + ' ' + (n === 1 ? a : b), anlPc = v => Math.round(v * 100) + '%';
function anlOdds(x, y) {   // chances de vitória, empate e derrota com x e y gols esperados
  const p = l => { const a = [Math.exp(-l)]; for (let i = 1; i < 11; i++) a.push(a[i - 1] * l / i); return a; }, A0 = p(x), B0 = p(y); let v = 0, e = 0, t = 0;
  A0.forEach((a, i) => B0.forEach((b, j) => { t += a * b; if (i > j) v += a * b; else if (i === j) e += a * b; })); v /= t; e /= t; return { v, e, d: 1 - v - e, xp: 3 * v + e, x, y };
}
const anlJogos = () => { const l = []; for (const m of G.mlog || []) { if (m.h !== G.me && m.a !== G.me) break; if (!m.fr && !m.yth) l.push(m); } return l; };   // do mais novo para o mais antigo, só no clube atual
function anlSoma(L) {
  const S = { n: L.length, v: 0, e: 0, d: 0, gf: 0, gc: 0, pt: 0, xn: 0, xf: 0, xa: 0, xp: 0, xpt: 0, xgf: 0, xgc: 0, sn: 0, st: [0, 0, 0, 0, 0], g: [], c: [], k: 0, kn: 0, cs: 0, H: [0, 0], A: [0, 0] };
  L.forEach(m => {
    const h = m.h === G.me, gf = h ? m.hg : m.ag, gc = h ? m.ag : m.hg, p = gf > gc ? 3 : gf === gc ? 1 : 0, z = m.an; S[p === 3 ? 'v' : p ? 'e' : 'd']++; S.gf += gf; S.gc += gc; S.pt += p; if (!gc) S.cs++;
    if (!m.neu) { const q = h ? S.H : S.A; q[0]++; q[1] += p; } if (!z) return; S.g.push(...z.g); S.c.push(...z.c); S.k += z.k; S.kn++;
    if (z.x) { S.xn++; S.xf += z.x[0]; S.xa += z.x[1]; S.xp += anlOdds(z.x[0], z.x[1]).xp; S.xpt += p; S.xgf += gf; S.xgc += gc; } if (z.s) { S.sn++; z.s.forEach((v, i) => { S.st[i] += v; }); }
  });
  return S;
}
function anlNota(S) {   // 0 a 10: pontos ganhos e comparação com o que a força dos times previa
  const ppg = S.pt / S.n, x = S.xn >= 3 ? (S.xpt - S.xp) / S.xn : 0; return Math.round(R.clamp(5 + (ppg - 1.35) * 2.1 + x * 1.6, 0, 10) * 10) / 10;
}
const anlNm = v => v >= 8.5 ? 'Excelente' : v >= 7 ? 'Muito bom' : v >= 5.5 ? 'Bom' : v >= 4 ? 'Irregular' : v >= 2.5 ? 'Ruim' : 'Crítico', anlCor = v => v >= 5.5 ? 'g' : v >= 4 ? 'y' : 'r';
const anlLiga = () => { let g = 0, j = 0; try { standings(lkey(me())).forEach(t => { g += t.s.gp; j += t.s.j; }); } catch (e) { } return j >= 20 ? g / j : null; };   // gols por time em cada jogo da liga

// ---------- próximo jogo: testa cada estilo e formação contra o adversário ----------
const anlTa = () => abOn() && !!abCfg().fm && !!abCfg().st;   // tática automática: o auxiliar já joga com a melhor
function anlProx() {
  const nm = nextUserMatch(true), t = me(), o = nm && T(nm.h === G.me ? nm.a : nm.h); if (!o) return null;
  const home = nm.h === G.me, auto = abOn(), a = abCfg(), r = auto ? abPick(nm.ev, nm) : null, form = r ? r.form : t.form || '4-4-2', st = r ? r.style : STY[t.style] ? t.style : 'eq', au = anlTa(), lu0 = r && !r.lu.includes(null) ? r.lu : getLineup(t);
  const ps = t.squad.map(P).filter(Boolean), keep = ps.map(p => [p, p.fg]), mo = G.morale, dd = abGap(nm.ev), ol = getLineup(o);
  const wp = ambPrev(nm), w = wxP(wp.wx), amb = { g: w.g, eq: w.eq, hot: !!(wp.wx && wp.wx.k === 'cal'), pub: { pts: (wp.pub && wp.pub.pts) || 0 } }, opt = { neu: !!nm.arena, fr: nm.k === 'fr' };
  const sim = (f, y, lu) => { const m = Object.assign({}, t, { form: f, style: y }), q = simLam(home ? m : o, home ? o : m, home ? lu : ol, home ? ol : lu, opt, amb); return Object.assign(home ? anlOdds(q.lh, q.la) : anlOdds(q.la, q.lh), { f, y }); };
  try {
    keep.forEach(([p, f]) => { if (f) p.fg = abRest(p, dd); });
    const base = sim(form, st, lu0), sty = Object.keys(STY).map(k => sim(form, k, lu0)), risk = x => x.xp - (x.y === 'pre' && st !== 'pre' ? .03 : 0);   // pressão alta custa cartões e lesões: só vale se render mais
    let best = base; const fs = auto && a.fm ? [form] : Object.keys(FORMS), al = {}, val = (p, s) => p.ovr * fgMul(p) * fit(p.pos, s), av = ps.filter(p => !p.inj && !p.susp);
    if (av.length >= 11 && !au) fs.forEach(f => { const lu = f === form ? lu0 : al[f] = abSolve(av, FORMS[f], val); if (!lu.includes(null)) Object.keys(STY).forEach(y => { if (a.st && f === form) return; const z = sim(f, y, lu); if (risk(z) > risk(best) + (f !== form && best.f === form ? .05 : .01)) best = z; }); });   // trocar de formação exige um ganho maior
    if (best.xp - base.xp < .04) best = base;
    const lev = [], tired = lu0.map(P).filter(p => p && p.fg >= 45);
    if (!auto && av.length >= 11) { const z = sim(form, st, abSolve(av, FORMS[form], val)); if (z.xp - base.xp >= .04) lev.push({ k: 'lu', z }); }
    if (tired.length) { const f1 = tired.map(p => p.fg); tired.forEach(p => { p.fg = 0; }); const z = sim(form, st, lu0); tired.forEach((p, i) => { p.fg = f1[i]; }); if (z.xp - base.xp >= .03) lev.push({ k: 'fg', z, l: tired }); }
    if (!G.on && mo != null && mo < 55) { G.morale = 60; const z = sim(form, st, lu0); G.morale = mo; lev.push({ k: 'mo', z }); }
    return { nm, o, home, au, mn: au && !!(eaMn(nm) || eaMs(nm)), base, sty, best, lev, fo: strengthOf(t, lu0).ovr, oo: strengthOf(o, ol).ovr, oy: STY[o.style] ? o.style : 'eq', of: o.form || '4-4-2' };
  } finally { keep.forEach(([p, f]) => { if (f === undefined) delete p.fg; else p.fg = f; }); if (mo === undefined) delete G.morale; else G.morale = mo; }
}

// ---------- jogadores ----------
function anlJog(L) {   // nota de cada um no período e na temporada (só quem segue no clube)
  const all = anlJogos().filter(m => m.an && m.an.p), rd = l => { const o = {}; l.forEach(m => m.an.p.forEach(([id, n, g, a]) => { const z = o[id] = o[id] || { n: 0, s: 0, g: 0, a: 0 }; z.n++; z.s += n; z.g += g; z.a += a; })); return o; }, W = rd(all.slice(0, 5)), Y = rd(L.filter(m => m.an && m.an.p));
  const l = me().squad.map(P).filter(p => p && W[p.id] && W[p.id].n >= 2).map(p => ({ p, v: W[p.id].s / W[p.id].n / 10, n: W[p.id].n, g: W[p.id].g, a: W[p.id].a })).sort((x, y) => y.v - x.v);
  return { l, Y, n: all.length };
}

// ---------- diagnóstico ----------
const anlGo = (s, l) => `<button class="btn sm ghost" data-a="go" data-p="squad" data-s="${s}">${l}</button>`;
const ANLB = ['0-15', '16-30', '31-45', '46-60', '61-75', '76-90'], anlFx = l => l.reduce((a, m) => { a[R.clamp(Math.ceil(m / 15) - 1, 0, 5)]++; return a; }, [0, 0, 0, 0, 0, 0]);
function anlDiag(L, S, sec, J) {   // [{ g: 1 ponto forte ou 0 problema, s: peso, i, t: título, x: explicação, a: botão }]
  const out = [], add = (g, s, i, t, x, a) => out.push({ g, s, i, t, x, a: a || '' }), n = S.n, lg = anlLiga() || 1.25, gf = S.gf / n, gc = S.gc / n, all = anlJogos(), rk = k => sec[k].pos / sec[k].n, SN = { A: 'ataque', M: 'meio-campo', D: 'defesa', G: 'goleiro' };
  const wk = ks => ks.slice().sort((a, b) => rk(b) - rk(a))[0], pos = k => `${sec[k].pos}º de ${sec[k].n} na divisão`;
  if (S.xn >= 4) {
    const q = S.xn, xf = S.xf / q, xa = S.xa / q, rf = S.xgf / q, ra = S.xgc / q, dp = (S.xpt - S.xp) / q;
    if (xf >= 1.1 && rf < xf * .75) add(0, 6 + (xf - rf) * 4, '🎯', 'Cria, mas não faz', `O time produziu para ${anl1(xf)} gols por jogo e fez ${anl1(rf)}. É falta de pontaria do momento, não de futebol: a tendência é melhorar sem desmontar o time.`, anlGo('lineup', 'Ver batedores'));
    else if (rf > xf * 1.3 && rf - xf > .35) add(1, 4, '🎯', 'Pontaria em dia', `Fez ${anl1(rf)} gols por jogo produzindo para ${anl1(xf)}. Aproveite a fase, porque esse índice costuma cair.`);
    if (xf < Math.min(1.1, lg * .85)) { const k = wk(['A', 'M']); add(0, 7 + (lg - xf) * 5, '⚽', 'Cria pouco', `Média de ${anl1(xf)} gols esperados por jogo. O setor que mais pesa é o ${SN[k]}, ${pos(k)}.`, anlGo('ai', 'Ver reforços')); }
    if (xa <= 1.6 && ra > xa * 1.35 && ra - xa > .3) add(0, 6 + (ra - xa) * 4, '🥅', 'Sofre mais do que deveria', `Levou ${anl1(ra)} gols por jogo, quando o normal seria ${anl1(xa)}. Parte é azar, mas confira o goleiro (${pos('G')}).`, anlGo('lineup', 'Ver escalação'));
    else if (ra < xa * .7 && xa - ra > .3) add(1, 4, '🥅', 'Defesa acima do esperado', `Levou ${anl1(ra)} gols por jogo, quando o normal seria ${anl1(xa)}.`);
    if (xa > Math.max(1.45, lg * 1.15)) { const k = wk(['D', 'M', 'G']); add(0, 7 + (xa - lg) * 5, '⚠️', 'Defesa exposta', `Os rivais criam para ${anl1(xa)} gols por jogo. O setor que mais pesa é ${k === 'D' ? 'a defesa' : 'o ' + SN[k]}, ${pos(k)}.`, anlGo('ai', 'Ver reforços')); }
    if (dp > .35) add(1, 5 + dp, '📈', 'Rende acima da força do elenco', `São ${anl1(S.xpt / q)} pontos por jogo, quando a força dos times previa ${anl1(S.xp / q)}.`); else if (dp < -.35) add(0, 5 - dp * 3, '📉', 'Rende abaixo da força do elenco', `São ${anl1(S.xpt / q)} pontos por jogo, quando a força dos times previa ${anl1(S.xp / q)}.`);
  } else if (n >= 4) { if (gf < lg * .75) add(0, 6, '⚽', 'Poucos gols', `Média de ${anl1(gf)} por jogo. Na sua liga, cada time faz ${anl1(lg)}.`, anlGo('ai', 'Ver reforços')); if (gc > lg * 1.3) add(0, 6, '⚠️', 'Defesa vazada', `Média de ${anl1(gc)} gols sofridos por jogo. Na sua liga, cada time leva ${anl1(lg)}.`, anlGo('ai', 'Ver reforços')); }
  if (n >= 4 && S.cs / n >= .4 && !out.some(d => /^Defesa/.test(d.t) && !d.g)) add(1, 4.5, '🛡️', 'Difícil de ser vazado', `Não levou gol em ${S.cs} de ${n} jogos.`);
  const B = anlFx(S.c), A0 = anlFx(S.g), sm = a => a.reduce((x, y) => x + y, 0), tc = sm(B), tg = sm(A0);
  if (tc >= 6 && B[5] / tc >= .36) add(0, 6, '⏱️', 'Leva gols no fim', `${B[5]} dos ${tc} gols sofridos saíram depois dos 75 minutos. Guarde trocas para a reta final e feche o time quando estiver ganhando.`);
  if (tc >= 6 && B[0] / tc >= .32) add(0, 5, '⏱️', 'Começa desligado', `${B[0]} dos ${tc} gols sofridos saíram nos primeiros 15 minutos. Tente uma postura mais cautelosa no começo.`);
  if (tg >= 6 && A0[5] / tg >= .36) add(1, 3.5, '⏱️', 'Decide no fim', `${A0[5]} dos ${tg} gols saíram depois dos 75 minutos.`);
  if (S.H[0] >= 3 && S.A[0] >= 3) { const h = S.H[1] / S.H[0], a = S.A[1] / S.A[0]; if (h - a >= 1.2) add(0, 5 + (h - a), '🧳', 'Outro time fora de casa', `São ${anl1(h)} pontos por jogo em casa e só ${anl1(a)} fora. Contra times mais fortes, o contra-ataque costuma render mais nas viagens.`); else if (a - h >= .8) add(0, 5, '🏟️', 'Tropeça em casa', `São ${anl1(h)} pontos por jogo em casa e ${anl1(a)} fora.`); else if (h >= 2.3) add(1, 4, '🏟️', 'Forte em casa', `São ${anl1(h)} pontos por jogo como mandante.`); }
  if (n >= 8) { const p = l => l.reduce((s, m) => { const h = m.h === G.me, f = h ? m.hg - m.ag : m.ag - m.hg; return s + (f > 0 ? 3 : f ? 0 : 1); }, 0) / l.length, a = p(all.slice(0, 4)), b = p(all.slice(4, 12)); if (a - b >= .9) add(1, 5, '📈', 'Em crescimento', `Foram ${anl1(a)} pontos por jogo nos últimos 4, contra ${anl1(b)} nos anteriores.`); else if (b - a >= .9) add(0, 6, '📉', 'Em queda', `Foram ${anl1(a)} pontos por jogo nos últimos 4, contra ${anl1(b)} nos anteriores.`); }
  if (S.kn >= 4 && S.k / S.kn >= 2.7) add(0, 3.5, '🟨', 'Muitos cartões', `Média de ${anl1(S.k / S.kn)} por jogo. ${me().style === 'pre' ? 'A pressão alta aumenta as faltas.' : 'Suspensões podem desfalcar o time.'}`);
  const gl = {}; L.forEach(m => m.an && (m.an.p || []).forEach(([id, , g]) => { gl[id] = (gl[id] || 0) + g; })); const tp = Object.entries(gl).sort((a, b) => b[1] - a[1])[0];
  if (tp && tg >= 7 && tp[1] / tg >= .45 && P(+tp[0])) add(0, 4, '⭐', 'Depende de um jogador', `${nwe(P(+tp[0]).name)} fez ${tp[1]} dos ${tg} gols. Sem ele, o ataque perde força.`);
  const of_ = me().squad.map(P).filter(p => p && (p.inj || p.susp)); if (of_.length >= 5) add(0, 4 + of_.length * .3, '🏥', 'Elenco desfalcado', `${of_.length} jogadores fora por lesão ou suspensão.`, anlGo('list', 'Ver elenco'));
  if (vtOn()) { const u = J.l.filter(x => vtH(x.p) < 40).length; if (u >= 2) add(0, 5, '🚪', 'Vestiário insatisfeito', `${u} jogadores que atuaram há pouco estão insatisfeitos e rendem menos em campo.`, anlGo('vest', 'Ir ao vestiário')); }
  return out.sort((a, b) => b.s - a.s);
}
function anlTexto(S, D, nt) {   // o resumo em palavras
  const n = S.n, bad = D.filter(d => !d.g)[0], good = D.filter(d => d.g)[0], q = S.xn >= 3 ? (S.xpt - S.xp) / S.xn : 0;
  const a = `Em ${anlPl(n, 'jogo oficial', 'jogos oficiais')}, foram ${anlPl(S.v, 'vitória', 'vitórias')}, ${anlPl(S.e, 'empate', 'empates')} e ${anlPl(S.d, 'derrota', 'derrotas')}, com ${anlPl(S.gf, 'gol marcado', 'gols marcados')} e ${anlPl(S.gc, 'sofrido', 'sofridos')}.`;
  const b = S.xn < 3 ? '' : q > .35 ? ' Os resultados estão melhores do que a força dos times previa.' : q < -.35 ? ' Os resultados estão piores do que a força dos times previa.' : ' Os resultados estão dentro do que a força dos times previa.';
  return a + b + (bad ? ` Principal ponto a corrigir: <b class="red">${bad.t.toLowerCase()}</b>.` : n >= 4 ? ' Nenhum problema sério no período.' : '') + (good ? ` Melhor notícia: <b class="neon">${good.t.toLowerCase()}</b>.` : '');
}

// ---------- telas ----------
const anlBar = z => `<div class="anlo" role="img" aria-label="Vitória ${anlPc(z.v)}, empate ${anlPc(z.e)}, derrota ${anlPc(z.d)}"><i class="g" style="flex:${z.v}">${anlPc(z.v)}</i><i class="y" style="flex:${z.e}">${anlPc(z.e)}</i><i class="r" style="flex:${z.d}">${anlPc(z.d)}</i></div><div class="anlk"><span>Vitória</span><span>Empate</span><span>Derrota</span></div>`;
function anlNext(X0) {   // quadro do próximo jogo
  if (!X0) return ''; const { nm, o, au, mn, base: b, best: z, sty, lev } = X0, same = z === b, f = z.f !== b.f, y = z.y !== b.y, mx = Math.max(...sty.map(s => s.v)), tp = sty.slice().sort((p, q) => q.xp - p.xp)[0];
  const pl = [f ? z.f : '', y ? STY[z.y][0] : ''].filter(Boolean).join(' com '), pp = v => { const d = Math.round(v * 100); return (d > 0 ? '+' : '') + d; }, df = X0.fo - X0.oo;
  const why = !y ? '' : (TACV[z.y] || {})[X0.oy] && (TACV[z.y][X0.oy][0] > 0 || TACV[z.y][X0.oy][1] > 0) ? ` ${STY[z.y][0]} leva vantagem sobre ${STY[X0.oy][0].toLowerCase()}.` : (z.y === 'ctr' || z.y === 'ret') && df < -3 ? ' É a arma contra um time mais forte.' : '';
  const LV = { lu: x => ['📋', 'Sua escalação', `Há um time mais forte disponível nesta formação`, '<button class="btn sm" data-a="anlauto">Escalar o melhor</button>'], fg: x => ['🔋', 'Cansaço', `${x.l.slice(0, 3).map(p => nwe(p.name)).join(', ')}${x.l.length > 3 ? ' e mais ' + (x.l.length - 3) : ''} ${x.l.length > 1 ? 'chegam desgastados' : 'chega desgastado'}`, anlGo('lineup', 'Rodar o time')], mo: x => ['💬', 'Moral baixa', `O elenco está com ${Math.round(G.morale)}%, abaixo do normal`, vtOn() ? anlGo('vest', 'Falar com o grupo') : ''] };
  return panel('Próximo jogo', '🎯', `<div class="anlh">${cr(o.id, 40)}<div class="g"><b>${nwe(o.name)}</b><div><small>${nm.arena ? 'Campo neutro' : X0.home ? 'Em casa' : 'Fora'}, ${fd(nm.ev.date).slice(0, 5)} • ${nm.comp} • joga no ${X0.of}, ${STY[X0.oy][0].toLowerCase()}</small></div></div><div class="anlf"><b>${Math.round(X0.fo)}</b><small>x</small><b>${Math.round(X0.oo)}</b><small class="w">força</small></div></div>${anlBar(b)}
  ${au ? `<div class="msg ok anlr"><div><b>${mn ? '✋ Escolha sua para este jogo' : '🤖 Tática automática ligada'}: ${b.f} com ${STY[b.y][0].toLowerCase()}</b><div>${mn ? 'Depois dele, o auxiliar volta a escolher sozinho.' : 'O auxiliar escolhe a melhor contra cada adversário, sem você precisar abrir esta aba.'}</div></div><button class="btn sm ghost" data-a="${mn ? 'anlvolta' : 'anltat'}">${mn ? 'Voltar ao automático' : 'Desligar'}</button></div>` : same ? '<div class="msg ok" style="margin-top:10px">✅ Sua tática atual já é a melhor para este jogo.</div>' : `<div class="msg anlr"><div><b>Sugestão: ${pl}</b><div>Vitória de ${anlPc(b.v)} para <b class="neon">${anlPc(z.v)}</b>, derrota de ${anlPc(b.d)} para ${anlPc(z.d)}.${why}${z.y === 'pre' && y ? ' Atenção: pressão alta traz mais cartões e lesões.' : ''}</div></div><button class="btn gold sm" data-a="anlplan" data-f="${z.f}" data-y="${z.y}">Usar esta tática</button></div>`}${au ? '' : `<div class="msg anlr"><div><b>🤖 ${abCfg().st ? 'Só o estilo está no automático' : abCfg().fm && abOn() ? 'Só a formação está no automático' : 'Tática automática desligada'}</b><div>Ligue tudo e o auxiliar escala o time e escolhe formação e estilo antes de cada jogo.</div></div><button class="btn sm" data-a="anltat">Ligar</button></div>`}
  <div class="lab">Chance de vitória com cada estilo, no ${b.f}</div>${sty.map(s => `<div class="anls${s.y === b.y ? ' on' : ''}"><span>${STY[s.y][0]}${s.y === b.y ? ' <small>atual</small>' : ''}</span><div><i style="width:${s.v / mx * 100}%"${s === tp ? ' class="t"' : ''}></i></div><b>${anlPc(s.v)}</b></div>`).join('')}
  ${lev.length ? `<div class="lab">O que está tirando força do time</div>${lev.map(x => { const [i, t, d, a] = LV[x.k](x), g = pp(x.z.v - b.v); return `<div class="anld"><span class="anli">${i}</span><div class="g"><b>${t}</b><div>${d}. Resolver isso vale ${g} ${Math.abs(+g) === 1 ? 'ponto' : 'pontos'} na chance de vitória.</div>${a}</div></div>`; }).join('')}` : ''}`);
}
function anlGols(S) {   // gols por faixa de 15 minutos: para cima os feitos, para baixo os sofridos
  if (S.g.length + S.c.length < 3) return ''; const a = anlFx(S.g), b = anlFx(S.c), mx = Math.max(1, ...a, ...b);
  return panel('Quando saem os gols', '⏱️', `<div class="anlg">${ANLB.map((l, i) => `<div role="img" aria-label="${l} minutos: ${a[i]} marcados, ${b[i]} sofridos"><div class="u"><b>${a[i] || ''}</b><i style="height:${a[i] / mx * 52}px"></i></div><small>${l}</small><div class="d"><i style="height:${b[i] / mx * 52}px"></i><b>${b[i] || ''}</b></div></div>`).join('')}</div><div class="anlq"><span><i class="g"></i>Marcados</span><span><i class="r"></i>Sofridos</span><span>minutos de jogo</span></div>`);
}
function anlNums(S, sec) {
  const n = S.sn, q = (i, f) => anl1(S.st[i] / n).replace(',0', ''), rows = [];
  if (n) rows.push([Math.round(S.st[0] / n), Math.round(100 - S.st[0] / n), 'Posse de bola (%)'], [Math.round(S.st[1] / n), Math.round(S.st[2] / n), 'Finalizações por jogo'], [Math.round(S.st[3] / n), Math.round(S.st[4] / n), 'No alvo por jogo']);
  const st = L => `<div class="lvst anlt">${L.map(([a, b, t]) => { const x = +String(a).replace(',', '.'), y = +String(b).replace(',', '.'); return `<div class="st"><b>${a}</b><span class="mu">${t}</span><b>${b}</b><div class="bb"><i style="width:${x + y ? x / (x + y) * 100 : 50}%"></i><u></u></div></div>`; }).join('')}</div>`;
  rows.push([anl1(S.gf / S.n), anl1(S.gc / S.n), 'Gols por jogo']); if (S.xn) rows.push([anl1(S.xf / S.xn), anl1(S.xa / S.xn), 'Gols esperados por jogo']);
  const sc = Object.keys(SQG).map(k => { const s = sec[k], d = s.v - s.avg; return `<div class="anls sc"><span>${SQG[k]}</span><div><i style="width:${R.clamp((s.v - 40) / 55 * 100, 4, 100)}%" class="${d >= 0 ? 't' : 'l'}"></i><u style="left:${R.clamp((s.avg - 40) / 55 * 100, 0, 100)}%"></u></div><b>${s.pos}º</b></div>`; }).join('');
  return panel('Seu time x rivais', '📊', st(rows) + (S.xn ? '<div class="mu" style="font-size:12px;margin-top:6px">Gols esperados: a média de gols que esses jogos dariam pela força dos times, tática, moral, cansaço e mando.</div>' : '') + `<div class="lab">Força dos titulares na divisão</div>${sc}<div class="mu" style="font-size:12px;margin-top:4px">O traço marca a média da divisão. O número é a sua posição entre ${sec.A.n} clubes.</div>`);
}
function anlPlay(J) {
  if (J.l.length < 6) return ''; const up = J.l.slice(0, 4), dn = J.l.slice(4).slice(-3).reverse(), n = (k, a, b) => k ? ' • ' + anlPl(k, a, b) : '';
  const row = (x, c) => `<div class="rowb" data-a="player" data-id="${x.p.id}">${ftFace(x.p, 36)}<div class="g"><b>${nwe(x.p.name)}</b> <small>${x.p.pos}</small><div><small>${anlPl(x.n, 'jogo', 'jogos')}${n(x.g, 'gol', 'gols')}${n(x.a, 'assistência', 'assistências')}</small></div></div><b class="anln ${c}">${anl1(x.v)}</b></div>`;
  return panel('Melhores notas', '📈', up.map(x => row(x, 'up')).join('') + `<div class="lab">Notas mais baixas</div>` + dn.map(x => row(x, 'dn')).join('') + '<div class="mu" style="font-size:12px;margin-top:6px">Nota média nos últimos 5 jogos oficiais (mínimo de 2).</div>');
}
function anlUlt(L) {   // jogo a jogo: o placar combinou com o que o jogo previa?
  const l = L.filter(m => m.an && m.an.x).slice(0, 6); if (!l.length) return '';
  return panel('Jogo a jogo', '📋', l.map(m => {
    const h = m.h === G.me, gf = h ? m.hg : m.ag, gc = h ? m.ag : m.hg, z = anlOdds(m.an.x[0], m.an.x[1]), r = gf > gc ? 'V' : gf < gc ? 'D' : 'E', p = r === 'V' ? z.v : r === 'E' ? z.e : z.d, o = h ? m.a : m.h;
    const t = r === 'V' ? (p < .3 ? 'Vitória surpreendente' : p > .55 ? 'Fez a obrigação' : 'Boa vitória') : r === 'D' ? (p < .28 ? 'Tropeço pesado' : p > .5 ? 'Derrota esperada' : 'Derrota em jogo parelho') : z.v > .5 ? 'Dois pontos perdidos' : z.d > .5 ? 'Ponto conquistado' : 'Empate justo';
    return `<div class="rowb" style="cursor:default"><i class="cr ${r}">${r}</i>${cr(o, 28)}<div class="g"><b>${gf} x ${gc}</b> ${nwe(tn(o))}<div><small>${m.neu ? 'Campo neutro' : h ? 'Em casa' : 'Fora'} • ${t.toLowerCase()} • esperado ${anl1(m.an.x[0])} x ${anl1(m.an.x[1])}</small></div></div></div>`;
  }).join(''));
}
function anlTac(L) {   // rendimento com cada tática usada
  const o = {}; L.forEach(m => { const z = m.an; if (!z || !z.f) return; const k = z.f + '|' + z.y, h = m.h === G.me, d = h ? m.hg - m.ag : m.ag - m.hg, q = o[k] = o[k] || { n: 0, p: 0, s: 0, x: 0 }; q.n++; q.p += d > 0 ? 3 : d ? 0 : 1; q.s += d; q.x += anlOdds(z.x[0], z.x[1]).xp; });
  const l = Object.entries(o).filter(x => x[1].n >= 2).sort((a, b) => b[1].p / b[1].n - a[1].p / a[1].n).slice(0, 5); if (l.length < 2) return '';
  return panelNP('Suas táticas', '🧠', `<table class="tbl"><tr><th class="l">Tática</th><th>J</th><th>Pts/jogo</th><th>Previsto</th><th>Saldo</th></tr>${l.map(([k, q]) => { const [f, y] = k.split('|'); return `<tr><td class="l"><b>${f}</b><div class="mu" style="font-size:12px">${STY[y][0]}</div></td><td>${q.n}</td><td><b class="${q.p >= q.x ? 'neon' : 'red'}">${anl1(q.p / q.n)}</b></td><td class="mu">${anl1(q.x / q.n)}</td><td>${q.s > 0 ? '+' : ''}${q.s}</td></tr>`; }).join('')}</table>`);
}
const anlTry = (f, d) => { try { return f(); } catch (e) { NWERR.push('análise: ' + e.message); return d; } };
function anlPanel() {
  const all = anlJogos(), u = ui().sub, w = ['5', '10', 'all'].includes(u.anw) ? u.anw : '10', L = w === 'all' ? all : all.slice(0, +w), S = anlSoma(L), nx = anlTry(() => anlNext(anlProx()), ''), sec = sqScan().sec, J = anlJog(L); let a, b = nx;
  if (S.n < 3) a = panel('Analista de desempenho', '🧠', `<div>${S.n ? 'Ainda são poucos jogos para um diagnóstico.' : 'O diagnóstico começa com a temporada.'} Depois de 3 jogos oficiais, o analista mostra a nota do time, o que corrigir e quem está em alta.</div>`) + (S.n ? anlUlt(L) : '');
  else {
    const D = anlDiag(L, S, sec, J), nt = anlNota(S), bad = D.filter(d => !d.g).slice(0, 4), good = D.filter(d => d.g).slice(0, 3), row = d => `<div class="anld ${d.g ? 'g' : 'r'}"><span class="anli">${d.i}</span><div class="g"><b>${d.t}</b><div>${d.x}</div>${d.a}</div></div>`;
    a = panel('Analista de desempenho', '🧠', `<div class="anlc"><div class="anlv ${anlCor(nt)}"><b>${anl1(nt)}</b><small>${anlNm(nt)}</small></div><div>${anlTexto(S, D, nt)}</div></div>`)
      + `<div class="k">${bad.length ? panel('O que corrigir', '⚠️', bad.map(row).join('')) : ''}${good.length ? panel('Pontos fortes', '💪', good.map(row).join('')) : ''}</div>` + anlTry(() => anlPlay(J), '') + anlTry(() => anlTac(L), '') + anlUlt(L);
    b += anlNums(S, sec) + anlGols(S);
  }
  return (all.length > 5 ? subs([['5', 'Últimos 5'], ['10', 'Últimos 10'], ['all', 'Temporada (' + all.length + ')']], w, 'anw') : '') + `<div class="anlw"><div>${a}</div><div>${b}</div></div>`;
}
Object.assign(A, {
  anlplan(d) { const t = me(); if (!STY[d.y] || !FORMS[d.f]) return; if (d.f !== t.form) C.form(d.f); if (d.y !== t.style) C.style(d.y); save(); },
  anltat() { eaTat(anlTa() ? 0 : 1); save(); render(); }, anlvolta() { eaTat(1); save(); render(); },
  anlauto() { const t = me(), av = t.squad.map(P).filter(p => p && !p.inj && !p.susp), lu = av.length < 11 ? autoLineup(t, t.form) : abSolve(av, FORMS[t.form || '4-4-2'], (p, s) => p.ovr * fgMul(p) * fit(p.pos, s)); t.lineup = lu; save(); render(); },
  anlver() { closeModal(); const u = ui(); u.page = 'squad'; u.sub.squad = 'an'; render(); }
});
document.head.insertAdjacentHTML('beforeend', `<style>
.anlw{display:grid;gap:0}.anlw>div{min-width:0}@media(min-width:900px){.anlw{grid-template-columns:1fr 1fr;align-items:start}}@media(max-width:899px){.anlw>div{display:contents}.anlw>div>*{order:3;min-width:0}.anlw>div:first-child>:first-child{order:0}.anlw>div>.k{order:1}.anlw>div:last-child>:first-child{order:2}}
.anlc{display:flex;gap:14px;align-items:center;font-size:14px;line-height:1.45}.anlv{flex:0 0 92px;padding:10px 4px;border-radius:8px;text-align:center;color:#fff;background:#A86500}.anlv.g{background:#0A7A43}.anlv.r{background:#C4122D}.anlv b{display:block;font:400 32px/1 var(--al-t,var(--disp))}.anlv small{display:block;margin-top:5px;font-size:12px;font-weight:700;color:#fff}
.anld{display:flex;gap:10px;padding:10px 0;border-top:1px solid var(--bd);font-size:13.5px;line-height:1.4}.anld:first-child{border-top:0;padding-top:2px}.anld .g{flex:1;min-width:0}.anld .g>b{font-size:14.5px}.anld .g>div{color:var(--tx2)}.anld .btn{margin-top:7px}.anli{flex:0 0 34px;height:34px;display:grid;place-items:center;border-radius:6px;font-size:18px;background:var(--s2);color:var(--tx)}.anld.r .anli{background:var(--das);color:var(--da)}.anld.g .anli{background:var(--oks);color:var(--ok)}
.anlh{display:flex;align-items:center;gap:10px;margin-bottom:10px}.anlh .g{flex:1;min-width:0}.anlh small{color:var(--tx2)}.anlf{text-align:center;white-space:nowrap}.anlf b{font-size:19px}.anlf small{margin:0 5px}.anlf .w{display:block;font-size:11.5px}
.anlo{display:flex;gap:2px;height:28px;border-radius:5px;overflow:hidden}.anlo i{min-width:34px;display:grid;place-items:center;font:700 13px var(--ui);color:#fff}.anlo .g{background:#0A7A43}.anlo .y{background:#5D6694}.anlo .r{background:#C4122D}.anlk{display:flex;justify-content:space-between;font-size:12px;color:var(--tx2);margin-top:3px}
.anlr{display:flex;align-items:center;gap:10px;margin-top:10px}.anlr>div{flex:1;min-width:0}.anlr .btn{flex:0 0 auto}
.anls{display:grid;grid-template-columns:140px 1fr 40px;align-items:center;gap:8px;padding:4px 0;font-size:13.5px}.anls.sc{grid-template-columns:62px 1fr 40px}.anls>span{white-space:nowrap}.anls small{color:var(--tx2)}.anls>div{position:relative;height:10px;border-radius:5px;background:var(--s3)}.anls i{display:block;height:100%;border-radius:5px;background:var(--tx3)}.anls i.t{background:var(--ok)}.anls i.l{background:var(--da)}.anls u{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--tx)}.anls>b{text-align:right}.anls.on>span{font-weight:700}
.anlg{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;text-align:center}.anlg .u,.anlg .d{height:70px;display:flex;flex-direction:column;align-items:center}.anlg .u{justify-content:flex-end}.anlg .d{height:auto}.anlg i{display:block;width:70%;max-width:44px}.anlg .u i{background:var(--ok);border-radius:4px 4px 0 0}.anlg .d i{background:var(--da);border-radius:0 0 4px 4px}.anlg b{font-size:13px;line-height:17px}.anlg small{display:block;padding:3px 0;font-size:12px;color:var(--tx2);white-space:nowrap}
.anlq{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:12px;color:var(--tx2)}.anlq span{display:flex;align-items:center;gap:5px}.anlq i{width:10px;height:10px;border-radius:2px}.anlq .g{background:var(--ok)}.anlq .r{background:var(--da)}.anln{font-size:17px}.anln.up{color:var(--ok)}.anln.dn{color:var(--da)}.anlw .rowb>i.cr{flex:0 0 auto}.eidn{transform:scaleY(-1)}
@media(max-width:480px){.anlr{flex-direction:column;align-items:stretch}.anlv{flex-basis:84px}.anlc{gap:12px}}</style>`);

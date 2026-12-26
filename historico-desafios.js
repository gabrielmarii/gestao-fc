// Anos Históricos: desafios. Cada ano traz os seus em HYR[ano].des; aqui ficam as regras, a galeria e o aviso de desafio cumprido.
// Desafio = [código, clube ('' = qualquer um), nome, o que aconteceu de verdade, objetivo, condições]. Todas as condições precisam ser cumpridas na mesma temporada.
// Condições: ['ch', campeonato] campeão • ['fin', campeonato] chegar à final • ['up', campeonato] subir • ['st', campeonato] não cair • ['ar', campeonato, jogador] artilheiro
//   ['nt', n] n taças no ano • ['inv'] uma taça sem perder • ['seq', n] n vitórias seguidas • ['fc', campeonato, força] campeão com clube até essa força • ['dv', campeonato, divisão, etapa] campeão vindo dessa divisão (ou desse módulo, pela etapa) • ['or', condição, condição...] basta uma
// O que já foi cumprido fica no aparelho (HYDX), fora do save do ano: recomeçar a temporada não apaga a galeria.
const HYDX = 'gestaofc_hist_des';
const hyDsL = y => HYR[y] && HYR[y].des || [], hyDsW = () => { try { return JSON.parse(localStorage.getItem(HYDX)) || {}; } catch (e) { return {}; } };
const hyDsMine = () => hyDsL(G.hy.y).filter(d => !d[1] || d[1] === me().name);
function hySeq() { let n = 0, b = 0; G.hy.mt.slice().reverse().forEach(m => { n = m.r === 'V' ? n + 1 : 0; if (n > b) b = n; }); return b; }   // maior sequência de vitórias do ano
function hyCond(c) {   // [situação, andamento]: 1 cumprida, 0 em aberto, -1 perdida
  const H = G.hy, [t, k, x] = c, e = typeof k === 'string' && H.cs[k] ? H.cs[k].end : null, over = (ok, tx) => [ok ? 1 : e || H.done ? -1 : 0, tx || ''], cup = hyKs().filter(q => H.cs[q].end && H.cs[q].end.ch === G.me);
  if (t === 'or') { const l = c.slice(1).map(q => hyCond(q)[0]); return [l.includes(1) ? 1 : l.includes(0) ? 0 : -1, '']; }
  if (t === 'ch') return over(e && e.ch === G.me); if (t === 'fin') return over(e && (e.ch === G.me || e.vi === G.me)); if (t === 'up') return over(e && e.up.includes(G.me)); if (t === 'st') return over(e && !e.dn.includes(G.me));
  if (t === 'ar') return over(e && e.art && e.art[0] === x && e.art[1] === G.me);
  if (t === 'nt') return [cup.length >= k ? 1 : H.done ? -1 : 0, Math.min(cup.length, k) + ' de ' + k + ' taças'];
  if (t === 'inv') return [cup.some(q => !H.mt.some(m => m.k === q && m.r === 'D') && H.mt.filter(m => m.k === q).length >= 4) ? 1 : H.done ? -1 : 0, ''];
  if (t === 'seq') { const n = hySeq(); return [n >= k ? 1 : H.done ? -1 : 0, 'maior sequência: ' + n]; }
  if (t === 'fc') return me().f > x ? [-1, 'só para clubes de força até ' + x] : over(e && e.ch === G.me);
  if (t === 'dv') { const i = c[3]; return H.cs[x].st[i || 0].gr.flat().includes(G.me) ? over(e && e.ch === G.me) : [-1, i == null ? 'só para clubes da ' + hyC(x).n.replace(' ' + H.y, '') : 'só para outro módulo']; }
  return [0, ''];
}
function hyDsS(d) {   // situação do desafio na temporada aberta
  const l = d[5].map(hyCond), s = l.some(x => x[0] < 0) ? -1 : l.every(x => x[0] > 0) ? 1 : 0, n = l.filter(x => x[0] > 0).length; return { s, tx: l.length > 1 ? n + ' de ' + l.length + ' cumpridos' : l[0][1] };
}
const hyDsKey = (y, d) => y + ':' + d[0];
function hyDsCheck() {   // depois de cada jogo: guarda e festeja o que foi cumprido agora
  const H = G.hy, w = hyDsW(), n = []; H.ds = H.ds || {}; hyDsMine().forEach(d => { if (H.ds[d[0]] || hyDsS(d).s !== 1) return; H.ds[d[0]] = 1; const k = hyDsKey(H.y, d); if (!w[k]) w[k] = { t: ccMini(me()), d: G.date, f: G.diff }; n.push(d); });
  if (n.length) { try { localStorage.setItem(HYDX, JSON.stringify(w)); } catch (e) { NWERR.push('desafios: ' + e.message); } n.forEach(d => queue.push(() => hyDsModal(d))); }
}

// ---------- telas ----------
const hyDsSeal = (t, z, on) => `<span class="hydm ${on ? 'on' : ''}" style="--z:${z}px">${t ? crest(t, Math.round(z * .62)) : `<svg viewBox="0 0 24 24" width="${Math.round(z * .52)}" aria-hidden="true"><path fill="currentColor" d="M12 1.800l3 6.400 7 .8-5.200 4.700 1.400 6.900L12 17.200l-6.200 3.400 1.400-6.900L2 9l7-.8z"/></svg>`}</span>`;
const hyDsT = (y, n) => { const c = n && HYR[y].clubs.find(q => q[0] === n); return c ? hyT(c) : null; };
function hyDsPanel() {   // na tela inicial da temporada
  const y = G.hy.y, w = hyDsW(), l = hyDsMine(); if (!l.length) return ''; const r = l.map(d => ({ d, q: hyDsS(d), k: w[hyDsKey(y, d)] })), mn = r.filter(x => x.d[1]), ge = r.filter(x => !x.d[1] && (x.q.s >= 0 || x.k)), all = mn.concat(ge);
  const row = x => { const ok = x.q.s === 1, no = x.q.s < 0; return `<div data-a="hydsv" data-i="${x.d[0]}" role="button">${hyDsSeal(x.d[1] ? hyDsT(y, x.d[1]) : x.k ? x.k.t : null, 36, ok || x.k)}<b>${nwe(x.d[2])}<small>${nwe(x.d[4])}</small></b><span class="hyt ${ok ? 'g' : no ? 'r' : ''}">${ok ? 'Cumprido' : x.k ? 'Já está na galeria' : no ? 'Não deu desta vez' : x.q.tx || 'Em aberto'}</span></div>`; };
  return panelNP('Desafios', '🎯', `<div class="hyks hyds">${all.map(row).join('')}</div>`, l.filter(d => w[hyDsKey(y, d)]).length + ' de ' + l.length);
}
function hyDsModal(d, y = G.hy.y, seen) {
  const k = hyDsW()[hyDsKey(y, d)], t = d[1] ? hyDsT(y, d[1]) : k ? k.t : null, done = !!k;
  openModal(`<div style="position:relative;text-align:center;overflow:hidden;padding:6px 0">${done && !seen ? `<div class="fconf">${hyCf(['#F2B705'])}</div>` : ''}${X()}<div class="mu">${done && !seen ? 'Desafio cumprido' : 'Desafio de ' + y}</div><div style="margin:12px 0 6px">${hyDsSeal(t, 112, done)}</div><h3 style="font-size:26px;margin:4px 0">${nwe(d[2])}</h3><div style="margin:0 0 12px">${nwe(d[4])}</div>${d[3] ? `<div class="hyreal"><b>Na vida real, em ${y}</b><p>${nwe(d[3])}</p></div>` : ''}${k ? `<div class="gold" style="font-weight:700;margin-top:12px">Cumprido com ${nwe(k.t.name)} em ${fd(k.d)}, no ${['fácil', 'normal', 'difícil'][k.f] || 'normal'}</div>` : ''}</div><div class="sp"></div><button class="btn ${done && !seen ? 'gold' : ''}" style="width:100%" data-a="close">${done && !seen ? 'Continuar' : 'Fechar'}</button>`, 'hy');
}
function hyGal() {   // galeria do ano
  const y = HYU.y, w = hyDsW(), L = hyDsL(y), dn = d => w[hyDsKey(y, d)], n = L.filter(dn).length, f = HYU.f || 'todos', l = L.filter(d => f === 'todos' || (f === 'ok') === !!dn(d));
  return `<div class="start hyw"><button class="btn ghost sm" data-a="hyhub2">‹ Voltar</button><div class="hyb" style="margin-top:12px">${y}</div><h1 style="font-size:28px;margin:6px 0 2px">Galeria de desafios</h1><div class="sub">Repita ou mude o que aconteceu naquele ano</div><div class="hydp" role="img" aria-label="${n} de ${L.length} cumpridos"><i style="width:${L.length ? n / L.length * 100 : 0}%"></i><span>${n} de ${L.length} cumpridos</span></div>
  <div class="subs" style="padding:0 0 10px">${[['todos', 'Todos'], ['falta', 'Faltam'], ['ok', 'Cumpridos']].map(([v, t]) => `<div class="chip ${f === v ? 'on' : ''}" data-a="hygf" data-v="${v}" role="button">${t}</div>`).join('')}</div>
  <div class="hydg">${l.map(d => { const k = dn(d); return `<div class="${k ? 'on' : ''}">${hyDsSeal(d[1] ? hyDsT(y, d[1]) : k ? k.t : null, 58, k)}<div class="g"><b>${nwe(d[2])}</b><p>${nwe(d[4])}</p>${d[3] ? `<small>${nwe(d[3])}</small>` : ''}${k ? `<em>Cumprido com ${nwe(k.t.name)} em ${fd(k.d)}</em>` : `<button class="btn sm ghost" data-a="hygo" data-y="${y}" data-n="${nwe(d[1])}">${d[1] ? 'Jogar com ' + (FEMT.has(d[1]) ? 'a ' : 'o ') + nwe(d[1]) : 'Escolher um clube'}</button>`}</div></div>`; }).join('') || '<div class="mu" style="padding:16px 4px">Nenhum desafio cumprido ainda.</div>'}</div></div>`;
}
const hyDsBtn = y => { const L = hyDsL(y), w = hyDsW(), n = L.filter(d => w[hyDsKey(y, d)]).length; return L.length ? `<button class="btn ghost" style="width:100%;margin-top:8px" data-a="hygal" data-y="${y}">🎯 Desafios de ${y}: ${n} de ${L.length}</button>` : ''; };
const hyDsPick = (Y, n) => { const l = hyDsL(Y.y).filter(d => d[1] === n), w = hyDsW(); return l.length ? `<div class="hydk">${l.map(d => `<span>🎯 <b>${nwe(d[2])}</b> ${nwe(d[4])}${w[hyDsKey(Y.y, d)] ? ' <i>Cumprido</i>' : ''}</span>`).join('')}</div>` : ''; };
Object.assign(A, {
  hygal(d) { HYU = { v: 'gal', y: +d.y, b: HYU && HYU.b }; lastPage = null; render(); }, hygf(d) { HYU.f = d.v; render(); }, hydsv(d) { hyDsModal(hyDsL(G.hy.y).find(x => x[0] === d.i), G.hy.y, 1); },
  hygo(d) { const Y = HYR[+d.y], p = d.n && Y.pick.find(q => Y.comps[q[2]].st[0].gr.flat().includes(d.n)); HYU = { v: 'pick', y: +d.y, lg: p ? p[0] : 'A', n: p ? d.n : '', diff: 1, b: HYU && HYU.b }; lastPage = null; render(); if (p) { const e = document.querySelector('.hyl .on'); if (e) e.scrollIntoView({ block: 'center' }); } }
});
{ const s = document.createElement('style'); s.textContent = `.hydm{--r:#4a5672;display:inline-grid;place-items:center;flex:0 0 auto;width:var(--z);height:var(--z);border-radius:50%;color:#8d99b3;background:radial-gradient(circle at 35% 28%,#26324c,#0d1424 72%);box-shadow:inset 0 0 0 calc(var(--z)*.06) var(--r),inset 0 0 0 calc(var(--z)*.085) #0008}.hydm:not(.on)>*{filter:grayscale(1);opacity:.6}.hydm.on{color:#7a4b00;background:radial-gradient(circle at 35% 25%,#fff4c4,#f6c945 45%,#b87b12);box-shadow:inset 0 0 0 calc(var(--z)*.06) #ffe28a,inset 0 0 0 calc(var(--z)*.085) #8a5a0a,0 3px 12px #f2b70544}
.hyds .hydm{margin-right:2px}.hydp{position:relative;height:26px;border-radius:8px;overflow:hidden;background:#0b1222;border:1px solid var(--ln,#24324d);margin:10px 0 12px}.hydp i{position:absolute;inset:0 auto 0 0;background:linear-gradient(180deg,#ffd95e,#c98a14)}.hydp span{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;font-size:13px;text-shadow:0 1px 3px #000,0 0 6px #000}
.hydg{display:grid;gap:10px}.hydg>div{display:flex;gap:12px;padding:12px;border:1px solid var(--ln,#24324d);border-radius:14px;background:var(--s1,#111a2c)}.hydg>div.on{border-color:#F2B705;background:linear-gradient(120deg,#33270a,var(--s1,#111a2c) 60%)}.hydg .g{min-width:0;flex:1}.hydg b{display:block;font-size:16px}.hydg p{margin:2px 0 6px;font-size:14px}.hydg small{display:block;font-size:12.5px;opacity:.78;margin-bottom:8px}.hydg em{font-style:normal;font-weight:600;font-size:13px;color:#F2C84B}
.hydk{display:grid;gap:4px;margin:8px 0}.hydk span{font-size:12.5px;line-height:1.35}.hydk b{display:inline!important}.hydk i{font-style:normal;color:#5FDB8B;font-weight:600}.hyl .hydn{font-size:12px;color:#F2C84B;margin-left:8px}
@media(min-width:900px){.hydg{grid-template-columns:1fr 1fr}}`; document.head.appendChild(s); }

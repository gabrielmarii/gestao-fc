/* Gestão FC: montar o elenco antes de começar, na temporada online e na carreira sozinho.
   Na sala, cada técnico diz se fica com o time normal do clube ou se escolhe os jogadores um por um (campo E no texto do clube, ver temporada.js).
   Quem escolhe troca, vaga por vaga, um jogador seu por qualquer jogador do mundo: o que sai vai para o clube do que entrou, então nenhum elenco fica
   desfalcado, e o que entra assume o salário e o contrato de quem saiu, então a folha não muda. Só vale antes da primeira rodada (o.rd === 0) e o mundo é
   um só: a troca é uma jogada da fila ('op' com f: 'pega'), e quem chegou primeiro fica com o jogador.
   Sozinho a troca é direta: G.el = [escolhidos] existe enquanto o elenco está sendo montado e some quando a temporada começa.
   G.on.dr[lugar] = 1 para quem monta; G.on.dp[lugar] = escolhidos; G.on.dk = 1 quando este aparelho terminou. */
'use strict';
const EL = { out: 0, pos: '', q: '', skip: [], msg: '' };   // só da tela: vaga aberta, filtro, busca, vagas puladas e o último aviso
const elTx = (v, on) => v === 'e' ? 'Antes da primeira rodada você troca o elenco vaga por vaga, com qualquer jogador do mundo, de graça.' + (on ? ' Quem escolher primeiro fica com ele.' : '') : 'Você começa com o elenco de verdade do clube.';
const elChips = (act, on, id, room) => `<div class="subs" id="${id || act}" style="padding:0 0 4px">${[['n', 'Time normal'], ['e', 'Escolher um por um']].map(([v, t]) => `<div class="chip ${(v === 'e') === !!on ? 'on' : ''}" data-a="${act}" data-v="${v}"${room ? ' data-r="1"' : ''}>${t}</div>`).join('')}</div><div class="mu" id="${id || act}t" style="font-size:12px">${elTx(on ? 'e' : 'n', room)}</div>`;   // room: dentro de uma sala online
function elPick(id, d) { document.querySelectorAll('#' + id + ' .chip').forEach(c => c.classList.toggle('on', c.dataset.v === d.v)); $('#' + id + 't').textContent = elTx(d.v, d.r); }
const elOpen = () => { const o = G && G.on; return G && !o ? !!G.el : !!(o && o.dr && o.dr[o.slot] && !o.rd && !o.dk && !o.over && !o.done[o.slot]); };
const elMine = () => { const o = G.on; return (o ? o.dp[o.slot] || [] : G.el || []).filter(id => P(id) && P(id).club === G.me); };
const elNum = () => `${elMine().length} de ${me().squad.length} vagas trocadas`;
const elSq = () => me().squad.map(P).filter(Boolean).sort((a, b) => POS.indexOf(a.pos) - POS.indexOf(b.pos) || b.ovr - a.ovr);
const elNx = () => { const m = elMine(); return elSq().find(p => !m.includes(p.id) && !p.loan && !p.cp && !EL.skip.includes(p.id)); };   // próxima vaga sem escolha
const elGl = (a, b) => (a.pos === 'GL') === (b.pos === 'GL');   // goleiro só troca por goleiro: nenhum clube fica sem

// ---------- a troca, igual em todos os aparelhos ----------
function elTroca(id, a, b, w, c) {   // a sai do clube id e b entra; w e c = salário e contrato de a
  const t = T(id), x = b.club ? T(b.club) : null;
  t.squad[t.squad.indexOf(a.id)] = b.id; if (x) x.squad[x.squad.indexOf(b.id)] = a.id; else G.free[G.free.indexOf(b.id)] = a.id;
  a.club = x ? x.id : null; b.club = id; a.wage = b.wage = w; a.contract = x ? Math.max(1, c) : 0; b.contract = Math.max(2, c);
  [a, b].forEach(p => { p.fg = 0; p.listed = false; delete p.bidd; }); [t, x].forEach(z => { if (z && z.lineup) z.lineup = autoLineup(z, z.form); });
}
function elOn(r, mine, d) {   // jogada que chegou da fila
  const o = G.on, id = o.ids[r.l], a = P(d.o), b = P(d.i), say = m => { if (mine) onDone(r.k, { st: 'err', msg: m }); };
  if (o.rd || o.done[r.l] || !o.dr || !o.dr[r.l]) { say('A temporada já começou.'); return; }
  if (!a || !b || a.club !== id || a.loan || b.loan || a.cp || b.cp || !elGl(a, b)) { say('Essa troca não vale mais.'); return; }
  if (b.club && hum(b.club)) { say(b.club === id ? b.name + ' já é seu.' : onNm(b.club) + ' foi mais rápido: ' + b.name + ' já é do ' + T(b.club).name + '.'); return; }
  o.ops.push(r.s); elTroca(id, a, b, d.w, d.c); o.dp[r.l] = o.dp[r.l].filter(x => x !== a.id).concat(b.id);
  o.props = o.props.filter(z => z.pid !== b.id && z.pid !== a.id); G.offers = G.offers.filter(z => z.pid !== a.id);
  if (mine) onDone(r.k, { st: 'ok' }); else { onToast('📋 ' + onNi(r.l) + ' escolheu ' + nwe(b.name)); if (elOpen() && $('#elm')) elModal(); }
}

// ---------- tela ----------
const elPool = () => { const q = norm(EL.q.trim()), a = P(EL.out), gl = a.pos === 'GL'; return Object.values(G.players).filter(p => (p.pos === 'GL') === gl && !(p.club && hum(p.club)) && !p.loan && !p.cp && (!EL.pos || p.pos === EL.pos) && (!q || norm(p.name + ' ' + (p.club ? T(p.club).name : '')).includes(q))).sort((x, y) => y.ovr - x.ovr || y.pot - x.pot || x.id - y.id).slice(0, 40); };
const elRows = () => elPool().map(p => `<div class="rowb" data-a="elin" data-id="${p.id}" role="button">${p.club ? crest(T(p.club), 28) : '<span style="width:28px;text-align:center">🆓</span>'}<div class="g" style="min-width:0"><b>${nwe(p.name)}</b><div><small>${p.pos} • ${p.age} anos • ${p.club ? nwe(T(p.club).name) : 'Livre'}</small></div></div>${ov(p.ovr)}</div>`).join('') || '<div class="mu" style="padding:14px;text-align:center">Ninguém encontrado.</div>';
function elModal() {
  if (!elOpen()) { closeModal(); return; } const m = elMine(), a = EL.out && P(EL.out), msg = EL.msg ? `<div class="msg err">${EL.msg}</div>` : ''; EL.msg = '';
  if (a && a.club === G.me) {
    const L = a.pos === 'GL' ? [] : [['', 'Todas']].concat(POS.slice(1).map(p => [p, p]));
    openModal(`${X()}<div id="elm"><h3>Quem entra?</h3><div class="mu">Vaga ${elSq().indexOf(a) + 1} de ${me().squad.length} • sai <b>${nwe(a.name)}</b> (${a.pos}) ${ov(a.ovr)}</div>${msg}<div class="sp"></div><input type="text" id="elq" placeholder="Buscar jogador ou clube" autocomplete="off" value="${nwe(EL.q)}">${L.length ? `<div class="subs" style="padding:8px 0 2px;flex-wrap:wrap">${L.map(([v, t]) => `<div class="chip ${EL.pos === v ? 'on' : ''}" data-a="elpos" data-v="${v}">${t}</div>`).join('')}</div>` : ''}<div class="onl ell" id="ell">${elRows()}</div><div class="sp"></div><div class="grid2"><button class="btn ghost" data-a="elskip">Manter ${nwe(a.name.split(' ').pop())}</button><button class="btn ghost" data-a="ellist">Ver elenco</button></div></div>`);
    return;
  }
  EL.out = 0; const n = elNx();
  openModal(`${X()}<div id="elm"><h3>📋 Monte o seu elenco</h3><div class="mu">Toque numa vaga e escolha qualquer jogador do mundo. É de graça e a folha salarial não muda.${G.on ? ' Quem escolher primeiro fica com ele.' : ''}</div>${msg}<div class="msg ${m.length ? 'ok' : ''}" style="text-align:center"><b>${elNum()}</b> • média ${Math.round(teamOvr(me()))}</div>${n ? '<button class="btn gold" style="width:100%" data-a="elnext">Escolher a próxima vaga</button>' : ''}<div class="onl ell" id="ell">${elSq().map(p => `<div class="rowb" ${p.loan || p.cp ? 'style="cursor:default;opacity:.6"' : `data-a="elout" data-id="${p.id}" role="button"`}><b style="width:28px">${p.pos}</b><div class="g" style="min-width:0"><b>${nwe(p.name)}</b><div><small>${p.age} anos${m.includes(p.id) ? ' • <span class="neon">escolhido</span>' : ''}</small></div></div>${ov(p.ovr)}</div>`).join('')}</div><div class="sp"></div><button class="btn ${n ? 'ghost' : 'gold'}" style="width:100%" data-a="eldone">Pronto, começar a temporada</button></div>`);
}
function elAim(p) { EL.out = p ? p.id : 0; EL.pos = p && p.pos !== 'GL' ? p.pos : ''; EL.q = ''; elModal(); }
Object.assign(A, {
  elgo() { elAim(null); }, ellist() { elAim(null); }, elnext() { elAim(elNx()); },
  elout(d) { elAim(P(+d.id)); }, elpos(d) { EL.pos = d.v; elModal(); }, elskip() { EL.skip.push(EL.out); elAim(elNx()); },
  async elin(d) {
    const a = P(EL.out), b = P(+d.id), g = G; if (ONS.doing || !elOpen() || !a || !b) return;
    if (!G.on) { if (a.club !== G.me || b.club === G.me || !elGl(a, b)) return; elTroca(G.me, a, b, a.wage, a.contract); G.el = G.el.filter(x => x !== a.id).concat(b.id); G.offers = G.offers.filter(z => z.pid !== a.id); save(); onToast('✅ ' + nwe(b.name) + ' é seu'); elAim(elNx()); return; }
    if (ONS.err || !ONS.room) { EL.msg = 'Sem conexão com a sala. Tente de novo quando a internet voltar.'; elModal(); return; }
    ONS.doing = 1; const e = $('#ell'); if (e) e.style.opacity = .4;
    const r = await onWait(onSend('op', { f: 'pega', o: a.id, i: b.id, w: a.wage, c: a.contract })).finally(() => { ONS.doing = 0; }); if (G !== g || !elOpen()) return;
    if (r.st === 'ok') { onToast('✅ ' + nwe(b.name) + ' é seu'); if ($('#elm')) elAim(elNx()); else onDraw(); } else { EL.msg = r.msg; if ($('#elm')) elModal(); else onToast(r.msg); }
  },
  eldone() {
    const n = me().squad.length - elMine().length; if (!n) { A.eldoneok(); return; }
    openModal(`${X()}<h3>Começar assim?</h3><div class="mu">${n === me().squad.length ? 'Você não trocou ninguém: vai jogar com o time normal.' : `${atPl(n, 'vaga continua', 'vagas continuam')} com jogadores do time normal.`} Depois que começar, só pelo mercado.</div><div class="sp"></div><div class="grid2"><button class="btn ghost" data-a="ellist">Voltar</button><button class="btn gold" data-a="eldoneok">Começar</button></div>`);
  },
  eldoneok() { if (G.on) G.on.dk = 1; else delete G.el; Object.assign(EL, { out: 0, skip: [], q: '' }); save(); closeModal(); if (G.on) onKick(); },
  pel(d) { pick.el = d.v === 'e' ? 1 : 0; elPick('pel', d); }
});
{ const b = actBar; actBar = function () { return !G.on && elOpen() ? `<div class="act"><div class="t"><b>Monte o seu elenco</b><span class="mu">${elNum()}</span></div><button class="btn gold" data-a="elgo">Escolher</button></div>` : b(); };
  const p = A.play; A.play = function (d, e, q) { if (G && !G.on && elOpen()) { elModal(); return; } return p.call(A, d, e, q); }; }
document.addEventListener('input', e => { if (e.target.id === 'elq') { EL.q = e.target.value; $('#ell').innerHTML = EI(elRows()); } });
{ const s = document.createElement('style'); s.textContent = '.onl.ell{display:block;max-height:46vh}'; document.head.appendChild(s); }

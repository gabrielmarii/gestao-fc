/* Gestão FC: identidade do Paulistão (chave 'est' quando o clube do técnico é paulista, ou 'uSP').
   Marca em vetor, cartaz do próximo jogo e as artes próprias da fase de classificação. O fundo e as cores ficam em arOf (arte.js).
   Letra dos títulos: Gasoek One (SIL Open Font License 1.1), só com as letras usadas, em fonte-paulistao.woff2. */
'use strict';
// ===================== marca: letras que engrossam da esquerda para a direita, numa caixa de 248 de altura =====================
const PAU_D = {   // algarismos finos do ano (caixa de 148 x 248)
  0: 'M74 10C112 10 138 40 138 85V163C138 208 112 238 74 238S10 208 10 163V85C10 40 36 10 74 10z', 1: 'M42 44L92 14V248', 2: 'M12 72C12 35 38 10 74 10S136 35 136 70C136 100 120 115 95 130L12 180V238H142',
  3: 'M14 10H130L70 95C112 95 138 125 138 165C138 208 112 238 74 238S12 215 10 180', 4: 'M108 248V10L10 180H146', 5: 'M130 10H28L18 112C35 98 52 92 74 92C112 92 138 122 138 165S112 238 74 238S14 215 10 180',
  6: 'M128 48C118 22 98 10 74 10C36 10 10 40 10 85V163C10 208 36 238 74 238S138 208 138 165S112 95 74 95S10 125 10 165', 7: 'M10 10H138L55 248', 8: 'M74 10C105 10 128 32 128 64S105 118 74 118S20 96 20 64S43 10 74 10zM74 118C112 118 138 142 138 178S112 238 74 238S10 214 10 178S36 118 74 118z', 9: 'M20 200C30 226 50 238 74 238C112 238 138 208 138 163V85C138 40 112 10 74 10S10 40 10 83S36 153 74 153S138 123 138 83'
};
let pauN = 0;
function pauWm(h, y) {   // h: altura em px; y: ano (opcional). Sem os logos oficiais ligados, vira texto
  if (!ofOn()) return `<b class="pau-wt" style="font-size:${Math.round(h * 1.05)}px">Paulistão${y ? ' ' + y : ''}</b>`;
  const id = 'pau' + (++pauN), ds = y ? String(y).split('').map((d, i) => `<path d="${PAU_D[d]}" transform="translate(${1528 + i * 190} 0)"/>`).join('') : '', W = y ? 1528 + String(y).length * 190 - 38 : 1482;
  return `<svg class="pau-wm" width="${Math.round(h * W / 248)}" height="${h}" viewBox="0 0 ${W} 248" role="img" aria-label="Paulistão${y ? ' ' + y : ''}"><defs><linearGradient id="${id}"><stop stop-color="#ff5a12"/><stop offset="1" stop-color="#ff2d6b"/></linearGradient></defs>
    <g fill="none" stroke="#fff"><path stroke-width="18" d="M9 248V9H45C82 9 97 45 97 82S82 157 45 157H9"/><path stroke-width="32" d="M276 0V165Q276 232 327.500 232T379 165V0"/><path stroke-width="52" d="M792 62C784 38 766 26 747 26C716 26 697 45 697 72C697 128 797 116 797 176C797 205 775 222 745 222C715 222 698 205 689 178"/><g stroke-width="21">${ds}</g></g>
    <g fill="#fff"><path fill-rule="evenodd" d="M100 248L158 0h28l57 248h-24l-16-65h-62l-16 65zM146 156h51L172 44z"/><path d="M438 0h48v207h75v41H438zM580 0h52v248h-52zM835 0h178v13L895 23l118 15v22h-51v188h-75V60h-52zM1053 44l122 12 58 192h-78l-10-42h-68l-10 42h-72z"/><circle cx="1358" cy="124" r="124"/></g><path fill="url(#${id})" d="M985 25l177-22 15 47z"/></svg>`;
}
const pauPill = t => `<span class="pau-p">${nwe(t)}</span>`;
// cabeçalho: com nm, a marca e a fase numa pílula; sem nm (aba Artes), o título grande e a marca vai para o rodapé
function pauHead(nm, t, sub) {
  const s = String(sub || '').replace(/^Campeonato Paulista \d{4}( • )?/, '').replace(/^Paulistão \d{4}( • )?/, '');
  return nm ? `<div class="arh pau-c">${pauWm(27, G.year)}${pauPill(t === 'Grande final' ? 'Final' : t)}${s ? `<p>${nwe(s)}</p>` : ''}</div>` : `<div class="arh pau-h"><h2>${nwe(t)}</h2>${s ? `<p>${nwe(s)}</p>` : ''}</div>`;
}
const pauFoot = () => `<div class="pau-f">${pauWm(17, G.year)}</div>`;
const pauWd = (d, full) => { const n = new Date(d + 'T12:00:00').getDay(); return full ? ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][n] : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][n]; };
const pauDt = e => `${pauWd(e.date)} | ${gsDate(e.date)} | ${hourOf(e)}`;
const pauSw = (id, s) => `<span class="pau-s" style="--c:${T(id).c1 || '#fff'}">${atC(id, s)}</span>`;   // escudo sobre a cor do clube

// ===================== cartaz do próximo jogo =====================
function pauNext(nm, ev, o) {   // o: { fin, ph, leg, l: placar da ida [mandante, visitante], loc, st, tag }
  const sd = (id, i) => { const t = T(id); return `<div class="art">${crest(t, 84)}<b>${nwe(t.name)}</b>${o.l ? `<small class="ag">(${o.l[i]})</small>` : o.sub(t)}</div>`; };
  const g = ev.phase === 'g', mid = o.fin ? `<div class="arc">${arCupSvg('pau', 132)}</div>` : '<em>X</em>';
  return arBox(nm.k, 'pau-n' + (g ? '' : ' pau-k') + (o.fin ? ' arfin' : ''), `${pauHead(1, o.ph, o.leg)}<div class="${g || o.fin ? 'pau-o' : 'pau-y'}"><p class="pau-d">${pauDt(ev)}</p><div class="arm">${sd(nm.h, 0)}${mid}${sd(nm.a, 1)}</div></div>${o.tag || ''}<p class="pau-l">${nwe(o.loc)}</p>${o.l ? '<p class="ars">Entre parênteses, o placar do jogo de ida.</p>' : ''}${o.st ? `<p class="ars">${nwe(o.st)}</p>` : ''}`);
}

// ===================== artes da fase de classificação =====================
const pauC = k => { const C = getC(k); return isSP(k) && C && C.pl ? C : null; };
const pauEvs = (k, f) => G.cal.filter(e => e.type === 'x' && e.k === k && f(e));
const pauEv = (k, md) => pauEvs(k, e => e.phase === 'g' && e.md === md)[0];
function pauLg(k) { const C = pauC(k); return C ? { C, n: C.res.length, tot: C.fix.length } : null; }
const pauMine = l => l.slice().sort((x, y) => (y.h === G.me || y.a === G.me) - (x.h === G.me || x.a === G.me));
function pauGrid(ms, ev, tv) {
  return `<div class="pau-g">${pauMine(ms).map(m => `<div class="pau-t${atMe(m.h, m.a)}"><p>${ev ? `${pauWd(ev.date, 1)} (${gsDate(ev.date)})${tv ? ' | ' + hourOf(ev) : ''}` : ''}</p><div>${pauSw(m.h, 34)}${m.hg == null ? '<svg class="til" viewBox="0 0 24 12" width="16" height="8" aria-hidden="true"><path d="M2 8Q7 0 12 6T22 4" fill="none" stroke="#fff" stroke-width="4.500"/></svg>' : `<b>${m.hg}<i>x</i>${m.ag}</b>`}${pauSw(m.a, 34)}</div><small>${tv && ev ? bcOf('uSP', ev, m.h, m.a).map(nwe).join(' • ') : nwe(T(m.h).arena || '')}</small></div>`).join('')}</div>`;
}
function pauRod(k) { const L = pauLg(k); return L && L.n < L.tot ? atBox(k, '', atHd(k, `Rodada ${L.n + 1}`, '') + pauGrid(L.C.fix[L.n].map(m => ({ h: m[0], a: m[1] })), pauEv(k, L.n), 1)) : ''; }
function pauGiro(k) { const L = pauLg(k); if (!L || !L.n) return ''; const r = atRd(L); return atBox(k, '', atHd(k, 'Resultados', `Rodada ${r + 1} de ${L.tot}`) + pauGrid(L.C.res[r], pauEv(k, r))); }
function pauTab(k) {   // o sinal marca quem já não pode mais sair dos 8 primeiros
  const L = pauLg(k); if (!L || !L.n) return ''; const C = L.C, l = contGroup(C, 0), mx = id => C.st[id].p + 3 * (L.tot - C.st[id].j), end = C.stage !== 'g', ok = (id, i) => end ? i < 8 : l.filter(x => x !== id && mx(x) >= C.st[id].p).length < 8;
  return atBox(k, '', `${atHd(k, 'Classificação', `Após ${atPl(L.n, 'rodada')}`)}<div class="pau-b"><div class="h"><span></span><span></span><span></span><span>Pts</span><span>J</span><span>V</span><span>SG</span></div>${l.map((id, i) => { const s = C.st[id], sg = s.gp - s.gc; return `<div class="${atMe(id)}${i >= l.length - 2 ? ' z' : ''}" data-a="club" data-id="${id}"><i>${i + 1}</i>${pauSw(id, 21)}<u>${ok(id, i) ? '<svg viewBox="0 0 16 16" width="13" height="13" role="img" aria-label="Classificado"><rect x="1" y="1" width="14" height="14" rx="4" fill="#ff7a2e"/><path d="M4.500 8.300l2.500 2.500 4.700-5.500" fill="none" stroke="#fff" stroke-width="2"/></svg>' : ''}${nwe(tn(id))}</u><b>${s.p}</b><span>${s.j}</span><span>${s.v}</span><span>${sg > 0 ? '+' : ''}${sg}</span></div>`; }).join('')}</div><p class="ars">Os 8 primeiros vão às quartas de final. Os 2 últimos caem para a A2.</p>`);
}
const pauOpp = (C, id) => C.fix.flatMap((r, md) => r.filter(m => m[0] === id || m[1] === id).map(m => { const R0 = (C.res[md] || []).find(x => x.h === m[0] && x.a === m[1]), home = m[0] === id; return { o: home ? m[1] : m[0], home, md, g: R0 ? (home ? [R0.hg, R0.ag] : [R0.ag, R0.hg]) : null }; }));
const _pauM = {};
function pauMan(id, side, p) {   // jogador desenhado com a camisa do clube
  const key = id + '|' + side; if (_pauM[key] === undefined) { try { const cv = document.createElement('canvas'), W = 200, H = 470, t = T(id), K = pchKits(t, t)[0], r = lvRng(id * 7 + side * 3 + 1); cv.width = W; cv.height = H; dzMan(cv.getContext('2d'), W / 2, H - 14, 420, { a: K[0], b: K[1], sk: DZSK[Math.floor(r() * 5)], hr: DZHR[Math.floor(r() * 4)], n: side ? 9 : 10 }); _pauM[key] = cv.toDataURL(); } catch (e) { _pauM[key] = ''; } }
  return `<div class="m">${_pauM[key] ? `<img src="${_pauM[key]}" alt="">` : ''}${p ? `<small>${nwe(pmLast(p.name))}</small>` : ''}</div>`;
}
function pauAdv(k) {   // os oito adversários do seu clube, na ordem dos jogos
  const C = pauC(k); if (!C || !C.teams.includes(G.me)) return ''; const l = pauOpp(C, G.me), S = arStars(G.me);
  return atBox(k, 'pau-a', `<div class="pau-top">${pauWm(15, G.year)}</div><div class="w">${pauMan(G.me, 0, S[0])}<div class="c"><div class="tp">${atC(G.me, 58)}<h3>Adversários<br>${nwe(tmv(me()).d)}</h3></div><div class="l">${l.map(x => `<div>${atC(x.o, 38)}<b class="${tn(x.o).length > 11 && !/ /.test(tn(x.o)) ? 'pau-z' : ''}">${nwe(tn(x.o))}</b><small>${x.g ? `${x.g[0]} x ${x.g[1]}` : x.home ? 'Em casa' : 'Fora'}</small></div>`).join('')}</div></div>${pauMan(G.me, 1, S[1])}</div>`).replace(pauFootRe, '');
}
function pauAll(k) {   // quem enfrenta quem na fase de classificação
  const C = pauC(k); if (!C) return ''; const ids = C.groups[0].slice().sort((a, b) => (b === G.me) - (a === G.me));
  return atBox(k, '', `${atHd(k, 'Confrontos', 'Os 8 adversários de cada clube')}<div class="pau-v">${ids.map(id => `<div class="${atMe(id)}"><span title="${nwe(tn(id))}">${atC(id, 25)}</span><em>VS</em>${pauOpp(C, id).sort((a, b) => ids.indexOf(a.o) - ids.indexOf(b.o)).map(x => `<span title="${nwe(tn(x.o))}">${atC(x.o, 23)}</span>`).join('')}</div>`).join('')}</div><p class="ars">A sequência não é a ordem dos jogos.</p>`);
}
function pauPart(k) {
  const C = pauC(k); if (!C) return ''; const ids = C.groups[0].slice().sort((a, b) => tn(a).localeCompare(tn(b), 'pt-BR'));
  return atBox(k, 'pau-q', `<div class="i"><div class="pau-r">${pauWm(19, G.year)}</div><div class="gr">${ids.map(id => `<span class="${atMe(id)}" title="${nwe(tn(id))}">${atC(id, 50)}</span>`).join('')}</div>${arCupSvg('pau', 118)}</div>`).replace(pauFootRe, '');
}
const pauFootRe = /<div class="pau-f">[\s\S]*<\/div>(?=<\/div>$)/;   // cartazes que já levam a marca no topo dispensam o rodapé

// ===================== mata-mata =====================
function pauTie(t, evs, nm) {   // cartão amarelo e laranja de um confronto
  const done = t.w != null, sc = done || t.l1 ? `${done ? t.hg : t.l1[0]}<i>x</i>${done ? t.ag : t.l1[1]}${t.pen ? `<small>pên. ${t.pen.join(' x ')}</small>` : ''}` : 'X', d = done ? nm : evs.length > 1 ? `Ida ${gsDate(evs[0].date)} | Volta ${gsDate(evs[1].date)}` : evs[0] ? pauDt(evs[0]) : nm, s = id => `<div class="art${done && t.w !== id ? ' o' : ''}">${atC(id, 50)}<b>${nwe(tn(id))}</b></div>`;
  return `<div class="pau-y${atMe(t.h, t.a)}"><p class="pau-d">${d}</p><div class="arm">${s(t.h)}<em class="${sc === 'X' ? '' : 's'}">${sc}</em>${s(t.a)}</div></div>`;
}
function pauFase(k) {   // quartas e semifinais: a fase atual ou, se ela já for a final, a semifinal
  const C = pauC(k), L = C ? atPhs(k).filter(x => x.ties.length > 1) : [], F = L[L.length - 1]; if (!F) return ''; const st = C.ko.indexOf(F.nm), evs = pauEvs(k, e => e.phase !== 'g' && e.stage === st);
  return atBox(k, 'pau-k', `<div class="arh pau-c">${pauWm(30)}${pauPill(F.nm)}</div><div class="pau-ys${F.ties.length > 2 ? ' q' : ''}">${pauMine(F.ties).map(t => pauTie(t, evs, evs[0] ? pauWd(evs[0].date) + ' | ' + gsDate(evs[0].date) : F.nm)).join('')}</div>`).replace(pauFootRe, '');
}
function pauFinal(k) {
  const t = pauC(k) && atLast(k), C = getC(k); if (!t || C.champ) return ''; const evs = pauEvs(k, e => e.phase !== 'g' && e.stage === C.ko.length - 1), nx = evs[t.l1 ? 1 : 0] || evs[0], sd = (id, i) => `<div class="art">${atC(id, 88)}<b>${nwe(tn(id))}</b>${t.l1 ? `<small class="ag">(${t.l1[i]})</small>` : ''}</div>`;
  return atBox(k, 'pau-k arfin', `<div class="arh pau-c">${pauWm(32)}${pauPill('Final')}</div>${nx ? `<p class="pau-d g">${pauDt(nx)}</p>` : ''}<div class="arm">${sd(t.h, 0)}<div class="arc">${arCupSvg('pau', 150)}</div>${sd(t.a, 1)}</div>${evs.length > 1 ? `<div class="pau-i"><p><b>Ida</b>${gsDate(evs[0].date)} • ${nwe(T(t.h).arena || '')}</p><p><b>Volta</b>${gsDate(evs[1].date)} • ${nwe(T(t.a).arena || '')}</p></div>` : ''}${t.l1 ? '<p class="ars">Entre parênteses, o placar do jogo de ida.</p>' : ''}`).replace(pauFootRe, '');
}
// ordem da aba Artes: o mata-mata vem primeiro porque só existe depois da fase de classificação
const AT_P = [['duelo', 'Final', pauFinal], ['fase', 'Mata-mata', pauFase], ['chave', 'Chaveamento', atChv], ['rod', 'Próxima rodada', pauRod], ['tab', 'Classificação', pauTab], ['giro', 'Resultados', pauGiro, 1], ['adv', 'Adversários', pauAdv], ['todos', 'Confrontos', pauAll], ['part', 'Participantes', pauPart], ['camp', 'Campanhas', atCamp], ['esc', 'Escalações', atEsc], ['fim', 'Placar da final', atFim], ['fins', 'Todas as finais', atFinais]];

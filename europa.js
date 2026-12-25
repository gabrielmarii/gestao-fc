/* Gestão FC: identidade da UEFA Europa League (chave 'uel').
   Marca, cartaz do próximo jogo e as artes próprias da competição. O que é igual à Champions (dados, tabela, seleção, números) vem de champions.js com k = 'uel' e muda só de cor e letra no CSS.
   Letra dos títulos: derivada da Patua One (SIL Open Font License 1.1), estreitada e engrossada, só com maiúsculas, em fonte-europa.woff2.
   arte-europa.webp (faixa do próximo jogo) e poster-europa.webp (final e campeão) seguem a opção Escudos e logos oficiais; sem ela, valem as linhas desenhadas. */
'use strict';
// ===================== marca e fundos =====================
const uelMk = s => `<svg class="uc-bl" width="${s}" height="${s}" viewBox="146 585 430 440" aria-hidden="true"><path d="M271 681L197 749V905L275 977M454 681L527 749V905L451 977" fill="none" style="stroke:var(--rg,#ff6900)" stroke-width="35" stroke-linejoin="miter"/>${ofOn() ? '<path fill="#fff" d="M291 632L283 662 337 860 305 957H417L388 858 447 628 402 598 354 884zM308 614L383 598 350 798zM298 973H424L434 1010H287z"/>' : `<path fill="#fff" d="${arStar(362, 832, 120)}"/>`}</svg>`;
// linhas de luz em zigue-zague: n linhas, cada uma deslocada da anterior; f(i) devolve o caminho
const uelLn = (n, f, w, c) => Array.from({ length: n }, (_, i) => { const d = f(i), q = w * (1 - i / n * .75); return `<path d="${d}" stroke="${c}" stroke-opacity=".22" stroke-width="${(q * 3.4).toFixed(1)}"/><path d="${d}" stroke="${c}" stroke-width="${q.toFixed(1)}" stroke-opacity="${(1 - i / n * .55).toFixed(2)}"/>`; }).join('');
function uelBg() {   // fundo da família 'uel' em arOf (caixa de 400 x 500): preto, brilho vermelho e as linhas
  return ['<radialGradient id="b" cx=".5" cy="1.02" r=".8"><stop offset="0" stop-color="#8a1c00"/><stop offset=".45" stop-color="#2c0600"/><stop offset="1" stop-color="#050303"/></radialGradient><linearGradient id="a" gradientUnits="userSpaceOnUse" x1="0" x2="400" y1="0" y2="0"><stop offset="0" stop-color="#ff3d00"/><stop offset=".5" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ff5200"/></linearGradient>',
    `<path fill="url(#b)" d="M0 0h400v500H0z"/><g fill="none" stroke-linejoin="miter">${uelLn(9, i => `M${-34 + i * 17} 514L${8 + i * 13} ${318 + i * 20} ${74 + i * 9} 514`, 5, 'url(#a)')}${uelLn(9, i => `M${440 - i * 15} ${262 + i * 14}L${322 - i * 6} 514 ${392 - i * 4} ${372 + i * 10} 440 ${470 + i * 5}`, 4.6, 'url(#a)')}${uelLn(6, i => `M${262 + i * 21} -10L410 ${120 - i * 20}`, 3.6, 'url(#a)')}${uelLn(5, i => `M-10 ${96 - i * 17}L${82 - i * 15} -10`, 3, 'url(#a)')}</g>`];
}
const uelFx = c => `<div class="eu-fx ${c || ''}" aria-hidden="true"></div>`;   // tarja de riscos laranja
const uelHead = (nm, t, sub) => `<div class="arh uc-h">${uelMk(nm ? 50 : 42)}<h2>${nwe(t)}</h2>${sub ? `<p>${nwe(String(sub).replace(/^UEFA Europa League( •)? /, nm ? '$&' : ''))}</p>` : ''}</div>`;
const uelImg = f => ofOn() ? `<img class="eu-im" src="${f}" alt="">` : '';
const uelAp = { Playoffs: 'Times no mata-mata', 'Oitavas de Final': 'Times nas oitavas', 'Quartas de Final': 'Times nas quartas', Semifinal: 'Times na semifinal' };

// ===================== cartaz do próximo jogo (o mesmo contrato de uclNext) =====================
function uelNext(nm, ev, o) {
  const sd = (id, i) => `<div class="art">${uclCx(id, 74)}<b>${nwe(uclNm(id))}</b>${o.l ? `<small class="ag">${o.l[i]} na ida</small>` : o.sub(T(id))}</div>`;
  return arBox('uel', 'uc-n eu-n' + (o.fin ? ' arfin' : ''), `${uelHead(1, o.ph, [uclNome('uel'), o.leg].filter(Boolean).join(' • '))}<div class="arm">${sd(nm.h, 0)}<div class="eu-t"><small>${pauWd(ev.date, 1)}</small><b>${uclHr(ev)}</b><small class="d">${gsDate(ev.date)}</small></div>${sd(nm.a, 1)}</div>${o.tag ? `<div class="uc-g">${nwe(o.tag)}</div>` : ''}${o.st ? `<p class="ars">${nwe(o.st)}</p>` : ''}<div class="eu-k${ofOn() ? '' : ' sf'}">${uelImg('arte-europa.webp') || arCupSvg('uel', 130)}<p>${nwe(o.loc)}</p></div>`);
}

// ===================== final e campeão: cartaz com a taça =====================
const uelPoster = (cls, h) => atBox('uel', 'eu-po ' + cls, `${uelImg('poster-europa.webp') || `<div class="eu-cp">${arCupSvg('uel', 250)}</div>`}<div class="in">${h}</div>`);
function uelFinal() {
  const C = uclC('uel'), t = C && atLast('uel'); if (!t || C.champ) return ''; const ev = G.cal.find(e => e.type === 'x' && e.k === 'uel' && e.phase !== 'g' && e.stage === C.ko.length - 1), sd = id => `<div>${atC(id, 84)}<b>${nwe(uclNm(id))}</b></div>`;
  return uelPoster('fi', `${uelHead(0, 'A final', uclNome('uel'))}<div class="du">${sd(t.h)}${sd(t.a)}</div><div class="ft">${ev ? `<b>${pauWd(ev.date, 1)}, ${gsDate(ev.date)}, ${uclHr(ev)}</b>` : ''}<span>${nwe(C.venue || '')}</span></div>`);
}
function uelCampeao() {
  const h = atHist('uel'), x = h[h.length - 1]; if (!x) return ''; const n = h.filter(q => q.champ === x.champ).length, f = x.f;
  return uelPoster('ca', `${uelHead(0, 'Campeão', 'Europa League ' + x.y)}<div class="ft">${atC(x.champ, 96)}<strong>${nwe(tn(x.champ))}</strong>${f && f.hg != null && T(f.h) && T(f.a) ? `<b>${nwe(uclNm(f.h))} ${f.hg}-${f.ag} ${nwe(uclNm(f.a))}${f.p ? `, ${f.p.join('-')} nos pênaltis` : ''}</b>` : ''}<span>${atPl(n, 'título')} neste save</span></div>`);
}

// ===================== fase de liga =====================
function uelClubes() {
  const C = uclC('uel'); if (!C || C.stage !== 'g') return ''; const l = C.groups[0].slice().sort((a, b) => (b === G.me) - (a === G.me) || tn(a).localeCompare(tn(b), 'pt-BR'));
  return atBox('uel', 'eu-cb', `${uclCab('uel', `Os ${l.length} clubes`, uclNome('uel'))}<div class="g">${l.map(id => `<span class="${atMe(id)}" data-a="club" data-id="${id}" title="${nwe(tn(id))}">${atC(id, 40)}</span>`).join('')}</div>`);
}
function uelSorteio() {   // adversários de cada clube do pote, em casa e fora. groups[0] guarda os clubes na ordem dos quatro potes
  const C = uclC('uel'); if (!C || C.stage !== 'g' || C.groups[0].length !== 36) return ''; const L = C.groups[0], pt = {}, u = ui().sub; L.forEach((id, i) => { pt[id] = Math.floor(i / 9); });
  const p = u.eup != null ? u.eup : pt[G.me] || 0, fx = C.fix.flat(), cl = (id, q, ho) => { const m = fx.find(x => (ho ? x[0] === id && pt[x[1]] === q : x[1] === id && pt[x[0]] === q)), o = m && (ho ? m[1] : m[0]); return `<span class="${ho ? 'c' : 'f'}"${o ? ` title="${nwe(tn(o))}, ${ho ? 'em casa' : 'fora'}"` : ''}>${o ? `${atC(o, 20)}<small>${nwe(T(o).short)}</small>` : ''}</span>`; }, Q = [0, 1, 2, 3];
  return atBox('uel', 'eu-so', `${uelMk(38)}<h2>Sorteio da fase de liga</h2><div class="pb2" role="group" aria-label="Pote">${Q.map(q => `<button class="${q === p ? 'on' : ''}" data-a="eupot" data-p="${q}" aria-pressed="${q === p}">Pote ${q + 1}</button>`).join('')}</div><div class="t"><i></i>${Q.map(q => `<em class="p${q}">Pote ${q + 1}</em>`).join('')}<i></i>${Q.map(() => '<b>Casa</b><b>Fora</b>').join('')}${L.slice(p * 9, p * 9 + 9).map(id => `<strong class="${atMe(id)}" title="${nwe(tn(id))}">${atC(id, 24)}<small>${nwe(T(id).short)}</small></strong>${Q.map(q => cl(id, q, 1) + cl(id, q, 0)).join('')}`).join('')}</div>`);
}

// ===================== o seu último jogo =====================
function uelMeu() {
  const m = uclUlt('uel'); if (!m) return ''; const gs = (m.gs || []).slice().sort((a, b) => a[2] - b[2]), cnt = {}; gs.filter(g => g[0] === G.me).forEach(g => { cnt[g[1]] = (cnt[g[1]] || 0) + 1; });
  const hero = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || (arStars(G.me)[0] || {}).name || '', win = (m.h === G.me ? m.hg - m.ag : m.ag - m.hg) > 0;
  return atBox('uel', 'eu-rs', `<div class="fr"><div class="fi">${uelMk(46)}${hero ? `<img class="hr" src="${uclMan(G.me, win ? 2 : 1, uclCor('uel'))}" alt=""><p class="hn">${nwe(uclPt(hero))}</p>` : ''}<div class="pl"><h3>${nwe(m.nm)}</h3><div><span>${atC(m.h, 50)}</span><b>${m.hg}</b><b>${m.ag}</b><span>${atC(m.a, 50)}</span></div>${m.pen ? `<p>Pênaltis: ${m.pen.join(' x ')}</p>` : ''}</div><div class="atgo"><p>${uclGols(gs.filter(g => g[0] === m.h))}</p><p>${uclGols(gs.filter(g => g[0] === m.a))}</p></div></div></div>`);
}

// ===================== mata-mata =====================
function uelTimes() {   // quem segue na competição: na primeira fase do mata-mata entram também os oito que já estão nas oitavas
  const C = uclC('uel'); if (!C || C.champ || typeof C.stage !== 'number' || C.ties.length < 2) return ''; const nm = C.ko[C.stage], l = [...new Set(C.ties.flatMap(t => [t.h, t.a]).concat(C.stage === 0 && C.ent ? C.ent[1] : []))].filter(id => T(id)).sort((a, b) => (b === G.me) - (a === G.me)), out = id => { const t = C.ties.find(x => x.h === id || x.a === id); return t && t.w != null && t.w !== id; };
  return atBox('uel', 'eu-tm' + (l.length < 9 ? ' gd' : ''), `${uclCab('uel', uelAp[nm] || 'Classificados', uclNome('uel'))}<div class="g">${l.map(id => `<div class="${atMe(id)}${out(id) ? ' o' : ''}">${atC(id, l.length < 9 ? 74 : 48)}<b>${nwe(uclNm(id))}</b></div>`).join('')}</div>`);
}
function uelFase() {   // confrontos entre tarjas de riscos
  const C = uclC('uel'), L = C ? atPhs('uel').filter(x => x.ties.length > 1) : [], F = L[L.length - 1]; if (!F) return ''; const st = C.ko.indexOf(F.nm), evs = G.cal.filter(e => e.type === 'x' && e.k === 'uel' && e.phase !== 'g' && e.stage === st), big = F.ties.length < 5;
  return atBox('uel', 'eu-fa' + (big ? ' gd' : ''), `${uelFx()}<div class="b">${uclCab('uel', nwe(F.nm.replace(/ de Final$/, '')), evs.length > 1 ? `Ida ${gsDate(evs[0].date)} e volta ${gsDate(evs[1].date)}` : evs[0] ? gsDate(evs[0].date) : '')}<div class="l">${uclMeus(F.ties).map(t => { const dn = t.w != null; return uclRow(t.h, t.a, dn ? `${t.hg}-${t.ag}` : t.l1 ? `${t.l1[0]}-${t.l1[1]}` : 'x', dn ? (t.pen ? `pên. ${t.pen.join('-')}` : t.l2 ? `${t.l1.join('-')}, ${t.l2.join('-')}` : '') : t.l1 ? 'ida' : '', dn ? (t.w === t.h ? 0 : 1) : null); }).join('')}</div></div>${uelFx('d')}`);
}
function uelCaminho() {   // a chave inteira, dos playoffs à final: a metade de cima em cinza, a de baixo em laranja
  const C = uclC('uel'); if (!C || typeof C.stage !== 'number' && !C.champ || !C.order || !C.ent || !C.ent[1]) return ''; const ph = i => C.hist[i] ? C.hist[i].ties : C.stage === i ? C.ties : [], ko = ph(0), of = ph(1), qf = ph(2), sf = ph(3), fi = ph(4); if (ko.length !== 8) return '';
  const rk = contGroup(C, 0), ps = id => rk.indexOf(id) + 1, w = t => t && t.w != null ? t.w : 0, P1 = [], ln = [], X1 = [0, 26, 52, 78], W = 22, bx = (x, y, id, o, q) => P1.push(`<div class="n${id ? '' : ' v'}${id === G.me ? ' me' : ''}${o ? ' o' : ''}" style="left:${x}%;top:${y / 8 * 100}%"${id ? ` title="${nwe(tn(id))}"` : ''}>${id ? `${q ? `<i>${q}</i>` : ''}${atC(id, 17)}<b>${nwe(T(id).short)}</b>` : ''}</div>`);
  const half = sd => { P1.length = ln.length = 0; const lk = (x, ya, yb, c) => { const xm = x + W + 2; ln.push(`M${x + W} ${ya}H${xm}V${yb}H${x + W}M${xm} ${(ya + yb) / 2}H${X1[c]}`); };
    for (let s = 0; s < 4; s++) { const i = C.order[sd * 4 + s], a = ko[i], se = C.ent[1][i], t = of[sd * 4 + s], y = s * 2; bx(X1[0], y + .5, a.h, a.w && a.w !== a.h, ps(a.h)); bx(X1[0], y + 1.5, a.a, a.w && a.w !== a.a, ps(a.a)); ln.push(`M${W} ${y + .5}H${W + 2}V${y + 1.5}H${W}M${W + 2} ${y + .5}H${X1[1]}`); bx(X1[1], y + .5, w(a), w(t) && w(t) !== w(a), ''); bx(X1[1], y + 1.5, se, w(t) && w(t) !== se, ps(se)); lk(X1[1], y + .5, y + 1.5, 2); bx(X1[2], y + 1, w(t), w(qf[sd * 2 + (s >> 1)]) && w(qf[sd * 2 + (s >> 1)]) !== w(t), ''); }
    [0, 1].forEach(q => { const y = q * 4, t = qf[sd * 2 + q]; lk(X1[2], y + 1, y + 3, 3); bx(X1[3], y + 2, w(t), w(sf[sd]) && w(sf[sd]) !== w(t), ''); }); ln.push(`M${X1[3] + W / 2} 2.45V5.55`);
    return `<div class="hf h${sd}"><svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path d="${ln.join('')}" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>${P1.join('')}</div>`; };
  const f = [0, 1].map(i => w(sf[i])), ch = w(fi[0]), fb = i => `<div class="${f[i] ? '' : 'v'}${ch && f[i] !== ch ? ' o' : ''}">${f[i] ? `${atC(f[i], 46)}<b>${nwe(uclNm(f[i]))}</b>` : '<span></span><b>Finalista</b>'}</div>`, cy = String(C.venue || '').split(/[,(•]/).map(x => x.replace(')', '').trim()).filter(Boolean);
  return atBox('uel', 'eu-cm', `${uclCab('uel', `<em>Caminho até</em> ${nwe(cy[1] || cy[0] || 'a final')}`, uclNome('uel'))}<div class="tt"><span>Playoffs</span><span>Oitavas</span><span>Quartas</span><span>Semifinal</span></div>${half(0)}<div class="md">${fb(0)}<div class="arc">${arCupSvg('uel', 128)}</div>${fb(1)}</div>${half(1)}`);
}

// ===================== números e história do save =====================
function uelVet() {   // quem marcou com mais idade
  const v = uclTodos('uel'), l = Object.keys(v).filter(id => v[id][2] > 0 && v[id][4]).sort((a, b) => v[b][4] - v[a][4] || v[b][2] - v[a][2]).slice(0, 5); if (l.length < 5) return ''; const c = id => v[id][3][v[id][3].length - 1], hi = l.find(id => c(id) === G.me) || l[0];
  return atBox('uel', 'eu-ve', `${uclCab('uel', 'Goleadores veteranos', 'Os mais velhos a marcar na Europa League neste save')}<div class="w"><div class="l">${l.map(id => `<div class="${id === hi ? 'on' : ''}"><span>${uclBust(c(id), 'uel')}</span>${T(c(id)) ? atC(c(id), 22) : ''}<b>${nwe(uclPt(v[id][0]))}</b><strong>${v[id][4]}<small>anos</small></strong></div>`).join('')}</div><img src="${uclMan(c(hi), 2, uclCor('uel'))}" alt=""></div>`);
}
function uelGal() {
  const h = atHist('uel').slice(-40), y0 = h.length ? h[h.length - 1].y + 1 : G.year, n = Math.max(15, Math.ceil((h.length + 1) / 5) * 5) - h.length;
  return atBox('uel', 'eu-ga', `${uclCab('uel', 'Todos os campeões', 'Só as edições deste save')}<div class="g">${h.map(x => `<div class="${atMe(x.champ)}" title="${nwe(tn(x.champ))}"><span>${atC(x.champ, 44)}</span><b>${x.y}</b></div>`).join('')}${Array.from({ length: n }, (_, i) => `<div class="v"><span>${uelMk(38)}</span><b>${y0 + i}</b></div>`).join('')}</div>`);
}
function uelVices() {
  const h = atHist('uel').filter(x => x.vice && T(x.vice)).slice(-32); if (!h.length) return '';
  return atBox('uel', 'eu-vc', `<div class="uc-c">${uelMk(34)}<p>Todos os campeões e vices da</p><h2><em>Europa League</em></h2></div><div class="g">${h.map(x => `<div class="${atMe(x.champ, x.vice)}" title="${nwe(tn(x.champ))}, vice ${nwe(tn(x.vice))}"><small>${x.y}</small><p>${atC(x.vice, 38)}${atC(x.champ, 46)}</p></div>`).join('')}</div>`);
}
function uelSemis() {   // as semifinais de cada edição guardada; o campeão vem marcado
  const o = {}, ys = []; uclPassado('uel').filter(m => m[5] === 'Semifinal').forEach(m => { if (!o[m[0]]) { o[m[0]] = []; ys.push(m[0]); } if (!o[m[0]].some(t => t.includes(m[1])) && T(m[1]) && T(m[2])) o[m[0]].push([m[1], m[2]]); }); const l = ys.filter(y => o[y].length === 2).slice(-14).reverse(); if (!l.length) return '';
  const H = atHist('uel'), fy = y => /\//.test(y) ? parseInt(y) + 1 : +y, now = uclC('uel'), ch = y => (H.find(x => x.y === fy(y)) || {}).champ || (String(y) === String(syr('uel')) && now ? now.champ : 0), tm = (id, c) => `<span class="${id === c ? 'c' : ''}">${atC(id, 24)}</span>`;
  return atBox('uel', 'eu-sf', `${uclCab('uel', 'Semifinais, <em>a história</em>', 'Só as edições deste save. O campeão está sublinhado')}<div class="l">${l.map(y => { const c = ch(y); return `<div class="${o[y].flat().includes(G.me) ? 'me' : ''}"><b>${y}</b><p>${o[y].map(t => `${tm(t[0], c)}<i>x</i>${tm(t[1], c)}`).join('<u></u>')}</p></div>`; }).join('')}</div><div class="arc atw">${arCupSvg('uel', 150)}</div>`);
}
Object.assign(A, { eupot(d) { ui().sub.eup = +d.p; render(); } });
// ordem da aba Artes: decisão primeiro, depois a fase de liga, o seu clube, os números e a história
const AT_UEL = [['duelo', 'Final', uelFinal], ['prox', 'Próximo jogo', uclDuelo], ['fase', 'Mata-mata', uelFase], ['cam', 'Caminho', uelCaminho], ['tms', 'Classificados', uelTimes], ['rod', 'Próxima rodada', uclRod], ['tab', 'Classificação', uclTab], ['giro', 'Resultados', uclRes, 1], ['meu', 'Seu resultado', uelMeu], ['como', 'Como foi', uclComo], ['xi', 'Seleção da rodada', uclXI], ['cra', 'Craque da rodada', uclCraque], ['sor', 'Sorteio', uelSorteio], ['clb', 'Clubes', uelClubes], ['art', 'Artilheiros', uclArt], ['gole', 'Goleadas', uclGole], ['camp', 'Campanhas', atCamp], ['esc', 'Escalações', atEsc], ['fim', 'Placar da final', atFim], ['patch', 'Atual campeão', uelCampeao], ['tres', 'Últimos campeões', uclTres], ['gal', 'Campeões', uelGal], ['vic', 'Campeões e vices', uelVices], ['sem', 'Semifinais', uelSemis], ['hart', 'Maiores artilheiros', uclHArt], ['vet', 'Veteranos', uelVet], ['hjg', 'Mais jogos', uclHJg], ['vira', 'Viradas', uclViradas], ['contra', 'Seu clube', uclContra], ['fins', 'Todas as finais', atFinais]];

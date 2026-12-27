/* Gestão FC: identidade da UEFA Conference League (chave 'uecl').
   Marca, cartaz do próximo jogo e as artes próprias da competição. O que é igual à Champions e à Europa League (dados, tabela, seleção, números, galerias) vem de champions.js e europa.js com k = 'uecl' e muda só de cor e letra no CSS.
   Letras: títulos em linhas (família CSS 'Linhas'), derivada da Monoton, e nomes e números ('Verde'), derivada da Montserrat ExtraBold. As duas são SIL Open Font License 1.1, estreitadas e só com maiúsculas, em fonte-conference-2.woff2 e fonte-conference.woff2.
   arte-conference.webp (a taça com as linhas de luz) segue a opção Escudos e logos oficiais; sem ela, valem a taça desenhada e o fundo de linhas. */
'use strict';
// ===================== marca e fundos =====================
const UEC_TACA = Array.from({ length: 5 }, (_, i) => { const a = 29 + i * 8.7, w = 41.5 + i * 3.6, b = 37 + i * 5.4; return `M${a} 8h7.2Q${(w + 3.2).toFixed(1)} 44 ${(w + 2.6).toFixed(1)} 62L${(b + 4.4).toFixed(1)} 82H${b.toFixed(1)}L${w.toFixed(1)} 62Q${(w - .4).toFixed(1)} 44 ${a} 8z`; }).join('') + 'M35 85h30l2 9H33z';
const uecMk = s => `<svg class="uc-bl" width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><path d="M27 15A44 44 0 0 0 27 87M73 15A44 44 0 0 1 73 87" fill="none" style="stroke:var(--rg,#00be14)" stroke-width="8"/><path fill="#fff" d="${ofOn() ? UEC_TACA : arStar(50, 52, 34)}"/></svg>`;
// fitas de luz: n linhas que vão da curva A à curva B (listas de pontos de um caminho C)
function uecFita(n, A0, B0, w0, w1, c, op) {
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), p = A0.map((v, j) => (v + (B0[j] - v) * t).toFixed(1)); return `<path d="M${p[0]} ${p[1]}C${p.slice(2, 8).join(' ')}${p.length > 8 ? 'S' + p.slice(8).join(' ') : ''}" stroke="${c}" stroke-width="${(w0 + (w1 - w0) * t).toFixed(1)}" stroke-opacity="${((op || 1) * (.35 + .65 * t)).toFixed(2)}"/>`; }).join('');
}
function uecBg() {   // fundo da família 'uecl' em arOf (caixa de 400 x 500): preto-esverdeado e as ondas nos cantos
  return ['<radialGradient id="b" cx=".5" cy="1.05" r=".85"><stop offset="0" stop-color="#00643c"/><stop offset=".45" stop-color="#002a1a"/><stop offset="1" stop-color="#000a07"/></radialGradient><linearGradient id="a" gradientUnits="userSpaceOnUse" x1="0" x2="400" y1="0" y2="0"><stop offset="0" stop-color="#00d43a"/><stop offset=".5" stop-color="#00ffa8"/><stop offset="1" stop-color="#12e02a"/></linearGradient>',
    `<path fill="url(#b)" d="M0 0h400v500H0z"/><g fill="none">${uecFita(11, [-20, 300, 60, 330, 30, 470, 130, 520], [-20, 420, 10, 440, 40, 480, 60, 520], 1, 4.6, 'url(#a)')}${uecFita(12, [420, 250, 330, 330, 370, 430, 250, 520], [420, 400, 390, 420, 360, 470, 345, 520], 1, 4.8, 'url(#a)')}${uecFita(9, [250, -20, 300, 60, 360, 40, 420, 130], [350, -20, 365, 10, 390, 20, 420, 40], .8, 3.4, 'url(#a)', .8)}${uecFita(7, [-20, 110, 40, 90, 70, 50, 90, -20], [-20, 40, 5, 30, 20, 15, 30, -20], .8, 2.8, 'url(#a)', .7)}</g>`];
}
const uecUrl = s => "url('data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
let _uecC = '';
function uecCidade() {   // retalhos em verde e preto com desenhos de cidade e de campo, para a final e o campeão
  if (_uecC) return _uecC; const V = '#00c41c', P = '#020d09', r = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const T0 = [   // cada retalho tem 100 x 100: a é a cor do fundo, b a do desenho
    (a, b) => r(4, i => `<path fill="${b}" d="M${4 + i * 24} 100V62a10 10 0 0 1 20 0v38z"/>`) + `<path fill="${b}" d="M0 34h100v8H0zM0 22h100v5H0z"/>` + r(9, i => `<path fill="${b}" d="M${3 + i * 11} 4h6v13h-6z"/>`),   // arcada
    (a, b) => `<g fill="none" stroke="${b}">${r(9, i => `<circle cx="0" cy="100" r="${14 + i * 13}" stroke-width="${7 - i * .5}"/>`)}</g>`,   // arcos
    (a, b) => `<g fill="none" stroke="${b}" stroke-width="4"><path d="M-10 110L110-10"/><circle cx="50" cy="50" r="31"/></g><circle cx="50" cy="50" r="6" fill="${b}"/>`,   // meio de campo
    (a, b) => `<g fill="none" stroke="${b}" stroke-width="6">${r(9, i => `<path d="M-5 ${-10 + i * 14}Q30 ${-26 + i * 14} 55 ${2 + i * 14}T105 ${-6 + i * 14}"/>`)}</g>`,   // ondas
    (a, b) => `<path fill="${b}" d="M48 6h4v12h-4zM22 50Q24 18 50 18T78 50zM14 54h72v6H14zM18 64h64v36H18z"/>${r(5, i => `<path fill="${a}" d="M${23 + i * 11.500} 100V78a4 4 0 0 1 8 0v22z"/>`)}`,   // cúpula
    (a, b) => `<g stroke="${b}" stroke-width="5">${r(9, i => `<path d="M${-60 + i * 22} 100L${20 + i * 22} 0M${-40 + i * 22} 0L${20 + i * 22} 100"/>`)}</g>`,   // treliça
    (a, b) => r(7, i => `<path fill="${b}" d="M0 ${4 + i * 14}L100 ${-14 + i * 17}v8L0 ${11 + i * 14}z"/>`),   // arquibancada
    (a, b) => `<path fill="${b}" d="M12 100V46L30 20l18 26v54zM52 100V60h36v40z"/>${r(3, i => r(2, j => `<path fill="${a}" d="M${20 + j * 13} ${54 + i * 15}h7v9h-7z"/>`))}${r(3, i => `<path fill="${a}" d="M${57 + i * 10} 68h6v32h-6z"/>`)}<path fill="${b}" d="M28 6h4v16h-4zM50 50h40l-20-16z"/>`,   // torre
    (a, b) => `<circle cx="50" cy="50" r="38" fill="${b}"/><path fill="${a}" d="M50 32l17 12-6 20H39l-6-20z"/><path stroke="${a}" stroke-width="4" d="M50 32V10M67 44l21-7M61 64l13 19M39 64L26 83M33 44l-21-7"/>`   // bola
  ];
  const M = [[1, 7, 3, 0], [4, 2, 6, 8], [6, 5, 1, 4], [0, 3, 7, 2], [8, 1, 5, 3]]; let s = '';
  M.forEach((l, y) => l.forEach((t, x) => { const d = (x + y) % 2, a = d ? P : V, b = d ? V : P, rot = [1, 3, 5, 6].includes(t) ? ((x * 3 + y) % 4) * 90 : 0; s += `<svg x="${x * 100}" y="${y * 100}" width="100.500" height="100.500" viewBox="0 0 100 100"><path fill="${a}" d="M0 0h100v100H0z"/><g transform="rotate(${rot} 50 50)">${T0[t](a, b)}</g></svg>`; }));
  s += `<g fill="none" stroke="${P}" stroke-width="9"><path d="M-10 214Q120 150 190 214T410 186M104-10Q60 150 118 260T80 510M300-10Q352 120 296 260T330 510M-10 402Q110 360 210 406T410 388"/></g>`;
  return (_uecC = uecUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">${s}</svg>`));
}
const uecNome = () => 'Conference League ' + syr('uecl');
const uecHead = (nm, t, sub) => `<div class="arh uc-h">${uecMk(nm ? 50 : 42)}<h2>${nwe(t)}</h2>${sub ? `<p>${nwe(String(sub).replace(/^UEFA Conference League( •)? /, nm ? '$&' : ''))}</p>` : ''}</div>`;
const uecArte = h => ofOn() ? '<img class="cf-im" src="arte-conference.webp" alt="">' : `<div class="cf-cp">${arCupSvg('uecl', h)}</div>`;
const uecCid = v => { const p = String(v || '').split(/[,(•]/).map(x => x.replace(')', '').trim()).filter(Boolean); return p[1] || p[0] || ''; };   // cidade da final
const uecFev = () => { const C = uclC('uecl'); return C && G.cal.find(e => e.type === 'x' && e.k === 'uecl' && e.phase !== 'g' && e.stage === C.ko.length - 1); };

// ===================== cartaz do próximo jogo (o mesmo contrato de uclNext) =====================
function uecNext(nm, ev, o) {
  const sd = (id, i) => `<div class="art">${atC(id, 88)}<b>${nwe(uclNm(id))}</b>${o.l ? `<small class="ag">${o.l[i]} na ida</small>` : o.sub(T(id))}</div>`;
  return arBox('uecl', 'uc-n cf-n' + (o.fin ? ' arfin' : ''), `${uecHead(1, o.ph, [uclNome('uecl'), o.leg].filter(Boolean).join(' • '))}<div class="arm">${sd(nm.h, 0)}<div class="cf-t"><i>vs</i><b>${uclHr(ev)}</b><small>${pauWd(ev.date, 1)}</small><small>${gsDate(ev.date)}</small></div>${sd(nm.a, 1)}</div>${o.tag ? `<div class="uc-g">${nwe(o.tag)}</div>` : ''}${o.st ? `<p class="ars">${nwe(o.st)}</p>` : ''}<div class="cf-k${ofOn() ? '' : ' sf'}">${uecArte(140)}<p>${nwe(o.loc)}</p></div>`, o.fin ? `--cid:${uecCidade()};` : '');
}

// ===================== final e campeão =====================
function uecFinal() {   // programa oficial: a cidade em retalhos e a coluna escura com o jogo
  const C = uclC('uecl'), t = C && atLast('uecl'); if (!t || C.champ) return ''; const ev = uecFev();
  return atBox('uecl', 'cf-pr', `<div class="cl"><div>${uecMk(46)}<p>Conference<br>League</p><h2>${nwe(uecCid(C.venue) || 'A final')}</h2><em>Final ${ev ? ev.date.slice(0, 4) : G.year}</em></div><div class="dl">${atC(t.h, 78)}<b>${nwe(uclNm(t.h))}</b><i>v</i><b>${nwe(uclNm(t.a))}</b>${atC(t.a, 78)}</div><div class="fo">${ev ? `<span>${gsDate(ev.date)}</span><span>${uclHr(ev)}</span>` : ''}<span>${nwe(String(C.venue || '').split(' (')[0])}</span></div></div>`, `--cid:${uecCidade()};`);
}
function uecCampeao() {
  const h = atHist('uecl'), x = h[h.length - 1]; if (!x) return ''; const n = h.filter(q => q.champ === x.champ).length, f = x.f;
  return atBox('uecl', 'cf-ca', `<div class="tc">${uecArte(250)}</div><div class="in"><div class="mk">${uecMk(46)}</div><div class="cr">${atC(x.champ, 104)}</div><div class="nm"><h2>Campeão</h2><strong>${nwe(tn(x.champ))}</strong><em>Conference League ${x.y}</em></div><p>${f && f.hg != null && T(f.h) && T(f.a) ? `${nwe(uclNm(f.h))} ${f.hg}-${f.ag} ${nwe(uclNm(f.a))}${f.p ? `, ${f.p.join('-')} nos pênaltis` : ''}<br>` : ''}${atPl(n, 'título')} neste save</p></div>`, `--cid:${uecCidade()};`);
}

// ===================== fase de liga =====================
function uecClubes() {   // os 36 classificados na moldura verde
  const C = uclC('uecl'); if (!C || C.stage !== 'g') return ''; const l = C.groups[0].slice().sort((a, b) => (b === G.me) - (a === G.me) || tn(a).localeCompare(tn(b), 'pt-BR'));
  return atBox('uecl', 'cf-cb', `${uclCab('uecl', 'Classificados', `Os ${l.length} clubes da ${uecNome()}`)}<div class="g">${l.map(id => `<span class="${atMe(id)}" data-a="club" data-id="${id}" title="${nwe(tn(id))}">${atC(id, 40)}</span>`).join('')}</div>`);
}
const UEC_PS = { ENG: 'Inglaterra', ESP: 'Espanha', ITA: 'Itália', GER: 'Alemanha', FRA: 'França', POR: 'Portugal', NED: 'Holanda', BEL: 'Bélgica', TUR: 'Turquia', SCO: 'Escócia', AUT: 'Áustria', GRE: 'Grécia', UKR: 'Ucrânia', CZE: 'Tchéquia', DEN: 'Dinamarca', NOR: 'Noruega', SWE: 'Suécia', SUI: 'Suíça', CRO: 'Croácia', SRB: 'Sérvia', POL: 'Polônia', HUN: 'Hungria', ROU: 'Romênia', BUL: 'Bulgária', ISR: 'Israel', CYP: 'Chipre', KAZ: 'Cazaquistão', AZE: 'Azerbaijão', SVK: 'Eslováquia', SVN: 'Eslovênia', IRL: 'Irlanda' };
function uecPaises() {   // todos os participantes com a bandeira do país, agrupados
  const C = uclC('uecl'); if (!C || !C.groups[0]) return ''; const o = {}; C.groups[0].forEach(id => { const c = (locOf(T(id)) || {}).cc; (o[c] = o[c] || []).push(id); }); const cs = Object.keys(o).sort((a, b) => o[b].length - o[a].length || (UEC_PS[a] || a || '').localeCompare(UEC_PS[b] || b || '', 'pt-BR'));
  return atBox('uecl', 'cf-ps', `<div class="cb">${uecMk(48)}<div><h2>${UCL_CN.uecl}</h2><strong>${syr('uecl')}</strong><p>Todos os participantes</p></div>${arCupSvg('uecl', 84)}</div><div class="g">${cs.flatMap(c => o[c].map(id => `<span class="${atMe(id)}" title="${nwe(UEC_PS[c] || '')}">${flag(UEC_PS[c] || c, 12)}<b>${nwe(uclNm(id))}</b></span>`)).join('')}</div>`);
}
function uecSorteio() {   // o adversário de cada clube em cada um dos seis potes. groups[0] guarda os clubes na ordem dos potes
  const C = uclC('uecl'); if (!C || C.stage !== 'g' || C.groups[0].length !== 36) return ''; const L = C.groups[0], pt = {}, u = ui().sub; L.forEach((id, i) => { pt[id] = Math.floor(i / 6); });
  const p = u.cop != null ? u.cop : pt[G.me] || 0, fx = C.fix.flat(), Q = [0, 1, 2, 3, 4, 5], cl = (id, q) => { const m = fx.find(x => x[0] === id && pt[x[1]] === q || x[1] === id && pt[x[0]] === q); if (!m) return '<span></span>'; const c = m[0] === id, v = c ? m[1] : m[0]; return `<span class="${c ? 'c' : 'f'}" title="${nwe(tn(v))}, ${c ? 'em casa' : 'fora'}">${atC(v, 26)}<small>${nwe(T(v).short)}</small></span>`; };
  return atBox('uecl', 'cf-so', `<div class="cb">${uecMk(48)}<h2>Sorteio da fase de liga</h2></div><div class="pb2" role="group" aria-label="Pote">${Q.map(q => `<button class="${q === p ? 'on' : ''}" data-a="copot" data-p="${q}" aria-pressed="${q === p}">Pote ${q + 1}</button>`).join('')}</div><div class="t"><i></i><u>Adversários</u><em>Pote ${p + 1}</em>${Q.map(q => `<em class="p${q}">Pote ${q + 1}</em>`).join('')}${L.slice(p * 6, p * 6 + 6).map(id => `<strong class="${atMe(id)}" title="${nwe(tn(id))}">${atC(id, 28)}<small>${nwe(T(id).short)}</small></strong>${Q.map(q => cl(id, q)).join('')}`).join('')}</div><p class="lgd"><span><i></i>Casa</span><span><i class="f"></i>Fora</span></p>`);
}

// ===================== mata-mata =====================
const UEC_FS = { 'Oitavas de Final': 'Oitavas de <em>final</em>', 'Quartas de Final': 'Quartas de <em>final</em>', Playoffs: 'Play<em>offs</em>', Semifinal: 'Semi<em>final</em>' };
function uecFase() {   // escudos frente a frente, com a taça embaixo
  const C = uclC('uecl'), L = C ? atPhs('uecl').filter(x => x.ties.length > 1) : [], F = L[L.length - 1]; if (!F) return ''; const st = C.ko.indexOf(F.nm), evs = G.cal.filter(e => e.type === 'x' && e.k === 'uecl' && e.phase !== 'g' && e.stage === st), big = F.ties.length < 5;
  const tm = (id, t) => `<span class="${id === G.me ? 'me' : ''}${t.w != null && t.w !== id ? ' o' : ''}" title="${nwe(tn(id))}">${atC(id, big ? 50 : 38)}<small>${nwe(big ? uclNm(id) : T(id).short)}</small></span>`, mid = t => t.w != null ? `<b>${t.hg}-${t.ag}${t.pen ? `<small>pên. ${t.pen.join('-')}</small>` : ''}</b>` : t.l1 ? `<b>${t.l1[0]}-${t.l1[1]}<small>ida</small></b>` : '<i>vs</i>';
  return atBox('uecl', 'cf-fa' + (big ? ' gd' : ''), `<div class="uc-c">${uecMk(42)}<h2>${UEC_FS[F.nm] || nwe(F.nm)}</h2><p>${evs.length > 1 ? `Ida ${gsDate(evs[0].date)} e volta ${gsDate(evs[1].date)}` : evs[0] ? gsDate(evs[0].date) : uecNome()}</p></div><div class="g">${F.ties.map(t => `<div>${tm(t.h, t)}${mid(t)}${tm(t.a, t)}</div>`).join('')}</div><div class="cf-k${ofOn() ? '' : ' sf'}">${uecArte(150)}</div>`);
}
function uecCaminho() {   // a chave das oitavas à final, com a taça no meio; antes das oitavas, os lugares dos playoffs ficam à espera
  const C = uclC('uecl'); if (!C || typeof C.stage !== 'number' && !C.champ || !C.order || !C.ent || !C.ent[1]) return ''; const ph = i => C.hist[i] ? C.hist[i].ties : C.stage === i ? C.ties : [], ko = ph(0), of = ph(1), qf = ph(2), sf = ph(3), fi = ph(4); if (ko.length !== 8) return '';
  const w = t => t && t.w != null ? t.w : 0, N = [], L = [[], []], X1 = [6.5, 19, 31.500, 37], nd = (sd, c, y, id, win, z) => { const x = sd ? 100 - X1[c] : X1[c]; N.push(`<span class="${id ? '' : 'v'}${id === G.me ? ' me' : ''}${id && win && win !== id ? ' o' : ''}${c === 3 ? ' fi' : ''}" style="left:${x}%;top:${y / 8 * 100}%"${id ? ` title="${nwe(tn(id))}"` : ''}>${id ? atC(id, z) : ''}</span>`); };
  const ln = (sd, c, y, y2, on) => { const f = x => sd ? 100 - x : x, m = f((X1[c] + X1[c + 1]) / 2); L[on ? 1 : 0].push(`M${f(X1[c])} ${y}H${c === 2 ? f(X1[3]) : m}V${y2}H${f(X1[c + 1])}`); };
  [0, 1].forEach(sd => {
    for (let s = 0; s < 4; s++) { const i = C.order[sd * 4 + s], a = w(ko[i]), se = C.ent[1][i], v = w(of[sd * 4 + s]), q = w(qf[sd * 2 + (s >> 1)]), y = s * 2; nd(sd, 0, y + .5, a, v, 30); nd(sd, 0, y + 1.5, se, v, 30); ln(sd, 0, y + .5, y + 1, v && v === a); ln(sd, 0, y + 1.5, y + 1, v && v === se); nd(sd, 1, y + 1, v, q, 32); ln(sd, 1, y + 1, (s >> 1) * 4 + 2, q && q === v); }
    [0, 1].forEach(q => { const v = w(qf[sd * 2 + q]), f = w(sf[sd]); nd(sd, 2, q * 4 + 2, v, f, 34); ln(sd, 2, q * 4 + 2, 4, f && f === v); }); nd(sd, 3, 4, w(sf[sd]), w(fi[0]), 44);
  });
  const nm = C.champ ? 'Campeão: ' + tn(C.champ) : C.ko[C.stage]; const pt = (l, c) => `<path class="${c}" d="${l.join('')}" fill="none" vector-effect="non-scaling-stroke"/>`;
  return atBox('uecl', 'cf-cm', `<div class="k">${arCupSvg('uecl', 330)}<svg class="lnk" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">${pt(L[0], 'n')}${pt(L[1], 'y')}</svg>${N.join('')}</div><div class="ft">${uecMk(58)}<div><h2>${UCL_CN.uecl}</h2><strong>${nwe(nm)}</strong><p>${nwe('Final em ' + uecCid(C.venue))}</p></div></div>`);
}
function uecTimes() {   // quem segue na competição: na primeira fase do mata-mata entram também os oito que já estão nas oitavas
  const C = uclC('uecl'); if (!C || C.champ || typeof C.stage !== 'number' || C.ties.length < 2) return ''; const l = [...new Set(C.ties.flatMap(t => [t.h, t.a]).concat(C.stage === 0 && C.ent ? C.ent[1] : []))].filter(id => T(id)).sort((a, b) => (b === G.me) - (a === G.me)), out = id => { const t = C.ties.find(x => x.h === id || x.a === id); return t && t.w != null && t.w !== id; };
  return atBox('uecl', 'cf-cb cf-tm', `${uclCab('uecl', 'Classificados', (uelAp[C.ko[C.stage]] || '').replace('Times', 'Clubes'))}<div class="g">${l.map(id => `<span class="${atMe(id)}${out(id) ? ' o' : ''}" data-a="club" data-id="${id}">${atC(id, l.length < 9 ? 58 : 42)}<b>${nwe(uclNm(id))}</b></span>`).join('')}</div>`);
}
Object.assign(A, { copot(d) { ui().sub.cop = +d.p; render(); } });
// ordem da aba Artes: decisão primeiro, depois a fase de liga, o seu clube, os números e a história
const AT_UEC = [['duelo', 'Final', uecFinal], ['prox', 'Próximo jogo', uclDuelo], ['fase', 'Mata-mata', uecFase], ['cam', 'Caminho', uecCaminho], ['tms', 'Classificados', uecTimes], ['rod', 'Próxima rodada', uclRod], ['tab', 'Classificação', uclTab], ['giro', 'Resultados', uclRes, 1], ['meu', 'Seu resultado', uclMeu], ['como', 'Como foi', uclComo], ['xi', 'Seleção da rodada', uclXI], ['cra', 'Craque da rodada', uclCraque], ['sor', 'Sorteio', uecSorteio], ['clb', 'Clubes', uecClubes], ['pai', 'Participantes', uecPaises], ['art', 'Artilheiros', uclArt], ['gole', 'Goleadas', uclGole], ['camp', 'Campanhas', atCamp], ['esc', 'Escalações', atEsc], ['fim', 'Placar da final', atFim], ['patch', 'Atual campeão', uecCampeao], ['tres', 'Últimos campeões', uclTres], ['gal', 'Campeões', uelGal], ['vic', 'Campeões e vices', uelVices], ['sem', 'Semifinais', uelSemis], ['hart', 'Maiores artilheiros', uclHArt], ['vet', 'Veteranos', uelVet], ['hjg', 'Mais jogos', uclHJg], ['vira', 'Viradas', uclViradas], ['contra', 'Seu clube', uclContra], ['fins', 'Todas as finais', atFinais]];

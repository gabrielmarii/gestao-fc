/* Gestão FC: identidade do futebol das Olimpíadas (chave 'oly'; Competições › Seleções, a carreira com a Seleção e "Jogar um campeonato").
   Cada fase do torneio lembra uma edição: a fase de grupos tem as formas coloridas do Rio 2016 (olr) e o mata-mata, os azulejos de Paris 2024 (olp);
   o quadro do sorteio segue o de Tóquio 2020. A marca leva sempre o nome da edição do save (Los Angeles 2028, Brisbane 2032...).
   Tudo sai do que aconteceu no save: G.olyCur (em curso) e G.oly (encerradas). Aqui só há visual: as regras ficam em index.html (olyBuild, olyPlay).
   arte-olimpiadas.svg: paisagem do Rio em vetor • tocha-olimpica.webp e simbolo-olimpiadas.webp seguem a opção Escudos e logos oficiais.
   Letras (SIL Open Font License 1.1): Dosis em fonte-olimpiadas.woff2 (Jogos) e Righteous em fonte-olimpiadas-2.woff2 (Medalha). */
'use strict';

// ===================== cores, símbolos e medalhas =====================
const OG = { nv: '#061f66', az: '#0a6fb8', ce: '#0094dc', ro: '#f9a8cf', ou: '#d7c378', ci: '#a5ecf7', ve: '#3aab35', am: '#ffd400', la: '#ea4e12', tx: '#0d3f86' };
const OG_FL = 'M112,689c5-1,5,0,9,4c18,22,34,47,52,69c27,34,105,105,149,106c23,1,14-11,2-23c-41-36-75-92-91-144c-7-26-21-201,22-196c3,0,5,1,7,4c17,29,39,89,76,98c5,0,10,0,11-5c3-15-14-58-17-76c-14-107,4-208,64-298c13-19,25-39,41-55c10-10,29-34,44-34c6,0,10,4,11,10c3,10-1,22-2,33c-1,26,4,53,14,78c47,116,169,141,197,259c13,57,6,129-29,177c-3,4-14,21-11,26c11,18,59-40,71-18c9,18-44,92-55,108c-7,11-49,51-45,57c4,7,21-3,26-6c68-33,110-72,160-127c11-12,19-36,30-45c2-1,4-2,6-3c5,5-5,33-8,40c-19,42-53,81-85,114c-179,178-453,146-599-54c-20-26-50-65-50-99ZM549,798c-12-25-65-10-90-14c-87-12-6,88,66,41c12-8,21-12,24-27Z';
const OG_ARO = ['#0085c7', '#111111', '#df0024', '#f4c300', '#009f3d'];
const ogAros = (h, c) => `<svg class="og-ar" viewBox="0 0 66 31" height="${h}" width="${(h * 66 / 31).toFixed(0)}" fill="none" stroke-width="2.200" aria-hidden="true">${[[10.500, 10.500], [33, 10.500], [55.500, 10.500], [21.750, 20.500], [44.250, 20.500]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9.200" stroke="${c || OG_ARO[i]}"/>`).join('')}</svg>`;
const ogFogo = (h, c) => `<svg class="og-fg" viewBox="62 58 844 844" height="${h}" width="${h}" style="clip-path:circle(49.400%)" aria-hidden="true"><path fill="${c || OG.ou}" fill-rule="evenodd" d="M62 58h844v844H62z${OG_FL}"/></svg>`;   // o fogo dentro do círculo
const OG_MT = { g: ['#fff6c9', '#f6c945', '#c48a10', '#7a4f00'], s: ['#ffffff', '#cfd6de', '#8b96a4', '#46505c'], b: ['#ffe0c0', '#d08d50', '#8a4e22', '#4a2508'] };
const OG_LO = [[-33, 8, 100], [-33.500, -3, 82], [-30, -13.500, 62], [-23.500, -22.500, 44], [-14.500, -29, 24]];   // folhas de louro de um lado: x, y e giro
function ogMed(t, h, n) {   // medalha com fita. t: g, s, b • n: algarismo no meio (sem ele, o fogo)
  const id = 'ogm' + (++arN), c = OG_MT[t], lo = [1, -1].map(s => OG_LO.map(([x, y, a]) => `<ellipse cx="${x * s}" cy="${y}" rx="6.400" ry="2.500" transform="rotate(${a * s} ${x * s} ${y})"/>`).join('')).join('');
  return `<svg class="og-md" viewBox="0 0 100 150" height="${h}" width="${Math.round(h / 1.5)}" aria-hidden="true"><defs><linearGradient id="${id}" x2="1" y2="1"><stop stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs>
    <path fill="#0a6fb8" d="M12 0h26l22 52-13 17z"/><path fill="#ffd400" d="M20 0h9l24 60-5 7z"/><path fill="#3aab35" d="M88 0H62L40 52l13 17z"/><path fill="#fff" d="M80 0h-9L47 60l5 7z"/><path fill="${c[2]}" d="M42 57h16v9H42z"/>
    <g transform="translate(50 105)"><circle r="43.500" fill="${c[2]}"/><circle r="42" fill="url(#${id})"/><circle r="37" fill="none" stroke="${c[2]}" stroke-width="1.300"/><g fill="${c[2]}">${lo}</g>${n ? `<text y="14" text-anchor="middle" font-family="Medalha" font-size="40" fill="${c[3]}">${n}</text>` : `<g transform="translate(-22 -22) scale(.0521) translate(-62 -58)" fill="${c[3]}"><path d="${OG_FL}" fill-rule="evenodd"/></g>`}</g></svg>`;
}
const ogTocha = h => `<div class="og-tc" style="--h:${h}px">${`<svg class="fo" viewBox="0 0 100 130" aria-hidden="true"><path fill="#ea4e12" d="M50 128C18 128 6 104 14 80 20 62 34 56 36 34 37 22 34 12 30 2 52 10 66 28 64 50c5-4 8-10 8-18 14 16 20 36 16 56-5 26-18 40-38 40z"/><path fill="#f79a00" d="M50 128c-22 0-30-16-24-34 5-14 16-20 19-40 13 9 17 22 13 36 5-2 8-7 9-13 8 12 10 24 6 34-4 11-11 17-23 17z"/><path fill="#ffe14a" d="M50 128c-13 0-18-10-14-20 3-9 11-13 13-26 11 10 16 22 13 34-2 8-6 12-12 12z"/></svg>`}${ofOn() ? '<img src="tocha-olimpica.webp" alt="">' : '<svg class="to" viewBox="0 0 100 290" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path fill="#e9ecef" d="M0 12h100L84 290H16z"/><path fill="#d6a531" d="M0 12Q50-10 100 12 50 26 0 12z"/><path fill="#3aab35" d="M4 90q24-26 46-6t46-2l-2 22q-22 18-44 2T5 112z"/><path fill="#0c94d6" d="M9 168q22-20 42-4t41-4l-2 16q-18 16-40 2t-40 6z"/></svg>'}</div>`;

// nome da edição na marca
const ogNm = (y, host) => OLYN[y] || (host ? host + ' ' + y : 'Olimpíadas ' + y);
const ogP = () => { const O = typeof G !== 'undefined' && G && G.olyCur; return !!O && O.y === G.year && (O.ties.length > 0 || O.ko.length > 0); };   // já é mata-mata (ou a edição do ano acabou)
const ogId = () => ogP() ? 'p' : 'r';
function ogEm(h, o) {   // marca: símbolo, nome da edição e aros. o: { v: 'r' | 'p', y, host, c (letra) }
  o = o || {}; const p = o.v === 'p', nm = ogNm(o.y, o.host).split(' '), yr = nm.pop(), c = o.c || (p ? '#fff' : OG.tx), of = ofOn();
  return `<div class="og-em ${p ? 'p' : 'r'}" style="--h:${h}px;color:${c}" role="img" aria-label="${nwe(ogNm(o.y, o.host))}">${of ? p ? ogFogo((h * .46).toFixed(0)) : `<img src="simbolo-olimpiadas.webp" height="${(h * .46).toFixed(0)}" width="${(h * .58).toFixed(0)}" alt="">` : ogMed('g', (h * .5).toFixed(0))}<b>${nwe(nm.join(' '))} ${yr}</b>${of ? ogAros((h * .19).toFixed(0), c === '#fff' ? '#fff' : '') : ''}</div>`;
}

// ===================== azulejos de Paris: cada peça ocupa 1 x 1 =====================
const ogTl = (t, x, y, a, b, c) => { const R1 = (z, k) => `<path fill="${k}" d="${z}"/>`, sq = k => R1(`M0 0h1.010v1.010H0z`, k); return `<g transform="translate(${x} ${y})">${{
  q: () => sq(a) + R1('M0 1V0A1 1 0 0 1 1 1z', b), w: () => sq(a) + R1('M1 1H0A1 1 0 0 1 1 0z', b), e: () => sq(a) + R1('M0 0h1A1 1 0 0 1 0 1z', b), t: () => sq(a) + R1('M1 0V1A1 1 0 0 1 0 0z', b),
  h: () => sq(a) + R1('M0 .5a.5 .5 0 0 1 1 0z', b) + R1('M0 .5a.5 .5 0 0 0 1 0z', c || a), p: () => sq(a) + R1('M.14 1V.45a.36 .36 0 0 1 .72 0V1z', b), s: () => sq(a) + [.1, .4, .7].map(v => R1(`M0 ${v}h1.010v.17H0z`, b)).join(''),
  d: () => sq(a) + Array.from({ length: 25 }, (_, i) => `<circle cx="${(.1 + i % 5 * .2).toFixed(1)}" cy="${(.1 + (i / 5 | 0) * .2).toFixed(1)}" r=".034" fill="${b}"/>`).join(''), o: () => sq(a) + `<circle cx=".5" cy=".5" r=".5" fill="${b}"/>` + R1('M.5 0a.5 .5 0 0 1 0 1z', c || b),
  r: () => sq(a) + [1, .74, .48, .22].map((r, i) => R1(`M0 1V${(1 - r).toFixed(2)}A${r} ${r} 0 0 1 ${r} 1z`, i % 2 ? a : b)).join(''), g: () => sq(a), v: () => sq(a) + R1('M0 1L1 0V1z', b) }[t]()}</g>`; };
const ogGr = '<linearGradient id="oa" x2="0" y2="1"><stop stop-color="#0094dc"/><stop offset="1" stop-color="#f9a8cf"/></linearGradient><linearGradient id="ob" x2="1" y2="0"><stop stop-color="#0094dc"/><stop offset="1" stop-color="#0b3a8c"/></linearGradient>';
const OG_MO = ['r,nv,ro|s,oa,nv|q,oa,wh|p,ro,nv|d,wh,nv|e,ou,nv', 'q,ou,nv|g,ob|o,nv,ou,wh|d,ro,az|h,ce,nv,ro|v,wh,ou', 'd,wh,nv|t,nv,ce|g,oa|r,wh,nv|s,nv,ro|p,ou,oa', 'h,ro,wh,nv|q,nv,ou|s,ro,nv|w,ce,wh|g,ob|r,nv,ce'];
const ogK = k => ({ wh: '#ffffff', oa: 'url(#oa)', ob: 'url(#ob)' })[k] || OG[k];
const ogMos = (rows, x, y, n) => rows.map((r, j) => OG_MO[r % 4].split('|').slice(0, n || 6).map((s, i) => { const [t, ...c] = s.split(','); return ogTl(t, x + i, y + j, ...c.map(ogK)); }).join('')).join('');
const ogUrl = (vb, s, x) => "url('data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${x || ''}><defs>${ogGr}</defs>${s}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
const ogFaixaP = (rows, n) => ogUrl(`0 0 ${n || 6} ${rows.length}`, ogMos(rows, 0, 0, n), 'shape-rendering="geometricPrecision"');
const OG_ART = 'url(arte-olimpiadas.svg)';
const _ogB = {};
function ogBg(v) {   // fundo das telas: r = paisagem do Rio nas pontas, azul no meio • p = azulejos no alto, azul-marinho embaixo
  if (_ogB[v]) return _ogB[v];
  return (_ogB[v] = v === 'p' ? `linear-gradient(180deg,rgba(6,31,102,0) 0,${OG.nv} 132px),linear-gradient(90deg,${OG.nv} calc(100% - 300px),rgba(6,31,102,0) calc(100% - 90px)),${ogFaixaP([0, 1], 6)} right top/396px auto no-repeat,linear-gradient(0deg,#b06fae,#1f63b4 90px,rgba(6,31,102,0) 210px),${OG.nv}`
    : `linear-gradient(180deg,rgba(10,58,142,0) 0,rgba(10,58,142,.94) 150px,rgba(10,58,142,.96) calc(100% - 130px),rgba(10,58,142,.1)),${OG_ART} 34% -96px/820px auto no-repeat,${OG_ART} 78% calc(100% + 150px)/820px auto no-repeat,#0a3a8e`);
}
const ogFam = () => { const p = ogP(); return { cup: 'oly', fam: p ? 'olp' : 'olr', bg: ogBg(p ? 'p' : 'r'), css: p ? `--ar1:#fff;--ar2:#d3e6fb;--ara:${OG.ro};--art:linear-gradient(#fff,#fff);--ark:${OG.nv};--arb:#0b57b0;` : `--ar1:#fff;--ar2:#dbeafb;--ara:${OG.am};--art:linear-gradient(#fff,#fff);--ark:#08306f;--arb:${OG.la};` }; };   // família de arOf (arte.js)

AR_CUP.oly = [['#0a6fb8', 'M12 0h26l22 52-13 17z'], ['#ffd400', 'M20 0h9l24 60-5 7z'], ['#3aab35', 'M88 0H62L40 52l13 17z'], ['#ffffff', 'M80 0h-9L47 60l5 7z'], ['G', 'M50 61a44 44 0 1 1 0 88 44 44 0 1 1 0-88z'], ['D', 'M50 67a38 38 0 1 1 0 76 38 38 0 1 1 0-76z', 1.4], ['D', 'M32 86q-10 22 6 40M68 86q10 22-6 40', 3], ['D', 'M50 82q14 14 9 28-3 9-9 11-6-2-9-11-3-12 9-28z'], ['W', 'M22 92q5-14 18-20', 2.6]];   // medalha de ouro da barra, do campo e do pódio
const ogBarra = () => ogP() ? [`${bjR(230, `<defs>${ogGr}</defs><g transform="translate(102 0) scale(32)">${ogMos([0, 1], 0, 0, 4)}</g>`)},linear-gradient(100deg,#061f66,#0b57b0)`, '#fff', '#d3e6fb', OG.ro, OG.nv, '#2f6fc4'] : ['linear-gradient(90deg,#0a3a8e calc(100% - 230px),rgba(10,58,142,0) calc(100% - 50px)),url(arte-olimpiadas.svg) 100% 34%/360px auto no-repeat,#0a3a8e', '#fff', '#dbeafb', OG.am, '#08306f', '#2a72c8'];   // barra do botão Jogar (barra.js)

// ===================== partida ao vivo (aovivo.js) e pódio do campeão (campeao.js) =====================
const ogSo = l => l.map(([t, x, y, ...c]) => ogTl(t, x, y, ...c)).join('');   // azulejos em cor lisa: não dependem dos degradês de ogGr
Object.assign(AL_L, { jogos: ['Jogos', 800, 100, 20, 50, 0], medalha: ['Medalha', 400, 100, 17, 46, 0] });
AL_O.olp = () => ['', `<g transform="scale(40)">${ogSo([['r', 0, 0, OG.nv, OG.ro], ['q', 1, 0, OG.ce, '#ffffff'], ['o', 0, 1, OG.nv, OG.ou, '#ffffff'], ['p', 0, 2, OG.ro, OG.nv], ['s', 0, 3, OG.ce, OG.nv], ['e', 1, 3, OG.nv, OG.ro], ['h', 0, 4, OG.ou, OG.nv, '#ffffff'], ['w', 1, 4, OG.nv, OG.ce]])}</g>`];
Object.assign(AL_F, {
  olr: { l: 'jogos', bg: `radial-gradient(58% 130% at 50% 45%,#0a3a8e 52%,rgba(10,58,142,.12)),${OG_ART} 50% 46%/cover`, s: 'rgba(8,40,104,.86)', ac: OG.am, ak: '#08306f', p: ['#fff', '#0d3f86'], r: '18px 12px 20px 11px', g: ['c', '#1b7339', '#228544'], b: ['#0a3a8e', OG.am], c: 'leaf' },
  olp: { l: 'medalha', bg: 'radial-gradient(75% 110% at 50% 30%,#0b57b0,#061f66 68%)', s: 'rgba(4,20,72,.8)', ac: OG.ro, ak: OG.nv, p: ['none', '#fff'], r: '14px 14px 0 0', o: ['olp'], g: ['q', '#1a7038', '#21803f'], b: [OG.nv, OG.ro], c: 'pill' }
});
CP_S.olr = CP_S.olp = () => `<path d="M58 292V148a122 122 0 0 1 244 0v144z" fill="#0b57b0"/><path d="M84 292V150a96 96 0 0 1 192 0v142z" fill="#0094dc" opacity=".55"/><g transform="translate(4 176) scale(54)">${ogSo([['r', 0, 0, OG.nv, OG.ro], ['q', 0, 1, OG.ou, '#ffffff']])}</g><g transform="translate(302 176) scale(54)">${ogSo([['o', 0, 0, OG.nv, OG.ou, '#ffffff'], ['h', 0, 1, OG.ro, OG.nv, '#ffffff']])}</g>`;
CP_F.olr = CP_F.olp = { s: 'arco', p: [['linear-gradient(#f3e6a8,#d7c378 60%,#b59b45)', OG.nv], ['linear-gradient(#f2f5f8,#b9c3ce)', OG.nv], ['linear-gradient(#e9b27e,#b4733c)', OG.nv]], c: [OG.ro, OG.ou, '#ffffff', OG.ce], f: 'fita' };   // blocos em ouro, prata e bronze

// ===================== peças dos quadros =====================
const ogMe = (...l) => l.includes(brN()) ? ' me' : '';
const ogF = (n, w, cls) => `<span class="og-f ${cls || ''}" style="--w:${w}px" title="${nwe(n)}">${n ? flag(n, Math.round(w / 1.5)) : ''}</span>`;
const ogBox = (v, cls, h) => `<div class="at og og-${v} ${cls}">${h}</div>`;
const ogH = (t, sub) => `<div class="og-h"><h2>${nwe(t)}</h2>${sub ? `<p>${nwe(sub)}</p>` : ''}</div>`;
const ogFit = (t, w, mx) => `min(${mx}px,${(w / Math.max(1, String(t).length * .56)).toFixed(2)}cqw)`;   // letra que cabe em w% da largura do cartaz
const ogNo = (t, w, mx) => `<strong style="font-size:${ogFit(t, w, mx)}">${nwe(t)}</strong>`;
const OG_CP = '<path d="M215 85H850M215 775H850M527 85V245M527 615V775M150 50 345 245M905 50 710 245M150 805 345 612M905 805 710 612M265 175H68V680H265M800 175H987V680H800M92 305H155V557H92M963 305H895V557H963M68 225a50 50 0 0 0 50-50M987 225a50 50 0 0 1-50-50M68 630a50 50 0 0 1 50 50M987 630a50 50 0 0 0-50 50M362 268h82M610 268h82M310 322h68M676 322h68M255 376h92M706 376h94M200 430h142M712 430h142M255 484h92M706 484h94M310 538h68M676 538h68M362 592h82M610 592h82" stroke-width="18"/><circle cx="527" cy="430" r="164" stroke-width="15"/><path d="M527 270 486 288M527 270 568 288M465 318 372 390M589 318 682 390M465 318 486 288H568L589 318 568 350H486zM412 440 465 462 474 505M642 440 589 462 580 505M405 390 412 440 380 480M649 390 642 440 674 480M474 505H580M527 505V545M474 505 440 560M580 505 614 560" stroke-width="13"/><path d="M527 352 588 396 565 468H489L466 396z" fill="currentColor"/>';
const ogCampo = (h, c) => `<svg class="og-ca" viewBox="50 30 960 800" height="${h}" width="${Math.round(h * 1.2)}" fill="none" stroke="currentColor" style="color:${c}" aria-hidden="true">${OG_CP}</svg>`;

// ===================== dados =====================
const OG_D = [0, 3, 6], OG_DK = [10, 14, 17, 18], OG_PH = ['Quartas de final', 'Semifinal', 'Disputa do bronze', 'Final'];
const ogRec = y => (G.oly || []).find(w => w.y === y);
const ogUlt = () => { const h = G.oly || []; return h.length ? h.reduce((a, b) => b.y > a.y ? b : a) : null; };
function ogOf(w) { return { y: w.y, host: w.host, gr: w.groups.map(g => ({ t: g.t.map(r => ({ n: r[0], p: r[1], gd: r[2], gp: r[3], j: 3 })), res: g.j, fx: [] })), ko: w.ko, ties: [], st: 4, done: true, champ: w.champ, silver: w.silver, bronze: w.bronze, fourth: w.fourth, br: w.br }; }
function ogS() {   // a edição em cartaz: a deste ano, a última do save ou, sem nenhuma, a próxima. st: 'g', 0 a 3 (OG_PH) ou 4 (encerrada)
  const O = G.olyCur; if (O && O.y === G.year && !O.done) return { y: O.y, host: O.host, gr: O.groups, ko: O.ko, ties: O.ties, st: O.ties.length ? O.ko.length : 'g', live: true, bronze: O.bronze, fourth: O.fourth, br: O.brRes };
  const w = ogRec(G.year) || ogUlt(); if (w) return ogOf(w);
  const y = olyNext(); return { y, host: OLYH[y] || '', gr: [], ko: [], ties: [], none: 1 };
}
const ogMd = S => S.gr.length ? S.gr[0].t[0].j : 0;   // rodadas dos grupos já jogadas
const ogDt = (S, i, ko) => addDays(olyG0(S.y), (ko ? OG_DK : OG_D)[i]);
const ogDiaS = d => `${cmDw(d).toLowerCase()}, ${cmDt(d)}`;
const ogVivo = S => S.live && (S.st !== 'g' || ogMd(S) > 0 || daysTo(G.date, ogDt(S, 0)) <= 10);   // o torneio está rolando ou prestes a começar
function ogProx(S) {   // próximo jogo da sua seleção; sem ela, o principal do próximo dia
  if (!S.live) return null; const my = brN();
  if (S.st === 'g') { const md = ogMd(S); if (md > 2) return null; const gi = Math.max(0, S.gr.findIndex(g => g.t.some(r => r.n === my))), f = S.gr[gi].fx[md].find(x => x.includes(my)) || S.gr[gi].fx[md][0]; return { a: f[0], b: f[1], gi, md, d: ogDt(S, md), ph: 'Grupo ' + WWL[gi] }; }
  const t = S.ties.find(x => x.a === my || x.b === my) || S.ties[0]; return t ? { a: t.a, b: t.b, st: S.st, d: ogDt(S, S.st, 1), ph: OG_PH[S.st] } : null;
}
const ogGms = S => S.gr.flatMap((g, i) => g.res.map((m, j) => ({ m, l: 'Grupo ' + WWL[i], d: ogDt(S, Math.floor(j / 2)) }))).concat(S.ko.flatMap((r, i) => r.m.map(m => ({ m, l: OG_PH[i], d: ogDt(S, i, 1) }))));
const ogVaga = S => { const l = S.ko[0] ? S.ko[0].m.flatMap(m => [m[0], m[1]]) : S.ties.length ? S.ties.flatMap(t => [t.a, t.b]) : null; return n => !!l && l.includes(n); };   // quem passou às quartas
const ogWin = m => m[5] || cmWin(m);
const ogPen = m => m[4] ? `${m[4][0]} a ${m[4][1]} nos pênaltis` : '';

// ===================== cartaz do próximo jogo =====================
function ogCard(m, S) {
  const v = m.st == null ? 'r' : 'p', ou = m.st === 3, bz = m.st === 2, big = ou || bz, sd = (n, c) => `<div class="${c}${ogMe(n)}">${ogF(n, 104)}${ogNo(n, 40, 27)}</div>`;
  const ds = `<p class="x-d"><b>${m.md != null ? `${m.md + 1}ª rodada, ` : ''}${ogDiaS(m.d)}</b><span>${nwe(ogNm(S.y, S.host))}</span></p>`;
  if (v === 'r') return ogBox('r', 'og-n', `<div class="og-bl">${ogEm(132, { v, y: S.y, host: S.host })}<div class="x-v">${sd(m.a, 'a')}<i>x</i>${sd(m.b, 'b')}</div><h3>${m.ph}</h3>${ds}${m.md === 2 ? '<p class="x-o">Última rodada. Passam os dois primeiros e os dois melhores terceiros.</p>' : ''}</div>`);
  return ogBox('p', 'og-n' + (big ? ' big' : ''), `<div class="x-t">${ogArc(m.a, 'l')}${ogArc(m.b, 'r')}${big ? `<div class="x-m">${ogMed(ou ? 'g' : 'b', 186)}</div>` : ''}</div><div class="x-c">${ogEm(104, { v, y: S.y, host: S.host })}<h3>${ou ? 'Valendo o ouro' : bz ? 'Valendo o bronze' : m.ph}</h3><div class="x-v">${sd(m.a, 'a')}<i>x</i>${sd(m.b, 'b')}</div>${ds}<p class="x-o">${ou ? 'Quem perder fica com a prata.' : bz ? 'Quem perder termina em quarto.' : m.st === 1 ? 'Quem vencer garante medalha. Quem perder joga pelo bronze.' : 'Jogo único: quem perder está fora.'} Empate vai para os pênaltis.</p></div>`);
}
const ogArc = (n, c) => `<svg class="og-ac ${c}" viewBox="0 0 4 3" preserveAspectRatio="xMid${c === 'l' ? 'Y' : 'Y'}Mid slice" shape-rendering="geometricPrecision" aria-hidden="true"><defs>${ogGr}</defs>${ogMos(c === 'l' ? [0, 1, 2] : [3, 2, 1], 0, 0, 4)}</svg>`;
function ogNext() { const S = ogS(), m = ogProx(S); return m ? ogCard(m, S) : ''; }

// ===================== jogos do dia e resultados =====================
function ogLin(m, l, x, S) {   // confronto em faixa: a aba em cima, o placar no meio e a linha de baixo
  const w = m[2] == null ? '' : ogWin(m), nm = (n, r) => `<span class="${w && w !== n ? 'o' : ''}">${r ? ogF(n, 36) : ''}<b>${nwe(n)}</b>${r ? '' : ogF(n, 36)}</span>`;
  return `<div class="og-j${ogMe(m[0], m[1])}">${l ? `<small>${nwe(l)}</small>` : ''}<div>${nm(m[0])}<strong>${m[2] == null ? 'x' : `${m[2]}<i>-</i>${m[3]}`}</strong>${nm(m[1], 1)}</div>${x || m[4] ? `<em>${nwe(m[4] ? ogPen(m) : x)}</em>` : ''}</div>`;
}
const ogPar = (cls, t, sub, h, S) => ogBox('p', 'og-q ' + cls, `<div class="x-h">${ogH(t, sub)}${ogEm(84, { v: 'p', y: S.y, host: S.host })}</div>${h}`);
function ogJogos() {
  const S = ogS(); if (!S.live) return ''; if (S.st === 'g') { const md = ogMd(S); return md > 2 ? '' : ogPar('', 'Jogos do dia', `${md + 1}ª rodada, ${ogDiaS(ogDt(S, md))}`, `<div class="og-js">${S.gr.map((g, i) => g.fx[md].map(f => ogLin(f, 'Grupo ' + WWL[i])).join('')).join('')}</div>`, S); }
  return S.ties.length < 2 ? '' : ogPar('', OG_PH[S.st], ogDiaS(ogDt(S, S.st, 1)), `<div class="og-js">${S.ties.map(t => ogLin([t.a, t.b])).join('')}</div>`, S);
}
function ogRes() {
  const S = ogS(), k = S.ko.length, md = ogMd(S); if (!k && !md) return ''; if (k > 2) return ogPar('', 'Resultados', 'Disputa das medalhas', `<div class="og-js">${S.ko.slice(1).map((r, i) => r.m.map(m => ogLin(m, OG_PH[i + 1])).join('')).reverse().join('')}</div>`, S);
  if (k) return ogPar('', 'Resultados', `${OG_PH[k - 1]}, ${cmDt(ogDt(S, k - 1, 1))}`, `<div class="og-js">${S.ko[k - 1].m.map(m => ogLin(m)).join('')}</div>`, S);
  return ogPar('', 'Resultados', `${md}ª rodada, ${cmDt(ogDt(S, md - 1))}`, `<div class="og-js">${S.gr.map((g, i) => g.res.slice(-2).map(m => ogLin(m, 'Grupo ' + WWL[i])).join('')).join('')}</div>`, S);
}
function ogMeu() {   // o último jogo da sua seleção
  const S = ogS(), my = brN(), l = ogGms(S).filter(x => x.m.includes(my)), x = l[l.length - 1]; if (!x) return ''; const m = x.m, w = ogWin(m), sd = (n, g) => `<div class="${w && w !== n ? 'o' : ''}">${ogF(n, 100)}${ogNo(n, 38, 22)}<b>${g}</b></div>`;
  return ogBox('r', 'og-pl', `<div class="og-bl">${ogEm(112, { v: 'r', y: S.y, host: S.host })}<h3>Fim de jogo</h3><div class="x-s">${sd(m[0], m[2])}<i>x</i>${sd(m[1], m[3])}</div>${m[4] ? `<p class="x-p">${ogPen(m)}</p>` : ''}<p class="x-d"><b>${x.l}</b><span>${ogDiaS(x.d)}</span></p></div>`);
}

// ===================== grupos =====================
const ogGrs = S => ({ y: S.y, host: S.host });
function ogGrupos() {   // o quadro de grupos do Rio: dois em cima, um embaixo
  const S = ogS(); if (!S.gr.length) return '';
  return ogBox('r', 'og-g', `<div class="og-bl"><div class="x-g">${S.gr.map((g, i) => `<div><h4>Grupo ${WWL[i]}</h4>${(S.live && !ogMd(S) ? g.t : cmSort(g.t)).map(r => `<p class="${ogMe(r.n)}">${ogF(r.n, 28)}<b>${nwe(r.n)}</b></p>`).join('')}</div>`).join('')}</div></div><div class="og-sl">${ogEm(92, { v: 'r', ...ogGrs(S) })}</div>`);
}
function ogTab(g, i, S) {
  const V = ogVaga(S), fim = ogMd(S) > 2;
  return `<table class="og-tb"><tr><th colspan="3">Grupo ${WWL[i]}</th><th>P</th><th>J</th><th>GP</th><th>SG</th></tr>${cmSort(g.t).map((r, j) => `<tr class="${(fim ? V(r.n) : j < 2) ? 'q' : !fim && j === 2 ? 't' : ''}${ogMe(r.n)}"><td>${j + 1}</td><td>${ogF(r.n, 28)}</td><td>${nwe(r.n)}</td><td><b>${r.p}</b></td><td>${r.j}</td><td>${r.gp}</td><td>${r.gd > 0 ? '+' : ''}${r.gd}</td></tr>`).join('')}</table>`;
}
function ogClass() {
  const S = ogS(), md = ogMd(S); if (!md) return '';
  return ogBox('r', 'og-c', `<div class="x-h">${ogEm(104, { v: 'r', ...ogGrs(S) })}${ogH('Classificação', md < 3 ? `Após ${atPl(md, 'rodada')}` : 'Fase de grupos encerrada')}</div>${S.gr.map((g, i) => ogTab(g, i, S)).join('')}<p class="x-o">${md < 3 ? 'Passam os dois primeiros de cada grupo e os dois melhores terceiros.' : 'Em destaque, as oito que foram às quartas de final.'}</p>`);
}
function ogSorteio() {   // o quadro de Tóquio: cartões brancos sobre azul
  const S = ogS(); if (!S.gr.length) return ''; const c = n => nwe({ UE: 'Europa', CS: 'América do Sul', AF: 'África', AI: 'Ásia', CC: 'América do Norte e Central', OC: 'Oceania' }[cmCf(n)] || '');
  return ogBox('t', 'og-s', `<div class="x-h"><p>Torneio olímpico de futebol</p><h2>Resultado do sorteio</h2><div>${ogEm(92, { v: 'p', ...ogGrs(S) })}</div></div><div class="x-g">${S.gr.map((g, i) => `<div><h4>Grupo ${WWL[i]}</h4>${g.t.map(r => `<p class="${ogMe(r.n)}">${ogF(r.n, 34)}<b>${nwe(r.n)}<small>${r.n === S.host ? 'País-sede' : c(r.n)}</small></b></p>`).join('')}</div>`).join('')}</div>`);
}

// ===================== a chave e as medalhas =====================
function ogChave() {   // das quartas à medalha de ouro; o que ainda não saiu fica em branco
  const S = ogS(), L = S.ko.map(r => r.m.map(m => [m[0], m[1], ogWin(m)])); if (S.live && S.ties.length) L[S.st] = S.ties.map(t => [t.a, t.b, '']); if (!L.length) return '';
  const Q = L[0], f = (n, w, sz) => `<span class="${n ? w && w !== n ? 'o' : '' : 'v'}${n ? ogMe(n) : ''}">${ogF(n, sz)}</span>`, bx = (cls, t, sz, sb) => `<div class="b ${cls}">${f(t && t[0], t && t[2], sz)}${sb || '<hr>'}${f(t && t[1], t && t[2], sz)}</div>`;
  const sf = i => L[1] ? L[1][i] : [Q[i * 2][2], Q[i * 2 + 1][2], ''], fn = L[3] ? L[3][0] : L[1] ? [L[1][0][2], L[1][1][2], ''] : null, bz = L[2] ? L[2][0] : null, ch = L[3] ? L[3][0][2] : '';
  return ogBox('p', 'og-k', `<div class="x-e">${ogEm(84, { v: 'p', ...ogGrs(S) })}</div><div class="x-o">${ogF(ch, 74, ch ? '' : 'v')}<h2>Medalha de ouro</h2>${ch ? `<p>${nwe(ch)}</p>` : ''}</div><div class="x-b">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 23H25V77H8M92 23H75V77H92M25 50H75" fill="none" stroke="#5f86cf" stroke-width="1.500" vector-effect="non-scaling-stroke"/></svg>
    ${bx('q1', Q[0], 44)}${bx('q2', Q[1], 44)}${bx('s1', sf(0), 44)}${bx('fi', fn, 54, `<b>${nwe(ogNm(S.y, S.host).replace(/ \d+$/, ''))}<br>${S.y}</b>`)}${bx('s2', sf(1), 44)}${bx('q3', Q[2], 44)}${bx('q4', Q[3], 44)}</div>
    <div class="x-z">${ogCampo(92, OG.ro)}<div>${ogMed('b', 62)}<p><b>Disputa do bronze</b>${bz ? `${f(bz[0], bz[2], 34)}<i>x</i>${f(bz[1], bz[2], 34)}` : '<small>Entre as duas que perderem a semifinal</small>'}</p></div></div>`);
}
function ogPodio() {   // o pódio da última edição encerrada
  const S = ogS(); if (!S.done) return ''; const c = (n, t, cls, i) => `<div class="${cls}${ogMe(n)}">${ogMed(t, i === 1 ? 150 : 116)}${ogF(n, i === 1 ? 92 : 72)}${ogNo(n, 28, 19)}<b>${i}</b></div>`;
  return ogBox('p', 'og-d', `<div class="x-h">${ogH('O pódio', 'Futebol masculino')}${ogEm(84, { v: 'p', ...ogGrs(S) })}</div><div class="x-p">${c(S.silver, 's', 's', 2)}${c(S.champ, 'g', 'g', 1)}${c(S.bronze, 'b', 'b', 3)}</div><p class="x-q">${nwe(S.fourth)} ficou em quarto lugar</p>`);
}
function ogCampea() {
  const S = ogS(); if (!S.done) return ''; const n = (G.oly || []).filter(w => w.champ === S.champ).length, m = S.ko[3].m[0], h = m[0] === S.champ;
  return ogBox('r', 'og-w', `${ogTocha(330)}<div class="x-c">${ogMed('g', 170)}<h2>Ouro</h2>${ogF(S.champ, 88)}${ogNo(S.champ, 50, 34)}<p>Final: ${h ? m[2] : m[3]} x ${h ? m[3] : m[2]} contra ${nwe(S.silver)}${m[4] ? `, com ${(h ? m[4] : m[4].slice().reverse()).join(' a ')} nos pênaltis` : ''}</p><p><b>${n === 1 ? 'Primeiro ouro neste save' : `${n} ouros neste save`}</b></p></div>${ogEm(96, { v: 'r', c: '#fff', ...ogGrs(S) })}`);
}
function ogCamp() {   // a campanha da campeã ou da sua seleção
  const S = ogS(), n = S.done ? S.champ : brN(), l = ogGms(S).filter(x => x.m.includes(n)); if (!l.length) return ''; let a = 0, b = 0;
  const r = l.map(x => { const m = x.m, h = m[0] === n, g = h ? m[2] : m[3], c = h ? m[3] : m[2], w = ogWin(m); a += g; b += c; return `<div class="${w === n ? 'v' : w ? 'd' : 'e'}"><small>${x.l}</small>${ogF(h ? m[1] : m[0], 34)}<b>${nwe(h ? m[1] : m[0])}</b><strong>${g} x ${c}</strong>${m[4] ? `<em>${(h ? m[4] : m[4].slice().reverse()).join(' a ')} nos pênaltis</em>` : ''}</div>`; }).join('');
  return ogBox('r', 'og-v', `<div class="og-bl"><div class="x-h">${ogF(n, 96)}${ogH('A campanha', n)}</div><p class="x-d"><b>${atPl(l.length, 'jogo')}, ${atPl(a, 'gol')} e ${b} ${b === 1 ? 'sofrido' : 'sofridos'}</b></p><div class="x-l">${r}</div></div>`);
}
function ogQuadro() {   // quadro de medalhas do futebol, só com as edições do save
  const h = G.oly || []; if (!h.length) return ''; const o = {}; h.forEach(w => ['champ', 'silver', 'bronze'].forEach((k, i) => { (o[w[k]] = o[w[k]] || [0, 0, 0])[i]++; }));
  const l = Object.keys(o).sort((a, b) => o[b][0] - o[a][0] || o[b][1] - o[a][1] || o[b][2] - o[a][2]).slice(0, 12), S = ogS();
  return ogBox('p', 'og-m', `<div class="x-h">${ogH('Quadro de medalhas', 'Só as edições deste save')}${ogEm(84, { v: 'p', ...ogGrs(S) })}</div><table class="og-tb"><tr><th colspan="2"></th>${['g', 's', 'b'].map(t => `<th>${ogMed(t, 40)}</th>`).join('')}<th>Total</th></tr>${l.map(n => `<tr class="${ogMe(n)}"><td>${ogF(n, 36)}</td><td>${nwe(n)}</td>${o[n].map(x => `<td>${x || '<i>0</i>'}</td>`).join('')}<td><b>${o[n][0] + o[n][1] + o[n][2]}</b></td></tr>`).join('')}</table>`);
}
function ogFinais() {
  const h = (G.oly || []).slice().sort((a, b) => b.y - a.y).slice(0, 12); if (h.length < 2) return '';
  return ogPar('', 'Todas as finais', 'Só as deste save', `<div class="og-js">${h.map(w => ogLin(w.ko[w.ko.length - 1].m[0], ogNm(w.y, w.host), 'Bronze: ' + w.bronze)).join('')}</div>`, ogS());
}
function ogConta() {   // contagem regressiva com a tocha acesa
  const y = olyNext(), n = daysTo(G.date, olyG0(y)); if (n < 1) return ''; const O = G.olyCur, hs = OLYH[y] || (O && O.y === y ? O.host : '');
  return ogBox('r', 'og-t', `${ogTocha(400)}<div class="x-c">${ogEm(118, { v: 'r', y, host: hs, c: '#fff' })}<b>${n.toLocaleString('pt-BR')}</b><h2>${n === 1 ? 'dia para os Jogos' : 'dias para os Jogos'}</h2><p>O futebol começa em ${cmDt(olyG0(y))} de ${y}.</p>${hs ? `<p class="x-s">${ogF(hs, 44)}<span>Sede: ${nwe(hs)}</span></p>` : ''}</div>`);
}

// ===================== aba Artes, página, Início e Painel =====================
const AT_OLY = [['camp', 'Ouro', ogCampea], ['pod', 'Pódio', ogPodio], ['prox', 'Próximo jogo', ogNext], ['cha', 'Medalha de ouro', ogChave], ['dia', 'Jogos do dia', ogJogos], ['meu', 'Seu resultado', ogMeu], ['res', 'Resultados', ogRes], ['cla', 'Classificação', ogClass], ['grp', 'Grupos', ogGrupos], ['sor', 'Sorteio', ogSorteio], ['cam', 'Campanha', ogCamp], ['cta', 'Contagem', ogConta], ['qdr', 'Medalhas', ogQuadro], ['fns', 'Todas as finais', ogFinais]];
const ogList = ids => AT_OLY.filter(x => !ids || ids.includes(x[0])).map(([id, l, f]) => { let h = ''; try { h = f(); } catch (e) { NWERR.push('arte das Olimpíadas ' + id + ': ' + e.message); } return h ? { id, l, h } : null; }).filter(Boolean);
function ogArt() {
  const L = ogList(); if (pcWide()) return `<div class="atall">${L.map(x => x.h).join('')}</div>`;
  const c = L.find(x => x.id === ui().sub.at) || L[0]; return subs(L.map(x => [x.id, x.l]), c.id, 'at') + `<div class="og-pg">${c.h}</div>`;
}
function ogTopo() {
  const S = ogS(), nv = S.live || S.y === G.year, y = nv ? S.y : olyNext(), n = daysTo(G.date, olyG0(y)), p = ogP(), m = ogProx(S);
  const tx = S.live ? (S.st !== 'g' || ogMd(S) ? S.st === 'g' ? `Fase de grupos, ${ogMd(S)} de 3 rodadas` : `${OG_PH[S.st]}, ${cmDt(m.d)}` : n > 0 ? `${n === 1 ? 'Falta 1 dia' : `Faltam ${n} dias`} para a estreia` : 'Começa hoje') : nv && S.done ? `${S.champ} é ouro` : `${n === 1 ? 'Falta 1 dia' : `Faltam ${n.toLocaleString('pt-BR')} dias`}`;
  return `<div class="og og-top og-${p ? 'p' : 'r'}">${ogEm(118, { v: p ? 'p' : 'r', y, host: nv ? S.host : OLYH[y], c: p ? '#fff' : '' })}<div><h2>Futebol olímpico</h2><p>${nwe(tx)}</p><small>${nwe(nv && S.live && S.br === 'Não classificado' ? 'O Brasil não se classificou' : `12 seleções sub-23, ${cmDt(olyG0(y))} a ${cmDt(addDays(olyG0(y), 18))}`)}</small></div></div>`;
}
const ogInfo = () => panel('Como funciona', '📖', `<span class="mu">Torneio de futebol masculino das Olimpíadas, a cada 4 anos (2028, 2032…), em julho e agosto. São 12 seleções sub-23, e cada uma pode levar até 3 jogadores acima da idade: país-sede, 3 da Europa, 2 da América do Sul, 2 da África, 2 da Ásia, 1 da Concacaf e 1 da Oceania. São três grupos de 4; os 2 primeiros e os 2 melhores terceiros vão às quartas de final. Depois vêm as semifinais, a disputa do bronze e a final. Em 2028: grupos em 10, 13 e 16/7, quartas em 20/7, semifinais em 24/7, bronze em 27/7 e final em 28/7. O Brasil precisa se classificar. Se você comanda a Seleção, joga os jogos dela ao vivo e a campanha conta no seu cargo; os demais jogos são simulados. Próxima edição: <b>${olyNext()}</b>.</span>`);
function ogAntigas() {   // edições anteriores do save, com todos os resultados
  const ws = (G.oly || []).slice().sort((a, b) => b.y - a.y); if (!ws.length) return ''; const w = ws.find(x => x.y === ui().olyy) || ws[0], S = ogOf(w);
  const sel = ws.length > 1 ? `<select class="sel" data-c="olyy" aria-label="Edição">${ws.map(x => `<option value="${x.y}" ${x.y === w.y ? 'selected' : ''}>${nwe(ogNm(x.y, x.host))}</option>`).join('')}</select>` : '';
  return `<div class="at og og-r og-c og-a"><div class="x-h">${ogEm(104, { v: 'r', ...ogGrs(S) })}${ogH('Edição completa', `Ouro: ${w.champ}. Prata: ${w.silver}. Bronze: ${w.bronze}.`)}</div>${sel}${S.ko.map((r, i) => `<h4>${OG_PH[i]}</h4>${r.m.map(m => ogLin(m)).join('')}`).reverse().join('')}${S.gr.map((g, i) => ogTab(g, i, S)).join('')}</div>`;
}
function ogJogo() {
  const S = ogS(), ids = S.live ? S.st === 'g' ? ['prox', ogMd(S) ? 'cla' : 'grp', 'dia', 'res'] : ['prox', 'cha', 'dia', 'res', 'cla'] : S.y === G.year ? ['pod', 'cha', 'res', 'cla'] : ['cta', 'qdr'], h = ids.flatMap(i => ogList([i]).map(x => x.h));
  if (!S.live && S.y !== G.year || S.live && (G.oly || []).length) h.push(ogAntigas()); return `<div class="og-pg">${h.filter(Boolean).join('')}</div>`;
}
function ogView() {
  const l = [['jogo', 'Jogos e grupos'], ['art', 'Artes'], ['info', 'Como funciona']], c = l.some(x => x[0] === ui().sub.ogs) ? ui().sub.ogs : 'jogo'; return ogTopo() + subs(l, c, 'ogs') + (c === 'art' ? ogArt() : c === 'info' ? ogInfo() : ogJogo());
}
Object.assign(A, { ogart() { const u = ui(); u.sub.ogs = 'art'; u.sub.at = null; if (G.av) u.avp = 'comp'; else { u.page = 'comp'; u.sub.ck = 'oly'; u.sub.creg = 'SE'; } render(); window.scrollTo(0, 0); } });
function ogHome() {   // cartaz no Início: carreira com a Seleção e "Jogar um campeonato"
  const S = ogS(), m = ogProx(S); return m && ogMe(m.a, m.b) ? `<div class="panel arp og-hm">${ogCard(m, S)}<div class="pb"><button class="btn ghost sm" style="width:100%" data-a="ogart">Ver as artes das Olimpíadas</button></div></div>` : '';
}
const ogDia = ev => { try { return ev && ev.type === 'oly' && xMatchOf(ev) ? ogHome() : ''; } catch (e) { NWERR.push('cartaz das Olimpíadas: ' + e.message); return ''; } };   // na carreira, só quando o próximo compromisso do calendário é esse jogo
function ogFaixa() {   // faixa no Painel enquanto o torneio está em andamento
  try { const S = ogS(), m = ogVivo(S) && ogProx(S); if (!m) return ''; const my = G.sel && ogMe(m.a, m.b), p = S.st !== 'g'; return `<div class="og og-st og-${p ? 'p' : 'r'}" data-a="${my ? 'tab' : 'ogart'}" data-v="match" role="button"><b>${ofOn() ? p ? ogFogo(30) : '<img src="simbolo-olimpiadas.webp" height="28" width="35" alt="">' : ogMed('g', 32)}<span>${nwe(ogNm(S.y, S.host))}<small>${m.ph}, ${cmDt(m.d)}</small></span></b><span>${ogF(m.a, 28)}<i>${cmCd(m.a)} x ${cmCd(m.b)}</i>${ogF(m.b, 28)}</span></div>`; } catch (e) { NWERR.push('faixa das Olimpíadas: ' + e.message); return ''; }
}

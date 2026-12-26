/* Gestão FC: identidade da Copa do Mundo de seleções (chave 'wc'; Competições › Seleções, a carreira com a Seleção e "Jogar um campeonato").
   Os dois algarismos do ano empilhados com a taça na frente, blocos com um quarto de círculo nos cantos, fundos em cores chapadas e o eco colorido dos algarismos.
   O ano da marca muda com a edição (30, 34, 38...). Tudo sai do que aconteceu no save: G.nt.wc (em curso) e G.wc (encerradas).
   Letra: Anybody (SIL Open Font License 1.1) com largura variável, reduzida às letras do português, em fonte-mundo.woff2.
   taca-mundo.png segue a opção Escudos e logos oficiais; sem ela, vale a taça desenhada. */
'use strict';

// ===================== algarismos, letras e emblema =====================
// cada desenho vive numa caixa de 4 x 3 (letras do lema: largura própria), só com retas e quartos de círculo de raio 1
const CM_DG = ['M1 0H3A1 1 0 0 1 4 1V2A1 1 0 0 1 3 3H1A1 1 0 0 1 0 2V1A1 1 0 0 1 1 0zM1.7 1.1V1.900A.3 .3 0 0 0 2.300 1.900V1.100A.3 .3 0 0 0 1.700 1.100z', 'M.7 1A1 1 0 0 1 1.700 0H3V3H1.500V1z', 'M0 1A1 1 0 0 1 1 0H3A1 1 0 0 1 4 1A1 1 0 0 1 3 2H4V3H0V2A1 1 0 0 1 1 1z', 'M0 1A1 1 0 0 1 1 0H3.250A.75 .75 0 0 1 3.250 1.500A.75 .75 0 0 1 3.250 3H1A1 1 0 0 1 0 2H1.300A.5 .5 0 0 0 1.300 1z', 'M0 0H1.500A1 1 0 0 0 2.500 1V0H4V3H2.500V2.200H1A1 1 0 0 1 0 1.200z',
  'M0 0H4V1H3A1 1 0 0 1 4 2A1 1 0 0 1 3 3H1A1 1 0 0 1 0 2H1A1 1 0 0 1 0 1z', 'M0 1A1 1 0 0 1 1 0H3A1 1 0 0 1 4 1H3A1 1 0 0 1 4 2A1 1 0 0 1 3 3H1A1 1 0 0 1 0 2z', 'M0 0H4V1A2 2 0 0 1 2 3H.6A2 2 0 0 0 2.600 1H0z', 'M1 0H3A1 .75 0 0 1 4 .75A1 .75 0 0 1 3 1.500A1 .75 0 0 1 4 2.250A1 .75 0 0 1 3 3H1A1 .75 0 0 1 0 2.250A1 .75 0 0 1 1 1.500A1 .75 0 0 1 0 .75A1 .75 0 0 1 1 0z', 'M4 2A1 1 0 0 1 3 3H1A1 1 0 0 1 0 2H1A1 1 0 0 1 0 1A1 1 0 0 1 1 0H3A1 1 0 0 1 4 1z'];
const CM_LT = { W: 'M0 0H1V1A1 1 0 0 1 2 0A1 1 0 0 1 3 1A1 1 0 0 1 4 0V2A1 1 0 0 1 3 3A1 1 0 0 1 2 2A1 1 0 0 1 1 3A1 1 0 0 1 0 2z', E: 'M0 0H3A1 1 0 0 1 2 1H3A1 1 0 0 1 2 2H3V3H1A1 1 0 0 1 0 2z', A: 'M0 1A1 1 0 0 1 1 0H2A1 1 0 0 1 3 1V3A1 1 0 0 1 2 2V3H1A1 1 0 0 1 1 1z', R: 'M0 0H2A1 1 0 0 1 3 1A1 1 0 0 1 2 2H3V3H2A1 1 0 0 1 1 2V3H0z' };
const CM_FF = 'M0 0H46L42 14H17V27H40L36 40H17V68H0zM54 0h17v68H54zM83 0h46l-4 14h-25v13h23l-4 13h-19v28H83zM153 0h21l25 68h-18l-4-13h-27l-4 13h-17zM163 17l-9 26h18z';
const cmYY = y => String(y).slice(-2).split('').map(Number);
const cmNum = (n, h, cls) => { const s = String(n).split('').map(Number); return `<svg class="cm-dg ${cls || ''}" viewBox="0 0 ${s.length * 4.18 - .18} 3" height="${h}" role="img" aria-label="${n}" fill="currentColor" fill-rule="evenodd">${s.map((d, i) => `<path transform="translate(${(i * 4.18).toFixed(2)})" d="${CM_DG[d]}"/>`).join('')}</svg>`; };
const cmCh = d => CM_DG[d].replace(/zM.*$/, 'z');   // sem o miolo do zero: atrás da taça ele sobraria embaixo do pé
const cmPair = y => { const d = cmYY(y); return `<path d="${cmCh(d[0])}"/><path transform="translate(0 3.170)" d="${cmCh(d[1])}"/>`; };
// emblema dentro de um svg maior: caixa de 4 x 6.17
function cmEmG(y, dg, tx) {
  const cup = arFoto('wc') ? '<image href="taca-mundo.png" x="1.170" y=".66" width="1.660" height="4.070"/>' : `<g transform="translate(.62 .6) scale(.0276)">${arCupSvg('wc', 150)}</g>`;
  return `<g fill="${dg}" fill-rule="evenodd">${cmPair(y)}</g>${cup}${ofOn() ? `<path transform="translate(1.120 4.990) scale(.0088)" d="${CM_FF}" fill="${tx}" fill-rule="evenodd"/>` : `<text x="2" y="5.560" text-anchor="middle" font-family="Mundo" font-size=".74" font-weight="900" fill="${tx}">COPA</text>`}`;
}
const cmEm = (y, h, k) => `<svg class="cm-em" viewBox="0 0 4 6.170" height="${h}" width="${Math.round(h * .648)}" role="img" aria-label="Copa do Mundo ${y}">${k ? cmEmG(y, '#000', '#fff') : cmEmG(y, '#fff', '#000')}</svg>`;
const cmSlo = (y, h) => { const d = cmYY(y), g = (k, x, r) => `<path transform="translate(${x} ${r})" d="${typeof k === 'number' ? CM_DG[k] : CM_LT[k]}"/>`; return `<svg class="cm-sl" viewBox="0 0 9 9.500" height="${h}" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><g transform="scale(1.263 1.160)">${g('W', 0, 0)}${g('E', 4.120, 0)}</g><g transform="translate(0 3.620) scale(.973 .86)">${g('A', 0, 0)}${g('R', 3.120, 0)}${g('E', 6.240, 0)}</g><g transform="translate(0 6.350) scale(1.100 1.050)">${g(d[0], 0, 0)}${g(d[1], 4.180, 0)}</g></svg>`; };

// ===================== fundos =====================
const CM_C = { vd: '#05cc54', li: '#b1ee00', mt: '#004d40', az: '#3351ff', ac: '#85b0ff', mr: '#1a237e', ve: '#d60000', la: '#ff3d00', vn: '#7a1212', rx: '#6200ea', ll: '#b388ff', ag: '#64ffda', am: '#eeff41', ro: '#e91e63', sa: '#ffab91', pe: '#00bfa5' };
const CM_UN = { g: ['vd', 'li', 'mt'], b: ['az', 'ac', 'mr'], r: ['ve', 'la', 'vn'], a: ['ag', 'rx', 'az'], m: ['az', 'am', 've', 'll'], p: ['rx', 'ag', 'mr'] };   // fundo, forma, canto e (se houver) o alto
const _cmB = {};
function cmUni(v) {   // recorte ampliado do algarismo: as mesmas curvas em três cores
  if (_cmB[v]) return _cmB[v]; const c = CM_UN[v].map(k => CM_C[k]);
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice"><path fill="${c[0]}" d="M0 0h400v600H0z"/>${c[3] ? `<path fill="${c[3]}" d="M0 0h230v130H0z"/>` : ''}<path fill="${c[2]}" d="M195 0h205v130H212Q212 60 195 0z"/><path fill="${c[1]}" d="M0 130h212A212 270 0 0 1 0 400zM0 400h212v200H0z"/><path fill="${c[0]}" d="M0 400A212 270 0 0 0 106 364V400z"/></svg>`;
  return (_cmB[v] = "url('data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "') center/cover");
}
const CM_EC = ['vn', 've', 'll', 'az', 'la', 'li', 'rx', 'ag', 'mt', 'am', 'pe', 'sa', 'vn', 've', 'll', 'az', 'la', 'li'];
function cmAmp(y, o) {   // eco: os algarismos crescem em faixas de cor a partir do emblema. o: { z (altura vista em unidades), y (centro do emblema, 0 a 1), em (0 = sem emblema), w (largura em unidades) }
  o = o || {}; const H = o.z || 13, W = o.w || 16, cy = H * (o.y == null ? .5 : o.y), id = 'cmq' + (++arN), d = cmYY(y), p = i => cmCh(d[i]), N = Math.min(CM_EC.length, Math.ceil(Math.max(W * .62, H * .62) / .72) + 1);
  const ring = i => CM_EC.slice(0, N).map((c, j) => [c, j]).reverse().map(([c, j]) => `<path d="${p(i)}" fill="${CM_C[c]}" stroke="${CM_C[c]}" stroke-width="${((j + 1) * 1.440).toFixed(2)}"/>`).join('');
  return `<svg class="cm-am" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><clipPath id="${id}a"><path d="M-9-20H13V3.150H-9z"/></clipPath><clipPath id="${id}b"><path d="M-9-.085H13V30H-9z"/></clipPath></defs><g transform="translate(${W / 2 - 2} ${(cy - 3.085).toFixed(2)})" stroke-linejoin="miter" stroke-miterlimit="3"><g clip-path="url(#${id}a)">${ring(0)}</g><g transform="translate(0 3.170)" clip-path="url(#${id}b)" opacity=".999">${ring(1)}</g>${o.em === 0 ? '' : cmEmG(y, '#fff', '#000')}</g></svg>`;
}
function cmTog(y, h) {   // algarismos em mosaico, um retalho para cada canto do mundo
  const id = 'cmq' + (++arN), K = ['az', 'mt', 'pe', 've', 'am', 'rx', 'ac', 'am', 'sa', 'ag', 'la', 'ac', 'mr', 'la', 'vn', 'vd', 'rx', 'li'], X0 = [0, 1.9, 2.950, 4], r = lvRng(+y);
  const cell = (dy, s) => [0, 1, 2].map(j => [0, 1, 2].map(i => `<path fill="${CM_C[K[s + j * 3 + i]]}" d="M${X0[i]} ${(dy + j).toFixed(2)}h${(X0[i + 1] - X0[i] + .02).toFixed(2)}v1.020h-${(X0[i + 1] - X0[i] + .02).toFixed(2)}z"/>`).join('')).join('');
  return `<svg class="cm-tg" viewBox="0 0 4 6.170" height="${h}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${CM_DG[cmYY(y)[0]]}" clip-rule="evenodd"/><path transform="translate(0 3.170)" d="${CM_DG[cmYY(y)[1]]}" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#${id})">${cell(0, 0)}${cell(3.170, 9)}</g></svg>`;
}
const cmFam = () => ({ cup: 'wc', fam: 'mdo', bg: cmUni('b'), css: '--ar1:#fff;--ar2:#e4e9ff;--ara:#b1ee00;--art:linear-gradient(#fff,#fff);--ark:#10164f;' });   // família de arOf (arte.js)

// ===================== letras que enchem a linha =====================
// largura de cada maiúscula (centésimos de em, peso 900) com a letra em 50%, 100% e 150%
const CM_W = (() => { const c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -', a = [38, 37, 37, 37, 25, 25, 37, 37, 19, 37, 38, 25, 60, 48, 37, 37, 37, 38, 38, 31, 37, 39, 61, 40, 40, 25, 37, 33, 37, 37, 40, 37, 37, 32, 37, 37, 10, 24], b = [79, 73, 73, 73, 61, 56, 75, 75, 35, 73, 70, 55, 101, 87, 75, 70, 75, 72, 74, 69, 75, 75, 111, 75, 77, 63, 67, 63, 69, 68, 68, 68, 68, 61, 68, 69, 26, 49], d = [120, 110, 108, 108, 96, 88, 113, 113, 51, 109, 102, 85, 141, 126, 113, 103, 113, 107, 110, 107, 114, 112, 161, 110, 114, 100, 97, 94, 100, 100, 96, 99, 100, 90, 98, 101, 42, 75], o = {}; [...c].forEach((x, i) => { o[x] = [a[i], b[i], d[i]]; }); return o; })();
function cmFit(t, w, f) {   // [tamanho em cqw, largura da letra em %] para o texto ocupar w cqw com altura perto de f
  const s = String(t).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = [0, 1, 2].map(i => [...s].reduce((n, c) => n + (CM_W[c] || CM_W.O)[i], 0) / 100), at = w / f;
  if (at <= q[0]) return [w / q[0], 50]; if (at >= q[2]) return [Math.min(w / q[2], f * 1.250), 150];
  return [f, at < q[1] ? 50 + 50 * (at - q[0]) / (q[1] - q[0]) : 100 + 50 * (at - q[1]) / (q[2] - q[1])];
}
const cmLn = (t, w, f) => { const q = cmFit(t, w, f); return `<span style="font-size:${q[0].toFixed(2)}cqw;font-stretch:${q[1].toFixed(1)}%">${nwe(t)}</span>`; };
const cmTi = (l, w, f) => `<h2 class="cm-ti">${[].concat(l).map((t, i) => cmLn(t, w, Array.isArray(f) ? f[i] : f || 15)).join('')}</h2>`;

// ===================== peças =====================
const CM_CD = { Brasil: 'BRA', Argentina: 'ARG', 'França': 'FRA', Espanha: 'ESP', Inglaterra: 'ENG', Portugal: 'POR', Alemanha: 'GER', Holanda: 'NED', 'Itália': 'ITA', 'Bélgica': 'BEL', Uruguai: 'URU', 'Croácia': 'CRO', 'Colômbia': 'COL', Marrocos: 'MAR', 'Suíça': 'SUI', Dinamarca: 'DEN', 'Estados Unidos': 'USA', 'México': 'MEX', 'Japão': 'JPN', Senegal: 'SEN', Equador: 'ECU', 'Sérvia': 'SRB', 'Coreia do Sul': 'KOR', Paraguai: 'PAR', 'Nigéria': 'NGA', 'Canadá': 'CAN', 'Austrália': 'AUS', 'Irã': 'IRN', Gana: 'GHA', Chile: 'CHI', Peru: 'PER', Venezuela: 'VEN', 'Bolívia': 'BOL', 'Nova Zelândia': 'NZL', Fiji: 'FIJ', 'Ilhas Salomão': 'SOL', Egito: 'EGY', 'Costa do Marfim': 'CIV', Mali: 'MLI', 'Arábia Saudita': 'KSA', 'Uzbequistão': 'UZB', Iraque: 'IRQ', 'Costa Rica': 'CRC', 'Panamá': 'PAN', Honduras: 'HON', Turquia: 'TUR', 'Áustria': 'AUT', Noruega: 'NOR', 'Ucrânia': 'UKR', 'Suécia': 'SWE', 'Polônia': 'POL', Hungria: 'HUN', 'Escócia': 'SCO', 'Grécia': 'GRE', 'País de Gales': 'WAL', 'Tchéquia': 'CZE', 'Romênia': 'ROU', 'Eslováquia': 'SVK', 'Eslovênia': 'SVN', 'Geórgia': 'GEO', Irlanda: 'IRL', 'Albânia': 'ALB', 'Bósnia': 'BIH', 'Islândia': 'ISL', 'Finlândia': 'FIN' };   // siglas da Fifa
const cmCd = n => CM_CD[n] || String(n).slice(0, 3).toUpperCase(), cmMy = () => brN(), cmMe = (...l) => l.includes(cmMy()) ? ' me' : '';
const cmF = (n, w, cls) => `<span class="cm-f ${cls || ''}" style="--w:${w}px" title="${nwe(n)}">${flag(n, Math.round(w / 1.5))}</span>`;
const CM_GC = [['vd', 1], ['ve'], ['az'], ['li', 1], ['rx'], ['la', 1], ['ag', 1], ['ro'], ['ll', 1], ['mr'], ['am', 1], ['mt']];   // cor de cada grupo; 1 = letra preta por cima
const cmGc = i => `background:${CM_C[CM_GC[i % 12][0]]};color:${CM_GC[i % 12][1] ? '#000' : '#fff'}`;
const CM_PH = { '16 avos': ['16 avos', 'de final'], Oitavas: ['Oitavas', 'de final'], Quartas: ['Quartas', 'de final'], Semifinal: ['Semifinal'], Final: ['Grande', 'final'] }, cmPh = s => ({ '16 avos': '16 avos de final', Oitavas: 'Oitavas de final', Quartas: 'Quartas de final' })[s] || s;
const cmBox = (cls, bg, h) => `<div class="at cm ${cls}" style="background:${bg}">${h}</div>`;
// quadro: emblema solto sobre o fundo e, ao lado, o título num bloco que desce e vira o corpo (o contorno repete o do algarismo)
function cmBd(v, t, sub, h, o) {
  o = o || {}; return cmBox('cm-q ' + (o.w ? 'w ' : '') + (o.cls || ''), cmUni(v), `<div class="cm-hd"><div class="em">${cmEm(o.y || cmS().y, 92, o.k)}</div><div class="tt">${cmTi(t, 56, o.f || 12)}${sub ? `<p>${nwe(sub)}</p>` : ''}</div></div><div class="cm-by">${h}</div>`);
}
const cmDt = d => +d.slice(8, 10) + ' de ' + KG_MES[+d.slice(5, 7) - 1], cmDw = d => { const w = pauWd(d, 1); return /^(S[áa]b|Dom)/.test(w) ? w : w + '-feira'; }, cmHr = i => ['16h00', '18h30', '21h00', '19h00'][i % 4];
const cmWin = m => m[5] || (m[4] ? (m[4][0] > m[4][1] ? m[0] : m[1]) : m[2] > m[3] ? m[0] : m[3] > m[2] ? m[1] : '');
function cmRow(m, o) {   // confronto numa linha: [a, b, gols a, gols b, pênaltis, vencedor]; sem gols, mostra "x"
  o = o || {}; const w = o.ko ? cmWin(m) : '', sd = (n, r) => `<span class="${w && w !== n ? 'o' : ''}">${r ? `${cmF(n, 34)}<b>${o.full ? nwe(n) : cmCd(n)}</b>` : `<b>${o.full ? nwe(n) : cmCd(n)}</b>${cmF(n, 34)}`}</span>`;
  return `<div class="cm-r${cmMe(m[0], m[1])}">${sd(m[0])}<div>${m[2] == null ? '<i>x</i>' : `<b>${m[2]}</b><b>${m[3]}</b>`}${m[4] ? `<small>${m[4][0]} a ${m[4][1]} nos pên.</small>` : ''}</div>${sd(m[1], 1)}</div>`;
}

// ===================== dados =====================
const cmLive = () => { const O = ntCur('wc'); return O && !O.done ? O : null; };
const cmSort = t => t.slice().sort((a, b) => b.p - a.p || b.gd - a.gd || b.gp - a.gp);
function cmS() {   // a edição em cartaz: a deste ano (em curso ou encerrada) ou a última do save. { y, sede, gr: [{ t, res, fx }], ko, ties, st, done, champ, vice }
  const O = ntCur('wc'); if (O) return { y: O.y, sede: O.sede, gr: O.groups, ko: O.ko, ties: O.done ? [] : O.ties, st: O.stage, done: O.done, champ: O.champ, vice: O.vice, live: !O.done };
  const h = G.wc || [], w = h[h.length - 1]; if (!w) return { y: ntNext('wc'), sede: NTSEDE[ntNext('wc')] || '', gr: [], ko: [], ties: [], none: 1 };
  return { y: w.y, sede: NTSEDE[w.y] || '', gr: w.groups.map(g => ({ t: g.t.map(r => ({ n: r[0], p: r[1], gd: r[2], gp: r[3], j: 3 })), res: g.j })), ko: w.ko, ties: [], st: 'f', done: true, champ: w.champ, vice: w.vice };
}
const cmDate = i => cmS().y + '-' + NTD.wc[i];   // 0 a 2: rodadas dos grupos; 3 em diante: mata-mata
const cmMd = S => S.gr.length ? S.gr[0].t.reduce((s, r) => s + r.j, 0) / S.gr[0].t.length : 0;   // rodadas dos grupos já jogadas
const cmGms = S => S.gr.flatMap((g, i) => (g.res || []).map(r => r.concat([null, '']).slice(0, 6).concat([i]))).concat(S.ko.flatMap(r => r.m.map(m => m.slice(0, 6))));   // todos os jogos já disputados
function cmProx(S) {   // próximo jogo da sua seleção; sem ela, o principal do próximo dia
  if (!S.live) return null; const my = cmMy();
  if (S.st === 'g') { const md = cmMd(S); if (md > 2) return null; const gi = Math.max(0, S.gr.findIndex(g => g.t.some(r => r.n === my))), f = S.gr[gi].fx[md].find(x => x.includes(my)) || S.gr[gi].fx[md][0]; return { a: f[0], b: f[1], gi, md, d: cmDate(md), ph: 'Grupo ' + WWL[gi], i: md }; }
  const t = S.ties.find(x => x.a === my || x.b === my) || S.ties[0]; return t ? { a: t.a, b: t.b, d: cmDate(3 + S.st), ph: cmPh(NTKO.wc[S.st]), st: S.st, fin: S.st === NTKO.wc.length - 1, i: S.st } : null;
}
const cmPos = (S, n) => { const g = S.gr.find(x => x.t.some(r => r.n === n)); return g ? [cmSort(g.t).findIndex(r => r.n === n) + 1, g.t.find(r => r.n === n), S.gr.indexOf(g)] : null; };
const cmVia = (S, n) => { const p = cmPos(S, n); return p && p[1].j ? `${p[0]}º do Grupo ${WWL[p[2]]}` : ''; };

// ===================== cartaz do próximo jogo =====================
function cmCard(m, S, big) {
  const cd = n => `<div class="${cmMe(n)}">${cmLn(cmCd(n), 38, 17)}<b>${nwe(n)}</b><small>${cmVia(S, n)}</small></div>`;
  return cmBox('cm-n' + (m.fin ? ' fin' : ''), '#000', `<div class="am">${cmAmp(S.y, { z: big ? 13.5 : 11.5, w: 15 })}${cmF(m.a, 96, 'l')}${cmF(m.b, 96, 'r')}</div>
    <div class="bk"><div class="c0">${cd(m.a)}<i>x</i>${cd(m.b)}</div>${m.fin ? cmTi(['Grande', 'final'], 88, [17, 24]) : ''}<div class="dt">${m.fin ? '' : `<b>${nwe(m.ph)}</b>`}<span>${m.md != null ? `${m.md + 1}ª rodada, ` : ''}${cmDw(m.d).toLowerCase()}, ${cmDt(m.d)}, ${cmHr(m.i)}</span><span>${nwe(S.sede)}</span>${m.st != null ? `<p>${m.fin ? 'Quem vencer é campeão do mundo. Empate leva aos pênaltis.' : 'Jogo único: quem perder está fora. Empate leva aos pênaltis.'}</p>` : m.md === 2 ? '<p>Última rodada: os dois primeiros de cada grupo avançam.</p>' : ''}</div></div>`);
}
function cmNext() { const S = cmS(), m = cmProx(S); return m && !(m.fin && !cmMe(m.a, m.b)) ? cmCard(m, S, m.fin) : ''; }   // final sem a sua seleção já aparece em cmFinal
function cmHome() {   // cartaz no Início: carreira com a Seleção e "Jogar um campeonato"; '' se o próximo jogo dela não é da Copa
  const S = cmS(), m = cmProx(S); return m && cmMe(m.a, m.b) ? `<div class="panel arp cm-hm">${cmCard(m, S, m.fin)}<div class="pb"><button class="btn ghost sm" style="width:100%" data-a="cmart">Ver as artes da Copa</button></div></div>` : '';
}
const cmDia = ev => { try { return ev && ev.type === 'nt' && ev.k === 'wc' && xMatchOf(ev) ? cmHome() : ''; } catch (e) { NWERR.push('cartaz da Copa: ' + e.message); return ''; } };   // na carreira, só quando o próximo compromisso do calendário é esse jogo

function cmFaixa() {   // faixa no Painel enquanto a Copa está em andamento
  try { const S = cmS(), m = S.live && G.date >= S.y + '-06-01' && cmProx(S); if (!m) return ''; const my = G.sel && cmMe(m.a, m.b); return `<div class="cm cm-st" style="background:${cmUni('m')}" data-a="${my ? 'tab' : 'cmart'}" data-v="match" role="button"><div>${cmEm(S.y, 34)}<b>Copa do Mundo ${S.y}</b></div><div>${cmF(m.a, 26)}<b>${cmCd(m.a)} x ${cmCd(m.b)}</b>${cmF(m.b, 26)}<span>${cmDt(m.d)}</span></div></div>`; } catch (e) { NWERR.push('faixa da Copa: ' + e.message); return ''; }
}

// ===================== artes: a decisão =====================
function cmFinal() { const S = cmS(), m = S.live && S.st === NTKO.wc.length - 1 && S.ties.length === 1 && cmProx(S); if (!m) return ''; return cmMe(m.a, m.b) ? '' : cmCard(m, S, 1); }
function cmPlacar(m, t, S, sub) {   // placar com os algarismos da marca
  const w = cmWin(m), sd = (n, g) => `<div class="${w && w !== n ? 'o' : ''}">${cmF(n, 120)}${cmLn(cmCd(n), 34, 14)}<div class="n">${cmNum(g, 84)}</div></div>`;
  return cmBox('cm-p', cmUni(!w || !cmMe(m[0], m[1]) ? 'b' : w === cmMy() ? 'g' : 'r'), `<div class="tp">${cmEm(S.y, 92)}<div>${cmTi(t, 58, 11)}<p>${nwe(sub)}</p></div></div><div class="sc">${sd(m[0], m[2])}${sd(m[1], m[3])}</div><div class="ft">${m[4] ? `<b>${m[4][0]} a ${m[4][1]} nos pênaltis</b>` : ''}<span>${w ? nwe(w) + (sub === 'Final' ? ' é campeã do mundo' : ' venceu') : 'Tudo igual'}</span></div>`);
}
function cmPlFin() { const S = cmS(); return S.done ? cmPlacar(S.ko[S.ko.length - 1].m[0], ['Fim', 'de jogo'], S, 'Final') : ''; }
function cmPlMeu() {
  const S = cmS(), my = cmMy(), k = S.ko.slice().reverse().find(r => r.m.some(m => m.includes(my))), g = S.gr.findIndex(x => x.t.some(r => r.n === my)), l = g < 0 ? [] : (S.gr[g].res || []).filter(m => m.includes(my)); if (!k && !l.length) return ''; if (k && k.st === 'Final') return '';
  const m = k ? k.m.find(x => x.includes(my)) : l[l.length - 1]; return cmPlacar(m, 'Resultado', S, k ? cmPh(k.st) : `Grupo ${WWL[g]}, ${l.length}ª rodada`);
}
function cmCampea() {
  const S = cmS(), h = G.wc || [], x = S.done ? S : null; if (!x || !x.champ) return ''; const n = h.filter(w => w.champ === x.champ).length;
  return cmBox('cm-c', '#000', `<div class="am">${cmAmp(S.y, { z: 14, w: 15, em: 0 })}<div class="cup">${arCupSvg('wc', 300)}</div></div><div class="bk">${cmTi(['Campeã', 'do mundo'], 88, [21, 15])}<div class="fl">${cmF(x.champ, 84)}<div>${cmLn(x.champ, 58, 12)}<small>${S.y}, vice: ${nwe(x.vice)}</small></div></div><p>${n === 1 ? 'Primeiro título neste save' : atPl(n, 'título') + ' neste save'}</p></div>`);
}

// ===================== artes: jogos, grupos e chave =====================
function cmJogos() {   // o próximo dia inteiro
  const S = cmS(); if (!S.live) return ''; if (S.st === 'g') { const md = cmMd(S); if (md > 2) return ''; return cmBd('g', ['Dia', 'de jogo'], `${md + 1}ª rodada, ${cmDt(cmDate(md))}`, `<div class="cm-g2">${S.gr.map((g, i) => `<div><h4 style="${cmGc(i)}">Grupo ${WWL[i]}</h4>${g.fx[md].map(f => cmRow(f)).join('')}</div>`).join('')}</div>`); }
  return cmBd('r', CM_PH[NTKO.wc[S.st]] || NTKO.wc[S.st], `${cmDw(cmDate(3 + S.st))}, ${cmDt(cmDate(3 + S.st))}`, `<div class="cm-l">${S.ties.map(t => cmRow([t.a, t.b], { full: 1 })).join('')}</div>`, { f: [13, 13] });
}
function cmRes() {
  const S = cmS(), k = S.ko[S.ko.length - 1], md = cmMd(S); if (!k && !md) return ''; if (k) return k.st === 'Final' ? '' : cmBd('p', 'Resultados', cmPh(k.st), `<div class="cm-l">${k.m.map(m => cmRow(m, { full: 1, ko: 1 })).join('')}</div>`);
  return cmBd('b', 'Resultados', `${md}ª rodada da fase de grupos`, `<div class="cm-g2">${S.gr.map((g, i) => `<div><h4 style="${cmGc(i)}">Grupo ${WWL[i]}</h4>${g.res.slice(-2).map(m => cmRow(m)).join('')}</div>`).join('')}</div>`);
}
function cmGrupos() {
  const S = cmS(); if (!S.gr.length) return '';
  return cmBd('m', ['Os', 'grupos'], `${S.gr.length * 4} seleções, ${S.gr.length} grupos`, `<div class="cm-gs">${S.gr.map((g, i) => `<div class="${cmMe(...g.t.map(r => r.n))}" style="${cmGc(i)}"><b>${WWL[i]}</b>${g.t.map(r => `<span class="${cmMe(r.n)}">${cmF(r.n, 40)}<u>${cmCd(r.n)}</u></span>`).join('')}</div>`).join('')}</div>`, { f: [15, 15] });
}
const cmTb = (g, i, full) => `<table class="cm-tb" style="--g:${CM_C[CM_GC[i % 12][0]]}"><tr><th colspan="2" style="${cmGc(i)}">Grupo ${WWL[i]}</th><th>P</th>${full ? '<th>J</th>' : ''}<th>SG</th>${full ? '<th>GP</th>' : ''}</tr>${cmSort(g.t).map((r, j) => `<tr class="${j < 2 ? 'q' : ''}${cmMe(r.n)}"><td>${cmF(r.n, 26)}</td><td>${full ? nwe(r.n) : cmCd(r.n)}</td><td><b>${r.p}</b></td>${full ? `<td>${r.j}</td>` : ''}<td>${r.gd > 0 ? '+' : ''}${r.gd}</td>${full ? `<td>${r.gp}</td>` : ''}</tr>`).join('')}</table>`;
function cmTabela() { const S = cmS(), md = cmMd(S); return md ? cmBd('a', 'Classificação', md < 3 ? `Após ${atPl(md, 'rodada')}` : 'Fase de grupos encerrada', `<div class="cm-g2">${S.gr.map((g, i) => cmTb(g, i)).join('')}</div><p class="nt">Os dois primeiros de cada grupo avançam.</p>`, { w: 1, k: 1 }) : ''; }
function cmMeuGr() {
  const S = cmS(), i = S.gr.findIndex(g => g.t.some(r => r.n === cmMy())); if (i < 0) return ''; const g = S.gr[i], md = cmMd(S), l = (g.res || []).slice(), f = g.fx && S.live ? g.fx.slice(md).flat() : [];
  return cmBd('g', ['Grupo', WWL[i]], cmMy(), `${cmTb(g, i, 1)}<div class="cm-l">${l.concat(f).map((m, j) => (j % 2 ? '' : `<h5>${(j >> 1) + 1}ª rodada, ${cmDt(cmDate(j >> 1))}</h5>`) + cmRow(m, { full: 1 })).join('')}</div>`, { f: [13, 20], cls: 'mg' });
}
function cmClass() {   // quem segue vivo
  const S = cmS(); if (!S.live || S.st === 'g' || S.ties.length < 2) return ''; const l = S.ties.flatMap(t => [t.a, t.b]).sort((a, b) => (b === cmMy()) - (a === cmMy()));
  return cmBd('m', [String(l.length), 'seguem vivas'], 'Classificadas para ' + (NTKO.wc[S.st] === 'Semifinal' ? 'a semifinal' : 'as ' + cmPh(NTKO.wc[S.st]).toLowerCase()), `<div class="cm-fs${l.length < 9 ? ' gd' : ''}">${l.map(n => `<div class="${cmMe(n)}">${cmF(n, l.length < 9 ? 104 : 66)}<b>${l.length < 9 ? nwe(n) : cmCd(n)}</b></div>`).join('')}</div>`, { f: [20, 9.5], w: 1, k: 1 });
}
function cmChave() {   // da primeira fase com 16 seleções até a taça; o que ainda não saiu fica em branco
  const S = cmS(), L = S.ko.map(r => r.m.map(m => [m[0], m[1], cmWin(m)])); if (S.ties.length && S.st !== 'g') L.push(S.ties.map(t => [t.a, t.b, ''])); while (L.length && L[0].length > 8) L.shift(); if (!L.length || L[0].length !== 8) return '';
  const X1 = [7, 19.500, 32, 43], P1 = [], ln = [], px = (s, c) => s ? 100 - X1[c] : X1[c], nd = (s, c, y, n, o) => P1.push(`<div class="n${n ? '' : ' v'}${n ? cmMe(n) : ''}${o ? ' o' : ''}${c === 3 ? ' f' : ''}" style="left:${px(s, c)}%;top:${y}%">${n ? cmF(n, c === 3 ? 48 : 36) + `<small>${cmCd(n)}</small>` : ''}</div>`);
  [0, 1].forEach(s => { for (let c = 0; c < 4; c++) { const k = 8 >> c, r = L[c]; for (let i = 0; i < k; i++) { const y = (i + .5) / k * 100, t = r && r[(s * k + i) >> 1], n = c === 3 ? L[3] ? L[3][0][s] : (L[2] && L[2][s] || [])[2] : t ? t[i % 2] : L[c - 1] && (L[c - 1][s * k + i] || [])[2]; nd(s, c, y, n, t && t[2] && t[2] !== n); if (c < 3) { const yp = (Math.floor(i / 2) + .5) / (k / 2) * 100; ln.push(`M${px(s, c)} ${y}H${(px(s, c) + px(s, c + 1)) / 2}V${yp}H${px(s, c + 1)}`); } } } });
  return cmBd('b', ['Caminho', 'da taça'], S.done ? nwe(S.champ) + ' é a campeã' : 'Mata-mata', `<div class="cm-bk"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${ln.join('')}" fill="none" stroke="#6d7690" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>${P1.join('')}<div class="cup">${arCupSvg('wc', 150)}</div></div>`);
}
function cmCamp() {   // a campanha da campeã ou da sua seleção
  const S = cmS(), n = S.done ? S.champ : cmMy(), g = S.gr.findIndex(x => x.t.some(r => r.n === n)); if (g < 0) return ''; const l = (S.gr[g].res || []).filter(m => m.includes(n)).map((m, i) => ['Grupo ' + WWL[g], m]).concat(S.ko.flatMap(r => r.m.filter(m => m.includes(n)).map(m => [cmPh(r.st), m]))); if (!l.length) return '';
  const t = l.reduce((a, [, m]) => { const h = m[0] === n; return [a[0] + (h ? m[2] : m[3]), a[1] + (h ? m[3] : m[2])]; }, [0, 0]);
  return cmBd('r', ['A campanha'], n, `<div class="cm-cp"><div class="h0">${cmF(n, 92)}<p><b>${l.length}</b>${l.length === 1 ? 'jogo' : 'jogos'}</p><p><b>${t[0]}</b>${t[0] === 1 ? 'gol feito' : 'gols feitos'}</p><p><b>${t[1]}</b>${t[1] === 1 ? 'sofrido' : 'sofridos'}</p></div>${l.map(([p, m]) => { const h = m[0] === n, o = h ? m[1] : m[0], a = h ? m[2] : m[3], b = h ? m[3] : m[2], w = a > b || (a === b && m[4] && cmWin(m) === n) ? 'v' : a < b || m[4] ? 'd' : 'e'; return `<div class="${w}"><small>${p}</small>${cmF(o, 34)}<b>${nwe(o)}</b><strong>${a} x ${b}</strong>${m[4] ? `<em>${h ? m[4].join(' a ') : m[4].slice().reverse().join(' a ')} nos pênaltis</em>` : ''}</div>`; }).join('')}</div>`);
}

// ===================== artes: números =====================
function cmNums() {
  const S = cmS(), L = cmGms(S); if (L.length < 8) return ''; const gl = L.reduce((s, m) => s + m[2] + m[3], 0), dif = L.slice().sort((a, b) => Math.abs(b[2] - b[3]) - Math.abs(a[2] - a[3]) || b[2] + b[3] - a[2] - a[3])[0], pn = L.filter(m => m[4]).length, em = L.filter(m => m[2] === m[3]).length, zz = L.filter(m => !(m[2] + m[3])).length;
  const c = (n, t, k) => `<div style="${k}">${cmNum(n, 54)}<span>${t}</span></div>`;
  return cmBd('p', ['A Copa', 'em números'], S.done ? 'Edição encerrada' : 'Até aqui', `<div class="cm-nu"><div class="big" style="${cmGc(3)}">${cmNum(gl, 104)}<span>gols em ${atPl(L.length, 'jogo')}, média de ${(gl / L.length).toFixed(2).replace('.', ',')}</span></div>${c(em, em === 1 ? 'empate' : 'empates', cmGc(2))}${c(pn, pn === 1 ? 'decisão por pênaltis' : 'decisões por pênaltis', cmGc(1))}${c(zz, 'sem gols', cmGc(4))}</div>${Math.abs(dif[2] - dif[3]) > 1 ? `<h5>Maior goleada</h5>${cmRow(dif, { full: 1 })}` : ''}`);
}
function cmAtaque() {
  const S = cmS(), o = {}; cmGms(S).forEach(m => { [[0, 2], [1, 3]].forEach(([a, b]) => { const x = o[m[a]] = o[m[a]] || [0, 0]; x[0] += m[b]; x[1]++; }); }); const l = Object.keys(o).filter(n => o[n][0]).sort((a, b) => o[b][0] - o[a][0] || o[a][1] - o[b][1]).slice(0, 8); if (l.length < 8) return '';
  return cmBd('r', ['Melhores', 'ataques'], 'Gols marcados na Copa', `<div class="cm-br">${l.map((n, i) => `<div class="${cmMe(n)}"><i style="width:${(34 + 66 * o[n][0] / o[l[0]][0]).toFixed(0)}%;${cmGc(i)}">${cmF(n, 34)}<b>${cmCd(n)}</b><strong>${o[n][0]}</strong></i><small>${atPl(o[n][1], 'jogo')}</small></div>`).join('')}</div>`);
}
const CM_CF = [['UE', 'Europa'], ['CS', 'América do Sul'], ['AF', 'África'], ['AI', 'Ásia e Austrália'], ['CC', 'América do Norte e Central'], ['OC', 'Oceania']], cmCf = n => n === 'Brasil' ? 'CS' : NCF[n] || (OLYX.find(o => o[0] === n) || [])[2];
function cmMundo() {   // as participantes por continente; quem já saiu fica apagada
  const S = cmS(); if (!S.gr.length) return ''; const all = S.gr.flatMap(g => g.t.map(r => r.n)), alive = S.done ? [S.champ] : S.st === 'g' ? all : S.ties.flatMap(t => [t.a, t.b]);
  return cmBd('a', ['O mundo', 'na Copa'], alive.length < all.length ? 'Apagadas: já eliminadas' : `${all.length} seleções`, `<div class="cm-cf">${CM_CF.map(([k, nm], i) => { const l = all.filter(n => cmCf(n) === k); return l.length ? `<div><h4 style="${cmGc([2, 3, 5, 1, 6, 4][i])}">${nm}<b>${l.length}</b></h4><p>${l.map(n => `<span class="${alive.includes(n) ? '' : 'o'}${cmMe(n)}">${cmF(n, 40)}<u>${cmCd(n)}</u></span>`).join('')}</p></div>` : ''; }).join('')}</div>`, { k: 1 });
}

// ===================== artes: antes da Copa e história do save =====================
const cmFalta = () => { const y = ntNext('wc'), d = y + '-' + NTD.wc[0]; return { y, d, n: Math.round((new Date(d + 'T12:00:00') - new Date(G.date + 'T12:00:00')) / 864e5) }; };
function cmConta() {   // contagem regressiva
  const F = cmFalta(); if (F.n < 1 || cmMd(cmS()) && cmLive()) return ''; const hs = String(NTSEDE[F.y] || '').split(/, | e /).filter(x => FLAG[x]);
  return cmBox('cm-k', '#000', `<div class="tp">${cmTog(F.y, 200)}<div class="sl">${cmSlo(F.y, 200)}</div></div><div class="n0">${cmNum(F.n, 78)}<span>${F.n === 1 ? 'dia' : 'dias'} para a Copa do Mundo ${F.y}</span></div>${hs.length ? `<div class="hs">${hs.map(n => `<span>${cmF(n, 72)}<b>${nwe(n)}</b></span>`).join('')}</div>` : ''}<p>Começa em ${cmDt(F.d)} de ${F.y}</p>`);
}
function cmElim() {   // as Eliminatórias em andamento
  const E = G.elim; if (!E || !E.r || cmLive() || E.W < G.year || (G.wc || []).some(w => w.y === E.W)) return ''; const l = elimStand(E);
  return cmBd('g', ['Rumo', 'a ' + E.W], E.done ? 'Eliminatórias encerradas' : `Eliminatórias, ${E.r} de 18 rodadas`, `<table class="cm-tb el"><tr><th></th><th colspan="2">América do Sul</th><th>P</th><th>V</th><th>SG</th></tr>${l.map((n, i) => { const t = E.t[n]; return `<tr class="${i < 6 ? 'q' : i === 6 ? 'r' : ''}${cmMe(n)}"><td>${i + 1}</td><td>${cmF(n, 32)}</td><td>${nwe(n)}</td><td><b>${t.p}</b></td><td>${t.v}</td><td>${t.gp - t.gc > 0 ? '+' : ''}${t.gp - t.gc}</td></tr>`; }).join('')}</table><p class="nt">Os 6 primeiros vão à Copa. O 7º joga a repescagem.</p>`, { y: E.W });
}
function cmGal() {
  const h = G.wc || []; if (!h.length) return ''; const o = {}; h.forEach(w => { (o[w.champ] = o[w.champ] || []).push(w.y); }); const l = Object.keys(o).sort((a, b) => o[b].length - o[a].length || o[a][0] - o[b][0]);
  return cmBd('m', ['Campeãs', 'do mundo'], 'Só as edições deste save', `<div class="cm-ga">${l.slice(0, 12).map(n => `<div class="${cmMe(n)}">${cmF(n, 84)}<b>${nwe(n)}</b><strong>${o[n].length}</strong><small>${o[n].slice(-4).join(', ')}</small></div>`).join('')}</div>`, { f: [14, 11], y: h[h.length - 1].y });
}
function cmFinais() {
  const h = (G.wc || []).slice(-14).reverse(); if (h.length < 2) return '';
  return cmBd('p', ['Todas', 'as finais'], 'Só as deste save', `<div class="cm-l fy">${h.map(w => `<h5>${w.y}</h5>${cmRow(w.ko[w.ko.length - 1].m[0], { full: 1, ko: 1 })}`).join('')}</div>`, { f: [15, 12], y: h[0].y });
}

// ===================== aba Artes e página da competição =====================
const AT_WC = [['camp', 'Campeã', cmCampea], ['pla', 'Placar da final', cmPlFin], ['fin', 'Final', cmFinal], ['prox', 'Próximo jogo', cmNext], ['cta', 'Contagem', cmConta], ['meu', 'Seu resultado', cmPlMeu], ['dia', 'Jogos do dia', cmJogos], ['res', 'Resultados', cmRes], ['cls', 'Classificadas', cmClass], ['cha', 'Caminho da taça', cmChave], ['grp', 'Grupos', cmGrupos], ['tab', 'Classificação', cmTabela], ['mgr', 'Seu grupo', cmMeuGr], ['cam', 'Campanha', cmCamp], ['num', 'Números', cmNums], ['atk', 'Ataques', cmAtaque], ['cfd', 'Continentes', cmMundo], ['eli', 'Eliminatórias', cmElim], ['gal', 'Campeãs', cmGal], ['fns', 'Todas as finais', cmFinais]];
const cmList = () => AT_WC.map(([id, l, f]) => { let h = ''; try { h = f(); } catch (e) { NWERR.push('arte da Copa ' + id + ': ' + e.message); } return h ? { id, l, h } : null; }).filter(Boolean);
function cmArt() {
  const L = cmList(); if (!L.length) return panel('Artes', '🌟', '<span class="mu">Aparecem com o sorteio dos grupos.</span>'); if (pcWide()) return `<div class="atall">${L.map(x => x.h).join('')}</div>`;
  const c = L.find(x => x.id === ui().sub.at) || L[0]; return subs(L.map(x => [x.id, x.l]), c.id, 'at') + c.h;
}
function cmHead() {   // topo da página
  const S = cmS(), F = cmFalta(), y = S.live || S.y === G.year ? S.y : F.y, m = cmProx(S), tx = S.live ? (cmMd(S) || S.st !== 'g' ? (S.st === 'g' ? `Fase de grupos, ${cmMd(S)} de 3 rodadas` : cmPh(NTKO.wc[S.st]) + ', ' + cmDt(cmDate(3 + S.st))) : `Começa em ${cmDt(cmDate(0))}`) : S.done && S.y === G.year ? `${S.champ} é a campeã` : `Faltam ${atPl(F.n, 'dia')}`;
  return `<div class="cm cm-top" style="background:${cmUni('m')}"><div class="em">${cmEm(y, 118, 1)}</div><div class="tt">${cmTi(['Copa do Mundo'], 58, 9)}<p><b>${nwe(tx)}</b><span>${nwe(NTSEDE[y] || 'Sede a definir')}</span></p></div></div>`;
}
const cmTabs = (tb, l) => { const c = l.some(x => x[0] === ui().sub.wcs) ? ui().sub.wcs : l[0][0]; return cmHead() + subs(l, c, 'wcs') + (c === 'art' ? cmArt() : tb(c)); };
const cmView = () => cmTabs(c => c === 'info' ? viewWC(1) : (ntLive('wc') || viewWC()) || panel('Ainda sem Copa neste save', '⏳', `<span class="mu">A próxima é a de ${cmFalta().y}. Enquanto isso, a aba Artes mostra a contagem e as Eliminatórias.</span>`), [['tab', 'Jogos e grupos'], ['art', 'Artes'], ['info', 'Como funciona']]);
Object.assign(A, { cmart() { const u = ui(); u.sub.wcs = 'art'; u.sub.at = null; if (G.av) u.avp = 'comp'; else { u.page = 'comp'; u.sub.ck = 'wc'; u.sub.creg = 'SE'; } render(); window.scrollTo(0, 0); } });

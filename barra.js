/* Gestão FC: a barra do próximo jogo (escudo, adversário e botão Jogar) com a identidade de cada campeonato.
   bjA(k) devolve class e style da barra; bjCup(k), a taça ao lado do botão. k = chave da competição (COMPS, seleções, femininas, ligas extras).
   O desenho fica em bjOf(k): fundo em faixa (arte nas duas pontas, meio limpo para o texto) e as cores. A forma e a letra do botão ficam no CSS (.bj-*).
   Competição nova: sem nada aqui, usa as cores dela em TH; com arte própria, um caso em bjMk. */
'use strict';

const BJ_FAM = { lib: 'lib', libp: 'lib', flib: 'lib', sula: 'sula', sulap: 'sula', copa: 'copa', copa20: 'copa', fcb: 'copa', mund: 'mund', fmund: 'mund', inter: 'inter', sup: 'sup', rec: 'rec', ucl: 'ucl', uel: 'uel', uecl: 'uecl', ENG: 'epl', c: 'sec', ESP: 'esp', cdr: 'rey', sesp: 'spe', kl: 'kl', wc: 'wc', cop: 'cop', b: 'bz', bpo: 'bz', fz: 'fz', ca: 'cam' };
// competições sem tema próprio: [faixa, fundo, segunda faixa, botão]
const BJ_COR = { fem: ['#8e2a8c', '#21083a', '#e0358b', '#ff8fd0'], wwc: ['#f2c94c', '#06382e', '#12806a', '#f7d566'], euro: ['#1f5fd0', '#0a1f5c', '#f2c230', '#ffd24a'], elim: ['#1c8a4c', '#062a1a', '#f2c230', '#f7d23e'], oly: ['#2f7de1', '#0a1d45', '#f2c230', '#ffd24a'],
  ss: ['#d7262e', '#1d3e8a', '#f2c230', '#ffd24a'], facup: ['#c8102e', '#1b2b5e', '#ffffff', '#ffffff'], csh: ['#c8102e', '#1b2b5e', '#ffffff', '#ffffff'], eflc: ['#19a978', '#0b5c43', '#e8e8e8', '#8df2cd'], cit: ['#009246', '#0a3b8c', '#e8e8e8', '#ffffff'], sita: ['#e8e8e8', '#0a3b8c', '#009246', '#ffffff'],
  dfb: ['#dd0000', '#1a1210', '#ffce00', '#ffce00'], dfls: ['#ffce00', '#1a1210', '#dd0000', '#ffce00'], cdf: ['#ed2939', '#002395', '#e8e8e8', '#ffffff'], tdc: ['#e8e8e8', '#002395', '#ed2939', '#ffffff'], usup: ['#8fa8ff', '#0b1e5b', '#ffffff', '#ffffff'] };
// estaduais (menos o Paulistão): cores da bandeira do estado
const BJ_UF = { AC: 'yag', AL: 'rbw', AM: 'rbw', AP: 'yga', BA: 'rbw', CE: 'ygw', DF: 'ygw', ES: 'pbw', GO: 'ygb', MA: 'rkw', MG: 'rRw', MS: 'gby', MT: 'gby', PA: 'rRw', PB: 'rkw', PE: 'ybr', PI: 'ygb', PR: 'gGw', RJ: 'wbc', RN: 'wGy', RO: 'gby', RR: 'ygr', RS: 'rGy', SC: 'rRG', SE: 'ygb', TO: 'ybw' };
const BJ_TI = { g: '#15803f', G: '#0f5c34', a: '#1b9a52', y: '#ffd23f', r: '#e02d35', R: '#6d0f1a', b: '#154aa8', c: '#5fb0ff', w: '#ffffff', k: '#241a1b', p: '#ff8fb6' };
const bjUf = k => { const t = BJ_UF[k.slice(1, 3)] || (k in UF2 ? 'rkw' : ''); if (!isUF(k) || !t) return null; const [a, b, c] = [...t].map(x => BJ_TI[x]); return [a, b, c, t.includes('y') ? BJ_TI.y : '#ffffff']; };
const bjKey = k => { if (k !== 'est') return k; const C = G.cx && G.cx.est, u = C ? C.uf || (T(C.teams[0]) || {}).uf : me().uf; return 'u' + u; };
const BJ_CUP = { lib: 'lib', sula: 'sula', copa: 'cbr', mund: 'mund', sup: 'sup', rec: 'rec', ucl: 'ucl', uel: 'uel', uecl: 'uecl', epl: 'epl', sec: 'sec', esp: 'esp', rey: 'rey', spe: 'spe', pau: 'pau', wc: 'wc', cop: 'cop', bz: 'srb', fz: 'fz', olr: 'oly', olp: 'oly', cam: 'ca' };
const _bjO = {};
const bjFam = k => isSP(k) ? 'pau' : k === 'oly' ? ogP() ? 'olp' : 'olr' : BJ_FAM[k] || (AR_LG[k] ? 'liga' : 'x');
const bjUrl = (w, s, d) => "url('data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 64" width="${w}" height="64">${d ? `<defs>${d}</defs>` : ''}${s}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
const bjL = (w, s, d) => bjUrl(w, s, d) + ' left center/auto 100% no-repeat', bjR = (w, s, d) => bjUrl(w, s, d) + ' right center/auto 100% no-repeat';
const bjN = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const bjG = (id, a, x) => `<linearGradient id="${id}" ${x || 'x2="1" y2="0"'}>${a.map(([o, c, p]) => `<stop offset="${o}" stop-color="${c}"${p == null ? '' : ` stop-opacity="${p}"`}/>`).join('')}</linearGradient>`;

// [fundo, letra, letra menor, botão, letra do botão, borda]
function bjMk(k, f) {
  if (EX_K.includes(f)) return exBar(f); if (f === 'cam') return kaBar();
  if (f === 'lib') {   // preto com as fitas douradas entrando pelos lados
    const g = bjG('a', [[0, '#7a4c08'], [.45, '#ffdc85'], [.6, '#c98a1c'], [1, '#6b430a']], 'x2="1" y2="1"');
    return [`${bjL(70, '<g fill="url(#a)"><path d="M0 0h12Q30 34 8 64H0z" opacity=".75"/><path d="M20 0h6Q46 34 22 64h-5Q38 34 20 0z" opacity=".5"/></g>', g)},${bjR(230, '<g fill="url(#a)"><path d="M230 0h-74Q196 24 178 64h52z" opacity=".8"/><path d="M142 0h7Q188 26 166 64h-6Q180 26 142 0z" opacity=".75"/><path d="M118 0h4Q168 28 146 64h-3Q162 28 118 0z" opacity=".5"/></g>', g)},radial-gradient(60% 160% at 45% 0,#3b2a0b,transparent),#0b0804`, '#fff', '#ecd9a8', 'linear-gradient(180deg,#fff0bf,#e9b449 55%,#c48422)', '#201402', '#a87a26'];
  }
  if (f === 'fz') {   // azul-marinho com as faixas das duas finalistas nas pontas
    const S = typeof G !== 'undefined' && G && G.year ? fzS() : {}, x = S.a ? fzCores(S.a) : [FZ_PAD[0][0], FZ_OU], z = S.b ? fzCores(S.b) : FZ_PAD[1], p = (c, x0, w) => `<path d="M${x0} 0h${w}l22 64h-${w}z" fill="${c}"/>`, q = (c, x0, w) => `<path d="M${x0} 0h${w}l-22 64h-${w}z" fill="${c}"/>`;
    return [`${bjL(90, p(x[0], -26, 14.500) + p(x[1], -12, 9.500) + p(FZ_OU, 1, 2))},${bjR(230, q(z[0], 214, 26) + q(z[1], 200, 14.500) + q(FZ_OU, 193, 2) + '<path d="M150 0L40 64h60zM150 0l-20 64h40z" fill="#4a48e0" opacity=".28"/>')},radial-gradient(70% 170% at 60% 0,#1a1890,transparent),#03003a`, '#fff', '#cfd2f5', 'linear-gradient(180deg,#ffd777,#eeb128 55%,#cf9322)', '#03003a', '#4b49c8'];
  }
  if (f === 'sula') {   // azul em facetas; a estrela dourada fica atrás da taça (.bj-sula .bjc)
    const t = [[10, 0, 44, 0, 22, 40], [70, 64, 104, 18, 128, 64], [96, 0, 150, 0, 118, 34], [150, 64, 176, 20, 205, 64], [160, 0, 222, 0, 200, 38]].map((p, i) => `<path d="M${p[0]} ${p[1]}L${p[2]} ${p[3]} ${p[4]} ${p[5]}z" fill="${i % 2 ? '#020a4a' : '#3b66ff'}" opacity="${i % 2 ? .4 : .32}"/>`).join('');
    return [`${bjR(230, t)},${bjL(90, '<path d="M0 0h38L0 46z" fill="#3b66ff" opacity=".4"/><path d="M0 64l34-30 30 30z" fill="#020a4a" opacity=".45"/>')},linear-gradient(100deg,#0a2090,#1542d8 60%,#0b249f)`, '#fff', '#d3dfff', 'linear-gradient(180deg,#fff3bd,#ffc42e 60%,#eda81c)', '#04103f', '#5b82ff'];
  }
  if (f === 'copa') return [`${bjR(230, '<path d="M230 0H120q-6 34 26 40t30 24h54z" fill="#ffd91a"/><path d="M230 0h-46q4 30 46 34z" fill="#0fae4b"/><path d="M96 64Q120 40 150 64z" fill="#0fae4b"/>')},${bjL(80, '<path d="M0 0h46Q40 20 0 22z" fill="#ffd91a"/><path d="M0 64V44q24 0 28 20z" fill="#0b2a6b"/>')},linear-gradient(100deg,#ff8b1f,#ff7414)`, '#0a1f57', '#0a1f57', '#0a1f57', '#fff', '#ffb45e'];   // laranja com as formas amarela, verde e azul
  if (f === 'mund') {   // preto com as linhas curvas douradas
    const c = (x, y, r, n) => `<g fill="none" stroke="url(#a)">${bjN(n, i => `<circle cx="${x}" cy="${y}" r="${r + i * 7}" stroke-width="${(2.6 - i * 2 / n).toFixed(1)}" opacity="${(.95 - i * .8 / n).toFixed(2)}"/>`)}</g>`, g = bjG('a', [[0, '#ffe6a0'], [1, '#b57f24']], 'x2="1" y2="1"');
    return [`${bjR(230, c(214, 78, 34, 11), g)},${bjL(80, c(-26, -10, 26, 7), g)},radial-gradient(50% 170% at 100% 100%,#5c4313,transparent),#0c0904`, '#fff', '#eadcb8', 'linear-gradient(180deg,#fff1cc,#e9bd5c)', '#1a1204', '#80602a'];
  }
  if (f === 'inter') return [`${bjR(230, '<circle cx="190" cy="250" r="214" fill="url(#c)" stroke="#f0b468" stroke-width="1.6"/>' + bjN(16, i => `<circle cx="${20 + i * 53 % 205}" cy="${4 + i * 17 % 30}" r="${(.5 + i % 3 * .4).toFixed(1)}" fill="#f3c78f"/>`), '<radialGradient id="c" cx=".5" cy="0" r=".3"><stop offset="0" stop-color="#a9622a"/><stop offset="1" stop-color="#2a160a"/></radialGradient>')},linear-gradient(90deg,#120b07,#2c180c)`, '#fff', '#ecd6bf', 'linear-gradient(180deg,#ffe2bd,#e09a55 70%,#c07c3c)', '#1c0e05', '#7d4d28'];   // horizonte do planeta
  if (f === 'sup') return [`${bjR(230, '<path d="M120 64L184 0h46v64z" fill="#050505"/><path d="M112 64L176 0h3l-64 64z" fill="url(#a)"/><path d="M98 64L162 0h1.500L99.500 64z" fill="#dcb561" opacity=".5"/>', bjG('a', [[0, '#f3d998'], [1, '#a87c30']]))},linear-gradient(100deg,#212527,#30373a)`, '#fff', '#ddd3bf', 'linear-gradient(90deg,#efd28f,#cfa656 60%,#bb8d3b)', '#14100a', '#7c6638'];   // grafite e preto na diagonal
  if (f === 'rec') return [`${bjR(230, `<g fill="none" stroke="#a9e0ff">${bjN(11, i => `<path d="M${40 + i * 12} 70Q${110 + i * 9} ${50 - i * 3} 236 ${-26 + i * 9}" stroke-width="${(.7 + i * 7 % 4 * .7).toFixed(1)}" opacity="${(.25 + i * 5 % 6 * .1).toFixed(2)}"/>`)}</g>`)},linear-gradient(100deg,#07338f,#0d55c4 55%,#2f9bf5)`, '#fff', '#d8ecff', 'linear-gradient(180deg,#fff 40%,#cfeaff)', '#04205f', '#5ab4ff'];   // riscos de luz
  if (f === 'ucl') return [`${bjR(230, `<g fill="none" stroke="url(#a)">${bjN(13, i => `<path d="M${86 + i * 9} 68Q${142 + i * 8} ${58 - i * 3} ${150 + i * 9} -4" stroke-width="${(1 + i * 7 % 5 * .5).toFixed(1)}"/>`)}</g>`, '<linearGradient id="a" gradientUnits="userSpaceOnUse" x1="90" x2="230" y1="0" y2="0"><stop offset="0" stop-color="#2c3dff"/><stop offset=".3" stop-color="#7df0ff"/><stop offset=".5" stop-color="#f7f3a0"/><stop offset=".68" stop-color="#ff3d6e"/><stop offset="1" stop-color="#5b2bff"/></linearGradient>')},${bjL(90, `<g fill="none" stroke="#5f78ff" stroke-opacity=".6">${bjN(8, i => `<path d="M${-6 + i * 8} -4Q${14 + i * 6} ${26 + i * 3} -6 ${30 + i * 8}"/>`)}</g>`)},linear-gradient(100deg,#05087c,#0a17c9)`, '#fff', '#cfd8ff', '#fff', '#04055c', '#4d62ff'];   // linhas de luz coloridas
  if (f === 'uel') return [`${bjR(230, `<g fill="none" stroke-linejoin="miter">${bjN(8, i => { const d = `M${70 + i * 16} 70L${112 + i * 14} ${6 + i * 3} ${140 + i * 13} 70`, c = i % 2 ? '#ff9a2e' : '#ff5200'; return `<path d="${d}" stroke="${c}" stroke-opacity=".22" stroke-width="6"/><path d="${d}" stroke="${c}" stroke-width="${(2.6 - i * .2).toFixed(1)}"/>`; })}</g>`)},${bjL(70, `<g fill="none" stroke="#ff6900">${bjN(4, i => `<path d="M-4 ${44 - i * 11}L${40 - i * 10} -4" stroke-width="${(2.4 - i * .4).toFixed(1)}"/>`)}</g>`)},radial-gradient(70% 150% at 60% 120%,#8a1c00,transparent),#0a0504`, '#fff', '#f0ddd0', '#ff6900', '#0a0605', '#a34610'];   // linhas de luz laranja
  if (f === 'uecl') return [`${bjR(230, `<g fill="none">${uecFita(10, [60, 70, 110, 60, 130, 10, 236, -6], [150, 70, 176, 62, 190, 44, 236, 40], .8, 4, 'url(#a)')}${uecFita(7, [120, -6, 150, 30, 190, 54, 236, 58], [196, -6, 206, 8, 220, 16, 236, 20], .8, 3, 'url(#a)', .8)}</g>`, bjG('a', [[0, '#00ffa8'], [1, '#12e02a']]))},${bjL(70, `<g fill="none">${uecFita(6, [-6, 20, 10, 24, 30, 50, 34, 70], [-6, 52, 0, 54, 8, 60, 10, 70], .8, 3, '#00d43a')}</g>`)},radial-gradient(70% 150% at 60% 120%,#00643c,transparent),#000f0a`, '#fff', '#cfe9db', '#00d02c', '#00140c', '#0b7a3c'];   // ondas de luz verdes
  if (f === 'epl') {   // roxo com a faixa em raio
    const b = 'M62 -2h46l28 32h-17l32 36h-48l-30 -34h17z', s = bjN(3, i => `<path d="${b}" transform="translate(${i * 56} 0)" fill="url(#g)"/>`);
    return [`${bjR(230, s, bjG('g', [[0, '#b06bff'], [1, '#6a1fc9', .7]], 'x2="0" y2="1"'))},${bjL(70, `<path d="${b}" transform="translate(-84 0)" fill="#9747ff"/>`)},#37003c`, '#fff', '#dccbea', 'linear-gradient(95deg,#e2ff2b,#5dfa62 45%,#3ff0e0)', '#37003c', '#7a35e0'];
  }
  if (f === 'sec') {   // manchas que somem para o meio e o risco amarelo
    const m = (w, y, a, b) => [`<g mask="url(#m)"><svg width="${w}" height="64" viewBox="${y} ${w} 64">${cscMancha(400, 420, 9, 33, '#2420ac', 60)}</svg></g>`, `${a ? bjG('a', [[b, '#fff'], [a, '#000']]) : bjG('a', [[a, '#000'], [b, '#fff']])}<mask id="m"><path fill="url(#a)" d="M0 0h${w}v64H0z"/></mask>`], R0 = m(230, '60 90', 0, .45), L0 = m(110, '0 10', 1, .4);
    return [`${bjR(230, R0[0] + '<path d="M118 64L150 0h9l-32 64z" fill="#fff84d"/><path d="M134 64L166 0h3l-32 64z" fill="#fff84d" opacity=".55"/>', R0[1])},${bjL(110, L0[0], L0[1])},linear-gradient(100deg,#00006a,#0c0c9c)`, '#fff', '#d9d8ff', '#fff84d', '#00005e', '#3f3bd8'];
  }
  if (f === 'pau') return ['radial-gradient(26% 150% at 74% 110%,#ff5a12 0,#e0461caa 45%,transparent),radial-gradient(22% 130% at 58% -10%,#e0269a 0,#a11fc088 50%,transparent),radial-gradient(20% 150% at -3% 60%,#ff2d78 0,#a11fc099 50%,transparent),linear-gradient(100deg,#1b14d8,#0d0798 60%,#1508c4)', '#fff', '#dcdaff', 'linear-gradient(95deg,#ff2d78,#ff5a12)', '#fff', '#5a52ff'];   // manchas rosa e laranja
  if (f === 'esp') return [`${ofOn() ? bjR(230, `<path fill="#ff4b44" d="${ES_M.ll[2]}" transform="translate(66 -22) scale(1.15)"/>`) + ',' : ''}linear-gradient(100deg,#03031f,#0a0a34)`, '#fff', '#d3d5ec', '#ff4b44', '#08082b', '#3b3b78'];   // o símbolo gigante em coral
  if (f === 'rey') {   // roxo-escuro com as barras e a alça da taça em vermelho
    const p = '<path d="M0 6h34v9H0zM0 24h34v24q0 10 8 18H0z"/><path d="M42 6h7v40q0 14 9 20h-9q-7-8-7-20z"/>', g = bjG('a', [[0, '#e0163c'], [1, '#8a0f30']], 'x2="0" y2="1"');
    return [`${bjL(70, `<g fill="url(#a)" transform="translate(-22 0)">${p}</g>`, g)},${bjR(230, `<g fill="url(#a)" transform="matrix(-1 0 0 1 230 0) scale(2.300 1)">${p}</g>`, g)},#231d33`, '#fff', '#dcd6ec', '#ffd100', '#1d172c', '#7d1b3c'];
  }
  if (f === 'spe') return [`${bjR(230, '<path fill="#ff2d0a" d="M230 0v40L96 64z"/><path fill="#a59d92" d="M150 64L230 42v22zM128 0l44 0-62 34z"/>')},${bjL(70, '<path fill="#a59d92" d="M0 4l40 24L0 46z"/><path fill="#ff2d0a" d="M40 30L0 50v14h22z"/>')},#14151f`, '#fff', '#dcd6cd', '#ff2d0a', '#fff', '#5b4a48'];   // triângulos vermelhos e cinza
  if (f === 'kl') return [`${bjR(230, `<path d="M92 64L134 0h96v64z" fill="#0a0a0b"/>${bjN(9, i => `<path d="M${98 + i * 11} 64L${140 + i * 11} 0h4.500L${102.5 + i * 11} 64z" fill="#f3b63a" opacity="${(1 - i * .08).toFixed(2)}"/>`)}`)},${bjL(120, '<path d="M0 0h46L18 64H0z" fill="#2a2a2e"/><path d="M46 0h40L52 64H18z" fill="#1d1d20"/>')},#151517`, '#fff', '#d9d3c4', '#f3b63a', '#121212', '#77602c'];   // facetas e riscos dourados
  if (f === 'wc') {   // cores chapadas em quartos de círculo (Copa do Mundo de seleções)
    const q = (x, y, r, a, c) => `<path fill="${c}" d="M${x} ${y}${['h' + r + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + r), 'v' + r + 'A' + r + ' ' + r + ' 0 0 1 ' + (x - r) + ' ' + y, 'h-' + r + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y - r), 'v-' + r + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y][a]}z"/>`;
    return [`${bjR(230, q(70, 64, 32, 3, '#6200ea') + q(134, 64, 32, 2, '#e91e63') + q(102, 0, 32, 0, '#ff3d00') + '<path fill="#3351ff" d="M134 0h32v32h-32z"/>' + q(166, 32, 32, 3, '#ff3d00') + q(198, 32, 32, 0, '#64ffda') + q(166, 64, 32, 3, '#3351ff') + '<path fill="#6200ea" d="M198 32h32v32h-32z"/>' + q(198, 32, 32, 3, '#e91e63'))},${bjL(60, q(0, 0, 32, 0, '#3351ff') + q(0, 64, 32, 3, '#ff3d00'))},#10164f`, '#fff', '#e4e9ff', '#b1ee00', '#000000', '#3351ff'];
  }
  if (f === 'cop') {   // roxo com os quadrados e quartos de círculo (Copinha)
    const p = (l, z) => l.map(([x, y, t, c]) => `<g transform="scale(${z})">${coPc(x, y, t, CO[c])}</g>`).join('');
    return [`${bjR(230, p([[3, 0, '1', 'p'], [4, 1, '3', 'c'], [5, 0, '4', 'a'], [6, 1, 'q', 'a'], [5, 1, '2', 'p'], [6, 0, '2', 'o']], 32))},${bjL(48, p([[0, 1, '2', 'a'], [0, 0, '3', 'p']], 32))},#9100e6`, '#fff', '#ecdcff', '#ffe128', '#5a0099', '#b94dff'];
  }
  if (f === 'bz') return [`${bjR(230, `<g fill="none" stroke="#6a58ff" stroke-opacity=".75" stroke-width="2.6">${bjN(12, i => `<path d="M${20 + i * 13} 72Q${96 + i * 11} ${46 - i * 3} 238 ${64 - i * 11}"/>`)}</g>`)},${bjL(40, '<path d="M0 0h7v64H0z" fill="#fff04a"/>')},linear-gradient(100deg,#2200c4,#2f10ee 60%,#2200c4)`, '#fff', '#d9d6ff', '#fff04a', '#0b0560', '#5b46ff'];   // azul-elétrico com linhas curvas e a tarja amarela (Série B)
  if (f === 'liga') {   // losangos em tom sobre tom
    const q = AR_LG[k], d = (x, y, r) => [1, .74, .48, .22].map((z, i) => `<path d="M${x} ${(y - r * z).toFixed(1)}L${(x + r * z).toFixed(1)} ${y} ${x} ${(y + r * z).toFixed(1)} ${(x - r * z).toFixed(1)} ${y}z" fill="${q[i % 2 ? 0 : i ? 3 : 2]}" opacity="${i === 2 ? .85 : 1}"/>`).join('');
    return [`${bjR(230, d(88, 64, 26) + d(138, 14, 44) + d(214, 50, 50))},${bjL(70, d(0, 52, 34))},linear-gradient(100deg,${q[0]},${q[1]})`, '#fff', _hex(_hsl(q[1])[0], .8, .88), q[3], q[0], q[2]];
  }
  // demais: faixas inclinadas com as cores da própria competição
  if (k === 'oly') return ogBarra(); const X0 = BJ_COR[k] || bjUf(k), T0 = TH[k] && thOf(k), c = X0 || (T0 ? TH[k].c : ['#2dd36f', '#0b1a12', '#f2c230']), dk = _hsl(X0 ? c[1] : T0 ? c[TH[k].b] : c[1]), c2 = c.length > 3 && !X0 ? c[3] : c[X0 ? 2 : 1];
  const bg = _hex(dk[0], Math.min(.75, dk[1]), .1), b2 = _hex(dk[0], Math.min(.8, dk[1]), .2), ac = X0 ? c[3] : T0 ? T0.ac : c[0];
  return [`${bjR(230, `<path d="M104 64L150 0h44l-46 64z" fill="${c[0]}"/><path d="M156 64L202 0h14l-46 64z" fill="${c2}"/><path d="M88 64L134 0h6L94 64z" fill="${c2}" opacity=".7"/>`)},${bjL(60, `<path d="M0 0h20L0 28z" fill="${c[0]}"/><path d="M0 36L26 0h7L0 46z" fill="${c2}"/>`)},linear-gradient(100deg,${bg},${b2})`, '#fff', _hex(dk[0], .3, .84), ac, bg, _hex(dk[0], Math.min(.6, dk[1]), .4)];
}
function bjOf(k) {
  k = bjKey(k); const id = k === 'cc' ? 'cc' + TH.cc.c[0] : k + (k === 'fz' ? fzId() : k === 'oly' ? ogId() : k === 'ca' ? kaId() : '') + (ofOn() ? '' : '-'); if (_bjO[id]) return _bjO[id];   // o criador de campeonato troca de cor; a La Liga muda com os logos oficiais desligados
  const f = bjFam(k), v = bjMk(k, f); return (_bjO[id] = { f, s: `--b0:${v[0]};--b1:${v[1]};--b2:${v[2]};--bb:${v[3]};--bt:${v[4]};--bl:${v[5]}` });
}
const bjTem = k => !!k && !!(TH[k] || BJ_COR[k] || BJ_FAM[k] || isUF(bjKey(k)));   // amistoso e afins: barra comum
function bjA(k) { if (!bjTem(k)) return 'class="act"'; const o = bjOf(k); return `class="act bj bj-${o.f}" style="${o.s}"`; }
function bjCup(k) {
  if (!bjTem(k)) return ''; const f = bjFam(k), l = k === 'liga' ? 'bra' : ['fcb', 'flib', 'fmund', 'copa20', ...BS_K].includes(k) ? '' : BJ_CUP[f];
  const h = f === 'kl' ? '<img class="arcup" src="taca-kings.svg" alt="">' : l ? arCupSvg(l, 58) : ''; return h ? `<span class="bjc" aria-hidden="true">${h}</span>` : '';
}
const bjD = d => fd(d).slice(0, 5);   // dia e mês: o ano já está no topo da tela e a linha cabe inteira
const bjCn = nm => nwe(String(nm).replace(/^UEFA /, '').replace(/ \((Copa São Paulo|Seleções|FA Cup).*\)$/, ''));   // nome curto da competição
const bjV = casa => `<i>${casa === 1 ? 'x' : casa ? 'Casa:' : 'Fora:'}</i> `;   // as letras das competições não têm arroba
// competição de uma data sem jogo do clube (rodada simulada) ou com jogo de um time extra (seleção, feminino, Kings League)
const BJ_FK = { cb: 'fcb', lib: 'flib', mund: 'fmund' };
function bjEv(ev, xm) {
  if (xm) return ev.type === 'nt' ? ev.k : ev.type === 'oly' ? 'oly' : ev.type === 'fr' ? (/^Elim/.test(xm.comp) ? 'elim' : null) : ev.type === 'fk' && BJ_FK[ev.w] ? BJ_FK[ev.w] : xm.tag === 'Kings League' ? 'kl' : 'fem';
  const k = evKey(ev) || (ev.type === 'nt' ? ev.k : ev.type === 'oly' ? 'oly' : null); return k && (COMPS[k] || BJ_COR[k]) ? k : null;
}

/* Gestão FC: a partida ao vivo com a cara de cada campeonato e o peso de cada jogo.
   alSkin(o) é chamada por liveCoach, liveMatch e xLive (index.html) e por ddOpen (temporada.js) depois de abrir a tela: veste o placar, os botões
   e guarda em ALC o que o campo animado usa (placas, corte do gramado, legendas, taça). Aqui só há visual: nada muda o resultado.
   CSS: bloco "partida ao vivo por campeonato" no index.html. Competição nova: uma linha em AL_F (ou só as cores em TH, que cai na família 'x' ou 'br'). */
'use strict';
let ALC = null, ALP = null;   // ALC: visual da partida aberta; ALP: o próximo jogo visto antes de o dia ser simulado (a tabela muda depois)

// ===================== letras: [família, peso, largura, px do nome, px do placar, maiúsculas] =====================
const AL_L = {
  liga: ['Liga', 900, 100, 24, 58, 1], noite: ['Noite', 400, 100, 21, 50, 1], faixa: ['Faixa', 400, 100, 19, 46, 1], verde: ['Verde', 400, 100, 16, 42, 1], premier: ['Premier', 800, 100, 17, 46, 0], seriec: ['SerieC', 800, 112, 15, 45, 1], gas: ['Gasoek', 400, 100, 14, 38, 1],
  mundo: ['Mundo', 900, 90, 16, 46, 1], rey: ['Rey', 600, 100, 18, 46, 1], bz: ['Bzona', 800, 100, 18, 50, 1], rfef: ['Rfef', 400, 100, 13, 36, 0], rei: ['Rei', 800, 100, 17, 46, 1], cop: ['Copinha', 800, 100, 18, 46, 1], america: ['America', 400, 100, 19, 46, 1], final: ['Final', 800, 100, 17, 46, 1], arch: ['Archivo', 800, 112, 15, 42, 0], disp: ['Rajdhani', 700, 100, 18, 48, 0]
};
const AL_FB = ",'Arial Narrow',system-ui,sans-serif";

// ===================== enfeite lateral do placar: desenho do lado esquerdo em 150 x 200 (o direito é espelhado) =====================
const alLn = (n, f, w) => Array.from({ length: n }, (_, i) => `<path d="${f(i)}" stroke-width="${w(i).toFixed(1)}" opacity="${(1 - i / n * .72).toFixed(2)}"/>`).join('');
const AL_O = {
  cam: c => kaOr(c),
  cop: () => ['', `<g transform="translate(0 40) scale(26)">${coPc(0, -2, 'q', CO.a) + coPc(1, -2, '3', CO.p) + coPc(0, -1, '3', CO.c) + coPc(0, 0, 'q', CO.p) + coPc(1, 0, '2', CO.a) + coPc(0, 1, '3', CO.o)}</g>`],
  lib: () => ['<linearGradient id="a" x2="1" y2="1"><stop stop-color="#5e3a06"/><stop offset=".4" stop-color="#ffd676"/><stop offset=".6" stop-color="#c98a1c"/><stop offset="1" stop-color="#2b1802"/></linearGradient>', '<g fill="url(#a)"><path d="M0 0h9c12 62 14 138 1 200H0z"/><path d="M0 24C26 78 26 134 0 190z" opacity=".5"/><path d="M0 148c26 10 50 28 66 52H46C34 184 18 172 0 164z" opacity=".85"/></g>'],
  sula: () => ['<linearGradient id="a" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset="1" stop-color="#c98a1c"/></linearGradient>', `<path d="M0 0h92L38 74zM0 52l70 60L0 176z" fill="#3a66ff" opacity=".3"/><path d="M70 0h60L92 70zM40 110l60 40-70 50z" fill="#020a4a" opacity=".34"/><path fill="url(#a)" d="${arStar(-2, 196, 46, .1)}"/>`],
  mund: () => ['<linearGradient id="a" x2="1" y2="1"><stop stop-color="#ffe6a0"/><stop offset="1" stop-color="#b57f24"/></linearGradient>', `<g fill="none" stroke="url(#a)">${Array.from({ length: 11 }, (_, i) => `<circle cx="-42" cy="104" r="${44 + i * 7}" stroke-width="${(2.8 - i * .2).toFixed(1)}" opacity="${(.95 - i * .08).toFixed(2)}"/>`).join('')}</g>`],
  ucl: c => [`<linearGradient id="a" gradientUnits="userSpaceOnUse" y2="200" x2="60"><stop stop-color="${c[0]}"/><stop offset=".3" stop-color="${c[1]}"/><stop offset=".5" stop-color="${c[2]}"/><stop offset=".72" stop-color="${c[3]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient>`, `<g fill="none" stroke="url(#a)">${alLn(13, i => `M-6 ${92 + i * 7}Q${26 + i * 5} ${112 + i * 6} ${58 + i * 5} 210`, i => 2.6 - i * .14)}${alLn(9, i => `M${74 - i * 8} -6Q${40 - i * 4} ${34 - i * 3} -6 ${56 - i * 6}`, i => 2.2 - i * .16)}</g>`],
  uel: c => [`<linearGradient id="a" x2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`, `<g fill="none" stroke="url(#a)">${alLn(9, i => `M${-14 + i * 9} 208L${12 + i * 7} ${96 + i * 10} ${52 + i * 5} 208`, i => 3.4 - i * .3)}${alLn(6, i => `M-6 ${66 - i * 11}L${70 - i * 11} -6`, i => 2.6 - i * .3)}</g>`],
  uecl: c => [`<linearGradient id="a" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`, `<g fill="none">${uecFita(11, [-6, 60, 40, 80, 50, 150, 130, 210], [-6, 150, 10, 160, 20, 190, 34, 210], .8, 3.6, 'url(#a)')}${uecFita(7, [-6, 70, 20, 60, 50, 30, 66, -6], [-6, 20, 4, 16, 14, 6, 20, -6], .8, 2.6, 'url(#a)', .8)}</g>`],
  copa: () => ['', '<path d="M0 118c34 2 56 26 52 50-2 14-6 24-10 32H0z" fill="#0fae4b"/><path d="M0 0h78C70 24 44 38 0 36z" fill="#ffd91a"/><path d="M0 44q44 2 62 28T132 96" stroke="#fff" stroke-opacity=".28" stroke-width="16" fill="none"/>'],
  sec: () => ['', '<path d="M0 0h58L0 116z" fill="#00302a"/><path d="M70 0h9L0 158v-18z" fill="#fff84d"/><path d="M90 0h4L0 188v-8z" fill="#fff84d" opacity=".6"/><path d="M22 0h12L0 68V44z" fill="#0f5a49"/>'],
  fz: (c, r) => { const S = fzS(), q = r ? S.b : S.a, a = q ? fzCores(q) : r ? FZ_PAD[1] : [FZ_PAD[0][0], FZ_OU]; return ['<linearGradient id="a" gradientUnits="userSpaceOnUse" x2="0" y2="200"><stop offset=".3" stop-color="#03003a" stop-opacity="0"/><stop offset=".46" stop-color="#03003a" stop-opacity=".8"/></linearGradient>', `<path d="M-62 0h34l44 200H-18z" fill="${a[0]}"/><path d="M-28 0h22l44 200H16z" fill="${a[1]}"/><path d="M0 0h5l44 200h-5z" fill="${FZ_OU}"/><path d="M-62 0H5l44 200H-18z" fill="url(#a)"/>`]; },   // escurece na altura dos nomes, para o branco aparecer sobre qualquer bandeira
  rec: () => ['', `<g fill="none" stroke="#a9e0ff">${alLn(12, i => `M-6 ${30 + i * 15}Q60 ${70 + i * 5} 150 ${20 + i * 14}`, i => 2.6 - i * .15)}</g>`],
  kl: () => ['', '<g fill="#f3b63a"><path d="M0 0h46L0 78z" opacity=".95"/><path d="M58 0h9L0 114V98z"/><path d="M78 0h4L0 140v-8z"/></g>'],
  bz: () => ['', `<g fill="none" stroke="#6a58ff">${alLn(13, i => `M-8 ${60 + i * 12}Q${54 + i * 3} ${72 + i * 11} ${70 + i * 5} 210`, i => 4.2 - i * .16)}</g><path d="M0 0h9v52H0z" fill="#fff04a"/>`],
  esp: () => ['', ofOn() ? `<path transform="translate(-92 6) scale(1.95)" fill="#dd2a26" d="${ES_M.ll[2]}"/>` : '<path fill="#dd2a26" d="M0 200L98 0h46L46 200z"/>'],
  clas: () => { const r = lvRng(1902); let p = '', q = ''; for (let x = 0; x < 17; x++) for (let y = 0; y < 20; y++) if (r() > Math.hypot(x, 19 - y) / 15 + .06) p += `M${x * 7} ${60 + y * 7}h5.400v5.400h-5.400z`; for (let a = 0; a < 9; a++) for (let i = 0; i < 4; i++) { const t = .05 + a * .2, d = 26 + i * 24, c = Math.cos(t), s = Math.sin(t), P0 = (u, v) => `${(c * u - s * v).toFixed(1)} ${(s * u + c * v).toFixed(1)}`; q += `M${P0(d, 0)}L${P0(d + 8, 2 + i)} ${P0(d + 20, 0)} ${P0(d + 8, -2 - i)}z`; } return ['', `<path d="M0 0h118Q104 66 0 96z" fill="#3f3c30"/><path fill="#ff4b00" d="${q}${p}"/>`]; },
  mdo: c => ['', c.map((x, i) => `<path d="M0 ${200 - (c.length - i) * 30}A${(c.length - i) * 22} ${(c.length - i) * 30} 0 0 1 ${(c.length - i) * 22} 200H0z" fill="${x}"/>`).join('')],
  x: c => ['', `<path d="M0 0h70L0 70z" fill="${c[0]}"/><path d="M84 0h22L0 106V84z" fill="${c[1]}"/><path d="M0 200v-46l46 46z" fill="${c[0]}"/><path d="M0 142v-18l76 76H58z" fill="${c[1]}"/>`]
};
function alOrn(n, c, one) {   // one: o lado direito não é espelhado (marcas)
  const f = AL_O[n]; if (!f) return ''; const [d, s] = f(c), id = 'al' + (++arN), v = x => x.replace(/id="a"/g, `id="${id}"`).replace(/#a\)/g, `#${id})`), svg = k => `<svg class="alo ${k}" viewBox="0 0 150 200" aria-hidden="true"><defs>${v(d)}</defs>${v(f.length > 1 && k === 'r' ? f(c, 1)[1] : s)}</svg>`;   // com dois argumentos, o lado direito tem as próprias cores
  return svg('l') + (one ? '' : svg('r'));
}

// ===================== visual de cada família =====================
// l letra • bg fundo do placar • s faixas de cima e de baixo • n cor do nome • ac destaque, ak texto sobre ele • t moldura do escudo • p placar [fundo, número]
// r cantos dos botões • o enfeite [nome, cores] • g gramado [corte, escuro, claro] • b placas do campo [fundo, letra] • c legenda do campo (sq, pill, cut, leaf)
const AL_G = ['#1b7339', '#20813f'];
const AL_F = {
  cop: { l: 'cop', bg: '#9100e6', s: '#5a0099', ac: '#ffe128', ak: '#4b0082', p: ['#ffe128', '#5a0099'], r: '0 14px 14px 14px', o: ['cop'], g: ['q', '#1c753a', '#249049'], b: ['#ffe128', '#7a00c4'], c: 'leaf' },
  esp: { l: 'liga', bg: 'linear-gradient(168deg,#ff5a52,#f8403a)', s: '#03031f', ac: '#ff5a52', ak: '#03031f', mb: '#fff', p: ['#03031f', '#fff'], r: '0', o: ['esp', 0, 1], g: ['v18', '#1c753a', '#238a45'], b: ['#e8322d', '#fff'], c: 'sq' },
  clas: { l: 'liga', bg: '#000', s: '#14130d', n: '#ece0a4', ac: '#ff4b00', ak: '#000', p: ['none', '#ece0a4'], r: '0', o: ['clas'], g: ['v18', '#1a6e36', '#1f7d3e'], b: ['#000', '#ff6a26'], c: 'sq' },
  rey: { l: 'rey', arte: 1, s: '#1d172c', ac: '#ffd100', ak: '#1d172c', p: ['#d8103a', '#fff'], r: '0', g: ['h', '#1a7038', '#21803f'], b: ['#b80c30', '#fff'], c: 'sq' },
  spe: { l: 'rfef', arte: 1, s: '#0b0c13', ac: '#ff5638', ak: '#0b0c13', p: ['#ff2d0a', '#fff'], r: '0', g: ['d', '#1a7038', '#21803f'], b: ['#14151f', '#ff6a4d'], c: 'cut' },
  ucl: { l: 'noite', bg: 'linear-gradient(120deg,#0a17c9,#03066f 45%,#050a9a)', s: 'rgba(3,4,80,.78)', ac: '#6df3ff', ak: '#04055c', p: ['none', '#fff'], r: '0', o: ['ucl', ['#2436ff', '#7df0ff', '#f7f3a0', '#ff3d6e']], g: ['x', '#186c3a', '#1e7b43'], b: ['#0a14b4', '#fff'], c: 'sq' },
  uyl: { l: 'noite', bg: 'linear-gradient(120deg,#143a80,#0a1a3f 55%,#12306f)', s: 'rgba(5,13,34,.78)', ac: '#8fc0ff', ak: '#071430', p: ['none', '#fff'], r: '0', o: ['ucl', ['#3f6bd0', '#7fb6ff', '#ffffff', '#7fe0d0']], g: ['x', '#186c3a', '#1e7b43'], b: ['#0a1a3f', '#9cc8ff'], c: 'sq' },
  uel: { l: 'faixa', bg: 'radial-gradient(90% 100% at 50% 112%,#a02200,#2c0600 48%,#080403)', s: 'rgba(8,4,3,.8)', ac: '#ff8a2b', ak: '#140700', p: ['#ff6900', '#fff'], r: '0', o: ['uel', ['#ff3d00', '#ff9a2e']], g: ['v8', '#1a6f37', '#1f7d3e'], b: ['#120604', '#ff8a2b'], c: 'cut' },
  uecl: { l: 'verde', bg: 'radial-gradient(90% 100% at 50% 112%,#007a48,#002a1a 50%,#000a07)', s: 'rgba(0,14,9,.82)', ac: '#2bf07a', ak: '#00140c', p: ['#00be14', '#00140c'], r: '0 10px 0 10px', o: ['uecl', ['#00d43a', '#00ffa8']], g: ['v8', '#1a6f37', '#1f7d3e'], b: ['#00140c', '#2bf07a'], c: 'cut' },
  epl: { l: 'premier', arte: 1, s: 'rgba(36,0,40,.86)', ac: '#6fe9ff', ak: '#2a002e', p: ['#fff', '#37003c'], r: '8px', g: ['x', '#1c753a', '#25894a'], b: ['#37003c', '#fff'], c: 'leaf' },
  sec: { l: 'seriec', arte: 1, s: 'rgba(0,0,78,.82)', ac: '#fff84d', ak: '#00005e', p: ['#fff84d', '#00005e'], r: '9px', o: ['sec'], g: ['d', '#1a7038', '#228341'], b: ['#00302a', '#fff200'], c: 'pill' },
  lib: { l: 'disp', bg: 'radial-gradient(75% 110% at 50% 30%,#4a350d,#171005 62%,#070503)', s: 'rgba(5,4,2,.7)', ac: '#f3c65f', ak: '#1a1204', p: ['none', 'g'], r: '6px', o: ['lib'], g: ['h', '#186935', '#1d763b'], b: ['#120c04', '#f3c65f'], c: 'cut' },
  sula: { l: 'disp', bg: 'radial-gradient(75% 110% at 50% 30%,#2453f0,#0b249f 60%,#040c47)', s: 'rgba(3,10,56,.76)', ac: '#ffd24a', ak: '#04103f', p: ['none', 'g'], r: '6px', o: ['sula'], g: ['d', '#1a7038', '#1f7d3e'], b: ['#0a2090', '#ffd24a'], c: 'cut' },
  mund: { l: 'disp', bg: 'radial-gradient(75% 110% at 50% 30%,#33250b,#0f0b05 60%,#040302)', s: 'rgba(5,4,2,.72)', ac: '#f0c566', ak: '#120d04', p: ['none', 'g'], r: '99px', o: ['mund'], g: ['c', '#196b36', '#1e793d'], b: ['#0a0703', '#f0c566'], c: 'pill' },
  inter: { l: 'disp', bg: 'radial-gradient(70% 90% at 50% 125%,#b4682c,#3a1f0f 60%,#0c0806)', s: 'rgba(12,8,6,.74)', ac: '#e7a866', ak: '#140b06', p: ['none', '#ffe2bd'], r: '99px', g: ['c', '#196b36', '#1e793d'], b: ['#140b06', '#e7a866'], c: 'pill' },
  copa: { l: 'disp', bg: 'linear-gradient(135deg,#ff8b1f,#ff6a10)', s: '#0a1f57', n: '#0a1f57', ac: '#ffd91a', ak: '#0a1f57', p: ['#0a1f57', '#fff'], r: '14px', o: ['copa'], g: ['c', '#1b7339', '#228544'], b: ['#0a1f57', '#ffd91a'], c: 'pill' },
  sup: { l: 'rei', bg: 'linear-gradient(115deg,#30373a 49.8%,#050505 50%)', s: 'rgba(5,5,5,.72)', ac: '#dcb561', ak: '#0a0a0a', p: ['linear-gradient(90deg,#e2c27c,#b98d3f)', '#0a0a0a'], r: '4px', g: ['d', '#196c36', '#1f7b3e'], b: ['#050505', '#dcb561'], c: 'cut' },
  rec: { l: 'disp', bg: 'radial-gradient(80% 120% at 50% 40%,#2487e0,#0d55c4 50%,#05226e)', s: 'rgba(3,24,84,.78)', ac: '#a9e0ff', ak: '#04205f', p: ['#fff', '#0a3fa8'], r: '10px', o: ['rec'], g: ['h', '#1a7038', '#20803f'], b: ['#06297c', '#fff'], c: 'pill' },
  pau: { l: 'gas', arte: 1, s: 'rgba(12,7,110,.8)', ac: '#ffb27d', ak: '#1a0878', p: ['linear-gradient(95deg,#e01f66,#e8480a)', '#fff'], r: '99px', g: ['d', '#1b7339', '#23854a'], b: ['#1710c0', '#fff'], c: 'pill' },
  mdo: { l: 'mundo', bg: '#3351ff', s: '#000', ac: '#b1ee00', ak: '#000', p: ['#000', '#b1ee00'], r: '14px 14px 0 14px', o: ['mdo', ['#7a1212', '#d60000', '#b388ff', '#b1ee00']], g: ['q', '#1c753a', '#249049'], b: ['#000', '#b1ee00'], c: 'leaf' },
  mdf: { l: 'mundo', bg: '#6200ea', s: '#000', ac: '#64ffda', ak: '#000', p: ['#000', '#64ffda'], r: '14px 14px 0 14px', o: ['mdo', ['#1a237e', '#e91e63', '#ffab91', '#64ffda']], g: ['q', '#1c753a', '#249049'], b: ['#000', '#64ffda'], c: 'leaf' },
  fz: { l: 'final', arte: 1, s: 'rgba(3,0,58,.82)', ac: '#eeb128', ak: '#03003a', p: ['none', '#fff'], r: '10px', o: ['fz'], g: ['h', '#1a7038', '#21803f'], b: ['#03003a', '#eeb128'], c: 'cut' },
  bz: { l: 'bz', bg: 'linear-gradient(160deg,#2f10ee,#2200c4 50%,#160a86)', s: 'rgba(8,4,72,.84)', ac: '#fff04a', ak: '#0b0560', p: ['none', '#fff'], r: '3px', o: ['bz'], g: ['v18', '#1a7038', '#22823f'], b: ['#2200c4', '#fff04a'], c: 'sq' },
  kl: { l: 'noite', bg: 'k', s: 'rgba(0,0,0,.7)', ac: '#f3b63a', ak: '#121212', p: ['none', '#fff'], r: '0', o: ['kl'], g: ['v8', '#1d5f3c', '#236b45'], b: ['#070708', '#f3b63a'], c: 'sq' },
  fr: { l: 'disp', bg: 'linear-gradient(#26323d,#1a232c)', s: 'rgba(10,15,20,.6)', ac: '#cfd8e0', ak: '#1a232c', p: ['#101820', '#fff'], r: '10px', g: ['v12', ...AL_G], b: ['#26323d', '#cfd8e0'], c: 'pill' }
};
// competições sem tema próprio no resto do jogo: [cor principal, segunda cor, destaque]
const AL_X = {
  inter: ['#B4682C', '#5A2E12', '#ffd9a0'], ne: ['#1450A8', '#F2C230', '#ffe14a'], sula: ['#1746D2', '#0A2090', '#ffd24a'], fem: ['#8E2A8C', '#4A1CFF', '#ffd23f'], euro: ['#1746A2', '#0a1f5c', '#ffd24a'], elim: ['#0F7A4A', '#1746A2', '#ffd24a'], oly: ['#0B63B6', '#C9A227', '#ffe08a'],
  RJ: ['#1557A8', '#8FC6FF', '#ffffff'], MG: ['#C4161C', '#7A0D12', '#ffffff'], RS: ['#0E8A43', '#D22630', '#ffd23f'], PR: ['#0B8A3E', '#134C9C', '#ffffff'], SC: ['#0E8A43', '#D22630', '#ffffff'], BA: ['#1450A8', '#D22630', '#ffffff'], PE: ['#1746A2', '#D22630', '#ffd23f'],
  CE: ['#0E8A43', '#F2C230', '#ffe14a'], GO: ['#0E8A43', '#1746A2', '#ffe14a'], PA: ['#C4161C', '#1746A2', '#ffffff'], AL: ['#C4161C', '#1450A8', '#ffffff'], AM: ['#1746A2', '#C4161C', '#ffffff'], AP: ['#1450A8', '#0E8A43', '#ffe14a'], ES: ['#2A6FD0', '#E77FA6', '#ffd1e0'],
  MT: ['#1450A8', '#0E8A43', '#ffe14a'], MS: ['#0E8A43', '#1450A8', '#ffe14a'], PB: ['#B3121A', '#1a1a1a', '#ffffff'], RN: ['#0E8A43', '#D9A21B', '#ffe14a'], SE: ['#0E8A43', '#1450A8', '#ffe14a'], PI: ['#0E8A43', '#1746A2', '#ffe14a'], MA: ['#B3121A', '#1746A2', '#ffffff'],
  RO: ['#1746A2', '#0E8A43', '#ffe14a'], RR: ['#1450A8', '#0E8A43', '#ffe14a'], TO: ['#1450A8', '#D9A21B', '#ffe14a'], AC: ['#0E8A43', '#D9A21B', '#ffe14a'], DF: ['#0E8A43', '#D9A21B', '#ffe14a']
};
Object.keys(AL_X).forEach(k => { const c = AL_X[k]; TH['al_' + k] = { c: [c[0], c[1], '#FFFFFF', c[2] === '#ffffff' ? '#F2C230' : _hex(..._hsl(c[2]))], a: 0, b: 0, g: [1, 0], s: 3 }; });
const alUF = k => /^u[A-Z]{2}\d?$/.test(k) ? k.slice(1, 3) : k === 'est' ? ((C => C && (C.uf || (T(C.teams[0]) || {}).uf))(G.cx && G.cx.est) || me().uf) : '';
const alKey = n => kOfName(n) || (n === CONTN.bpo ? 'bpo' : 0) || Object.keys(COMPS).find(k => COMPS[k].n === n) || null;   // as copas da Europa entram em COMPS depois da lista de nomes
const alThK = k => { const q = alUF(k) || k; return TH['al_' + q] ? 'al_' + q : k && thOf(k) ? k : k === 'flib' ? 'lib' : k === 'fcb' ? 'copa' : k === 'fmund' ? 'mund' : k === 'wwc' ? 'wc' : null; };   // tema das cores do painel
function alFam(k) {   // família e cores de uma competição
  if (/^hy\d/.test(k) && hyTv()) return hyTvF(k); if (!k) return AL_F.fr; const a = arOf(k), t = alThK(k), x = AL_X[alUF(k) || k];
  if (k === 'wwc') return AL_F.mdf; if (k === 'fmund') return AL_F.mund; if (k === 'uecl' || k === 'uyl' || k === 'kl') return AL_F[k];
  if (a.fam === 'cam') return kaAl(a.bg); if (AL_F[a.fam]) return Object.assign({}, AL_F[a.fam], a.fam === 'copaz' || AL_F[a.fam].arte ? { bg: a.bg } : {});
  if (a.fam === 'br') { const c = TH[k] ? TH[k].c : [], q = AR_LG[k] || [_hex(_hsl(c[TH[k].b])[0], .6, .1), c[1], c[0], thOf(k).ac]; return { l: 'arch', bg: a.bg, s: q[0] + 'd9', ac: q[3], ak: q[0], p: [q[3], q[0]], r: '10px', g: ['dd', '#1b7339', '#218242'], b: [q[0], q[3]], c: 'pill' }; }
  const c = x || (t ? [TH[t].c[TH[t].a], TH[t].c[TH[t].c.length > 3 ? 3 : 1], thOf(t).go] : ['#2dd36f', '#f2c230', '#f2c230']), h = _hsl(c[0]), dk = _hex(h[0], Math.min(.75, h[1]), .09), md = _hex(h[0], Math.min(.8, h[1]), .24);
  return { l: 'disp', bg: `radial-gradient(80% 120% at 50% 30%,${md},${dk})`, s: dk + 'd9', ac: c[2], ak: dk, p: ['none', c[2]], r: '10px', o: ['x', c], g: ['v12', ...AL_G], b: [dk, c[2]], c: 'pill' };
}

// ===================== que peso tem o jogo =====================
// no = rodada comum • big = jogo importante • riv = clássico • ko = mata-mata • liga = rodada do título • fin = final • fr = amistoso
function alPre() { ALP = null; try { const m = nextUserMatch(); if (m) ALP = { h: m.h, a: m.a, J: jkSafe(m.ev, m) }; } catch (e) { } }
function alJ(h, a) {
  let J = null; if (ALP && ALP.h === h && ALP.a === a) J = ALP.J; else try { const m = nextUserMatch(); if (m && m.h === h && m.a === a) J = jkSafe(m.ev, m); } catch (e) { }
  ALP = null; const rv = rivNm(tn(h), tn(a)); return J || (rv ? { k: 'riv', t: rv, s: '' } : null);
}
const alMix = c => { const a = pchRgb(c), f = (a[0] * .3 + a[1] * .59 + a[2] * .11) > 150 ? .44 : .62; return `rgb(${a.map((v, i) => Math.round(v * f + [5, 7, 12][i] * (1 - f))).join(',')})`; };   // cor da camisa escurecida: o nome em branco precisa aparecer

// ===================== veste a tela =====================
// o: { k: competição, comp, rd: rodada ou fase, ven: estádio, T: [mandante, visitante] com { n, s, c1, c2 }, ids: [mandante, visitante] só para clubes, dz: decisão (decisao.js) }
function alSkin(o) { try { return alDo(o); } catch (e) { NWERR.push('visual da partida: ' + e.message); ALC = null; return ''; } }
function alDo(o) {
  const s = $('#sheet'), hd = s && s.querySelector('.lvh'); ALC = null; if (!hd) return '';
  const d = o.dz, J = o.ids ? alJ(...o.ids) : null, rv = o.ids && rivNm(tn(o.ids[0]), tn(o.ids[1])), k = o.k || alKey(o.comp), comp = String(o.comp || '').replace(/ \(.*\)$/, ''), fr = !k && comp === 'Amistoso';
  const im = d && (d.k === 'fin' || d.k === 'liga') && !d.p3 ? d.k : rv ? 'riv' : d ? 'ko' : J && J.k === 'big' ? 'big' : fr ? 'fr' : 'no';
  const cl = im === 'riv' && k === 'ESP', F = cl ? AL_F.clas : fr ? AL_F.fr : alFam(k || 'x'), L = AL_L[F.l], kit = d ? d.kit : pchKits(o.T[0], o.T[1]), esR = /espanhol|Clásico/i.test(rv || '');
  const leg = d ? dzLeg(d).replace(/^ • /, '') : '', rd = String(o.rd || ''), rvN = cl && esR ? 'El Clásico' : rv || '';
  const tt = im === 'riv' ? rvN : im === 'fin' ? 'Final' : im === 'liga' ? 'Rodada do título' : im === 'ko' ? d.ph : im === 'big' ? J.t : comp;
  const sub = [d && d.se ? leg : '', tt === comp ? '' : comp, im === 'fin' && !/^(grande )?final$/i.test(d.ph) ? d.ph.replace(/^final\b[:\s•-]*/i, '') : '', im === 'fin' ? rvN : '', d ? (im === 'riv' && !(d.k === 'liga') ? d.ph : '') : rd, d && d.se ? '' : leg, o.ven].filter(Boolean);
  // cores: decisões e clássicos puxam o destaque da própria competição
  const cup = arCupOf(k === 'uel' || k === 'uecl' ? k : k || ''), v = (n, x) => s.style.setProperty(n, x), split = im === 'riv' && !cl;
  const th = alThK(k); if (th) s.style.cssText += thOf(th).css;
  v('--afn', `'${L[0]}'${AL_FB}`); v('--afw', L[1]); v('--afs', L[2] + '%'); v('--anz', L[3] + 'px'); v('--asz', L[4] + 'px'); v('--acc', F.ac); v('--ack', F.ak); v('--mnb', F.mb || F.ac); v('--asb', F.s); v('--ap0', split && F.p[0] === 'none' ? 'rgba(6,7,12,.88)' : F.p[0]); v('--ap1', F.p[1] === 'g' ? F.ac : F.p[1]); v('--anm', split ? '#fff' : F.n || '#fff'); v('--arr', F.r);
  v('--abg', split ? `linear-gradient(104deg,${alMix(kit[0][0])} 49.6%,rgba(255,255,255,.85) 49.7% 50.1%,${alMix(kit[1][0])} 50.2%)` : F.bg === 'k' ? kgBg(0) : F.bg); v('--ak0', kit[0][0]); v('--ak1', kit[1][0]);
  if (d) { v('--dz', F.ac); v('--dzk', F.ak); }
  s.classList.add('al', 'ai-' + im); if (L[5]) s.classList.add('al-up'); if (F.p[1] === 'g' && !split) s.classList.add('al-gt'); 
  // faixa de cima: marca (ou a taça, quando ela está em jogo), o nome do jogo e o que falta saber
  const big = im === 'fin' || im === 'liga', logo = big ? arCupSvg(cup, 46) : k === 'ESP' ? `<em class="alq">${esMk('ll', 17, '#fff')}</em>` : fr ? '' : compLogo(k, o.comp) || '';
  const ban = hd.querySelector('.dzb,.fbn'), cp = hd.querySelector('.lvcp'), sb = hd.querySelector('.scoreb'); if (ban) ban.remove();
  const tit = cl && esR && ofOn() ? esMk('clas', 20, '#ece0a4') : `<b${tt.length > 22 ? ' class="m"' : ''}>${nwe(tt)}</b>`;
  const top = document.createElement('div'); top.className = 'alt'; top.innerHTML = EI(`${logo ? `<i>${logo}</i>` : ''}<p>${tit}<span>${sub.map(nwe).join(' • ')}</span></p>`); if (cp) cp.replaceWith(top); else hd.prepend(top);
  if (sb) { const c = [...sb.children]; [0, 2].forEach(i => { const e = c[i] && c[i].firstElementChild; if (e && !e.classList.contains('tn')) { const w = document.createElement('span'); w.className = 'alx'; e.replaceWith(w); w.append(e); } }); c[1].classList.add('alm'); }
  hd.insertAdjacentHTML('afterbegin', (split || !F.o ? '' : alOrn(...F.o)) + (big || im === 'ko' ? '<div class="all" aria-hidden="true"></div>' : ''));
  // campo animado
  const up = x => String(x).toUpperCase(), ph = d ? (big ? tt : d.ph) : im === 'big' ? J.t : '', ads = [comp].concat(ph && ph !== tt ? [ph] : tt === comp ? [] : [tt]);
  ALC = { el: s, im, kit, up: L[5], fn: `'${L[0]}'${AL_FB}`, fw: L[1], g: F.g, b: F.b, c: F.c, ac: F.ac, cup: big && d.leg !== 1 && !(d.se && !dzSeCan(d.se)) ? cup : '', tx: ads.concat(im === 'riv' || big ? [o.T.map(t => t.n).join(' x ')] : []).map(up) };
  if (F.l === 'tv') hyTvDress(s, o);
  try { document.fonts.load(`${L[1]} 20px '${L[0]}'`); } catch (e) { }
  return im === 'riv' ? `🔥 Hoje é dia de <b>${nwe(rvN)}</b>.${J && J.k === 'riv' && J.s ? ' ' + nwe(J.s) : ''}` : im === 'big' ? `⭐ <b>${nwe(J.t)}</b>. ${nwe(J.s || '')}` : d ? `🏆 ${nwe(dzStake(d))}` : '';
}

// ===================== campo animado: gramado, placas e legendas =====================
function alPitch(kl) {   // devolve null se a tela aberta não tiver visual próprio
  const S = ALC; if (!S || !S.el.isConnected) return null; let gc = null, gk = '', bc = null, bk = '';
  const mk = (w, h, z) => { const q = document.createElement('canvas'); q.width = Math.max(1, Math.round(w * z)); q.height = Math.max(1, Math.round(h * z)); const c = q.getContext('2d'); c.scale(z, z); return [q, c]; };
  const font = (px, w) => `${w || S.fw} ${px}px ${S.fn}`;
  return {
    S, font, tx: t => S.up ? String(t).toUpperCase() : t,
    grass(cx, x, y, w, h, z) {   // corte da grama, desenhado uma vez por tamanho
      const key = [w, h, z].map(Math.round).join('x'); if (gk !== key) {
        gk = key; const [q, c] = mk(w, h, z), [k, a, b] = S.g; gc = q; c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; const n = +k.slice(1) || 12, u = w / 12;
        if (k[0] === 'v') for (let i = 0; i < n; i += 2) c.fillRect(i * w / n, 0, w / n, h);
        else if (k === 'h') for (let i = 0; i < 9; i += 2) c.fillRect(0, i * h / 9, w, h / 9);
        else if (k === 'x') { const m = h / 8, l = Math.round(w / m), p = w / l; for (let i = 0; i < l; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(i * p, j * m, p + .3, m + .3); }
        else if (k === 'c') { const r = h / 7; for (let i = 13; i >= 0; i--) { c.fillStyle = i % 2 ? a : b; c.beginPath(); c.arc(w / 2, h / 2, r * (i + .5), 0, 7); c.fill(); } }
        else if (k === 'q') { const r = h / 2; for (let i = 0; i * r < w; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { c.beginPath(); c.moveTo(i * r, j * r); c.arc(i * r, j * r, r, 0, Math.PI / 2); c.fill(); } else { c.beginPath(); c.moveTo((i + 1) * r, (j + 1) * r); c.arc((i + 1) * r, (j + 1) * r, r, Math.PI, Math.PI * 1.5); c.fill(); } }
        else if (k === 'dd') { const r = h / 2; for (let i = -1; i * r < w + r; i++) for (let j = 0; j <= 2; j++) { if ((i + j) % 2) continue; for (let m = 4; m > 0; m--) { c.fillStyle = m % 2 ? a : b; const t = r * m / 4, X = w / 2 + (i - Math.round(w / 2 / r)) * r, Y = j * r; c.beginPath(); c.moveTo(X, Y - t); c.lineTo(X + t, Y); c.lineTo(X, Y + t); c.lineTo(X - t, Y); c.fill(); } } }
        else for (let i = -8; i < 14; i += 2) { c.beginPath(); c.moveTo(i * u, h); c.lineTo(i * u + h * .7, 0); c.lineTo((i + 1) * u + h * .7, 0); c.lineTo((i + 1) * u, h); c.fill(); }
      }
      cx.drawImage(gc, x, y, w, h);
    },
    boards(cx, x, w, y0, y1, h, z, t, goal, s) {   // placas de publicidade: a competição passa devagar; no gol, elas mudam para a cor de quem marcou
      const bg = goal ? S.kit[s][0] : S.b[0], fg = goal ? S.kit[s][1] : S.b[1], tx = goal ? ['GOL', S.T ? S.T[s] : 'GOL'] : S.tx, key = [Math.round(w), Math.round(h * 4), z, bg, tx.join(), document.fonts ? document.fonts.status : ''].join('|');
      if (bk !== key) {
        bk = key; const px = h * .74, g = h * 1.5, m = document.createElement('canvas').getContext('2d'); m.font = font(px); const ws = tx.map(v => m.measureText(v).width), W = ws.reduce((a, b) => a + b + g * 2, 0), [q, c] = mk(W, h, z); bc = [q, W];
        c.fillStyle = bg; c.fillRect(0, 0, W, h); c.font = font(px); c.textBaseline = 'middle'; c.fillStyle = fg; let X = g; tx.forEach((v, i) => { c.fillText(v, X, h * .54); X += ws[i]; c.save(); c.translate(X + g, h / 2); c.rotate(Math.PI / 4); c.globalAlpha = .8; c.fillRect(-h * .13, -h * .13, h * .26, h * .26); c.restore(); X += g * 2; });
      }
      const [q, W] = bc, off = noMotion() ? 0 : (t * h * (goal ? 2.6 : .9)) % W; cx.save(); cx.beginPath(); cx.rect(x, y0, w, h); cx.rect(x, y1, w, h); cx.clip();
      for (let X = x - off; X < x + w; X += W) { cx.drawImage(q, X, y0, W, h); cx.drawImage(q, X, y1, W, h); } cx.restore();
      cx.fillStyle = 'rgba(0,0,0,.3)'; cx.fillRect(x, y0 + h, w, Math.max(1, h * .14)); cx.fillStyle = bg; [[x, 0], [x + w - h * .5, 0]].forEach(([X]) => cx.fillRect(X, y0 + h, h * .5, y1 - y0 - h));
    },
    box(cx, x, y, w, h) {   // contorno da legenda
      cx.beginPath(); const c = S.c, r = h / 2, k = h * .34; if (!cx.roundRect && (c === 'pill' || c === 'leaf')) cx.rect(x, y, w, h);
      else if (c === 'pill') cx.roundRect(x, y, w, h, r); else if (c === 'leaf') cx.roundRect(x, y, w, h, [k, k, 0, k]); else if (c === 'cut') { cx.moveTo(x + k, y); cx.lineTo(x + w - k, y); cx.lineTo(x + w, y + r); cx.lineTo(x + w - k, y + h); cx.lineTo(x + k, y + h); cx.lineTo(x, y + r); cx.closePath(); } else cx.rect(x, y, w, h);
    },
    cup(cx, W, H) { if (S.cup) { const h = H * .2, y = H - 3; cx.fillStyle = 'rgba(0,0,0,.45)'; cx.beginPath(); cx.ellipse(W / 2, y, h * .42, h * .1, 0, 0, 7); cx.fill(); arCupCv(cx, W / 2, y, h, S.cup); } },
    fire(cx, W, H, t) {   // clássico fora do mata-mata: sinalizadores nas cores de cada torcida
      if (S.im !== 'riv') return; cx.save(); cx.globalCompositeOperation = 'lighter';
      [[.07, .05], [.24, .05], [.4, .04], [.62, .04], [.78, .05], [.94, .05], [.14, .96], [.34, .97], [.66, .97], [.88, .96]].forEach(([x, y], i) => { const p = .4 + .4 * Math.sin(t * 1.2 + i * 1.9); if (p < .15) return; const c = pchRgb(S.kit[x < .5 ? 0 : 1][0]).map(v => Math.max(60, v)).join(','), r = H * .13, X = x * W, Y = y * H, g = cx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(255,245,225,${p})`); g.addColorStop(.18, `rgba(${c},${p * .85})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(X - r, Y - r, r * 2, r * 2); }); cx.restore();
    }
  };
}

/* Gestão FC: arte própria de cada competição nos cartões de mata-mata.
   Fundo, cores e taça por competição; cartaz do próximo jogo, confrontos definidos, chaveamento com a taça no meio e cartaz da final.
   Tudo é desenhado aqui (vetor e canvas), menos as taças reais de AR_FOTO, que são PNG transparente. */
'use strict';
// ===================== taças: caminhos numa caixa de 100 x 150, usados no HTML (svg) e no estádio (canvas) =====================
// cada peça: [pintura, caminho, espessura do traço]. S prata, G dourado, K base escura, D sombra, W brilho
const AR_CUP = {
  lib: [['S', 'M50 1a4 4 0 0 1 4 4 4 4 0 0 1-2 3.500l3 1.5 5-5 1.5 1.5-6 6.5-2 1 1 8h-9l1-8-5-5 1.5-1.5 4 3 1-1.500a4 4 0 0 1 2-8z'], ['S', 'M31 34l-13-4v14l13-3zM69 34l13-4v14l-13-3z'], ['S', 'M50 18a21 21 0 1 1 0 42 21 21 0 1 1 0-42z'], ['D', 'M30 36h40M50 18v42M35 25q15 9 30 0M35 53q15-9 30 0', 1.1], ['W', 'M39 27q4-5 9-5', 2.4], ['S', 'M44 59h12l3 27H41z'], ['S', 'M37 84h26v8H37z'], ['S', 'M33 92h34l3 52H30z'], ['D', 'M32 101h36M32 110h37M31 119h38M31 128h38M30 137h39', 1.3], ['K', 'M27 143h46v7H27z']],
  sula: [['S', 'M30 46q12 28 3 62M70 46q-12 28-3 62', 4.5], ['S', 'M50 4a27 27 0 1 1 0 54 27 27 0 1 1 0-54z'], ['D', 'M29 17q21 12 42 0M36 9q-10 22 3 47M64 9q10 22-3 47', 1.1], ['G', 'M21 27q29 13 58 0l1 8q-30 13-60 0z'], ['W', 'M35 14q5-6 12-6', 2.6], ['S', 'M43 66h14v10q0 7-7 11-7-4-7-11z'], ['G', 'M47 70h6v6l-3 4-3-4z'], ['K', 'M30 106h40l3 9H27zM28 116h44v9H28zM26 126h48l3 24H23z'], ['S', 'M31 118h10v5H31zM45 118h10v5H45zM59 118h10v5H59zM30 130h11v6H30zM45 130h10v6H45zM59 130h11v6H59z']],
  copa: [['S', 'M27 24C6 18 2 40 10 56s16 24 22 28M73 24c21-6 25 16 17 32s-16 24-22 28', 6], ['S', 'M32 6h36l-3 8q11 9 11 28 0 34-20 46H44Q24 76 24 42q0-19 11-28z'], ['D', 'M35 14h30M29 26q21 7 42 0', 1.3], ['G', 'M25 53q25 8 50 0l-2 14q-23 7-46 0z'], ['W', 'M34 24q-4 9-3 22', 3], ['S', 'M43 87h14l4 12H39z'], ['S', 'M34 99h32l5 12H29z'], ['K', 'M27 111h46l5 39H22z'], ['G', 'M34 122h32v12H34z']],
  ears: [['S', 'M33 24C6 8-2 40 12 62s20 20 28 22M67 24c27-16 35 16 21 38s-20 20-28 22', 5.5], ['S', 'M30 8h40l-2 8q5 14 3 32-3 28-16 40H45Q32 76 29 48q-2-18 3-32z'], ['D', 'M32 16h36M30 40q20 8 40 0', 1.3], ['W', 'M38 24q-3 14 1 28', 3], ['S', 'M44 87h12l2 26q10 4 14 12H28q4-8 14-12z'], ['S', 'M26 125h48l3 9H23z'], ['K', 'M22 134h56v16H22z']],
  cup: [['G', 'M29 20H12c0 24 9 38 24 42M71 20h17c0 24-9 38-24 42', 6], ['G', 'M27 8h46v30c0 28-10 44-23 44S27 66 27 38z'], ['D', 'M27 20h46', 1.3], ['W', 'M35 26q-1 18 5 32', 3], ['G', 'M46 80h8v20h-8z'], ['G', 'M34 100h32l4 12H30z'], ['K', 'M26 112h48l4 38H22z'], ['G', 'M36 123h28v13H36z']]
};
AR_CUP.mund = [['G', 'M50 6a46 46 0 1 1 0 92 46 46 0 1 1 0-92z', 9], ['G', 'M24 78C6 60 22 24 50 18s46 14 38 36-46 42-64 24z', 6], ['G', 'M50 28a25 25 0 1 1 0 50 25 25 0 1 1 0-50z'], ['D', 'M25 53h50M50 28v50M32 36q18 12 36 0M32 70q18-12 36 0', 1.1], ['W', 'M36 38q5-6 12-6', 2.4], ['K', 'M30 102h40l6 36H24z'], ['G', 'M21 138h58l2 12H19z']];
const AR_G = { S: ['#747b85', '#f6f8fb', '#8f97a3', '#e3e7ed', '#646b76'], G: ['#8a5a0c', '#ffe9a3', '#b9831a', '#f7cf62', '#7d520c'], K: ['#0c0e12', '#3c424c', '#15181d', '#2a2f37', '#08090b'] };
let arN = 0;
// Taças reais: [arquivo, largura / altura, tamanho em relação à desenhada]. Seguem a opção Escudos e logos oficiais; sem o arquivo, vale a desenhada.
AR_CUP.pau = [['G', 'M16 4h68q2 44-14 74-8 16-1 32H31q7-16-1-32Q14 48 16 4z'], ['S', 'M18 30q6 40 34 62 8 8 6 18H38q8-10 2-20Q20 62 18 30z'], ['D', 'M33 5q0 40 10 66M50 5v78M67 5q0 40-10 66M16 18h68', 1.3], ['W', 'M25 10q0 14 3 26', 2.6], ['K', 'M28 112h44l12 38H16z']];
AR_CUP.cbr = AR_CUP.copa; AR_CUP.ucl = AR_CUP.epl = AR_CUP.ears; AR_CUP.uel = AR_CUP.uecl = AR_CUP.cup; AR_CUP.rec = AR_CUP.sula; AR_CUP.sup = AR_CUP.cup; AR_CUP.esp = AR_CUP.spe = AR_CUP.copa; AR_CUP.rey = AR_CUP.cup;
AR_CUP.srb = AR_CUP.bra = [['S', 'M8 8q42 10 84-6Q70 48 68 74q1 30 8 44H24q7-14 8-44Q30 48 8 8z'], ['G', 'M50 38l20 38-20 34-20-34z'], ['G', 'M50 58a15 15 0 1 1 0 30 15 15 0 1 1 0-30z'], ['D', 'M36 73h28M50 58v30', 1.1], ['W', 'M22 16q12 26 14 48', 2.6], ['S', 'M23 120h54l13 30H10z']];
AR_CUP.cop = [['G', 'M27 6h46v10l1 16-2 26q-3 16-14 34 0 14 6 22H36q6-8 6-22Q31 74 28 58l-2-26 1-16z'], ['D', 'M27 16h46M27 21h46M26 40l12 28M74 40L62 68', 1.4], ['W', 'M34 26q-1 14 3 28', 2.6], ['G', 'M34 114h32l4 14H30z'], ['K', 'M27 128h46l3 22H24z']];
AR_CUP.wc = [['G', 'M50 2a26 26 0 1 1 0 52 26 26 0 1 1 0-52z'], ['G', 'M22 34q6 16 18 20l20 0q12-4 18-22 4 22-8 44-7 16-6 32l2 6H34l2-6q1-16-6-32-10-20-8-42z'], ['D', 'M26 24q24 12 48 0M42 4q-8 24 0 48M60 5q8 22 0 46M36 60q18 16 14 52M66 58q-14 22-26 52', 1.3], ['W', 'M34 16q4-6 11-8', 2.6], ['K', 'M33 114h34l3 9H30zM28 131h44l3 11H25z'], ['G', 'M30 123h40l2 8H28zM25 142h50v6H25z']];
AR_CUP.sec = AR_CUP.bra;
AR_CUP.fz = [['S', 'M29 5q21-5 42 0 9 42-7 66-9 16-8 41H44q1-25-8-41Q20 47 29 5z'], ['D', 'M29 11q21-5 42 0M50 4v108', 1.1], ['W', 'M35 16q-3 20 3 36', 2.6], ['S', 'M50 36L23 48Q18 84 41 112M50 36L77 48Q82 84 59 112', 5.5], ['S', 'M19 36a6 6 0 1 1 0 12 6 6 0 1 1 0-12zM81 36a6 6 0 1 1 0 12 6 6 0 1 1 0-12z'], ['K', 'M29 113h42l4 35H25z'], ['S', 'M34 122h32v13H34z']];
AR_CUP.ca = [['S', 'M30 5q20-6 40 0 1 5-3 7-2 14 6 22 7 3 6 12 1 26-21 40v8q3 7 14 10v8H28v-8q11-3 14-10v-8Q20 72 21 46q-1-9 6-12 8-8 6-22-4-2-3-7z'], ['D', 'M32 12h36M27 34h46M21 42h58M21 54h58M42 86h16', 1.2], ['W', 'M31 58q3 12 10 20', 2.6], ['K', 'M28 104h44v11H28zM24 115h52v11H24zM20 126h60v11H20zM15 137h70v12H15z'], ['G', 'M33 107h9v5h-9zM46 107h9v5h-9zM59 107h9v5h-9zM30 118h10v5H30zM45 118h10v5H45zM60 118h10v5H60zM28 129h11v5H28zM45 129h11v5H45zM62 129h11v5H62z']];
const AR_FOTO = { ca: ['taca-america.png', 277 / 640, 1], fz: ['taca-finalissima.png', 275 / 528, 1], sec: ['taca-seriec.png', 150 / 440, 1], cbr: ['taca-copa.png', 420 / 440, .82], mund: ['taca-mundial.png', 376 / 440, .94], bra: ['taca-brasileirao.png', 282 / 440, .94], rec: ['taca-recopa.png', 309 / 440, .98], sup: ['taca-supercopa.png', 373 / 600, 1], pau: ['taca-paulistao.png', 194 / 440, 1], ucl: ['taca-champions.png', 261 / 440, 1], uel: ['taca-europa.png', 138 / 300, .96], uecl: ['taca-conference.png', 137 / 300, .96], epl: ['taca-premier.png', 288 / 440, 1], esp: ['taca-laliga.png', 328 / 440, .96], rey: ['taca-rey.png', 142 / 256, 1], spe: ['taca-supercopa-espanha.png', 132 / 252, 1], wc: ['taca-mundo.png', 179 / 440, 1], cop: ['taca-copinha.png', 219 / 525, 1], srb: ['taca-serie-b.png', 235 / 440, .94] }, _arI = {};
const arFoto = ty => { const f = AR_FOTO[ty]; if (!f || !ofOn()) return null; let i = _arI[ty]; if (!i) { i = _arI[ty] = new Image(); i.onload = () => arFinalDraw(); i.src = f[0]; } return i.complete && !i.naturalWidth ? null : i; };
const arImg = (ty, h, cls) => arFoto(ty) ? `<img class="${cls}" src="${AR_FOTO[ty][0]}" width="${Math.round(h * AR_FOTO[ty][1])}" height="${Math.round(h)}" alt="">` : '';
function arCupSvg(ty, h, cls) {
  const im = arImg(ty, h * (AR_FOTO[ty] || [0, 0, 1])[2], 'arcup ' + (cls || '')); if (im) return im;
  const id = 'arg' + (++arN) + '-', L = AR_CUP[ty] || AR_CUP.cup, f = p => p === 'D' ? 'rgba(20,24,32,.45)' : p === 'W' ? 'rgba(255,255,255,.85)' : p[0] === '#' ? p : `url(#${id}${p})`;
  return `<svg class="arcup ${cls || ''}" width="${Math.round(h * 100 / 150)}" height="${h}" viewBox="0 0 100 150" aria-hidden="true"><defs>${Object.keys(AR_G).map(k => `<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="20" x2="80" y1="0" y2="0">${AR_G[k].map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}</defs>${L.map(([p, d, w]) => w ? `<path d="${d}" fill="none" stroke="${f(p)}" stroke-width="${w}" stroke-linecap="round"/>` : `<path d="${d}" fill="${f(p)}"/>`).join('')}</svg>`;
}
function arCupCv(c, x, y, h, ty) {   // x = centro, y = chão
  const im = arFoto(ty); if (im && im.complete) { const q = h * AR_FOTO[ty][2], w = q * AR_FOTO[ty][1]; c.drawImage(im, x - w / 2, y - q, w, q); return; }
  const s = h / 150, g = {}; c.save(); c.translate(x - 50 * s, y - 150 * s); c.scale(s, s);
  Object.keys(AR_G).forEach(k => { const q = g[k] = c.createLinearGradient(20, 0, 80, 0); AR_G[k].forEach((v, i) => q.addColorStop(i / 4, v)); }); g.D = 'rgba(20,24,32,.45)'; g.W = 'rgba(255,255,255,.85)'; c.lineCap = 'round';
  (AR_CUP[ty] || AR_CUP.cup).forEach(([p, d, w]) => { const P2 = new Path2D(d); if (w) { c.strokeStyle = g[p] || p; c.lineWidth = w; c.stroke(P2); } else { c.fillStyle = g[p] || p; c.fill(P2); } }); c.restore();
}

// ===================== cores e fundo por competição =====================
const AR_CK = { lib: 'lib', libp: 'lib', flib: 'lib', sula: 'sula', sulap: 'sula', copa: 'copa', copa20: 'copa', fcb: 'copa', mund: 'mund', ucl: 'ucl', uel: 'uel', uecl: 'uecl', uyl: 'ears', copaz: 'copaz', sup: 'sup', rec: 'rec', inter: 'inter', uSP: 'pau', ENG: 'epl', wc: 'wc', c: 'sec', cop: 'cop', b: 'bz', bpo: 'bz', fz: 'fz', oly: 'oly', ca: 'ca' };
// ligas: [fundo, brilho, faixa lateral, destaque]. As que não estão aqui usam as cores do próprio tema (TH).
const AR_LG = { liga: ['#070a42', '#1b1fc4', '#3f16f5', '#c4ff0e'], d: ['#04260f', '#0c6b36', '#13994d', '#ffe14a'], ITA: ['#03173a', '#0b3f9c', '#0f62e6', '#45e597'], GER: ['#1a0304', '#7a0a10', '#cf141e', '#ffffff'], FRA: ['#050d33', '#12309c', '#1f4df0', '#ff9a9f'] };
const AR_ESC = { ESP: 'esp', cdr: 'rey', sesp: 'spe' };
const arCupOf = k => isSP(k) ? 'pau' : AR_ESC[k] ? AR_ESC[k] : k === 'copa' || k === 'copaz' ? 'cbr' : k === 'liga' ? 'bra' : AR_CK[k] === 'bz' ? 'srb' : k === 'inter' ? 'cup' : k === 'uel' || k === 'uecl' ? k : AR_CK[k] || 'cup';
const _arO = {};
const arStar = (x, y, r, a) => 'M' + Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + (a || 0) + i * Math.PI / 5, z = i % 2 ? r * .42 : r; return (x + Math.cos(q) * z).toFixed(1) + ' ' + (y + Math.sin(q) * z).toFixed(1); }).join('L') + 'z';
function arOf(k) {   // { cup, bg (valor de background), css (variáveis) }
  if (isSP(k)) k = 'uSP'; else if (k === 'est' && G) k = bjKey(k); if (k === 'oly') return ogFam(); if (k === 'ca') { const q = 'ca' + kaId(); return _arO[q] || (_arO[q] = kaFam()); } if (_arO[k]) return _arO[k]; if (k === 'wc') return (_arO[k] = cmFam()); if (k === 'cop') return (_arO[k] = coFam()); if (k === 'fz') return (_arO[k] = fzFam()); if (AR_CK[k] === 'bz') return (_arO[k] = sbFam()); if (EX_K.includes(k)) return (_arO[k] = exFam(k)); if (esK(k)) return (_arO[k] = esBg(k)); const R1 = lvRng(k.length * 97 + k.charCodeAt(0)), dust = (n, col, y0) => Array.from({ length: n }, () => `<circle cx="${(R1() * 400).toFixed(0)}" cy="${((y0 || 0) + R1() * (500 - (y0 || 0))).toFixed(0)}" r="${(.4 + R1() * 1.5).toFixed(1)}" fill="${col}" opacity="${(.25 + R1() * .7).toFixed(2)}"/>`).join('');
  const fam = AR_CK[k], t = TH[k], c = t ? t.c : ['#2dd36f', '#0b1a12', '#ffffff', '#f2c230']; let d = '', s, v;
  if (fam === 'lib') {   // preto com fitas douradas
    d = '<linearGradient id="a" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#5e3a06"/><stop offset=".4" stop-color="#ffd676"/><stop offset=".55" stop-color="#c98a1c"/><stop offset="1" stop-color="#2b1802"/></linearGradient><radialGradient id="b" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#3b2a0b"/><stop offset=".6" stop-color="#120c04"/><stop offset="1" stop-color="#050403"/></radialGradient>';
    s = '<path fill="url(#b)" d="M0 0h400v500H0z"/><g fill="url(#a)"><path d="M0 60C34 190 34 350 0 500zM400 60c-34 130-34 290 0 440z" opacity=".55"/><path d="M0 0c34 140 42 330 14 500H0C22 330 18 150 0 90zM400 0c-34 140-42 330-14 500h14C378 330 382 150 400 90z"/><path d="M0 410c60 26 110 56 150 90h-34C80 474 40 454 0 440zM400 410c-60 26-110 56-150 90h34c36-26 76-46 116-60z" opacity=".8"/></g>' + dust(70, '#ffd98a', 200);
    v = ['#fff', '#ecd9a8', '#f3c65f', 'linear-gradient(180deg,#fff0bf,#e2ab3f 55%,#a86f16)', '#0a0805'];
  } else if (fam === 'sula') {   // azul em facetas com estrelas douradas
    const tri = Array.from({ length: 26 }, () => { const x = R1() * 400, y = R1() * 500, z = 60 + R1() * 120, a = R1() * 6; return `<path d="M${[0, 2.1, 4.2].map(q => (x + Math.cos(a + q) * z).toFixed(0) + ' ' + (y + Math.sin(a + q) * z).toFixed(0)).join('L')}z" fill="${R1() < .5 ? '#2a55ff' : '#020a4a'}" opacity="${(.1 + R1() * .22).toFixed(2)}"/>`; }).join('');
    d = '<radialGradient id="b" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#1d4bea"/><stop offset=".55" stop-color="#0b249f"/><stop offset="1" stop-color="#040c47"/></radialGradient><linearGradient id="a" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#c98a1c"/></linearGradient>';
    s = `<path fill="url(#b)" d="M0 0h400v500H0z"/>${tri}<g fill="url(#a)"><path d="${arStar(396, 6, 78, .3)}"/><path d="${arStar(2, 494, 84, .1)}"/></g>` + dust(60, '#cfe0ff');
    v = ['#fff', '#d3dfff', '#ffd24a', 'linear-gradient(180deg,#fff3bd,#ffc42e 60%,#e09a10)', '#04103f'];
  } else if (fam === 'mund') {   // preto com brilho dourado e as linhas curvas nos dois lados
    const arcs = (x, y, r0, n) => Array.from({ length: n }, (_, i) => `<circle cx="${x}" cy="${y}" r="${(r0 + i * 9).toFixed(0)}" stroke-width="${(3.4 - i * 2.4 / n).toFixed(1)}" opacity="${(.95 - i * .8 / n).toFixed(2)}"/>`).join('');
    d = '<linearGradient id="a" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6a0"/><stop offset="1" stop-color="#b57f24"/></linearGradient><radialGradient id="b" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#2a1e09"/><stop offset=".55" stop-color="#0f0b05"/><stop offset="1" stop-color="#040302"/></radialGradient><radialGradient id="c"><stop offset="0" stop-color="#b98a2c" stop-opacity=".75"/><stop offset="1" stop-color="#b98a2c" stop-opacity="0"/></radialGradient>';
    s = `<path fill="url(#b)" d="M0 0h400v500H0z"/><circle cx="0" cy="0" r="210" fill="url(#c)"/><circle cx="400" cy="500" r="190" fill="url(#c)" opacity=".7"/><g fill="none" stroke="url(#a)">${arcs(470, 60, 78, 13)}${arcs(-70, 430, 78, 13)}</g>`;
    v = ['#fff', '#eadcb8', '#f0c566', 'linear-gradient(180deg,#fff 35%,#f3d58c)', '#070502'];
  } else if (fam === 'copa') {   // laranja com formas amarela, verde e azul
    const dots = Array.from({ length: 30 }, (_, i) => `<circle cx="${30 + (i % 6) * 13}" cy="${70 + Math.floor(i / 6) * 13}" r="1.6" fill="#0b2a6b" opacity=".35"/>`).join('');
    d = '<linearGradient id="b" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8b1f"/><stop offset="1" stop-color="#ff6a10"/></linearGradient>';
    s = `<path fill="url(#b)" d="M0 0h400v500H0z"/><path d="M400 210c-60 6-96 60-88 120s34 74 26 118-20 44-22 52h84z" fill="#ffd91a"/><path d="M0 360c54 4 86 52 82 92-2 20-8 36-14 48H0z" fill="#0fae4b"/><path d="M0 0h120C108 34 70 58 0 56z" fill="#ffd91a"/><path d="M400 0v84c-34-4-58-34-56-84z" fill="#0b2a6b"/><path d="M-20 300C120 220 260 260 420 120" stroke="#fff" stroke-opacity=".16" stroke-width="42" fill="none"/>${dots}`;
    v = ['#0a1f57', '#0f2a6e', '#0a1f57', 'linear-gradient(#0a1f57,#0a1f57)', '#ffffff'];
  } else if (fam === 'copaz') {   // azul com formas amarela e verde e linhas finas (listas, chave e galeria da Copa do Brasil)
    const lin = Array.from({ length: 12 }, (_, i) => `<path d="M${270 + i * 13} 520Q${330 + i * 9} ${430 + i * 5} 420 ${380 + i * 9}"/>`).join('');
    d = '<radialGradient id="b" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#1c52b0"/><stop offset=".6" stop-color="#0c2a74"/><stop offset="1" stop-color="#071a4e"/></radialGradient>';
    s = `<path fill="url(#b)" d="M0 0h400v500H0z"/><path d="M400 0v58q-34 2-58-14T322 0z" fill="#f7c531"/><path d="M0 0h70Q60 34 34 44T0 48z" fill="#13a14d"/><path d="M0 500v-52q40-8 66 14t30 38z" fill="#f7c531"/><path d="M400 500h-88q8-34 34-52t54-14z" fill="#13a14d"/><g fill="none" stroke="#d6f25a" stroke-opacity=".45" stroke-width=".8">${lin}</g>` + dust(40, '#9cc4ff');
    v = ['#fff', '#cfe0ff', '#ffd23a', 'linear-gradient(#fff,#fff)', '#061640'];
  } else if (fam === 'sup') {   // grafite e preto na diagonal, com brilho dourado de leve (Supercopa Rei)
    d = '<linearGradient id="a" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#2d3335"/><stop offset="1" stop-color="#212527"/></linearGradient><radialGradient id="b" cx="1" cy="1" r=".75"><stop offset="0" stop-color="#8a6322" stop-opacity=".5"/><stop offset="1" stop-color="#8a6322" stop-opacity="0"/></radialGradient>';
    s = '<path fill="#050505" d="M0 0h400v500H0z"/><path fill="url(#a)" d="M0 0h400v24L0 474z"/><path fill="url(#b)" d="M0 0h400v500H0z"/>';
    v = ['#fff', '#ddd3bf', '#dcb561', 'linear-gradient(90deg,#e2c27c,#cfa656 50%,#a87c30)', '#060605'];
  } else if (fam === 'rec') {   // azul com riscos de luz
    const ray = Array.from({ length: 16 }, (_, i) => `<path d="M${-60 + R1() * 40} ${(R1() * 500).toFixed(0)}Q200 ${(R1() * 500).toFixed(0)} 460 ${(R1() * 460 - 40).toFixed(0)}" stroke-width="${(.6 + R1() * 3).toFixed(1)}" opacity="${(.12 + R1() * .3).toFixed(2)}"/>`).join('');
    d = '<radialGradient id="b" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#2f9bf5"/><stop offset=".45" stop-color="#0d55c4"/><stop offset="1" stop-color="#05226e"/></radialGradient>';
    s = `<path fill="url(#b)" d="M0 0h400v500H0z"/><g fill="none" stroke="#8fd3ff">${ray}</g>` + dust(30, '#e4f4ff');
    v = ['#fff', '#d8ecff', '#a9e0ff', 'linear-gradient(180deg,#fff 40%,#bfe4ff)', '#04205f'];
  } else if (fam === 'inter') {   // noite marrom e dourada com o horizonte do planeta
    d = '<linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0c0806"/><stop offset="1" stop-color="#2c180c"/></linearGradient><radialGradient id="c" cx=".5" cy="0" r=".6"><stop offset="0" stop-color="#8a4f20"/><stop offset="1" stop-color="#140b06"/></radialGradient>';
    s = '<path fill="url(#b)" d="M0 0h400v500H0z"/><circle cx="200" cy="860" r="470" fill="url(#c)" stroke="#f0b468" stroke-width="2"/>' + dust(90, '#f3c78f');
    v = ['#fff', '#ecd6bf', '#e7a866', 'linear-gradient(180deg,#ffe2bd,#d98f4a 65%,#9a5a26)', '#0b0604'];
  } else if (fam === 'epl') {   // roxo com as faixas em raio nos dois lados (Premier League)
    const bd = 'M0 268L155 438H95L350 665V1020Q250 920 160 828H235L0 585z', st = n => "url('data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 640" width="350" height="640"><defs><linearGradient id="g"><stop stop-color="#9747ff"/><stop offset="1" stop-color="#9747ff" stop-opacity="${n}"/></linearGradient></defs><g fill="url(#g)"><path d="${bd}"/><path d="${bd}" transform="translate(0 -640)"/></g></svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
    return (_arO[k] = { cup: 'epl', fam, bg: `${st(0)} left top/64px auto repeat-y,${st('.12')} right top/64px auto repeat-y,#37003c`, css: '--ar1:#fff;--ar2:#dccbea;--ara:#6fe9ff;--art:linear-gradient(#fff,#fff);--ark:#2a002e;--arb:#7a35e0;' });
  } else if (fam === 'sec') {   // azul com manchas orgânicas (Série C)
    return (_arO[k] = { cup: 'sec', fam, bg: cscBg(), css: '--ar1:#fff;--ar2:#d9d8ff;--ara:#fff84d;--art:linear-gradient(#fff84d,#fff84d);--ark:#00005e;--arb:#2f2bd6;' });
  } else if (fam === 'pau') {   // azul com manchas rosa e laranja e granulado (Paulistão)
    const gr = "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .3 -.11"/></filter><rect width="140" height="140" filter="url(#n)"/></svg>').replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
    return (_arO[k] = { cup: 'pau', fam, bg: `${gr},radial-gradient(48% 30% at 104% 6%,#f4500f 0,#e0461ccc 38%,transparent),radial-gradient(42% 34% at -6% 14%,#c81fae 0,#a11fc0aa 45%,transparent),radial-gradient(46% 26% at -4% 98%,#f4551a 0,#d23a6caa 45%,transparent),radial-gradient(50% 34% at 106% 96%,#5a1fd0 0,transparent),linear-gradient(165deg,#1b14d8,#0d0798 55%,#1508c4)`, css: '--ar1:#fff;--ar2:#dcdaff;--ara:#ffb27d;--art:linear-gradient(#fff,#fff);--ark:#0d0878;--arb:#2a1be8;' });
  } else if (fam === 'uel') {   // preto com linhas de luz laranja e brilho vermelho embaixo (Europa League)
    [d, s] = uelBg(); v = ['#fff', '#e8dcd4', '#ff8a2b', 'linear-gradient(#fff,#fff)', '#0b0604'];
  } else if (fam === 'uecl') {   // preto-esverdeado com ondas de luz verdes (Conference League)
    [d, s] = uecBg(); v = ['#fff', '#cfe9db', '#2bf07a', 'linear-gradient(#fff,#fff)', '#00140c'];
  } else if (fam === 'ucl') {   // azul-marinho com linhas de luz coloridas nos cantos e linhas finas azuis (Champions League)
    const ln = (n, f, w) => Array.from({ length: n }, (_, i) => `<path d="${f(i)}"${w ? ` stroke-width="${w(i)}"` : ''}/>`).join(''), z = i => (1 + (i * 7 % 5) * .55).toFixed(1);
    d = '<linearGradient id="b" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#0a17c9"/><stop offset=".45" stop-color="#03066f"/><stop offset="1" stop-color="#050a9a"/></linearGradient><linearGradient id="a" gradientUnits="userSpaceOnUse" x1="240" x2="420" y1="0" y2="120"><stop offset="0" stop-color="#1c2dff"/><stop offset=".3" stop-color="#7df0ff"/><stop offset=".5" stop-color="#f7f3a0"/><stop offset=".68" stop-color="#ff3d6e"/><stop offset="1" stop-color="#5b2bff"/></linearGradient><linearGradient id="c" gradientUnits="userSpaceOnUse" x1="0" x2="400" y1="500" y2="440"><stop offset="0" stop-color="#ff3d6e"/><stop offset=".14" stop-color="#f7f3a0"/><stop offset=".3" stop-color="#3f5bff"/><stop offset=".62" stop-color="#2436ff"/><stop offset=".78" stop-color="#7df0ff"/><stop offset=".9" stop-color="#f7f3a0"/><stop offset="1" stop-color="#ff3d6e"/></linearGradient>';
    s = `<path fill="url(#b)" d="M0 0h400v500H0z"/><g fill="none" stroke="#3a55ff" stroke-opacity=".34">${ln(16, i => `M-10 ${20 + i * 15}Q${70 + i * 5} ${60 + i * 17} ${110 + i * 9} ${-10 - i * 2}`)}</g><g fill="none" stroke="url(#a)">${ln(11, i => `M${262 + i * 13} -8Q${318 + i * 9} ${58 - i * 3} 410 ${84 - i * 8}`, z)}${ln(9, i => `M410 ${206 + i * 8}Q${372 + i * 3} ${226 + i * 9} 410 ${318 + i * 4}`, z)}</g><g fill="none" stroke="url(#c)">${ln(13, i => `M-10 ${428 + i * 8}Q${40 + i * 6} ${446 + i * 8} ${84 + i * 4} 510`, z)}${ln(15, i => `M410 ${398 + i * 8}Q${330 + i * 4} ${430 + i * 6} ${290 + i * 7} 510`, z)}</g>`;
    v = ['#fff', '#cfd8ff', '#6df3ff', 'linear-gradient(#fff,#fff)', '#04055c'];
  } else if (AR_LG[k] || (COMPS[k] || {}).t === 'L') {   // ligas: losangos em tom sobre tom, repetidos, com brilho por cima
    const q = AR_LG[k] || [_hex(_hsl(c[t ? t.b : 1])[0], .6, .1), c[1] || c[0], c[0], t ? thOf(k).ac : '#2dd36f'], el = [44, 33, 22, 11].map((z, i) => `<path d="M50 ${50 - z}L${50 + z} 50 50 ${50 + z} ${50 - z} 50z" fill="${i % 2 ? q[0] : q[1]}" opacity="${i % 2 ? .9 : .34}"/>`).join('');
    const u1 = "url('data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="${q[0]}" d="M0 0h100v100H0z"/>${el}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
    return (_arO[k] = { cup: arCupOf(k), fam: 'br', bg: `radial-gradient(110% 70% at 50% 30%,${q[1]}d9,${q[1]}55 60%,transparent),${u1} center top/92px`, css: `--ar1:#fff;--ar2:${_hex(_hsl(q[1])[0], .8, .88)};--ara:${q[3]};--art:linear-gradient(#fff,#fff);--ark:${q[0]};--arb:${q[2]};` });
  } else {   // demais: faixas com as cores da própria competição sobre fundo escuro
    const dk = _hsl(c[t ? t.b : 1]), bg = _hex(dk[0], Math.min(.7, dk[1]), .09), b2 = _hex(dk[0], Math.min(.75, dk[1]), .2), T0 = t && thOf(k), ac = T0 ? T0.ac : '#2dd36f', go = T0 ? T0.go : '#f2c230';
    d = `<radialGradient id="b" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="${b2}"/><stop offset="1" stop-color="${bg}"/></radialGradient>`;
    s = `<path fill="url(#b)" d="M0 0h400v500H0z"/><g opacity=".9"><path d="M400 0v130L270 0z" fill="${c[0]}"/><path d="M400 150v44L206 0h44z" fill="${c[c.length > 3 ? 3 : 1]}"/><path d="M0 500V430l70 70z" fill="${c[0]}"/><path d="M0 412v-30l118 118H88z" fill="${c[c.length > 3 ? 3 : 1]}"/></g>` + (fam === 'ears' ? [[60, 90, 16], [330, 250, 12], [90, 300, 10], [300, 420, 18]].map(p => `<path d="${arStar(...p)}" fill="#fff" opacity=".22"/>`).join('') : '') + dust(34, go);
    v = ['#fff', '#dbe4ec', go, `linear-gradient(180deg,#fff,${ac})`, bg];
  }
  const u = "url('data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><defs>${d}</defs>${s}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
  return (_arO[k] = { cup: arCupOf(k), fam: fam || 'x', bg: u + ' center/cover no-repeat', css: `--ar1:${v[0]};--ar2:${v[1]};--ara:${v[2]};--art:${v[3]};--ark:${v[4]};` });
}
const arBox = (k, cls, h, sty) => { const a = arOf(k); return `<div class="ar ar-${a.fam} ${cls || ''}" style="${a.css}background:${a.bg};${sty || ''}">${h}</div>`; };
const arHead = (k, nm, t, sub) => isSP(k) ? pauHead(nm, t, sub) : k === 'ucl' ? uclHead(nm, t, sub) : k === 'uel' ? uelHead(nm, t, sub) : k === 'uecl' ? uecHead(nm, t, sub) : k === 'ENG' ? eplHead(nm, t, sub) : k === 'c' ? cscHead(nm, t, sub) : k === 'sup' ? supHead(nm, t, sub) : k === 'cop' ? coHead(nm, t, sub) : AR_CK[k] === 'bz' ? sbHead(nm, t, sub) : esK(k) ? esHead(k, nm, t, sub) : `<div class="arh"><i>${compLogo(k, nm) || ''}</i><h2>${nwe(t)}</h2>${sub ? `<p>${nwe(sub)}</p>` : ''}</div>`;

// ===================== cartaz do próximo jogo =====================
// Ligas, Libertadores, Sul-Americana, Copa do Brasil, Mundial, Supercopa, Recopa, Intercontinental, as três copas da UEFA, Paulistão, Copinha, Copa do Rei, Supercopa da Espanha, os torneios extintos e o playoff de acesso da Série B usam a própria arte em todas as fases; as outras copas, só no mata-mata.
const arOn = (J, ev, k) => !!ev && isSP(k) || !!ev && ev.type === 'liga' && !!arOf(k) && !!COMPS[k] || !!ev && (ev.type === 'copa' || ev.type === 'x') && (['lib', 'sula', 'copa', 'mund', 'sup', 'rec', 'inter', 'ucl', 'uel', 'uecl', 'sec', 'cop', 'bz'].includes(AR_CK[k]) || EX_K.includes(k) || esK(k) || (!!J && J.k !== 'big' && ev.phase !== 'g'));
const arGL = (C, i) => C.groups.length > 16 ? i + 1 : String.fromCharCode(65 + i);   // nome do grupo: letra, ou número na Copinha
function arGrp(k) {   // situação do seu time na fase de grupos
  const C = getC(k), s = C && C.st && C.st[G.me], i = C && C.groups ? C.groups.findIndex(g => g.includes(G.me)) : -1; if (!s || i < 0) return '';
  const n = C.lp ? 'Classificação' : 'Grupo ' + arGL(C, i); return s.j ? `${n}: seu time está em ${contGroup(C, i).indexOf(G.me) + 1}º, com ${s.p} ponto${s.p === 1 ? '' : 's'}.` : `${n}: é a estreia do seu time.`;
}
const arGrps = k => { const C = getC(k); return C && C.groups && !C.lp && C.groups.length > 1 && C.groups[0].length < 7 ? C : null; };
const arGrpRow = (C, i) => `<div class="argr">${contGroup(C, i).map(id => `<span class="${id === G.me ? 'me' : ''}" title="${nwe(T(id).name)}">${crest(T(id), 34)}<small>${C.st[id].p} pt${C.st[id].p === 1 ? '' : 's'}</small></span>`).join('')}</div>`;
function arGrpModal(k) {   // todos os grupos num cartaz só
  const C = arGrps(k); if (!C) return; if (k === 'cop') { coModal(1); return; } const cn = CONTN[k] || (COMPS[k] ? COMPS[k].n : '');
  openModal(`${X()}${arBox(k, 'arq', `${arHead(k, cn, 'Grupos', cn + ' ' + G.year)}<div class="argg">${C.groups.map((g, i) => `<div class="${g.includes(G.me) ? 'me' : ''}"><b>Grupo ${arGL(C, i)}</b>${arGrpRow(C, i)}</div>`).join('')}</div>`)}<button class="btn" style="width:100%;margin-top:12px" data-a="close">Continuar</button>`, k);
}
function arCard(J, nm, ev, info) {   // devolve '' se a competição ou a fase não tiver cartaz
  if (!arOn(J, ev, nm.k)) return '';
  const li = ev.type === 'liga' && LGS.includes(nm.k) ? nm.k : 0, H = li ? tIn(li, nm.h) : T(nm.h), Aw = li ? tIn(li, nm.a) : T(nm.a), fin = !!J && J.k === 'fin', grp = ev.phase === 'g', ph = grp ? 'Fase de grupos' : evInfo(ev).st, tag = J && (J.k === 'riv' || J.k === 'big'), leg = /\(ida\)/.test(ph) ? 'Jogo de ida' : /\(volta\)/.test(ph) ? 'Jogo de volta' : grp && ev.md != null ? 'Rodada ' + (ev.md + 1) : '', loc = nm.arena || H.arena, c = nm.arena ? '' : (locOf(H) || {}).c || '';
  const st = grp ? (J && J.k === 'big' && J.s) || arGrp(nm.k) : !J ? '' : J.k === 'riv' ? J.s.replace(/^[^.]*\. /, '') : J.s, l = koIdaTx(ev, nm), a = arOf(nm.k);
  const gC = grp && arGrps(nm.k), gi = gC ? gC.groups.findIndex(g => g.includes(G.me)) : -1, gr = gi >= 0 && a.fam === 'mund';   // no Mundial, o cartaz é o do grupo
  const lg = ev.type === 'liga', lk = flOn() && LGS.includes(nm.k) ? nm.k : lkey(H), lp = lg && !/^[A-D]\d/.test(lk) ? standings(lk) : null, D = lg ? null : arData(nm.k), sd = t => { const v = atVia(nm.k, t.id) || (lp && lp.some(x => x.s.j) ? `${lp.indexOf(t) + 1}º • ${t.s.p} ponto${t.s.p === 1 ? '' : 's'}` : ''); return `<div class="art">${crest(t, 86)}<b>${nwe(t.name)}</b>${v ? `<small>${v}</small>` : ''}</div>`; };
  const pau = isSP(nm.k) && pauNext(nm, ev, { fin, ph: grp ? leg : ph.replace(/ \(.*\)$/, ''), leg: grp ? '' : leg, l: koIda(ev, nm), loc: loc + (c ? ' • ' + c : ''), st, tag: tag ? `<div class="pau-g1">${pauPill(J.t)}</div>` : '', sub: t => { const C = getC(nm.k), s = grp && C.st[t.id]; return s && s.j ? `<small>${contGroup(C, 0).indexOf(t.id) + 1}º • ${s.p} ponto${s.p === 1 ? '' : 's'}</small>` : ''; } });
  const ucl = UCL_CN[nm.k] && (nm.k === 'uel' ? uelNext : nm.k === 'uecl' ? uecNext : uclNext)(nm, ev, { fin, ph: grp ? leg : ph.replace(/ \(.*\)$/, ''), leg: grp ? 'Fase de liga' : leg, l: koIda(ev, nm), loc: loc + (c ? ' • ' + c : ''), st: grp && !(J && J.k === 'big' && J.s) ? '' : st, tag: tag ? J.t : '', sub: t => { const C = getC(nm.k), s = grp && C.st[t.id]; return s && s.j ? `<small>${contGroup(C, 0).indexOf(t.id) + 1}º • ${s.p} ponto${s.p === 1 ? '' : 's'}</small>` : ''; } });
  const esp = esK(nm.k) && esNext(nm, ev, { fin, ph: ph.replace(/ \(.*\)$/, ''), leg, l: koIda(ev, nm), loc: loc + (c ? ' • ' + c : ''), st, tag: tag ? J.t : '', riv: J && J.k === 'riv' ? J.t : '', sub: t => { const v = lp && lp.some(x => x.s.j); return v ? `<small>${lp.indexOf(t) + 1}º • ${t.s.p} ponto${t.s.p === 1 ? '' : 's'}</small>` : ''; } });
  const epl = nm.k === 'ENG' && eplNext(nm, ev, { n: ev.round + 1, loc: loc + (c ? ' • ' + c : ''), st, tag: tag ? J.t : '', sub: t => lp && lp.some(x => x.s.j) ? `<small>${lp.indexOf(t) + 1}º • ${t.s.p} ponto${t.s.p === 1 ? '' : 's'}</small>` : '' });
  const sup = nm.k === 'sup' && supNext(nm, ev, { loc: loc + (c ? ' • ' + c : ''), st, tag: tag ? J.t : '' });
  const cop = nm.k === 'cop' && coNext(nm, ev, { loc: loc + (c ? ' • ' + c : '') });
  const srb = a.fam === 'bz' && sbNext(nm, ev, { leg: lg ? '' : /ida/.test(leg) ? '01' : '02', l: koIda(ev, nm), loc: loc + (c ? ' • ' + c : ''), st, tag: tag ? J.t : '', sub: t => { const p = lg ? lp : standings(2); return p && p.some(x => x.s.j) ? `<small>${p.indexOf(t) + 1}º • ${t.s.p} ponto${t.s.p === 1 ? '' : 's'}</small>` : ''; } });
  const csc = nm.k === 'c' && cscNext(nm, ev, { fin: fin || (ev.phase === 'k'), n: ev.round + 1, leg, loc: loc + (c ? ' • ' + c : ''), st, tag: tag ? J.t : '', sub: t => { const C = grp && getC('c'), s = C && C.st[t.id], v = s ? s.j && `${contGroup(C, C.groups.findIndex(g => g.includes(t.id))).indexOf(t.id) + 1}º • ${s.p} ponto${s.p === 1 ? '' : 's'}` : lp && lp.some(x => x.s.j) && `${lp.indexOf(t) + 1}º • ${t.s.p} ponto${t.s.p === 1 ? '' : 's'}`; return v ? `<small>${v}</small>` : ''; } });
  return `<div class="panel arp">${pau || ucl || epl || csc || sup || esp || cop || srb || arBox(nm.k, fin ? 'arfin' : '', `${arHead(nm.k, nm.comp, nm.k === 'rec' ? 'Recopa' : fin ? 'Grande final' : gr ? 'Grupo ' + arGL(gC, gi) : ph.replace(/ \(.*\)$/, ''), [nm.comp + ' ' + G.year, leg].filter(Boolean).join(' • '))}
    <div class="arm">${sd(H)}<div class="arc">${arCupSvg(a.cup, 128)}</div>${sd(Aw)}</div>${tag ? `<div class="arv">${jkIco(J.k, 16)}${nwe(J.t)}</div>` : ''}
    <div class="ard"><b>${gsDate(ev.date)} • ${hourOf(ev)}</b><span>${nwe(loc)}${c ? ' • ' + nwe(c) : nm.arena ? ' • campo neutro' : ''}</span>${l ? `<span>${nwe(l)}</span>` : ''}</div>${gr ? arGrpRow(gC, gi) : ''}${st ? `<p class="ars">${nwe(st)}</p>` : ''}`)}
    <div class="pb">${info}${D && D.ties.length > 1 ? `<button class="btn ghost sm" style="width:100%;margin-top:10px" data-a="arver" data-k="${nm.k}">Ver todos os confrontos</button>` : gC ? `<button class="btn ghost sm" style="width:100%;margin-top:10px" data-a="arver" data-k="${nm.k}" data-g="1">Ver todos os grupos</button>` : ''}${COMPS[nm.k] || srb ? `<button class="btn ghost sm" style="width:100%;margin-top:10px" data-a="artes" data-k="${srb ? 'b' : nm.k}">Ver as artes ${lg ? 'da rodada' : 'da competição'}</button>` : ''}</div></div>`;
}

// o mesmo cartaz para as ligas e copas de "Jogar um campeonato" (ligas.js). m: próximo jogo, com kn = { t: fase, leg, fin, hi, ag, l: ida }
function arLx(m, wx) {
  const q = m.kn, k = G.av.k, a = arOf(k), n = avNm(k), my = m.h === G.me ? 0 : 1, sd = i => `<div class="art" data-a="lxclub" data-id="${i}" style="cursor:pointer">${crest(T(i), 86)}<b>${nwe(T(i).name)}</b><small>Força ${Math.round(teamOvr(T(i)))}</small></div>`;
  const st = dzStake({ k: q.fin ? 'fin' : 'ko', leg: q.leg, my, hi: q.hi, ko: { l: q.l, x: q.ag }, nx: lxNxN() });
  return `<div class="panel arp">${arBox(k, q.fin ? 'arfin' : '', `${arHead(k, n, q.t.replace(/^Playoffs: ./, x => x.slice(-1).toUpperCase()), [n + ' ' + avYr(), ['', 'Jogo de ida', 'Jogo de volta'][q.leg]].filter(Boolean).join(' • '))}
    <div class="arm">${sd(m.h)}<div class="arc">${arCupSvg(a.cup, 128)}</div>${sd(m.a)}</div>
    <div class="ard"><b>${gsDate(m.d)}</b><span>${nwe(m.ar || '')}${m.m.arena ? ' • campo neutro' : ''}</span>${m.ko ? `<span>${m.ko}</span>` : ''}</div><p class="ars">${nwe(st)}</p>`)}${wx ? `<div class="pb"><div class="info" style="margin:0">${wx}</div></div>` : ''}</div>`;
}

// ===================== confrontos definidos e chaveamento =====================
function arData(k) {   // fase atual do mata-mata de uma copa (null se não houver)
  const C = k === 'copa' ? G.cup : getC(k); if (!C || C.stage === 'g' || C.champ || C.done || !C.ties || !C.ties.length || typeof C.stage !== 'number') return null;
  const L = k === 'copa' ? cupN() : C.ko, st = C.stage; if (!L || !L[st]) return null;
  const ev = G.cal.filter(e => (k === 'copa' ? e.type === 'copa' : e.type === 'x' && e.k === k) && e.stage === st && e.phase !== 'g' && e.phase !== 'po'), dt = l => (ev.find(e => e.leg === l) || {}).date, n = C.ties.length;
  return { k, st, nm: L[st], last: st === L.length - 1, ties: C.ties, dates: dt(0) && dt(1) ? `Ida ${gsDate(dt(0))} • Volta ${gsDate(dt(1))}` : ev[0] ? gsDate(ev[0].date) : '', fix: [2, 4, 8].includes(n) && !(C.ent && C.ent[st + 1]) && !C.qual && (k !== 'copa' || n === 2) && L.length - 1 - st === Math.log2(n) };
}
const arTieTx = t => t.w != null ? (t.pen ? `${t.hg}(${t.pen[0]}) x (${t.pen[1]})${t.ag}` : t.hg != null ? `${t.hg} x ${t.ag}` : 'x') : t.l1 ? `${t.l1[0]} x ${t.l1[1]}` : 'x';
function arTies(D) {
  const mine = t => t.h === G.me || t.a === G.me, L = D.ties.slice().sort((a, b) => mine(b) - mine(a)), n = L.length, tm = (id, t) => { const x = T(id); return `<span class="${t.w != null && t.w !== id ? 'o' : ''}">${crest(x, n > 8 ? 26 : 38)}<small>${nwe(n > 8 ? x.short : x.name)}</small></span>`; };
  return `<div class="arg${n > 8 ? ' sm' : ''}${n < 3 ? ' um' : ''}">${L.map(t => `<div class="${mine(t) ? 'me' : ''}">${tm(t.h, t)}<b>${arTieTx(t)}</b>${tm(t.a, t)}</div>`).join('')}</div>`;
}
function arBrk(D) {   // chave com a taça no meio: metade dos confrontos de cada lado
  const n = D.ties.length, hf = n / 2, cols = Math.log2(n) + 1, P = [], ln = [], rows = hf * 2, X = [0, 1, 2, 3].map(c => (cols === 4 ? 6.5 : cols === 3 ? 9 : 11) + c * (cols === 4 ? 11.5 : cols === 3 ? 14 : 18));
  [0, 1].forEach(sd => {
    const L = D.ties.slice(sd * hf, sd * hf + hf), x = c => sd ? 100 - X[c] : X[c]; let ys = [];
    L.forEach((t, i) => [t.h, t.a].forEach((id, j) => { const y = (i * 2 + j + .5) / rows * 100; ys.push(y); P.push([x(0), y, id, t.w != null && t.w !== id]); }));
    let win = L.map(t => t.w); for (let c = 1; c < cols; c++) { const nx = []; for (let i = 0; i < ys.length; i += 2) { const y = (ys[i] + ys[i + 1]) / 2, xm = (x(c - 1) + x(c)) / 2; ln.push(`M${x(c - 1)} ${ys[i]}H${xm}V${ys[i + 1]}H${x(c - 1)}M${xm} ${y}H${x(c)}`); nx.push(y); P.push([x(c), y, c === 1 && win[i / 2] || 0]); } ys = nx; win = []; }
  });
  return `<div class="arb" style="--r:${rows}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${ln.join('')}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>${P.map(([x, y, id, o]) => `<div class="arn${id === G.me ? ' me' : ''}${o ? ' o' : ''}${id ? '' : ' v'}" style="left:${x}%;top:${y}%"${id ? ` title="${nwe(T(id).name)}"` : ''}>${id ? crest(T(id), cols === 4 ? 26 : 34) : ''}</div>`).join('')}<div class="arc">${arCupSvg(arOf(D.k).cup, cols === 4 ? 104 : 128)}</div></div>`;
}
function arTiesModal(k, novo) {
  if (k === 'bpo') { sbPoModal(novo); return; }
  const D = arData(k); if (!D) { closeModal(); return; } if (k === 'cop') { coModal(0); return; } const cn = CONTN[k] || (k === 'copa' ? 'Copa do Brasil' : COMPS[k] ? COMPS[k].n : ''), big = D.ties.length > 16;
  if (big) D.ties = D.ties.filter(t => t.h === G.me || t.a === G.me).concat(D.ties.filter(t => t.h !== G.me && t.a !== G.me)).slice(0, 16);
  openModal(`${X()}${arBox(k, 'arq', `${arHead(k, cn, novo ? 'Confrontos definidos' : D.nm, novo ? D.nm + ' • ' + D.dates : cn + ' ' + G.year + (D.dates ? ' • ' + D.dates : ''))}${D.fix ? arBrk(D) : arTies(D)}`)}${D.fix ? arBox(k, 'arq ar2', arTies(D)) : ''}<button class="btn" style="width:100%;margin-top:12px" data-a="close">Continuar</button>`, k);
}
// depois de cada dia: se saíram os confrontos de uma fase com o seu time, mostra o cartaz uma vez
const AR_SEEN = new WeakMap();
function arCheck(quiet) {
  if (!G || G.mode || G.on || G.av || !G.me) return; const now = {};
  ['copa'].concat(Object.keys(G.cont || {}), Object.keys(G.cx || {})).forEach(k => { let D = null; try { D = arData(k); } catch (e) { } if (D && D.ties.length > 1 && D.ties.length <= 16 && D.ties.some(t => t.h === G.me || t.a === G.me) && D.ties.every(t => t.h && t.a)) now[k] = G.year + '-' + D.st; });
  const old = AR_SEEN.get(G); AR_SEEN.set(G, now); if (!old || quiet) return;
  Object.keys(now).filter(k => old[k] !== now[k] && !YOUTH.includes(k)).slice(0, 1).forEach(k => queue.push(() => arTiesModal(k, 1)));
}

// ===================== cartaz da final: os destaques dos dois times em volta da taça =====================
function arStars(id, yth) { if (yth) return []; try { const t = T(id), lu = id === G.me ? getLineup(t) : autoLineup(t, t.form); return lu.map(P).filter(p => p && p.pos !== 'GL').sort((a, b) => b.ovr + (SW[b.pos] || 0) * 4 - a.ovr - (SW[a.pos] || 0) * 4).slice(0, 4); } catch (e) { return []; } }
function arFinal(f, um, cn, when, where) {
  if (f.k === 'c') { const [d, hr] = when.split(' • '); return arBox('c', 'arfp tc tc-n x-f', cscPoster('', { h: um.h, a: um.a, leg: cscC() && cscC().stage === 1 ? 2 : 1, quando: d.slice(0, 5).replace('/', '.') + ', às ' + hr.replace('h00', 'h'), onde: where })); }
  if (f.k === 'cop') return coFinPost(um, when, where);
  const S = [um.h, um.a].map(id => arStars(id, f.yth)), H = T(um.h), Aw = T(um.a), nm = p => nwe(p.name);
  return arBox(f.k, 'arfp', `${arHead(f.k, cn, 'Grande final', cn + ' ' + G.year + (f.yth || !um || !um.leg ? '' : ' • ' + um.leg))}<canvas id="arfc" data-h="${um.h}" data-a="${um.a}" data-c="${arOf(f.k).cup}"></canvas>
    <div class="arfn"><div>${S[0].slice(0, 3).map(nm).join('<br>')}</div><div>${S[1].slice(0, 3).map(nm).join('<br>')}</div></div>
    <div class="arm">${`<div class="art">${crest(H, 58)}<b>${nwe(H.name)}</b></div><em>x</em><div class="art">${crest(Aw, 58)}<b>${nwe(Aw.name)}</b></div>`}</div><div class="ard"><b>${when}</b><span>${nwe(where)}</span></div>`);
}
function arStad(c, W, H, ty, rnd) {   // estádio ao fundo: céu, cobertura, refletores e torcida
  const sun = ty === 'cbr', g = c.createLinearGradient(0, 0, 0, H), Y = H * .34; if (sun) { g.addColorStop(0, 'rgba(38,92,190,.95)'); g.addColorStop(.3, 'rgba(255,190,90,.95)'); g.addColorStop(.55, 'rgba(120,52,40,.9)'); } else { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, 'rgba(255,214,140,.16)'); g.addColorStop(.55, 'rgba(0,0,0,.35)'); } g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(12,10,18,.62)'; c.beginPath(); c.moveTo(0, Y * .55); c.quadraticCurveTo(W / 2, Y * 1.5, W, Y * .55); c.lineTo(W, H); c.lineTo(0, H); c.fill();   // arquibancada em curva
  c.strokeStyle = 'rgba(255,240,205,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, Y * .55); c.quadraticCurveTo(W / 2, Y * 1.5, W, Y * .55); c.stroke();
  for (let i = 0; i < 520; i++) { const x = rnd() * W, q = x / W, y0 = Y * .55 + 4 * q * (1 - q) * Y * .475, y = y0 + 6 + rnd() * H * .4; c.fillStyle = ['#ffd9a0', '#fff', '#c9d6ff', '#ffb36b'][i % 4]; c.globalAlpha = .12 + rnd() * .4; c.fillRect(x, y, 1.6, 1.6); }
  c.globalAlpha = 1; [.06, .2, .8, .94].forEach(q => { const x = W * q, y = Y * .55 + 4 * q * (1 - q) * Y * .475, l = c.createRadialGradient(x, y, 0, x, y, 34); l.addColorStop(0, 'rgba(255,250,225,.95)'); l.addColorStop(.18, 'rgba(255,240,190,.4)'); l.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = l; c.fillRect(x - 34, y - 34, 68, 68); }); c.restore();
}
function arFinalDraw() {
  const cv = document.getElementById('arfc'); if (!cv) return; const W = cv.clientWidth, H = cv.clientHeight, D = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d'); if (!W || !c) return; cv.width = W * D; cv.height = H * D; c.scale(D, D);
  const ids = [+cv.dataset.h, +cv.dataset.a], K = pchKits(T(ids[0]), T(ids[1])), rnd = lvRng(ids[0] * 31 + ids[1]), sp = Math.min(W, 460);
  arStad(c, W, H, cv.dataset.c, rnd);
  const g = c.createRadialGradient(W / 2, H * .52, 0, W / 2, H * .52, H * .5); g.addColorStop(0, 'rgba(255,226,150,.55)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  [[.36, .74, 0, 10], [.235, .84, 0, 7], [.115, 1, .1, 9]].forEach(([dx, z, up, n], i) => [0, 1].forEach(s => { const h = H * .98 * z; dzMan(c, W / 2 + (s ? 1 : -1) * sp * [.4, .29, .17][i], H * (1.02 + [.02, .1, .22][i]), h, { a: K[s][0], b: K[s][1], sk: DZSK[Math.floor(rnd() * 5)], hr: DZHR[Math.floor(rnd() * 4)], n: s ? n + 1 : n, up: i === 0 && ((s + ids[0]) % 2) ? .85 : 0 }); }));
  arCupCv(c, W / 2, H * .93, H * (AR_FOTO[cv.dataset.c] ? .66 : .8), cv.dataset.c);
}
Object.assign(A, { artes(d) { const u = ui(); u.page = 'comp'; u.sub.ck = d.k; u.sub.creg = rgOf(d.k); u.sub.csub = 'art'; u.sub.at = null; if (G.av) { u.avp = 'comp'; u.sub.avk = d.k; } render(); const e = document.getElementById('atw'); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); }, arver(d) { if (d.g) arGrpModal(d.k); else arTiesModal(d.k, 0); } });
// cartão pequeno da faixa do Painel: o mesmo fundo do cartaz
function arS(J, m) { if (!arOn(J, m.ev, m.k)) return ''; const a = arOf(m.k); return a.css + 'background:' + (a.fam === 'br' ? a.bg.replace('92px', '56px') : a.fam === 'epl' ? a.bg.replace(/64px/g, '20px') : a.fam === 'sec' ? a.bg.replace('top/400px', 'top/190px') : a.fam === 'bz' ? a.bg.replace('420px', '190px') : a.fam === 'spe' ? a.bg.replace(/88px/g, '30px') : a.fam === 'cop' ? coTopo().replace('76px', '34px') : a.fam === 'lib' ? a.bg.replace('center/cover', 'center/113% auto') : a.bg) + ';'; }   // fitas mais finas: o cartão é estreito

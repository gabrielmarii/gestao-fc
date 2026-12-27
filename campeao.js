/* Gestão FC: a tela de campeão (depois da final) com a cara de cada campeonato.
   finPostModal(r, follow) é chamada por finAfter e por A.finrev (index.html); finFollowModal(r), antes dela, quando a final é de outros times;
   avEndModal (avulso.js) usa cpAv quando a edição acaba sem cerimônia. r: { k, nm, A, B, sc, pen, ch, two, liga, third, pt, arena, yr, user }.
   Cores, letra e fundo vêm de alFam (aovivo.js) e arOf (arte.js). Aqui ficam o pódio, o desenho atrás da taça, o papel picado e o nome do título.
   CSS: bloco "tela de campeão" no index.html. Competição nova: uma linha em CP_F (família) e outra em CP_TI (título); sem elas, usa as cores dela em TH. */
'use strict';

// ===================== nome do título: "Campeão ..." =====================
// texto único, ou [masculino, feminino]. O que não está aqui vira "da/do" + nome da competição.
const CP_TI = {
  lib: 'da América', flib: 'da América', ucl: 'da Europa', mund: 'do mundo', fmund: 'do mundo', wc: 'do mundo', wwc: 'do mundo', oly: ['olímpico', 'olímpica'], euro: 'da Europa', ca: 'da América', fz: 'da Finalíssima', liga: ['brasileiro', 'brasileira'], fem: ['brasileiro', 'brasileira'], inter: 'Intercontinental', sup: 'da Supercopa', rec: 'da Recopa', sula: 'da Sul-Americana', uel: 'da Europa League', uecl: 'da Conference League', uyl: 'da Youth League',
  b: 'da Série B', c: 'da Série C', d: 'da Série D', ne: 'do Nordeste', cop: 'da Copinha', kl: 'da Kings League', ENG: ['inglês', 'inglesa'], ESP: ['espanhol', 'espanhola'], ITA: ['italiano', 'italiana'], GER: ['alemão', 'alemã'], FRA: ['francês', 'francesa'], facup: 'da Copa da Inglaterra',
  uAC: ['acreano', 'acreana'], uAL: ['alagoano', 'alagoana'], uAM: 'amazonense', uAP: 'amapaense', uBA: ['baiano', 'baiana'], uCE: 'cearense', uDF: 'brasiliense', uES: 'capixaba', uGO: ['goiano', 'goiana'], uMA: 'maranhense', uMG: ['mineiro', 'mineira'], uMS: 'sul-mato-grossense', uMT: 'mato-grossense', uPA: 'paraense',
  uPB: ['paraibano', 'paraibana'], uPE: ['pernambucano', 'pernambucana'], uPI: 'piauiense', uPR: 'paranaense', uRJ: 'carioca', uRN: 'potiguar', uRO: 'rondoniense', uRR: 'roraimense', uRS: ['gaúcho', 'gaúcha'], uSC: 'catarinense', uSE: ['sergipano', 'sergipana'], uSP: 'paulista', uTO: 'tocantinense'
};
const CP_FEM = new Set(['fem', 'fcb', 'flib', 'fmund', 'wwc']);
const cpDe = n => (/^Eliminat/.test(n) ? 'das ' : /^(Campeonato|Mundial|Brasileir|Torneio|Troféu)/.test(n) ? 'do ' : 'da ') + n;
const cpGen = (k, C) => CP_FEM.has(k) || (k[0] === 'w' && LXC[k]) ? 'as' : C.id ? (FEMT.has(C.n) ? 'a' : 'o') : /^(?!Quênia)\S*a( |$)/.test(C.n) && k !== 'kl' ? 'a' : 'o';   // clubes femininos no plural; seleções pelo nome do país
function cpTit(k, C, nm) {
  const g = cpGen(k, C), t = CP_TI[k === 'est' ? bjKey(k) : k], x = t == null || (k === 'kl' && /Cup/.test(nm)) ? cpDe(String(nm).replace(/ \(.*\)$/, '')) : Array.isArray(t) ? (g === 'as' ? t[1] + 's' : t[g === 'a' ? 1 : 0]) : t;
  return [{ o: 'Campeão', a: 'Campeã', as: 'Campeãs' }[g], x];
}

// ===================== desenho atrás da taça: caixa de 360 x 300, centro em 180, 150 =====================
const cpRays = (n, r, w, c, o) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, p = q => `${(180 + Math.cos(q) * r).toFixed(0)} ${(150 + Math.sin(q) * r).toFixed(0)}`; return `<path d="M180 150L${p(a - w)} ${p(a + w)}z" fill="${c}" opacity="${o}"/>`; }).join('');
const cpRing = (n, r0, d, c, w) => `<g fill="none" stroke="${c}">${Array.from({ length: n }, (_, i) => `<circle cx="180" cy="150" r="${r0 + i * d}" stroke-width="${(w * (1 - i / n * .7)).toFixed(1)}" opacity="${(.9 - i / n * .75).toFixed(2)}"/>`).join('')}</g>`;
const cpPoly = (n, r, a) => Array.from({ length: n }, (_, i) => { const q = a + i * 2 * Math.PI / n; return `${(180 + Math.cos(q) * r).toFixed(1)} ${(150 + Math.sin(q) * r).toFixed(1)}`; }).join(' ');
const CP_S = {
  cop: () => '<path d="M66 54h206v212H106a40 40 0 0 1-40-40z" fill="#fff"/><path d="M92 34h162a40 40 0 0 1 40 40v172H92z" fill="#ffe128"/>',
  lib: c => cpRays(22, 230, .055, c, .2) + cpRing(1, 96, 0, c, 2),
  sula: c => `<path d="${arStar(180, 150, 150, 0)}" fill="${c}" opacity=".9"/><path d="${arStar(180, 150, 104, 0)}" fill="#0b249f"/>`,
  copa: () => '<circle cx="180" cy="150" r="118" fill="#fff"/><path d="M62 150a118 118 0 0 0 118 118V150z" fill="#0fae4b"/><path d="M298 150A118 118 0 0 0 180 32v118z" fill="#ffd91a"/>',
  mund: c => cpRing(9, 70, 11, c, 3.4),
  inter: c => cpRays(40, 220, .02, c, .35) + `<circle cx="180" cy="150" r="104" fill="#2a160a" stroke="${c}" stroke-width="2"/>`,
  sup: c => `<path d="M180 14L316 150 180 286 44 150z" fill="none" stroke="${c}" stroke-width="3"/><path d="M180 38l112 112-112 112L68 150z" fill="${c}" opacity=".16"/>`,
  rec: () => cpRays(9, 260, .1, '#c9ecff', .28) + '<circle cx="180" cy="150" r="92" fill="#fff" opacity=".18"/>',
  ucl: () => '<linearGradient id="cpu" x2="1" y2="1"><stop stop-color="#7df0ff"/><stop offset=".4" stop-color="#f7f3a0"/><stop offset=".6" stop-color="#ff3d6e"/><stop offset="1" stop-color="#5b2bff"/></linearGradient>' + `<g fill="none" stroke="url(#cpu)">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="180" cy="150" rx="${98 + i * 5}" ry="${112 - i * 4}" transform="rotate(${i * 15 - 30} 180 150)" stroke-width="1.6"/>`).join('')}</g>`,
  uel: c => `<g fill="none" stroke="${c}">${Array.from({ length: 7 }, (_, i) => `<polygon points="${cpPoly(8, 92 + i * 15, Math.PI / 8)}" stroke-width="${(5 - i * .65).toFixed(1)}" opacity="${(1 - i * .13).toFixed(2)}"/>`).join('')}</g>`,
  uecl: () => `${['#00d43a', '#00ffa8'].map((c, i) => `<linearGradient id="cpw${i}" gradientUnits="userSpaceOnUse" x2="360"><stop stop-color="${c}" stop-opacity="0"/><stop offset=".2" stop-color="${c}"/><stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')}<g fill="none">${uecFita(14, [-10, 90, 90, 20, 190, 250, 370, 120], [-10, 230, 110, 180, 230, 290, 370, 190], 1, 5, 'url(#cpw0)')}${uecFita(10, [-10, 200, 100, 260, 220, 60, 370, 40], [-10, 260, 130, 290, 250, 130, 370, 90], 1, 4, 'url(#cpw1)', .8)}</g>`,
  epl: () => { const b = 'M62 -2h46l28 32h-17l32 36h-48l-30 -34h17z', z = (x, y, s, o) => `<path d="${b}" transform="translate(${x} ${y}) scale(${s})" fill="#9747ff" opacity="${o}"/>`; return z(-62, 17, 2.7, .9); },
  fz: c => cpRays(30, 250, .035, '#6a68ff', .3) + `<g fill="none" stroke-linecap="round"><path d="M66 214A132 132 0 0 0 180 284A132 132 0 0 0 294 214" stroke="#c98f23" stroke-width="6"/><path d="M92 40A128 128 0 0 0 100 226M268 40A128 128 0 0 1 260 226" stroke="${c}" stroke-width="9"/><path d="M122 34A126 126 0 0 0 128 244M238 34A126 126 0 0 1 232 244" stroke="#fff" stroke-width="6" opacity=".85"/></g>`,
  sec: () => `<radialGradient id="cpc"><stop stop-color="#5b7bff"/><stop offset="1" stop-color="#2436d6" stop-opacity="0"/></radialGradient><circle cx="180" cy="150" r="148" fill="url(#cpc)"/><path d="M-4 214Q70 196 150 236T364 226v26Q262 262 180 252T-4 244z" fill="#3b63ff"/><path d="M-4 236Q80 214 168 254T364 246v13Q262 280 176 268T-4 256z" fill="#fff" opacity=".94"/><g fill="none" stroke="#ffd471"><circle cx="180" cy="150" r="122" stroke-width="12" opacity=".25"/><circle cx="180" cy="150" r="122" stroke-width="4"/><circle cx="180" cy="150" r="112" stroke-width="1.4" opacity=".8"/></g>`,
  esp: c => ofOn() ? `<path transform="translate(26 6) scale(2.9)" fill="${c}" d="${ES_M.ll[2]}"/>` : `<path fill="${c}" d="M60 290L190 10h70L130 290z"/>`,
  rey: () => `<g fill="#d00f33">${[0, 1, 2, 3].map(i => `<path d="M${76 + i * 26} ${20 + i * 14}h15v${220 - i * 18}h-15zM${269 - i * 26} ${20 + i * 14}h15v${220 - i * 18}h-15z" opacity="${(1 - i * .2).toFixed(1)}"/>`).join('')}</g>`,
  spe: c => `<path fill="${c}" d="M180 20L318 260H42z"/><path fill="#a59d92" d="M180 20l138 240-138-70z"/>`,
  pau: () => '<radialGradient id="cpp"><stop stop-color="#ffd0a8"/><stop offset=".35" stop-color="#ff5a12"/><stop offset=".7" stop-color="#ff2d78" stop-opacity=".55"/><stop offset="1" stop-color="#ff2d78" stop-opacity="0"/></radialGradient><circle cx="180" cy="150" r="150" fill="url(#cpp)"/>',
  mdo: (c, q) => q.map((x, i) => `<path fill="${x}" d="M${180 - 148 + i * 26} 290V${170 - 0}a${148 - i * 26} ${148 - i * 26} 0 0 1 ${2 * (148 - i * 26)} 0V290z"/>`).join(''),
  kl: c => Array.from({ length: 6 }, (_, i) => `<path d="M${40 + i * 9} 290L${150 + i * 9} 10h${8 - i}L${48 + i * 8} 290zM${320 - i * 9} 290L${210 - i * 9} 10h-${8 - i}L${312 - i * 8} 290z" fill="${c}" opacity="${(1 - i * .15).toFixed(2)}"/>`).join(''),
  bz: () => ofOn() ? `<path transform="translate(60 18) scale(.262)" fill="#6a58ff" fill-rule="evenodd" d="${SB_EMB}"/>` : cpRing(3, 104, 14, '#6a58ff', 8),
  br: (c, q) => [140, 108, 76].map((r, i) => `<path d="M180 ${150 - r}L${180 + r} 150 180 ${150 + r} ${180 - r} 150z" fill="${[q[2], q[0], c][i]}"/>`).join(''),
  x: (c, q) => `<path d="M20 270L220 30h54L74 270z" fill="${q[0]}"/><path d="M108 270L308 30h30L138 270z" fill="${q[1]}"/>`
};

// ===================== pódio e papel picado por família =====================
// p: [campeão, vice, terceiro ou placar], cada um [fundo, letra] • s: formato do bloco (CSS .cp-*) • c: cores do papel • f: formato do papel (clip-path)
const CP_K = { tri: 'polygon(50% 0,100% 100%,0 100%)', los: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', est: 'polygon(50% 0,62% 36%,100% 36%,69% 58%,81% 96%,50% 73%,19% 96%,31% 58%,0 36%,38% 36%)', raio: 'polygon(30% 0,80% 0,60% 40%,100% 40%,25% 100%,42% 52%,0 52%)', q4: 'ellipse(100% 100% at 0 100%)', bola: 'circle(50%)', fita: 'polygon(35% 0,100% 0,65% 100%,0 100%)' };
const CP_F = {
  cop: { s: 'folha', p: [['#ffe128', '#5a0099'], ['#ff0096', '#fff'], ['#ff6400', '#fff']], c: ['#ffe128', '#ff0096', '#00dcea', '#ffffff'], f: 'q4' },
  lib: { s: 'placa', p: [['linear-gradient(90deg,#3a1f0c,#6b3f1b 50%,#341b0a)', '#ffe3a0'], ['linear-gradient(90deg,#24140a,#452810 50%,#20110a)', '#ecd9a8'], ['linear-gradient(90deg,#24140a,#452810 50%,#20110a)', '#ecd9a8']], c: ['#ffd676', '#c98a1c', '#fff4cf'], f: '' },
  sula: { s: 'corte', p: [['linear-gradient(160deg,#fff0b8,#ffc42e 45%,#c98a1c)', '#04103f'], ['linear-gradient(160deg,#4d78ff,#1a3fd0)', '#fff'], ['linear-gradient(160deg,#3b66ff,#12309f)', '#fff']], c: ['#ffd24a', '#ffffff', '#4d78ff'], f: 'est' },
  copa: { s: 'mole', p: [['#0a1f57', '#fff'], ['#0fae4b', '#fff'], ['#ffd91a', '#0a1f57']], c: ['#0a1f57', '#ffd91a', '#0fae4b', '#ffffff'], f: 'bola' },
  mund: { s: 'arco', p: [['linear-gradient(150deg,#ffe9b4,#e0ad4c 55%,#a87422)', '#1a1204'], ['linear-gradient(150deg,#5b4119,#2a1c08)', '#ffe9b4'], ['linear-gradient(150deg,#5b4119,#2a1c08)', '#ffe9b4']], c: ['#f0c566', '#fff1cc', '#a87422'], f: 'bola' },
  inter: { s: 'arco', p: [['linear-gradient(180deg,#ffe2bd,#d98f4a 65%,#a4622e)', '#1c0e05'], ['linear-gradient(180deg,#6b3d1d,#33190b)', '#ffe2bd'], ['linear-gradient(180deg,#6b3d1d,#33190b)', '#ffe2bd']], c: ['#e7a866', '#ffe2bd', '#ffffff'], f: 'bola' },
  sup: { s: 'diag', p: [['linear-gradient(100deg,#f3d998,#cfa656 55%,#a87c30)', '#0a0a0a'], ['#3c4447', '#fff'], ['#3c4447', '#fff']], c: ['#dcb561', '#f3d998', '#ffffff'], f: 'los' },
  rec: { s: 'mole', p: [['linear-gradient(180deg,#fff,#c4e6ff)', '#04205f'], ['linear-gradient(180deg,#2f8ff0,#0a3fa8)', '#fff'], ['linear-gradient(180deg,#2f8ff0,#0a3fa8)', '#fff']], c: ['#ffffff', '#8fd3ff', '#2f9bf5'], f: 'fita' },
  ucl: { s: 'luz', p: [['#1b2cff', '#fff'], ['#04055c', '#6df3ff'], ['#04055c', '#6df3ff']], c: ['#6df3ff', '#f7f3a0', '#ff3d6e', '#ffffff'], f: 'est' },
  uyl: { s: 'luz', p: [['#2f5fc8', '#fff'], ['#0a1a3f', '#9cc8ff'], ['#0a1a3f', '#9cc8ff']], c: ['#8fc0ff', '#ffffff', '#7fe0d0'], f: 'est' },
  uel: { s: 'corte', p: [['#ff6900', '#0a0605'], ['#3a302c', '#fff'], ['#3a302c', '#fff']], c: ['#ff6900', '#ff9a2e', '#ffffff'], f: 'raio' },
  uecl: { s: 'corte', p: [['#00c41c', '#00140c'], ['#0b3322', '#e2fff0'], ['#0b3322', '#e2fff0']], c: ['#00c41c', '#00ffa8', '#ffffff'], f: 'raio' },
  epl: { s: 'folha', p: [['linear-gradient(120deg,#e2ff2b,#5dfa62 50%,#3ff0e0)', '#37003c'], ['#fff', '#37003c'], ['#6a1fc9', '#fff']], c: ['#e2ff2b', '#3ff0e0', '#9747ff', '#ffffff'], f: 'raio' },
  fz: { s: 'diag', p: [['linear-gradient(180deg,#ffd777,#eeb128 55%,#c98f23)', '#03003a'], ['linear-gradient(180deg,#3a38c4,#14126e)', '#fff'], ['linear-gradient(180deg,#3a38c4,#14126e)', '#fff']], c: ['#eeb128', '#ffffff', '#6da9e1', '#c5333d'], f: 'fita' },
  sec: { s: 'corte', p: [['#fff84d', '#00005e'], ['#00302a', '#fff200'], ['#00302a', '#fff200']], c: ['#fff84d', '#ffffff', '#4d6bff', '#c9d2ff'], f: 'fita' },
  esp: { s: 'reto', p: [['#fff', '#03031f'], ['#2a2a6b', '#fff'], ['#2a2a6b', '#fff']], c: ['#ff4b44', '#ffffff', '#ffb3af'], f: '' },
  rey: { s: 'reto', p: [['#ffd100', '#1d172c'], ['#4a3f69', '#fff'], ['#4a3f69', '#fff']], c: ['#ffd100', '#d8103a', '#ffffff'], f: 'fita' },
  spe: { s: 'ponta', p: [['#fff', '#14151f'], ['#5a554e', '#fff'], ['#5a554e', '#fff']], c: ['#ff2d0a', '#a59d92', '#ffffff'], f: 'tri' },
  pau: { s: 'arco', p: [['linear-gradient(170deg,#ff2d78,#ff5a12)', '#fff'], ['#3b32f0', '#fff'], ['#3b32f0', '#fff']], c: ['#ff2d78', '#ff5a12', '#ffb27d', '#ffffff'], f: 'bola' },
  mdo: { s: 'folha', q: ['#7a1212', '#d60000', '#b388ff', '#b1ee00'], p: [['#000', '#b1ee00'], ['#d60000', '#fff'], ['#6200ea', '#fff']], c: ['#b1ee00', '#d60000', '#b388ff', '#64ffda'], f: 'q4' },
  mdf: { s: 'folha', q: ['#1a237e', '#e91e63', '#ffab91', '#64ffda'], p: [['#000', '#64ffda'], ['#e91e63', '#fff'], ['#1a237e', '#fff']], c: ['#64ffda', '#e91e63', '#ffab91', '#ffffff'], f: 'q4' },
  bz: { s: 'reto', p: [['linear-gradient(#fff04a 0 12px,#2a08dc 12px)', '#fff'], ['linear-gradient(#d9d6ff 0 8px,#1c0aa6 8px)', '#fff'], ['linear-gradient(#d9d6ff 0 8px,#1c0aa6 8px)', '#fff']], c: ['#fff04a', '#ffffff', '#6a58ff'], f: 'fita' },
  kl: { s: 'diag', p: [['#f3b63a', '#121212'], ['#34343a', '#fff'], ['#34343a', '#fff']], c: ['#f3b63a', '#ffffff', '#77602c'], f: 'tri' }
};
function cpOf(k) {   // visual completo de uma competição
  const K = k === 'est' ? bjKey(k) : k, F = alFam(K), a = arOf({ fmund: 'mund', flib: 'lib', fcb: 'copa' }[K] || K);
  const fm = K === 'kl' || K === 'uyl' ? K : K === 'wwc' ? 'mdf' : K === 'fmund' ? 'mund' : CP_F[a.fam] || a.fam === 'cam' ? a.fam : a.fam === 'br' ? 'br' : 'x';
  const own = { kl: 1, uyl: 1, mdf: 1 }[fm], bg = fm === 'kl' ? kgBg(0) : K === 'oly' ? AL_F.olp.bg : own ? F.bg : fm === 'mdo' ? 'linear-gradient(rgba(16,22,79,.8),rgba(16,22,79,.72) 34%,rgba(16,22,79,.1) 70%),' + a.bg : a.bg; let V = fm === 'cam' ? kaCp() : CP_F[fm], q = V && V.q;
  if (fm === 'br') { q = [/--ark:([^;]+)/.exec(a.css)[1], 0, /--arb:([^;]+)/.exec(a.css)[1]]; V = { s: 'los', p: [[F.ac, F.ak], [q[2], '#fff'], [q[2], '#fff']], c: [F.ac, '#ffffff', q[2]], f: 'los' }; }
  let ac = F.ac;
  if (fm === 'x') { const b = !AL_X[alUF(K) || K] && BJ_COR[K], o = b ? [b[0], b[2]] : F.o ? F.o[1] : [F.ac, F.ak], h = _hsl(o[0]), dk = _hex(h[0], Math.min(.7, h[1]), .3); if (b) ac = b[3]; q = o; V = { s: 'mole', p: [[ac, F.ak], [dk, '#fff'], [dk, '#fff']], c: [ac, o[0], o[1]], f: 'fita' }; }
  const ink = fm === 'copa' ? '#0a1f57' : '#fff', in2 = own ? '#e6ebf5' : (/--ar2:([^;]+)/.exec(a.css) || [])[1] || '#e6ebf5';
  return { K, fm, F, ac, L: AL_L[F.l], bg, V, ink, in2, sc: (CP_S[fm === 'uyl' ? 'ucl' : fm === 'mdf' ? 'mdo' : fm] || CP_S.x)(fm === 'copa' ? ink : fm === 'esp' ? '#ff4b44' : F.ac, q || []), cup: fm === 'kl' ? 'kl' : fm === 'mund' ? 'mund' : arCupOf(K) };
}
const cpCup = (v, h) => v.cup === 'kl' ? `<img class="arcup" src="taca-kings.svg" height="${h}" alt="">` : arCupSvg(v.cup, h);
function cpMk(v, nm, y) {   // marca da competição no topo
  const k = v.K, e = isSP(k) ? '' : { ucl: () => uclBola(44), uel: () => uelMk(50), uecl: () => uecMk(54), ENG: () => eplMarca(34), c: () => cscMk(66, { n: 1 }), b: () => sbMarca(46), ESP: () => esMk('laliga', 26), cdr: () => esMk('rey', 42, '', 'c'), sesp: () => esMk('sup', 62), sup: () => supEm(54), wc: () => cmEm(y, 58), ca: () => kaEm(92, { y: y || kaNow().y, h: kaId() }), cop: () => coMk(36, y), oly: () => ogEm(96, { v: 'p', y, host: OLYH[y] || (G.olyCur || {}).host }), kl: () => kgLk(G.kl ? G.kl.sp : 0, 54) }[k];
  return `<i class="cem">${e ? e() : compLogo(k, nm) || ''}</i>`;
}
const cpHd = (v, nm, y, club, t, sub) => `<header class="ceh">${cpMk(v, nm, y)}<p class="cec">${nwe(club)}</p><h2 class="cet${t.some(x => x.length > 18) ? ' m' : ''}">${t.map(x => `<span>${nwe(x)}</span>`).join(' ')}</h2><p class="ces">${nwe(sub)}</p></header>`;
// bloco: n = lugar (1, 2, 3 ou 0 = sem número) • h = o que vai na frente • nm = nome embaixo • top = o que fica em cima
const cpBk = (i, n, h, nm, top, sub) => `<div class="ceb b${i}">${top || ''}<div class="k">${n ? `<em>${n}</em>` : ''}${h}</div><b>${nwe(nm)}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
const cpStage = (v, a, b, c, h) => `<div class="ceg"><svg class="ceo" viewBox="0 0 360 300" aria-hidden="true">${v.sc}</svg>${b}${a}${c}</div>`;
const cpConf = (v, t) => { const c = v.V.c.concat((t && [t.c1, t.c2] || []).filter(Boolean)); return `<div class="fconf cef" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${((i * 13) % 24) / 10}s;--z:${8 + i * 7 % 8}px;--c:${c[i % c.length]}"></i>`).join('')}</div>`; };
function cpOpen(v, k, main, side, btn) {   // main: cartaz • side: jornal e textos • btn: botões presos embaixo
  openModal(`${X()}<div class="cex">${main}</div><div class="cey">${side}</div><div class="cez">${btn}</div>`, alThK(k)); const s = $('#sheet'), L = v.L, F = v.F, q = (n, x) => s.style.setProperty(n, x);
  s.classList.add('cp', 'cp-' + v.V.s, 'cpf-' + v.fm); if (L[5]) s.classList.add('cp-up');
  q('--afn', `'${L[0]}'${AL_FB}`); q('--afw', L[1]); q('--afs', L[2] + '%'); q('--anz', L[3] + 'px'); q('--asz', L[4] + 'px'); q('--acc', v.ac); q('--ack', F.ak); q('--arr', F.r); q('--ink', v.ink); q('--in2', v.in2); q('--cpg', v.bg); if (v.V.f) q('--cfs', CP_K[v.V.f]);
  v.V.p.forEach(([b, t], i) => { q('--p' + (i + 1), b); q('--t' + (i + 1), t); }); try { document.fonts.load(`${L[1]} 20px '${L[0]}'`); } catch (e) { }
}

// ===================== telas =====================
function finPostModal(r, follow) {   // pós-final: pódio, entrega da taça e capa especial do jornal
  const a = r.ch === 'A', C = a ? r.A : r.B, V = a ? r.B : r.A, meu = r.sel ? { name: brN() } : me(), eu = x => r.user && (r.sel ? x.n === meu.name : x.id === G.me), mine = eu(C), lost = eu(V),   // r.sel: final da Seleção que você comanda
     v = cpOf(r.k), rn = r.k === 'sup' ? 'Supercopa Rei' : r.nm, sc = a ? r.sc : [r.sc[1], r.sc[0]], pen = r.pen && (a ? r.pen : [r.pen[1], r.pen[0]]);
  const cap = (() => { if (!C.id || r.liga || YOUTH.includes(r.k)) return ''; try { const t = T(C.id), lu = t.id === G.me ? getLineup(t) : autoLineup(t, t.form), p = lu.map(P).filter(Boolean).sort((x, y) => y.age - x.age || y.ovr - x.ovr)[0]; return p ? ' O capitão ' + p.name + ' levanta o troféu' : ''; } catch (e) { return ''; } })();
  const cd = r.k === 'oly' ? 'das Olimpíadas' : cpDe(rn.replace(/ \(.*\)$/, '')), [ti, tx] = cpTit(r.k, C, r.nm), pl = ti === 'Campeãs' ? 'São' : 'É';
  const hl = mine ? `${pl} ${ti.toLowerCase()}!` : lost ? 'Faltou pouco' : `${C.n} ${pl === 'É' ? 'é' : 'são'} ${ti.toLowerCase()}!`;
  const sub = mine ? `${meu.name} ${r.liga ? 'fecha a campanha e conquista' : 'vence ' + V.n + (pen && sc[0] === sc[1] ? ' nos pênaltis' : ' por ' + sc.join('x')) + ' e conquista'} ${cd.slice(1)} ${r.yr}` : lost ? `${C.n} fica com a taça ${cd}; ${meu.name} termina como vice` : `Na decisão ${cd} ${r.yr}, ${C.n} supera ${V.n}`;
  const pt = i => r.pt ? r.pt[i] + ' pontos' : '', nm = x => x.n.length > 15 && x.s ? x.s : x.n;
  const box = `<strong${sc.join('').length > 2 ? ' class="m"' : ''}>${sc[0]}<i>x</i>${sc[1]}</strong>${pen ? `<span>${pen[0]} x ${pen[1]} nos pênaltis</span>` : r.two ? '<span>no agregado</span>' : ''}`;
  const main = (mine || follow ? cpConf(v, C.id && T(C.id)) : '') + cpHd(v, r.nm, r.yr, C.n, [ti, tx], [`${rn} ${r.yr}`, r.arena].filter(Boolean).join(', '))
    + cpStage(v, cpBk(1, 1, C.cr(66), nm(C), `<div class="cea">${cpCup(v, 168)}</div>`, pt(0)), cpBk(2, 2, V.cr(46), nm(V), '', pt(1)), r.third ? cpBk(3, 3, r.third.cr(42), nm(r.third), '', pt(2)) : r.liga ? '' : cpBk(3, 0, box, 'Final'));
  const say = `Entrega da taça${r.arena && !r.liga ? ' no ' + nwe(r.arena) : ''}.${cap ? nwe(cap) + '.' : ''}${mine ? ' A festa é sua!' : ''}`;
  cpOpen(v, r.k, main, `<p class="ceq">🏆 ${say}</p>
    <div class="jrn finjr"><div class="jr-mast"><small>Edição especial • ${fd(G.date)}</small><h2>Jornal da Rodada</h2><small>${nwe(r.nm)}</small></div>
    <div class="jr-main"><div class="jr-cr">${C.cr(46)}${mine ? '<div class="jr-stamp">Extra!</div>' : ''}</div><div><small class="kick">${r.liga ? 'Campeonato' : 'Final'}</small><h3 class="jr-h">${nwe(hl)}</h3><p class="jr-ld">${nwe(sub)}.</p></div></div>
    <div class="jr-ft">Jornal fictício: notícias geradas pela simulação do jogo.</div></div>`, '<button class="btn gold" data-a="close">Continuar</button>');
  trFesta(mine, r.k); FIN.cer = G.av && G.av.done;   // a cerimônia desta edição já foi vista (avEndModal não repete)
}
// cartão da final em destaque (só acompanhando): pré-jogo e, num toque, a decisão
function finFollowModal(r) {
  FIN.cur = r; const v = cpOf(r.k), nm = x => x.n.length > 15 && x.s ? x.s : x.n;
  cpOpen(v, r.k, cpHd(v, r.nm, r.yr, 'Final em destaque', r.nm.replace(/ \(.*\)$/, '').split(' '), [r.yr, r.arena].filter(Boolean).join(', '))
    + cpStage(v, cpBk(1, 0, `<strong>${r.yr}</strong>`, '', `<div class="cea">${cpCup(v, 168)}</div>`), cpBk(2, 0, r.A.cr(60), nm(r.A)), cpBk(3, 0, r.B.cr(60), nm(r.B))),
    `<div class="fzm"><small>🔔 Zona Mista • Pré-jogo</small>Decisão! ${nwe(r.A.n)} x ${nwe(r.B.n)} valem a taça ${r.k === 'oly' ? 'olímpica' : nwe(finC(r.k).d || r.nm)}</div>${finPathH(r.A, r.B, r.pa, r.pb)}`,
    '<button class="btn ghost" data-a="close">Pular</button><button class="btn gold" data-a="finrev">▶ Ver a decisão</button>');
}
// "Jogar um campeonato": a edição acabou sem cerimônia (liga, ou final sem o seu time). body: a sua campanha
function cpAv(e, body, btn) {
  const f = G.av.f, w = (id, n) => { const t = avClub(f) ? T(id) : null; return t ? finTm(id) : { n, s: n, cr: s => avCr(id, s) }; }, C = w(e.ch, e.cn), V = e.vn ? w(e.vi, e.vn) : null, k = avKey(), v = cpOf(k), nm = avNm(G.av.k).replace(' (Seleções)', ''), s = x => x.n.length > 15 && x.s ? x.s : x.n;
  cpOpen(v, k, (e.win ? cpConf(v, C.id && T(C.id)) : '') + cpHd(v, nm, e.y, C.n, cpTit(k, C, nm), `${nm} ${e.y}`) + cpStage(v, cpBk(1, 1, C.cr(66), s(C), `<div class="cea">${cpCup(v, 168)}</div>`), V ? cpBk(2, 2, V.cr(46), s(V)) : '', cpBk(3, 0, `<strong class="m">${e.y}</strong>`, 'Edição')), body, btn); trFesta(e.win, k);
}

/* Gestão FC: identidade da Copa América (chave 'ca'; Competições › Seleções, a carreira com a Seleção e "Jogar um campeonato").
   Cada sede tem a própria cara (KA_H): Estados Unidos (azul-marinho, faixas vermelhas e estrelas), Brasil (verde, amarelo e ciano) e Argentina e Colômbia
   (azul, sol amarelo e triângulos celestes). O emblema e o nome da sede mudam com a edição; o ano embaixo dele é o da edição do jogo.
   2028 é nos Estados Unidos (confirmado pela Conmebol); o rodízio das edições seguintes é escolha do jogo (caSede, no index.html).
   Tudo sai do que aconteceu no save: G.nt.ca (em curso) e G.ca (encerradas). Sem foto de jogador.
   Letras (SIL Open Font License 1.1), reduzidas às do português: Caveat Brush engrossada (fonte-america.woff2) e Montserrat (fonte-america-2.woff2).
   Emblemas america-*.webp e taca-america.png seguem a opção Escudos e logos oficiais; sem ela, vale a taça desenhada. */
'use strict';

// ===================== sedes =====================
// c: [fundo escuro, fundo, brilho], f: faixas, d: segunda cor, ac: destaque, ak: letra sobre o destaque, tx: letra menor, nm: nome na marca
const KA_H = {
  us: { re: /Estados Unidos/, img: 'america-usa.webp', c: ['#0b0f4a', '#141a78', '#0a4f9c'], f: '#ff2b2b', d: '#ffffff', ac: '#ff3b3b', ak: '#ffffff', hi: '#ff8a80', tx: '#cfdcff', bt: 'linear-gradient(180deg,#ff4a42,#e01b1b)', ln: '#2f86ff', nm: 'USA', th: 'ca' },
  br: { re: /^Brasil$/, img: 'america-brasil.webp', c: ['#02291c', '#05482b', '#1c8a32'], f: '#ffc20e', d: '#08cfe0', ac: '#ffc20e', ak: '#02291c', hi: '#ffd75a', tx: '#d5f2d2', bt: 'linear-gradient(180deg,#ffd84a,#f5b400)', ln: '#7fc31c', nm: 'BRASIL', th: 'caBR' },
  cs: { re: /Argentina|Colômbia/, img: 'america-conosur.webp', c: ['#07165c', '#0b2a92', '#2567dd'], f: '#ffcf3d', d: '#97cdec', ac: '#ffcf3d', ak: '#07165c', hi: '#ffdf80', tx: '#d6e6ff', bt: 'linear-gradient(180deg,#ffdf70,#f7b92a)', ln: '#97cdec', nm: 'ARGENTINA COLOMBIA', th: 'caCS' }
};
const kaHk = s => Object.keys(KA_H).find(k => KA_H[k].re.test(s || '')) || 'us';   // sede -> visual
const kaNow = () => typeof G !== 'undefined' && G && G.year ? ntCur('ca') || { y: ntNext('ca') } : { y: 2028 };   // a edição deste ano ou, sem ela, a próxima
const kaId = () => { const O = kaNow(); return kaHk(O.sede || caSede(O.y)); };
const kaTh = () => KA_H[kaId()].th;   // tema das telas (TH, no index.html)

// ===================== emblema e marca =====================
const KA_W = 'M552.5 126.2C544.6 125.1 539.8 122.9 535.4 118.4C526.8 109.7 524.9 92.3 531 79.7C537.8 65.7 553.9 61.7 575.5 68.6C578.1 69.4 580.3 70.2 580.4 70.2C580.6 70.4 576.9 80.2 576.5 80.7C576.3 80.9 574.3 80.5 572.1 79.8C553.9 74.1 545.1 77.5 543 91.1C541.3 101.8 544.6 110.5 551.3 113C555.1 114.4 561.8 114.4 567.4 113C569.7 112.4 571.7 112 571.8 112.1C572.1 112.4 567.6 124.6 567 125.2C566 126.2 557.3 126.8 552.5 126.2zM23.2 126C8.4 123.3 0.3 112.7 0.4 96C0.4 80.2 7.7 69.7 21.1 66.2C24.7 65.2 34.3 65.1 38.2 65.9C44.5 67.3 51 69.3 51 69.8C51 70.2 50.2 72.7 49.2 75.4L47.4 80.3L42.3 78.9C31.7 75.8 22.7 77 19 82.1C16.4 85.6 15.8 88.5 15.8 95.8C15.8 105.3 17.7 109.7 23.2 112.7C26.3 114.3 37 114.2 42.9 112.5C45.2 111.9 47.2 111.6 47.5 111.8C47.9 112.3 51 121 51 121.8C51 122.3 45.3 124.1 39.8 125.3C35.8 126.2 26.4 126.6 23.2 126zM78.2 125.8C63.5 122.9 55.4 112.5 55.3 96.2C55.2 77 66.7 65.3 85.8 65.4C104.2 65.4 115.1 76.6 115.2 95.8C115.3 103.2 114.7 106.1 112.1 111.5C106.9 122.6 92.6 128.6 78.2 125.8zM338.7 125.8C336.1 124.6 335.3 123.1 329.6 106.3C326.5 97.3 323.6 89.2 323.2 88.4C322.6 86.9 322.5 89.2 322.5 106.4L322.5 126L316.2 126L310 126L310 98.7C310 75.8 310.1 71.2 310.7 70C314.2 63.4 326.9 63.4 330.7 70.1C331.3 71.3 334.3 79.6 337.3 88.6C340.3 97.6 342.9 104.7 343 104.4C343.2 104 345.9 96.2 349 87C354.4 71.2 354.8 70.1 356.8 68.2C361.4 63.5 371.8 64.3 374.6 69.5C375.4 71.1 375.5 72.9 375.5 98.6L375.5 126L369 126L362.5 126L362.5 106.4C362.5 95.1 362.3 87.1 362 87.5C361.8 87.9 359 96 355.8 105.5C352.2 115.9 349.5 123.2 348.8 123.9C346.6 126.4 342 127.2 338.7 125.8zM124.5 98.6C124.5 62.7 123 65.5 141.8 65.5C154.7 65.5 157.4 65.8 161.8 68C165.4 69.8 168.1 72.6 169.9 76.4C171.9 80.7 171.9 89.4 169.9 93.6C165.9 101.6 159.5 104.5 145.7 104.5L138.5 104.5L138.5 115.2L138.5 126L131.5 126L124.5 126L124.5 98.6zM168 125.8C168 125.2 188 71 188.7 69.6C191.9 63.3 203.9 63.6 207.3 70C207.7 70.8 212.2 83.3 217.2 97.9C222.3 112.4 226.6 124.6 226.8 125.1C227.1 125.9 226.6 126 219.7 126L212.2 126L210.3 120.5L208.4 115L197.4 115.1L186.4 115.2L185.1 118.8C182.9 125 181.3 126 173.5 126C170.5 126 168 125.9 168 125.8zM245.1 125.1C246.3 120.9 265.2 70.1 266 69C269.3 64.3 278.3 63.8 282.5 68C284.1 69.6 285.1 72.2 293.9 96.8C299.2 111.7 303.7 124.3 303.8 124.9C304.1 126 304.1 126 296.6 126L289.1 126L287.2 120.5L285.3 115L274.3 115.1L263.3 115.2L262.4 118.5C260.6 124.5 258.2 126 250.2 126C245.4 126 244.9 125.9 245.1 125.1zM391 124.9C387 122.2 387.2 124 387.2 95.7C387.2 62.3 384.4 65.8 412.1 65.6L432.1 65.5L431.9 68.5C431.7 71.8 430.7 73.5 428 75.4C426.4 76.5 426 76.5 414.2 76.5L402 76.5L402 83.2L402 90L415 90L428 90L428 95L428 100L415 100L402 100L402 107.5L402 115L417 115L432 115L432 120.5L432 126L412.3 126C392.7 126 392.6 126 391 124.9zM441.5 98.9L441.5 71.7L442.6 69.5C444.6 65.7 445.3 65.5 460 65.5C477.4 65.5 482.2 66.6 486.9 71.7C494.1 79.5 493.5 90.2 485.6 97.9L482.4 101L486.5 109.9C488.8 114.8 491.4 120.4 492.3 122.4L494 126L486.1 125.9L478.3 125.8L473.5 115L468.7 104.2L462.4 104.1L456 104L456 115L456 126L448.8 126L441.5 126L441.5 98.9zM502.5 95.8L502.5 65.5L509.8 65.5L517 65.5L517 95.8L517 126L509.8 126L502.5 126L502.5 95.8zM575 125.5C575 125.1 592.7 76.4 594.5 71.7C595.1 70.3 596.2 68.5 596.9 67.8C601.1 63.9 609 64.1 612.6 68.4C613.6 69.6 631.9 119.5 633.3 124.9L633.6 126L626.4 126L619.1 126L617.2 120.5L615.2 115L604.2 115L593.2 115L592.1 118.3C589.8 125 588.2 126 580.3 126C577.4 126 575 125.8 575 125.5zM92 114.4C95.1 113.1 97.6 110.3 99.1 106.5C100.8 102.3 100.8 90.1 99 85.8C96.5 79.5 91.9 76.3 85.2 76.3C78.2 76.3 73.9 79.2 71.4 85.5C69.7 89.7 69.7 101.9 71.4 106.2C74.8 114.5 83.6 118.1 92 114.4zM201.7 93.4C199.7 87.3 197.9 81.9 197.7 81.5C197.5 80.9 193.1 92.9 189.7 103.6C189.5 104.4 190 104.5 197.4 104.5L205.4 104.5L201.7 93.4zM282.5 104.1C282.5 103.9 280.8 98.5 278.6 92.1L274.7 80.5L270.9 92.1C268.7 98.5 267 103.9 267 104.1C267 104.3 270.5 104.5 274.8 104.5C279 104.5 282.5 104.3 282.5 104.1zM612 104.1C612 103.9 610.3 98.5 608.1 92.1L604.2 80.5L600.4 92.1C598.2 98.5 596.5 103.9 596.5 104.1C596.5 104.3 600 104.5 604.2 104.5C608.5 104.5 612 104.3 612 104.1zM153.8 93C157.1 91.4 158.7 88.4 158.4 84.5C157.9 78.1 153.9 75.8 143.4 76.1L138.8 76.2L138.6 84.5C138.5 89 138.6 93 138.7 93.4C139.2 94.5 151.2 94.2 153.8 93zM471.9 92.7C478.9 89.8 479.5 80 472.8 77C471.1 76.2 469.5 76 463.4 76L456 76L456 84.8L456 93.5L463 93.5C468.2 93.5 470.5 93.3 471.9 92.7zM234.9 40C234.4 39.7 233.4 38.4 232.6 37.1C231.3 34.8 231.2 34.6 231.1 24.7C230.9 12.7 231.3 9.8 233.8 7C239.1 1.2 248.5 4.9 248.5 12.8L248.5 15.5L245.6 15.4L242.8 15.2L242.6 13C242.4 10.5 241.9 10 239.7 10C237.3 10 237 11.5 237 22.7C237 33.8 237.3 34.7 240.4 34.4C242.2 34.3 242.3 34.2 242.4 32.1L242.6 30L245.5 30L248.5 30L248.5 32.4C248.5 35.4 246.8 38.1 244 39.5C241.9 40.6 236.4 40.9 234.9 40zM256.2 39.5C253.3 37.6 253 35.9 253 22.5C253 8 253.2 7.3 257.8 5.1C261.1 3.7 263 3.8 266.3 5.8C270.3 8.1 270.6 9.4 270.4 23.4C270.2 36.6 270 37.5 266.7 39.5C264.5 40.9 258.4 40.9 256.2 39.5zM373.5 39.7C370.2 37.6 370 36.8 370 23C370 8.1 370.2 7.3 374.7 5.2C378 3.7 379.2 3.7 382.5 5.4C387.3 7.8 387.6 8.8 387.4 23.2C387.2 36.6 387 37.5 383.7 39.5C381.7 40.8 375.4 40.9 373.5 39.7zM275.5 22.5L275.5 5L278.6 5.1L281.7 5.2L284.7 13.9C286.3 18.6 287.9 22.5 288.1 22.5C288.3 22.5 288.5 18.6 288.5 13.8L288.5 5L291.2 5L294 5L294 22.5L294 40L291.3 40L288.6 40L285.5 31C283.8 26 282.2 22 281.9 22C281.7 22 281.5 26 281.5 31L281.5 40L278.5 40L275.5 40L275.5 22.5zM299.5 22.5L299.5 5L302.2 5L304.9 5L307.8 13.5C309.3 18.2 310.7 21.9 310.9 21.7C311.1 21.6 312.5 17.8 314.1 13.3L316.9 5.2L319.9 5.1L323 5L323 22.5L323 40L320.2 40L317.5 40L317.5 31.2C317.5 26.2 317.3 22.5 317 22.5C316.8 22.5 315.7 25.1 314.7 28.3C312.8 34 312.8 34 311.3 33.9C309.9 33.8 309.7 33.5 307.9 27.9C306.8 24.6 305.7 22.1 305.5 22.3C305.2 22.4 305 26.5 305 31.3L305 40L302.2 40L299.5 40L299.5 22.5zM328.5 22.5L328.5 5L336.5 5L344.5 5L344.5 7.2L344.5 9.5L339.5 9.5L334.5 9.5L334.5 14L334.5 18.5L338.8 18.5L343 18.5L343 21L343 23.5L338.8 23.5L334.5 23.5L334.5 29L334.5 34.5L339.5 34.5L344.6 34.5L344.4 37.1L344.2 39.8L336.4 39.9L328.5 40L328.5 22.5zM348.5 22.6L348.5 5L354.5 5C361.4 5 362.7 5.5 364.5 8.5C366 11.3 365.9 17.2 364.3 19.6L363.1 21.3L364.2 22.8C365.1 24 365.2 24.9 365.2 29.2C365.2 37.7 363.2 39.6 353.9 39.9L348.5 40.1L348.5 22.6zM391.5 22.5L391.5 5L394.5 5L397.5 5L397.5 19.8L397.5 34.5L402.5 34.5L407.6 34.5L407.4 37.1L407.2 39.8L399.4 39.9L391.5 40L391.5 22.5zM264 33.5C264.8 32 264.7 11.9 263.9 10.8C262.9 9.5 260 9.9 259.1 11.5C258.1 13.5 258.3 31.9 259.3 33.4C260.3 34.9 263.2 34.9 264 33.5zM381 33.5C381.8 32 381.7 11.9 380.9 10.8C379.9 9.5 377 9.9 376.1 11.5C375.1 13.5 375.3 31.9 376.3 33.4C377.3 34.9 380.2 34.9 381 33.5zM359.1 33.2C359.8 32.5 360 31.6 360 29.1C360 24.7 359.5 24 356.5 24L354 24L354 29L354 34L356.1 34C357.3 34 358.5 33.7 359.1 33.2zM209.5 22.8L209.5 20.5L215 20.5L220.5 20.5L220.5 22.8L220.5 25L215 25L209.5 25L209.5 22.8zM413.5 22.8L413.5 20.5L419 20.5L424.5 20.5L424.5 22.8L424.5 25L419 25L413.5 25L413.5 22.8zM358.8 16.8C359.7 15.8 360 15 360 13.4C360 10.5 359.2 9.6 356.4 9.2L354 8.9L354 13.1C354 15.4 354.1 17.5 354.3 17.7C355.1 18.4 357.6 17.9 358.8 16.8z';   // CONMEBOL COPA AMERICA, numa caixa de 635 x 130
function kaEm(h, S, o) {   // marca completa: emblema, nome, sede e ano. o: { s: 1 só o emblema, t: 1 só o nome }
  o = o || {}; const H = KA_H[S.h], w = o.s ? .955 : o.t ? 3 : 640 / 706, W = Math.round(h * w), A = `width="${W}" height="${h}" role="img" aria-label="Copa América ${S.y}"`;
  if (!ofOn()) return o.s ? arCupSvg('ca', h) : `<span class="ka-ds" style="--h:${h}px">${o.t ? '' : arCupSvg('ca', Math.round(h * .66))}<b>Copa América</b><i>${S.y}</i></span>`;
  if (o.s) return `<svg class="ka-em" viewBox="0 0 420 440" ${A}><image href="${H.img}" width="420" height="440"/></svg>`;
  const n = H.nm.split(' '), t = (x, an, f, s, tx) => `<text x="${x}" y="${(o.t ? 0 : 480) + 208}" text-anchor="${an}" font-family="America" font-size="${s}" fill="${f}">${tx}</text>`;
  const yr = n.length > 1 ? t(258, 'end', H.d, 58, n[0]) + t(320, 'middle', '#fff', 58, S.y) + t(382, 'start', H.f, 58, n[1]) : `<text x="320" y="${(o.t ? 0 : 480) + 212}" text-anchor="middle" font-family="America" font-size="88"><tspan fill="${S.h === 'us' ? '#ff4040' : H.f}">${n[0]}</tspan> <tspan fill="${S.h === 'us' ? '#4da0ff' : H.d}">${S.y}</tspan></text>`;
  return `<svg class="ka-em" viewBox="0 ${o.t ? -4 : 0} 640 ${o.t ? 640 / 3 + 6 : 706}" ${A}>${o.t ? '' : `<image href="${H.img}" x="110" width="420" height="440"/>`}<path transform="translate(2 ${o.t ? 0 : 480})" fill="#fff" d="${KA_W}"/>${yr}</svg>`;
}
const kaLogo = () => { const H = KA_H[kaId()]; return `<svg class="clg" viewBox="0 0 40 40" role="img" aria-label="Copa América">${ofOn() ? `<image href="${H.img}" x=".9" width="38.200" height="40"/>` : arCupSvg('ca', 39).replace(/class="[^"]*"/, 'x="7" y=".5"')}</svg>`; };
Object.defineProperty(LGO, 'ca', { get: kaLogo, enumerable: true, configurable: true });   // muda com a sede e com a opção de logos oficiais

// ===================== fundo e enfeites =====================
const kaUrl = s => "url('data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "')";
const KA_PT = 'M32 0C33 27 60 42 60 70 60 83 54 91 47 91 41 91 38 87 38 80V49C38 39 26 39 26 49V80C26 87 23 91 17 91 10 91 4 83 4 70 4 42 31 27 32 0z';   // a estampa: folhas que lembram torcedores de braços dados, como na faixa da taça
const _kaB = {};
function kaBg(h) {
  if (_kaB[h]) return _kaB[h]; const c = KA_H[h].c;
  const p = kaUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="184"><g fill="#fff" fill-opacity=".055"><path d="${KA_PT}"/><path transform="translate(-32 92)" d="${KA_PT}"/><path transform="translate(32 92)" d="${KA_PT}"/></g></svg>`);
  return (_kaB[h] = `${p} center top/52px auto,radial-gradient(75% 60% at 50% 38%,${c[2]},${c[1]} 58%,${c[0]}),${c[0]}`);
}
const kaFam = () => { const h = kaId(), H = KA_H[h]; return { cup: 'ca', fam: 'cam', bg: kaBg(h), css: `--ar1:#fff;--ar2:${H.tx};--ara:${H.hi};--art:linear-gradient(#fff,#fff);--ark:${H.c[0]};--arb:${H.ln};` }; };   // família de arOf (arte.js)
const kaSt = (x, y, r, a, f) => { const z = [1, .8, 1.120, .860, 1]; return `<path fill="${f}" d="M${Array.from({ length: 10 }, (_, i) => { const q = a + i * Math.PI / 5, R = r * (i % 2 ? .4 : z[i / 2]); return `${(x + Math.sin(q) * R).toFixed(1)} ${(y - Math.cos(q) * R).toFixed(1)}`; }).join('L')}z"/>`; };   // estrela torta, de pontas desiguais
// cantos do cartaz, em 200 x 200: t alto, à esquerda; b embaixo, à direita
const KA_DC = {
  us: { t: H => `<g fill="${H.f}"><path d="M0 0H92Q38 14 0 66z" opacity="0"/><path d="M0 0h120Q44 8 0 58z"/><path d="M0 78Q44 30 128 22 56 48 0 112z"/><path d="M0 132Q36 78 110 54 48 100 0 176z"/></g>`, b: H => [[172, 38, 24, .3], [118, 92, 17, -.3], [176, 108, 34, .2], [66, 158, 22, .5], [128, 166, 34, -.2], [22, 184, 14, .1], [186, 184, 24, .7]].map(s => kaSt(...s, H.d)).join('') },
  br: { t: H => `<path fill="#ffc20e" d="M0 0h150C128 34 98 22 78 46S44 62 40 92 18 108 0 128z"/><path fill="#5f9a06" d="M0 0h92C82 24 60 20 50 40S22 56 0 76z"/><path fill="none" stroke="#08cfe0" stroke-width="9" stroke-linecap="round" d="M176 6C150 50 118 40 98 70S64 96 56 124 26 140 8 164"/>${kaSt(150, 66, 15, .2, '#ffc20e')}`, b: H => `<path fill="#08cfe0" d="M200 34C160 66 172 104 138 122S76 156 66 200h134z"/><path fill="#0a3fa0" d="M200 78c-26 22-16 50-42 64s-50 26-56 58h98z"/><path fill="#ffc20e" d="M200 132c-20 12-18 28-34 38s-28 14-32 30h66z"/><circle cx="104" cy="92" r="11" fill="#7fc31c"/><circle cx="54" cy="160" r="8" fill="#ffc20e"/>` },
  cs: { t: H => `<path fill="#97cdec" d="M0 0h168A168 168 0 0 1 0 168z"/><path fill="#fff" d="${Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI / 2, b = (i + 1) / 9 * Math.PI / 2, m = (a + b) / 2, p = (r, q) => `${(Math.cos(q) * r).toFixed(1)} ${(Math.sin(q) * r).toFixed(1)}`; return `M${p(118, a)}L${p(156, m)} ${p(118, b)}z`; }).join('')}"/><path fill="#ffcf3d" d="M0 0h110A110 110 0 0 1 0 110z"/><path fill="#de2f36" d="M0 0h66A66 66 0 0 1 0 66z"/>`, b: H => `<path fill="#ffcf3d" d="M200 26A174 174 0 0 0 26 200h174z"/><path fill="#de2f36" d="M200 74A126 126 0 0 0 74 200h126z"/><path fill="#5bb046" d="M200 116a84 84 0 0 0-84 84h84z"/><path fill="#003a93" d="M200 154a46 46 0 0 0-46 46h46z"/><path fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" d="M196 6l-26 10 6 26-30 0 0 28-30-6-6 28-28-10-10 28-26-4-8 26-28 6"/>` }
};
const kaDc = (h, k) => { const H = KA_H[h]; return ['t', 'b'].filter(x => !k || k === x).map(x => `<svg class="ka-c ${x}" viewBox="0 0 200 200" aria-hidden="true">${KA_DC[h][x](H)}</svg>`).join(''); };
function kaJog(h) {   // o jogador do emblema, com a bola e as faixas
  if (!ofOn()) return ''; const H = KA_H[h];
  return `<svg class="ka-j" viewBox="0 0 100 86" aria-hidden="true"><g fill="${H.f}"><path d="M39.800 12.600C52 11 63 6 72-1H88.500C78 9 68 16 56 20.500 50 18.500 45 16 39.800 12.600z"/><path d="M41.800 32.700L48.500 32C67 30 87 19.500 104-1V8C88 29 67 41.500 44.300 45.700 42.500 41.500 41.600 37 41.800 32.700z"/><path d="M50.200 52.300C69 50 87 41 104 20V33C92 48 78 57 64 61.200 60 57 55 56 50.200 52.300z"/><circle cx="25.200" cy="75.800" r="6.600"/></g><g fill="#fff"><circle cx="27.300" cy="11.900" r="6.500"/><path d="M39.800 12.600C34 17 29.600 25 29.600 35 29.600 51 41 62.400 55 62.400 65 62.400 73 58.500 77.500 51.300 71 56.300 65 57.200 60 56.300 50 54.500 42.600 45 41.600 35 41.200 31.600 41.400 29 42 27.500L39.500 25.600C46 28 51 34 52.800 42.600 55 36 53.500 29 46.500 21.300 53 25.500 60 25.600 68.800 22 59 21 50 19 39.800 12.600z"/><path d="M28.500 46L33.700 55C27 64 16 68.500 1.300 68 15 65 26 58 28.500 46z"/></g></svg>`;
}
function kaPin(t, cls, h) {   // texto sobre uma pincelada
  const r = lvRng(String(t).length * 7 + 3), l = [], n = 9; for (let i = 0; i < n; i++) l.push(`${(r() * 15).toFixed(0)} ${(6 + i * 88 / n).toFixed(0)}L${(r() * 9).toFixed(0)} ${(6 + (i + .55) * 88 / n).toFixed(0)}`); const R = l.map(x => x.replace(/(^|L)(\d+) /g, (m, a, v) => `${a}${300 - v} `)).reverse().map(x => x.split('L').reverse().join('L'));
  return `<span class="ka-p ${cls || ''}"${h ? ` style="--pc:${h}"` : ''}><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${l.join('L')}L${R.join('L')}z"/></svg><b>${nwe(t)}</b></span>`;
}
function kaPano(n) {   // bandeira ao vento, em tiras
  const id = 'kaq' + (++arN), N = 75, w = 300 / N, y = i => Math.sin(i / N * Math.PI * 2.300 + .4) * 11 * (1 - i / N * .25), k = FLAG[n];
  if (!k) return ''; const inn = n === 'Brasil' ? FLAG.Brasil : k;
  return `<svg class="ka-pn" viewBox="0 0 300 230" aria-hidden="true"><defs><g id="${id}"><g transform="scale(10 9.500)">${inn}</g></g>${Array.from({ length: N }, (_, i) => `<clipPath id="${id}${i}"><path d="M${(i * w).toFixed(1)} 0h${(w + .7).toFixed(1)}v190h-${(w + .7).toFixed(1)}z"/></clipPath>`).join('')}<linearGradient id="${id}s" x2="1" y2="0">${Array.from({ length: 13 }, (_, i) => { const v = Math.cos(i / 12 * Math.PI * 2.300 + .4); return `<stop offset="${(i / 12).toFixed(2)}" stop-color="${v > 0 ? '#000' : '#fff'}" stop-opacity="${(Math.abs(v) * (v > 0 ? .42 : .16)).toFixed(2)}"/>`; }).join('')}</linearGradient></defs>${Array.from({ length: N }, (_, i) => `<g transform="translate(0 ${(20 + y(i)).toFixed(1)})"><use href="#${id}" clip-path="url(#${id}${i})"/><path clip-path="url(#${id}${i})" fill="url(#${id}s)" d="M0 0h300v190H0z"/></g>`).join('')}</svg>`;
}

// ===================== peças =====================
const kaF = (n, w, cls) => n ? `<span class="ka-f ${cls || ''}" style="--w:${w}px" title="${nwe(n)}">${flag(n, w)}</span>` : `<span class="ka-f v" style="--w:${w}px"></span>`;   // bandeira redonda; sem seleção, o círculo vazio da chave
const kaMe = (...l) => l.includes(brN()) ? ' me' : '';
const kaPh = s => s === 'Quartas' ? 'Quartas de final' : s;
const kaBox = (cls, S, h, dc) => `<div class="ar at ar-cam ka ka-${S.h} ${cls}" style="background:${kaBg(S.h)};--kc:${KA_H[S.h].c[0]};--kf:${KA_H[S.h].f};--kd:${KA_H[S.h].d};--ka:${KA_H[S.h].ac};--kk:${KA_H[S.h].ak};--kh:${KA_H[S.h].hi};--kt:${KA_H[S.h].tx};--kl:${KA_H[S.h].ln}">${dc === 0 ? '' : kaDc(S.h, dc)}${h}</div>`;
const kaTi = (S, t, sub) => `<header class="ka-t">${kaEm(76, S, { s: 1 })}<div><h2>${nwe(t)}</h2>${sub ? `<p>${nwe(sub)}</p>` : ''}</div></header>`;
const kaNm = (t, w, mx, cls) => `<strong class="${cls || ''}" style="font-size:${Math.min(mx, w / (String(t).length * .74)).toFixed(2)}cqw">${nwe(t)}</strong>`;   // letra que faz o nome caber em w% do cartaz
const kaPen = m => m[4] ? `${m[4][0]} a ${m[4][1]} nos pên.` : '';
function kaRow(m, ko) {   // confronto numa linha: [a, b, gols a, gols b, pênaltis, vencedora]; sem gols, "Vs"
  const w = ko && m[2] != null ? cmWin(m) : '', sd = (n, r) => `<span class="${w && w !== n ? 'o' : ''}">${r ? kaF(n, 30) : ''}<b>${nwe(n)}</b>${r ? '' : kaF(n, 30)}</span>`;
  return `<div class="ka-l${kaMe(m[0], m[1])}">${sd(m[0])}${m[2] == null ? '<i>Vs</i>' : `<strong>${m[2]} x ${m[3]}${m[4] ? `<small>${kaPen(m)}</small>` : ''}</strong>`}${sd(m[1], 1)}</div>`;
}

// ===================== dados =====================
function kaS() {   // a edição em cartaz: a deste ano ou a última do save; sem nenhuma, a próxima. Mesmo formato de cmS (mundo.js), com h = visual da sede
  const O = ntCur('ca'); if (O) return { y: O.y, sede: O.sede, h: kaHk(O.sede), gr: O.groups, ko: O.ko, ties: O.done ? [] : O.ties, st: O.stage, done: O.done, champ: O.champ, vice: O.vice, live: !O.done };
  const w = ntRec('ca').slice(-1)[0], y = ntNext('ca'); if (!w) return { y, sede: caSede(y), h: kaHk(caSede(y)), gr: [], ko: [], ties: [], none: 1 };
  return kaRec(w);
}
const kaRec = w => { const s = w.sede || 'Estados Unidos'; return { y: w.y, sede: s, h: kaHk(s), gr: w.groups.map(g => ({ t: g.t.map(r => ({ n: r[0], p: r[1], gd: r[2], gp: r[3], j: 3 })), res: g.j || [] })), ko: w.ko, ties: [], st: 'f', done: true, champ: w.champ, vice: w.vice }; };   // edições de antes da v115 não guardavam a sede: eram todas nos Estados Unidos
const kaDate = (S, i) => S.y + '-' + NTD.ca[i];   // 0 a 2: rodadas dos grupos; 3 em diante: mata-mata
function kaFalta() { const O = ntCur('ca'), y = O && !O.done && !cmMd(kaS()) ? O.y : ntNext('ca'), d = y + '-' + NTD.ca[0], s = O && O.y === y ? O.sede : caSede(y); return { y, sede: s, h: kaHk(s), d, n: daysTo(G.date, d) }; }
function kaProx(S) {   // próximo jogo da sua seleção; sem ela, o principal do próximo dia
  if (!S.live) return null; const my = brN();
  if (S.st === 'g') { const md = cmMd(S); if (md > 2) return null; const gi = Math.max(0, S.gr.findIndex(g => g.t.some(r => r.n === my))), f = S.gr[gi].fx[md].find(x => x.includes(my)) || S.gr[gi].fx[md][0]; return { a: f[0], b: f[1], gi, md, i: md, d: kaDate(S, md), ph: 'Grupo ' + WWL[gi] }; }
  const t = S.ties.find(x => x.a === my || x.b === my) || S.ties[0]; return t ? { a: t.a, b: t.b, st: S.st, i: S.st, d: kaDate(S, 3 + S.st), ph: kaPh(NTKO.ca[S.st]), fin: S.st === NTKO.ca.length - 1 } : null;
}
const kaVia = (S, n) => { const p = cmPos(S, n); return p && p[1].j ? `${p[0]}º do Grupo ${WWL[p[2]]}` : ''; };
const kaAll = S => S.gr.flatMap(g => g.t.map(r => r.n));
const kaVivas = S => S.done ? [S.champ] : S.st === 'g' ? kaAll(S) : S.ties.flatMap(t => [t.a, t.b]);

// ===================== cartazes do jogo =====================
function kaCard(m, S) {
  const sd = n => `<div class="${kaMe(n)}">${kaF(n, 104)}${kaNm(n, 41, 7.500)}<small>${kaVia(S, n) || '&nbsp;'}</small></div>`;
  return kaBox('ka-n' + (m.fin ? ' fin' : ''), S, `<div class="x-e">${kaEm(150, S)}</div><div class="x-m">${kaPin(m.fin ? 'Grande final' : m.ph)}<div class="x-v">${sd(m.a)}${m.fin ? `<div class="k">${arCupSvg('ca', 190)}</div>` : '<i>Vs</i>'}${sd(m.b)}</div>
    <div class="x-d"><b>${m.md != null ? `${m.md + 1}ª rodada, ` : ''}${cmDw(m.d).toLowerCase()}, ${cmDt(m.d)}, ${cmHr(m.i)}</b><span>${nwe(S.sede)}</span>${m.st != null ? `<small>${m.fin ? 'Quem vencer é campeã da América.' : 'Jogo único: quem perder está fora.'} Empate leva aos pênaltis.</small>` : m.md === 2 ? '<small>Última rodada: as duas primeiras de cada grupo avançam.</small>' : ''}</div></div>`);
}
const kaNext = () => { const S = kaS(), m = kaProx(S); return m ? kaCard(m, S) : ''; };
function kaHome() {   // cartaz no Início: carreira com a Seleção e "Jogar um campeonato"
  const S = kaS(), m = kaProx(S); return m && kaMe(m.a, m.b) ? `<div class="panel arp ka-hm">${kaCard(m, S)}<div class="pb"><button class="btn ghost sm" style="width:100%" data-a="kaart">Ver as artes da Copa América</button></div></div>` : '';
}
const kaDia = ev => { try { return ev && ev.type === 'nt' && ev.k === 'ca' && xMatchOf(ev) ? kaHome() : ''; } catch (e) { NWERR.push('cartaz da Copa América: ' + e.message); return ''; } };
function kaFaixa() {   // faixa no Painel enquanto a Copa América está em andamento
  try { const S = kaS(), m = S.live && G.date >= S.y + '-06-01' && kaProx(S); if (!m) return ''; const my = G.sel && kaMe(m.a, m.b); return `<div class="ka ka-st" style="background:${kaBg(S.h)};--kh:${KA_H[S.h].hi}" data-a="${my ? 'tab' : 'kaart'}" data-v="match" role="button">${kaEm(42, S, { s: 1 })}<b>Copa América ${S.y}<small>${nwe(m.ph)}, ${cmDt(m.d)}</small></b><span>${kaF(m.a, 26)}${cmCd(m.a)} <i>Vs</i> ${cmCd(m.b)}${kaF(m.b, 26)}</span></div>`; } catch (e) { NWERR.push('faixa da Copa América: ' + e.message); return ''; }
}
function kaPlacar(m, S, fase) {
  const w = cmWin(m), sd = (n, g) => `<div class="${w && w !== n ? 'o' : ''}${kaMe(n)}">${kaF(n, 96)}<em>${g}</em>${kaNm(n, 41, 7)}</div>`;
  return kaBox('ka-r', S, `<div class="x-e">${kaEm(128, S)}</div>${kaPin('Fim de jogo')}<p class="x-f">${nwe(fase)}</p><div class="x-v">${sd(m[0], m[2])}<i>x</i>${sd(m[1], m[3])}</div>${m[4] ? `<p class="x-q">${m[4][0]} a ${m[4][1]} nos pênaltis</p>` : ''}`);
}
const kaPlFin = () => { const S = kaS(); return S.done ? kaPlacar(S.ko[S.ko.length - 1].m[0], S, 'Final') : ''; };
function kaPlMeu() {   // o último resultado da sua seleção
  const S = kaS(), my = brN(), k = S.ko.slice().reverse().find(r => r.m.some(m => m.includes(my))), g = S.gr.findIndex(x => x.t.some(r => r.n === my)), l = g < 0 ? [] : (S.gr[g].res || []).filter(m => m.includes(my)); if (k ? k.st === 'Final' : !l.length) return '';
  return kaPlacar(k ? k.m.find(x => x.includes(my)) : l[l.length - 1], S, k ? kaPh(k.st) : `Grupo ${WWL[g]}, ${l.length}ª rodada`);
}
function kaCampea() {
  const S = kaS(); if (!S.done) return ''; const n = ntRec('ca').filter(w => w.champ === S.champ).length, m = S.ko[S.ko.length - 1].m[0], h = m[0] === S.champ;
  return kaBox('ka-w', S, `<div class="x-t"><svg class="x-g" viewBox="0 0 360 300" aria-hidden="true">${CP_S.cam(KA_H[S.h].f, [S.h])}</svg>${arCupSvg('ca', 330)}</div><div class="x-b">${kaPin('Campeã da América')}<div class="x-c">${kaF(S.champ, 74)}${kaNm(S.champ, 60, 12)}</div><p>${S.y}: ${h ? m[2] : m[3]} x ${h ? m[3] : m[2]} contra ${nwe(S.vice)}${m[4] ? ', nos pênaltis' : ''}</p><p class="x-o">${n > 1 ? atPl(n, 'título') + ' neste save' : 'Primeiro título neste save'}</p></div>`);
}

// ===================== jogos, grupos e chave =====================
function kaJogos() {   // o próximo dia inteiro
  const S = kaS(); if (!S.live) return ''; if (S.st === 'g') { const md = cmMd(S); return md > 2 ? '' : kaBox('ka-q', S, `${kaTi(S, 'Dia de jogo', `${md + 1}ª rodada, ${cmDt(kaDate(S, md))}`)}${S.gr.map((g, i) => `<h5>Grupo ${WWL[i]}</h5>${g.fx[md].map(f => kaRow(f)).join('')}`).join('')}`, 't'); }
  return S.ties.length < 2 ? '' : kaBox('ka-q', S, `${kaTi(S, kaPh(NTKO.ca[S.st]), `${cmDw(kaDate(S, 3 + S.st))}, ${cmDt(kaDate(S, 3 + S.st))}`)}${S.ties.map(t => kaRow([t.a, t.b])).join('')}`);
}
function kaRes() {
  const S = kaS(), k = S.ko[S.ko.length - 1], md = cmMd(S); if (!k && !md || k && k.st === 'Final') return ''; if (k) return kaBox('ka-q', S, `${kaTi(S, 'Resultados', kaPh(k.st))}${k.m.map(m => kaRow(m, 1)).join('')}`);
  return kaBox('ka-q', S, `${kaTi(S, 'Resultados', `${md}ª rodada da fase de grupos`)}${S.gr.map((g, i) => `<h5>Grupo ${WWL[i]}</h5>${g.res.slice(-2).map(m => kaRow(m)).join('')}`).join('')}`, 't');
}
function kaGrupos() {   // os quatro quadros em volta da taça
  const S = kaS(); if (!S.gr.length) return '';
  return kaBox('ka-g', S, `<div class="x-e">${kaEm(116, S)}</div><div class="x-l"><div class="k">${arCupSvg('ca', 430)}</div>${S.gr.map((g, i) => `<div class="b${kaMe(...g.t.map(r => r.n))}"><h3>Grupo ${WWL[i]}</h3>${g.t.map(r => `<p class="${kaMe(r.n)}">${kaF(r.n, 22)}<span>${nwe(r.n)}</span></p>`).join('')}</div>`).join('')}</div><p class="x-o">${kaAll(S).length} seleções em ${S.gr.length} grupos</p>`);
}
const kaTb = (g, i) => `<table class="ka-tb"><tr><th colspan="2">Grupo ${WWL[i]}</th><th>P</th><th>J</th><th>SG</th><th>GP</th></tr>${cmSort(g.t).map((r, j) => `<tr class="${j < 2 ? 'q' : ''}${kaMe(r.n)}"><td>${kaF(r.n, 26)}</td><td>${nwe(r.n)}</td><td><b>${r.p}</b></td><td>${r.j}</td><td>${r.gd > 0 ? '+' : ''}${r.gd}</td><td>${r.gp}</td></tr>`).join('')}</table>`;
function kaTabela() { const S = kaS(), md = cmMd(S); return md ? kaBox('ka-q', S, `${kaTi(S, 'Classificação', md < 3 ? `Após ${atPl(md, 'rodada')}` : 'Fase de grupos encerrada')}${S.gr.map((g, i) => kaTb(g, i)).join('')}<p class="x-o">As duas primeiras de cada grupo avançam.</p>`, 't') : ''; }
function kaMeuGr() {
  const S = kaS(), i = S.gr.findIndex(g => g.t.some(r => r.n === brN())); if (i < 0) return ''; const g = S.gr[i], l = (g.res || []).concat(g.fx && S.live ? g.fx.slice(cmMd(S)).flat() : []);
  return kaBox('ka-q', S, `${kaTi(S, 'Grupo ' + WWL[i], brN() + ' na primeira fase')}${kaTb(g, i)}${l.map((m, j) => (j % 2 ? '' : `<h5>${(j >> 1) + 1}ª rodada, ${cmDt(kaDate(S, j >> 1))}</h5>`) + kaRow(m)).join('')}`, 't');
}
function kaChave() {   // quartas nas pontas, semifinais no meio e a final no alto, com a taça embaixo dela
  const S = kaS(); if (S.none || !S.ko.length && S.st === 'g') return '';
  const L = S.ko.map(r => r.m.map(m => ({ a: m[0], b: m[1], w: cmWin(m), g: [m[2], m[3]], p: m[4] }))); if (S.ties.length) L.push(S.ties.map(t => ({ a: t.a, b: t.b })));
  const e = { }, bx = (t, cl, nm) => { t = t || e; const s = (n, i) => `<div class="${t.w && t.w !== n ? 'o' : ''}${n ? kaMe(n) : ''}">${kaF(n, 38)}<b>${n ? cmCd(n) : '&nbsp;'}</b></div>`; return `<div class="q ${cl}"><h4>${nm}</h4><div class="r">${s(t.a)}${t.g ? `<strong>${t.g[0]} x ${t.g[1]}${t.p ? `<small>${t.p[0]} a ${t.p[1]} pên.</small>` : ''}</strong>` : '<i>Vs</i>'}${s(t.b)}</div></div>`; }, Q = L[0] || [], M = L[1] || [], F = (L[2] || [])[0];
  return kaBox('ka-k', S, `<div class="x-e">${kaEm(58, S, { t: 1 })}</div><div class="x-l"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 33V80M80 33V80M20 54H33V12M80 54H67V12" fill="none" stroke="${KA_H[S.h].ln}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="k">${arCupSvg('ca', 250)}</div>${bx(F, 'f', 'Final')}${bx(Q[0], 'q0', 'Quartas')}${bx(M[0], 's0', 'Semifinal')}${bx(Q[1], 'q1', 'Quartas')}${bx(Q[2], 'q2', 'Quartas')}${bx(M[1], 's1', 'Semifinal')}${bx(Q[3], 'q3', 'Quartas')}</div>${S.done ? `<p class="x-o">${nwe(S.champ)} é a campeã</p>` : ''}`);
}
function kaClass() {   // quem segue viva
  const S = kaS(); if (!S.live || S.st === 'g' || S.ties.length < 2) return ''; const l = kaVivas(S).sort((a, b) => (b === brN()) - (a === brN()));
  return kaBox('ka-v', S, `<div class="x-h"><em>${l.length}</em><h2>seguem vivas</h2></div><div class="x-l">${l.map(n => `<div class="${kaMe(n)}">${kaF(n, 78)}<b>${nwe(n)}</b></div>`).join('')}</div>`);
}
function kaCamp() {   // a campanha da campeã ou da sua seleção
  const S = kaS(), n = S.done ? S.champ : brN(), g = S.gr.findIndex(x => x.t.some(r => r.n === n)); if (g < 0) return ''; const l = (S.gr[g].res || []).filter(m => m.includes(n)).map(m => ['Grupo ' + WWL[g], m]).concat(S.ko.flatMap(r => r.m.filter(m => m.includes(n)).map(m => [r.st, m]))); if (!l.length) return '';
  const t = l.reduce((a, [, m]) => { const h = m[0] === n; return [a[0] + (h ? m[2] : m[3]), a[1] + (h ? m[3] : m[2])]; }, [0, 0]);
  return kaBox('ka-a', S, `<div class="x-h">${kaF(n, 88)}<div><h2>A campanha</h2>${kaNm(n, 52, 8.500)}</div></div><div class="x-n"><p><b>${l.length}</b>${l.length === 1 ? 'jogo' : 'jogos'}</p><p><b>${t[0]}</b>${t[0] === 1 ? 'gol feito' : 'gols feitos'}</p><p><b>${t[1]}</b>${t[1] === 1 ? 'gol sofrido' : 'gols sofridos'}</p></div>${l.map(([p, m]) => { const h = m[0] === n, o = h ? m[1] : m[0]; return `<div class="x-j"><small>${p}</small>${kaF(o, 30)}<b>${nwe(o)}</b><strong>${h ? m[2] : m[3]} x ${h ? m[3] : m[2]}</strong>${m[4] ? `<em>${(h ? m[4] : m[4].slice().reverse()).join(' a ')} nos pênaltis</em>` : ''}</div>`; }).join('')}`, 't');
}
function kaNums() {
  const S = kaS(), L = cmGms(S); if (L.length < 8) return ''; const gl = L.reduce((s, m) => s + m[2] + m[3], 0), dif = L.slice().sort((a, b) => Math.abs(b[2] - b[3]) - Math.abs(a[2] - a[3]) || b[2] + b[3] - a[2] - a[3])[0], o = {}; L.forEach(m => { o[m[0]] = (o[m[0]] || 0) + m[2]; o[m[1]] = (o[m[1]] || 0) + m[3]; }); const at = Object.keys(o).sort((a, b) => o[b] - o[a]).slice(0, 5).filter(n => o[n]);
  const c = (n, t) => `<p><b>${n}</b>${t}</p>`, em = L.filter(m => m[2] === m[3]).length, zz = L.filter(m => !(m[2] + m[3])).length, pn = L.filter(m => m[4]).length;
  return kaBox('ka-u', S, `${kaTi(S, 'Em números', S.done ? 'Edição encerrada' : 'Até aqui')}<div class="x-g">${kaPin(gl + ' gols')}<p>em ${atPl(L.length, 'jogo')}, média de ${(gl / L.length).toFixed(2).replace('.', ',')}</p></div><div class="x-n">${c(em, em === 1 ? 'empate' : 'empates')}${c(zz, 'sem gols')}${c(pn, 'nos pênaltis')}</div><h5>Melhores ataques</h5><div class="x-a">${at.map(n => `<div class="${kaMe(n)}">${kaF(n, 32)}<b>${nwe(n)}</b><i style="--v:${(o[n] / o[at[0]] * 100).toFixed(0)}%"></i><strong>${o[n]}</strong></div>`).join('')}</div>${Math.abs(dif[2] - dif[3]) > 1 ? `<h5>Maior goleada</h5>${kaRow(dif)}` : ''}`, 't');
}

// ===================== antes da Copa e história do save =====================
function kaConta() {   // contagem regressiva no telão em anel do estádio
  const F = kaFalta(); if (F.n < 1) return ''; const H = KA_H[F.h], id = 'kae' + (++arN), r = lvRng(F.y), L = Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 17 - 12).toFixed(0)} 0L${(200 + (i * 17 - 212) * .62).toFixed(0)} 96"/>`).join('');
  const pb = Array.from({ length: 520 }, () => { const y = 262 + r() * 118; return `<circle cx="${(r() * 400).toFixed(0)}" cy="${y.toFixed(0)}" r="${(.8 + r() * 1.200).toFixed(1)}" fill="${['#fff', H.f, H.ln, H.c[2], '#8b93c9'][Math.floor(r() * 5)]}" opacity="${(.25 + r() * .55).toFixed(2)}"/>`; }).join('');
  const tx = (s, a, b) => `<text font-family="America" font-size="${s}" fill="#fff" text-anchor="middle"><textPath href="#${id}p" startOffset="${a}%">${b}</textPath></text>`, dz = F.n.toLocaleString('pt-BR');
  return kaBox('ka-o', F, `<div class="x-s"><svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="${id}" cy=".7"><stop stop-color="#8fe9ff"/><stop offset=".6" stop-color="#22a9ea"/><stop offset="1" stop-color="#0a5fb8"/></radialGradient><linearGradient id="${id}g" x2="0" y2="1"><stop stop-color="#0c1240"/><stop offset="1" stop-color="#1d2f86"/></linearGradient><path id="${id}p" d="M26 176A176 104 0 0 0 374 176"/></defs>
    <path fill="#05071f" d="M0 0h400v400H0z"/><g stroke="${H.ln}" stroke-opacity=".28">${L}</g><path fill="url(#${id}g)" d="M0 236Q200 330 400 236V400H0z"/>${pb}<path fill="#1f8a3c" d="M-10 400Q200 340 410 400z"/><ellipse cx="200" cy="172" rx="188" ry="128" fill="${H.f}"/><path fill="#fff" fill-opacity=".14" d="M12 172a188 128 0 0 0 376 0l-14-4a176 96 0 0 1-348 0z"/><ellipse cx="200" cy="150" rx="176" ry="92" fill="url(#${id})"/><g fill="none" stroke="#e9f7ff" stroke-opacity=".55"><path d="M24 150Q200 20 376 150M44 116L200 72 356 116M90 78l54 28M310 78l-54 28"/></g></svg>${kaEm(104, F)}<div class="k">${arCupSvg('ca', 262)}</div>${kaPin(`${F.n === 1 ? 'Falta' : 'Faltam'} ${dz} ${F.n === 1 ? 'dia' : 'dias'}`)}</div><p class="x-o"><b>${cmDt(F.d)} de ${F.y}</b>${nwe(F.sede)}</p>`, 0);
}
function kaPais() {   // cartaz da sede: a bandeira ao vento atrás da taça
  const F = kaFalta(), S = ntCur('ca') ? kaS() : F, hs = S.sede.split(/, | e /).filter(x => FLAG[x]);
  return kaBox('ka-d hs' + hs.length, S, `<div class="x-s">${hs.map(kaPano).join('')}<div class="k">${arCupSvg('ca', 360)}</div></div><div class="x-b">${kaEm(176, S)}<p>${cmDt(kaDate(S, 0))} a ${cmDt(kaDate(S, NTD.ca.length - 1))}</p>${kaJog(S.h)}</div>`, 0);
}
function kaConv() {   // as seleções de fora da Conmebol, com as edições disputadas neste save
  const S = kaS(), L = ntRec('ca').map(kaRec); if (S.live) L.push(S); const o = {}; L.forEach(w => { kaAll(w).filter(n => n !== 'Brasil' && !CSN.includes(n)).forEach(n => { const f = w.done && w.champ === n ? 'Campeã' : ((w.ko.slice().reverse().find(r => r.m.some(m => m.includes(n))) || {}).st || 'Fase de grupos'); (o[n] = o[n] || { y: [], f: '' }).y.push(w.y); const R = ['Fase de grupos', 'Quartas', 'Semifinal', 'Final', 'Campeã']; if (!(w.live && kaVivas(w).includes(n)) && R.indexOf(f) > R.indexOf(o[n].f)) o[n].f = f; }); });
  const l = Object.keys(o).sort((a, b) => o[b].y.length - o[a].y.length || a.localeCompare(b)); if (!l.length) return '';
  return kaBox('ka-i', S, `<h2>Seleções convidadas</h2><p class="x-u">Só as edições deste save</p><div class="x-l"><div>${l.slice(0, 10).map(n => `<div class="p${kaMe(n)}">${kaF(n, 40)}<p><b>${nwe(n)}</b><small>${o[n].y.slice(-5).join(', ')}${o[n].f ? `<br>Melhor: ${o[n].f === 'Final' ? 'vice' : o[n].f.toLowerCase()}` : ''}</small></p><em>${o[n].y.length}</em></div>`).join('')}</div><div class="k">${arCupSvg('ca', 330)}</div></div><div class="x-e">${kaEm(52, S, { t: 1 })}</div>`, 0);
}
function kaGal() {   // campeãs do save, ano a ano; a próxima edição fica com o círculo vazio
  const h = ntRec('ca'); if (!h.length) return ''; const S = kaRec(h[h.length - 1]), l = h.slice(-23).map(w => [w.y, w.champ]).concat([[kaFalta().y]]), o = {}; h.forEach(w => { o[w.champ] = (o[w.champ] || 0) + 1; });
  return kaBox('ka-y', S, `<h2>Campeãs da América</h2><p class="x-u">Só as edições deste save</p><div class="x-l"><div class="k">${arCupSvg('ca', 320)}</div><div class="g">${l.map(([y, n]) => `<span class="${n ? kaMe(n) : 'v'}">${kaF(n, 54)}<b>${y}</b></span>`).join('')}</div></div><div class="x-r">${Object.keys(o).sort((a, b) => o[b] - o[a]).slice(0, 5).map(n => `<span class="${kaMe(n)}">${nwe(n)} <b>${o[n]}</b></span>`).join('')}</div>`, 'b');
}
function kaFinais() {
  const h = ntRec('ca').slice(-14).reverse(); if (h.length < 2) return ''; const S = kaRec(h[0]);
  return kaBox('ka-q', S, `${kaTi(S, 'Todas as finais', 'Só as deste save')}${h.map(w => `<h5>${w.y}<span>${nwe(kaRec(w).sede)}</span></h5>${kaRow(w.ko[w.ko.length - 1].m[0], 1)}`).join('')}`, 't');
}

// ===================== aba Artes e página da competição =====================
const AT_CA = [['camp', 'Campeã', kaCampea], ['pla', 'Placar da final', kaPlFin], ['prox', 'Próximo jogo', kaNext], ['grp', 'Grupos', kaGrupos], ['cha', 'Chave', kaChave], ['meu', 'Seu resultado', kaPlMeu], ['dia', 'Jogos do dia', kaJogos], ['res', 'Resultados', kaRes], ['cls', 'Classificadas', kaClass], ['tab', 'Classificação', kaTabela], ['mgr', 'Seu grupo', kaMeuGr], ['cam', 'Campanha', kaCamp], ['num', 'Números', kaNums], ['cta', 'Contagem', kaConta], ['sed', 'A sede', kaPais], ['cnv', 'Convidadas', kaConv], ['gal', 'Campeãs', kaGal], ['fns', 'Todas as finais', kaFinais]];
const kaList = () => AT_CA.map(([id, l, f]) => { let h = ''; try { h = f(); } catch (e) { NWERR.push('arte da Copa América ' + id + ': ' + e.message); } return h ? { id, l, h } : null; }).filter(Boolean);
function kaArt() {
  const L = kaList(); if (pcWide()) return `<div class="atall">${L.map(x => x.h).join('')}</div>`;
  const c = L.find(x => x.id === ui().sub.at) || L[0]; return subs(L.map(x => [x.id, x.l]), c.id, 'at') + c.h;
}
function kaTopo() {
  const C0 = ntCur('ca'), S = C0 ? kaS() : kaFalta(), n = kaFalta().n, md = C0 && S.live ? cmMd(S) : 0, tx = C0 && S.done ? `${S.champ} é a campeã` : md || C0 && S.st !== 'g' ? (S.st === 'g' ? `Fase de grupos, ${md} de 3 rodadas` : `${kaPh(NTKO.ca[S.st])}, ${cmDt(kaDate(S, 3 + S.st))}`) : `${n === 1 ? 'Falta 1 dia' : `Faltam ${n.toLocaleString('pt-BR')} dias`}`;
  return `<div class="ka ka-top ka-${S.h}" style="background:${kaBg(S.h)};--kh:${KA_H[S.h].hi}">${kaDc(S.h, 'b')}${kaEm(124, S)}<div><h2>Copa América</h2><p>${nwe(tx)}</p><small>${nwe(S.sede)} ${S.y}</small></div></div>`;
}
const kaTabs = (tb, l) => { const c = l.some(x => x[0] === ui().sub.cas) ? ui().sub.cas : l[0][0]; return kaTopo() + subs(l, c, 'cas') + (c === 'art' ? kaArt() : tb(c)); };
const kaView = () => kaTabs(c => c === 'info' ? viewCA('ca', 1) : ntLive('ca') + viewCA('ca') || panel('Ainda sem Copa América neste save', '⏳', `<span class="mu">A próxima é a de ${kaFalta().y}, em ${nwe(kaFalta().sede)}. Enquanto isso, a aba Artes mostra a contagem.</span>`), [['tab', 'Jogos e grupos'], ['art', 'Artes'], ['info', 'Como funciona']]);
Object.assign(A, { kaart() { const u = ui(); u.sub.cas = 'art'; u.sub.at = null; if (G.av) u.avp = 'comp'; else { u.page = 'comp'; u.sub.ck = 'ca'; u.sub.creg = 'SE'; } render(); window.scrollTo(0, 0); } });

// ===================== barra Jogar, menus, partida ao vivo e tela de campeão =====================
const KA_BA = {   // pontas da barra: [esquerda em 90 x 64, direita em 230 x 64]
  us: () => ['<g fill="#ff2b2b"><path d="M0 0h42Q16 5 0 22z"/><path d="M0 31Q18 12 56 6 24 18 0 45z"/><path d="M0 54Q16 32 46 20 22 42 0 72z"/></g>', kaSt(206, 14, 13, .3, '#fff') + kaSt(176, 48, 10, -.2, '#fff') + kaSt(212, 50, 15, .1, '#fff') + kaSt(146, 14, 7, .5, '#fff') + kaSt(120, 50, 5, 0, '#fff')],
  br: () => ['<path fill="#ffc20e" d="M0 0h46C38 14 26 10 20 24S6 38 0 44z"/><path fill="#5f9a06" d="M0 0h26C22 10 12 10 9 18S4 24 0 26z"/><path fill="none" stroke="#08cfe0" stroke-width="4" stroke-linecap="round" d="M62 0C54 18 40 14 32 30S14 48 6 62"/>', '<path fill="#08cfe0" d="M230 0h-46c4 18-14 20-20 34s-16 16-20 30h86z"/><path fill="#0a3fa0" d="M230 0h-26c4 16-8 22-12 34s-12 18-14 30h52z"/><path fill="#ffc20e" d="M230 16c-14 10-10 22-20 30s-8 10-10 18h30z"/>'],
  cs: () => ['<circle r="66" fill="#97cdec"/><circle r="46" fill="#ffcf3d"/><circle r="26" fill="#de2f36"/>', '<circle cx="230" cy="64" r="76" fill="#ffcf3d"/><circle cx="230" cy="64" r="54" fill="#de2f36"/><circle cx="230" cy="64" r="34" fill="#5bb046"/><circle cx="230" cy="64" r="16" fill="#003a93"/>']
};
function kaBar() {   // formato de bjMk (barra.js)
  const h = kaId(), H = KA_H[h], [a, b] = KA_BA[h](); return [`${bjL(90, a)},${bjR(230, b)},radial-gradient(60% 170% at 50% 0,${H.c[2]},transparent),${H.c[0]}`, '#fff', H.tx, H.bt, H.ak, H.ln];
}
const kaMn = () => { const H = KA_H[kaId()]; return { p: H.c[0], n: [H.c[0], H.ac, H.ak, H.tx] }; };   // formato de MN_COR (menus.js)
function kaAl(bg) {   // formato de AL_F (aovivo.js)
  const h = kaId(), H = KA_H[h]; return { l: 'america', bg, s: H.c[0] + 'd9', ac: H.ac, ak: H.ak, p: ['none', '#fff'], r: '10px', o: ['cam', [h]], g: ['d', '#1a7038', '#228341'], b: [H.c[0], h === 'us' ? '#fff' : H.ac], c: 'cut' };
}
const kaOr = ([h]) => ['', h === 'us' ? '<g fill="#ff2b2b"><path d="M0 0h78Q28 8 0 46z"/><path d="M0 62Q30 24 96 14 42 38 0 92z"/></g>' + kaSt(20, 178, 19, .2, '#fff') + kaSt(58, 186, 11, -.3, '#fff') + kaSt(14, 140, 9, .5, '#fff') : `<g transform="scale(.42)">${KA_DC[h].t(KA_H[h])}</g><g transform="matrix(-.36 0 0 .36 72 128)">${KA_DC[h].b(KA_H[h])}</g>`];
const kaCp = () => { const h = kaId(), H = KA_H[h], x = { us: ['#1c5fd6', '#ffffff'], br: ['#0b7a34', '#ffffff'], cs: ['#2a63d8', '#ffffff'] }[h]; return { s: 'diag', q: [h], p: [[H.bt, H.ak], x, x], c: [H.f, H.d, '#ffffff', H.ln], f: 'est' }; };   // formato de CP_F (campeao.js)
CP_S.cam = (c, q) => { const h = q[0] || kaId(); return h === 'us' ? `<circle cx="180" cy="150" r="138" fill="#1c5fd6"/><g fill="#ff2b2b"><path d="M180 200Q262 190 312 128a138 138 0 0 1-8 82Q250 236 190 240z"/><path d="M186 258q66-6 104-26a138 138 0 0 1-58 46z"/></g>${kaSt(92, 86, 26, .2, '#fff')}${kaSt(74, 146, 17, -.3, '#fff')}${kaSt(262, 70, 20, .4, '#fff')}` : h === 'br' ? '<circle cx="180" cy="150" r="138" fill="#5f9a06"/><path fill="#ffc20e" d="M180 12A138 138 0 0 0 42 150c30 6 34-30 62-40s20-46 46-58 26-22 30-40z"/><path fill="#0a3fa0" d="M318 150a138 138 0 0 1-116 136c0-40 30-44 44-76s30-22 72-60z"/><path fill="#08cfe0" d="M300 84c-36 26-22 58-46 84s-14 52 0 60a138 138 0 0 0 46-144z"/>' : '<circle cx="180" cy="150" r="138" fill="#97cdec"/><path fill="#ffcf3d" d="M180 12a138 138 0 0 0 0 276z"/><path fill="#de2f36" d="M180 50a100 100 0 0 0-96 72l96 28z"/><path fill="#003a93" d="M84 122a100 100 0 0 0 20 94l76-66z"/><path fill="#5bb046" d="M104 216a100 100 0 0 0 76 34V150z"/><path fill="#fff" d="' + Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 9, b = a + Math.PI / 9, p = (r, t) => `${(180 + Math.cos(t) * r).toFixed(1)} ${(150 + Math.sin(t) * r).toFixed(1)}`; return `M${p(98, a)}L${p(130, (a + b) / 2)} ${p(98, b)}z`; }).join('') + '"/>'; };

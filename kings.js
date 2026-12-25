/* Gestão FC: identidade da Kings League Brazil e da Kings Cup Brazil (Competições › Kings League e a carreira própria).
   Preto com facetas e dourado, títulos altos e estreitos, pincel branco por cima, placares com a cor de cada time e a coroa no meio.
   Times pelo índice em KLC. Nada de foto nem de patrocinador: jogador é silhueta com a camisa do time. Tudo sai do que aconteceu no save (G.kl). */
'use strict';

// ===================== marca =====================
const KG_EM = 'M45.2 0C60 5.5 75 10.5 90.4 14.6C87.2 34 86.3 58 88.4 84C87.5 102 68 112.5 45.2 120C22.4 112.5 3 102 2 84C4.1 58 3.2 34 0 14.6C15.4 10.5 30.4 5.5 45.2 0z', KG_FC = 'M43.5 15.9V29.2L38 38H43.5V50.8H33.4L31.9 54.1H37.7L44.1 57 44.5 67.3 47.6 66.4 50.6 67.4 52.2 65.8 55 68.8V74.3L49.4 69.9 45.2 71.7 40.5 69.9 35.1 74.6V80.8L38.2 77.5 45.1 74.9 51.8 77.6 55.1 80.8 59.4 75.6 61.6 66.9 57.6 67.1 60.9 60.9 59.6 57.8 55.6 60.5 50.3 59.4V61.6L48.9 62.4 45.9 57.6 46.7 56.5 52.4 54.1H58.3L56.6 50.8H46.8V38H52.3L46.8 29.2V15.9L57.7 33.4 67.6 22.7V32.6L62.6 38.8H67.6V51.9H66.5L72.7 78.3 45.2 104.9 17.5 78.3 23.7 51.9H22.4V38.8H27.4L22.4 32.5V22.7L32.4 33.4zM21.1 77.2L45.1 100.4 69.1 77.2 67.4 71.2 65.8 77.1 54.6 88 53.9 84.8 50.9 81.1 45 78.6 39.2 81 36.1 85.1 35.4 88 24.3 77.1 22.7 71.2zM30.2 58L29.1 61.1 32.6 67.1 35.1 67.9 39.9 59.7 34.5 60.4zM55.2 56.6H53.4L51.6 57.6 54.1 58zM34.8 56.6L35.9 58 38.4 57.6 36.9 56.6zM63 23L58.2 29 56.8 26.2zM27 23L33.4 26.2 31.9 29z';
const KG_CR = 'M43.5 15.9V29.2L38 38H43.5V50.8H22.4V38.8H27.4L22.4 32.5V22.7L32.4 33.4zM46.8 15.9V29.2L52.3 38H46.8V50.8H67.6V38.8H62.6L67.6 32.6V22.7L57.7 33.4zM27 23L33.4 26.2 31.9 29zM63 23L58.2 29 56.8 26.2z';   // coroa partida ao meio
const KG_WD = { K: ['M2.2 20V-0.1H9.4V8.8L19.1 -0.1H28L19.1 8.1L28.2 20H19.4L13.8 12.4L9.4 16.1V20ZM30.6 20V-0.1H37.8V20ZM41.7 20V-0.1H47.9L57.9 8.3Q58 8.5 58.4 8.7Q58.7 9 59 9.4Q59.4 9.7 59.7 9.9H60Q60 9.5 60 8.8Q60 8.2 60 7.5V-0.1H66.7V20H60.5L51.1 12.1Q50.5 11.6 49.8 11Q49.1 10.4 48.7 10H48.4Q48.4 10.4 48.4 11.2Q48.4 11.9 48.4 12.7V20ZM82 20.3Q75.9 20.3 72.9 17.8Q69.8 15.2 69.8 10Q69.8 6.5 71.4 4.2Q73 1.9 76.1 0.8Q79.1 -0.4 83.5 -0.4Q86 -0.4 88.3 0.1Q90.5 0.6 92.3 1.5Q94 2.4 95 3.9Q96 5.3 96 7.2H89Q89 6.6 88.6 6.1Q88.2 5.6 87.4 5.3Q86.7 4.9 85.8 4.8Q84.8 4.6 83.8 4.6Q82.1 4.6 80.9 4.9Q79.6 5.2 78.8 5.9Q78 6.6 77.6 7.5Q77.2 8.4 77.2 9.6V10.3Q77.2 12 77.9 13.2Q78.5 14.3 79.9 14.8Q81.3 15.4 83.3 15.4Q84.8 15.4 86.1 15.1Q87.4 14.8 88.2 14.3Q88.9 13.8 88.9 13V12.9H82.9V8.8H96V20H91.9L91.3 17.8Q90.1 18.6 88.7 19.2Q87.3 19.8 85.7 20.1Q84 20.3 82 20.3ZM111.2 20.3Q108.6 20.3 106.4 20Q104.1 19.7 102.5 19Q100.8 18.3 99.8 16.9Q98.8 15.6 98.8 13.6Q98.8 13.5 98.8 13.4Q98.8 13.3 98.9 13.2H105.9Q105.9 13.3 105.9 13.4Q105.9 13.5 105.9 13.6Q105.9 14.5 106.4 15Q107 15.4 108.1 15.6Q109.1 15.7 110.5 15.7Q111.1 15.7 111.7 15.7Q112.2 15.7 112.8 15.6Q113.4 15.6 113.8 15.4Q114.3 15.3 114.6 15Q114.8 14.8 114.8 14.4Q114.8 13.9 114.2 13.6Q113.5 13.3 112.4 13.1Q111.3 13 109.9 12.8Q108.5 12.7 107 12.4Q105.5 12.2 104.2 11.8Q102.8 11.4 101.7 10.6Q100.5 9.9 99.9 8.8Q99.2 7.6 99.2 6Q99.2 4.3 100.1 3Q101.1 1.8 102.6 1Q104.2 0.3 106.2 -0.1Q108.3 -0.4 110.5 -0.4Q112.8 -0.4 114.8 -0.1Q116.8 0.3 118.3 1Q119.8 1.7 120.7 2.9Q121.6 4.1 121.6 5.8V6.1H114.6V6Q114.6 5.4 114.2 5Q113.9 4.5 113 4.2Q112.2 4 110.8 4Q109.4 4 108.5 4.1Q107.5 4.3 107.1 4.6Q106.6 4.9 106.6 5.3Q106.6 5.8 107.3 6.1Q107.9 6.4 109.1 6.5Q110.2 6.7 111.6 6.9Q112.9 7 114.4 7.2Q115.9 7.4 117.3 7.8Q118.7 8.2 119.8 8.9Q120.9 9.6 121.6 10.7Q122.2 11.8 122.2 13.4Q122.2 15.8 120.8 17.4Q119.4 18.9 116.9 19.6Q114.4 20.3 111.2 20.3Z', 123.3], L: ['M2.2 20V-0.1H9.4V14.5H22.4V20ZM24.7 20V-0.1H46.1V4.9H31.9V7.5H44.1V12.2H31.9V15H46.3V20ZM47.4 20 57.1 -0.1H65.1L74.8 20H67L65.8 17.3H56L54.9 20ZM58.2 12.4H63.7L62.3 9Q62.2 8.7 62 8.4Q61.9 8 61.7 7.5Q61.5 7 61.4 6.5Q61.2 6 61.1 5.6H60.9Q60.7 6.1 60.5 6.7Q60.2 7.3 60 8Q59.8 8.6 59.6 9ZM88.1 20.3Q82 20.3 79 17.8Q75.9 15.2 75.9 10Q75.9 6.5 77.5 4.2Q79.1 1.9 82.2 0.8Q85.3 -0.4 89.6 -0.4Q92.2 -0.4 94.4 0.1Q96.7 0.6 98.4 1.5Q100.1 2.4 101.1 3.9Q102.1 5.3 102.1 7.2H95.1Q95.1 6.6 94.7 6.1Q94.3 5.6 93.6 5.3Q92.8 4.9 91.9 4.8Q91 4.6 89.9 4.6Q88.2 4.6 87 4.9Q85.8 5.2 84.9 5.9Q84.1 6.6 83.7 7.5Q83.3 8.4 83.3 9.6V10.3Q83.3 12 84 13.2Q84.7 14.3 86 14.8Q87.4 15.4 89.5 15.4Q91 15.4 92.2 15.1Q93.5 14.8 94.3 14.3Q95.1 13.8 95.1 13V12.9H89V8.8H102.1V20H98L97.4 17.8Q96.2 18.6 94.8 19.2Q93.4 19.8 91.8 20.1Q90.1 20.3 88.1 20.3ZM118.1 20.3Q114 20.3 111.3 19.2Q108.5 18 107.2 15.8Q105.9 13.6 105.9 10.3V-0.1H113.1V10Q113.1 12.5 114.4 13.9Q115.7 15.3 118.1 15.3Q120.5 15.3 121.9 13.9Q123.2 12.5 123.2 10V-0.1H130.4V10.3Q130.4 13.6 129 15.8Q127.7 18 125 19.2Q122.2 20.3 118.1 20.3ZM134.3 20V-0.1H155.7V4.9H141.5V7.5H153.8V12.2H141.5V15H156V20Z', 157.2], C: ['M14.2 20.3Q9.9 20.3 7 19.2Q4.1 18 2.7 15.7Q1.3 13.4 1.3 10Q1.3 5 4.6 2.3Q7.9 -0.4 14.3 -0.4Q17.8 -0.4 20.4 0.7Q23.1 1.8 24.6 3.7Q26.1 5.7 26.1 8.2H19.1Q19.1 7.1 18.5 6.3Q17.8 5.5 16.7 5Q15.6 4.6 14.1 4.6Q12.3 4.6 11.1 5.2Q9.9 5.9 9.3 7.1Q8.7 8.2 8.7 9.6V10.3Q8.7 11.7 9.3 12.8Q9.9 14 11 14.7Q12.2 15.4 14 15.4Q15.7 15.4 16.8 14.9Q18 14.5 18.6 13.7Q19.3 12.9 19.3 11.9H26.1Q26.1 14.3 24.7 16.2Q23.2 18.2 20.6 19.3Q17.9 20.3 14.2 20.3ZM41.4 20.3Q37.2 20.3 34.5 19.2Q31.8 18 30.5 15.8Q29.1 13.6 29.1 10.3V-0.1H36.3V10Q36.3 12.5 37.7 13.9Q39 15.3 41.4 15.3Q43.8 15.3 45.1 13.9Q46.5 12.5 46.5 10V-0.1H53.7V10.3Q53.7 13.6 52.3 15.8Q51 18 48.2 19.2Q45.5 20.3 41.4 20.3ZM57.6 20V-0.1H73.7Q75.7 -0.1 77.2 0.8Q78.7 1.7 79.5 3.3Q80.4 4.9 80.4 7Q80.4 9.1 79.5 10.7Q78.7 12.3 77.2 13.2Q75.6 14.1 73.7 14.1H64.8V20ZM64.8 9.1H71.7Q72.8 9.1 73.3 8.5Q73.9 8 73.9 7Q73.9 6.3 73.6 5.8Q73.4 5.4 72.9 5.2Q72.4 4.9 71.7 4.9H64.8Z', 80.6], B: ['M2.1 14V-0H12.6Q13.7 -0 14.6 0.4Q15.5 0.8 16 1.6Q16.5 2.3 16.5 3.4Q16.5 4.2 16.2 4.9Q15.9 5.5 15.3 6Q14.8 6.4 14.1 6.7V6.7Q14.9 6.9 15.5 7.4Q16.2 7.8 16.5 8.5Q16.9 9.2 16.9 10.2Q16.9 11.5 16.3 12.3Q15.7 13.2 14.7 13.6Q13.8 14 12.6 14ZM4.7 11.8H12.1Q13 11.8 13.6 11.3Q14.2 10.9 14.2 9.9Q14.2 9.3 13.9 8.8Q13.7 8.4 13.2 8.2Q12.7 8 12 8H4.7ZM4.7 5.8H11.6Q12.3 5.8 12.7 5.6Q13.2 5.3 13.5 4.9Q13.8 4.5 13.8 3.9Q13.8 3 13.3 2.6Q12.7 2.2 11.9 2.2H4.7ZM21.4 14V-0H32.2Q33.6 -0 34.6 0.6Q35.5 1.1 36 2.1Q36.5 3.1 36.5 4.3Q36.5 5.6 35.8 6.6Q35.1 7.7 33.8 8.3L36.8 14H33.9L31.2 8.8H24V14ZM24 6.6H31.5Q32.6 6.6 33.2 5.9Q33.8 5.3 33.8 4.3Q33.8 3.7 33.5 3.2Q33.3 2.7 32.8 2.5Q32.2 2.2 31.5 2.2H24ZM39.7 14 46.7 -0H49.7L56.8 14H53.9L52.4 11H43.9L42.4 14ZM45 8.8H51.4L49.5 5Q49.4 4.8 49.2 4.4Q49 3.9 48.8 3.5Q48.6 3 48.5 2.7Q48.3 2.3 48.2 2.3H48.1Q47.9 2.7 47.6 3.2Q47.4 3.8 47.2 4.2Q47 4.7 46.8 5ZM59.5 14V12.8L69.6 2.2H60.2V-0H74V1.2L63.9 11.8H74.1V14ZM78.7 14V-0H81.4V14ZM86.7 14V-0H89.4V11.7H98.2V14Z', 98.9] };   // KINGS, LEAGUE, CUP e BRAZIL
const kgCr = (h, c) => `<svg class="kg-cr" viewBox="21 15 48 37" width="${Math.round(h * 1.3)}" height="${h}" fill="${c || 'currentColor'}" fill-rule="evenodd" aria-hidden="true"><path d="${KG_CR}"/></svg>`;
const kgEm = h => ofOn() ? `<svg class="kg-em" viewBox="0 0 90.4 120" width="${Math.round(h * .753)}" height="${h}" aria-hidden="true"><path d="${KG_EM}" fill="currentColor"/><path d="${KG_FC}" fill="var(--kf)" fill-rule="evenodd"/></svg>` : kgCr(Math.round(h * .6));
const kgWd = (k, h, H) => `<svg viewBox="0 0 ${KG_WD[k][1]} ${H || 20}" height="${h}" width="${(KG_WD[k][1] * h / (H || 20)).toFixed(1)}" fill="currentColor" aria-hidden="true"><path d="${KG_WD[k][0]}"/></svg>`;
// assinatura: em pé (emblema em cima do nome) ou deitada (nome em três linhas ao lado)
function kgLk(sp, h, lie) {
  const nm = sp === KL_CUP ? 'Kings Cup Brazil' : 'Kings League Brazil', w = sp === KL_CUP ? 'C' : 'L';
  if (!ofOn()) return `<span class="kg-lk t${lie ? ' l' : ''}" role="img" aria-label="${nm}">${kgCr(h * .5)}<b>${sp === KL_CUP ? 'Kings Cup' : 'Kings League'}</b></span>`;
  return lie ? `<span class="kg-lk l" role="img" aria-label="${nm}">${kgEm(h)}<span>${kgWd('K', h * .22)}${kgWd(w, h * .22)}${kgWd('B', h * .19, 14)}</span></span>`
    : `<span class="kg-lk" role="img" aria-label="${nm}">${kgEm(h)}<span class="w">${kgWd('K', h * .2)}${kgWd(w, h * .2)}</span>${kgWd('B', h * .13, 14)}</span>`;
}

// ===================== fundos e peças =====================
const KG_BC = [['#34343b', '#fff'], ['#ee3a48', '#fff'], ['#12462f', '#fff'], ['#d3d5d9', '#17386b'], ['#8a2590', '#fff'], ['#5a2fb5', '#fff'], ['#77777b', '#fff'], ['#2465c4', '#fff'], ['#4c9a2a', '#fff'], ['#8b36aa', '#fff']];   // cor da faixa de cada time e do texto sobre ela
const _kgB = {};
function kgBg(y) {   // facetas em tom sobre tom; y = versão dourada
  if (_kgB[y]) return _kgB[y];
  const F = [[0, 0, 150, 0, 40, 120], [150, 0, 40, 120, 210, 210], [150, 0, 330, 0, 210, 210], [330, 0, 400, 0, 400, 170], [330, 0, 400, 170, 210, 210], [0, 60, 40, 120, 0, 250], [40, 120, 210, 210, 90, 330], [40, 120, 0, 250, 90, 330], [210, 210, 400, 170, 340, 350], [400, 170, 340, 350, 400, 420], [210, 210, 90, 330, 240, 440], [210, 210, 340, 350, 240, 440], [0, 250, 90, 330, 0, 460], [90, 330, 0, 460, 130, 520], [90, 330, 240, 440, 130, 520], [340, 350, 400, 420, 330, 560], [340, 350, 240, 440, 330, 560], [0, 460, 130, 520, 60, 600], [0, 460, 60, 600, 0, 600], [130, 520, 60, 600, 200, 600], [240, 440, 130, 520, 200, 600], [240, 440, 200, 600, 330, 560], [400, 420, 330, 560, 400, 600], [330, 560, 200, 600, 400, 600]];
  const O = y ? [.34, .05, .2, .0, .28, .12, .4, .16] : [.055, .0, .035, .075, .015, .05, .0, .03], g = F.map((p, i) => `<path d="M${p[0]} ${p[1]}L${p[2]} ${p[3]} ${p[4]} ${p[5]}z" fill="url(#${'ab'[i % 2]})" opacity="${(O[i * 5 % 8] * (y ? 1 : 3)).toFixed(2)}"/>`).join('');
  const ks = `<g fill="none" stroke="${y ? '#8a5a06' : '#000'}" stroke-opacity="${y ? .16 : .55}" stroke-width="2"><path d="M60 -10v170l100-170M60 160l130 190M250 610V430l-90 180M250 430l110-170 50 60"/></g>`;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="${y ? '#b9770c' : '#000'}"/></linearGradient><linearGradient id="b" x1="1" x2="0" y2="1"><stop stop-color="${y ? '#c98a1a' : '#000'}"/><stop offset="1" stop-color="#fff"/></linearGradient><radialGradient id="c" cy=".3" r=".9"><stop stop-color="${y ? '#f7c548' : '#2b2b2f'}"/><stop offset="1" stop-color="${y ? '#e3a527' : '#131315'}"/></radialGradient></defs><path fill="url(#c)" d="M0 0h400v600H0z"/>${g}${ks}</svg>`;
  return (_kgB[y] = "url('data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + "') center/cover");
}
const kgBox = (cls, h, o) => `<div class="at kg ${o && o.y ? 'kg-y ' : ''}${cls || ''}" style="background:${kgBg(o && o.y ? 1 : 0)}">${o && o.st ? `<i class="kg-st ${o.st}"></i>` : ''}<div class="kg-in">${h}</div>${o && o.tk != null ? kgTk(o.tk) : ''}</div>`;
const kgTk = sp => { const t = `<span>${kgCr(9)}${sp === KL_CUP ? 'Kings Cup Brazil' : 'Kings League Brazil'}</span>`; return `<div class="kg-tk" aria-hidden="true">${t.repeat(8)}</div>`; };
const kgTi = (t, br, cls) => `<h2 class="kg-ti ${cls || ''}">${t}</h2>${br ? `<p class="kg-br">${br}</p>` : ''}`;   // título e o pincel por cima
const kgNm = i => nwe(KLC[i][8]), kgMe = (...l) => l.includes(klCmd()) ? ' me' : '';
const kgEd = (sp, y) => (sp === KL_CUP ? 'Kings Cup ' : 'Split ' + (sp + 1) + ' ') + (y || G.year);   // Split 1 2027 / Kings Cup 2027
const kgCx = (i, s, mr) => `<span class="kg-x${mr ? ' r' : ''}" style="background:${KG_BC[i][0]}">${klCr(i, s)}</span>`;
const kgTg = '<em class="kg-tg" title="Venceu o Jogo Desafio: carta extra nos playoffs">' + kgCr(8, '#0b2a12') + '</em>';
const _kgM = {};
function kgMan(i, full) {   // silhueta com a camisa do time; 1 = corpo inteiro, 2 = comemorando
  const k = i + '|' + (full || 0); if (_kgM[k] !== undefined) return _kgM[k]; let u = '';
  try { const cv = document.createElement('canvas'), W = full ? 260 : 150, H = full ? 520 : 150, t = klT(i), c = '#3d3d44'; cv.width = W; cv.height = H; dzMan(cv.getContext('2d'), W / 2, full ? H - 14 : H * 2.72, full ? 460 : 400, { a: t.c1, b: t.c2, sk: c, hr: c, n: 0, up: full === 2 ? .8 : 0 }); u = cv.toDataURL(); } catch (e) { }
  return (_kgM[k] = u);
}
const kgImg = (i, full, cls) => { const u = kgMan(i, full); return u ? `<img class="${cls || ''}" src="${u}" alt="">` : ''; };
// placar de um jogo: m = { h, a, hg, ag, pen }; sem gols, mostra o horário
function kgRow(m, o) {
  o = o || {}; const p = m.pen, tg = t => o.tg && o.tg.includes(t) ? kgTg : '';
  const mid = m.hg == null ? `<b class="hr">${o.hr || 'VS'}</b>` : `<small>${p ? p[0] : ''}</small><b>${m.hg}</b>${kgCr(13)}<b>${m.ag}</b><small>${p ? p[1] : ''}</small>`;
  return `<div class="kg-r${kgMe(m.h, m.a)}">${tg(m.h)}${kgCx(m.h, 38)}<div>${mid}</div>${kgCx(m.a, 38, 1)}${tg(m.a) ? `<span class="rt">${kgTg}</span>` : ''}</div>`;
}
const kgBar = (i, t, v) => `<div class="kg-b${kgMe(i)}" style="--c:${KG_BC[i][0]};--t:${KG_BC[i][1]}">${klCr(i, 28)}<span>${nwe(t)}</span><b>${v}</b></div>`;

// ===================== datas e jogos =====================
const KG_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function kgDt(r) { const e = ((G.md && G.md.q) || G.cal || []).find(x => x.type === 'fk' && x.w === 'kl' && x.r === r); return e ? e.date : FKD.kl[r] ? cdt(G.year, FKD.kl[r]) : ''; }
const kgDm = d => +d.slice(8, 10) + ' de ' + KG_MES[+d.slice(5, 7) - 1], kgWk = d => { const w = pauWd(d, 1); return /^(S[áa]b|Dom)/.test(w) ? w : w + '-feira'; }, kgDd = d => d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(2, 4);
const kgHr = (n, tot) => 21 - tot + n + ':00';   // um jogo por hora; o último começa às 20h
function kgDia() {   // próximo dia de jogos: { ms, nm, r, ph } ou null
  const K = G.kl, R0 = KL_R[K.sp]; if (!fkOn('kl') || K.champ != null || !K.fix.length) return null;
  if (K.rd < K.fix.length) return { ms: K.fix[K.rd].map(x => ({ h: x[0], a: x[1], d: x[2] })), nm: 'Jornada ' + (K.rd + 1), n: K.rd + 1, r: R0[0] + K.rd, ph: 'rd' };
  const S = klSeed(K); if (!K.po) return { ms: S.qf.map(x => ({ h: x[0], a: x[1] })), nm: 'Quartas de final', n: K.fix.length + 1, r: R0[2], ph: 'qf' };
  const q = K.po.qf.map(x => x.w); return { ms: [{ h: q[0], a: q[1] }, { h: S.dir, a: q[2] }], nm: 'Final Four', n: K.fix.length + 2, r: R0[3], ph: 'sf' };
}
const kgExt = d => d && d.ph !== 'rd' && G.kl.gr ? G.kl.dw : null;   // quem joga os playoffs da Kings Cup com uma carta a mais
function kgUlt() {   // último dia de jogos: { ms, nm, ph }
  const K = G.kl; if (K.phist.length) { const p = K.phist[K.phist.length - 1]; return p.nm === 'Final' ? { ms: K.po.sf.concat([K.po.f]), nm: 'Final Four', ph: 'f' } : { ms: p.ms, nm: p.nm, ph: 'qf' }; }
  return K.res.length ? { ms: K.res[K.res.length - 1], nm: 'Jornada ' + K.res.length, ph: 'rd' } : null;
}
const kgAll = () => { const K = G.kl; return K.res.flat().concat(...K.phist.map(p => p.ms)); };   // todos os jogos da edição
const kgTeam = () => { const K = G.kl; return klCmd() >= 0 ? klCmd() : K.champ != null ? K.champ : klStand(K)[0]; };   // o seu time; na carreira principal, o campeão ou o líder
const kgOn = () => fkOn('kl') && G.kl.res.length > 0;

// ===================== cartaz do próximo jogo e cabeçalho =====================
const kgSide = (K, i) => { const s = klS(K, i); return s.j ? `${klPos(K, i)}º${K.gr ? ' do grupo ' + (K.gr[0].includes(i) ? 'A' : 'B') : ''}, ${klW(s)}-${klL(s)}` : KLC[i][1]; };
function kgNext(i) {
  const K = G.kl, n = klNext(K, i), st = `<p class="kg-nt">${mdStatRow('kl', i)}</p>`;
  if (!n) {   // eliminado, ou edição encerrada: quando começa a próxima
    const sp = K.sp + 1 < KL_R.length ? K.sp + 1 : -1, d = sp < 0 ? '' : kgDt(KL_R[sp][0]), c = K.champ;
    return kgBox('kg-n', `${kgLk(K.sp, 62)}${c != null ? `<div class="kg-ch">${klCr(c, 92)}</div>${kgTi('Campeão', nwe(KLC[c][8]))}` : kgTi('Fora dos playoffs', kgEd(K.sp), 's')}${d ? `<p class="kg-d2">${sp === KL_CUP ? 'A Kings Cup' : 'O ' + klNm(sp)} começa em ${kgDm(d)}</p>` : ''}${st}`, { tk: K.sp });
  }
  const d = kgDt(n.r), D = kgDia(), j = D ? D.ms.findIndex(m => m.h === i || m.a === i) : 0, box = t => t == null ? `<span class="kg-q">${kgEm(58)}</span>` : `<span class="kg-q" style="background:${KG_BC[t][0]}">${klCr(t, 78)}</span>`, x = kgExt(D);
  const sd = t => `<div>${box(t)}<b>${t == null ? 'A definir' : kgNm(t)}</b><small>${t == null ? 'Vencedor das quartas' : kgSide(K, t)}</small>${x && x.includes(t) ? `<small class="ex">${kgCr(9)} carta extra</small>` : ''}</div>`;
  return kgBox('kg-n', `<i class="kg-k" aria-hidden="true"></i>${kgLk(n.sp, 74)}<div class="kg-vs">${sd(n.h)}<i>VS</i>${sd(n.a)}</div><h2 class="kg-ti s">${n.ph === 'rd' ? (n.d ? 'Jogo Desafio' : 'Jornada ' + n.n) : KL_PH[n.ph]}</h2><p class="kg-wk">${kgWk(d)}</p><p class="kg-dd">${kgDm(d)}</p><p class="kg-hh">${kgHr(j < 0 ? 0 : j, D ? D.ms.length + (D.ph === 'sf' ? 1 : 0) : 1)}</p>${n.d ? '<p class="kg-nt">Não conta na tabela. O grupo que vencer mais desafios leva vantagem nos playoffs.</p>' : ''}${st}`, { tk: n.sp });
}
function kgHead() {   // topo da página da competição
  const K = G.kl, on = fkOn('kl'), h = on ? K.hist.filter(x => x.y === G.year) : [], D = on ? kgDia() : null, d = D ? kgDt(D.r) : '';
  return kgBox('kg-hd', `<div class="l">${kgLk(on ? K.sp : 0, 66, 1)}<p><b>${on ? kgEd(K.sp) : 'Temporada ' + G.year}</b>${D ? `<span>${D.nm}${d ? ', ' + gsDate(d) : ''}</span>` : ''}</p></div>${h.length ? `<div class="c">${h.map(x => { const i = KLC.findIndex(c => c[0] === x.champ); return `<div>${i < 0 ? '' : klCr(i, 34)}<p><small>Campeão ${klDo(x.sp - 1)}</small><b>${i < 0 ? nwe(x.champ) : kgNm(i)}</b></p></div>`; }).join('')}</div>` : ''}<div class="bcw">${bcChips(['CazéTV', 'YouTube', 'Twitch'])}</div>`, { st: 'tr' });
}

// ===================== artes =====================
function kgMat() {   // Matchday: fundo dourado, título em pé
  const D = kgDia(); if (!D) return ''; const K = G.kl, d = kgDt(D.r), x = kgExt(D), tot = D.ms.length + (D.ph === 'sf' ? 1 : 0);
  return kgBox('kg-md', `<div class="v"><p>${D.ph === 'rd' ? kgEd(K.sp) : D.nm}</p><h2>Matchday<i>#${String(D.n).padStart(2, '0')}</i></h2></div><div class="g">${kgLk(K.sp, 62)}${D.ms.map((m, j) => (m.d ? '<p class="kg-lb">Jogo Desafio</p>' : '') + kgRow(m, { hr: kgHr(j, tot), tg: x })).join('')}${D.ph === 'sf' ? `<div class="f">Final às ${kgHr(tot - 1, tot)}</div>` : ''}<p class="w">${pauWd(d, 1)}</p><p class="d">${kgDd(d)}</p></div>`, { y: 1 });
}
function kgTab() {
  const K = G.kl; if (!kgOn()) return ''; const n = klDs(K), w = klDsW(K);
  const T1 = (l, z) => `<div class="kg-tb"><div class="h"><span>Pos</span><u>Time</u><span>V-D</span><span>SG</span></div>${l.map((i, k) => { const s = klS(K, i), g = s.gp - s.gc; return `<div class="${z(k)}${kgMe(i)}"><span>${k + 1}</span><u>${klCr(i, 26)}<b>${kgNm(i)}</b></u><span>${klW(s)}-${klL(s)}</span><span>${g > 0 ? '+' : ''}${g}</span></div>`; }).join('')}</div>`;
  const b = K.gr ? [0, 1].map(g => `<h3>Grupo ${'AB'[g]}</h3>${T1(klGrp(K, g), k => w === g ? (k === 0 ? 'd' : k < 4 ? 'q' : '') : k < 3 ? 'q' : '')}`).join('') + `<div class="kg-ds"><h3>Jogo Desafio</h3><p><span>Grupo A</span><b>${n[0]}</b>${kgCr(16)}<b>${n[1]}</b><span>Grupo B</span></p></div>` : T1(klStand(K), k => k === 0 ? 'd' : k < 7 ? 'q' : '');
  return kgBox('kg-cl', `<div class="kg-t2">${kgLk(K.sp, 54, 1)}<div>${kgTi('Classificação', 'Após ' + atPl(K.res.length, 'jornada'))}</div></div>${b}<p class="kg-lg"><i class="d"></i>Direto na semifinal<i class="q"></i>Quartas de final</p>`, { y: 1 });
}
function kgRes() {
  const U = kgOn() && kgUlt(); if (!U) return ''; const K = G.kl, l = U.ms;
  return kgBox('kg-rs', `${kgLk(K.sp, 66)}${kgTi('Resultados do dia', U.nm)}<div class="g">${l.map((m, i) => (U.ph === 'f' ? `<p class="kg-lb">${i === l.length - 1 ? 'Final' : 'Semifinal'}</p>` : m.d ? '<p class="kg-lb">Jogo Desafio</p>' : '') + kgRow(m)).join('')}</div>`, { tk: K.sp });
}
function kgGls(m, s) {   // gols de um lado: { nome: ["12'", "39' x2"] }, com (P) de pênalti e x2 de gol em dobro
  const o = {}; (m.gs || []).filter(g => g[0] === s).sort((a, b) => a[1] - b[1]).forEach(g => { const n = g[2] || KLC[s ? m.a : m.h][8]; (o[n] = o[n] || []).push(g[1] + "'" + (g[4] === 'p' || g[4] === 'pp' || g[4] === 'sh' ? ' (P)' : '') + (g[3] > 1 ? ' x' + g[3] : '')); });
  return Object.keys(o).map(n => `<span>${nwe(n)} <b>${o[n].join(', ')}</b></span>`).join('');
}
function kgPla() {   // fim de jogo: o seu, ou o de mais gols do dia (na final, sempre ela)
  const U = kgOn() && kgUlt(); if (!U) return ''; const c = klCmd(), mi = U.ms.filter(m => m.h === c || m.a === c).pop(), m = mi || (U.ph === 'f' ? U.ms[U.ms.length - 1] : U.ms.slice().sort((a, b) => b.hg + b.ag - a.hg - a.ag)[0]), K = G.kl;
  const w = m.pen ? (m.pen[0] > m.pen[1] ? m.h : m.a) : m.hg > m.ag ? m.h : m.a, nm = U.ph !== 'f' ? U.nm : m === K.po.f ? 'Final' : 'Semifinal', side = (t, r) => `<span class="t${r ? ' r' : ''}" style="--c:${KG_BC[t][0]}">${klCr(t, 76)}</span>`;
  return kgBox('kg-pl', `<div class="tp">${kgLk(K.sp, 52, 1)}<b>${nm}</b></div><div class="mn">${kgImg(w, 2)}</div><div class="sc">${side(m.h)}<div><small>${m.pen ? m.pen[0] : ''}</small><b>${m.hg}</b>${kgCr(22)}<b>${m.ag}</b><small>${m.pen ? m.pen[1] : ''}</small></div>${side(m.a, 1)}</div>${m.gs && m.gs.length ? `<div class="gl"><p>${kgGls(m, 0)}</p><p>${kgGls(m, 1)}</p></div>` : ''}<p class="fo">${m.d ? 'Jogo Desafio' : m.pen ? 'Decidido no shootout' : 'Fim de jogo'}</p>`);
}
function kgBrk() {   // chaveamento; antes dos playoffs, a projeção com a tabela de hoje
  const K = G.kl; if (!kgOn()) return ''; const P = K.po || {}, S = P.qf ? null : klSeed(K), pr = !P.qf && K.rd < K.fix.length, qf = P.qf || S.qf.map(x => ({ h: x[0], a: x[1] })), dir = P.sf ? P.sf[0].h : P.qf ? klSeed(K).dir : S.dir;
  const sf = P.sf ? [P.sf[1], P.sf[0]] : [P.qf ? { h: P.qf[0].w, a: P.qf[1].w } : {}, { h: dir, a: P.qf ? P.qf[2].w : null }], f = P.f || {}, x = K.gr && !pr ? K.dw : [];
  const bx = (t, X0, Y0, w, r) => `<g transform="translate(${X0} ${Y0})" opacity="${w != null && w !== t ? .42 : 1}"><path d="${r ? 'M5 0H46L41 34H0z' : 'M0 0H41L46 34H5z'}" fill="${t == null ? '#2c2c30' : KG_BC[t][0]}"${kgMe(t) ? ' stroke="#fff" stroke-width="1.6"' : ''}/>${t == null ? `<g transform="translate(13.500 9) scale(.42) translate(-22 -15)" fill="#6a6a70" fill-rule="evenodd"><path d="${KG_CR}"/></g>` : `<g transform="translate(9 2)">${klCr(t, 27)}</g>`}${x.includes(t) && X0 < 130 ? `<path d="M15 -11h16v9H15z" fill="#4db748"/><g transform="translate(19.500 -9.600) scale(.145) translate(-22 -15)" fill="#0b2a12" fill-rule="evenodd"><path d="${KG_CR}"/></g>` : ''}</g>`;
  const sc = m => m.hg == null ? '<tspan fill="#f3b63a">VS</tspan>' : `${m.hg}-${m.ag}`, tie = (m, X0, Y0) => bx(m.h, X0, Y0, m.w) + `<text x="${X0 + 62}" y="${Y0 + 23}">${sc(m)}</text>${m.pen ? `<text class="p" x="${X0 + 62}" y="${Y0 + 33}">(${m.pen[0]}-${m.pen[1]})</text>` : ''}` + bx(m.a, X0 + 78, Y0, m.w, 1);
  const d = r => { const q = kgDt(r); return q ? gsDate(q) : ''; }, R0 = KL_R[K.sp];
  const s = `<svg class="kg-bk" viewBox="0 0 420 262" role="img" aria-label="Chaveamento dos playoffs"><g class="c"><text x="62" y="14">Quartas de final</text><text x="212" y="14">Semifinal</text><text x="358" y="14">Final</text></g><g fill="none" stroke="#f3b63a" stroke-width="1.500"><path d="M124 58h9v66h-9M133 91h17M124 190h26M274 91h12v99h-12M286 140h10"/></g>${qf.map((m, i) => tie(m, 0, [41, 107, 173][i])).join('')}${sf.map((m, i) => tie(m.h == null ? {} : m, 150, [74, 173][i])).join('')}${tie(f, 296, 123)}<image href="taca-kings.svg" x="335" y="24" width="46" height="92"/><g class="d"><path d="M0 228h124v20H0zM150 228h270v20H150z" fill="#3a3a3f"/><text x="62" y="243">${d(R0[2])}</text><text x="285" y="243">${d(R0[3])}</text></g></svg>`;
  return kgBox('kg-bx', `<div class="kg-t2">${kgLk(K.sp, 46, 1)}<div>${kgTi('Playoffs', pr ? 'Se acabasse hoje' : P.f ? 'Definido' : 'Mata-mata', 's')}</div></div>${s}${x.length ? `<p class="kg-lg"><i class="v"></i>Venceu o Jogo Desafio e tem uma carta a mais</p>` : ''}`, { tk: K.sp });
}
function kgJor() {   // capa de jornal no dia do mata-mata
  const D = kgDia(); if (!D || D.ph === 'rd') return ''; const K = G.kl, d = kgDt(D.r), sf = D.ph === 'sf', S = klSeed(K);
  return kgBox('kg-jr', `<div class="tp">${kgLk(K.sp, 46, 1)}</div><div class="pg"><p class="k">${D.nm}</p><h2>${sf ? 'Falta um dia' : 'Agora é mata-mata'}</h2><p class="s">${sf ? 'Quatro times, dois jogos e a final na mesma noite' : `Seis times em campo, três se juntam ao ${kgNm(S.dir)} no Final Four`}</p><div class="b"><div>${D.ms.map((m, j) => kgRow(m, { hr: kgHr(j, D.ms.length + (sf ? 1 : 0)), tg: kgExt(D) })).join('')}</div><img src="taca-kings.svg" alt="Taça da Kings League"></div><p class="e">${kgWk(d)}, ${kgDm(d)}. ${K.gr ? 'Quem venceu o Jogo Desafio entra com uma carta a mais.' : 'Jogo único: quem perder está fora.'}</p></div>`);
}
function kgFF() {   // Final Four: a taça e os quatro times
  const K = G.kl; if (!K.po || !K.po.qf) return ''; const l = [klSeed(K).dir].concat(K.po.qf.map(m => m.w)), d = kgDt(KL_R[K.sp][3]);
  return kgBox('kg-ff', `<img class="tr" src="taca-kings.svg" alt="Taça da Kings League"><div class="m">${kgLk(K.sp, 60)}<h2 class="kg-ti">Final Four</h2><p>${kgDd(d)}</p></div><div class="g">${l.map(i => `<div class="${kgMe(i)}"><span style="background:${KG_BC[i][0]}">${klCr(i, 56)}</span><b>${kgNm(i)}</b></div>`).join('')}</div>`);
}
function kgCamp() {   // campeão: o da edição atual ou o último do save
  const K = G.kl, h = K.hist[K.hist.length - 1]; if (!h) return ''; const i = KLC.findIndex(c => c[0] === h.champ), v = KLC.findIndex(c => c[0] === h.vice); if (i < 0) return '';
  return kgBox('kg-cp', `<i class="gl" style="--c:${KG_BC[i][0]}"></i>${kgLk(h.sp - 1, 54)}<h2 class="kg-ti b">Campeão</h2><p class="kg-br">${nwe(KLC[i][8])}</p><div class="t">${kgImg(i, 2, 'm')}<img class="tr" src="taca-kings.svg" alt="Taça da Kings League">${kgImg(i, 2, 'm r')}</div><div class="c">${klCr(i, 84)}</div>${h.sc ? kgRow({ h: h.sc[0], a: h.sc[1], hg: h.sc[2], ag: h.sc[3], pen: h.sc[4] }) : v >= 0 ? `<p class="kg-nt">Vice: ${kgNm(v)}</p>` : ''}<p class="kg-nt">Presidência: ${nwe(KLC[i][5])}</p>`, { tk: h.sp - 1 });
}
const kgPh = (sp, ph) => typeof ph === 'number' ? 'Jornada ' + ph : KL_PH[ph];
function kgPar() {   // confronto em foco: o seu próximo jogo, ou o próximo jogo com mais história
  const K = G.kl, c = klCmd(); if (c >= 0) { const n = klNext(K, c); return n && n.a != null ? n : null; }
  const D = kgDia(), q = m => (K.past || []).filter(p => (p[3] === m.h && p[4] === m.a) || (p[3] === m.a && p[4] === m.h)).length; return D ? D.ms.slice().sort((a, b) => q(b) - q(a)).map(m => ({ h: m.h, a: m.a, ph: D.ph, n: D.n, r: D.r, sp: K.sp }))[0] : null;
}
function kgRet() {   // retrospecto do confronto, só com os jogos deste save
  if (!fkOn('kl')) return ''; const K = G.kl, n = kgPar(); if (!n) return ''; const l = (K.past || []).filter(p => (p[3] === n.h && p[4] === n.a) || (p[3] === n.a && p[4] === n.h)); if (!l.length) return '';
  const w = t => l.filter(p => (p[7] ? (p[7][0] > p[7][1] ? p[3] : p[4]) : p[5] > p[6] ? p[3] : p[4]) === t).length, d = kgDt(n.r);
  return kgBox('kg-rt', `${kgLk(n.sp, 50)}<div class="mn">${kgImg(n.h, 1)}${kgImg(n.a, 1, 'r')}</div>${kgTi('Retrospecto', kgNm(n.h) + ' x ' + kgNm(n.a))}<p class="wn"><span>${atPl(w(n.h), 'vitória')}</span><span>${atPl(w(n.a), 'vitória')}</span></p><div class="g">${l.slice(-4).map(p => `<div><p class="kg-lb">${kgPh(p[1], p[2])}, ${kgEd(p[1], p[0])}</p>${kgRow({ h: p[3], a: p[4], hg: p[5], ag: p[6], pen: p[7] })}</div>`).join('')}</div><p class="kg-dd">${kgDm(d)}</p><p class="kg-lb">${n.ph === 'rd' ? 'Jornada ' + n.n : KL_PH[n.ph]}, ${kgEd(n.sp)}</p>`, { tk: n.sp });
}
function kgTrj() {   // a campanha do time, jogo a jogo
  if (!kgOn()) return ''; const K = G.kl, t = kgTeam(), l = (K.past || []).filter(p => p[0] === G.year && p[1] === K.sp && (p[3] === t || p[4] === t)), n = klNext(K, t); if (!l.length) return ''; const dz = (K.fix || []).map(r => { const m = r.find(x => x[0] === t || x[1] === t); return !!(m && m[2]); });
  return kgBox('kg-tj', `<div class="tp">${kgLk(K.sp, 46, 1)}</div><div class="mn">${kgImg(t, 1)}</div><div class="r">${kgTi(kgNm(t), kgEd(K.sp))}${l.slice(-8).map(p => `<p class="kg-lb">${typeof p[2] === 'number' && dz[p[2] - 1] ? 'Jogo Desafio' : kgPh(p[1], p[2])}</p>${kgRow({ h: p[3], a: p[4], hg: p[5], ag: p[6], pen: p[7] })}`).join('')}${n && n.a != null ? `<p class="kg-ar" aria-hidden="true">↓</p><p class="kg-lb">${n.ph === 'rd' ? 'Jornada ' + n.n : KL_PH[n.ph]}, ${gsDate(kgDt(n.r))}</p>${kgRow({ h: n.h, a: n.a })}` : ''}</div>`, { st: 'tr', tk: K.sp });
}
function kgAco() {   // o que aconteceu com o time: as duas últimas edições encerradas
  const K = G.kl, h = K.hist.filter(x => x.ps).slice(-2); if (h.length < 2) return ''; const t = klCmd() >= 0 ? klCmd() : KLC.findIndex(c => c[0] === h[0].champ), N = { C: 'Campeão', V: 'Vice-campeão', S: 'Parou na semifinal', Q: 'Eliminado nas quartas', G: 'Fora dos playoffs' };
  return kgBox('kg-ac', `${kgLk(h[1].sp - 1, 54)}<h2 class="kg-ti s">O que aconteceu com ${kgNm(t)}?</h2><div class="g">${h.map(x => { const q = x.ps[t], ok = 'CV'.includes(q); return `<div class="${ok ? '' : 'x'}">${kgImg(t, ok ? 2 : 1)}${klCr(t, 54)}<h3>${kgEd(x.sp - 1, x.y)}</h3><p>${N[q]}</p><i>${ok ? '✓' : '✕'}</i></div>`; }).join('')}</div>`, { tk: h[1].sp - 1 });
}
const kgTop = (f, t, n) => { let l = G.kl.pl.filter(p => p[f] > 0); if (t != null) l = l.filter(p => p.c === t); return l.sort((a, b) => b[f] - a[f] || b.o - a.o).slice(0, n); };
function kgResu() {   // resumão do time na edição
  if (!kgOn()) return ''; const K = G.kl, t = kgTeam(), l = kgAll().filter(m => m.h === t || m.a === t), gp = l.reduce((s, m) => s + (m.h === t ? m.hg : m.ag), 0), a = kgTop('g', t, 1)[0], b = kgTop('as', t, 1)[0], d = kgTop('df', t, 1)[0], p = (K.pp || {})[t]; if (!l.length) return '';
  const it = (h, n, v) => `<h3>${h}</h3><div>${klCr(t, 34)}<p><small>${nwe(n)}</small><b>${v}</b></p></div>`;
  return kgBox('kg-re', `<div class="tp">${kgLk(K.sp, 50, 1)}</div><div class="mn">${kgImg(t, 1)}</div><div class="r">${klCr(t, 58)}${kgTi('Resumão', kgNm(t))}<p class="nu">${atPl(l.length, 'jogo')}${kgCr(9)}${atPl(gp, 'gol')}${kgCr(9)}${(gp / l.length).toFixed(2).replace('.', ',')} por jogo</p>${a ? it('Artilheiro', a.n, atPl(a.g, 'gol')) : ''}${b ? it('Assistente', b.n, atPl(b.as, 'assistência')) : ''}${d ? it('Paredão', d.n, atPl(d.df, 'defesa')) : ''}${p ? it('Pênaltis presidente', KLC[t][5].split(/, | e /)[0], p[0] + '/' + p[1]) : ''}</div>`, { st: 'tr' });
}
function kgAtq() {   // melhores ataques: pódio 2, 1, 3
  if (!kgOn()) return ''; const K = G.kl, o = KLC.map(() => 0); kgAll().forEach(m => { o[m.h] += m.hg; o[m.a] += m.ag; }); const l = KLC.map((c, i) => i).sort((a, b) => o[b] - o[a]).slice(0, 3);
  return kgBox('kg-at', `${kgLk(K.sp, 50)}${kgTi('Melhores ataques', kgEd(K.sp), 'i')}<div class="g">${[1, 0, 2].map(j => { const i = l[j]; return `<div class="p${j}${kgMe(i)}" style="--c:${KG_BC[i][0]}"><div>${kgImg(i, 2)}</div>${klCr(i, 56)}<b>${o[i]}</b><small>gols</small><em>${j + 1}º</em></div>`; }).join('')}</div>`);
}
function kgLis(f, t, sub, n) {   // artilheiros, garçons e paredões
  if (!kgOn()) return ''; const l = kgTop(f, null, n || 7); if (l.length < 3) return ''; const K = G.kl;
  return kgBox('kg-ls', `<div class="mn" style="--c:${KG_BC[l[0].c][0]}">${kgImg(l[0].c, f === 'g' ? 2 : 1)}</div><div class="r">${kgLk(K.sp, 50)}<h2 class="kg-ti">${t}</h2><p class="su">${sub}, ${kgEd(K.sp)}</p>${l.map(p => kgBar(p.c, p.n, p[f])).join('')}</div>`);
}
function kgPre() {   // ranking de pênaltis dos presidentes
  if (!kgOn()) return ''; const K = G.kl, P = K.pp || {}, l = Object.keys(P).map(Number).sort((a, b) => P[b][0] - P[a][0] || P[a][1] - P[b][1]).slice(0, 5); if (l.length < 5) return '';
  return kgBox('kg-pr', `${kgEm(50)}${kgTi('Pênaltis dos presidentes', kgEd(K.sp), 's')}<div class="g">${l.map((i, j) => `<div class="${kgMe(i)}" style="--c:${KG_BC[i][0]}">${j ? '' : kgCr(16)}<span>${klCr(i, 54)}</span><b>${kgNm(i)}</b><em>${P[i][0]}/${P[i][1]}</em><small>${nwe(KLC[i][5].split(/, | e /)[0])}</small></div>`).join('')}</div>`);
}
function kgSet() {   // 7 ideal: o da edição, quando ela termina; antes, o da última jornada
  const K = G.kl, M = pmS(), a = K.champ != null && M.now['kl' + (K.sp + 1)], rd = M.rd.kl; let L, s;
  if (a && a.xi && a.xi.length === 7) { L = a.xi; s = kgEd(K.sp); } else if (rd && rd.length) { L = pmRoundXI('kl', rd[rd.length - 1]); s = rd[rd.length - 1][0]; } if (!L || L.length < 7) return '';
  const rows = [L.slice(3, 7), L.slice(1, 3), L.slice(0, 1)];
  return kgBox('kg-st7', `<div class="kg-t2">${kgLk(K.sp, 46, 1)}<div>${kgTi('7 ideal', s)}</div></div><div class="pt"><svg viewBox="0 0 340 330" preserveAspectRatio="none" aria-hidden="true"><path d="M62 4H278L336 326H4z" fill="#232326"/><g fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.500"><path d="M62 4H278L336 326H4zM36 150H304M120 4l-5 34H225l-5-34M100 326l8-54H232l8 54"/><ellipse cx="170" cy="150" rx="46" ry="26"/></g></svg>${rows.map(r => `<div class="w">${r.map(p => `<div class="${kgMe(p.club)}"><span style="background:linear-gradient(160deg,${KG_BC[p.club][0]},#17171a 78%)">${kgImg(p.club)}<i>${klCr(p.club, 24)}</i></span><b>${nwe(p.name)}</b><small>${p.nt ? p.nt.toFixed(1).replace('.', ',') : ''}</small></div>`).join('')}</div>`).join('')}</div>`, { tk: K.sp });
}
function kgGal() {   // campeões deste save
  const h = G.kl.hist.slice(-9).reverse(); if (!h.length) return ''; const n = {}; G.kl.hist.forEach(x => { n[x.champ] = (n[x.champ] || 0) + 1; }); const t = Object.keys(n).sort((a, b) => n[b] - n[a])[0], id = c => KLC.findIndex(x => x[0] === c);
  return kgBox('kg-gl', `<div class="kg-t2"><img src="taca-kings.svg" alt="Taça da Kings League"><div>${kgTi('Campeões', 'Neste save')}</div></div>${h.map(x => { const i = id(x.champ); return `<div class="r${kgMe(i)}"><span>${kgEd(x.sp - 1, x.y)}</span>${i < 0 ? '' : klCr(i, 30)}<b>${i < 0 ? nwe(x.champ) : kgNm(i)}</b></div>`; }).join('')}${n[t] > 1 && id(t) >= 0 ? `<p class="kg-nt">Maior campeão: ${kgNm(id(t))}, ${n[t]} títulos</p>` : ''}`);
}
// ordem da aba Artes: o dia de jogos, a tabela, os playoffs, o time, os números e os campeões
const AT_KG = [['mat', 'Matchday', kgMat], ['cam', 'Campeão', () => G.kl.champ != null ? kgCamp() : ''], ['tab', 'Classificação', kgTab], ['res', 'Resultados', kgRes], ['pla', 'Fim de jogo', kgPla], ['brk', 'Chaveamento', kgBrk], ['jor', 'Jornal', kgJor], ['ff', 'Final Four', kgFF], ['ret', 'Retrospecto', kgRet], ['trj', 'Campanha', kgTrj], ['resu', 'Resumão', kgResu], ['aco', 'O que aconteceu', kgAco],
  ['set', '7 ideal', kgSet], ['art', 'Artilheiros', () => kgLis('g', 'Artilheiros', 'Gols')], ['gar', 'Garçons', () => kgLis('as', 'Garçons', 'Assistências')], ['par', 'Paredões', () => kgLis('df', 'Paredões', 'Defesas')], ['atq', 'Ataques', kgAtq], ['pre', 'Presidentes', kgPre], ['gal', 'Campeões', kgGal]];
function kgArt() {
  if (!fkOn('kl') || !G.kl.fix.length) return panel('Artes', '👑', '<span class="mu">Aparecem quando a temporada da Kings League começar, em março.</span>');
  const L = AT_KG.map(([id, l, f]) => { let h = ''; try { h = f(); } catch (e) { NWERR.push('arte kings ' + id + ': ' + e.message); } return h ? { id, l, h } : null; }).filter(Boolean); if (!L.length) return '';
  if (pcWide()) return `<div class="atall">${L.map(x => x.h).join('')}</div>`;
  const c = L.find(x => x.id === ui().sub.at) || L[0]; return subs(L.map(x => [x.id, x.l]), c.id, 'at') + c.h;
}

// ===================== logo do jogo =====================
if (OF_LIB) OFC['c:kl'] = _ofu['c:kl'] = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><g transform="translate(5.7 1) scale(.3167)"><path d="${KG_EM}" fill="#F3B63A"/><path d="${KG_FC}" fill="#151515" fill-rule="evenodd"/></g></svg>`);   // vai no lugar do desenho simples de LGO.kl

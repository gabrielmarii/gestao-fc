/* Gestão FC: identidade da UEFA Champions League (chave 'ucl') e o cartaz da Bola de Ouro.
   Marca, cartaz do próximo jogo e as artes próprias da fase de liga, do mata-mata e da história do save. O fundo e as cores ficam em arOf (arte.js).
   Letra dos títulos: Anton (SIL Open Font License 1.1) estreitada, só com maiúsculas, em fonte-champions.woff2. Bola de Ouro: Gilda Display (mesma licença), em fonte-ouro.woff2. */
'use strict';
// ===================== marca =====================
const UCL_BOLA = 'M102.5 197.8C102.1 197.5 102.2 197.4 105.2 196.4C108.0 195.4 112.6 193.3 114.3 192.2C115.7 191.3 115.7 190.8 114.0 190.0C112.0 188.9 108.3 186.4 105.2 184.1C103.6 183.0 102.2 181.9 102.0 181.8C101.4 181.5 80.7 181.7 80.2 182.0C79.4 182.7 80.5 190.1 81.9 193.8C83.0 196.4 82.8 196.6 80.0 195.5C73.3 193.1 68.1 189.5 61.7 183.0L58.7 179.9L55.8 179.3C44.4 177.0 33.8 172.4 28.8 167.7C27.5 166.6 27.7 166.3 29.4 166.5C33.5 167.1 38.7 166.6 43.8 165.1C48.0 163.9 47.9 164.0 45.7 160.0C43.0 154.9 41.2 151.3 38.6 145.5C35.6 138.9 36.5 140.0 31.0 136.2C28.4 134.5 24.7 131.8 22.6 130.3C20.4 128.6 18.6 127.5 18.4 127.5C17.5 127.7 13.9 135.4 12.4 140.5C11.3 144.1 11.0 144.1 9.6 139.8C7.7 133.9 6.9 128.8 6.7 121.2L6.6 115.7L4.9 113.4C3.0 110.8 0.8 106.5 0.6 105.1L0.4 104.2L1.5 103.2C2.1 102.6 4.0 101.5 5.8 100.6C9.8 98.7 9.6 98.8 10.8 95.5C12.8 89.5 15.0 84.4 18.8 77.3L19.6 75.9L17.0 70.9C15.5 68.2 14.0 65.5 13.8 65.0C13.0 63.5 12.5 63.7 10.8 65.8C8.8 68.4 4.8 74.5 3.6 76.7C1.6 80.6 1.6 78.1 3.8 70.5C8.7 53.1 18.7 37.2 33.4 23.8C37.1 20.5 38.0 20.1 36.3 22.7C33.7 26.5 28.7 35.9 28.7 36.9C28.7 37.6 29.2 37.6 32.1 37.0C33.6 36.7 36.1 36.3 37.7 36.0C39.4 35.8 41.0 35.5 41.3 35.5C41.7 35.4 43.8 33.5 46.2 31.2C50.8 26.7 54.4 23.5 57.8 20.9C63.8 16.4 63.7 17.2 59.0 11.3C58.1 10.2 57.2 9.1 57.1 9.0C56.0 7.5 66.8 6.2 77.5 6.5L83.0 6.6L87.0 5.3C96.0 2.3 104.3 0.9 113.9 0.6C120.1 0.4 121.0 0.7 117.7 1.9C114.4 3.0 106.9 7.4 104.9 9.3C103.8 10.2 104.2 10.5 108.7 11.8C114.5 13.5 118.0 14.7 123.0 16.7C126.7 18.3 128.2 18.7 131.0 19.3C139.7 21.0 149.4 24.1 156.8 27.5L158.9 28.5L159.3 28.2C160.0 27.5 160.4 25.3 160.6 22.0C160.7 18.2 160.8 18.1 163.0 20.5C166.4 24.2 170.5 29.9 173.4 35.3L175.2 38.7L178.3 41.5C184.6 47.2 190.5 54.8 194.0 61.9C195.0 64.1 195.0 64.4 193.6 63.6C190.7 61.9 184.0 59.5 183.0 59.8C182.5 60.0 182.5 60.5 183.1 63.6C184.4 70.5 185.2 76.9 185.6 85.1C185.8 87.9 186.0 91.2 186.2 92.4C186.6 96.1 187.3 105.5 187.6 110.5C187.8 113.7 188.0 115.3 188.2 115.6C189.0 116.4 194.8 112.7 198.1 109.3C200.8 106.6 200.8 106.7 199.5 111.7C197.4 119.8 194.4 126.4 189.2 133.8L187.7 136.1L187.4 138.3C186.6 143.9 185.1 149.5 183.3 153.9C181.8 157.4 181.5 157.6 180.1 155.7C179.1 154.3 175.2 150.6 174.2 150.1L173.5 149.7L172.8 150.2C164.1 155.6 151.4 161.4 148.0 161.4C147.0 161.4 146.8 162.2 146.8 167.4C146.8 171.0 146.7 173.1 146.3 175.6L145.8 178.8L146.2 179.1C147.6 180.1 160.1 175.8 167.2 171.9C169.3 170.8 169.0 171.6 166.4 173.8C150.4 187.3 130.3 195.8 110.3 197.5C105.2 197.9 102.9 198.0 102.5 197.8zM127.9 181.7C130.0 181.1 138.7 171.7 144.2 164.1C145.1 162.8 146.7 160.6 147.8 159.3C150.2 156.0 155.6 147.9 157.9 144.1C160.1 140.5 160.1 140.8 157.1 138.4C151.2 133.6 144.9 127.7 141.5 123.8C139.2 121.2 139.0 121.0 135.9 120.3C130.3 119.0 116.2 115.5 110.2 113.9C103.1 112.0 101.9 111.8 100.9 112.6C99.9 113.4 95.8 120.4 86.7 136.6C84.7 140.1 84.8 139.7 83.3 147.8C81.3 158.2 80.7 161.4 80.3 165.1L79.9 168.6L80.3 169.4C81.2 171.5 99.5 180.3 104.4 181.1C109.1 181.8 125.9 182.3 127.9 181.7zM62.7 156.3C68.6 152.7 81.1 142.4 82.7 139.9L83.2 139.1L82.4 135.2C80.5 125.2 79.1 115.4 78.5 108.5C78.1 104.4 78.2 104.5 73.2 102.8C63.2 99.5 55.9 96.9 51.7 95.1C49.9 94.4 48.8 94.0 48.5 94.1C47.1 94.5 36.4 103.8 32.4 108.2C27.1 114.0 26.8 114.4 27.2 115.9C28.8 121.7 32.2 130.7 35.0 136.0L36.5 138.9L38.9 141.1C43.5 145.2 50.9 151.0 56.8 155.2C60.1 157.6 60.5 157.6 62.7 156.3zM165.6 121.0C167.9 120.9 170.2 120.6 170.5 120.5C171.6 120.0 177.4 107.6 182.1 95.8C183.1 93.1 184.1 90.6 184.3 90.2C185.0 88.5 183.9 85.6 180.5 80.0C180.1 79.3 179.1 77.7 178.3 76.4C172.8 66.8 166.9 58.4 165.7 58.4C162.5 58.4 148.8 60.6 140.0 62.5C136.8 63.2 130.5 70.5 116.9 89.1C114.3 92.7 114.2 92.4 120.9 100.0C131.3 111.7 139.5 119.6 141.5 119.8C150.6 121.1 157.9 121.5 165.6 121.0zM28.3 94.6C34.2 93.6 39.0 93.0 46.3 92.4C48.3 92.2 49.1 92.0 51.4 91.0C56.4 88.8 58.3 88.1 72.9 82.4C78.1 80.3 77.7 81.0 78.3 72.4C78.6 69.1 78.9 65.6 79.0 64.5C79.6 59.4 80.3 55.3 81.0 52.0C81.4 50.0 81.8 47.9 81.8 47.4L82.0 46.4L80.3 44.3C77.0 40.2 73.1 34.9 71.0 31.5C67.7 26.3 68.1 26.5 62.4 28.2C46.3 33.3 42.6 35.2 32.6 43.8C23.1 51.9 23.6 51.2 22.3 57.8C20.1 69.0 20.1 76.9 22.0 91.0C22.3 92.9 22.5 94.4 22.5 94.5C22.5 95.4 23.3 95.4 28.3 94.6zM104.8 71.0C117.9 66.8 123.0 65.3 129.5 63.6C132.1 62.9 134.9 62.2 135.5 62.0L136.8 61.6L139.8 58.5C146.0 51.9 152.2 44.0 152.6 42.2C152.7 41.7 152.4 41.2 150.7 39.4C144.1 32.5 135.7 25.3 128.5 20.4L127.1 19.4L124.0 19.3C116.1 19.1 95.6 20.7 93.7 21.7C91.4 22.9 85.7 36.7 84.1 44.9L83.8 46.6L84.5 47.9C84.9 48.7 85.7 50.2 86.4 51.3C87.0 52.4 88.3 54.7 89.2 56.3C93.2 63.3 98.4 71.2 99.4 71.8C100.4 72.4 100.3 72.4 104.8 71.0z';
const uclBola = s => `<svg class="uc-bl" width="${s}" height="${s}" viewBox="0 0 200 200" aria-hidden="true"><path fill="#fff" d="${ofOn() ? UCL_BOLA : arStar(100, 104, 96)}"/></svg>`;   // sem os logos oficiais ligados, uma estrela
let uclN = 0;
function uclDomo() {   // a estrela dentro da bola, no rodapé dos cartazes
  const i = 'uc' + (++uclN), fin = 'M640 38L750 90 955 120 825 156 930 285 685 202 450 285 520 154 347 118 560 90z', ch = [0, 1, 2, 3, 4].map(q => `<path d="M${318 + q * 48} ${150 + q * 3}q${-26 + q * 2} 42 0 ${84 - q * 6}"/>`).join('');
  return `<svg class="uc-dm" viewBox="40 0 1200 285" aria-hidden="true"><defs><linearGradient id="${i}a" x1="0" x2="1"><stop stop-color="#2b48ff" stop-opacity="0"/><stop offset=".25" stop-color="#3f7bff"/><stop offset=".5" stop-color="#e4f6ff"/><stop offset=".75" stop-color="#3f7bff"/><stop offset="1" stop-color="#2b48ff" stop-opacity="0"/></linearGradient><linearGradient id="${i}b" x1="0" x2="1"><stop stop-color="#37e6ff"/><stop offset=".35" stop-color="#58b7ff"/><stop offset=".6" stop-color="#ff9a5e"/><stop offset=".8" stop-color="#37e6ff"/><stop offset="1" stop-color="#7a5cff"/></linearGradient><linearGradient id="${i}c" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#22b8ff"/><stop offset=".32" stop-color="#0a2bf0"/><stop offset="1" stop-color="#0716c4"/></linearGradient></defs>
    <path d="M45 285C180 95 400 12 640 12S1100 95 1235 285z" fill="#0310a6"/><path d="M45 285C180 95 400 12 640 12S1100 95 1235 285" fill="none" stroke="url(#${i}a)" stroke-width="7"/>
    <g id="${i}g"><path d="M345 122L520 156 462 268H262L205 188 240 150z" fill="#0b2dff"/><g fill="none" stroke="#a9dcff" stroke-width="5" stroke-linecap="round">${ch}</g><path d="M120 285Q190 150 347 118" fill="none" stroke="url(#${i}b)" stroke-width="4"/></g><use href="#${i}g" transform="matrix(-1 0 0 1 1284 0)"/>
    <path d="${fin}" fill="url(#${i}c)" stroke="url(#${i}b)" stroke-width="5" stroke-linejoin="round"/></svg>`;
}
const uclHr = ev => hourOf(ev).replace('h', ':');
const UCL_CN = { ucl: 'Champions', uel: 'Europa League', uecl: 'Conference League' };   // estas artes valem para as três copas da UEFA (europa.js, conference.js): k é a competição
const uclMk = (k, s) => k === 'uel' ? uelMk(s) : k === 'uecl' ? uecMk(s) : uclBola(s);
const uclNome = (k = 'ucl') => COMPS[k].n + ' ' + syr(k);
const uclHead = (nm, t, sub) => `<div class="arh uc-h">${uclBola(nm ? 46 : 38)}<h2>${nwe(t)}</h2>${sub ? `<p>${nwe(String(sub).replace(/^UEFA Champions League( •)? /, nm ? '$&' : ''))}</p>` : ''}</div>`;
// cartaz com o título em pé na lateral: a é a parte azul-clara, t a branca
const uclLado = (k, cls, a, t, h) => atBox(k, 'uc-v ' + (cls || ''), `<div class="uc-l">${uclMk(k, 42)}<h2>${a ? `<i>${nwe(a)}</i> ` : ''}${nwe(t)}</h2></div><div class="uc-b">${h}</div>`);
const uclCab = (k, t, sub) => `<div class="uc-c">${uclMk(k, 34)}<h2>${t}</h2>${sub ? `<p>${nwe(sub)}</p>` : ''}</div>`;
const UCL_NM = { 'Bayern de Munique': 'Bayern', 'Atlético de Madrid': 'Atlético', 'Borussia Mönchengladbach': 'M’gladbach', 'Paris Saint-Germain': 'Paris', 'Eintracht Frankfurt': 'Frankfurt', 'Bayer Leverkusen': 'Leverkusen', 'Nottingham Forest': 'Nottingham' };
const uclNm = id => { const n = tn(id); return UCL_NM[n] || n.replace(/^Manchester /, 'Man ').replace(/^Borussia /, 'B. '); };
const uclCx = (id, s) => `<span class="uc-x">${atC(id, s)}</span>`;   // escudo na caixa azul
const _uclM = {};
function uclMan(club, full, cor) {   // silhueta com a camisa do clube: busto, ou de corpo inteiro (2 = comemorando). Um tom só no corpo, porque o jogo não sabe como é cada jogador
  const key = club + '|' + (full || 0) + (cor || ''); if (_uclM[key] !== undefined) return _uclM[key]; let u = '';
  try { const cv = document.createElement('canvas'), W = full ? 260 : 150, H = full ? 520 : 150, t = T(club), K = pchKits(t, t)[0]; cor = cor || '#9db2ff'; cv.width = W; cv.height = H; dzMan(cv.getContext('2d'), W / 2, full ? H - 14 : H * 2.72, full ? 460 : 400, { a: K[0], b: K[1], sk: cor, hr: cor, n: 0, up: full === 2 ? .8 : 0 }); u = cv.toDataURL(); } catch (e) { }
  return (_uclM[key] = u);
}
const uclCor = k => k === 'uel' ? '#8f8f97' : k === 'uecl' ? '#7d978a' : '';   // cor da silhueta
const uclBust = (club, k) => { const u = uclMan(club, 0, uclCor(k)); return u ? `<img src="${u}" alt="">` : ''; };

const UCL_N = { GL: 1, LD: 2, ZG: 4, LE: 6, VL: 5, MC: 8, MD: 10, ME: 10, AD: 7, CA: 9, AE: 11 };
function uclCamisa(club, p, cls) {   // camisa vista de costas, com o nome e o número tradicional da posição
  const t = T(club), K = pchKits(t, t)[0], i = 'uk' + (++uclN), n = uclPt(p.name), fz = Math.min(30, 250 / Math.max(6, n.length));
  return `<svg class="${cls}" viewBox="0 0 240 262" role="img" aria-label="${nwe(n)}"><defs><linearGradient id="${i}" x1="0" x2="1"><stop stop-color="#000" stop-opacity=".34"/><stop offset=".28" stop-color="#fff" stop-opacity=".12"/><stop offset=".62" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient><path id="${i}p" d="M80 20Q120 38 160 20L204 42 236 104 197 124 184 98Q180 180 187 250 120 263 53 250 60 180 56 98L43 124 4 104 36 42z"/></defs><use href="#${i}p" fill="${K[0]}"/><path d="M80 20Q120 38 160 20L153 12Q120 26 87 12z" fill="${K[1]}"/><path d="M4 104l39 20 4-8L8 95zM236 104l-39 20-4-8 39-21z" fill="${K[1]}"/><use href="#${i}p" fill="url(#${i})"/><g fill="${K[1]}" text-anchor="middle" font-family="Noite,Arial Narrow,sans-serif"><text x="120" y="82" font-size="${fz.toFixed(1)}">${nwe(n.toUpperCase())}</text><text x="120" y="204" font-size="112">${UCL_N[p.pos] || 10}</text></g></svg>`;
}

// ===================== cartaz do próximo jogo =====================
function uclNext(nm, ev, o) {   // o: { fin, ph, leg, l: placar da ida [mandante, visitante], loc, st, tag, sub }
  const sd = (id, i) => { const t = T(id); return `<div class="art">${uclCx(id, 74)}<b>${nwe(uclNm(id))}</b>${o.l ? `<small class="ag">${o.l[i]} na ida</small>` : o.sub(t)}</div>`; };
  return arBox('ucl', 'uc-n' + (o.fin ? ' arfin' : ''), `${uclHead(1, o.ph, [uclNome(), o.leg].filter(Boolean).join(' • '))}<div class="arm">${sd(nm.h, 0)}<div class="uc-t"><small>${pauWd(ev.date, 1)}</small><b>${uclHr(ev)}</b><small>${gsDate(ev.date)}</small></div>${sd(nm.a, 1)}</div>${o.tag ? `<div class="uc-g">${nwe(o.tag)}</div>` : ''}${o.st ? `<p class="ars">${nwe(o.st)}</p>` : ''}<div class="uc-d">${uclDomo()}${o.fin ? `<div class="arc">${arCupSvg('ucl', 150)}</div>` : ''}<p>${nwe(o.loc)}</p></div>`);
}

// ===================== dados =====================
const uclC = (k = 'ucl') => { const C = getC(k); return C && C.lp ? C : null; };
function uclLg(k = 'ucl') { const C = uclC(k); return C ? { C, n: C.res.length, tot: C.fix.length } : null; }
const uclEv = (md, k = 'ucl') => G.cal.find(e => e.type === 'x' && e.k === k && e.phase === 'g' && e.md === md);
// todos os jogos da edição, em ordem: { h, a, hg, ag, gs: gols, nm: rodada ou fase, pen }
function uclJogos(C) {
  const o = []; if (!C) return o; C.res.forEach((r, i) => (r || []).forEach(m => o.push({ h: m.h, a: m.a, hg: m.hg, ag: m.ag, gs: m.gs, nm: 'Rodada ' + (i + 1) })));
  C.hist.map(x => ({ nm: x.name.split(' • ')[0], ties: x.ties })).concat(!C.champ && typeof C.stage === 'number' && C.ties.length ? [{ nm: C.ko[C.stage], ties: C.ties }] : []).forEach(f => {
    f.ties.forEach(t => { if (t.l1) o.push({ h: t.h, a: t.a, hg: t.l1[0], ag: t.l1[1], gs: t.g1, nm: f.nm }); }); f.ties.forEach(t => { if (t.l2) o.push({ h: t.a, a: t.h, hg: t.l2[1], ag: t.l2[0], gs: t.g2, nm: f.nm, pen: t.pen && [t.pen[1], t.pen[0]] }); else if (!t.l1 && t.w != null) o.push({ h: t.h, a: t.a, hg: t.hg, ag: t.ag, gs: t.gs, nm: f.nm, pen: t.pen }); });
  }); return o;
}
function uclVira(m) {   // virada: o pior placar parcial de quem saiu perdendo e não perdeu; null se não houve
  if (!m.gs || !m.gs.length) return null; let h = 0, a = 0, b = null; const f = m.hg - m.ag;
  m.gs.slice().sort((x, y) => x[2] - y[2]).forEach(g => { if (g[0] === m.h) h++; else a++; const d = a - h; if (d > 0 && (f > 0 || (f === 0 && d > 1)) && (!b || d > b[2])) b = [h, a, d]; if (d < 0 && (f < 0 || (f === 0 && d < -1)) && (!b || -d > b[2])) b = [h, a, -d]; });
  return b;
}
// história do save (G.uch na Champions, G.ueh na Europa League, G.uoh na Conference League): p = { id: [nome, jogos, gols, [clubes], idade no último gol] }, m = [[temporada, mandante, visitante, gols, gols, fase, parcial]], z = 1 quando a edição atual já entrou
const UCL_HK = { ucl: 'uch', uel: 'ueh', uecl: 'uoh' }, uclH = (k = 'ucl') => G[UCL_HK[k]] || (G[UCL_HK[k]] = { p: {}, m: [], z: 0 });
function uclVivos(k = 'ucl') {   // jogos e gols de cada jogador na edição atual
  const S = pmS().s[k] || {}, g = (G.sc || {})[k] || {}, o = {}, put = (id, p, j, c) => { o[id] = [p.name, j, g[id] || 0, [c]].concat(g[id] ? [p.age] : []); };
  Object.keys(S).forEach(id => { const p = P(+id); if (p) put(id, p, S[id][0], S[id][5]); }); Object.keys(g).forEach(id => { const p = P(+id); if (!o[id] && p) put(id, p, g[id] ? 1 : 0, p.club); }); return o;
}
function uclSoma(A0, B0) { const o = {}; Object.keys(A0).forEach(id => { o[id] = A0[id].slice(); }); Object.keys(B0).forEach(id => { const x = B0[id], q = o[id]; if (!q || q[0] !== x[0]) { o[id] = x.slice(); return; } const ag = Math.max(q[4] || 0, x[4] || 0); o[id] = [x[0], q[1] + x[1], q[2] + x[2], q[3].filter(c => !x[3].includes(c)).concat(x[3])].concat(ag ? [ag] : []); }); return o; }
const uclTodos = (k = 'ucl') => { const H = uclH(k); return H.z ? H.p : uclSoma(H.p, uclVivos(k)); };
const uclMini = (m, y) => { const v = uclVira(m); return [y, m.h, m.a, m.hg, m.ag, m.nm].concat(v ? [[v[0], v[1]]] : []); };
const uclPassado = (k = 'ucl') => { const H = uclH(k); return H.z ? H.m : H.m.concat(uclJogos(getC(k)).map(m => uclMini(m, syr(k)))); };
function uclFecha(k = 'ucl') {   // fim da edição: guarda jogadores e jogos. Quem parou de jogar só fica se estiver entre os maiores
  const H = uclH(k); if (H.z) return; H.m = uclPassado(k).slice(-2300); H.p = uclTodos(k); H.z = 1;
  const ids = Object.keys(H.p), top = new Set([1, 2, 4].flatMap(i => ids.slice().sort((a, b) => (H.p[b][i] || 0) - (H.p[a][i] || 0)).slice(0, i > 2 ? 20 : 60))); ids.forEach(id => { const p = P(+id); if (!top.has(id) && !(p && p.club)) delete H.p[id]; });
}
const uclPt = n => pmLast(n);

// ===================== fase de liga =====================
const uclLg9 = id => uclNm(id).split(' ').some(w => w.length > 8) ? ' z' : '';   // palavra comprida: letra menor, para não quebrar
const uclRow = (h, a, mid, sub, o) => `<div class="uc-r${atMe(h, a)}"><span class="${o === 1 ? 'o' : ''}${uclLg9(h)}">${nwe(uclNm(h))}</span>${atC(h, 22)}<b>${mid}${sub ? `<small>${sub}</small>` : ''}</b>${atC(a, 22)}<span class="${o === 0 ? 'o' : ''}${uclLg9(a)}">${nwe(uclNm(a))}</span></div>`;
const uclMeus = l => l.slice().sort((x, y) => (y.h === G.me || y.a === G.me) - (x.h === G.me || x.a === G.me));
function uclRod(k = 'ucl') {
  const L = uclLg(k); if (!L || L.n >= L.tot) return ''; const ev = uclEv(L.n, k), h = ev ? uclHr(ev) : 'x';
  return uclLado(k, '', 'Rodada ' + (L.n + 1), 'Jogos', `<div class="uc-p">${ev ? `<h3>${pauWd(ev.date, 1)}, ${gsDate(ev.date)}</h3>` : ''}${uclMeus(L.C.fix[L.n].map(m => ({ h: m[0], a: m[1] }))).map(m => uclRow(m.h, m.a, h)).join('')}</div>`);
}
function uclRes(k = 'ucl') {
  const L = uclLg(k); if (!L || !L.n) return ''; const r = atRd(L), ev = uclEv(r, k);
  return uclLado(k, '', 'Rodada ' + (r + 1), 'Resultados', `<div class="uc-p">${ev ? `<h3>${pauWd(ev.date, 1)}, ${gsDate(ev.date)}</h3>` : ''}${uclMeus(L.C.res[r] || []).map(m => uclRow(m.h, m.a, `${m.hg}-${m.ag}`)).join('')}</div>`);
}
function uclTab(k = 'ucl') {   // a barrinha à esquerda marca o que já não muda mais
  const L = uclLg(k); if (!L || !L.n) return ''; const C = L.C, l = contGroup(C, 0), n = l.length, st = C.st, mx = id => st[id].p + 3 * Math.max(0, L.tot - st[id].j), end = C.stage !== 'g', N = [8, 24], use = {};
  const mk = (id, i) => { let c = ''; if (end) c = i < N[0] ? 'g' : i < N[1] ? 'b' : 'r'; else if (l.filter(x => x !== id && mx(x) >= st[id].p).length < N[0]) c = 'g'; else if (l.filter(x => st[x].p > mx(id)).length >= N[1]) c = 'r'; else if (l.filter(x => x !== id && mx(x) >= st[id].p).length < N[1]) c = l.filter(x => st[x].p > mx(id)).length >= N[0] ? 'b' : 'gb'; if (c) use[c] = 1; return c; };
  const rows = l.map((id, i) => { const s = st[id], sg = s.gp - s.gc; return `<div class="${atMe(id)} z${i < N[0] ? 0 : i < N[1] ? 1 : 2}" data-a="club" data-id="${id}"><i class="${mk(id, i)}">${i + 1}</i>${atC(id, 17)}<u>${nwe(uclNm(id))}</u><span>${s.j}</span><span>${sg > 0 ? '+' : ''}${sg}</span><b>${s.p}</b></div>`; });
  return uclLado(k, 'uc-cl', '', 'Classificação', `<div class="uc-s"><div class="h"><i></i><span></span><u>Após ${atPl(L.n, 'rodada')}</u><span>J</span><span>SG</span><span>Pts</span></div>${rows.join('')}<em style="grid-row:2/span 8">Direto às oitavas</em><em style="grid-row:10/span 16">Playoffs</em>${n > 24 ? `<em style="grid-row:26/span ${n - 24}">Eliminados</em>` : ''}</div>${Object.keys(use).length ? `<div class="uc-lg">${[['g', 'Oitavas garantidas'], ['b', 'Playoffs garantidos'], ['gb', 'Já não cai na fase de liga'], ['r', 'Eliminado']].filter(x => use[x[0]]).map(x => `<span><i class="${x[0]}"></i>${x[1]}</span>`).join('')}</div>` : ''}`);
}

// ===================== o seu último jogo =====================
const uclUlt = (k = 'ucl') => { const l = uclJogos(getC(k)).filter(m => m.h === G.me || m.a === G.me); return l[l.length - 1]; };
function uclGols(l) { const o = {}; l.forEach(g => { (o[g[1]] = o[g[1]] || []).push(g[2] + "'"); }); return Object.keys(o).map(n => `${nwe(uclPt(n))} ${o[n].join(', ')}`).join('<br>'); }
function uclMeu(k = 'ucl') {
  const m = uclUlt(k); if (!m) return ''; const gs = (m.gs || []).slice().sort((a, b) => a[2] - b[2]), my = gs.filter(g => g[0] === G.me), cnt = {}; my.forEach(g => { cnt[g[1]] = (cnt[g[1]] || 0) + 1; }); const hero = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || (arStars(G.me)[0] || {}).name || '', win = (m.h === G.me ? m.hg - m.ag : m.ag - m.hg) > 0;
  return atBox(k, 'uc-rs', `<div class="uc-fr">${uclMk(k, 40)}<div class="uc-led"></div>${hero ? `<img class="uc-hr" src="${uclMan(G.me, win ? 2 : 1, uclCor(k))}" alt=""><p class="uc-hn">${nwe(uclPt(hero))}</p>` : ''}<div class="uc-pl"><h3>${nwe(m.nm)}</h3><div>${uclCx(m.h, 52)}<b>${m.hg}</b><b>${m.ag}</b>${uclCx(m.a, 52)}</div>${m.pen ? `<p>Pênaltis: ${m.pen.join(' x ')}</p>` : ''}</div><div class="atgo"><p>${uclGols(gs.filter(g => g[0] === m.h))}</p><p>${uclGols(gs.filter(g => g[0] === m.a))}</p></div></div>`);
}
function uclComo(k = 'ucl') {   // os gols na linha do tempo, de baixo para cima
  const m = uclUlt(k); if (!m || !m.gs || !m.gs.length) return ''; const H = 400, y0 = t => { t = Math.min(90, Math.max(0, t)); return t > 45 ? 186 - (t - 45) / 45 * 172 : 386 - t / 45 * 172; };
  const side = (id, s) => { const l = m.gs.filter(g => g[0] === id).sort((a, b) => b[2] - a[2]).map(g => ({ g, y: y0(g[2]), p: y0(g[2]) })), gap = Math.min(47, (H - 40) / Math.max(1, l.length)); l.forEach((x, i) => { x.p = Math.max(x.p, i ? l[i - 1].p + gap : 22); }); for (let i = l.length - 1, lim = H - 22; i >= 0; i--) { l[i].p = Math.min(l[i].p, lim); lim = l[i].p - gap; } return `<div class="s${s}"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${l.map(x => s ? `M0 ${x.y}L42 ${x.p}` : `M100 ${x.y}L58 ${x.p}`).join('')}" fill="none" stroke="currentColor" stroke-width="2.500" vector-effect="non-scaling-stroke"/></svg>${l.map(x => `<div style="top:${x.p.toFixed(0)}px"><span>${uclBust(id, k)}</span><p>${nwe(uclPt(x.g[1]))}<i>${x.g[2]}'</i></p></div>`).join('')}</div>`; };
  return atBox(k, 'uc-cm', `<div class="uc-pt"><b>${nwe(uclNm(m.h))}</b>${atC(m.h, 40)}<strong>${m.hg}-${m.ag}</strong>${atC(m.a, 40)}<b>${nwe(uclNm(m.a))}</b></div><h2 class="uc-ti">Como foi</h2><div class="uc-tm" style="height:${H}px">${side(m.h, 0)}<div class="m"><div>${[90, 75, 60, 45].map(x => `<b>${x}</b>`).join('')}</div><div>${[45, 30, 15, 0].map(x => `<b>${x}</b>`).join('')}</div></div>${side(m.a, 1)}</div>`);
}

// ===================== seleção, craque e números =====================
const uclIt = (k = 'ucl') => { const l = pmS().rd[k]; return l && l.length ? l[l.length - 1] : null; };
function uclXI(k = 'ucl') {
  const it = uclIt(k); if (!it) return ''; const X1 = pmRoundXI(k, it), rows = [X1.filter(x => PMF[x.slot] === 'A'), X1.filter(x => PMF[x.slot] === 'M'), ['LE', 'ZG', 'LD'].flatMap(s => X1.filter(x => x.slot === s)), X1.filter(x => x.slot === 'GL')];
  const pl = x => `<div class="${atMe(x.club)}"${pmOpen(k, x)}><span>${atC(x.club, 23)}<i>${uclBust(x.club, k)}</i></span><b>${nwe(uclPt(x.name))}</b><small>${x.nt.toFixed(1).replace('.', ',')}</small></div>`;
  return atBox(k, 'uc-xi', `${uclCab(k, 'Seleção <span>da<br>rodada</span>', it[0].replace(/^Fase de liga$/, uclNome(k)))}<div class="uc-cp"><svg viewBox="0 0 340 440" preserveAspectRatio="none" aria-hidden="true"><g fill="none" style="stroke:var(--cy)" stroke-opacity=".6" stroke-width="1.6"><path d="M52 6H288L336 434H4z"/><path d="M22 262H318"/><ellipse cx="170" cy="262" rx="62" ry="34"/><path d="M108 6L103 58H237L232 6"/></g><path d="M70 434L82 372H258L270 434" fill="none" style="stroke:var(--li,#ff9a6a)" stroke-width="2.400"/></svg>${rows.map(r => `<div class="r">${r.map(pl).join('')}</div>`).join('')}</div>`);
}
function uclCraque(k = 'ucl') {   // os quatro melhores da última rodada; a maior nota leva
  const it = uclIt(k); if (!it) return ''; const l = pmRoundXI(k, it).sort((a, b) => b.nt - a.nt || b.g - a.g).slice(0, 4); if (l.length < 4) return '';
  const c = (x, i) => `<div class="${i ? '' : 'v'}"><span>${uclBust(x.club, k)}${i ? '' : '<em>Vencedor</em>'}</span><p><b>${nwe(uclPt(x.name))}</b> ${nwe(uclNm(x.club))}</p><small>${x.g ? atPl(x.g, 'gol') + ', ' : ''}nota ${x.nt.toFixed(1).replace('.', ',')}</small></div>`;
  return atBox(k, 'uc-in', `<div class="g">${l.slice(0, 2).map(c).join('')}</div><h2 class="uc-ti">${uclMk(k, 34)}Craque <span>da<br>rodada</span></h2><div class="g">${l.slice(2).map((x, i) => c(x, i + 2)).join('')}</div>`);
}
function uclArt(k = 'ucl') {   // colunas: jogos e gols dos oito maiores artilheiros da edição
  const v = uclVivos(k), l = Object.keys(v).filter(id => v[id][2] > 0).sort((a, b) => v[b][2] - v[a][2] || v[a][1] - v[b][1]).slice(0, 8).reverse(); if (l.length < 4) return '';
  const top = Math.max(...l.flatMap(id => [v[id][1], v[id][2]])), stp = Math.max(1, Math.ceil(top / 5)), mx = stp * Math.ceil((top + .5) / stp), bar = (n, c) => `<i class="${c}" style="height:${n / mx * 100}%"><b>${n}</b></i>`;
  return atBox(k, 'uc-ar', `${uclCab(k, 'Artilheiros', uclNome(k))}<div class="uc-gr"><div class="ax">${Array.from({ length: Math.round(mx / stp) + 1 }, (_, i) => `<span style="bottom:${i * stp / mx * 100}%">${i * stp}</span>`).join('')}</div>${l.map(id => `<div>${bar(v[id][1], 'j')}${bar(v[id][2], 'g')}</div>`).join('')}</div><div class="uc-gn">${l.map(id => { const c = v[id][3][0]; return `<div class="${atMe(c)}"><span>${uclBust(c, k)}</span>${atC(c, 16)}<b>${nwe(uclPt(v[id][0]))}</b></div>`; }).join('')}</div><div class="uc-gl"><span><i class="j"></i>Jogos</span><span><i class="g"></i>Gols</span></div>`);
}
const uclPos = (l, f) => l.map(x => { const k = l.findIndex(q => f(q) === f(x)); return k + 1 + (l.filter(q => f(q) === f(x)).length > 1 ? '=' : ''); });
const uclEds = (k = 'ucl') => new Set(uclPassado(k).map(m => m[0])).size;
function uclHArt(k = 'ucl') {
  const v = uclTodos(k), l = Object.keys(v).filter(id => v[id][2] > 0).sort((a, b) => v[b][2] - v[a][2] || v[a][1] - v[b][1]).slice(0, 15); if (l.length < 5) return ''; const ps = uclPos(l, id => v[id][2]);
  return atBox(k, 'uc-ta', `${uclCab(k, 'Maiores artilheiros', `${atPl(uclEds(k), 'edição', 'edições')} neste save`)}<div class="uc-tb"><div class="h"><i></i><span></span><u></u><em>Clubes</em><span>Jogos</span><b>Gols</b></div>${l.map((id, i) => `<div class="${atMe(v[id][3][v[id][3].length - 1])}"><i>${ps[i]}</i><span class="f">${uclBust(v[id][3][v[id][3].length - 1], k)}</span><u>${nwe(v[id][0])}</u><em>${v[id][3].slice(-3).map(c => T(c) ? atC(c, 18) : '').join('')}</em><span>${v[id][1]}</span><b>${v[id][2]}</b></div>`).join('')}</div>`);
}
function uclHJg(k = 'ucl') {
  const v = uclTodos(k), l = Object.keys(v).sort((a, b) => v[b][1] - v[a][1] || v[b][2] - v[a][2]).slice(0, 9); if (l.length < 5 || uclEds(k) < 2) return ''; const last = id => v[id][3][v[id][3].length - 1], hi = l.find(id => last(id) === G.me) || l[0];
  return atBox(k, 'uc-ap', `${uclCab(k, `Mais jogos<br>na ${UCL_CN[k]}`, 'Neste save')}<div class="w"><img src="${uclMan(last(hi), 1, uclCor(k))}" alt=""><div class="l">${l.map(id => `<div class="${id === hi ? 'on' : ''}"><em>${v[id][3].slice(-3).map(c => T(c) ? atC(c, 20) : '').join('')}</em><u>${nwe(uclPt(v[id][0]))}</u><b>${v[id][1]}</b></div>`).join('')}</div></div>`);
}
function uclGole(k = 'ucl') {   // as três maiores goleadas da edição
  const l = uclJogos(getC(k)).filter(m => Math.abs(m.hg - m.ag) > 2).sort((x, y) => Math.abs(y.hg - y.ag) - Math.abs(x.hg - x.ag) || y.hg + y.ag - x.hg - x.ag).slice(0, 3); if (l.length < 2) return '';
  return atBox(k, 'uc-go', `${uclCab(k, 'Goleadas', uclNome(k))}${l.map(m => `<div class="r${atMe(m.h, m.a)}">${uclCx(m.h, 46)}<b>${m.hg}-${m.ag}</b>${uclCx(m.a, 46)}<small>${nwe(m.nm)}</small></div>`).join('')}`);
}
function uclViradas(k = 'ucl') {
  const l = uclPassado(k).filter(m => m[6]).sort((x, y) => Math.abs(y[6][0] - y[6][1]) - Math.abs(x[6][0] - x[6][1]) || y[3] + y[4] - x[3] - x[4]).slice(0, 6); if (l.length < 2) return '';
  return atBox(k, 'uc-vi', `${uclCab(k, 'Grandes viradas', 'Quem saiu perdendo e não perdeu, neste save')}${l.map(m => `<div class="r${atMe(m[1], m[2])}"><i>${m[0]}</i>${uclCx(m[1], 25)}${uclCx(m[2], 25)}<b>${m[6].join('-')}</b><svg viewBox="0 0 26 14" width="24" height="13" aria-hidden="true"><path d="M2 1l6 6-6 6M10 1l6 6-6 6M18 1l6 6-6 6" fill="none" style="stroke:var(--cy)" stroke-width="2.400"/></svg><b class="f"><small>Fim</small>${m[3]}-${m[4]}</b></div>`).join('')}`);
}
const UCL_GT = { ENG: 'ingleses', ESP: 'espanhóis', ITA: 'italianos', GER: 'alemães', FRA: 'franceses' };
function uclContra(k = 'ucl') {   // os últimos dez jogos do seu clube contra o país que ele mais enfrentou; sem país repetido, os últimos dez
  const l = uclPassado(k).filter(m => m[1] === G.me || m[2] === G.me).map(m => m[1] === G.me ? { o: m[2], f: m[3], c: m[4] } : { o: m[1], f: m[4], c: m[3] }).filter(x => T(x.o)); if (l.length < 3) return '';
  const n = {}; l.forEach(x => { const g = T(x.o).lg; if (UCL_GT[g]) n[g] = (n[g] || 0) + 1; }); const g = Object.keys(n).sort((a, b) => n[b] - n[a])[0], ok = g && n[g] > 2, q = (ok ? l.filter(x => T(x.o).lg === g) : l).slice(-10);
  return atBox(k, 'uc-co', `${uclCab(k, `${nwe(uclNm(G.me))}${ok ? ` contra<br>clubes ${UCL_GT[g]}` : `<br>na ${UCL_CN[k]}`}`, `Últimos ${q.length} jogos`)}<div class="g">${q.map(x => { const r = x.f > x.c ? 'V' : x.f < x.c ? 'D' : 'E'; return `<div>${atC(x.o, 46)}<p><i class="${r}">${r}</i>${x.f}-${x.c}</p></div>`; }).join('')}</div>`);
}

// ===================== mata-mata e campeões =====================
function uclFase(k = 'ucl') {   // confrontos da fase atual; na semana da final, os da semifinal
  const L = uclC(k) ? atPhs(k).filter(x => x.ties.length > 1) : [], F = L[L.length - 1]; if (!F) return ''; const st = uclC(k).ko.indexOf(F.nm), evs = G.cal.filter(e => e.type === 'x' && e.k === k && e.phase !== 'g' && e.stage === st);
  return uclLado(k, 'uc-f' + (F.ties.length < 5 ? ' uc-gd' : ''), '', F.nm.replace(/ de Final$/, ''), `<div class="uc-p">${evs.length ? `<h3>${evs.length > 1 ? `Ida ${gsDate(evs[0].date)} e volta ${gsDate(evs[1].date)}` : gsDate(evs[0].date)}</h3>` : ''}${uclMeus(F.ties).map(t => { const dn = t.w != null; return uclRow(t.h, t.a, dn ? `${t.hg}-${t.ag}` : t.l1 ? `${t.l1[0]}-${t.l1[1]}` : 'x', dn ? (t.pen ? `pên. ${t.pen.join('-')}` : t.l2 ? `${t.l1.join('-')}, ${t.l2.join('-')}` : '') : t.l1 ? 'ida' : '', dn ? (t.w === t.h ? 0 : 1) : null); }).join('')}</div>`);
}
function uclFinal(k = 'ucl') {
  const C = uclC(k), t = C && atLast(k); if (!t || C.champ) return ''; const ev = G.cal.find(e => e.type === 'x' && e.k === k && e.phase !== 'g' && e.stage === C.ko.length - 1), sd = id => `<div class="art">${uclCx(id, 78)}<b>${nwe(uclNm(id))}</b></div>`;
  return atBox(k, 'uc-n arfin', `${uclHead(1, 'Final', uclNome(k))}<div class="arm">${sd(t.h)}<div class="uc-t">${ev ? `<small>${pauWd(ev.date, 1)}</small><b>${uclHr(ev)}</b><small>${gsDate(ev.date)}</small>` : ''}</div>${sd(t.a)}</div><div class="uc-d">${uclDomo()}<div class="arc">${arCupSvg(k, 190)}</div><p>${nwe(C.venue || '')}</p></div>`);
}
function uclDuelo(k = 'ucl') {   // o próximo jogo em diagonal, com o destaque de cada lado
  const nm = nextUserMatch(true); if (!nm || nm.k !== k || G.mode && G.mode !== 'av') return ''; const s = id => arStars(id)[0], a = s(nm.h), b = s(nm.a); if (!a || !b) return '';
  return atBox(k, 'uc-du', `<div class="t">${uclMk(k, 34)}<h2>${nwe(uclNm(nm.h))}<br><i>vs</i> ${nwe(uclNm(nm.a))}</h2></div>${uclCamisa(nm.a, b, 'a')}${uclCamisa(nm.h, a, 'h')}<div class="e">${atC(nm.h, 58)}${atC(nm.a, 58)}<small>${pauWd(nm.ev.date, 1)}, ${gsDate(nm.ev.date)}, ${uclHr(nm.ev)}</small></div>`);
}
function uclMural() {   // só os campeões deste save; as próximas temporadas ficam à espera
  const h = atHist('ucl').slice(-40), y0 = h.length ? h[h.length - 1].y + 1 : G.year, n = Math.max(20, Math.ceil((h.length + 1) / 5) * 5) - h.length, bl = "url('data:image/svg+xml," + encodeURIComponent(uclBola(26).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/'/g, '%27') + "')";
  return atBox('ucl', 'uc-mu', `<div class="uc-l">${uclBola(24)}<h2>Mural dos campeões</h2>${uclBola(24)}</div><div class="g" style="--bl:${bl}">${h.map(x => `<span class="${atMe(x.champ)}" title="${nwe(tn(x.champ))}">${atC(x.champ, 38)}<small>${x.y}</small></span>`).join('')}${Array.from({ length: n }, (_, i) => `<span class="v"><i></i><small>${y0 + i}</small></span>`).join('')}</div>`);
}
function uclTres(q) {   // últimos campeões das três copas europeias, embaixo das taças
  const L = ['ucl', 'uel', 'uecl'].map(k => [k, atHist(k).slice(-5).reverse()]); if (!L.some(x => x[1].length)) return '';
  return atBox(UCL_CN[q] ? q : 'ucl', 'uc-3', `<div class="g">${L.map(([k, h]) => `<div class="${k}"><div class="c">${arCupSvg(arCupOf(k), k === 'ucl' ? 104 : 96)}</div><div class="k"><i>${compLogo(k) || ''}</i>${Array.from({ length: 5 }, (_, i) => h[i] ? `<span class="${atMe(h[i].champ)}" title="${nwe(tn(h[i].champ))}">${atC(h[i].champ, 38)}<small>${h[i].y}</small></span>` : '<span class="v"></span>').join('')}</div><b>${{ ucl: 'Champions', uel: 'Europa', uecl: 'Conference' }[k]}</b></div>`).join('')}</div>`);
}
// ordem da aba Artes: decisão primeiro, depois a fase de liga, o seu clube, os números e a história
const AT_U = [['duelo', 'Final', uclFinal], ['prox', 'Próximo jogo', uclDuelo], ['fase', 'Mata-mata', uclFase], ['chave', 'Chaveamento', atChv], ['rod', 'Próxima rodada', uclRod], ['tab', 'Classificação', uclTab], ['giro', 'Resultados', uclRes, 1], ['meu', 'Seu resultado', uclMeu], ['como', 'Como foi', uclComo], ['xi', 'Seleção da rodada', uclXI], ['cra', 'Craque da rodada', uclCraque], ['art', 'Artilheiros', uclArt], ['gole', 'Goleadas', uclGole], ['camp', 'Campanhas', atCamp], ['esc', 'Escalações', atEsc], ['fim', 'Placar da final', atFim], ['patch', 'Atual campeão', atPatch], ['tres', 'Últimos campeões', uclTres], ['gal', 'Mural dos campeões', uclMural], ['hart', 'Maiores artilheiros', uclHArt], ['hjg', 'Mais jogos', uclHJg], ['vira', 'Viradas', uclViradas], ['contra', 'Seu clube', uclContra], ['fins', 'Todas as finais', atFinais]];

// ===================== Bola de Ouro =====================
function boPoster(s, jv, y) {   // s: vencedor guardado em G.aw; jv: melhor jovem
  const w = String(s.name).split(' '), u = w.length > 1 ? w.pop() : '', n = w.join(' '), i = 'bo' + (++uclN), man = T(s.club) ? uclMan(s.club, 1, jv ? '#c98f55' : '#dba866') : '';
  return `<div class="bo${jv ? ' jv' : ''}"><svg class="ln" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${jv ? '#6b4a22' : '#c9d3da'}" stroke-opacity=".55" stroke-width=".8"><circle cx="200" cy="215" r="182"/><path d="M34 0Q8 250 60 500M366 0Q392 250 340 500M0 372Q70 430 142 500M400 372Q330 430 258 500M0 50L42 0M400 50L358 0"/></g></svg>
    <p class="t"><i>${jv ? 'Melhor jovem' : 'Bola de Ouro'}</i><span>${jv ? 'do ano' : 'Vencedor'}</span></p><p class="y">${y}</p><svg class="um" viewBox="0 0 180 320" aria-hidden="true"><defs><linearGradient id="${i}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffd9a3"/><stop offset=".45" stop-color="#d9a268"/><stop offset="1" stop-color="#4a3119"/></linearGradient></defs><path fill="url(#${i})" d="M10 56Q4 48 14 44L116 4Q134-2 130 14L64 270Q58 296 84 300L108 304Q114 306 113 312T106 319H4Q-3 318 0 311T14 300Q30 296 36 272L84 78Q90 54 68 56L22 62Q13 62 10 56z"/></svg>
    ${man ? `<img class="pl" src="${man}" alt="">` : ''}<svg class="tr" viewBox="0 0 100 130" aria-hidden="true"><defs><radialGradient id="${i}b" cx=".36" cy=".28" r=".8"><stop stop-color="#fff2c4"/><stop offset=".35" stop-color="#d8a752"/><stop offset="1" stop-color="#5a3a12"/></radialGradient></defs><path d="M22 96l12-8h32l12 8 8 26H14z" fill="#1c1a19"/><path d="M22 96l14 6 12-9 14 8 16-5M28 122l10-20M62 101l8 21" stroke="#6d6257" stroke-width="1.500" fill="none"/><path d="M12 121h76v7H12z" fill="#b07a34"/><circle cx="50" cy="46" r="45" fill="url(#${i}b)"/><path d="M50 26l17 12-6 20H39l-6-20zM50 26V3M67 38l24-6M61 58l15 24M39 58L24 82M33 38L9 32" fill="none" stroke="#6b4716" stroke-width="1.800"/></svg>
    <p class="n"><i>${nwe(u ? n : '')}</i><b style="font-size:${Math.min(27, 152 / (u || n).length).toFixed(1)}px">${nwe(u || n)}</b></p><p class="c">${T(s.club) ? atC(s.club, 30) : ''}<span>${nwe(T(s.club) ? tn(s.club) : '')}<br>${pmStat(jv ? 'young' : 'craque', s)}</span></p></div>`;
}

/* Gestão FC: o estádio dos bonecos 3D. Câmeras da partida ao vivo, chuva, gramado molhado e torcida (mosaico, bandeirão e bandeiras).
   pchMake (index.html) desenha o campo visto de cima; esView diz como esse desenho vai para a tela: aproximação, inclinação e giro.
   bonecos.js recebe a mesma inclinação e o mesmo giro, então bonecos, traves e gramado continuam casados. Só visual, sem Math.random. */
'use strict';
const ESKEY = 'gestaofc_camera';
// z: aproximação; v: seno da inclinação (quanto o gramado achata); r: 1 = campo em pé, com o seu ataque para cima; h: folga no alto, onde aparece a arquibancada do fundo
const ES_CAM = [{ n: 'Campo todo' }, { n: 'TV', z: 1.75, v: .6, h: .34 }, { n: 'De perto', z: 2.4, v: .66, h: .3 }, { n: 'Atrás do gol', z: 2.15, v: .52, r: 1, h: .36 }, { n: 'Estádio', z: 1, v: .66, h: .4 }];
const esCam = () => { try { const s = localStorage.getItem(ESKEY), v = s == null ? 4 : +s; return ES_CAM[v] ? v : 0; } catch (e) { return 0; } };
const esCamSet = v => { try { localStorage.setItem(ESKEY, v); } catch (e) { } };
// i: câmera; W, H: campo em pontos; x, y: para onde ela olha; q: aproximação do momento; d: 1 se o seu time ataca para a direita
function esView(i, W, H, x, y, q, d) {
  const c = ES_CAM[i], lim = (v, a, b) => v < a ? a : v > b ? b : v; let m, k = q, e = BN_E, R_ = [1, 0];
  if (!i) m = [q, 0, 0, q, lim(W / 2 - x * q, W - W * q, 0), lim(H / 2 - y * q, H - H * q, 0)];
  else {
    k = c.z * q; const v = k * c.v, h = H * c.h; e = [Math.sqrt(1 - c.v * c.v), c.v];
    if (!c.r) m = [k, 0, 0, v, lim(W / 2 - x * k, W - W * k, 0), lim(H * .54 - y * v, H - H * v, h)];
    else { R_ = [0, d > 0 ? -1 : 1]; m = d > 0 ? [0, -v, k, 0, lim(W / 2 - y * k, W - H * k, 0), lim(H * .62 + x * v, H, W * v + h)] : [0, v, -k, 0, lim(W / 2 + y * k, W, H * k), lim(H * .62 - x * v, H - W * v, h)]; }
  }
  // k: tamanho das coisas; e: cosseno e seno da inclinação; R: giro; up: quanto a altura cresce em relação à câmera normal; at: ponto do campo na tela
  return { i, m, k, e, R: R_, up: k * e[0] / BN_E[0], at: (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]] };
}
// fundo do estádio, no espaço que sobra acima do campo nas câmeras inclinadas
function esBack(c, V, W, H) {
  if (!V.i) return; const y = Math.min(V.at(0, 0)[1], V.at(W, 0)[1], V.at(0, H)[1]) + 1; if (y <= 1) return;
  const g = c.createLinearGradient(0, y - H * .3, 0, y); g.addColorStop(0, '#0b1017'); g.addColorStop(1, '#222d3a'); c.fillStyle = g; c.fillRect(0, 0, W, y); c.fillStyle = '#0d1319'; c.fillRect(0, y - H * .035, W, H * .035); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, y - H * .038, W, Math.max(1, H * .005));
}
// botão no canto do campo: troca de câmera sem sair da partida
function esBtn(cv, on) {
  const w = cv.parentNode; if (!w) return null; let b = w.querySelector('.esc'); if (!b) { b = document.createElement('button'); b.className = 'esc'; b.type = 'button'; b.hidden = true; b.dataset.a = 'camera'; b.title = 'Trocar a câmera'; w.append(b); }
  const at = () => { const l = 'Câmera: ' + ES_CAM[esCam()].n; if (b.dataset.l !== l) { b.dataset.l = l; b.setAttribute('aria-label', l); b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3 7h11a2 2 0 0 1 2 2v1.6l5-3v8.8l-5-3V15a2 2 0 0 1-2 2H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/></svg>' + ES_CAM[esCam()].n; } const s = on(); if (b.hidden === s) b.hidden = !s; if (s) { b.style.left = cv.offsetLeft + cv.offsetWidth - b.offsetWidth - 6 + 'px'; b.style.top = cv.offsetTop + cv.offsetHeight - b.offsetHeight - 6 + 'px'; } };
  return at;
}
// ===================== chuva e gramado pesado =====================
const esH = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };   // sorteio fixo, igual em todo aparelho
// k: 'chu' (chuva) ou 'tem' (temporal). As camadas do chão são desenhadas uma vez por tamanho; por quadro só há poucos traços
function esWet(k, KL) {
  const T_ = k === 'tem', calm = noMotion(), cv = [null, null]; let key = '';
  const PO = Array.from({ length: T_ ? 11 : 6 }, (_, i) => ({ x: .06 + .88 * ((i * .618 + .21) % 1), y: .08 + .84 * esH(i, 1), r: (T_ ? .03 : .022) * (.7 + esH(i, 2) * .8) }));
  const bake = (fw, fh, z, md) => {   // a lama já entra pronta na camada da água, refeita umas 8 vezes por jogo
    const kk = [fw, fh, z, md].map(v => Math.round(v * 10)).join(); const kz = [fw, fh, z].join(); if (key === kk) return; key = kk;
    [1, 0].forEach(n => { if (n && cv[1] && cv[1].k === kz) return; const q = cv[n] || (cv[n] = document.createElement('canvas')); q.width = Math.max(1, Math.round(fw * z)); q.height = Math.max(1, Math.round(fh * z)); const c = q.getContext('2d'); c.scale(z, z); const el = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x * fw, y * fh, a * fw, b * fw, 0, 0, 7); c.fill(); };
      if (n) q.k = kz; else { c.globalAlpha = .35 + .65 * md; c.drawImage(cv[1], 0, 0, fw, fh); c.globalAlpha = 1; }
      if (!n) {   // grama encharcada, reflexo dos refletores e poças
        c.fillStyle = T_ ? 'rgba(6,26,24,.36)' : 'rgba(6,26,24,.22)'; c.fillRect(0, 0, fw, fh);
        [[.16, .3], [.38, .72], [.62, .28], [.85, .7]].forEach(([x, y]) => { c.save(); c.translate(x * fw, y * fh); c.scale(.42, 1); const r = fh * .36, g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(205,228,240,.2)'); g.addColorStop(1, 'rgba(205,228,240,0)'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); });
        PO.forEach((p, i) => { const bl = (d, f) => [[0, 0, 1], [-.75, .16, .62], [.7, -.12, .7], [.2, .28, .6]].forEach(([x, y, r]) => el(p.x + x * p.r, p.y + y * p.r * fw / fh, p.r * r + d, (p.r * r + d) * .52, f)); bl(.0035, '#2c4a2c'); bl(0, '#3f6470'); bl(-.005, '#5b8593'); el(p.x - p.r * .3, p.y - p.r * .12 * fw / fh, p.r * .55, p.r * .1, 'rgba(225,240,248,.55)'); });
      } else {   // lama onde mais se pisa: áreas do gol, marca do pênalti, meio e beiradas
        const C = ['#5e4520', '#74582c', '#4a3c1b', '#6a5027'], g = (x, y, sx, sy, m, r) => { for (let i = 0; i < m; i++) { const a = esH(i, x * 9 + y) * 6.283, d = Math.sqrt(esH(i, x * 7 + 3)); c.globalAlpha = .4 + .5 * (1 - d); el(x + Math.cos(a) * d * sx, y + Math.sin(a) * d * sy, r * (.5 + esH(i, 5)), r * (.22 + esH(i, 6) * .2), C[i % 4]); } }, w = KL ? 1.4 : 1;
        [[.025, .5], [.975, .5]].forEach(([x, y]) => g(x, y, .035 * w, .12, 70, .013)); [[.11, .5], [.89, .5]].forEach(([x, y]) => g(x, y, .05, .16, 34, .01)); g(.5, .5, .08, .13, 60, .012);
        for (let i = 0; i < (T_ ? 22 : 12); i++) g(.05 + .9 * esH(i, 11), .05 + .9 * esH(i, 12), .03, .035, 12, .009);
      } });
  };
  const dot = (c, x, y, r) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); };
  return {
    mud: 0, set(m) { this.mud = Math.min(1, m / 90) * (T_ ? 1 : .6); },   // m: minuto; a lama e a sujeira do uniforme crescem com o jogo
    ground(c, x, y, fw, fh, z, t) {
      bake(fw, fh, z, Math.round(this.mud * 8) / 8); c.drawImage(cv[0], x, y, fw, fh); if (calm) return;
      c.strokeStyle = 'rgba(225,240,248,.6)'; c.lineWidth = Math.max(.5, fw / 700); c.beginPath(); PO.forEach((p, i) => { for (let j = 0; j < 3; j++) { const u = t * 1.5 + i * .37 + j / 3, n = Math.floor(u), k_ = u - n, X = x + fw * (p.x + (esH(n + j * 9, i) - .5) * p.r * 1.3), Y = y + fh * p.y + fw * (esH(n + j * 9, i + 20) - .5) * p.r * .5, r = p.r * fw * (.06 + k_ * .34); c.moveTo(X + r, Y); c.ellipse(X, Y, r, r * .55, 0, 0, 7); } }); c.stroke();   // anéis nas poças
    },
    over(c, v, L, b, t) {   // respingos: da chuva no chão, de quem corre e da bola
      if (calm) return; const E = v.vw, W = v.W, H = v.H, s = v.r * E.k, fl = E.e[1]; c.save(); c.setTransform(v.d, 0, 0, v.d, 0, 0);
      c.strokeStyle = 'rgba(215,232,242,.55)'; c.lineWidth = Math.max(.6, s * .07); c.beginPath(); for (let i = 0, N = Math.round((T_ ? 60 : 30) * E.k); i < N; i++) { const u = t * 2.6 + i * .618, n = Math.floor(u), k_ = u - n, [x, y] = E.at(v.X(esH(n, i)), v.Y(esH(n, i + 50))); if (x < 0 || x > W || y < 0 || y > H) continue; const r = s * (.1 + k_ * .4); c.moveTo(x + r, y); c.ellipse(x, y, r, r * fl, 0, 0, 7); if (k_ < .5) { c.moveTo(x, y); c.lineTo(x, y - s * .5 * Math.sin(k_ * 6.28)); } } c.stroke();
      c.fillStyle = 'rgba(222,236,244,.85)'; c.beginPath(); L.forEach((p, i) => { if (p.off || p.sp < .13) return; const [x, y] = E.at(v.X(p.x + p.ox), v.Y(p.y + p.oy)), [x2, y2] = E.at(v.X(p.x + p.ox - p.hx * .012), v.Y(p.y + p.oy - p.hy * .012 / .65)), l = Math.hypot(x2 - x, y2 - y) || 1; for (let j = 0; j < 5; j++) { const k_ = (t * 2.4 + j / 5 + i * .13) % 1, a = (esH(j, i) - .5) * 1.6; dot(c, x + ((x2 - x) / l + a) * s * 1.3 * k_, y + (y2 - y) / l * s * 1.1 * k_ - s * 1.1 * Math.sin(k_ * 3.14) * Math.min(1, p.sp * 3), s * .1 * (1 - k_ * .5)); } });
      if (b.v > .3 && b.z < .02) { const [x, y] = E.at(v.X(b.x), v.Y(b.y)); for (let j = 0; j < 7; j++) { const k_ = (t * 3 + j / 7) % 1; dot(c, x + (esH(j, 3) - .5) * s * 3 * k_, y - s * .8 * Math.sin(k_ * 3.14), s * .11); } } c.fill(); c.restore();
    },
    sky(c, W, H, t) {   // três distâncias: longe, meio e perto da câmera; o temporal vem em rajadas
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, T_ ? 'rgba(150,175,195,.26)' : 'rgba(150,175,195,.14)'); g.addColorStop(.5, 'rgba(150,175,195,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (calm) t = 1;
      const wind = T_ ? .34 + .12 * Math.sin(t * .7) : .14; c.lineCap = 'round'; [[T_ ? 90 : 55, .05, 1.5, .8, .3], [T_ ? 46 : 26, .1, 2.2, 1.1, .42], [T_ ? 14 : 6, .24, 3.3, 1.9, .3]].forEach(([n, l, v, w, a], q) => { c.strokeStyle = `rgba(208,226,240,${a})`; c.lineWidth = w; c.beginPath(); const L = H * l; for (let i = 0; i < n; i++) { const y = ((esH(i, q) + t * v * (.85 + esH(i, q + 7) * .3)) % 1.25) * H - H * .1, x = (((esH(i, q + 3) * 1.4 - (y / H) * wind * H / W) % 1.4) + 1.4) % 1.4 * W - W * .1; c.moveTo(x, y); c.lineTo(x - L * wind, y + L); } c.stroke(); });
    }
  };
}
// ===================== torcida: arquibancada do fundo, mosaico, bandeirão e bandeiras =====================
// o: { T: [mandante, visitante], kit, fill: ocupação (0 a 1), neu: campo neutro, dz: decisão ou null }
function esFans(o) {
  const calm = noMotion(), pat = o.T.map(jgPat), mem = {}, im = [null, null], full = o.fill >= .3; let ev = null, was = 0;
  const nm = s => String(o.T[s].name || o.T[s].n || o.T[s].short || '').toUpperCase(), sh = s => String(o.T[s].short || o.T[s].s || nm(s).slice(0, 3)).toUpperCase(), wd = s => nm(s).length > 13 ? sh(s) : nm(s), tint = k => Math.abs(jgLum(k[0]) - jgLum(k[1])) < .4 ? jgLum(k[0]) > .5 ? '#0b0f14' : '#ffffff' : k[1], font = px => `700 ${px}px Rajdhani,'Arial Narrow',system-ui,sans-serif`;
  const crestIm = s => { const n = o.T[s].name, u = ofOn() && n && OFC[n] && _ofu[n]; if (!im[s] && u) { im[s] = new Image(); im[s].src = u; } return im[s] && im[s].complete && im[s].naturalWidth ? im[s] : null; };   // só o escudo que já está no aparelho; sem ele, a sigla
  const bake = (k, w, h, z, f) => { const key = [w, h, z].map(v => Math.round(v * 4)).join(); let q = mem[k]; if (q && q.key === key) return q; q = mem[k] = q || document.createElement('canvas'); q.key = key; q.width = Math.max(1, Math.round(w * z)); q.height = Math.max(1, Math.round(h * z)); const c = q.getContext('2d'); c.scale(q.width / w, q.height / h); f(c); return q; };
  const cols = i => { const s = o.neu && i % 1 > .5 ? 1 : 0; return o.kit[s]; };
  const crowd = (f, w, h, u, z) => bake('p' + f, w, h, z, c => {   // gente em pé, uma fileira atrás da outra
    c.fillStyle = '#141b24'; c.fillRect(0, 0, w, h); const nc = Math.round(w / u), cw = w / nc, R_ = Math.ceil(h / (u * .92));
    for (let r = 0; r < R_; r++) { const y = h - (R_ - 1 - r) * u * .92, dk = .55 + .45 * r / R_; c.fillStyle = `rgba(0,0,0,.25)`; c.fillRect(0, y - u * .12, w, u * .12); for (let i = 0; i < nc; i++) { const a = esH(i, r), b = esH(i, r + 40); if (a > o.fill) { c.fillStyle = '#263242'; c.fillRect((i + .22) * cw, y - u * .42, cw * .56, u * .3); continue; } const k = cols(i / nc), x = (i + .5 + (r % 2 ? .25 : -.25)) * cw, jp = (b < .5) === !f ? u * .16 : 0, sk = RS_SK[Math.floor(esH(i, r + 80) * 6)], m = b * 7 % 1;
        c.globalAlpha = dk; c.fillStyle = m < .62 ? k[0] : m < .84 ? k[1] : m < .92 ? '#e8edf2' : '#39424e'; c.fillRect(x - cw * .36, y - u * .62 - jp, cw * .72, u * .7); if (jp && b > .2) { c.fillStyle = sk; c.fillRect(x - cw * .42, y - u * 1.02 - jp, cw * .13, u * .5); c.fillRect(x + cw * .29, y - u * 1.02 - jp, cw * .13, u * .5); } c.fillStyle = sk; c.beginPath(); c.arc(x, y - u * .8 - jp, u * .23, 0, 7); c.fill(); c.fillStyle = RS_HR['ppcpl'[Math.floor(m * 5)]]; c.beginPath(); c.arc(x, y - u * .86 - jp, u * .22, Math.PI, 0); c.fill(); c.globalAlpha = 1; } } });
  const mos = (k, w, h, u, z, big) => bake(k + (crestIm(0) ? 1 : 0), w, h, z, c => {   // mosaico: cada torcedor segura um cartão
    const [a, b] = o.kit[0], tx = big && o.dz ? o.dz.k === 'fin' ? 'RUMO À TAÇA' : 'EU ACREDITO' : wd(0), I = crestIm(0); c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; c.fillRect(0, 0, w, h * .1); c.fillRect(0, h * .9, w, h * .1);
    let px = h * .74; c.font = font(px); const lim = w * (I ? .6 : .84), tw = c.measureText(tx).width; if (tw > lim) { px *= lim / tw; c.font = font(px); } const t2 = Math.min(tw, lim); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tint(o.kit[0]); c.fillText(tx, w / 2, h * .53); if (I) { const q = h * .72; [-1, 1].forEach(d => c.drawImage(I, w / 2 + d * (t2 / 2 + q * .72) - q / 2, h * .5 - q * .53, q, q * 1.06)); }
    const cw = u * .62, ch = u * .7; for (let y = 0, r = 0; y < h; y += ch, r++) for (let x = 0, i = 0; x < w; x += cw, i++) { const v = esH(i, r + 7); c.fillStyle = v < .5 ? `rgba(0,0,0,${(.5 - v) * .34})` : `rgba(255,255,255,${(v - .5) * .26})`; c.fillRect(x, y, cw, ch); } c.fillStyle = 'rgba(0,0,0,.2)'; for (let y = ch; y < h; y += ch) c.fillRect(0, y - ch * .1, w, ch * .1); for (let x = cw; x < w; x += cw) c.fillRect(x - cw * .1, 0, cw * .1, h); });
  const pano = (s, w, h, z) => bake('b' + s + (crestIm(s) ? 1 : 0), w, h, z, c => {   // bandeirão
    const [a, b] = o.kit[s], I = crestIm(s); c.save(); c.translate(w / 2, h / 2); c.scale(w / h, 1); jgPaint(c, h / 2, a, b, pat[s]); c.restore(); if (I) { const q = h * .78; c.fillStyle = a; c.globalAlpha = .82; c.beginPath(); c.arc(w / 2, h / 2, h * .47, 0, 7); c.fill(); c.globalAlpha = 1; c.drawImage(I, w / 2 - q / 2, h / 2 - q * .53, q, q * 1.06); } else { c.font = font(h * .62); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = jgLum(a) > .5 ? '#fff' : '#0b0f14'; c.lineWidth = h * .12; const t = sh(s); if (pat[s]) c.strokeText(t, w / 2, h * .54); c.fillStyle = pat[s] ? jgLum(a) > .5 ? '#0b0f14' : '#fff' : tint(o.kit[s]); c.fillText(t, w / 2, h * .54); }
    c.strokeStyle = b; c.lineWidth = h * .05; c.strokeRect(0, 0, w, h); });
  const wave = (c, q, x, y, w, h, t, k) => {   // pano em fatias que ondulam; k: quanto já foi aberto
    const n = 22, sw = q.width / n, dw = w / n; for (let i = 0; i < n; i++) { const a = i * .55 - t * 4.2, dy = calm ? 0 : Math.sin(a) * h * .045; c.drawImage(q, i * sw, 0, sw, q.height, x + i * dw, y + dy, dw + .6, h * k); const l = calm ? 0 : Math.cos(a) * .16; c.fillStyle = l > 0 ? `rgba(255,255,255,${l})` : `rgba(0,0,0,${-l * 1.6})`; c.fillRect(x + i * dw, y + dy, dw + .3, h * k); } };
  const flag = (c, x, y, u, t, i, k) => {   // bandeira de mastro
    const a = calm ? .1 : Math.sin(t * 1.9 + i * 1.7) * .38, X = x + Math.sin(a) * u * 3, Y = y - Math.cos(a) * u * 3, w = u * 2.5, h = u * 1.5, v = calm ? 0 : Math.sin(t * 7 + i) * u * .28, d = Math.cos(t * .95 + i * .85) >= 0 || calm ? 1 : -1; c.strokeStyle = '#d7dde3'; c.lineWidth = Math.max(.7, u * .1); c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke();
    [0, 1].forEach(j => { const y0 = Y + j * h / 2; c.fillStyle = k[j]; c.beginPath(); c.moveTo(X, y0); c.quadraticCurveTo(X + d * w * .5, y0 + v, X + d * w, y0 - v * .6); c.lineTo(X + d * w, y0 + h / 2 - v * .6); c.quadraticCurveTo(X + d * w * .5, y0 + h / 2 + v, X, y0 + h / 2); c.fill(); }); };
  return {
    on: t => !!ev && t < ev.b,   // mosaico ou bandeirão no ar: a câmera sobe um pouco para mostrar
    show(k, s, t, d) { if (full && !(ev && ev.k === k && ev.s === s && t < ev.b)) ev = { k, s, a: t, b: t + d }; },   // k: 'mos' ou 'pano'; s: torcida; t: relógio; d: duração
    // v: { E: câmera, W, H, d: densidade, t: relógio, hot: gol agora, s: quem marcou, y1: altura da arquibancada no desenho de cima, x1: largura dela nas laterais, dir }
    draw(c, v) {
      const { E, W, H, t } = v; if (v.hot && !was) this.show('pano', v.s, t, 7.5); was = v.hot; const e = ev && t < ev.b ? ev : null, op = e ? Math.min(1, (t - e.a) * 1.3, (e.b - t) * 1.3) : 0;
      if (!E.i) { if (!e || op <= 0) return; const h = v.y1; c.save(); if (e.k === 'mos') { c.beginPath(); c.rect(0, 0, W * op, H); c.clip(); const w = W / 2, q = mos('t', w, h, h / 5, v.d * 1.5); [0, H - h].forEach((y, j) => { for (let i = 0; i < (j && !o.neu ? 1.5 : o.neu ? 1 : 2); i++) c.drawImage(q, 0, 0, q.width * (j && i ? .5 : 1), q.height, i * w, y, j && i ? w * .5 : w, h); }); }
        else { const w = h * (e.s ? 3.6 : 5.4), q = pano(e.s, w, h * 1.12, v.d * 1.5); (e.s ? [[.89, 1]] : [[.27, 0], [.73, 0], [.36, 1]]).forEach(([x, b]) => wave(c, q, W * x - w / 2, b ? H - h * 1.06 : -h * .06, w, h * 1.12, t, op)); } c.restore(); return; }
      if (v.st) {   // estádio 3D (arenas.js): só o que se mexe por cima da arquibancada, acompanhando a curva dela
        const S = v.st, bw = S.x1 - S.x0, X = l => l >= bw ? S.x0 + (bw - l) / 2 : Math.max(S.x0, Math.min(S.x1 - l, W / 2 - l / 2)), u = Math.max(H * .018, S.m * 1.3); c.save(); c.setTransform(v.d, 0, 0, v.d, 0, 0);
        if (full && !(e && e.k === 'mos')) for (let i = 0; i < 12; i++) { const x = S.x0 + bw * (i + .3 + esH(i, 4) * .4) / 12; if (x > -20 && x < W + 20) flag(c, x, S.at(x) - S.vis * (.12 + esH(i, 3) * .45), u, t, i, o.kit[o.neu && i > 5 ? 1 : 0]); }
        if (e && op > 0) { const mos_ = e.k === 'mos', h = Math.min(S.vis * (mos_ ? .86 : .8), H * .26, S.m * 24), w = mos_ ? Math.min(bw * .96, h * 7) : h * (e.s ? 2.4 : 3.2), x = X(w); if (mos_) { const q = mos('g', w, h, Math.max(3, S.m * 1.1), v.d, 1), n = 36; for (let i = 0; i < n * op; i++) { const a = x + i * w / n; c.drawImage(q, i * q.width / n, 0, q.width / n, q.height, a, S.at(a + w / n / 2) - h * 1.02, w / n + .6, h); } } else wave(c, pano(e.s, w, h, v.d), x, S.at(x + w / 2) - h * 1.02, w, h, t, op); }
        c.restore(); return;
      }
      if (v.nob) return;
      const xf = v.dir > 0 ? W - v.x1 : v.x1, y0 = ES_CAM[E.i].r ? E.at(xf, 0)[1] : E.at(0, v.y1)[1]; if (y0 < 2) return; c.save(); c.setTransform(v.d, 0, 0, v.d, 0, 0); c.beginPath(); c.rect(0, 0, W, y0); c.clip();
      const h = H * .4, u = H * .042, wl = H * .05, y = y0 - wl - h, tile = (q, w, f) => { let x = E.m[4] % w; if (x > 0) x -= w; for (; x < W; x += w) f(q, x, w); }, hop = v.hot && v.s === 0 && !calm ? Math.abs(Math.sin(t * 8)) * u * .3 : 0;
      tile(crowd(Math.floor(t * (v.hot ? 7 : 1.4)) % 2, W, h, u, v.d), W, (q, x, w) => c.drawImage(q, x, y - hop, w, h + .5));
      if (full) tile(null, W, (q, x) => { for (let i = 0; i < 6; i++) if (!(e && e.k === 'mos')) flag(c, x + (i + .5) / 6 * W, y0 - wl - H * (.03 + esH(i, 3) * .1), u, t, i, o.kit[o.neu && i > 2 ? 1 : 0]); });
      if (e && op > 0) { const vis = Math.max(H * .12, y0 - wl); if (e.k === 'mos') { const mh = Math.min(vis * 1.02, H * .24), w = W * 1.02; c.save(); c.beginPath(); c.rect(0, 0, W * op, y0); c.clip(); tile(mos('g', w, mh, u, v.d, 1), w, (q, x) => c.drawImage(q, x, y0 - wl - mh, w, mh)); c.restore(); } else { const ph = Math.min(vis * .94, H * .25), w = ph * (e.s ? 2.4 : 3.2), g = W * .92; tile(pano(e.s, w, ph, v.d), g, (q, x) => wave(c, q, x + g / 2 - w / 2, y0 - wl - ph * .98, w, ph, t, op)); } }
      // mureta com as faixas
      c.fillStyle = '#0d1319'; c.fillRect(0, y0 - wl, W, wl); const fw = W * .62; tile(bake('f', fw, wl, v.d, g => { [0, o.neu ? 1 : 0].forEach((s, i) => { const x = fw * (i * .5 + .03), w = fw * .44; g.fillStyle = o.kit[s][0]; g.fillRect(x, wl * .1, w, wl * .8); g.fillStyle = tint(o.kit[s]); const tx = i && !o.neu ? 'COM VOCÊ ATÉ O FIM' : wd(s); let px = wl * .74; g.font = font(px); const m = g.measureText(tx).width; if (m > w * .92) g.font = font(px * w * .92 / m); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tx, x + w / 2, wl * .54); }); }), fw, (q, x, w) => c.drawImage(q, x, y0 - wl, w, wl));
      c.restore();
    }
  };
}
Object.assign(A, { camera() { esCamSet((esCam() + 1) % ES_CAM.length); if (window.__cam) window.__cam(); }, camset(d) { esCamSet(+d.v); render(); } });
{ const s = document.createElement('style'); s.textContent = `.pchw{position:relative}.esc{position:absolute;z-index:2;display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 11px;border:1px solid rgba(255,255,255,.28);border-radius:17px;background:rgba(8,14,18,.74);color:#fff;font:600 13px/1 Rajdhani,'Arial Narrow',system-ui,sans-serif;letter-spacing:.02em;cursor:pointer;white-space:nowrap}.esc::after{content:'';position:absolute;inset:-7px}.esc[hidden]{display:none}.esc:active{background:rgba(8,14,18,.95)}.esc:focus-visible{outline:2px solid #fff;outline-offset:2px}`; document.head.appendChild(s); }

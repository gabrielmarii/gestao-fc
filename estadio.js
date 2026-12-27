/* Gestão FC: o estádio dos bonecos 3D. Câmeras da partida ao vivo, chuva e gramado molhado.
   pchMake (index.html) desenha o campo visto de cima; esView diz como esse desenho vai para a tela: aproximação, inclinação e giro.
   bonecos.js recebe a mesma inclinação e o mesmo giro, então bonecos, traves e gramado continuam casados. Só visual, sem Math.random. */
'use strict';
const ESKEY = 'gestaofc_camera';
// z: aproximação; v: seno da inclinação (quanto o gramado achata); r: 1 = campo em pé, com o seu ataque para cima; h: folga no alto, onde aparece a arquibancada do fundo
const ES_CAM = [{ n: 'Campo todo' }, { n: 'TV', z: 1.75, v: .6, h: .13 }, { n: 'De perto', z: 2.4, v: .66, h: .13 }, { n: 'Atrás do gol', z: 2.15, v: .52, r: 1, h: .26 }];
const esCam = () => { try { const v = +localStorage.getItem(ESKEY); return ES_CAM[v] ? v : 0; } catch (e) { return 0; } };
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
  const w = cv.parentNode; if (!w) return null; let b = w.querySelector('.esc'); if (!b) { b = document.createElement('button'); b.className = 'esc'; b.type = 'button'; b.dataset.a = 'camera'; b.title = 'Trocar a câmera'; w.append(b); }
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
Object.assign(A, { camera() { esCamSet((esCam() + 1) % ES_CAM.length); if (window.__cam) window.__cam(); }, camset(d) { esCamSet(+d.v); render(); } });
{ const s = document.createElement('style'); s.textContent = `.pchw{position:relative}.esc{position:absolute;z-index:2;display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 11px;border:1px solid rgba(255,255,255,.28);border-radius:17px;background:rgba(8,14,18,.74);color:#fff;font:600 13px/1 Rajdhani,'Arial Narrow',system-ui,sans-serif;letter-spacing:.02em;cursor:pointer;white-space:nowrap}.esc::after{content:'';position:absolute;inset:-7px}.esc[hidden]{display:none}.esc:active{background:rgba(8,14,18,.95)}.esc:focus-visible{outline:2px solid #fff;outline-offset:2px}`; document.head.appendChild(s); }

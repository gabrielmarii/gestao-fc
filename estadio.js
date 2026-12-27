/* Gestão FC: o estádio dos bonecos 3D. Câmeras da partida ao vivo.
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
Object.assign(A, { camera() { esCamSet((esCam() + 1) % ES_CAM.length); if (window.__cam) window.__cam(); }, camset(d) { esCamSet(+d.v); render(); } });
{ const s = document.createElement('style'); s.textContent = `.pchw{position:relative}.esc{position:absolute;z-index:2;display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 11px;border:1px solid rgba(255,255,255,.28);border-radius:17px;background:rgba(8,14,18,.74);color:#fff;font:600 13px/1 Rajdhani,'Arial Narrow',system-ui,sans-serif;letter-spacing:.02em;cursor:pointer}.esc::after{content:'';position:absolute;inset:-7px}.esc[hidden]{display:none}.esc:active{background:rgba(8,14,18,.95)}.esc:focus-visible{outline:2px solid #fff;outline-offset:2px}`; document.head.appendChild(s); }

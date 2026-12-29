/* Gestão FC: escudos, logos e bandeiras nítidos no computador.
   Numa tela comum (1 ponto por pixel) o navegador encolhe a imagem de 200 px para uns 30 px de um jeito rápido, que embaça, e ainda a encaixa no meio de dois pixels.
   Aqui cada imagem é reduzida com cuidado (filtro Lanczos e um leve realce) para o tamanho exato em pixels da tela e alinhada a eles.
   Só entra em telas com menos de 2 pontos por pixel (notebook, monitor); no celular a tela já é fina e nada muda.
   Vale para todo <image> dentro de <svg> (escudo, logo, bandeira). Tela nova não precisa fazer nada. */
'use strict';
(() => {
  const NT_MAX = 2, NT_SH = .55, src = new Map(), out = new Map();   // src: endereço -> pixels da imagem original; out: endereço|tamanho -> imagem pronta (ou promessa)
  const on = () => (window.devicePixelRatio || 1) < NT_MAX && window.MutationObserver && window.createImageBitmap;
  const skip = u => !u || /^data:image\/svg|\.svg(\?|$)/.test(u) || (/^https?:/.test(u) && !u.startsWith(location.origin + '/'));   // desenho vetorial já é nítido; imagem de outro site o navegador não deixa ler

  function load(u) {   // pixels com a cor já multiplicada pela transparência, para a borda não escurecer
    let p = src.get(u); if (p) return p;
    p = fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => createImageBitmap(b)).then(im => {
      const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); im.close();
      const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h * 4);
      for (let i = 0; i < a.length; i += 4) { const t = d[i + 3] / 255; a[i] = d[i] * t; a[i + 1] = d[i + 1] * t; a[i + 2] = d[i + 2] * t; a[i + 3] = d[i + 3]; }
      return { w, h, a };
    }).catch(() => null);   // imagem de outro site que não deixa ler, ou sem internet: fica como está
    src.set(u, p); if (src.size > 160) src.delete(src.keys().next().value);
    return p;
  }
  const lz = x => { x = Math.abs(x); if (x < 1e-6) return 1; if (x >= 3) return 0; const p = Math.PI * x; return 3 * Math.sin(p) * Math.sin(p / 3) / (p * p); };
  function pesos(n, m) {   // de n para m pontos: quais pontos entram em cada um, e com que peso
    const k = n / m, r = 3 * k, l = [];
    for (let i = 0; i < m; i++) {
      const c = (i + .5) * k, a = Math.max(0, Math.ceil(c - r - .5)), b = Math.min(n - 1, Math.floor(c + r - .5)), w = []; let s = 0;
      for (let j = a; j <= b; j++) { const v = lz((j + .5 - c) / k); w.push(v); s += v; }
      l.push([a, w.map(v => v / s)]);
    }
    return l;
  }
  function reduz(o, W, H) {
    const { w, h, a } = o, px = pesos(w, W), py = pesos(h, H), t = new Float32Array(W * h * 4), z = new Float32Array(W * H * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const [s, k] = px[x], q = (y * W + x) * 4; for (let j = 0; j < k.length; j++) { const i = (y * w + s + j) * 4, v = k[j]; t[q] += a[i] * v; t[q + 1] += a[i + 1] * v; t[q + 2] += a[i + 2] * v; t[q + 3] += a[i + 3] * v; } }
    for (let y = 0; y < H; y++) { const [s, k] = py[y]; for (let j = 0; j < k.length; j++) { const v = k[j]; for (let x = 0, q = y * W * 4, i = (s + j) * W * 4; x < W * 4; x++) z[q + x] += t[i + x] * v; } }
    const im = new ImageData(W, H), d = im.data, at = (x, y, c) => z[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4 + c];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const q = (y * W + x) * 4, al = Math.min(255, Math.max(0, z[q + 3])); if (al < 1) continue;
      for (let c = 0; c < 3; c++) {   // realce: afasta a cor da média dos vizinhos
        const m = (at(x - 1, y, c) + at(x + 1, y, c) + at(x, y - 1, c) + at(x, y + 1, c)) / 4, ma = (at(x - 1, y, 3) + at(x + 1, y, 3) + at(x, y - 1, 3) + at(x, y + 1, 3)) / 4;
        const v = z[q + c] / al * 255, viz = ma > 1 ? m / ma * 255 : v; d[q + c] = v + (v - viz) * NT_SH * Math.min(1, ma / 255);
      }
      d[q + 3] = al;
    }
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(im, 0, 0); return c.toDataURL('image/png');
  }
  function pronta(u, W, H) {   // imagem já no tamanho: devolve o endereço, ou uma promessa se ainda vai ser feita
    const k = u + '|' + W + '|' + H; let r = out.get(k); if (r) return r.u !== undefined ? r.u : r.p;
    r = {}; out.set(k, r); if (out.size > 1500) out.delete(out.keys().next().value);
    r.p = load(u).then(async o => {
      if (!o || o.w < W * 1.1 || o.h < H * 1.1) return r.u = '';   // já está no tamanho, ou é menor: não há o que ganhar
      const i = new Image(); i.src = reduz(o, W, H); await i.decode(); r.i = i; return r.u = i.src;   // r.i segura a imagem na memória, para a troca não piscar
    }).catch(() => r.u = '');
    return r.p;
  }

  function mede(e) {   // onde a imagem cai na tela, em pixels de verdade
    const D = devicePixelRatio, sv = e.ownerSVGElement, s = sv.getBoundingClientRect(); if (!s.width || s.bottom < -400 || s.top > innerHeight + 400) return null;
    const m = e.getScreenCTM(); if (!m || Math.abs(m.b) > 1e-3 || Math.abs(m.c) > 1e-3 || m.a <= 0 || m.d <= 0) return null;   // torta (figurinha inclinada) ou espelhada
    const o = e._nt || (e._nt = { u: e.getAttribute('href'), x: +e.getAttribute('x') || 0, y: +e.getAttribute('y') || 0, w: +e.getAttribute('width'), h: +e.getAttribute('height'), p: e.getAttribute('preserveAspectRatio') });
    if (!(o.w > 0 && o.h > 0) || (o.p && o.p !== 'none')) return null;
    return { D, s, o, r: e.getBoundingClientRect() };
  }
  function troca(e, n, f) {
    const { D, s, o } = f; let { x, y, w, h } = o;
    if (!o.p) { const k = Math.min(w / n.w, h / n.h), a = n.w * k, b = n.h * k; x += (w - a) / 2; y += (h - b) / 2; w = a; h = b; }   // sem esticar, no meio da caixa
    const r = f.r, A = k => +e.getAttribute(k) || 0, cx = A('x'), cy = A('y'), cw = A('width'), ch = A('height'), kx = r.width / cw * D, ky = r.height / ch * D;   // pontos da tela por unidade do desenho
    const X = (r.left - s.left) * D + (x - cx) * kx, Y = (r.top - s.top) * D + (y - cy) * ky, W = Math.round(w * kx), H = Math.round(h * ky);   // o navegador já encaixa o canto do <svg> num ponto inteiro: basta a imagem cair em ponto inteiro dentro dele
    if (W < 6 || H < 6) return;
    const nx = x + (Math.round(X + (w * kx - W) / 2) - X) / kx, ny = y + (Math.round(Y + (h * ky - H) / 2) - Y) / ky, nw = W / kx, nh = H / ky;
    const k = o.k = W + '|' + H, poe = u => {
      if (!u || (e.getAttribute('href') === u && Math.abs(nx - cx) * kx < .05 && Math.abs(ny - cy) * ky < .05 && Math.abs(nw - cw) * kx < .05 && Math.abs(nh - ch) * ky < .05)) return;   // já está no lugar
      const a = { x: nx.toFixed(4), y: ny.toFixed(4), width: nw.toFixed(4), height: nh.toFixed(4), preserveAspectRatio: 'none', href: u }; for (const j in a) e.setAttribute(j, a[j]);
    };
    const u = pronta(o.u, W, H); if (typeof u === 'string') return () => poe(u);
    u.then(v => { if (e.isConnected && o.k === k) poe(v); });
  }
  const dim = new Map();   // endereço -> tamanho original
  function passa() {
    if (!on()) return; const l = [], pe = []; document.querySelectorAll('svg image').forEach(e => { const u = e._nt ? e._nt.u : e.getAttribute('href'); if (skip(u) || dim.get(u) === null) return; const f = mede(e); if (f) l.push([e, f]); });
    l.forEach(([e, f]) => { const n = dim.get(f.o.u); if (n) { const g = troca(e, n, f); if (g) pe.push(g); } else load(f.o.u).then(o => { dim.set(f.o.u, o && { w: o.w, h: o.h }); if (o) depois(30); }); });
    pe.forEach(g => g());   // primeiro mede tudo, depois troca: não refaz a conta da página a cada imagem
  }
  let t1 = 0, t2 = 0;
  const depois = ms => { if (!t1) t1 = setTimeout(() => { t1 = 0; passa(); }, ms); };
  const muda = () => { depois(60); clearTimeout(t2); t2 = setTimeout(passa, 700); };   // 700 ms: de novo, com as animações de entrada já paradas
  if (!window.MutationObserver) return;
  new MutationObserver(ms => { if (ms.some(m => m.addedNodes.length)) { passa(); muda(); } }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', muda); addEventListener('scroll', () => depois(120), { capture: true, passive: true });
  window.ntPassa = passa; muda();
})();

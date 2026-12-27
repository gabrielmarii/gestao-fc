/* Gestão FC: mapa de calor da partida ao vivo.
   pchMake (index.html) guarda por onde cada peça andou em cv.hm; aqui isso vira mapa. Os dois times são sempre mostrados atacando para a direita.
   Só leitura do que o campo mostrou: não muda o resultado e não usa Math.random. */
'use strict';
const HM_W = 36, HM_H = 24;
let HMC = null, HMS = { s: 0, p: '' };   // HMC: canvas da partida aberta; HMS: o que está escolhido no mapa
const hmNew = () => ({ g: [new Float32Array(HM_W * HM_H), new Float32Array(HM_W * HM_H)], pl: new Map(), n: 0, seen: 0, last: 0, est: 0 });
function hmPut(h, p, ax, ay, w) {   // ax: 0 é o próprio gol, 1 o do adversário; ay: 0 é o lado esquerdo do ataque
  const x = Math.max(0, Math.min(HM_W - 1.001, ax * HM_W - .5)), y = Math.max(0, Math.min(HM_H - 1.001, ay * HM_H - .5)), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = p.s + '|' + (p.id != null ? p.id : p.no); let q = h.pl.get(k); if (!q) h.pl.set(k, q = { s: p.s, no: p.no, gk: p.gk, g: new Float32Array(HM_W * HM_H) }); if (p.nm) q.nm = p.nm;
  [[i, j, (1 - u) * (1 - v)], [i + 1, j, u * (1 - v)], [i, j + 1, (1 - u) * v], [i + 1, j + 1, u * v]].forEach(([a, b, f]) => { const e = b * HM_W + a; q.g[e] += w * f; if (!p.gk) h.g[p.s][e] += w * f; });
}
function hmAdd(h, L, D, hold) { L.forEach(p => { if (p.off) return; const r = D(p.s) > 0; hmPut(h, p, r ? p.x : 1 - p.x, r ? p.y : 1 - p.y, p === hold ? 2.5 : 1); }); h.n++; }
function hmFill(h, L, dur, D) {   // minutos pulados: cada um em volta do lugar dele na formação
  const m = Math.max(0, dur - h.seen), k = h.seen > 5 ? h.n / h.seen : 4; h.est = m; const gs = (a, b) => (esH(a, b) + esH(a, b + 1) + esH(a, b + 2) - 1.5) / 1.5;
  for (let i = 0; i < m; i++) L.forEach((p, j) => { if (p.off) return; const by = D(p.s) > 0 ? p.by : 1 - p.by, t = Math.sin(i * .9) * .13; if (p.gk) hmPut(h, p, .045 + gs(i, j) * .03, .5 + gs(i, j + 9) * .1, k); else for (let z = 0; z < 3; z++) hmPut(h, p, p.bx * .8 + .16 + t + gs(i * 3 + z, j) * .19, by + gs(i * 3 + z, j + 31) * .17, k / 3); }); h.seen = dur;
}
function hmDraw() {
  const cv = $('#hmc'), h = HMC && HMC.hm; if (!cv || !h) return; const W = cv.clientWidth || 320, H = Math.round(W * .58), z = Math.min(2, window.devicePixelRatio || 1); cv.width = W * z; cv.height = H * z; const c = cv.getContext('2d'); c.scale(z, z);
  c.fillStyle = '#123d25'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.025)'; for (let i = 0; i < 10; i += 2) c.fillRect(i * W / 10, 0, W / 10, H);
  const src = HMS.p && h.pl.get(HMS.p) ? h.pl.get(HMS.p).g : h.g[HMS.s]; let a = src; const bl = g => { const o = new Float32Array(g.length); for (let y = 0; y < HM_H; y++) for (let x = 0; x < HM_W; x++) { let t = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= HM_W || Y >= HM_H) continue; const f = i && j ? 1 : i || j ? 2 : 4; t += g[Y * HM_W + X] * f; n += f; } o[y * HM_W + x] = t / n; } return o; }; for (let i = 0; i < (HMS.p ? 3 : 2); i++) a = bl(a);
  const mx = Math.max(...a); if (mx > 0) { const q = document.createElement('canvas'); q.width = HM_W; q.height = HM_H; const g = q.getContext('2d'), I = g.createImageData(HM_W, HM_H), R_ = [[0, 255, 214, 64, 0], [.25, 255, 214, 64, 70], [.55, 255, 150, 30, 175], [.8, 240, 60, 30, 225], [1, 190, 10, 40, 245]]; a.forEach((v, i) => { const t = Math.pow(v / mx, .8); let k = 1; while (k < 4 && R_[k][0] < t) k++; const A_ = R_[k - 1], B = R_[k], f = Math.min(1, (t - A_[0]) / (B[0] - A_[0])); for (let e = 0; e < 4; e++) I.data[i * 4 + e] = A_[e + 1] + (B[e + 1] - A_[e + 1]) * f; }); g.putImageData(I, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(q, 0, 0, W, H); }
  const m = 6, w = W - m * 2, hh = H - m * 2; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.strokeRect(m, m, w, hh); c.beginPath(); c.moveTo(W / 2, m); c.lineTo(W / 2, H - m); c.moveTo(W / 2 + hh * .135, H / 2); c.arc(W / 2, H / 2, hh * .135, 0, 7); c.stroke(); [[.157, .59], [.052, .27]].forEach(([x, y]) => { c.strokeRect(m, H / 2 - hh * y / 2, w * x, hh * y); c.strokeRect(W - m - w * x, H / 2 - hh * y / 2, w * x, hh * y); });
  // de que lado o time (ou o jogador) mais atacou
  const s3 = [0, 0, 0]; src.forEach((v, i) => { if (i % HM_W >= HM_W / 2) s3[Math.min(2, Math.floor(Math.floor(i / HM_W) / HM_H * 3))] += v; }); const t = s3[0] + s3[1] + s3[2], e = $('#hml'); if (e) e.innerHTML = t ? ['Esquerda', 'Meio', 'Direita'].map((l, i) => `<div><b class="num">${Math.round(s3[i] / t * 100)}%</b><span class="mu">${l}</span></div>`).join('') : '';
}
const hmNms = () => (SMO && SMO.T) || ['Mandante', 'Visitante'];
function hmChips(h) {
  const l = [...h.pl.entries()].filter(([, q]) => q.s === HMS.s).sort((a, b) => a[1].no - b[1].no);
  return `<div class="subs">${hmNms().map((n, s) => `<div class="chip ${HMS.s === s ? 'on' : ''}" data-a="hmsel" data-s="${s}" data-p="">${n}</div>`).join('')}</div><div class="hmj">${[['', { nm: 'Time todo' }], ...l].map(([k, q]) => `<div class="chip ${HMS.p === k ? 'on' : ''}" data-a="hmsel" data-s="${HMS.s}" data-p="${k}">${q.nm ? (q.no ? q.no + ' ' : '') + q.nm : 'Camisa ' + q.no}</div>`).join('')}</div>`;
}
function hmH() {   // quadro do mapa: entra na aba Mapa e no fim das partidas sem abas
  const h = HMC && HMC.hm; if (!h || !HMC.isConnected || (!h.n && !h.est)) return `<div class="mu" style="padding:14px 4px;text-align:center">O mapa de calor usa o campo da partida. Ligue o campo no botão 🏟️ para ele começar.</div>`;
  Promise.resolve().then(hmDraw); return `<div class="hm"><div id="hmk">${hmChips(h)}</div><canvas id="hmc" role="img" aria-label="Mapa de calor"></canvas><div class="hma mu"><span>Ataque para a direita ➜</span></div><div class="lab" style="margin-top:6px">Por onde atacou</div><div id="hml"></div>${h.est > 45 ? '<div class="mu" style="font-size:12px;margin-top:6px">Você pulou boa parte do jogo: nesses minutos, vale o lugar de cada um na formação.</div>' : ''}</div>`;
}
const hmEnd = () => HMC && HMC.hm && HMC.isConnected && HMC.hm.seen ? `<div class="lab">Mapa de calor</div>${hmH()}` : '';
const hmUp = () => { if ($('#hmc')) hmDraw(); };
Object.assign(A, { hmsel(d) { HMS = { s: +d.s, p: d.p || '' }; const k = $('#hmk'), h = HMC && HMC.hm; if (k && h) k.innerHTML = EI(hmChips(h)); hmDraw(); } });
{ const s = document.createElement('style'); s.textContent = `.hm{padding:4px 0 10px;flex:0 0 auto}.hm .subs{margin:0 0 4px;padding:0}.hmj{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.hmj::-webkit-scrollbar{display:none}.hmj .chip{flex:0 0 auto;font-size:13px}#hmc{display:block;width:100%;border-radius:10px}.hma{text-align:right;font-size:12px;margin-top:4px}#hml{display:flex;gap:8px;margin-top:4px}#hml>div{flex:1;text-align:center;padding:8px 4px;border-radius:10px;background:rgba(255,255,255,.06)}#hml b{display:block;font-size:20px;line-height:1.1}#hml span{font-size:12px}`; document.head.appendChild(s); }

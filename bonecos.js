/* Gestão FC: bonecos 3D dos jogadores no campo ao vivo, vistos de cima (WebGL, sem biblioteca e sem baixar nada).
   Esqueleto e animações (corrida, passo, parado, chute, comemoração e sentado) vêm do pacote KayKit Adventurers, de Kay Lousberg, licença CC0 (uso livre):
   https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 . Convertidos por ferramentas/montar-bonecos.py para BN_C.
   O corpo com uniforme, o cabelo e o rosto são feitos aqui, com os traços de rostos.js. Mergulho do goleiro e carrinho são montados a partir dessas poses.
   jogadores.js chama bnGet() e, a cada quadro, b.draw(canvas do campo, lista de bonecos). Sem WebGL, ficam as cabeças. Sem Math.random (temporada online). */
'use strict';
// clipes: nome, quadros, duração em segundos. Por quadro: 16 ossos (giro em relação à pose em T, x y z w de -127 a 127) e o deslocamento do quadril
const BN_L = [['run', 12, .8], ['walk', 10, 1.07], ['idle', 8, 1.07], ['kick', 14, .93], ['festa', 12, 1.67], ['chao', 1, 0]];
const BN_C = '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';
// esqueleto do jogador em pose de T: [osso pai, x, y, z]. As medidas são de um boneco mais alto que o original, com pernas de quem corre
const BN_S = [[-1, 0, .8, 0], [0, 0, .92, 0], [1, 0, 1.14, 0], [2, 0, 1.44, 0], [2, .22, 1.34, 0], [4, .46, 1.34, 0], [5, .68, 1.34, 0], [2, -.22, 1.34, 0], [7, -.46, 1.34, 0], [8, -.68, 1.34, 0], [0, .13, .78, 0], [10, .13, .45, .005], [11, .13, .12, -.01], [0, -.13, .78, 0], [13, -.13, .45, .005], [14, -.13, .12, -.01]];
const BN_E = [Math.cos(.8), Math.sin(.8)];   // inclinação da câmera: 46 graus acima do gramado
const BN = { off: false, b: undefined };   // off: aparelho não deu conta nesta sessão

// ===================== malha =====================
// textura de cada jogador (256 x 256): frente e costas da camisa em cima, cabeça desenrolada no meio e quadros de cor embaixo
const BN_U = ['pele', 'calcao', 'meia', 'chuteira', 'manga', 'cabelo', 'mao', 'gola'];
function bnMesh() {
  const V = [], I = [], add = (p, n, a, b, w, u, v) => { V.push(p[0], p[1], p[2], n[0], n[1], n[2], a, b, w, u, v); return V.length / 11 - 1; };
  const cel = (k, t) => [(BN_U.indexOf(k) * 32 + 16) / 256, (226 + 28 * t) / 256];
  const grid = (nu, nv, at) => { const s = V.length / 11; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) at(i / nu, j / nv); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = s + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, c, b, b, c, d); } };
  // tubo ao longo do eixo ax (0 x, 1 y): anéis [posição, raio 1, raio 2, osso A, osso B, peso de B, centro 1, centro 2]
  const tube = (ax, n, R_, uv, a0, a1) => grid(n, R_.length - 1, (u, t) => { const r = R_[Math.round(t * (R_.length - 1))], a = (a0 || 0) + u * (a1 || 6.2832), c = Math.cos(a), s = Math.sin(a), q = ax ? [r[6] + c * r[1], r[0], r[7] + s * r[2]] : [r[0], r[6] + c * r[1], r[7] + s * r[2]], nn = ax ? [c, 0, s] : [0, c, s]; add(q, nn, r[3], r[4], r[5], ...uv(q, t)); });
  const ball = (x, y, z, a, b, c, o, k, nu, nv) => grid(nu || 6, nv || 4, (u, t) => { const f = u * 6.2832, h = t * 3.1416, n = [Math.sin(h) * Math.sin(f), Math.cos(h), Math.sin(h) * Math.cos(f)]; add([x + n[0] * a, y + n[1] * b, z + n[2] * c], n, o, o, 0, ...cel(k, t)); });
  // camisa: frente e costas projetadas, em duas metades
  [0, 1].forEach(k => tube(1, 6, [[.67, .285, .225, 0, 0, 0, 0, 0], [.82, .272, .205, 0, 1, .4, 0, 0], [1, .275, .2, 1, 2, .4, 0, 0], [1.18, .29, .205, 2, 2, 0, 0, 0], [1.32, .275, .18, 2, 2, 0, 0, 0], [1.4, .19, .14, 2, 2, 0, 0, 0], [1.44, .1, .1, 2, 3, .3, 0, 0]],
    q => [(k ? 1.5 - q[0] / .6 : q[0] / .6 + .5) * .5, (1.46 - q[1]) / .78 * .375], k * 3.1416, 3.1416));
  tube(1, 8, [[1.4, .085, .085, 2, 3, .5, 0, 0], [1.52, .08, .08, 3, 3, 0, 0, 0]], () => cel('pele', .5));
  [1, -1].forEach((m, k) => { const u = 4 + k * 3, l = 10 + k * 3, x = v => m * v;
    tube(0, 8, [[x(.17), .125, .12, 2, u, .5, 1.32, 0], [x(.28), .115, .11, u, u, 0, 1.335, 0], [x(.42), .112, .105, u, u + 1, .15, 1.34, 0]], (q, t) => cel('manga', t));
    tube(0, 7, [[x(.36), .07, .07, u, u, 0, 1.34, 0], [x(.46), .066, .066, u, u + 1, .5, 1.34, 0], [x(.58), .062, .062, u + 1, u + 1, 0, 1.34, 0], [x(.69), .05, .05, u + 1, u + 2, .5, 1.34, 0]], () => cel('pele', .5));
    ball(x(.75), 1.335, 0, .085, .07, .08, u + 2, 'mao');
    tube(1, 9, [[.84, .11, .13, 0, l, .2, m * .1, 0], [.7, .125, .15, 0, l, .6, m * .12, 0], [.53, .14, .15, l, l + 1, .12, m * .135, 0]], (q, t) => cel('calcao', t));
    tube(1, 7, [[.6, .088, .09, l, l, 0, m * .13, 0], [.46, .078, .082, l, l + 1, .5, m * .13, .005], [.36, .078, .085, l + 1, l + 1, 0, m * .13, 0]], () => cel('pele', .5));
    tube(1, 7, [[.4, .086, .09, l + 1, l + 1, 0, m * .13, 0], [.28, .084, .094, l + 1, l + 1, 0, m * .13, -.01], [.1, .062, .066, l + 1, l + 2, .5, m * .13, -.01]], (q, t) => cel('meia', t));
    ball(m * .135, .075, .055, .085, .078, .165, l + 2, 'chuteira', 8, 5); });
  // cabeça: globo com o rosto desenrolado; orelhas e nariz
  const HX = .275, HY = .31, HZ = .285, CY = 1.75, sq = v => Math.sign(v) * Math.pow(Math.abs(v), .86);   // um pouco mais quadrada que uma bola
  grid(16, 10, (u, t) => { const f = (u - .5) * 6.2832, h = t * 3.1416, n = [Math.sin(h) * Math.sin(f), Math.cos(h), Math.sin(h) * Math.cos(f)]; add([sq(n[0]) * HX, CY + sq(n[1]) * HY, sq(n[2]) * HZ], n, 3, 3, 0, u, (96 + 128 * t) / 256); });
  [1, -1].forEach(m => ball(m * .28, CY - .02, -.01, .045, .075, .055, 3, 'pele')); ball(0, CY - .03, .285, .036, .045, .045, 3, 'pele', 5, 3);
  // cabelos: a mesma cabeça um pouco maior onde há cabelo e recolhida para dentro onde não há
  const body = I.slice(), rg = [], all = [];
  for (let k = 0; k < 10; k++) { I.length = 0; if (k && k !== 6) { grid(16, 11, (u, t) => { const f = (u - .5) * 6.2832, h = t * 3.1416, a = Math.abs(f), n = [Math.sin(h) * Math.sin(f), Math.cos(h), Math.sin(h) * Math.cos(f)];
        const lim = a < .9 ? .8 : a < 1.35 ? .8 + (a - .9) * 1.45 : a < 1.9 ? 1.46 : k === 5 || k === 4 ? 2.6 : 2.05, on = 1 / (1 + Math.exp((h - lim) * 14)); let m = { 1: 1.09, 2: 1.1, 3: 1.36, 4: 1.1, 5: 1.15, 7: 1.09, 8: 1.02, 9: 1.2 }[k];
        if (k === 2) m += .2 * Math.exp(-Math.pow((h - .6) * 2.6, 2) - a * a * .9); if (k === 4) m += .035 * Math.cos(f * 9); if (k === 9) m += .07 * Math.cos(f * 7) * Math.sin(h * 9); if (k === 8) m += .3 * Math.exp(-Math.pow(n[0] * 6.5, 2)); m = .9 + (m - .9) * on;
        const dn = (k === 5 || k === 4) && a > 1.5 && h > 1.7 ? (h - 1.7) * .22 * on : 0; add([sq(n[0]) * HX * m, CY + sq(n[1]) * HY * m - dn, sq(n[2]) * HZ * m], n, 3, 3, 0, ...cel('cabelo', t)); });
      if (k === 7) ball(0, CY + .28, -.17, .12, .12, .12, 3, 'cabelo', 7, 5); if (k === 5) ball(0, CY - .3, -.2, .18, .2, .1, 3, 'cabelo', 7, 5); }
    rg.push([all.length * 2, body.length + I.length]); body.concat(I).forEach(i => all.push(i)); }
  return { v: new Float32Array(V), i: new Uint16Array(all), rg };
}

// ===================== textura =====================
// o: { a, b: cores da camisa; q: desenho; no: número; f: rosto; sh, so: calção e meia; gk; ref }
function bnPaint(c, o) {
  const f = o.f, sk = RS_SK[f.sk], hr = RS_HR[f.cor], ell = (x, y, a, b, h) => { c.fillStyle = h; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }, rc = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); }; c.clearRect(0, 0, 256, 256);
  [0, 1].forEach(k => { c.save(); c.beginPath(); c.rect(k * 128, 0, 128, 96); c.clip(); c.translate(64 + k * 128, 48); jgPaint(c, 64, o.a, o.b, o.q); c.restore(); if (!o.q) rc(k * 128, 90, 128, 6, o.b); });
  if (o.no) [0, 1].forEach(k => { const px = k ? 74 : 34, x = k ? 192 : 78, y = k ? 50 : 36, lt = o.q || jgLum(o.a) < .6; c.font = `700 ${px}px Rajdhani,'Arial Narrow',system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.q) { c.strokeStyle = lt ? 'rgba(8,10,14,.95)' : 'rgba(255,255,255,.95)'; c.lineWidth = px * .2; c.strokeText(o.no, x, y); } c.fillStyle = lt ? '#ffffff' : '#0b0f14'; c.fillText(o.no, x, y); });
  // cabeça: x 128 é o meio do rosto, 0 e 256 a nuca
  rc(0, 96, 256, 128, sk); const H = f.hr, beard = f.cor === 'd' ? RS_HR.p : hr;
  if (f.ba === 1 || f.ba === 3) { c.globalAlpha = f.ba === 1 ? .95 : .32; c.fillStyle = beard; c.beginPath(); c.moveTo(70, 158); c.quadraticCurveTo(92, 184, 110, 180); c.quadraticCurveTo(128, 175, 146, 180); c.quadraticCurveTo(164, 184, 186, 158); c.lineTo(186, 224); c.lineTo(70, 224); c.fill(); c.globalAlpha = 1; } else if (f.ba === 2) ell(128, 200, 15, 13, beard);
  if (H) { c.globalAlpha = H === 6 ? .7 : H === 8 ? .55 : 1; c.fillStyle = hr; c.beginPath(); c.moveTo(0, 96); c.lineTo(256, 96); c.lineTo(256, 180); c.lineTo(206, 178); c.lineTo(194, 158); c.lineTo(182, 156); c.quadraticCurveTo(178, 128, 160, 126); c.quadraticCurveTo(128, 120, 96, 126); c.quadraticCurveTo(78, 128, 74, 156); c.lineTo(62, 158); c.lineTo(50, 178); c.lineTo(0, 180); c.fill(); c.globalAlpha = 1; }
  if (f.fx && H) rc(0, 128, 256, 9, '#ffffff');
  [-1, 1].forEach(k => { ell(128 + k * 18, 156, 8.5, 10.5, '#ffffff'); ell(128 + k * 17, 157, 6, 9, '#12100e'); ell(128 + k * 17 - 1.5, 153, 2, 2.4, '#ffffff'); c.strokeStyle = H === 0 || f.cor === 'd' ? '#2a1c12' : hr; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(128 + k * 28, 142 - f.ol * 2); c.lineTo(128 + k * 10, 140); c.stroke(); });
  c.strokeStyle = f.ba === 1 || f.sk > 3 ? '#e9a99a' : '#8c3f36'; c.lineWidth = 4; c.beginPath(); c.arc(128, 174, 12, .5, Math.PI - .5); c.stroke();
  const cell = (k, h, h2, y) => { const x = BN_U.indexOf(k) * 32; rc(x, 224, 32, 32, h); if (h2) rc(x, y, 32, 9, h2); }; cell('pele', sk); cell('calcao', o.sh, o.sh === o.a ? o.b : o.a, 248); cell('meia', o.so, o.so === o.a ? o.b : o.a, 224); cell('chuteira', o.gk || o.ref ? '#15181d' : ['#f4f6f8', '#ff5a1f', '#c8f03c', '#15181d', '#33b6ff'][(o.no || 0) % 5]); cell('manga', o.a, o.b, 247); cell('cabelo', hr); cell('mao', o.gk ? '#ffffff' : sk); cell('gola', o.b);
}

// ===================== movimento =====================
const bnRot = (q, i, x, y, z, o) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], u = 2 * (b * z - c * y), v = 2 * (c * x - a * z), t = 2 * (a * y - b * x); o[0] = x + w * u + b * t - c * v; o[1] = y + w * v + c * u - a * t; o[2] = z + w * t + a * v - b * u; };
const bnMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
let _bnC = null; const bnClips = () => { if (_bnC) return _bnC; const s = atob(BN_C), d = new Int8Array(s.length); for (let i = 0; i < s.length; i++) d[i] = s.charCodeAt(i); let o = 0; _bnC = {}; BN_L.forEach(([k, n, t]) => { _bnC[k] = { n, t, d: d.subarray(o, o + n * 68) }; o += n * 68; }); return _bnC; };
const _bnP = new Float32Array(68), _bnA = new Float32Array(68);
function bnAt(k, u, loop, out) {   // pose do clipe k no ponto u (0 a 1)
  const c = bnClips()[k], x = loop ? ((u % 1) + 1) % 1 * c.n : Math.max(0, Math.min(1, u)) * (c.n - 1), i = Math.floor(x) % c.n, j = loop ? (i + 1) % c.n : Math.min(c.n - 1, i + 1), f = x - Math.floor(x), d = c.d;
  for (let b = 0; b < 68; b += 4) { const p = i * 68 + b, q = j * 68 + b, s = b < 64 && d[p] * d[q] + d[p + 1] * d[q + 1] + d[p + 2] * d[q + 2] + d[p + 3] * d[q + 3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) out[b + e] = (d[p + e] * (1 - f) + d[q + e] * s * f) / 127; }
}
function bnMix(k, u, loop, w, a, z) {   // soma um clipe à pose atual com peso w, nos ossos de a até z
  if (w < .01) return; bnAt(k, u, loop, _bnA); for (let b = (a || 0) * 4; b < (z == null ? 68 : z * 4); b += 4) { const s = b < 64 && _bnP[b] * _bnA[b] + _bnP[b + 1] * _bnA[b + 1] + _bnP[b + 2] * _bnA[b + 2] + _bnP[b + 3] * _bnA[b + 3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) _bnP[b + e] += (_bnA[b + e] * s - _bnP[b + e]) * w; }
}
// p: a peça do campo (hx, hy, sp, cr, dv, da, fl); guarda em p.b3 o andamento da animação. rt: tempo de tela
function bnPose(p, rt, hop, seed, Q, O) {
  const s = p.b3 || (p.b3 = { f: seed * .37 % 1, i: seed * .61 % 1, k: 0, c: 0, h: 0 }), v = Math.min(1, p.sp / .3), k = Math.min(1, rt * 12), go = Math.min(1, v / .16), rn = Math.max(0, Math.min(1, (v - .22) / .3));
  s.f += rt * (.75 + .95 * v); s.i += rt * .55; if (p.kt) { s.k = 1; p.kt = 0; } if (s.k > 0) s.k = Math.max(0, s.k - rt * 2.1); s.c += ((p.cr > 0 ? 1 : 0) - s.c) * k; s.h += ((hop ? 1 : 0) - s.h) * Math.min(1, rt * 7);
  bnAt('idle', s.i, true, _bnP); bnMix('walk', s.f, true, go * (1 - rn)); bnMix('run', s.f, true, rn); if (s.k > 0) { const u = 1 - s.k; bnMix('kick', .18 + u * .8, false, Math.min(1, u * 9) * Math.min(1, s.k * 3)); }
  if (s.h > .01) bnMix('festa', s.i * 1.5, true, s.h, go > .5 ? 1 : 0, go > .5 ? 10 : 17); if (s.c > .01) bnMix('chao', 0, false, s.c); const dv = p.dv > 0 ? Math.min(1, (1 - p.dv) * 6) * Math.min(1, p.dv * 3) : 0; if (p.up) bnMix('festa', .4, false, 1, 4, 10); if (dv) bnMix('festa', .4, false, dv, 1, 10);
  // corpo inteiro: para onde olha, inclinação da corrida, carrinho e mergulho
  const yaw = Math.atan2(p.hx, p.hy) + (p.fl > 0 ? p.fl * 6.2832 : 0), ln = rn * .16 * (1 - s.c) - s.c * .25; let g = bnMul([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], [Math.sin(ln / 2), 0, 0, Math.cos(ln / 2)]); let ty = 0, tz = 0;
  if (dv) { const a = p.da * 1.35 * dv, u = 1 - p.dv; g = bnMul([Math.sin(a / 2), 0, 0, Math.cos(a / 2)], g); ty = .25 * dv + Math.sin(Math.min(1, u * 1.8) * Math.PI) * .7; tz = -p.da * .5 * dv; }
  if (hop) ty += Math.abs(Math.sin(s.i * 9 + seed)) * .45 * s.h;
  const fc = (1 - s.h) * (1 - dv) * (p.up ? 0 : 1) * .17, t = [0, 0, 0], hy = .8 + _bnP[65] * 1.95; bnRot(g, 0, _bnP[64], hy, _bnP[66], t); const X = []; X[0] = [t[0], t[1] + ty, t[2] + tz];
  for (let b = 0; b < 16; b++) { const i = b * 4, l = Math.hypot(_bnP[i], _bnP[i + 1], _bnP[i + 2], _bnP[i + 3]) || 1; let q = [_bnP[i] / l, _bnP[i + 1] / l, _bnP[i + 2] / l, _bnP[i + 3] / l]; if (b > 3 && b < 10) q = bnMul([0, 0, b < 7 ? -fc : fc, 1], q); q = bnMul(g, q);   // braços mais junto do corpo que no original
    Q.set(q, i); const S = BN_S[b];
    if (b) { const P_ = BN_S[S[0]]; bnRot(Q, S[0] * 4, S[1] - P_[1], S[2] - P_[2], S[3] - P_[3], t); const w = X[S[0]]; X[b] = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; }
    bnRot(Q, i, S[1], S[2], S[3], t); O[i] = X[b][0] - t[0]; O[i + 1] = X[b][1] - t[1]; O[i + 2] = X[b][2] - t[2]; }
}

// ===================== WebGL =====================
const BN_VS = `attribute vec3 p,n,b;attribute vec2 t;uniform vec4 Q[16],O[16];uniform vec4 P;uniform vec4 C;varying vec2 u;varying float l;
vec3 rt(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){int a=int(b.x+.5),e=int(b.y+.5);vec4 qa=Q[a],qe=Q[e];vec3 w=mix(rt(qa,p)+O[a].xyz,rt(qe,p)+O[e].xyz,b.z),m=normalize(mix(rt(qa,n),rt(qe,n),b.z));
if(P.w>.5){w=vec3(w.x+w.y*.36,.0,w.z-w.y*.1);}
u=t;float r=dot(m,vec3(0.,C.w,C.z));l=(.66+.46*max(0.,dot(m,vec3(-.42,.8,.43))))*(.62+.38*smoothstep(.0,.42,r));
float sy=P.y+P.z*(w.z*C.w-w.y*C.z),d=P.y*C.z/C.w+P.z*(w.z*C.z+w.y*C.w);gl_Position=vec4((P.x+P.z*w.x)/C.x*2.-1.,1.-sy/C.y*2.,.95-d/C.y*.95,1.);}`;
const BN_FS = `precision mediump float;varying vec2 u;varying float l;uniform sampler2D T;uniform float K;void main(){if(K>.5)gl_FragColor=vec4(0.,0.,0.,.36);else gl_FragColor=vec4(min(texture2D(T,u).rgb*l,1.),1.);}`;
function bnGet() {   // um só WebGL para todas as partidas: os aparelhos limitam quantos podem existir
  if (BN.off) return null; if (BN.b !== undefined) return BN.b; BN.b = null;
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, antialias: true, stencil: true, depth: true, powerPreference: 'low-power' }); if (!gl || gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) < 64) return null;
    const pr = gl.createProgram(); [[gl.VERTEX_SHADER, BN_VS], [gl.FRAGMENT_SHADER, BN_FS]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    const M = bnMesh(), un = k => gl.getUniformLocation(pr, k), U = { Q: un('Q'), O: un('O'), P: un('P'), C: un('C'), K: un('K') }; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.i, gl.STATIC_DRAW);
    [['p', 3, 0], ['n', 3, 12], ['b', 3, 24], ['t', 2, 36]].forEach(([k, n, o]) => { const a = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 44, o); });
    gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const tx = document.createElement('canvas'); tx.width = tx.height = 256; const tc = tx.getContext('2d'), Q = new Float32Array(64), O = new Float32Array(64); let tex = new Map();
    cv.addEventListener('webglcontextlost', () => { BN.b = null; b.lost = true; });
    const b = { cv, lost: false,
      reset() { tex.forEach(t => gl.deleteTexture(t)); tex = new Map(); },
      skin(k, o) { let t = tex.get(k); if (t) return t; if (tex.size > 60) b.reset(); bnPaint(tc, o()); t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tx); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); tex.set(k, t); return t; },
      // l: [{ p: peça, x, y: pés no canvas em pontos, s: tamanho, k: chave da textura, o: função com as cores, hr: cabelo, hop, seed }]
      draw(w, h, l, rt) {
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.uniform4f(U.C, w, h, BN_E[0], BN_E[1]);
        l.forEach(e => { bnPose(e.p, rt, e.hop, e.seed, Q, O); if (e.x < -e.s * 2 || e.x > w + e.s * 2 || e.y < -e.s || e.y > h + e.s * 3) return; gl.uniform4fv(U.Q, Q); gl.uniform4fv(U.O, O); const r = M.rg[e.hr] || M.rg[0];
          gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 1, 255); gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(U.K, 1); gl.uniform4f(U.P, e.x, e.y, e.s, 1); gl.drawElements(gl.TRIANGLES, r[1], gl.UNSIGNED_SHORT, r[0]);   // sombra no gramado, sem escurecer duas vezes
          gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(U.K, 0); gl.uniform4f(U.P, e.x, e.y, e.s, 0); gl.bindTexture(gl.TEXTURE_2D, b.skin(e.k, e.o)); gl.drawElements(gl.TRIANGLES, r[1], gl.UNSIGNED_SHORT, r[0]); });
        return cv;
      } };
    BN.b = b;
  } catch (e) { BN.b = null; }
  return BN.b;
}

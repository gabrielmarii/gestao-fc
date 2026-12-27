/* Gestão FC: estádios em 3D em volta do campo e na abertura da partida.
   A planta de cada estádio (contorno de fora e abertura de dentro) vem do OpenStreetMap, © colaboradores do OpenStreetMap, licença ODbL, convertida por ferramentas/montar-estadios.py
   para arenas-dados.js. Anéis, cobertura, fachada, cadeiras e detalhes (arcos, torres, mastros) são montados aqui a partir da ficha de cada um. Sem planta, o estádio sai do tamanho e das cores do clube.
   WebGL próprio, sem biblioteca. Nas câmeras do jogo o estádio é desenhado uma vez e vira imagem; só a abertura é ao vivo. Só visual, sem Math.random. */
'use strict';
const EST_N = 96, EST_TR = Array.from({ length: EST_N }, (_, i) => [Math.cos(i / EST_N * 6.283185), Math.sin(i / EST_N * 6.283185)]);
const arnRgb = h => { const n = parseInt(h.slice(1), 16); return h.length === 4 ? [(n >> 8) * 17 / 255, (n >> 4 & 15) * 17 / 255, (n & 15) * 17 / 255] : [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const arnNz = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// ===================== qual estádio =====================
// ven: nome do local do jogo; t: mandante; neu: campo neutro
let _estI = null;
function arnOf(ven, t, neu) {
  if (!_estI) { _estI = { t: {}, n: [] }; EST_D.forEach(a => { a.t.forEach(n => { _estI.t[n] = a; }); a.nm.split('/').forEach(n => _estI.n.push([arnNz(n), a])); }); _estI.n.sort((a, b) => b[0].length - a[0].length); }
  const v = arnNz(ven), nm = t && (t.name || t.n), own = nm && _estI.t[nm], hit = v && _estI.n.find(q => v.includes(q[0])), home = !v || !!(t && t.arena && arnNz(t.arena) === v), a = home && !neu ? own : hit ? hit[1] : null;   // jogo em outro campo não usa o estádio do mandante
  if (a) return Object.assign({ nome: a.nm.split('/')[0] }, a.p ? 0 : arnGen(a.c, a.nm, t), a);
  const cap = (home && t && t.cap) || (neu ? 45000 : 14000); return Object.assign(arnGen(cap, nm || v || 'x', t), { nome: ven && !/^est[aá]dio?\b/i.test(ven) ? String(ven).split(/ \(|,/)[0] : ven || '' });
}
// estádio sem planta conhecida: forma sorteada pelo nome (sempre a mesma), do tamanho da capacidade
function arnGen(cap, nm, t) {
  let s = 7; for (const c of String(nm)) s = (s * 31 + c.charCodeAt(0)) % 9973; const r = k => esH(s, k), big = cap > 38000, mid = cap > 19000, c1 = (t && t.c1) || '#3a6ea5', ell = r(1) < .35, dp = Math.min(62, 12 + cap / 1050), I = [], O = [];
  EST_TR.forEach(([c, z]) => { const f = ell ? arnFld(c, z, 9 + r(2) * 5, 2.6) : arnFld(c, z, 7, 7), sd = arnSd(c, z), k = big || mid ? 1 : sd[0] === 'W' ? 1.15 : sd[0] === 'E' ? .8 : r(3) < .5 ? .55 : 0; I.push(f); O.push(!k || !big && !mid && sd[1] < .5 && r(4) < .6 ? 0 : f + dp * k); });
  return { t: [], nm: '', c: cap, h: big ? 17 + cap / 4200 : 5 + cap / 2100, T: big ? [.42] : [], I, O, s: [c1, r(5) < .5 ? '#d8dde2' : c1], r: big ? { k: r(6) < .55 ? 'EWNS' : 'EW', d: .62, c: '#d9dee3' } : { k: mid && r(7) < .4 ? 'EW' : 'W', d: .75, c: '#c9d0d6' }, a: { p: big ? 'vao' : 'liso', c: '#c9ccce', d: c1 }, l: big ? 0 : 4 };
}
const arnFld = (c, z, f, n) => 1 / Math.pow(Math.pow(Math.abs(c) / (52.5 + f), n) + Math.pow(Math.abs(z) / (34 + f), n), 1 / n);   // do meio do campo até f metros além das linhas; n: quanto o canto é quadrado
const arnSd = (c, z) => { const k = Math.abs(z) * 62 - Math.abs(c) * 44; return [k > 0 ? z < 0 ? 'E' : 'W' : c > 0 ? 'S' : 'N', Math.min(1, Math.abs(k) / 14), k > 0 ? c > 0 ? 'S' : 'N' : z < 0 ? 'E' : 'W']; };   // lado da arquibancada, quanto está longe do canto e o vizinho dele. E: em frente às câmeras de TV
function arnPlan(a) {   // desfaz a planta compactada: dois caracteres por medida, em base 36 (quartos de metro)
  if (a.I) return; const p = a.p, r = k => parseInt(p.substr(k * 2, 2), 36) / 4; a.I = []; a.O = []; for (let i = 0; i < EST_N; i++) { a.I.push(r(i * 2)); a.O.push(r(i * 2 + 1)); }
}
// ===================== malha =====================
// ficha: h altura da arquibancada; T onde cada anel começa (0 a 1); f distância da 1ª fila às linhas do campo quando a planta mostra a borda da cobertura; H altura por lado;
// s cadeiras por anel; r cobertura { k lados, c cor, d quanto cobre, h fora, i dentro, b abaulada, e parte de dentro translúcida, m vigas, mc cor delas }; a fachada { p desenho, c, d cores, h, z luz }; l torres de luz; x detalhes; q pista; w fundo máximo da arquibancada; mt mastros em volta [quantos, altura, cor, inclinação]
function arnMesh(a) {
  arnPlan(a); const V = [[], [], [], [], []], col = {}, C = h => col[h] || (col[h] = arnRgb(h)), RF = a.r || { k: '' }, h0 = a.y || 1.6, D = EST_TR;
  const tri = (p, q, r, m, c, e, uv, ht) => { let nx = (q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), ny = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]), nz = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); const l = Math.hypot(nx, ny, nz); if (l < 1e-6) return; const s = (nx * ht[0] + ny * ht[1] + nz * ht[2] < 0 ? -1 : 1) / l; nx *= s; ny *= s; nz *= s; [p, q, r].forEach((v, i) => V[m].push(v[0], v[1], v[2], nx, ny, nz, uv ? uv[i][0] : 0, uv ? uv[i][1] : 0, c[0], c[1], c[2], e)); };
  const quad = (p, q, r, s, m, c, e, ht, uv) => { tri(p, q, r, m, c, e, uv && [uv[0], uv[1], uv[2]], ht); tri(p, r, s, m, c, e, uv && [uv[0], uv[2], uv[3]], ht); };
  const pt = (i, r, y) => [D[i][0] * r, y, D[i][1] * r], UP = [0, 1, 0], box = (x0, y0, z0, x1, y1, z1, c, e) => { const P = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0]; [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0], [1, 0, 0]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], [0, 1, 0]]].forEach(f => quad(P(...f[0]), P(...f[1]), P(...f[2]), P(...f[3]), 0, c, e, f[4])); };
  const pipe = (P, r, c, e, n) => { n = n || 5; for (let k = 0; k < P.length - 1; k++) { const p = P[k], q = P[k + 1], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1, u = Math.abs(d[1] / l) > .9 ? [1, 0, 0] : [0, 1, 0], s = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], sl = Math.hypot(...s), a1 = s.map(v => v / sl), a2 = [(d[1] * a1[2] - d[2] * a1[1]) / l, (d[2] * a1[0] - d[0] * a1[2]) / l, (d[0] * a1[1] - d[1] * a1[0]) / l]; for (let j = 0; j < n; j++) { const o = [j, j + 1].map(j => { const t = j / n * 6.2832; return a1.map((v, i) => v * Math.cos(t) + a2[i] * Math.sin(t)); }), g = (b, o) => [b[0] + o[0] * r, b[1] + o[1] * r, b[2] + o[2] * r]; quad(g(p, o[0]), g(p, o[1]), g(q, o[1]), g(q, o[0]), 0, c, e, o[0]); } } };
  // por ângulo: frente e fundo da arquibancada, altura e onde há cobertura
  const Hs = a.H || {}, mul = D.map(([c, z]) => { const s = arnSd(c, z), m = Hs[s[0]] == null ? 1 : Hs[s[0]], n = Hs[s[2]] == null ? 1 : Hs[s[2]]; return m * (.5 + s[1] / 2) + n * (.5 - s[1] / 2); });
  const O = a.O, F = a.I.map((v, i) => { const f = a.f ? arnFld(D[i][0], D[i][1], a.f, a.n || 6) : v; return Math.min(Math.max(f, arnFld(D[i][0], D[i][1], 3, 9)), Math.max(1, O[i] - 5)); }), on = i => O[i] > 0, sg = i => { const j = (i + 1) % EST_N; return on(i) && on(j) && Math.abs(O[i] - O[j]) < 34; };
  const wd = a.w || a.h * 1.8 + 6, B = i => Math.min(O[i] - Math.min(4, (O[i] - F[i]) * .1), F[i] + wd / Math.max(Math.abs(D[i][0]), Math.abs(D[i][1]))), H = i => a.h * mul[i], T = [0].concat(a.T || [], 1), nt = T.length - 1, gp = nt > 1 ? .07 : 0;
  const prof = i => { const L = [], h = H(i) - h0, w = u => (1 - gp * (nt - 1)) * (.72 * u + .28 * u * u); for (let k = 0; k < nt; k++) L.push([F[i] + (B(i) - F[i]) * Math.max(0, T[k] - (k ? .035 : 0)), h0 + h * (w(T[k]) + gp * k), F[i] + (B(i) - F[i]) * T[k + 1], h0 + h * (w(T[k + 1]) + gp * k)]); return L; };
  const PR = O.map((o, i) => on(i) ? prof(i) : null), st = a.s && a.s.length ? a.s : ['#8b949e'], conc = C(a.k || '#9ba1a6'), cs = 1.5, LED = C(a.b || '#e8ecef');
  const rk = RF.k === '*' ? 'EWNS' : RF.k || '', cr = O.map((o, i) => { if (!on(i)) return 0; const s = arnSd(D[i][0], D[i][1]); return rk.includes(s[0]) && (s[1] > .55 || rk.includes(s[2])) ? 1 : 0; }), rs = i => cr[i] && cr[(i + 1) % EST_N] && sg(i);
  const yo = i => (RF.h || a.h + 4) * (RF.fl ? 1 : mul[i]), yi = i => (RF.i || (RF.h || a.h + 4) + 1.5) * (RF.fl ? 1 : mul[i]), ri = i => RF.d ? O[i] + (F[i] - O[i]) * RF.d : Math.max(a.I[i], F[i] - 2);
  let U = 0, UF = 0; const ft = a.a || {}, fh = i => ft.h ? ft.h * (RF.fl ? 1 : mul[i]) : cr[i] ? yo(i) : H(i) + 1.2;
  for (let i = 0; i < EST_N; i++) {
    const j = (i + 1) % EST_N, am = (i + .5) / EST_N * 6.2832, ou = [Math.cos(am), 0, Math.sin(am)], iu = [-ou[0], .3, -ou[2]]; if (!sg(i)) { [[i, 1], [j, -1]].forEach(([e, d]) => { if (!on(e)) return; const p = PR[e], ht = [-D[e][1] * d, 0, D[e][0] * d], L = [[F[e], 0]]; p.forEach(q => L.push([q[0], q[1]], [q[2], q[3]])); L.push([O[e], H(e)], [O[e], 0]); for (let k = 1; k < L.length - 1; k++) tri(pt(e, L[0][0], L[0][1]), pt(e, L[k][0], L[k][1]), pt(e, L[k + 1][0], L[k + 1][1]), 0, conc, .5, null, ht); }); continue; }
    const pi = PR[i], pj = PR[j], du = Math.hypot(D[i][0] * (F[i] + O[i]) / 2 - D[j][0] * (F[j] + O[j]) / 2, D[i][1] * (F[i] + O[i]) / 2 - D[j][1] * (F[j] + O[j]) / 2) / cs / 32, aw = a.neu ? D[i][0] > 0 : i > 77 && i < 87, gap = i % 6 === 5 && nt < 9;
    quad(pt(i, F[i], 0), pt(j, F[j], 0), pt(j, F[j], h0), pt(i, F[i], h0), 0, conc, .9, iu);
    for (let k = 0; k < nt; k++) { const p = pi[k], q = pj[k], vl = Math.hypot(p[2] - p[0], p[3] - p[1]) / cs / 24, v0 = k * .37, c = C(st[Math.min(k, st.length - 1)]), sh = rk ? 1 - k * .06 : 1;
      quad(pt(i, p[0], p[1]), pt(j, q[0], q[1]), pt(j, q[2], q[3]), pt(i, p[2], p[3]), aw ? 2 : 1, c, sh, UP, [[U, v0], [U + du, v0], [U + du, v0 + vl], [U, v0 + vl]]);
      if (k) { const b = pi[k - 1], d = pj[k - 1]; quad(pt(i, p[0], p[1] - a.h * gp), pt(j, q[0], q[1] - a.h * gp), pt(j, q[0], q[1] + .5), pt(i, p[0], p[1] + .5), 0, LED, 1, iu); quad(pt(i, p[0], p[1] - a.h * gp), pt(j, q[0], q[1] - a.h * gp), pt(j, d[2] + 3, d[3]), pt(i, b[2] + 3, b[3]), 0, C('#3a4048'), .6, iu); } }
    U += du;
    // fundo da arquibancada e fachada
    const li = pi[nt - 1], lj = pj[nt - 1], hi = fh(i), hj = fh(j), fk = ft.p === 'losa' ? 44 : 16, uf = Math.hypot(D[i][0] * O[i] - D[j][0] * O[j], D[i][1] * O[i] - D[j][1] * O[j]) / fk;
    quad(pt(i, li[2], li[3]), pt(j, lj[2], lj[3]), pt(j, O[j], cr[j] ? lj[3] + 2 : hj), pt(i, O[i], cr[i] ? li[3] + 2 : hi), 0, conc, .8, UP);
    quad(pt(i, O[i], 0), pt(j, O[j], 0), pt(j, O[j], hj), pt(i, O[i], hi), 3, C(ft.c || '#c4c8cc'), ft.z ? 1.3 : .6, ou, [[UF, 0], [UF + uf, 0], [UF + uf, hj / fk], [UF, hi / fk]]); UF += uf;
    if (rs(i)) {   // cobertura
      const ov = RF.o == null ? 1.5 : RF.o, a0 = ri(i), b0 = ri(j), a1 = O[i] + ov, b1 = O[j] + ov, L = RF.e ? [0, .3, .62, RF.e, 1] : [0, .35, .7, 1], th = RF.t || 1.4, yy = (y0, y1, u) => y0 + (y1 - y0) * u + (RF.b || 0) * Math.sin(u * 3.1416), cT = C(RF.c || '#dfe3e6'), cE = C(RF.c2 || '#f4f7f9');
      for (let k = 0; k < L.length - 1; k++) { const u = L[k], w = L[k + 1], A1 = pt(i, a1 + (a0 - a1) * u, yy(yo(i), yi(i), u)), B1 = pt(j, b1 + (b0 - b1) * u, yy(yo(j), yi(j), u)), A2 = pt(i, a1 + (a0 - a1) * w, yy(yo(i), yi(i), w)), B2 = pt(j, b1 + (b0 - b1) * w, yy(yo(j), yi(j), w)), gl = RF.e && k === L.length - 2, dn = p => [p[0], p[1] - th, p[2]], rib = RF.g && Math.floor(i / RF.g) % 2;
        quad(A1, B1, B2, A2, 0, gl ? cE : rib ? C(RF.gc || '#c3cad0') : cT, gl ? .75 : .2, UP); quad(dn(A1), dn(B1), dn(B2), dn(A2), 0, gl ? cE : C(RF.u || '#7d858d'), .7, [0, -1, 0]); if (k === L.length - 2) { quad(A2, B2, dn(B2), dn(A2), 0, C(RF.j || '#eef1f3'), .9, iu); if (!a.l) quad([A2[0], A2[1] - th, A2[2]], [B2[0], B2[1] - th, B2[2]], [B2[0], B2[1] - th - .7, B2[2]], [A2[0], A2[1] - th - .7, A2[2]], 0, C('#ffffff'), 2, iu); } }
      quad(pt(i, a1, yo(i)), pt(j, b1, yo(j)), pt(j, b1, yo(j) - th), pt(i, a1, yo(i) - th), 0, C(RF.j || '#eef1f3'), .4, ou);
      if (RF.m && i % RF.m === 0) pipe([0, .25, .5, .75, 1].map(u => pt(i, a1 + (a0 - a1) * u, yy(yo(i), yi(i), u) + (RF.mh || 1) * (1 - Math.abs(u - .3)))), RF.mr || .7, C(RF.mc || '#ffffff'), .3, 4);
    }
    if (a.v && i % a.v[0] === 0) { const w = a.v[1], hh = fh(i); pipe([pt(i, O[i] + w * .4, 0), pt(i, O[i] + w, hh * .6), pt(i, O[i] + w * .3, hh)], a.v[3] || .9, C(a.v[2] || '#d5d8db'), .3, 4); }   // costelas da fachada
  }
  if (a.mt) for (let k = 0; k < a.mt[0]; k++) { const i = Math.round(k / a.mt[0] * EST_N + 2) % EST_N, o = O[i] || 90, q = a.mt[3]; pipe([pt(i, o + 3, 0), pt(i, o + 3 + q * .4, a.mt[1])], .9, C(a.mt[2]), .8, 5); if (cr[i]) pipe([pt(i, o + 3 + q * .4, a.mt[1]), pt(i, ri(i) + 4, yi(i) + 1)], .3, C(a.mt[2]), .8, 3); }   // mastros com cabos
  // torres de luz
  if (a.l) { const n = a.l, at = n === 4 ? [10, 38, 58, 86] : Array.from({ length: n }, (_, i) => Math.round((i + .5) / n * EST_N)); at.forEach(i => { const r = (on(i) ? O[i] : arnFld(D[i][0], D[i][1], 12, 7)) + 5, x = D[i][0] * r, z = D[i][1] * r, y = Math.max(27, a.h * 1.55), k = Math.hypot(x, z), nx = -x / k, nz = -z / k, sx = -nz, sz = nx; pipe([[x, 0, z], [x, y, z]], .8, C(a.lc || '#aab2b9'), .3, 5); const w = 5, P_ = (u, v, o) => [x + sx * u + nx * o, y + v - o * .3, z + sz * u + nz * o]; quad(P_(-w, 0, 1), P_(w, 0, 1), P_(w, 7, 1), P_(-w, 7, 1), 0, C('#fffdf2'), 2, [nx, 0, nz]); quad(P_(-w, 0, .5), P_(w, 0, .5), P_(w, 7, .5), P_(-w, 7, .5), 0, C('#59626b'), .3, [-nx, 0, -nz]); }); }
  // detalhes que fazem reconhecer o estádio
  (a.x || []).forEach(q => { const k = q[0];
    if (k === 'arco') { const [, x0, z0, x1, z1, y, r, c, tx, tz] = q, P_ = []; for (let i = 0; i <= 22; i++) { const u = i / 22, s = Math.sin(u * 3.1416); P_.push([x0 + (x1 - x0) * u + (tx || 0) * s, y * Math.sqrt(1 - Math.pow(2 * u - 1, 2)), z0 + (z1 - z0) * u + (tz || 0) * s]); } pipe(P_, r, C(c), .9, 6); }
    else if (k === 'cil') { const [, x, z, r, y, c, tp] = q; pipe([[x, 0, z], [x, y, z]], r, C(c), .35, 12); for (let i = 0; i < 12; i++) { const g = i => [x + Math.cos(i / 12 * 6.2832) * r, y, z + Math.sin(i / 12 * 6.2832) * r]; tri([x, y, z], g(i), g(i + 1), 0, C(tp || c), .3, null, UP); } }
    else if (k === 'cir') pipe([pt(q[1], O[q[1]] + q[2] * .6, 0), pt(q[1], O[q[1]] + q[2] * .6, q[3])], q[2], C(q[4]), .35, 12);   // torre redonda encostada na fachada
    else if (k === 'mas') { const [, x, z, y, c, r, tx, tz] = q; pipe([[x, 0, z], [x + (tx || 0), y, z + (tz || 0)]], r || 1, C(c), .8, 5); }
    else if (k === 'cab') pipe([[q[1], q[2], q[3]], [q[4], q[5], q[6]]], q[8] || .3, C(q[7]), .8, 3);
    else if (k === 'cx') box(q[1], q[2], q[3], q[4], q[5], q[6], C(q[7]), q[8] == null ? .35 : q[8]);
    else if (k === 'mor') for (let i = 0; i < 14; i++) { const g = u => [q[1] + Math.cos(u / 14 * 6.2832) * q[3], 0, q[2] + Math.sin(u / 14 * 6.2832) * q[3]], w = (u, s) => { const e = g(u); return [q[1] + (e[0] - q[1]) * s, q[4] * (s > .7 ? .5 : .88), q[2] + (e[2] - q[2]) * s]; }, t = [q[1], q[4], q[2]], c = C(q[5] || '#2f5a35'), ht = [Math.cos((i + .5) / 14 * 6.2832), .6, Math.sin((i + .5) / 14 * 6.2832)]; quad(g(i), g(i + 1), w(i + 1, .75), w(i, .75), 0, c, 0, ht); quad(w(i, .75), w(i + 1, .75), w(i + 1, .42), w(i, .42), 0, c, 0, ht); tri(w(i, .42), w(i + 1, .42), t, 0, c, 0, null, ht); }
  });
  // chão: gramado e o que há até a 1ª fila; em volta, a cidade
  const gx = Math.max(...F.map((r, i) => on(i) ? Math.abs(D[i][0]) * r : 0), 66) + 4, gz = Math.max(...F.map((r, i) => on(i) ? Math.abs(D[i][1]) * r : 0), 46) + 4; quad([-gx, .02, -gz], [gx, .02, -gz], [gx, .02, gz], [-gx, .02, gz], 4, [1, 1, 1], 1, UP, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  const mo = Math.max(...O), g0 = C('#5d6367'), g1 = C('#48524a'); for (let i = 0; i < 48; i++) { const g = (k, r, y) => [Math.cos(k / 48 * 6.2832) * r, y, Math.sin(k / 48 * 6.2832) * r]; tri([0, -.1, 0], g(i, mo + 45, -.1), g(i + 1, mo + 45, -.1), 0, g0, .1, null, UP); quad(g(i, mo + 45, -.1), g(i + 1, mo + 45, -.1), g(i + 1, 1400, -.1), g(i, 1400, -.1), 0, g1, 0, UP); }
  const nb = V[0].length; for (let i = 0; i < 260; i++) { const t = esH(i, 1) * 6.2832, r = mo + 62 + Math.pow(esH(i, 2), 1.4) * 520, x = Math.cos(t) * r, z = Math.sin(t) * r; if (i % 3 === 0) { const s = 4 + esH(i, 4) * 5; box(x - s, 0, z - s, x + s, s * 1.3, z + s, C(['#2f5b34', '#3b6a3a', '#28502f'][i % 3 + Math.floor(esH(i, 9) * 2)]), 0); continue; } const w = 7 + esH(i, 3) * 13, l = 7 + esH(i, 4) * 13, y = 5 + Math.pow(esH(i, 5), 3) * (r < mo + 230 ? Math.min(a.ct || 42, 12) : a.ct || 42); box(x - w, 0, z - l, x + w, y, z + l, C(['#a9a49b', '#c0bab0', '#8f959b', '#b39a86', '#9aa3aa'][Math.floor(esH(i, 6) * 5)]), 0); }
  return { V: V.map(v => new Float32Array(v)), nb: nb / 12, gx, gz, mo, top: Math.max(a.h, RF.h || 0), h0, F, O, on, row: (i, u) => { const L = PR[i], p = L[Math.min(L.length - 1, Math.floor(u * L.length))], v = u * L.length % 1; return [p[0] + (p[2] - p[0]) * v, p[1] + (p[3] - p[1]) * v]; }, vis: i => { const p = PR[i][PR[i].length - 1]; return [[p[2], p[3]]]; } };
}
// ===================== imagens da malha =====================
function arnCrowd(c, k, fill, f) {   // torcida: 32 pessoas por 24 fileiras; o que fica transparente mostra a cadeira
  const S = 16, R_ = 24, h = 512 / R_; c.clearRect(0, 0, 512, 512); for (let r = 0; r < R_; r++) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, r * h, 512, h * .16); for (let i = 0; i < 32; i++) { if (i === 15 || i === 31) { c.fillStyle = 'rgba(205,208,210,.5)'; c.fillRect(i * S + 3, r * h, S - 6, h); continue; } const a = esH(i, r), b = esH(i, r + 40), m = b * 7 % 1; if (a > fill) continue; const x = i * S + S / 2 + (r % 2 ? 2 : -2), y = r * h + h * ((b < .5) === !f ? .02 : .24);
    c.fillStyle = 'rgba(14,18,24,.72)'; c.fillRect(i * S, r * h, S, h); c.fillStyle = m < .66 ? k[0] : m < .84 ? k[1] : m < .93 ? '#e8edf2' : '#39424e'; c.fillRect(x - 6.5, y + h * .28, 13, h * .6); c.fillStyle = RS_SK[Math.floor(esH(i, r + 80) * 6)]; c.beginPath(); c.arc(x, y + h * .16, 4.6, 0, 7); c.fill(); } }
}
function arnFac(c, f) {   // fachada: quadro de 16 m por 16 m
  const a = f.c || '#c4c8cc', b = f.d || '#7f878e', p = f.p || 'liso', W = 256, R_ = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); }; R_(0, 0, W, W, a);
  if (p === 'vao') for (let y = 0; y < 4; y++) { R_(0, y * 64 + 18, W, 40, b); for (let x = 0; x < 4; x++) R_(x * 64, y * 64 + 14, 12, 48, a); for (let x = 0; x < 8; x++) if (esH(x, y) > .4) R_(x * 32 + 14, y * 64 + 24, 12, 14, 'rgba(255,226,160,.85)'); }   // vãos entre pilares
  else if (p === 'vidro') { R_(0, 0, W, W, b); for (let y = 0; y < 4; y++) { R_(0, y * 64, W, 20, a); for (let x = 0; x < 8; x++) { R_(x * 32, y * 64 + 20, 3, 44, a); if (esH(x, y) > .72) R_(x * 32 + 3, y * 64 + 20, 29, 44, 'rgba(255,240,205,.35)'); } } }   // faixas de vidro entre lajes
  else if (p === 'lama') for (let y = 0; y < 8; y++) { R_(0, y * 32, W, 9, b); R_(0, y * 32 + 9, W, 3, 'rgba(255,255,255,.35)'); }   // lâminas deitadas
  else if (p === 'ripa') for (let x = 0; x < 16; x++) { R_(x * 16, 0, 6, W, b); R_(x * 16 + 6, 0, 2, W, 'rgba(255,255,255,.3)'); }   // ripas em pé
  else if (p === 'losa') { c.strokeStyle = b; c.lineWidth = 7; for (let i = -4; i < 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 256, 256); c.moveTo(i * 64 + 256, 0); c.lineTo(i * 64, 256); c.stroke(); } for (let x = 0; x < 5; x++) for (let y = 0; y < 9; y++) { const X = x * 64 + (y % 2 ? 32 : 0), Y = y * 32, g = c.createRadialGradient(X, Y, 2, X, Y, 30); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - 32, Y - 32, 64, 64); } }   // almofadas em losango
  else if (p === 'tijo') { for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) R_(x * 32 + (y % 2 ? -16 : 0), y * 16, 30, 14, esH(x, y) > .5 ? a : b); for (let x = 0; x < 4; x++) R_(x * 64 + 20, 150, 24, 60, '#2c3036'); }
  else if (p === 'pain') { R_(0, 0, W * .5, W, b); for (let x = 0; x < 8; x++) R_(x * 32, 0, 2, W, 'rgba(0,0,0,.16)'); R_(0, 126, W, 5, 'rgba(0,0,0,.2)'); }   // painéis largos nas duas cores
  else { R_(0, 0, W, 6, b); R_(0, 128, W, 5, b); for (let x = 0; x < 2; x++) R_(x * 128, 0, 5, W, b); }
}
function arnGround(c, m, a) {   // gramado visto de cima, com pista quando houver
  const W = 1024, sx = W / (m.gx * 2), sz = W / (m.gz * 2), X = x => (x + m.gx) * sx, Z = z => (z + m.gz) * sz, el = (rx, rz, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(W / 2, W / 2, rx * sx, rz * sz, 0, 0, 7); c.fill(); }; c.fillStyle = a.q ? '#77807f' : a.g || '#2a7a3e'; c.fillRect(0, 0, W, W);
  if (a.q) { const k = a.q === 1 ? '#a8492f' : a.q; const st = (o, k) => { c.fillStyle = k; c.beginPath(); const r = 37 + o, L = 43; c.ellipse(X(-L), W / 2, r * sx, r * sz, 0, Math.PI / 2, Math.PI * 1.5); c.ellipse(X(L), W / 2, r * sx, r * sz, 0, -Math.PI / 2, Math.PI / 2); c.fill(); }; st(9.5, k); for (let i = 1; i < 7; i++) { st(9.5 - i * 1.35, i % 2 ? '#c9745a' : k); st(9.5 - i * 1.35 - .14, k); } st(0, '#2a7a3e'); }
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#1b7339' : '#218a45'; c.fillRect(X(-52.5 + i * 8.75), Z(-34), 8.75 * sx + 1, 68 * sz); } c.save(); c.setTransform(sx, 0, 0, sz, W / 2, W / 2); c.strokeStyle = '#fff'; c.lineWidth = .55; c.strokeRect(-52.5, -34, 105, 68); c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 34); c.stroke(); c.beginPath(); c.arc(0, 0, 9.15, 0, 7); c.stroke(); [-1, 1].forEach(s => { c.strokeRect(s > 0 ? 36 : -52.5, -20.15, 16.5, 40.3); c.strokeRect(s > 0 ? 47 : -52.5, -9.16, 5.5, 18.32); c.beginPath(); c.arc(s * 41.5, 0, 9.15, s > 0 ? Math.PI - .93 : -.93, s > 0 ? Math.PI + .93 : .93); c.stroke(); }); c.restore();
}
// ===================== WebGL =====================
const EST_VS = `attribute vec3 p,n;attribute vec2 t;attribute vec4 c;uniform mat4 M;uniform vec3 E;varying vec3 w,m;varying vec2 u;varying vec4 k;varying float f;void main(){w=p;m=n;u=t;k=c;f=distance(p,E);gl_Position=M*vec4(p,1.);}`;
const EST_FS = `precision highp float;varying vec3 w,m;varying vec2 u;varying vec4 k;varying float f;uniform sampler2D T;uniform float K,Z;uniform vec3 S,A,B,L,G;uniform vec4 X;
void main(){if(w.y>.5&&dot(w,X.xyz)>X.w)discard;vec3 c=k.rgb;float e=k.a;
if(K>2.5)c=texture2D(T,u).rgb;
else if(K>.5){vec4 q=texture2D(T,u);c=mix(c*(.8+.2*step(.5,fract(u.y*24.))),q.rgb/max(q.a,.01),q.a);vec2 g=floor(u*vec2(32.,24.));float h=fract(sin(dot(g,vec2(12.98,78.23))+floor(Z*7.)*3.17)*43758.5);if(Z>0.&&h>.9988)c=vec3(2.2);}
vec3 l=A+B*max(0.,dot(normalize(m),S))+L*min(e,1.3);if(e>1.6)l=vec3(1.);c*=l;c=mix(c,G,clamp((f-380.)/900.,0.,1.)*step(.5,A.x+9.*step(0.,f-1.)));gl_FragColor=vec4(c,1.);}`;
const EST = { b: undefined };
const arnMul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
function arnCam(e, at, asp, fov) {   // câmera em perspectiva
  const z = [e[0] - at[0], e[1] - at[1], e[2] - at[2]], lz = Math.hypot(...z); z.forEach((v, i) => { z[i] = v / lz; }); const x = [z[2], 0, -z[0]], lx = Math.hypot(...x) || 1; x[0] /= lx; x[2] /= lx; const y = [z[1] * x[2], z[2] * x[0] - z[0] * x[2], -z[1] * x[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], f = 1 / Math.tan(fov / 2), n = 4, r = 2400;
  return arnMul([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]);
}
function arnGet() {
  if (EST.b !== undefined) return EST.b; EST.b = null;
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: true, powerPreference: 'low-power' }); if (!gl) return null; const pr = gl.createProgram(); [[gl.VERTEX_SHADER, EST_VS], [gl.FRAGMENT_SHADER, EST_FS]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    const un = k => gl.getUniformLocation(pr, k), U = {}; 'MEKZSABLGX'.split('').forEach(k => { U[k] = un(k); }); const at = [['p', 3, 0], ['n', 3, 12], ['t', 2, 24], ['c', 4, 32]].map(([k, n, o]) => [gl.getAttribLocation(pr, k), n, o]); at.forEach(q => gl.enableVertexAttribArray(q[0])); gl.enable(gl.DEPTH_TEST);
    const bf = [0, 1, 2, 3, 4].map(() => gl.createBuffer()), tx = [0, 1, 2, 3, 4, 5, 6].map(() => gl.createTexture()); let m = null, key = '';
    const load = (i, s, f) => { const q = document.createElement('canvas'); q.width = q.height = s; f(q.getContext('2d')); gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, i === 3 ? 1 : 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); };
    const b = { cv, lost: false, get m() { return m; },
      set(a, kit, fill) { const k = [a.nome, kit.flat().join(), fill.toFixed(2), a.neu ? 1 : 0].join('|'); if (k === key) return m; key = k; m = arnMesh(a); m.V.forEach((v, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, bf[i]); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); m['n' + i] = v.length / 12; }); m.V = null; [0, 1].forEach(f => [0, 1].forEach(j => load(f * 4 + j + 1, 512, c => arnCrowd(c, kit[j], fill, f)))); load(3, 256, c => arnFac(c, a.a || {})); load(4, 1024, c => arnGround(c, m, a)); return m; },
      // P: matriz; o: { e olho, nt noite, t relógio, f torcida em pé ou sentada, X corte [x, y, z, limite] do que passa de meio metro do chão, ci desenha a cidade }
      draw(w, h, P, o) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.M, false, P); gl.uniform3fv(U.E, o.e || [0, 0, 0]); gl.uniform1f(U.Z, o.t || 0); gl.uniform4fv(U.X, o.X || [0, 0, 0, 1]);
        const L = o.nt ? { S: [-.4, .8, .45], A: [.24, .27, .38], B: [.16, .18, .25], L: [.82, .82, .78], G: [.07, .1, .18] } : { S: [-.45, .72, .53], A: [.5, .53, .6], B: [.62, .58, .5], L: [.06, .06, .06], G: [.66, .76, .86] }; 'SABLG'.split('').forEach(k => gl.uniform3fv(U[k], L[k]));
        [4, 0, 3, 1, 2].forEach(i => { if (!m['n' + i]) return; gl.bindBuffer(gl.ARRAY_BUFFER, bf[i]); at.forEach(([a, n, f]) => gl.vertexAttribPointer(a, n, gl.FLOAT, false, 48, f)); gl.uniform1f(U.K, i); if (i) gl.bindTexture(gl.TEXTURE_2D, tx[o.f && i < 3 ? i + 4 : i]); gl.drawArrays(gl.TRIANGLES, 0, i ? m['n' + i] : o.ci === false ? m.nb : m.n0); }); return cv; } };
    cv.addEventListener('webglcontextlost', () => { b.lost = true; EST.b = null; }); EST.b = b;
  } catch (e) { EST.b = null; }
  return EST.b;
}
// volta aérea: u é o tempo em segundos; k de 0 (volta) a 1 (chegada na câmera do jogo)
function arnTour(b, w, h, u, k, nt) {
  const m = b.m, e = k * k * (3 - 2 * k), a = 2.5 + u * .16, r = m.mo * 1.75 + 30, sw = .5 + .5 * Math.cos(u * .35), R0 = r * (.82 + .18 * sw), y0 = m.top * 1.5 + 62 + 34 * (1 - sw), p0 = [Math.cos(a) * R0, y0, Math.sin(a) * R0], p1 = [0, 118, 120], q = p0.map((v, i) => v + (p1[i] - v) * e), asp = w / h, fv = (asp > 1.9 ? .62 : .74) - .1 * e; return b.draw(w, h, arnCam(q, [0, m.top * .28 * (1 - e), 6 * e], asp, fv), { e: q, nt, t: 1 + u, f: Math.floor(u * 2) % 2 });
}
// ===================== o estádio dentro da partida =====================
// o: opções de pchMake (H, A, ven, pub, hr); kit: cores dos dois times; fill: ocupação. Devolve null quando o aparelho não tem WebGL
function arnScene(o, kit, fill) {
  if (!arnGet()) return null; const neu = !!(o.pub && o.pub.neu), a = arnOf(o.ven, o.H, neu), hr = parseInt(o.hr, 10); a.neu = neu; let bk = null, key = '';
  const nt = hr ? hr >= 18 || hr < 6 : esH([...(a.nome + (o.A.name || o.A.n || ''))].reduce((s, c) => s + c.charCodeAt(0), 0), 3) > .35, on = () => { const b = arnGet(); if (!b) return null; b.set(a, kit, fill); return b; };
  // medidas do campo na tela: L = { x, y, fw, fh, W, H, d }, E = esView. Tudo aqui é na aproximação 1 e sem o passeio da câmera, que só empurra a imagem
  const geo = (L, E) => { const c = ES_CAM[E.i], q = E.k / c.z, m = E.m.map(v => v / q), ax = L.fw / 105, az = L.fh / 68, sv = az / ax * c.v, hs = ax * c.z * Math.sqrt(1 - sv * sv), h = L.H * c.h, W_ = Math.max(c.r ? L.H * c.z : L.W * c.z, L.W), r = c.r ? m[2] > 0 ? [0, -L.W * c.z * c.v - h, W_, L.W * c.z * c.v + h] : [-W_, -h, W_, L.W * c.z * c.v + h] : [0, -h, W_, L.H * c.z * c.v + h];
    const fx = x => L.x + (x + 52.5) * ax, fz = z => L.y + (z + 34) * az, at = (x, y, z) => [m[0] * fx(x) + m[2] * fz(z), m[1] * fx(x) + m[3] * fz(z) - y * hs], n = c.r ? m[2] > 0 ? [-1, 0] : [1, 0] : [0, 1]; return { q, r, at, n, sv, u: ax * c.z }; };
  const bake = (L, E) => {
    const k = [L.W, L.H, L.d, E.i, E.m[2] > 0 ? 1 : 0].join(); if (key === k && bk) return bk; const b = on(); if (!b) return null; const g = geo(L, E), [rx, ry, rw, rh] = g.r, M = b.m, z = Math.min(L.d, 2048 / rw, 1536 / rh), w = Math.round(rw * z), h = Math.round(rh * z), p0 = g.at(0, 0, 0), d = (i, v) => { const p = g.at(...v); return p[i] - p0[i]; }, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], sx = 2 / rw, sy = -2 / rh, ce = Math.sqrt(1 - g.sv * g.sv), dz = -1 / 900;
    const P = [X, Y, Z].map((v, i) => [d(0, v) * sx, d(1, v) * sy, (i === 1 ? g.sv : (i ? g.n[1] : g.n[0]) * ce) * dz, 0]).flat().concat((p0[0] - rx) * sx - 1, (p0[1] - ry) * sy + 1, 0, 1);
    const near = g.n[0] ? 54.5 : 36, im =   // a arquibancada do lado de cá da câmera não é desenhada: taparia o campo
      [0, 1].map(f => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = nt ? '#0c1220' : '#8fb4d2'; x.fillRect(0, 0, w, h); x.drawImage(b.draw(w, h, P, { nt, f, X: [g.n[0], 0, g.n[1], near] }), 0, 0); return c; });
    // linha da frente da arquibancada do fundo e quanto dela aparece na tela
    const c0 = g.n[0] ? g.n[0] > 0 ? 48 : 0 : 72, fr = []; for (let j = -17; j <= 17; j++) { const i = (c0 + j + EST_N) % EST_N; if (M.on(i)) fr.push(g.at(EST_TR[i][0] * M.F[i], M.h0 + .5, EST_TR[i][1] * M.F[i])); } fr.sort((p, q) => p[0] - q[0]);
    const top = M.on(c0) ? M.vis(c0).map(v => g.at(EST_TR[c0][0] * v[0], v[1], EST_TR[c0][1] * v[0])[1]) : [0], cen = M.on(c0) ? g.at(EST_TR[c0][0] * M.F[c0], M.h0 + .5, EST_TR[c0][1] * M.F[c0]) : null, pts = []; for (let i = 0; i < 70; i++) { const j = (c0 + Math.round((esH(i, 21) - .5) * 34) + EST_N) % EST_N; if (M.on(j)) { const u = esH(i, 22), v = M.row(j, u); pts.push(g.at(EST_TR[j][0] * v[0], v[1] + 1, EST_TR[j][1] * v[0])); } }
    key = k; return bk = { im, r: g.r, u: g.u, fr, pts, vis: cen ? Math.max(0, cen[1] - Math.max(...top)) : 0, cen };
  };
  return {
    nome: a.nome, nt, bake,
    // arquibancada, cobertura e arredores numa imagem só; hot: gol agora
    back(c, L, E, t, hot) {
      const B = bake(L, E); if (!B) return null; const q = E.k / ES_CAM[E.i].z, [x, y, w, h] = B.r, ox = E.m[4], oy = E.m[5]; c.save(); c.setTransform(L.d, 0, 0, L.d, L.sx || 0, L.sy || 0); c.drawImage(B.im[Math.floor(t * (hot ? 7 : 1.3)) % 2], ox + x * q, oy + y * q, w * q, h * q);
      if (hot && !noMotion()) { const n = Math.floor(t * 14); c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const p = B.pts[(n * 17 + i * 23) % B.pts.length]; if (!p) break; const X = ox + p[0] * q, Y = oy + p[1] * q, r = Math.max(1, L.H / 260) * (1 + i % 3 * .4); c.globalAlpha = .35; c.beginPath(); c.arc(X, Y, r * 2.4, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); } } c.restore();
      const F = B.fr, at = X => { const v = (X - ox) / q; if (!F.length) return 0; let i = 0; while (i < F.length - 2 && F[i + 1][0] < v) i++; const p = F[i], s = F[Math.min(i + 1, F.length - 1)], k = s[0] > p[0] ? Math.max(0, Math.min(1, (v - p[0]) / (s[0] - p[0]))) : 0; return oy + (p[1] + (s[1] - p[1]) * k) * q; };
      return B.cen && B.vis > B.u * 4 ? { at, m: B.u * q, vis: B.vis * q, x0: ox + F[0][0] * q, x1: ox + F[F.length - 1][0] * q } : null;   // para as bandeiras e o mosaico de esFans
    },
    // abertura: volta aérea. u: segundos; k: 0 a 1, descida até a câmera do jogo
    tour(c, W, H, d, u, k) { const b = on(); if (!b) return false; const g = c.createLinearGradient(0, 0, 0, H); if (nt) { g.addColorStop(0, '#060c1a'); g.addColorStop(.3, '#22335a'); g.addColorStop(.6, '#1a2740'); } else { g.addColorStop(0, '#4f8fc8'); g.addColorStop(.45, '#a9c2dc'); } c.fillStyle = g; c.fillRect(0, 0, W, H); const z = Math.min(d, 1600 / W); c.drawImage(arnTour(b, Math.round(W * z), Math.round(H * z), u, k, nt), 0, 0, W, H); if (nt) { const e = 1 - k, y = H * (.44 + .06 * k), r = W * (.34 + .3 * k); c.save(); c.globalCompositeOperation = 'lighter'; c.translate(W / 2, y); c.scale(1, .5); const q = c.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(210,228,255,${.3 * e})`); q.addColorStop(.5, `rgba(160,190,240,${.12 * e})`); q.addColorStop(1, 'rgba(120,150,220,0)'); c.fillStyle = q; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); } return true; },
    card(c, W, H, sub, al, cor) {   // nome do estádio
      const f = Math.max(17, Math.round(H * .095)), f2 = Math.max(12, Math.round(H * .055)), ft = (p, w) => `${w} ${p}px Rajdhani,'Arial Narrow',system-ui,sans-serif`, x = Math.round(H * .07), y = H - x; c.save(); c.globalAlpha = al; const g = c.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, 'rgba(4,8,14,0)'); g.addColorStop(1, 'rgba(4,8,14,.78)'); c.fillStyle = g; c.fillRect(0, H * .6, W, H * .4); c.fillStyle = cor; c.fillRect(x, y - f - f2 * 1.25, 4, f + f2 * 1.35); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; let p = f; c.font = ft(p, 700); while (p > 12 && c.measureText(a.nome).width > W - x * 2 - 14) c.font = ft(--p, 700); c.fillText(a.nome, x + 13, y - f2 * 1.35); c.font = ft(f2, 600); c.fillStyle = '#d5dee8'; c.fillText(sub, x + 13, y - f2 * .1); c.restore();
    }
  };
}
function arnHr() { try { const m = nextUserMatch(); return m ? hourOf(m.ev) : ''; } catch (e) { return ''; } }   // hora do jogo do clube, a mesma do Painel: dia claro ou noite com refletor

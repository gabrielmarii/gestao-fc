// Anos Históricos: uma temporada inteira do passado, com os clubes, formatos e elencos daquele ano. Save próprio por ano; nada mexe na carreira.
// Os dados de cada ano ficam em historico-<ano>.js, registrados em HYR. Ano novo = um arquivo novo e a linha dele em HYY.
// HYU (declarada no index.html) = tela de lista ou de escolha aberta. G.mode = 'cc' com o estado em G.hy: { y: ano, cs: { campeonato: { st: [etapas], end, g: gols } }, mt: jogos do seu time, nw: campeões que saíram, done }
window.HYR = window.HYR || {};
const HYY = [1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012], HYIX = 'gestaofc_hist';
const hyPr = l => l.map((x, i) => i < l.length / 2 ? [x, l[l.length - 1 - i]] : null).filter(Boolean);   // 1º contra o último, 2º contra o penúltimo...
const hyNx = (s, i) => { const w = s.w(i), o = []; for (let j = 0; j < w.length; j += 2) o.push(s.bt([w[j], w[j + 1]])); return o; };   // vencedores vizinhos se enfrentam
function hyCl(old, comps, force, novos) {   // clubes de um ano novo: os do ano anterior que ainda aparecem, com a força nova, mais os que chegam
  const u = new Set(); Object.keys(comps).forEach(k => { JSON.stringify([comps[k].st, comps[k].real], (q, v) => typeof v === 'function' ? String(v) : v).split(/["';,[\]]/).forEach(x => u.add(x)); });
  const l = old.concat(novos).filter(c => u.has(c[0])).map(c => force[c[0]] ? c.slice(0, 5).concat(force[c[0]]) : c); return l.filter((c, i) => l.findIndex(x => x[0] === c[0]) === i);
}
const hyGs = t => t.split(';').map(g => g.split(','));
const hyR = () => HYR[G.hy.y], hyC = k => hyR().comps[k], hyKs = () => Object.keys(hyR().comps), hyK = (k, y) => 'hy' + (y || G.hy.y) + k;   // cada ano tem o seu tema e o seu logo

// ---------- cores e símbolos ----------
const HYL = { ok: '#3FBF6B', po: '#F2B705', dn: '#E0483E', up: '#4DA6E8' };
function hyInit(y) {   // chamada pelo arquivo de cada ano: os campeonatos ganham tema, símbolo e nome próprios
  const Y = HYR[y]; Object.keys(Y.comps).forEach(k => {
    const C = Y.comps[k], c = C.c, K = hyK(k, y), d = c[1] === '#FFFFFF' ? c[2] : c[1], q = x => { const a = _clum(x), b = _clum(d); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }, e = [c[3], '#F2C230', '#FFFFFF', '#0B1F5B'].find(x => q(x) > 3) || '#FFFFFF'; TH[K] = { c, a: 0, b: c[1] === '#FFFFFF' ? 0 : 1, g: [0, 3], s: 3, sat: .5 }; CKN[C.n] = K;
    const of = OF_LIB && OFC['c:' + K];   // logo da época, quando existe; senão um desenho do jogo, nunca o logo de hoje
    LGO[K] = C.img ? `<svg class="clg" viewBox="0 0 40 40" role="img" aria-label="${C.n}" xmlns="http://www.w3.org/2000/svg"><image href="${C.img}" width="40" height="40"/></svg>` : !of && C.lgo && LGO[C.lgo] || `<svg ${of ? `data-of="c:${K}" ` : ''}class="clg" viewBox="0 0 40 40" role="img" aria-label="${C.n}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="hc${K}"><path d="M20 1.500l15.500 5v14c0 9.500-6.500 15.500-15.500 18.500C11 36 4.500 30 4.500 20.500v-14z"/></clipPath></defs><g clip-path="url(#hc${K})"><rect width="40" height="40" fill="${d}"/><path d="M0 25.500h40V40H0z" fill="${c[0]}"/><path d="M0 24.200h40v1.600H0z" fill="${e}"/></g><path d="M20 1.500l15.500 5v14c0 9.500-6.500 15.500-15.500 18.500C11 36 4.500 30 4.500 20.500v-14z" fill="none" stroke="${e}" stroke-width="1.800"/><path d="M14.300 7.500h11.400v4.200c0 4.700-2.300 7-5.700 7s-5.700-2.300-5.700-7z" fill="${e}"/><path d="M14.500 9h-3.300c0 3.700 1.300 5.600 4 6M25.500 9h3.300c0 3.700-1.300 5.600-4 6" fill="none" stroke="${e}" stroke-width="1.400"/><path d="M19 18h2v2.500h3V22.300h-8v-1.800h3z" fill="${e}"/><text x="20" y="33.600" font-size="${C.s.length > 2 ? 7.500 : 9}" font-weight="900" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" fill="${_clum(c[0]) > .55 ? '#111' : '#fff'}">${C.s}</text></svg>`;
  });
}
TH.hy = { c: ['#F2B705', '#0B2A5B', '#FFFFFF', '#3FBF6B'], a: 0, b: 1, g: [0, 3], s: 3, sat: .55 };
const hyIc = (k, s = 22, y) => `<span class="hyic" style="width:${s}px;height:${s}px">${LGO[hyK(k, y)]}</span>`;

// ---------- montar o mundo ----------
const hySq = (Y, n) => (Y.sq[n] || '').split('|').filter(Boolean).map(x => { const m = /^([^~]+)~([0-9a])(\d\d)?(?:\+(\d))?$/.exec(x); return { n: m[1], pos: POS[parseInt(m[2], 16)], yy: m[3] ? +m[3] : null, up: +m[4] || 0 }; });
const hyReal = (Y, n) => hySq(Y, n).length;
const hyTag = q => q >= 15 ? ['Elenco real', 'g'] : q >= 4 ? ['Parte do elenco real', 'y'] : ['Nomes criados', 'x'];
const HYMN = { GL: 2, ZG: 4, LD: 2, LE: 2, VL: 2, MC: 3, MD: 1, ME: 1, CA: 3, AD: 1, AE: 1 };
function hyNew(y, my, diff, o) {   // o = o que vem do ano anterior: { car: anos já jogados, sw: vagas trocadas, vg: textos das vagas }
  const Y = HYR[y]; G = { mode: 'cc', v: 1, year: y, date: Y.from, nid: 1, diff, me: 0, teams: [], players: {}, news: [], nw: [], nwId: 0, ledger: {}, morale: 60, coach: { name: avCoach() }, amb: { w: 1, c: 1, v: 0 }, hy: Object.assign({ y, cs: {}, mt: [], nw: [], done: 0 }, o), ui: {} };
  Y.clubs.forEach(([n, sh, uf, c1, c2, f]) => {
    const L = hySq(Y, n), a = ARENAS[n], t = lxAdd({ name: n, short: sh, uf, cty: uf, c1, c2, f, ext: 'HY', arena: Y.arenas && Y.arenas[n] ? Y.arenas[n][0] : 'Estádio do ' + n, cap: Y.arenas && Y.arenas[n] ? Y.arenas[n][1] : Math.round((f - 45) * .8 + 4) * 1000 }), used = new Set();
    L.forEach((p, i) => { used.add(p.n); const age = p.yy == null ? R.rnd(21, 31) : R.clamp(y - 1900 - p.yy, 16, 40); lxPl(t, p.pos, f + 2 - Math.min(i, 24) * .36 + p.up, age, p.n); });
    const cnt = {}; t.squad.forEach(i => { const q = P(i).pos; cnt[q] = (cnt[q] || 0) + 1; }); const real = L.length >= 15;   // elenco real só recebe goleiro reserva criado; os outros são completados por posição
    for (const pos in HYMN) for (let i = cnt[pos] || 0; i < (real ? pos === 'GL' ? 2 : 0 : HYMN[pos]); i++) { let nm; do { nm = hyNome(uf); } while (used.has(nm)); used.add(nm); lxPl(t, pos, f - (L.length ? 2 : i * 1.5) - (i > 1 ? 2 : 0) + R.rnd(-2, 1), ageRand(), nm).fk = 1; }
    hyFit(t);
  });
  G.me = hyId(my); me().form = '4-4-2'; hyBuildAll(); hySkip();
}
function hyFit(t) {   // acerta os jogadores para o time ter a força da tabela, somando ataque e defesa
  for (let i = 0; i < 5; i++) { const s = strengthOf(t, autoLineup(t, t.form)), d = Math.round(t.f - (s.atk + s.def) / 2); if (!d) return; t.squad.forEach(id => { const p = P(id); p.ovr = R.clamp(p.ovr + d, 25, 97); p.pot = Math.max(p.pot, p.ovr); p.at = p.at.map(x => R.clamp(x + d, 20, 99)); }); }
}
function hyNome(uf) { const L = { ARG: 'es', BOL: 'es', CHI: 'es', COL: 'es', ECU: 'es', PAR: 'es', PER: 'es', URU: 'es', VEN: 'es', MEX: 'es' }[uf], p = L && (AVNP[L] || NM[L]); return p ? R.pick(p[0]) + ' ' + R.pick(p[1]) : R.pick(FN) + ' ' + R.pick(LN); }
const hyIdk = (k, n) => { const w = (G.hy.sw || {})[k]; return hyId(w && w[n] || n); };   // vaga conquistada no ano anterior troca dois clubes de lugar naquele campeonato
const hyId = n => { const t = G.teams.find(x => x.name === n); if (!t) throw new Error('clube sem ficha em ' + G.hy.y + ': ' + n); return t.id; };

// ---------- tabelas e classificação ----------
const hyMm = new WeakMap(), hyZ = () => ({ p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 });
function hyAdd(t, m, dg) { [[m.h, m.hg, m.ag, 0], [m.a, m.ag, m.hg, 1]].forEach(([id, f, k, q]) => { const x = t[id] = t[id] || hyZ(); x.j++; x.gp += f; x.gc += k; if (f > k) { x.v++; x.p += 3; } else if (f === k) { x.e++; x.p += m.bp ? (f ? 1 : 0) + (m.pen[q] > m.pen[1 - q] ? 1 : 0) : dg && f ? 2 : 1; } else x.d++; }); }
function hyTab(k, i) {   // tabela de uma etapa de grupos, somada dos resultados
  const s = G.hy.cs[k].st[i], n = s.ms.reduce((q, m) => q + (m.hg != null), 0), c = hyMm.get(s); if (c && c.n === n) return c.t; const t = {}; s.gr.flat().forEach(id => { t[id] = hyZ(); }); s.ms.forEach(m => { if (m.hg != null) hyAdd(t, m, hyC(k).dg); }); hyMm.set(s, { n, t }); return t;
}
const hyCmp = t => (a, b) => { const x = t[a] || hyZ(), y = t[b] || hyZ(), r = z => z.j ? z.p / z.j : 0; return r(y) - r(x) || y.v - x.v || y.gp - y.gc - (x.gp - x.gc) || y.gp - x.gp || a - b; };
const hyRank = (k, i, g) => { const t = hyTab(k, i); return G.hy.cs[k].st[i].gr[g].slice().sort((a, b) => t[b].p - t[a].p || t[b].v - t[a].v || t[b].gp - t[b].gc - (t[a].gp - t[a].gc) || t[b].gp - t[a].gp || a - b); };
function hyCamp(k) { const t = {}; G.hy.cs[k].st.forEach(s => { if (s) s.ms.forEach(m => { if (m.hg != null) hyAdd(t, m); }); }); return t; }   // campanha somada de todas as etapas
function hyS(k) {   // o que os regulamentos enxergam
  const c = G.hy.cs[k], st = i => c && c.st[i], s = {
    id: n => hyIdk(k, n), rk: (i, g) => hyRank(k, i, g), all: (i, g) => g == null ? st(i).gr.flat() : st(i).gr[g].slice(), w: i => st(i).ties.map(t => t.w), l: i => st(i).ties.map(t => t.w === t.h ? t.a : t.h),
    bt: (ids, i, q) => ids.slice().sort(hyCmp(i == null || q && !G.hy.cs[q] ? hyCamp(k) : hyTab(q || k, i))), c: q => hyS(q), done: i => !!(st(i) && st(i).ok), ch: () => c && c.end ? c.end.ch : 0, vi: () => c && c.end ? c.end.vi : 0,
    avg: () => { const p = hyC(k).p98, t = hyTab(k, 0); return st(0).gr[0].slice().sort((a, b) => hyAvg(p, t, b) - hyAvg(p, t, a) || hyCmp(t)(a, b)).slice(-4); }
  }; return s;
}
const hyAvg = (p, t, id) => { const n = T(id).name, x = t[id], a = x.j ? x.p / x.j : 0; return p[n] == null ? a : (p[n] / 23 + a) / 2; };   // média ponderada de 1998 (23 jogos) e 1999

// ---------- calendário ----------
const hyDn = d => Math.floor(Date.parse(d + 'T12:00:00Z') / 864e5), hyDd = n => new Date(n * 864e5 + 432e5).toISOString().slice(0, 10);
function hyBusy() {   // dias em que cada clube tem jogo marcado
  const b = {}; hyEach(m => { const n = hyDn(m.d); [m.h, m.a].forEach(i => { (b[i] = b[i] || new Map()).set(n, m); }); }); return b;
}
function hyEach(f) { for (const k in G.hy.cs) { const c = G.hy.cs[k]; c.st.forEach((s, i) => { if (s) s.ms.forEach(m => f(m, k, i, s)); }); } }
function hyPut(b, m, want, ko) {   // marca o jogo no dia ideal ou no mais próximo em que os dois clubes possam jogar; mata-mata empurra rodada de grupos
  const t0 = hyDn(G.date) + 1, w = Math.max(t0, hyDn(want)); let hit = [], n = w;
  const clash = (d, all) => { const o = []; for (const i of [m.h, m.a]) for (let q = d - 1; q <= d + 1; q++) { const x = b[i] && b[i].get(q); if (x && x !== m) { if (x.hg != null || x.ko || all) return null; o.push(x); } } return o; };
  for (let z = 0; z < 200; z++) { if (!ko && z && z < 5 && w - z >= t0 && clash(w - z, 1)) { n = w - z; break; } n = w + z; hit = clash(n, !ko); if (hit) break; }
  m.d = hyDd(n); [m.h, m.a].forEach(i => { (b[i] = b[i] || new Map()).set(n, m); });
  [...new Set(hit || [])].forEach(x => { const o = hyDn(x.d); [x.h, x.a].forEach(i => { if (b[i].get(o) === x) b[i].delete(o); }); hyPut(b, x, x.d, 0); });
}
function hyRounds(gr, S) {   // rodadas de uma etapa de grupos
  const rs = [], put = (r, m) => { (rs[r] = rs[r] || []).push(m); }; let base = 0;
  if (S.x) (S.x === 1 ? [[0, 1]] : S.x).forEach(([p, q]) => { const A_ = gr[p], B = gr[q], n = B.length; for (let r = 0; r < n; r++) A_.forEach((a, i) => { const b = B[(i + r) % n]; put(r, (r + i) % 2 ? [b, a, p] : [a, b, p]); }); if (S.x2) for (let r = 0; r < n; r++) A_.forEach((a, i) => { const b = B[(i + r) % n]; put(n + r, (r + i) % 2 ? [a, b, p] : [b, a, p]); }); base = Math.max(base, S.x2 ? 2 * n : n); });   // x = pares de grupos que se enfrentam em turno único (x2 = ida e volta)
  if (S.tw) gr.forEach((ids, g) => lxFx(ids, { tw: S.tw }).forEach((r, i) => r.forEach(m => put(base + i, [m[0], m[1], g])))); return rs;
}
function hyBuild(k, i) {   // monta uma etapa: confrontos e datas
  const S = hyC(k).st[i], c = G.hy.cs[k], s = hyS(k), b = hyBusy(), Y = G.hy.y, dt = md => hyDd(Math.max(hyDn(G.date) + 2, hyDn(Y + '-' + md)));
  if (S.g) {
    const gr = Array.isArray(S.gr) ? S.gr.map(g => g.map(s.id)) : S.gr(s), rs = hyRounds(gr, S), a = dt(S.d[0]), z0 = Y + '-' + S.d[1], z = daysTo(a, z0) < rs.length * (S.gp || 3) ? hyDd(hyDn(a) + rs.length * (S.gp || 3)) : z0, ds = lxDays(a, z, rs.length, S.w), st = { gr, ms: [], ok: 0 };
    c.st[i] = st; rs.forEach((r, q) => r.forEach(([h, a_, g]) => { const m = { h, a: a_, g, r: q, d: ds[q] }; if (S.nv) m.v = S.nv[g % S.nv.length]; hyPut(b, m, ds[q], 0); st.ms.push(m); })); return;
  }
  const st = c.st[i] = { ties: [], ms: [], ok: 0, dt: S.d.map(dt) };
  S.p(s).forEach(([bt, o], j) => {
    if (!o || !bt) { st.ties.push({ h: 0, a: bt || o, w: bt || o, bye: 1 }); return; }
    const t = S.lg === 1 ? { h: bt, a: o, w: 0 } : { h: o, a: bt, w: 0 }; st.ties.push(t); for (let l = 0; l < Math.min(2, S.lg); l++) hyLeg(st, S, j, l, b);
  });
  if (!st.ms.length) st.ok = 1;
}
function hyLeg(st, S, j, l, b) {   // jogo 1 na casa de t.h; os seguintes na casa de quem fez a melhor campanha (t.a)
  const t = st.ties[j], p = st.ms.filter(m => m.t === j).pop(), m = l ? { h: t.a, a: t.h, t: j, l, ko: 1 } : { h: t.h, a: t.a, t: j, l, ko: 1 }; if (S.neu) m.v = S.neu; else if (S.nv) m.v = S.nv[(j + l) % S.nv.length];
  const w = st.dt[l], mn = p ? hyDd(hyDn(p.d) + 2) : w; hyPut(b || hyBusy(), m, w > mn ? w : mn, 1); st.ms.push(m); return m;
}
function hyReady(k, i) {   // a etapa já pode ser montada?
  const S = hyC(k).st[i], c = G.hy.cs[k], af = S.af == null ? i - 1 : S.af; if (c.st[i]) return false; if (![].concat(af).every(q => q < 0 || c.st[q] && c.st[q].ok)) return false; return !S.rdy || !!S.rdy(hyS(k));
}
function hyBuildAll() {
  const H = G.hy; hyKs().forEach(k => { H.cs[k] = H.cs[k] || { st: [], end: null, g: {} }; }); let go = 1;
  while (go) { go = 0; hyKs().forEach(k => { const c = H.cs[k], C = hyC(k); if (c.end) return; C.st.forEach((S, i) => { if (hyReady(k, i)) { hyBuild(k, i); go = 1; } }); if (C.st.every((S, i) => c.st[i] && c.st[i].ok)) { hyEnd(k); go = 1; } }); }
}
function hyEnd(k) {
  const C = hyC(k), c = G.hy.cs[k], s = hyS(k), n = C.st.length - 1, f = C.st.findIndex(S => S.fin), r = f < 0 ? s.rk(n, 0) : [s.w(f)[0], s.l(f)[0]];
  c.end = Object.assign({ up: [], dn: [] }, { ch: r[0], vi: r[1] }, C.end ? C.end(s) : {}); const t = hyTop(k, 1)[0]; if (t) c.end.art = [t[0].name, t[0].club, t[1]]; c.end.d = G.date; G.hy.nw.unshift(k);
}
const hyTop = (k, n) => Object.entries(G.hy.cs[k].g).map(([i, v]) => [P(i), v]).filter(x => x[0]).sort((a, b) => b[1] - a[1] || a[0].a - b[0].a).slice(0, n);

// ---------- jogos ----------
function hyNextD() { let d = ''; hyEach(m => { if (m.hg == null && (!d || m.d < d)) d = m.d; }); return d; }
function hyOn(d) { const o = []; hyEach((m, k, i, s) => { if (m.hg == null && m.d === d) o.push({ m, k, i, s }); }); return o; }
function hyMyNext(n = 1) { const o = []; hyEach((m, k, i, s) => { if (m.hg == null && (m.h === G.me || m.a === G.me)) o.push({ m, k, i, s }); }); return o.sort((a, b) => a.m.d < b.m.d ? -1 : 1).slice(0, n); }
const hyMine = () => { const d = hyNextD(), x = hyMyNext()[0]; return x && x.m.d === d ? x : null; };
const hyLb = (k, i, m) => { const S = hyC(k).st[i]; if (!S.g) return S.n + (S.lg === 2 ? m.l ? ' (volta)' : ' (ida)' : S.lg === 3 ? ' (jogo ' + (m.l + 1) + ' de 3)' : ''); const s = G.hy.cs[k].st[i]; return (S.n === 'Classificação' ? '' : S.n + ' • ') + (s.gr.length > 1 && s.gr[m.g].includes(m.h) && s.gr[m.g].includes(m.a) ? 'Grupo ' + 'ABCDEFGHIJKLMNOPQRST'[m.g] + ' • ' : '') + (m.r + 1) + 'ª rodada'; };
// série de até três jogos vista deste jogo, no formato de decisao.js (null nas outras fases)
const hyGms = (k, i, j) => G.hy.cs[k].st[i].ms.filter(x => x.t === j && x.hg != null).sort((a, b) => a.l - b.l), hySc = m => `${ccNm(m.h)} ${m.hg} x ${m.ag} ${ccNm(m.a)}`;
function hySe(k, i, m) {
  const S = hyC(k).st[i]; if (S.lg !== 3 || !m.ko) return null; const L = hyGms(k, i, m.t).filter(x => x.l < m.l), s = { n: m.l + 1, w: [0, 0], p: [0, 0], g: [0, 0], hi: G.hy.cs[k].st[i].ties[m.t].a === m.h ? 0 : 1, l: L.map(hySc) };
  L.forEach(x => { const q = dzSeA(s, x.h === m.h ? [x.hg, x.ag] : [x.ag, x.hg]); s.w = q.w; s.p = q.p; s.g = q.g; }); if (S.pt) s.pt = 1; if (S.pen) s.pen = 1; if (S.fin) s.f = 1; return s;
}
function hyStake(k, i, m) {   // o que o próximo jogo de mata-mata vale para o seu time
  const S = hyC(k).st[i], my = m.h === G.me ? 0 : 1, L = hyGms(k, i, m.t), o = { k: S.fin ? 'fin' : 'ko', my, T: [T(m.h), T(m.a)].map(dzClub), se: hySe(k, i, m), leg: S.lg === 2 ? m.l + 1 : 0, el: S.el, hi: S.hi };
  if (o.leg === 2) o.ko = { l: [L[0].ag, L[0].hg], x: S.ag }; return dzStake(o);
}
function hyTieTx(k, i, t) {   // em que pé está o confronto
  const S = hyC(k).st[i], j = G.hy.cs[k].st[i].ties.indexOf(t), L = hyGms(k, i, j); if (t.bye || S.lg === 1) return t.why ? 'Empate: passou pela melhor campanha' : '';
  const y = !t.why ? '' : /^venceu/.test(t.why) ? 'Passou direto: ' + t.why : 'Decidido por ' + t.why; if (S.lg === 2) return y || (L.length === 1 && !t.w ? 'Falta o jogo de volta' : '');
  if (!L.length) return S.pt ? 'Dois jogos e, se preciso, o terceiro' : 'Melhor de três'; const v = [0, 0], p = [0, 0]; L.forEach(m => { const q = m.h === t.h ? [m.hg, m.ag] : [m.ag, m.hg]; if (q[0] === q[1]) { p[0]++; p[1]++; } else { const x = q[0] > q[1] ? 0 : 1; v[x]++; p[x] += 3; } });
  const u = S.pt ? p : v, un = n => S.pt ? n + (n === 1 ? ' ponto' : ' pontos') : n + (n === 1 ? ' vitória' : ' vitórias'), f = t.w ? (t.w === t.h ? 0 : 1) : u[0] >= u[1] ? 0 : 1;
  return t.w ? u[0] === u[1] ? 'Série igual, decidida ' + (t.pen ? 'nos pênaltis' : t.why === 'saldo de gols' ? 'no saldo de gols' : 'pela melhor campanha') : `Série: ${un(u[f])} a ${u[1 - f]}` : u[0] === u[1] ? `Série empatada depois de ${L.length} jogo${L.length > 1 ? 's' : ''}` : `${ccNm(f ? t.a : t.h)} na frente: ${un(u[f])} a ${u[1 - f]}`;
}
function hyTie(k, i, m, res, r) {   // depois de um jogo de mata-mata: quem passou?
  const S = hyC(k).st[i], st = G.hy.cs[k].st[i], t = st.ties[m.t], L = st.ms.filter(x => x.t === m.t && x.hg != null).sort((a, b) => a.l - b.l), g = [0, 0], w = [0, 0], pt = [0, 0], l = L.map(x => x.h === t.h ? [x.hg, x.ag] : [x.ag, x.hg]);
  l.forEach(([a, b]) => { g[0] += a; g[1] += b; if (a > b) { w[0]++; pt[0] += 3; } else if (b > a) { w[1]++; pt[1] += 3; } else { pt[0]++; pt[1]++; } });
  t.hg = g[0]; t.ag = g[1]; const win = (x, y) => { t.w = x ? t.h : t.a; if (y) t.why = y; };
  if (S.lg === 1) { t.pen = res.pen || null; if (S.hi && m.hg === m.ag) win(1, 'melhor campanha'); else t.w = res.w; return; }
  if (S.lg === 2) {
    if (L.length === 1) { if (S.el && m.ag - m.hg >= 2) { win(0, 'venceu a ida por ' + (m.ag - m.hg) + ' gols fora de casa'); st.ms = st.ms.filter(x => x.t !== m.t || x.hg != null); } return; }
    if (g[0] !== g[1]) win(g[0] > g[1]); else if (S.ag && l[0][1] !== l[1][0]) win(l[1][0] > l[0][1], 'gols fora'); else if (S.hi) win(0, 'melhor campanha'); else { t.pen = shootout(t.h, t.a); win(t.pen[0] > t.pen[1]); }
    r.ko = res.ko = { l: [l[0][1], l[0][0]], w: t.w === m.h ? 0 : 1 }; if (t.pen) r.ko.p = [t.pen[1], t.pen[0]]; if (S.fin) r.ko.f = 1; if (S.ag) r.ko.x = 1; if (S.hi) r.ko.hi = 1; return;
  }
  if (L.length < 2) return;
  if (L.length === 2) { if (S.pt ? pt[0] !== pt[1] : w[0] === 2 || w[1] === 2) win(pt[0] > pt[1]); else hyLeg(st, S, m.t, 2); return; }
  if (pt[0] !== pt[1]) win(pt[0] > pt[1]); else if (S.pen && res.pen) { t.pen = m.h === t.h ? res.pen : res.pen.slice().reverse(); win(t.pen[0] > t.pen[1]); } else if (!S.pen && g[0] !== g[1]) win(g[0] > g[1], 'saldo de gols'); else win(0, 'melhor campanha');
}
function hyDay() {   // joga todos os jogos da próxima data; também roda no ensaio da partida ao vivo. Devolve { user, results }
  const d = hyNextD(), out = { user: null, results: [] }, rr = []; if (!d) return out; const l = hyOn(d), on = NWQ.on, um = JUR.um, jd0 = JUR.d; G.date = d; NWQ.on = false; NWQ.k = null; JUR.d = null;
  l.sort((a, b) => (b.m.h === G.me || b.m.a === G.me) - (a.m.h === G.me || a.m.a === G.me));
  try {
    l.forEach(({ m, k, i, s }) => {
      const C = hyC(k), S = C.st[i], q = [T(m.h), T(m.a)].flatMap(t => t.squad.map(P)), s0 = q.filter(p => p.susp > 0), i0 = q.filter(p => p.inj > 0), cup = S.lg === 1 && !S.hi || S.lg === 3 && m.l === 2 && !!S.pen || !!S.dp, se = hySe(k, i, m);
      JUR.um = m.v ? { h: m.h, a: m.a, arena: m.v } : null; const res = simMatch(T(m.h), T(m.a), { cup, nl: true, neu: !!m.v }), r = { h: m.h, a: m.a, hg: res.hg, ag: res.ag, k, lb: hyLb(k, i, m) }; if (m.v) res.arena = m.v;
      m.hg = res.hg; m.ag = res.ag; if (res.pen) { m.pen = r.pen = res.pen; if (S.dp) m.bp = 1; } if (m.ko) hyTie(k, i, m, res, r); if (r.ko) m.x = r.ko; rr.push(r);
      const g = G.hy.cs[k].g; res.ev.forEach(e => { if (e.t === 'g') g[e.pid] = (g[e.pid] || 0) + 1; }); s0.forEach(p => { p.susp--; }); i0.forEach(p => { p.inj--; });
      if (m.h === G.me || m.a === G.me) {
        const home = m.h === G.me, f = home ? res.hg : res.ag, y = home ? res.ag : res.hg, x = { date: d, comp: C.n, round: hyLb(k, i, m), h: m.h, a: m.a, hg: res.hg, ag: res.ag, pen: res.pen, home, r: res.pen && !S.dp ? (res.w === G.me ? 'V' : 'D') : f > y ? 'V' : f < y ? 'D' : 'E' };
        if (r.ko) x.ko = r.ko; if (se) x.se = se; if (S.el && !m.l) x.el = 1; if (S.dp) x.bp = 1; if (S.hi && S.lg === 1) x.hi = 1; if (m.ko) out.tx = hyTieTx(k, i, s.ties[m.t]); moraleMatch(res); out.user = { res, m: x }; out.k = k; out.lb = x.round; G.hy.mt.unshift({ d, k, lb: x.round, h: m.h, a: m.a, hg: res.hg, ag: res.ag, pen: res.pen, r: x.r });
      }
    });
  } finally { NWQ.on = on; JUR.um = um; JUR.d = jd0; }
  l.forEach(({ s }) => { if (!s.ok && (s.ties ? s.ties.every(t => t.w) : s.ms.every(m => m.hg != null))) s.ok = 1; }); hyBuildAll();
  out.results.push({ cup: 1, rr }); out.d = d; return out;
}
function hySkip() {   // anda no calendário até o próximo jogo do seu time, ou até o fim do ano
  const H = G.hy; H.md = []; let n = 0; while (n++ < 400) { const d = hyNextD(); if (!d) { H.done = 1; break; } if (hyMine()) break; hyDay().results[0].rr.forEach(r => { if (hyC(r.k).lv) H.md.unshift(r); }); if (H.md.length > 14) H.md.length = 14; }
}
function hyGo(quick) {
  if (!hyMine()) { hySkip(); save(); render(); return; }
  const nw = G.hy.nw.length, end = () => { hySkip(); FINQ.length = XQ.length = NTQ.length = nwq.length = 0; G.summary = null; hyNews(nw); save(); };
  if (!quick && lvStart(hyDay, r => { end(); return { user: r.user, results: r.results, xs: [] }; })) return;
  const out = hyDay(); end(); render(); if (!quick && out.user) liveMatch(out); else hyResModal(out);
}
function hyNews(n) {   // taças entregues desde o último jogo: a sua e o fim do ano ganham janela
  const l = G.hy.nw.slice(0, G.hy.nw.length - n).reverse(); l.filter(k => G.hy.cs[k].end.ch === G.me).forEach(k => queue.push(() => hyCupModal(k))); hyDsCheck(); if (G.hy.done && !G.hy.seen) { G.hy.seen = 1; queue.push(hyYearModal); }
}

// ---------- um ano depois do outro ----------
const hyTk = {}, hyTs = v => new Set(JSON.stringify(v, (q, x) => typeof x === 'function' ? String(x) : x).split(/["';,[\]]/)), hyToks = (y, k) => hyTk[y + k] = hyTk[y + k] || hyTs(HYR[y].comps[k].st);   // nomes citados no regulamento
const hyHas = (y, k, n) => hyToks(y, k).has(n), hyNy = () => HYR[G.hy.y + 1] ? G.hy.y + 1 : 0, hyThere = (y, n) => HYR[y].clubs.some(c => c[0] === n) && Object.keys(HYR[y].comps).some(k => hyHas(y, k, n));
const hyCar = () => (G.hy.car || []).concat({ y: G.hy.y, my: ccMini(me()), n: G.hy.mt.length, v: G.hy.mt.filter(m => m.r === 'V').length, e: G.hy.mt.filter(m => m.r === 'E').length, d: G.hy.mt.filter(m => m.r === 'D').length, ch: hyKs().filter(k => G.hy.cs[k].end && G.hy.cs[k].end.ch === G.me) });
const hyCarN = L => L.reduce((n, x) => n + x.ch.length, 0), hyCn = (y, k) => HYR[y].comps[k].n.replace(' ' + y, '');
function hyVem(y, n) {   // vagas que o clube ganhou em campo e que a história daria a outro
  const E = k => (G.hy.cs[k] || {}).end || { up: [], dn: [] }, q = { ch: k => E(k).ch === G.me, vi: k => E(k).vi === G.me, up: k => E(k).up.includes(G.me), dn: k => E(k).dn.includes(G.me), pl: (k, i) => { const s = (G.hy.cs[k] || { st: [] }).st[i]; return !!s && (s.gr ? s.gr.flat() : s.ties.flatMap(t => [t.h, t.a])).includes(G.me); } }, sw = {}, vg = [];
  (HYR[y].vem || []).forEach(([ks, out, f, tx, i]) => {
    const l = ks.split(','), k0 = l[0], C = HYR[y].comps[k0]; if (sw[k0] || !f(q)) return; if (i == null ? hyHas(y, k0, n) : C.st[i].gr.flat().includes(n)) return;
    l.forEach(k => { if (sw[k]) return; sw[k] = { [out]: n }; if (hyHas(y, k, n)) sw[k][n] = out; }); vg.push([k0, tx, out]);
  });
  return { sw, vg };
}
function hyGoY(n) {   // o mesmo técnico no ano seguinte: com o próprio clube ou escolhendo outro
  const y = hyNy(), car = hyCar(), my = me().name, d = G.diff; if (!y) return; if (n && hyIdx()[y] && !confirm('Já existe uma temporada de ' + y + ' salva. Continuar apaga essa temporada. Seguir assim?')) return;
  if (!n) { hyLeave({ v: 'pick', y, lg: 'A', n: '', diff: d, car }); return; }
  const o = Object.assign({ car }, hyVem(y, my)); save(true); G = null; HYU = { v: 'load', y }; queue = []; $('#modal').innerHTML = ''; lastPage = null; render(); hyBoot(y, my, d, o);
}
function hyBoot(y, n, diff, o) {
  setTimeout(() => { try { hyNew(y, n, diff, o); HYU = null; } catch (e) { NWERR.push('anos históricos: ' + (e.stack || e.message)); G = null; HYU = { v: 'hub' }; } lastPage = null; if (G) save(); render(); if (G && o && o.car) hyComeModal(); }, 60);
}
const hyGoB = () => { const y = hyNy(); if (!y) return ''; const ok = hyThere(y, me().name); return `${ok ? `<button class="btn gold" style="width:100%" data-a="hygoy">▶ Continuar em ${y} com o ${nwe(me().name)}</button><div class="sp"></div>` : `<div class="mu" style="margin-bottom:8px">O ${nwe(me().name)} não disputa os campeonatos de ${y}. Escolha outro clube e leve a sua trajetória.</div>`}<button class="btn ${ok ? '' : 'gold'}" style="width:100%" data-a="hygoo">🔀 Ir para ${y} com outro clube</button><div class="sp"></div>`; };
const hyCarT = L => `<table class="tbl"><tr><th class="l">Ano</th><th class="l">Clube</th><th>V-E-D</th><th class="l">Títulos</th></tr>${L.map(x => `<tr class="${x.y === G.hy.y ? 'me' : ''}"><td class="l"><b>${x.y}</b></td><td class="l"><div class="cl">${crest(x.my, 20)}<span class="n">${nwe(x.my.name)}</span></div></td><td style="white-space:nowrap">${x.v}-${x.e}-${x.d}</td><td class="l" style="white-space:normal">${x.ch.length ? `<span class="hyst" style="justify-content:flex-start;margin:0">${x.ch.map(k => `<span title="${hyCn(x.y, k)}">${hyIc(k, 22, x.y)}</span>`).join('')}</span>` : '<span class="mu">nenhum</span>'}</td></tr>`).join('')}</table>`;
function hyComeModal() {   // chegada ao ano novo: o que vem na bagagem
  const H = G.hy, n = hyCarN(H.car); openModal(`${X()}<div style="text-align:center"><div class="hyb">${H.y}</div>${ccCr(G.me, 60)}<h3 style="margin:6px 0 0">${ccNm(G.me)}</h3><div class="mu" style="margin:4px 0 12px">${n ? `Você chega com ${n} ${n > 1 ? 'títulos' : 'título'} na bagagem` : 'Um ano novo para buscar a primeira taça'}</div></div>${H.vg && H.vg.length ? `<div class="hyreal"><b>Vagas que você ganhou em campo</b>${H.vg.map(v => `<p>${hyCn(H.y, v[0])}: ${v[1]}. Na história, a vaga era do ${nwe(v[2])}.</p>`).join('')}</div><div class="sp"></div>` : ''}${hyCarT(H.car)}<div class="mu" style="font-size:12px;margin:10px 0">O elenco é o daquele ano, com quem jogava no clube em ${H.y}. Os outros clubes começam onde a história os colocou.</div><button class="btn gold" style="width:100%" data-a="close">Começar ${H.y}</button>`, 'hy');
}

// ---------- save ----------
const hyIdx = () => { try { return JSON.parse(localStorage.getItem(HYIX)) || {}; } catch (e) { return {}; } }, hyLs = y => HYIX + '_' + y;
function hyWrite(raw, g) {   // chamada por svWrite
  const y = g.hy.y, x = hyIdx(), t = g.teams[g.me - 1]; x[y] = { my: ccMini(t), d: g.date, w: Object.values(g.hy.cs).filter(c => c.end && c.end.ch === g.me).length, cw: hyCarN(g.hy.car || []), cy: g.hy.car && g.hy.car[0].y, done: g.hy.done, t: Date.now() }; try { localStorage.setItem(HYIX, JSON.stringify(x)); } catch (e) { }
  avIdb('readwrite', s => s.put(raw, 'h' + y)).then(() => { try { localStorage.removeItem(hyLs(y)); } catch (e) { } }).catch(() => { try { localStorage.setItem(hyLs(y), raw.charAt(0) === 'Z' ? raw : 'Z' + lzPack(lzEsc(raw))); } catch (e) { svFail(e); } });
}
async function hyLoad(y) {
  let raw = null; try { raw = localStorage.getItem(hyLs(y)); } catch (e) { } if (!raw) raw = await avIdb('readonly', s => s.get('h' + y)).catch(() => null);
  const g = raw && unpackSave(raw); if (!g || !g.hy) return false; G = g; G.ui = {}; return true;
}
function hyErase(y) { const x = hyIdx(); delete x[y]; try { localStorage.setItem(HYIX, JSON.stringify(x)); localStorage.removeItem(hyLs(y)); } catch (e) { } return avIdb('readwrite', s => s.delete('h' + y)).catch(() => { }); }

// ---------- telas de entrada ----------
function hyCard(c) {   // atalho na tela inicial (c = cartão pequeno) e na aba Competições
  const x = hyIdx(), y = Object.keys(x).sort((a, b) => x[b].t - x[a].t)[0], s = y && x[y];
  return `<div class="cont hyc" data-a="hyhub" style="margin-bottom:8px"><span class="hyn">${y || 1999}</span><div class="g"><b>Anos Históricos</b><div class="mu" style="font-size:12px">${s ? `Continuar ${y}: ${nwe(s.my.name)}` : c ? 'Volte no tempo' : 'Volte no tempo com os clubes, craques e campeonatos de cada ano'}</div></div>${s ? crest(s.my, 30) : ''}<span class="gold" style="font-size:22px">›</span></div>`;
}
function hyScreen() {
  const y = window.scrollY, k = 'hyu' + HYU.v; APP().className = 'ccw'; APP().innerHTML = EI(HYU.v === 'pick' ? hyPick() : HYU.v === 'gal' ? hyGal() : HYU.v === 'load' ? '<div class="start hyw"><div class="hyb">' + HYU.y + '</div><div class="sub" style="text-align:center">Voltando no tempo...</div><div class="avl"><i></i></div></div>' : hyHub()); applyTheme('hy'); if (lastPage !== k) { window.scrollTo(0, 0); lastPage = k; } else window.scrollTo(0, y);
}
function hyHub() {
  const x = hyIdx();
  return `<div class="start hyw"><button class="btn ghost sm" data-a="hyback">‹ ${HYU.b ? 'Voltar à carreira' : 'Tela inicial'}</button><h1 style="font-size:32px;margin-top:14px">ANOS HISTÓRICOS</h1><div class="sub">Escolha o ano e o clube e jogue a temporada inteira, do estadual à última taça</div>
  ${HYY.filter(y => HYR[y]).map(y => { const Y = HYR[y], s = x[y]; return `<div class="hyy"><div class="hyb">${y}</div><p>${Y.t}.</p><div class="hyst">${Object.keys(Y.comps).filter(k => Y.comps[k].lv).map(k => hyIc(k, 30, y)).join('')}</div>${s ? `<div class="cont" data-a="hyopen" data-y="${y}" role="button">${crest(s.my, 38)}<div class="g"><b>${nwe(s.my.name)}</b><div class="mu" style="font-size:12px">${s.done ? 'Temporada encerrada' : fd(s.d)}${s.w + (s.cw || 0) ? ' • ' + (s.w + (s.cw || 0)) + (s.w + (s.cw || 0) > 1 ? ' títulos' : ' título') + (s.cy ? ' desde ' + s.cy : '') : s.cy ? ' • desde ' + s.cy : ''}</div></div><span class="gold">Continuar ›</span></div>` : ''}<button class="btn ${s ? 'ghost' : 'gold'}" style="width:100%;margin-top:10px" data-a="hynew" data-y="${y}">${s ? 'Começar de novo com outro clube' : '▶ Jogar ' + y}</button>${hyDsBtn(y)}</div>`; }).join('')}
  <div class="stit">Próximas temporadas<i></i></div><div class="hyg">${HYY.filter(y => !HYR[y]).map(y => `<span>${y}<small style="display:block;font:500 11px var(--body,Inter),sans-serif">em breve</small></span>`).join('')}</div></div>`;
}
function hyClubs(Y, u) { const q = Y.pick.find(p => p[0] === u.lg), l = new Set(Y.comps[q[2]].st[q[3] || 0].gr.flat()); return Y.clubs.filter(c => l.has(c[0])).sort((a, b) => b[5] - a[5] || a[0].localeCompare(b[0], 'pt-BR')); }
const hyT = c => ({ name: c[0], short: c[1], uf: c[2], c1: c[3], c2: c[4], pat: 's' });
function hyIn(Y, n) { return Object.keys(Y.comps).filter(k => hyHas(Y.y, k, n) && k !== 'sel' && (k !== 'int' || !/^(BRA|[A-Z]{2})$/.test(Y.clubs.find(c => c[0] === n)[2]))); }   // campeonatos em que o clube entra pelo regulamento
function hyPick() {
  const u = HYU, Y = HYR[u.y], l = hyClubs(Y, u), sel = Y.clubs.find(c => c[0] === u.n);
  return `<div class="start hyw" style="padding-bottom:120px"><button class="btn ghost sm" data-a="hyhub2">‹ Voltar</button><div class="hyb" style="margin-top:12px">${u.y}</div><div class="sub">${u.car ? `Sua trajetória continua em ${u.y}. Qual clube você comanda agora?` : 'Qual clube você comanda?'}</div><div class="subs" style="padding:0 0 8px">${Y.pick.map(p => `<div class="chip ${u.lg === p[0] ? 'on' : ''}" data-a="hylg" data-v="${p[0]}" role="button">${p[1]}</div>`).join('')}</div>
  <div class="hyl">${l.map(c => { const q = hyReal(Y, c[0]), g = hyTag(q), on = u.n === c[0]; return `<div class="${on ? 'on' : ''}" data-a="hyclb" data-n="${nwe(c[0])}" role="button">${crest(hyT(c), 38)}<div class="g"><b>${nwe(c[0])}</b><small class="hyt ${g[1]}">${g[0]}${g[1] === 'y' ? `: ${q} nomes` : ''}</small>${!on && hyDsL(u.y).some(d => d[1] === c[0]) ? '<small class="hydn">🎯 desafio</small>' : ''}${on ? hyDsPick(Y, c[0]) : ''}${on ? `<div class="hyst">${hyIn(Y, c[0]).map(k => `<span class="hyp">${hyIc(k, 20, u.y)}${Y.comps[k].n.replace(' ' + u.y, '')}</span>`).join('')}</div>${q ? `<small class="mu">${hySq(Y, c[0]).sort((a, b) => b.up - a.up).slice(0, 5).map(p => nwe(p.n)).join(', ')}${q > 5 ? ' e mais ' + (q - 5) : ''}</small>` : ''}` : ''}</div>${ov(c[5])}</div>`; }).join('')}</div>
  <div class="mu" style="font-size:12px;margin-top:10px">Elenco real: nomes conferidos em fontes de ${u.y}. Onde faltou nome, o jogo cria um e avisa na lista de jogadores.</div></div>
  <div class="dock"><div>${sel ? crest(hyT(sel), 34) : ''}<div class="g" style="min-width:0;flex:1"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sel ? nwe(sel[0]) : 'Escolha um clube'}</b><select class="sel" data-c="hydiff" aria-label="Dificuldade" style="padding:4px 8px;font-size:12px">${['Fácil', 'Normal', 'Difícil'].map((n, i) => `<option value="${i}" ${u.diff === i ? 'selected' : ''}>${n}</option>`).join('')}</select></div><button class="btn gold" data-a="hystart" ${sel ? '' : 'disabled'}>▶ Começar</button></div></div>`;
}

// ---------- telas da temporada ----------
const hyAlive = k => { const c = G.hy.cs[k]; return !c.end && c.st.some(s => s && !s.ok && (s.gr ? s.gr.flat().includes(G.me) : s.ties.some(t => (t.h === G.me || t.a === G.me) && (!t.w || t.w === G.me)))); };
const hyMyKs = () => hyKs().filter(k => G.hy.cs[k].st.some(s => s && (s.gr ? s.gr.flat() : s.ties.flatMap(t => [t.h, t.a])).includes(G.me)));
function hyEnt(k) {   // etapa em que o seu clube ainda vai entrar (grandes que só chegam na segunda fase), ou -1
  const n = me().name, w = (G.hy.sw || {})[k] || {}, a = Object.keys(w).find(x => w[x] === n) || (w[n] ? '' : n), c = G.hy.cs[k]; if (!a || c.end) return -1; const i = hyC(k).st.findIndex(S => hyTs(S).has(a)); return i >= 0 && !c.st[i] ? i : -1;
}
function hySt(k) {   // situação do seu time num campeonato, em poucas palavras
  const c = G.hy.cs[k], C = hyC(k); if (c.end) { if (c.end.ch === G.me) return ['Campeão', 'g']; if (c.end.vi === G.me) return ['Vice-campeão', 'y']; if (c.end.up.includes(G.me)) return ['Subiu', 'g']; if (c.end.dn.includes(G.me)) return ['Rebaixado', 'r']; }
  const il = c.st.map((s, j) => s && (s.gr ? s.gr.flat() : s.ties.flatMap(t => [t.h, t.a])).includes(G.me) ? j : -1).filter(j => j >= 0), i = il[il.length - 1]; if (i == null) { const e = hyEnt(k); return e < 0 ? ['', ''] : ['Entra em ' + hyC(k).st[e].d[0].slice(3) + '/' + hyC(k).st[e].d[0].slice(0, 2), 'x']; } const s = c.st[i], S = C.st[i];
  if (!c.end && !s.ok && !s.ms.some(m => m.hg != null)) { const d = s.ms.map(m => m.d).sort()[0]; if (il.length === 1 && d) return ['Começa ' + fd(d).slice(0, 5), 'x']; if (s.gr) return [S.n, '']; }   // sem jogo ainda, a posição na tabela não quer dizer nada
  if (s.gr) { const g = s.gr.findIndex(x => x.includes(G.me)), p = hyRank(k, i, g).indexOf(G.me) + 1, q = p + 'º' + (s.gr.length > 1 ? ' no grupo ' + 'ABCDEFGHIJKLMNOPQRST'[g] : ''); return s.ok || c.end ? [q + (S.n === 'Classificação' ? '' : ' na ' + S.n.toLowerCase()).replace('na taça', 'na Taça').replace(/na (quadr|módulo |\dº)/, 'no $1').replace('na módulos verde e branco', 'nos Módulos Verde e Branco').replace('no quadrangulares', 'nos quadrangulares').replace(/módulo a/, 'Módulo A'), 'x'] : [q, '']; }
  const t = s.ties.find(x => x.h === G.me || x.a === G.me); if (S.side && t.w) return [(t.w === G.me ? '3º' : '4º') + ' lugar', 'x']; const nm = !t.w && S.lg > 1 && s.ms.find(m => m.hg == null && s.ties[m.t] === t); return !t.w || t.w === G.me ? [S.n + (nm ? S.lg === 3 ? ', jogo ' + (nm.l + 1) : nm.l ? ', volta' : ', ida' : ''), ''] : ['Caiu: ' + S.n.toLowerCase(), 'x'];
}
const hyRow = r => {   // cada placar diz qual jogo do confronto foi
  const q = /\((ida|jogo \d( de 3)?)\)$/.exec(r.lb || ''), h = ccRow(r).replace('data-a="ccclub"', 'data-a="hyclub"'); return !q ? h : h.replace(r.hg == null ? '>x</td>' : /(<b style="font-size:17px">[^<]*<\/b>)/, (x, b) => { const l = `<div class="mu" style="font-size:10px">${q[1]}</div>`; return b ? b + l : `>x${l}</td>`; });
};
const hyRows = l => `<table class="tbl">${l.map(hyRow).join('')}</table>`;
const hyMr = (m, k, i) => ({ lb: hyLb(k, i, m), h: m.h, a: m.a, hg: m.hg, ag: m.ag, pen: m.pen, ko: m.x });
function hyHome() {
  const H = G.hy, x = hyMyNext()[0], m0 = hyMyKs(), ks = hyKs().filter(k => m0.includes(k) || hyEnt(k) >= 0); let a;
  if (x) {
    const { m, k, i } = x, S = hyC(k).st[i], tm = id => `<div data-a="hyclub" data-id="${id}" role="button" style="cursor:pointer">${ccCr(id, 66)}<div class="tn">${ccNm(id).toUpperCase()}</div><div class="mu" style="font-size:12px">Força ${Math.round(teamOvr(T(id)))}</div></div>`;
    const L = m.ko ? hyGms(k, i, m.t).map(hySc) : [], leg = m.ko && S.lg > 1 ? S.lg === 3 ? `Jogo ${m.l + 1} de 3` : m.l ? 'Volta' : 'Ida' : '', tt = m.ko ? hyTieTx(k, i, G.hy.cs[k].st[i].ties[m.t]) : '', wx = wxAt(m.v ? vLoc(m.v) : locOf(T(m.h)), m.d);
    a = `<div class="hynx" style="--c:${hyC(k).c[0]};--d:${hyC(k).c[1] === '#FFFFFF' ? hyC(k).c[2] : hyC(k).c[1]}"><div class="hynt">${hyIc(k, 34)}<div><b>${nwe(hyC(k).n)}</b><small>${hyLb(k, i, m)}</small></div><span>${fd(m.d)}</span></div><div class="match">${tm(m.h)}<div class="hyx">${S.fin ? 'FINAL' : 'X'}${leg ? `<small>${leg}</small>` : ''}</div>${tm(m.a)}</div><div class="info">${L.length ? `<div>🔁 ${L.join(' • ')}</div>` : ''}${L.length && tt && S.lg === 3 ? `<div>📊 ${tt}</div>` : ''}${m.ko && S.lg > 1 ? `<div>🎯 <b>${hyStake(k, i, m)}</b></div>` : ''}${m.ko ? `<div>📜 ${hyRg(S)}</div>` : ''}<div>🏟️ ${nwe(m.v || T(m.h).arena)}${m.v ? ' • campo neutro' : ''}</div>${wx ? `<div>${ambWxTx(wx)}</div>` : ''}<div>💪 <span>${moInfo(T(m.h), T(m.a))}</span></div></div></div>`;
  } else a = panel('Fim de ' + H.y, '🏆', `<div class="mu" style="margin-bottom:10px">A temporada acabou. Veja quem ganhou o quê e compare com o que aconteceu de verdade.</div><button class="btn gold" style="width:100%" data-a="hyyear">Ver o resumo do ano</button><div class="sp"></div>${hyGoB()}<button class="btn" style="width:100%" data-a="hynew" data-y="${H.y}">🔁 Jogar ${H.y} com outro clube</button>`);
  const nx = hyMyNext(6).slice(1), mt = H.mt.slice(0, 6), ch = H.nw.slice(0, 5), g0 = x && !x.m.ko ? hyTable(x.k, x.i, x.m.g, 1) : '';
  return `${sqMd()}<div class="g2"><div class="gc">${a}${ks.length ? panelNP('Seus campeonatos', '🏆', `<div class="hyks">${ks.map(k => { const s = hySt(k); return `<div data-a="hytab" data-k="${k}" role="button">${hyIc(k, 26)}<b>${nwe(hyC(k).n.replace(' ' + H.y, ''))}</b><span class="hyt ${s[1]}">${s[0]}</span></div>`; }).join('')}</div>`) : ''}${hyDsPanel()}</div><div class="gc">${g0}${nx.length ? panelNP('Próximos jogos', '📅', `<div class="hyks">${nx.map(({ m, k, i }) => `<div data-a="hytab" data-k="${k}" role="button">${ccCr(m.h === G.me ? m.a : m.h, 24)}<b>${ccNm(m.h === G.me ? m.a : m.h)}<small>${hyLb(k, i, m)}</small></b><span class="mu">${m.h === G.me ? 'casa' : 'fora'} • ${fd(m.d)}</span></div>`).join('')}</div>`) : ''}${mt.length ? panelNP('Seus últimos jogos', '🕑', hyRows(mt)) : ''}${ch.length ? panelNP('Taças já entregues', '📰', hyChs(ch)) : ''}</div></div>`;
}
const hyRg = S => S.lg === 1 ? S.hi ? 'Jogo único na casa da melhor campanha, que joga pelo empate' : 'Jogo único, com pênaltis se empatar' : S.lg === 2 ? 'Ida e volta' + (S.ag ? ', gol fora desempata' : '') + (S.hi ? ', melhor campanha joga pela igualdade' : ', com pênaltis') + (S.el ? '. Visitante que vencer a ida por 2 gols passa direto' : '') : S.pt ? 'Dois jogos; terceiro só se houver igualdade em pontos' : 'Melhor de três: ' + (S.fin ? 'é campeão' : 'passa') + ' quem vencer duas. Se ninguém vencer duas, contam os pontos, ' + (S.pen ? 'depois os pênaltis' : 'o saldo de gols e a melhor campanha');
const hyChs = l => `<div class="hyks">${l.map(k => { const e = G.hy.cs[k].end; return `<div data-a="hytab" data-k="${k}" role="button">${hyIc(k, 26)}<b>${nwe(hyC(k).n.replace(' ' + G.hy.y, ''))}<small>${ccNm(e.ch)}${e.vi ? ', vice: ' + ccNm(e.vi) : ''}</small></b>${ccCr(e.ch, 26)}</div>`; }).join('')}</div>`;
function hyTable(k, i, g, short) {
  const s = G.hy.cs[k].st[i], S = hyC(k).st[i], t = hyTab(k, i), l = hyRank(k, i, g), n = l.length, z = Array(n).fill(''); let a = 0; (S.z || []).forEach(([q, c]) => { if (q > 0) for (let j = 0; j < q && a < n; j++) z[a++] = HYL[c]; else for (let j = 0; j < -q; j++) z[n + q + j] = HYL[c]; });
  if (hyC(k).p98 && !i && s.ms.some(m => m.hg != null)) hyS('bra').avg().forEach(id => { const j = l.indexOf(id); if (!z[j]) z[j] = HYL.dn; });
  const at = l.indexOf(G.me), sh = short && n > 8 && at >= 0 ? l.slice(Math.max(0, Math.min(at - 3, n - 7)), Math.max(0, Math.min(at - 3, n - 7)) + 7) : l, big = n > 6, dn = s.ms.filter(m => m.hg != null).length;
  return panelNP(s.gr.length === 1 ? S.n : 'Grupo ' + 'ABCDEFGHIJKLMNOPQRST'[g], hyIc(k, 18), `<table class="tbl"><tr><th>#</th><th class="l">Clube</th><th>P</th><th>J</th><th>V</th>${big ? '<th class="pcx">E</th><th class="pcx">D</th>' : ''}<th>SG</th></tr>${sh.map(id => { const j = l.indexOf(id), x = t[id]; return `<tr class="${id === G.me ? 'me' : ''}" data-a="hyclub" data-id="${id}"><td style="border-left:3px solid ${z[j] || 'transparent'}">${j + 1}</td><td class="l"><div class="cl">${ccCr(id, 20)}<span class="n">${ccNm(id)}</span></div></td><td><b>${x.p}</b></td><td>${x.j}</td><td>${x.v}</td>${big ? `<td class="pcx">${x.e}</td><td class="pcx">${x.d}</td>` : ''}<td>${x.gp - x.gc}</td></tr>`; }).join('')}</table>${(S.z || []).length || hyC(k).p98 ? `<div class="pb lxl">${(S.z || []).map(x => `<span><i style="background:${HYL[x[1]]}"></i>${x[2]}</span>`).join('')}${hyC(k).p98 && !i ? `<span><i style="background:${HYL.dn}"></i>Pior média 1998 e 1999</span>` : ''}</div>` : ''}`, dn < s.ms.length ? dn + ' de ' + s.ms.length + ' jogos' : 'encerrado');
}
const hyTieH = (k, i, t) => { const L = G.hy.cs[k].st[i].ms.filter(m => m.hg != null && G.hy.cs[k].st[i].ties[m.t] === t).sort((a, b) => a.l - b.l), S = hyC(k).st[i], row = (id, j) => `<div class="${t.w === id ? 'w' : t.w ? 'o' : ''}" data-a="hyclub" data-id="${id}">${ccCr(id, 18)}<span>${ccNm(id)}</span>${L.map(m => `<b>${(m.h === id ? m.hg : m.ag)}</b>`).join('')}${t.pen ? `<b class="gold">(${t.pen[j]})</b>` : ''}</div>`; if (t.bye) return `<div class="cck"><div class="w">${ccCr(t.w, 18)}<span>${ccNm(t.w)}</span></div><small>${S.fin ? 'Campeão direto' : 'Passa direto'}</small></div>`; return `<div class="cck">${row(t.h, 0)}${row(t.a, 1)}${hyTieTx(k, i, t) ? `<small>${hyTieTx(k, i, t)}</small>` : ''}</div>`; };
function hyKo(k) {
  const C = hyC(k), c = G.hy.cs[k]; return C.st.map((S, i) => { if (S.g) return ''; const s = c.st[i], l = s ? s.ties.slice().sort((a, b) => (b.h === G.me || b.a === G.me) - (a.h === G.me || a.a === G.me)) : []; return panelNP(S.n, '🥇', s ? `<div class="pb hykt">${l.map(t => hyTieH(k, i, t)).join('')}</div>` : `<div class="pb mu">Previsto para ${fd(G.hy.y + '-' + S.d[0])}. Os confrontos saem quando a fase anterior acabar.</div>`, s ? '' : ''); }).filter(Boolean).reverse().join('');
}
function hyTabs() {
  const u = G.ui, H = G.hy, my = hyMyKs(), ks = my.concat(hyKs().filter(k => !my.includes(k))), x = hyMyNext()[0], k = u.hyk && H.cs[u.hyk] ? u.hyk : x ? x.k : my[0] || 'bra', C = hyC(k), c = H.cs[k], gs = C.st.map((S, i) => S.g && c.st[i] ? i : -1).filter(i => i >= 0);
  const tb = gs.map(i => ['g' + i, C.st[i].n]).concat(C.st.some(S => !S.g) ? [['ko', 'Mata-mata']] : [], [['jg', 'Jogos'], ['ar', 'Artilheiros'], ['rg', 'Regulamento']]), on = c.st.map((s, i) => s && !s.ok && !C.st[i].side ? i : -1).filter(i => i >= 0), act = on.find(i => (c.st[i].gr ? c.st[i].gr.flat() : c.st[i].ties.flatMap(t => [t.h, t.a])).includes(G.me)) ?? on[0], df = c.end ? C.st[C.st.length - 1].g ? 'g' + (C.st.length - 1) : 'ko' : act == null ? tb[0][0] : C.st[act].g ? 'g' + act : 'ko', hs = (u.sub || {}).hyt, v = tb.some(t => t[0] === hs) ? hs : df; let b = '';
  if (v[0] === 'g') { const i = +v.slice(1), gr = c.st[i].gr, mg = gr.findIndex(g => g.includes(G.me)); b = gr.length === 1 ? hyTable(k, i, 0) : `<div class="g2 avgr">${gr.map((_, g) => g).sort((p, q) => (q === mg) - (p === mg) || p - q).map(g => hyTable(k, i, g)).join('')}</div>`; }
  else if (v === 'ko') b = `<div class="g2 avgr">${hyKo(k)}</div>`; else if (v === 'ar') { const l = hyTop(k, 20); b = panelNP('Artilharia', '⚽', l.length ? `<table class="tbl"><tr><th>#</th><th class="l">Jogador</th><th class="l">Clube</th><th>Gols</th></tr>${l.map(([p, n], i) => `<tr class="${p.club === G.me ? 'me' : ''}"><td>${i + 1}</td><td class="l n">${hyPn(p)}</td><td class="l"><div class="cl">${ccCr(p.club, 18)}<span class="n">${ccNm(p.club)}</span></div></td><td><b>${n}</b></td></tr>`).join('')}</table>` : '<div class="pb mu">Ainda sem gols.</div>'); }
  else if (v === 'rg') b = panel('Como era em ' + H.y, '📜', `<p style="margin:0 0 10px">${C.info}</p><div class="hyreal"><b>Na vida real</b><p>${C.real[2]}</p><small>Campeão: ${nwe(C.real[0])} • Vice: ${nwe(C.real[1])}</small></div>`);
  else { const l = c.st.flatMap((s, i) => s ? s.ms.map(m => ({ m, i })) : []), pl = l.filter(q => q.m.hg != null).sort((p, q) => p.m.d < q.m.d ? 1 : -1), ne = l.filter(q => q.m.hg == null).sort((p, q) => p.m.d < q.m.d ? -1 : 1), by = (a, n) => { const d = [...new Set(a.map(q => q.m.d))].slice(0, n); return d.map(z => `<div class="hyd">${fd(z)}</div>${hyRows(a.filter(q => q.m.d === z).map(q => hyMr(q.m, k, q.i)))}`).join(''); }; b = `<div class="g2">${ne.length ? panelNP('Próximos', '📅', by(ne, 4)) : ''}${pl.length ? panelNP('Resultados', '⚽', by(pl, 6)) : ''}</div>`; }
  return `<div class="hysl">${ks.map(q => `<div class="${q === k ? 'on' : ''}${my.includes(q) ? ' my' : ''}" data-a="hytab" data-k="${q}" role="button" aria-label="${C.n}">${hyIc(q, 28)}<small>${nwe(hyC(q).n.replace(' ' + H.y, '').replace(/^Campeonato |^Copa d[oa] |^Torneio /, ''))}</small></div>`).join('')}</div><div class="hyh">${hyIc(k, 44)}<div><h2>${nwe(C.n)}</h2><small>${c.end ? 'Campeão: ' + ccNm(c.end.ch) : my.includes(k) ? hySt(k)[0] : act == null ? 'Ainda não começou' : C.st[act].n}</small></div></div>${subs(tb, v, 'hyt')}${b}`;
}
const hyPn = p => nwe(p.name) + (p.fk ? ' <small class="hyfk">criado</small>' : '');
function hyTeam() { const q = me().squad.map(P), f = q.filter(p => p.fk).length; return ccTeam() + `<div class="mu" style="font-size:12px;padding:4px 18px 14px">${f ? `${q.length - f} jogadores reais de ${G.hy.y} e ${f} com nome criado pelo jogo: ${q.filter(p => p.fk).map(p => nwe(p.name)).join(', ')}.` : `Todos os ${q.length} jogadores são do elenco real de ${G.hy.y}.`} Posições e forças são estimativas do jogo.</div>`; }
function hyYear() {
  const H = G.hy, L = H.mt, n = r => L.filter(m => m.r === r).length, gp = L.reduce((s, m) => s + (m.h === G.me ? m.hg : m.ag), 0), gc = L.reduce((s, m) => s + (m.h === G.me ? m.ag : m.hg), 0), end = hyKs().filter(k => H.cs[k].end), ti = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="g2"><div class="gc">${panel('Seu ano', '📈', `<div class="grid3">${ti(L.length, 'Jogos')}${ti(n('V') + '-' + n('E') + '-' + n('D'), 'V-E-D')}${ti(gp + ':' + gc, 'Gols')}</div>`)}${H.car ? panelNP('Sua trajetória', '🧳', hyCarT(hyCar()), hyCarN(hyCar()) + ' títulos') : ''}${panelNP('Artilheiros do ano', '⚽', ccTopT('g', 15, 'Gols').replace(/ccclub/g, 'hyclub'))}</div><div class="gc">${panelNP('No jogo e na vida real', '🏆', end.length ? hyVs(end) : '<div class="pb mu">Nenhuma taça entregue até agora.</div>')}${L.length ? panelNP('Todos os seus jogos', '🗓️', `<div class="hyall">${L.map(m => `<div class="hyd">${fd(m.d)} • ${nwe(hyC(m.k).n.replace(' ' + H.y, ''))}</div>${hyRows([m])}`).join('')}</div>`) : ''}</div></div>`;
}
const hyVs = l => `<table class="tbl"><tr><th></th><th class="l">Campeão aqui</th><th class="l">Na vida real</th></tr>${l.map(k => { const e = G.hy.cs[k].end, C = hyC(k), r = G.teams.find(t => t.name === C.real[0]); return `<tr class="${e.ch === G.me ? 'me' : ''}" data-a="hytab" data-k="${k}"><td>${hyIc(k, 24)}</td><td class="l"><div class="cl">${ccCr(e.ch, 20)}<span class="n">${ccNm(e.ch)}</span></div></td><td class="l"><div class="cl">${crest(r, 20)}<span class="n">${nwe(r.name)}</span></div></td></tr>`; }).join('')}</table>`;
const hySet = () => hyTvSet() + lvSetPanel() + smPanel() + panel('Esta temporada', '⚙️', `<div class="mu" style="font-size:13px;margin-bottom:10px">Ela salva sozinha neste aparelho, uma por ano, e não muda nada na sua carreira.</div><div class="grid2"><button class="btn" data-a="hyexit">🏠 Sair</button><button class="btn" data-a="hynew" data-y="${G.hy.y}">🔁 Recomeçar</button></div>`);
function hyAct() {
  const x = hyMyNext()[0]; if (!x) return `<div class="act"><div class="t"><b>Fim de ${G.hy.y}</b><span class="mu">Compare o seu ano com o de verdade</span></div><button class="btn gold" data-a="hyyear">🏆 Resumo</button>${PCKH}</div>`;
  const o = x.m.h === G.me ? x.m.a : x.m.h; return `<div ${bjA(hyK(x.k))}>${ccCr(o, 30)}<div class="t"><b>${bjV(1)}${ccNm(o)}</b><span class="mu">${nwe(hyC(x.k).n.replace(' ' + G.hy.y, ''))} • ${hyLb(x.k, x.i, x.m)}</span></div><button class="btn ghost" data-a="hysim" title="Simular sem assistir" aria-label="Simular sem assistir" style="margin-right:6px">⏩</button><button class="btn gold" data-a="hyplay">▶ Jogar</button>${PCKH}</div>`;
}
function hyRender() {   // chamada por render() quando G.hy existe
  const u = ui(), p = u.hyp || 'home', y = window.scrollY, nv = [['home', '🏠', 'Início'], ['tab', '🏆', 'Tabelas'], ['team', '👥', 'Meu time'], ['year', '📈', 'O ano'], ['set', '⚙️', 'Config.']];
  APP().className = 'game hyw' + (p === 'home' ? '' : ' hdc'); APP().innerHTML = EI(`<div class="hd"><div class="top">${crest(me(), 62)}<div class="idt"><h1>${nwe(me().name)}</h1><div class="coach">${nwe(G.coach.name || 'Treinador')} <i>•</i> <span>${fd(G.date)}</span></div><div class="cmp" data-a="hyexit">🏠 Anos Históricos</div></div><div class="hyb s">${G.hy.y}</div></div></div><main class="pg pg-md">${{ home: hyHome, tab: hyTabs, team: hyTeam, year: hyYear, set: hySet }[p]()}</main>` + hyAct() + `<div class="nav n5">${nv.map(([v, i, l]) => `<div class="${p === v ? 'on' : ''}" data-a="hynav" data-p="${v}"><b>${i}</b>${l}</div>`).join('')}</div>`);
  applyTheme('hy'); if (lastPage !== 'hy' + p + (u.hyk || '')) { window.scrollTo(0, 0); lastPage = 'hy' + p + (u.hyk || ''); } else window.scrollTo(0, y);
}
function hyResModal(out) { const rr = out.results.flatMap(x => x.rr), l = rr.filter(ccMine).concat(rr.filter(r => !ccMine(r) && r.k === out.k)); openModal(`${X()}<h3>${nwe(hyC(out.k).n)}</h3><div class="mu" style="margin-bottom:8px">${out.lb}</div>${out.tx ? `<div class="hytx">${out.tx}</div>` : ''}${hyRows(l)}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`, hyK(out.k)); }
const hyCf = c => Array.from({ length: 34 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${((i * 53) % 24) / 10}s;--c:${[c[0], '#FFE9A3', '#FFFFFF'][i % 3]}"></i>`).join('');
function hyPlModal(p) {   // ficha do jogador: só o ano, sem dinheiro nem contrato
  const g = POSG[p.pos], t = T(p.club), c = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  openModal(`${X()}<div class="cl" style="gap:12px">${crest(t, 46)}<div><h3 style="margin:0">${nwe(p.name)}</h3><div class="mu">${POSN[p.pos]} • ${p.age} anos • ${nwe(t.name)}</div><small class="hyt ${p.fk ? 'x' : 'g'}">${p.fk ? 'Nome criado pelo jogo' : 'Jogador real de ' + G.hy.y}</small></div></div><div class="grid3" style="margin:12px 0">${c(p.ovr, 'Overall')}${c(p.a, 'Jogos')}${c(p.g, p.g === 1 ? 'Gol' : 'Gols')}</div><div class="grid3" style="margin-bottom:12px">${c(p.as || 0, 'Assistências')}${c(p.cs || 0, 'Sem sofrer gol')}${c(p.inj ? '🏥' : p.susp ? '🟥' : '✅', p.inj ? 'Lesionado' : p.susp ? 'Suspenso' : 'Disponível')}</div>${p.at.map((v, i) => `<div class="att"><div><div style="display:flex;justify-content:space-between"><span>${GLAB[g][i]}</span><span>${v}</span></div><div class="bar"><i style="width:${v}%"></i></div></div></div>`).join('')}<div class="mu" style="font-size:12px;margin-top:10px">A força e os atributos são estimativas do jogo.</div>`);
}
function hyCupModal(k) {   // sua taça
  const C = hyC(k), e = G.hy.cs[k].end; openModal(`<div style="position:relative;text-align:center;overflow:hidden;padding:6px 0"><div class="fconf">${hyCf(C.c)}</div>${X()}<div class="mu">${nwe(C.n)}</div><div class="ftro flift" style="display:inline-block;margin:10px 0">${hyIc(k, 130)}</div><div>${ccCr(e.ch, 64)}</div><h3 style="font-size:30px;margin:6px 0 0">${ccNm(e.ch)}</h3><div class="gold" style="font-weight:700">A TAÇA É SUA!</div><div class="mu" style="margin:6px 0 12px">Vice: ${ccNm(e.vi)}${e.art ? ' • Artilheiro: ' + nwe(e.art[0]) + ' (' + e.art[2] + ')' : ''}</div><div class="hyreal"><b>Na vida real, em ${G.hy.y}</b><p>${C.real[0] === T(G.me).name ? 'Foi assim mesmo. ' : nwe(C.real[0]) + ' foi o campeão. '}${C.real[2]}</p></div></div><div class="sp"></div><button class="btn gold" style="width:100%" data-a="close">Continuar</button>`, hyK(k));
}
function hyYearModal() {
  const H = G.hy, my = hyKs().filter(k => H.cs[k].end && H.cs[k].end.ch === G.me), n = r => H.mt.filter(m => m.r === r).length;
  openModal(`${X()}<div style="text-align:center"><div class="hyb">${H.y}</div>${ccCr(G.me, 60)}<h3 style="margin:6px 0 0">${ccNm(G.me)}</h3><div class="mu" style="margin:4px 0 12px">${H.mt.length} jogos: ${n('V')} vitórias, ${n('E')} empates e ${n('D')} derrotas</div><div class="gold" style="font-weight:700;margin-bottom:8px">${my.length ? my.map(k => nwe(hyC(k).n.replace(' ' + H.y, ''))).join(' • ') : 'Um ano sem taças'}</div></div>${hyVs(hyKs().filter(k => H.cs[k].end))}<div class="sp"></div>${hyGoB()}<button class="btn ${hyNy() ? '' : 'gold'}" style="width:100%" data-a="hynew" data-y="${H.y}">🔁 Jogar ${H.y} com outro clube</button><div class="sp"></div><button class="btn" style="width:100%" data-a="close">Fechar</button>`, 'hy');
}
const hyLeave = v => { if (G && G.hy) { save(true); G = null; } HYU = v; queue = []; $('#modal').innerHTML = ''; lastPage = null; render(); };
Object.assign(C, { hydiff(v) { HYU.diff = +v; } });
Object.assign(A, {
  hyhub() { const b = !!(G && !G.hy); if (G) save(true); HYU = { v: 'hub', b }; queue = []; $('#modal').innerHTML = ''; lastPage = null; render(); }, hyhub2() { HYU = { v: 'hub', b: HYU.b }; lastPage = null; render(); }, hyback() { HYU = null; lastPage = null; render(); }, hyexit() { hyLeave({ v: 'hub' }); },
  hynew(d) { hyLeave({ v: 'pick', y: +d.y, lg: 'A', n: '', diff: 1, b: HYU && HYU.b }); }, hylg(d) { HYU.lg = d.v; render(); }, hyclb(d) { HYU.n = HYU.n === d.n ? '' : d.n; render(); },
  async hyopen(d) { const y = +d.y, U = HYU = { v: 'load', y, b: HYU.b }; render(); const ok = await hyLoad(y); if (HYU !== U) return; HYU = ok ? null : { v: 'hub', b: U.b }; lastPage = null; render(); if (!ok) alert2('Não consegui abrir este save.'); },
  hystart() { const u = HYU; if (!u.n) return; if (hyIdx()[u.y] && !confirm('Começar de novo apaga a temporada de ' + u.y + ' que está salva. Continuar?')) return; HYU = { v: 'load', y: u.y }; render(); hyBoot(u.y, u.n, u.diff, u.car && { car: u.car }); }, hygoy() { hyGoY(1); }, hygoo() { hyGoY(0); },
  hynav(d) { ui().hyp = d.p; render(); }, hytab(d) { const u = ui(); u.hyp = 'tab'; u.hyk = d.k; if (u.sub) delete u.sub.hyt; if ($('#modal').firstElementChild) closeModal(); else render(); }, hyplay() { hyGo(false); }, hysim() { hyGo(true); }, hyyear() { hyYearModal(); },
  hyclub(d) {
    const t = T(+d.id), lu = new Set(getLineup(t)), q = t.squad.map(P), f = q.filter(p => p.fk).length, g = hyTag(q.length - f);
    openModal(`${X()}<div class="cl" style="gap:12px">${crest(t, 54)}<div><h3 style="margin:0">${nwe(t.name)}</h3><div class="mu">Força ${Math.round(teamOvr(t))} • ${t.form}</div><small class="hyt ${g[1]}">${g[0]}</small></div></div><div class="sp"></div><table class="tbl"><tr><th class="l">Pos</th><th class="l">Jogador</th><th>Id</th><th>Gols</th><th>Ovr</th></tr>${q.sort((a, b) => lu.has(b.id) - lu.has(a.id) || b.ovr - a.ovr).map(p => `<tr><td class="l">${pp(p.pos)}</td><td class="l n">${hyPn(p)}${lu.has(p.id) ? ' <span class="badge b-c">titular</span>' : ''} ${stBadge(p)}</td><td>${p.age}</td><td>${p.g}</td><td>${ov(p.ovr)}</td></tr>`).join('')}</table>`, 'hy');
  }
});
{ const s = document.createElement('style'); s.textContent = `.hyb{font:800 64px/1 'Courier New',monospace;letter-spacing:6px;color:#FFC629;text-align:center;text-shadow:0 0 14px rgba(255,170,0,.55),0 0 2px #FFE9A3;background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 4px),#070B14;border:2px solid #2A2410;border-radius:12px;padding:12px 6px 10px 12px;margin-bottom:10px}.hyb.s{font-size:22px;letter-spacing:2px;padding:6px 5px 5px 8px;margin:0 0 0 auto;align-self:center;border-radius:8px}
.hyn{font:800 17px/1 'Courier New',monospace;color:#FFC629;background:#070B14;border:1px solid #4A3D10;border-radius:6px;padding:8px 5px;text-shadow:0 0 8px rgba(255,170,0,.6)}.hyic{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}.hyic svg,.hyic img{width:100%;height:100%}
.hyy{background:var(--s1,#111a2c);border:1px solid var(--ln,#24324d);border-radius:16px;padding:14px;margin:14px 0}.hyy p{margin:0 0 10px;font-size:14px}.hyst{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}.hyg{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}.hyg span{font:700 20px 'Courier New',monospace;text-align:center;padding:10px 4px;border:1px dashed var(--ln,#33415c);border-radius:10px;opacity:.6}.hyg small{display:block;font:500 11px var(--body,inherit)}
.hyl{display:grid;gap:8px}.hyl>div{display:flex;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--ln,#24324d);border-radius:12px;background:var(--s1,#111a2c);cursor:pointer}.hyl>div.on{border-color:#FFC629;box-shadow:0 0 0 1px #FFC629}.hyl .g{flex:1;min-width:0}.hyl b{display:block}.hyp{display:inline-flex;gap:5px;align-items:center;font-size:12px}.hyl .hyst{gap:6px 12px;margin:8px 0}
.hyt{font-size:12px;color:var(--tx2,#a9b4c8)}.hyt.g{color:#5FDB8B}.hyt.y{color:#F2C84B}.hyt.r{color:#FF7B72}.hyt.x{opacity:.8}.hyfk{font-size:10px;opacity:.7;border:1px solid currentColor;border-radius:4px;padding:0 4px}
.hynx{margin:0 16px 14px;border-radius:16px;overflow:hidden;border:1px solid var(--c);background:linear-gradient(160deg,color-mix(in srgb,var(--d) 78%,#000) 0,#0a0f1a 75%)}.hynt{display:flex;gap:10px;align-items:center;padding:10px 14px;border-bottom:2px solid var(--c);background:rgba(0,0,0,.28)}.hynt div{flex:1;min-width:0}.hynt b,.hynt small{display:block}.hynt span:last-child{font-size:12px}.hynx .match{padding:16px 10px 8px}.hyx{font:800 22px var(--disp);color:var(--c);filter:brightness(1.35)}.hyx small{display:block;font:600 12px var(--disp);letter-spacing:.02em}.hynx .info{padding:0 14px 12px}.hytx{text-align:center;font-weight:600;margin:0 0 8px}
.hyks{padding:0 14px 10px}.hyks>div{display:flex;gap:10px;align-items:center;padding:8px 2px;border-top:1px solid var(--ln,rgba(255,255,255,.08));cursor:pointer;min-height:44px}.hyks>div:first-child{border-top:0}.hyks b{flex:1;min-width:0;font-weight:600}.hyks small{display:block;font-weight:400;font-size:12px;opacity:.75}.hyks>div>span:last-child{font-size:12px;text-align:right}
.hysl{display:flex;gap:8px;overflow-x:auto;padding:4px 16px 10px;scrollbar-width:none}.hysl>div{flex:0 0 74px;text-align:center;padding:8px 4px;border-radius:12px;border:1px solid var(--ln,#24324d);cursor:pointer;opacity:.72}.hysl>div.my{opacity:1}.hysl>div.on{opacity:1;border-color:#FFC629;background:rgba(255,198,41,.1)}.hysl small{display:block;font-size:10.5px;line-height:1.15;margin-top:4px}.hyh{display:flex;gap:12px;align-items:center;padding:4px 18px 10px}.hyh h2{margin:0;font-size:22px}
.hykt{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}.hykt .cck b{min-width:16px;text-align:center;margin-left:4px}.hyd{padding:8px 16px 2px;font-size:12px;opacity:.75}.hyall{max-height:520px;overflow:auto}.hyreal{border-left:3px solid #FFC629;padding:6px 12px;background:rgba(255,198,41,.07);border-radius:0 10px 10px 0;text-align:left}.hyreal p{margin:4px 0;font-size:14px}.hyreal small{opacity:.8}
@media(min-width:900px){.hyl{grid-template-columns:1fr 1fr}.hysl{flex-wrap:wrap}.hynx{margin:0 0 14px}}`; document.head.appendChild(s); }

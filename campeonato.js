/* Gestão FC — criador de campeonato.
   O técnico escolhe nome, troféu, formato, regras e clubes, e joga quando quiser, fora da carreira. Cada campeonato é um save próprio e
   pequeno (só os clubes escolhidos), aberto pela tela inicial ou pela aba Competições. Usa o mesmo G do jogo, com G.mode = 'cc' e o estado
   em G.cc; as partidas são as do motor principal (simMatch e a partida ao vivo com decisões). Nada daqui mexe na carreira.
     G.cc.fx  rodadas de grupos ou pontos corridos: [[mandante, visitante, grupo]...]      G.cc.tb  tabela por clube
     G.cc.ks  fases do mata-mata: { n: nome, lg: jogos por confronto, ties }               G.cc.ki / lg  fase e jogo atuais */
'use strict';
const CCMAX = 6, CCIX = 'gestaofc5_ccx', CCGAL = 'gestaofc_trofeus', ccKey = id => 'gestaofc5_cc' + id, ccIx = cl => cl ? CLIX : CCIX, ccId = v => /^c/.test(v) ? v : +v;   // os Times Clássicos (classicos.js) têm lista própria, com ids 'c1', 'c2'...
let CCB = false, CCW = {};   // CCU (no index.html): tela aberta, lista ou criação; CCB: veio da carreira; CCW: elencos já carregados, por origem

const CCS = ['Taça clássica', 'Copa do mundo', 'Orelhuda', 'Escudo', 'Estrela', 'Bola'];
const CCM = [['Ouro', '#FFE9A3', '#E0A92B', '#8A5A0C'], ['Prata', '#FFFFFF', '#B9C3CC', '#5F6B75'], ['Bronze', '#FFD2A6', '#C07A3E', '#6B3A14'], ['Esmeralda', '#B9FFD9', '#1FA968', '#0A4F30'],
  ['Rubi', '#FFC2C8', '#D22F45', '#6E0E1D'], ['Safira', '#C2DDFF', '#2F74DE', '#0E2F6E'], ['Ônix', '#A9B1BC', '#3A414C', '#14171C'], ['Rosé', '#FFE1DC', '#E39A92', '#8C4640']];
const CCC = ['#2DBE6C', '#2F7DE1', '#D8A927', '#D1382F', '#8A4FE0', '#F28A1C', '#1CB5C9', '#E0508F'];
const CCF = { liga: ['📋', 'Pontos corridos', 'Todos contra todos. Quem somar mais pontos leva a taça.'], mata: ['🥇', 'Mata-mata', 'Perdeu, está fora. Do primeiro jogo até a final.'], grupos: ['🏆', 'Grupos e mata-mata', 'Grupos de 4 clubes, depois mata-mata, como na Copa do Mundo.'] };
const CCN = { liga: [3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20], mata: [2, 4, 8, 16, 32], grupos: [8, 12, 16, 24, 32] };
const CCKO = { 1: 'Final', 2: 'Semifinal', 4: 'Quartas de final', 8: 'Oitavas de final', 16: '16 avos de final' };
const CCV = CUPV.concat(LIBV.filter(v => !CUPV.some(x => x[0] === v[0])));   // palcos de final e de sede única
const CCL = [['1', 'Série A', t => t.div === 1], ['2', 'Série B', t => t.div === 2], ['3', 'Série C', t => t.div === 3], ['4', 'Série D', t => t.div === 4], ['5', 'Mais do Brasil', t => !t.ext && !t.foreign && !(t.div >= 1 && t.div <= 4)], ['SA', 'América do Sul', t => !!t.foreign]]
  .concat(LGS.map(k => [k, EUC[k], t => t.lg === k || t.l2 === k])).concat([['EUX', 'Resto da Europa', t => t.conf === 'EU' && !t.lg && !t.l2], ['MD', 'Resto do mundo', t => ['AS', 'AF', 'CN', 'OC'].includes(t.conf)], ['all', 'Todos', () => true]]);
const CCPRE = [
  ['⚡ Desafio rápido', '8 clubes fortes sorteados, mata-mata em jogo único', { name: 'Desafio Rápido', fmt: 'mata', n: 8, lg2: 1, tro: { s: 5, m: 1 }, col: 1 }, l => R.shuffle(l.slice(0, 40)).slice(0, 8)],
  ['🏆 Clássicos do Brasil', '12 gigantes brasileiros em pontos corridos', { name: 'Copa dos Gigantes', fmt: 'liga', n: 12, turn: 1, tro: { s: 0, m: 0 }, col: 0 }, l => ['Flamengo', 'Palmeiras', 'Corinthians', 'São Paulo', 'Santos', 'Vasco', 'Fluminense', 'Botafogo', 'Grêmio', 'Internacional', 'Cruzeiro', 'Atlético-MG'].map(n => l.find(t => t.name === n)).filter(Boolean)],
  ['🌎 Super Mundial', 'Os 32 clubes mais fortes do mundo, com grupos', { name: 'Super Mundial', fmt: 'grupos', n: 32, turn: 1, lg2: 1, neu: 1, tro: { s: 1, m: 0 }, col: 2 }, l => l.slice(0, 32)]
];

// ---------- aparência ----------
{ const s = document.createElement('style'); s.textContent = `
.cct{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.cct>div{border:1px solid var(--bd2);border-radius:14px;background:var(--s1);padding:10px 4px 8px;text-align:center;cursor:pointer;font-size:12px;color:var(--tx2)}.cct>div.on{border-color:var(--ac);background:var(--acs);color:var(--ac)}.cct svg{display:block;margin:0 auto 4px}
.ccd{display:flex;gap:8px}.ccd button{flex:0 1 40px;min-width:0;aspect-ratio:1;border-radius:50%;border:2px solid var(--bd2);cursor:pointer;padding:0}.ccd button.on{outline:3px solid var(--tx);outline-offset:2px}
.ccp{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 14px}.ccp div{border-top:3px solid var(--bd2);padding-top:6px;font-size:11.5px;color:var(--tx3);cursor:pointer}.ccp div.ok{border-color:var(--acb);color:var(--tx2)}.ccp div.on{border-color:var(--ac);color:var(--ac);font-weight:600}
.ccf{display:flex;gap:12px;align-items:center;padding:12px 14px;border:1px solid var(--bd2);border-radius:14px;background:var(--s1);margin-bottom:8px;cursor:pointer}.ccf.on{border-color:var(--ac);background:var(--acs)}.ccf b{font:700 18px var(--disp)}
.cco{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--bd)}.cco>div:first-child{flex:1;min-width:0;font-size:14px}.cco small{display:block;color:var(--tx3);font-size:12px}.cco .sel{max-width:190px}
.ccs{display:flex;gap:6px;flex-wrap:wrap}.ccs span{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border:1px solid var(--acb);border-radius:99px;background:var(--acs);font-size:12.5px;cursor:pointer}
.ccl{display:grid;grid-template-columns:1fr;gap:6px;margin-top:8px}.ccl>div{display:flex;align-items:center;gap:10px;min-width:0;padding:7px 10px;border:1px solid var(--bd);border-radius:12px;background:var(--s1);cursor:pointer}.ccl>div.on{border-color:var(--ac);background:var(--acs)}.ccl .g{flex:1;min-width:0}.ccl .g b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ccl small{color:var(--tx3)}
@media (min-width:600px){.ccl{grid-template-columns:1fr 1fr}}
.ccb{display:flex;gap:14px;overflow-x:auto;padding:4px 16px 16px}.ccb>div{flex:0 0 196px;display:flex;flex-direction:column}.ccb h4{font:700 13px var(--disp);color:var(--tx2);margin:0 0 6px;white-space:nowrap}.ccb .r{flex:1;display:flex;flex-direction:column;justify-content:space-around;gap:8px}
.cck{border:1px solid var(--bd2);border-radius:10px;background:var(--s2);font-size:12.5px;overflow:hidden}.cck.me{border-color:var(--ac)}.cck>div{display:flex;align-items:center;gap:6px;padding:5px 8px;height:32px}.cck>div+div{border-top:1px solid var(--bd)}.cck span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cck .w{font-weight:700}.cck .o{opacity:.5}.cck small{display:block;padding:0 8px 4px;color:var(--tx3);font-size:10.5px}
.ccg{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.ccg>div{border:1px solid var(--bd);border-radius:14px;background:var(--s1);padding:12px 6px;text-align:center;font-size:12px;min-width:0}.ccg>div.me{border-color:var(--go)}.ccg svg{display:block;margin:0 auto 6px}.ccg b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ccr>*{animation:ccin .4s both}@keyframes ccin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.ccr>*{animation:none}}
#app.game>.nav.n5{grid-template-columns:repeat(5,1fr)}#app.ccw{max-width:none}
#app.game>.hd .top{pointer-events:none}#app.game>.hd .top .cmp{pointer-events:auto}
`; document.head.appendChild(s); }
function ccTro(o, s) {   // desenho do troféu: o = { s: modelo, m: metal }, s = altura
  const m = CCM[o.m] || CCM[0], id = 'cct' + (CCM[o.m] ? o.m : 0), f = `fill="url(#${id})" stroke="${m[3]}" stroke-width="1.6" stroke-linejoin="round"`, h = `fill="none" stroke="url(#${id})" stroke-linecap="round"`;
  const st = pt => { let r = ''; for (let i = 0; i < 10; i++) { const a = Math.PI * (i / 5 - .5), q = i % 2 ? pt[2] * .42 : pt[2]; r += (i ? 'L' : 'M') + (pt[0] + Math.cos(a) * q).toFixed(1) + ' ' + (pt[1] + Math.sin(a) * q).toFixed(1); } return r + 'Z'; };
  const stem = y => `<path d="M46 ${y}H54L57 97H43Z" ${f}/>`, ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" ${f}/><path d="${[0, 1, 2, 3, 4].map(i => { const a = Math.PI * (i * .4 - .5); return (i ? 'L' : 'M') + (x + Math.cos(a) * r * .36).toFixed(1) + ' ' + (y + Math.sin(a) * r * .36).toFixed(1); }).join('')}Z" fill="${m[3]}" opacity=".75"/>` + [0, 1, 2, 3, 4].map(i => { const a = Math.PI * (i * .4 - .5), c = Math.cos(a), n = Math.sin(a); return `<path d="M${(x + c * r * .36).toFixed(1)} ${(y + n * r * .36).toFixed(1)}L${(x + c * r * .92).toFixed(1)} ${(y + n * r * .92).toFixed(1)}" stroke="${m[3]}" stroke-width="1.6" opacity=".75"/>`; }).join('');
  const b = [
    () => `<path d="M30 24C8 20 10 54 38 58M70 24C92 20 90 54 62 58" ${h} stroke-width="5"/>${stem(70)}<path d="M26 14H74C74 50 66 68 50 74C34 68 26 50 26 14Z" ${f}/><path d="${st([50, 38, 12])}" fill="${m[3]}" opacity=".7"/>`,
    () => `<path d="M38 97C44 82 30 68 34 48C42 60 58 60 66 48C70 68 56 82 62 97Z" ${f}/>${ball(50, 32, 22)}`,
    () => `<path d="M36 18C-2 14 4 62 42 66M64 18C102 14 96 62 58 66" ${h} stroke-width="5"/>${stem(72)}<path d="M33 10H67L64 50C63 66 57 76 50 78C43 76 37 66 36 50Z" ${f}/><path d="M35 22H65" stroke="${m[3]}" stroke-width="1.6" opacity=".7"/>`,
    () => `<path d="M50 6L86 18V52C86 78 68 92 50 100C32 92 14 78 14 52V18Z" ${f}/><path d="M50 16L77 25V52C77 72 63 83 50 90C37 83 23 72 23 52V25Z" fill="none" stroke="${m[3]}" stroke-width="1.6" opacity=".7"/><path d="${st([50, 50, 19])}" fill="${m[3]}" opacity=".7"/>`,
    () => `${stem(60)}<path d="${st([50, 40, 36])}" ${f}/>`,
    () => `<path d="M34 97C42 86 40 74 28 60C42 68 58 68 72 60C60 74 58 86 66 97Z" ${f}/>${ball(50, 36, 27)}`
  ][o.s] || (() => '');
  return `<svg width="${Math.round(s * .84)}" height="${s}" viewBox="0 0 100 119" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m[1]}"/><stop offset=".5" stop-color="${m[2]}"/><stop offset="1" stop-color="${m[3]}"/></linearGradient></defs>${b()}<path d="M36 97H64L68 106H32Z" ${f}/><rect x="27" y="106" width="46" height="12" rx="2" fill="#1B1512" stroke="${m[3]}" stroke-width="1.2"/><rect x="38" y="109" width="24" height="6" rx="1" fill="${m[2]}"/></svg>`;
}
let ccThC = '';
function ccTheme(i) {   // a cor do campeonato pinta as telas dele
  const c = CCC[i] || CCC[0]; if (ccThC !== c) { ccThC = c; delete _thO.cc; TH.cc = { c: [c, '#0B0B0B', '#FFFFFF', '#D8A927'], a: 0, b: 0, g: [0, 3], s: 3, sat: .42 }; }
  return 'cc';
}
const ccClean = s => String(s || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32);

// ---------- dados guardados no aparelho ----------
const ccRead = k => { try { const l = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
const ccWrite = (k, l) => { try { localStorage.setItem(k, JSON.stringify(l)); return true; } catch (e) { svFail(e); return false; } };
const ccMini = t => t ? { name: t.name, short: t.short, uf: t.uf, c1: t.c1, c2: t.c2, pat: t.pat, rep: t.rep, div: t.div } : null;   // o bastante para o escudo
function ccPut() {   // grava o campeonato aberto e o resumo dele na lista
  const c = G.cc, ok = save(true), l = ccRead(ccIx(c.cl)).filter(x => x.id !== c.id);
  l.unshift({ id: c.id, name: c.name, tro: c.tro, col: c.col, ed: c.ed, st: ccStage(), my: ccMini(T(G.me)), champ: ccMini(T(c.champ)), n: G.teams.length }); ccWrite(ccIx(c.cl), l); return ok;
}
function ccOpen(id) {
  try { const s = localStorage.getItem(ccKey(id)); if (!s) return false; const g = unpackSave(s); if (!g || g.mode !== 'cc') return false; G = g; G.ui = {}; CCU = null; queue = []; lastPage = null; return true; } catch (e) { return false; }
}

// ---------- elencos disponíveis ----------
function ccWorld(src) {   // src: 0 = elencos do início do jogo; 1 ou 2 = elencos atuais daquele save
  if (src === 'cl') return clWorld(); if (CCW[src]) return CCW[src]; const g0 = G; let g = null;
  if (src) { try { g = unpackSave(saveRaw(src)); } catch (e) { } }
  else {
    try { G = { v: 16, year: Y0, nid: 1, players: {}, teams: [], hist: {}, sc: {}, cx: {}, news: [], nw: [], offers: [], free: [], ledger: {}, ui: {}, coach: { name: '', rep: 40, hist: [] } }; mkClubs(); g = G; } finally { G = g0; }
    g.teams.forEach(t => { t.style = R.pick(['eq', 'eq', 'pre', 'pos', 'ctr']); });
  }
  if (!g || !g.teams) return null;
  const L = [];
  g.teams.forEach(t => {
    const sq = (t.squad || []).map(id => g.players[id]).filter(Boolean); if (sq.length < 14 || !sq.some(p => p.pos === 'GL')) return;
    const o = sq.map(p => p.ovr).sort((a, b) => b - a).slice(0, 14); L.push({ t, id: t.id, name: t.name, ovr: o.reduce((a, b) => a + b, 0) / o.length, q: norm(t.name + ' ' + t.short + ' ' + (t.uf || '')) });
  });
  L.sort((a, b) => b.ovr - a.ovr || (a.name < b.name ? -1 : 1));
  return (CCW[src] = { g, L, by: Object.fromEntries(L.map(x => [x.id, x])), me: src ? g.me : 0 });
}
function ccSrcs() { const l = [[0, 'Início do jogo (temporada ' + Y0 + ')']]; for (let n = 1; n <= NSLOT; n++) { const s = saveInfo(n); if (s && !s.bad) l.push([n, 'Save ' + n + ': ' + nwe(s.club) + ' ' + s.year]); } return l; }

// ---------- criação e sorteio ----------
const ccDraft = o => Object.assign({ name: '', tro: { s: 0, m: 0 }, col: 0, fmt: 'grupos', n: 16, turn: 1, lg2: 1, third: 1, neu: 0, ven: 0, seed: 1, cards: 1, src: 0, ids: [], my: null, diff: 1 }, o);
function ccNew(d) {
  const ix = ccRead(ccIx(d.cl)), nid = n => d.cl ? 'c' + n : n; let n0 = 1; while (ix.some(x => x.id === nid(n0))) n0++; const id = nid(n0);
  const W = ccWorld(d.src), g = { mode: 'cc', v: 1, year: W.g.year, date: W.g.year + '-07-03', diff: d.diff, me: 0, teams: [], players: {}, news: [], nw: [], nwId: 0, ledger: {}, morale: 60, coach: { name: ccClean(typeof pick !== 'undefined' && pick.coach) || 'Treinador' }, ui: {}, amb: { w: 1, c: 1, v: 1 } };
  d.ids.forEach((wid, i) => {
    const t0 = W.by[wid].t, t = Object.assign(ccMini(t0), { id: i + 1, cap: t0.cap, arena: t0.arena, form: t0.form || '4-4-2', style: t0.style || 'eq', lineup: null, squad: [] });
    ['foreign', 'ext', 'lg', 'l2', 'conf', 'nm', 'cl'].forEach(k => { if (t0[k] != null) t[k] = t0[k]; }); if (wid === d.my) { g.me = t.id; if (t0.lineup) t.lineup = t0.lineup.slice(); }
    t0.squad.forEach(pid => { const p = W.g.players[pid]; if (!p) return; t.squad.push(pid);
      g.players[pid] = { id: pid, name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, pot: p.pot, at: p.at, club: t.id, contract: 3, g: 0, gl: 0, a: 0, as: 0, al: 0, cs: 0, cl: 0, y: 0, susp: 0, inj: 0, cg: 0, cas: 0, ca: 0 }; const by = p.by || (p.real ? W.g.year - p.age : 0); if (by) g.players[pid].by = by; });
    t.f = Math.round(W.by[wid].ovr * 10) / 10; g.teams.push(t);
  });
  g.cc = { id, name: ccClean(d.name) || 'Meu Campeonato', tro: d.tro, col: d.col, fmt: d.fmt, turn: d.turn, lg2: d.lg2, third: d.third, neu: d.neu, ven: d.ven, seed: d.seed, cards: d.cards, ed: 1, hist: [] }; if (d.cl) g.cc.cl = 1;
  G = g; ccDraw(); return ccPut();
}
function ccDraw() {   // monta uma edição (a primeira ou uma nova)
  const c = G.cc, ids = G.teams.map(t => t.id), byF = ids.slice().sort((a, b) => T(b).f - T(a).f);
  Object.assign(c, { fx: [], rs: [], rd: 0, gs: null, tb: {}, ks: [], ki: 0, lg: 0, champ: 0, vice: 0, trd: 0, aw: null, gt: null, day: 0, my: [], sort: {} });
  ids.forEach(id => { c.tb[id] = { p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }; c.sort[id] = Math.random(); }); G.morale = 60;
  Object.values(G.players).forEach(p => { ['g', 'gl', 'a', 'as', 'al', 'cs', 'cl', 'y', 'susp', 'inj', 'cg', 'cas', 'ca'].forEach(k => { p[k] = 0; }); });
  if (c.fmt === 'mata') {
    const h = ids.length / 2; let P_;
    if (c.seed && h > 1) { const top = byF.slice(0, 2), hd = R.shuffle(byF.slice(2, h)), ot = R.shuffle(byF.slice(h)), sl = []; for (let i = 0; i < h; i++) sl.push(i === 0 ? top[0] : i === h / 2 ? top[1] : hd.pop()); P_ = sl.map((a, i) => [a, ot[i]]); }
    else { const s = R.shuffle(ids.slice()); P_ = []; for (let i = 0; i < s.length; i += 2) P_.push([s[i], s[i + 1]]); }
    ccStageAdd(P_); return;
  }
  const gn = c.fmt === 'liga' ? 1 : ids.length / 4;
  if (gn === 1) c.gs = [ids.slice()];
  else { c.gs = Array.from({ length: gn }, () => []); const l = c.seed ? byF : R.shuffle(ids.slice()); for (let i = 0; i < 4; i++) R.shuffle(l.slice(i * gn, (i + 1) * gn)).forEach((id, j) => c.gs[j].push(id)); }
  c.gs.forEach((g, gi) => { const l = g.slice(); if (l.length % 2) l.push(0); const rr = roundRobin(l), nr = c.turn === 2 ? rr.length : rr.length / 2; for (let r = 0; r < nr; r++) (c.fx[r] = c.fx[r] || []).push(...rr[r].filter(m => m[0] && m[1]).map(m => [m[0], m[1], gi])); });
}
const ccBest = (a, b) => { const s = G.cc.tb, k = id => s[id].p * 1000 + (s[id].gp - s[id].gc) * 10 + s[id].gp + T(id).f / 1000; return k(a) >= k(b) ? [a, b] : [b, a]; };   // quem fez a melhor campanha decide em casa
function ccStageAdd(prs, nm, legs) {
  const c = G.cc, fin_ = prs.length === 1; legs = legs || (fin_ ? 1 : c.lg2);
  c.ks.push({ n: nm || CCKO[prs.length], lg: legs, ties: prs.map(([a, b]) => { const [x, y] = ccBest(a, b); return legs === 2 ? { h: y, a: x, w: null } : { h: x, a: y, w: null }; }) });
}
const ccRank = (ids, s = G.cc.tb) => { const c = G.cc; return ids.slice().sort((a, b) => s[b].p - s[a].p || s[b].v - s[a].v || (s[b].gp - s[b].gc) - (s[a].gp - s[a].gc) || s[b].gp - s[a].gp || c.sort[a] - c.sort[b]); };
const ccQual = n => n === 1 ? [0, 0] : [n * 2, { 3: 2, 6: 4 }[n] || 0];   // vagas diretas e melhores terceiros, pelo número de grupos
function ccThirds() { const gs = G.cc.gs; return ccRank(gs.map(g => ccRank(g)[2])).slice(0, ccQual(gs.length)[1]); }
function ccToKO() {   // fim dos grupos: monta o primeiro mata-mata
  const c = G.cc, rk = c.gs.map(g => ccRank(g)), n = rk.length, th = ccThirds(), P_ = []; c.gt = JSON.parse(JSON.stringify(c.tb));
  if (!th.length) { for (let k = 0; k < 2; k++) for (let i = 0; i < n; i += 2) P_.push([rk[i + k][0], rk[i + 1 - k][1]]); ccStageAdd(P_); return; }
  const gOf = id => c.gs.findIndex(g => g.includes(id)), all = ccRank(rk.map(r => r[0])).concat(ccRank(rk.map(r => r[1])), th), h = all.length / 2, a = all.slice(0, h), b = all.slice(h).reverse();
  let ord = [0]; while (ord.length < h) { const z = ord.length * 2; ord = ord.flatMap(i => [i, z - 1 - i]); }
  for (let i = 0; i < h; i++) if (gOf(a[i]) === gOf(b[i])) { const j = b.findIndex((x, q) => gOf(x) !== gOf(a[i]) && gOf(b[i]) !== gOf(a[q])); if (j >= 0) [b[i], b[j]] = [b[j], b[i]]; }   // evita repetir jogo do grupo
  ccStageAdd(ord.map(i => [a[i], b[i]]));
}

// ---------- jogos ----------
function ccToday() {   // próximos jogos: { lb: nome da rodada, ms: [{ h, a, g?, t?, i }], leg }
  const c = G.cc; if (c.champ) return null;
  if (c.rd < c.fx.length) return { lb: (c.fmt === 'grupos' ? 'Grupos • ' : '') + 'Rodada ' + (c.rd + 1), ms: c.fx[c.rd].map(m => ({ h: m[0], a: m[1], g: m[2] })) };
  const s = c.ks[c.ki]; if (!s) return null;
  return { s, leg: c.lg, lb: s.n + (s.lg === 2 ? c.lg ? ' • volta' : ' • ida' : ''), ms: s.ties.map(t => c.lg ? { h: t.a, a: t.h, t } : { h: t.h, a: t.a, t }) };
}
const ccMine = m => m.h === G.me || m.a === G.me;
const ccNextMine = () => { const d = ccToday(); return d && d.ms.find(ccMine); };
const ccNeu = s => !!G.cc.neu || !!(s && s.n === 'Final');
const ccStage = () => { const c = G.cc, d = ccToday(); return c.champ ? 'Encerrado' : c.rd < c.fx.length ? d.lb + ' de ' + c.fx.length : d ? d.lb : ''; };
const ccIn = () => { const c = G.cc; if (!G.me || c.champ) return false; if (c.rd < c.fx.length) return true; return c.ks[c.ki].ties.some(ccMine) || (c.ki < c.ks.length - 1 && c.ks.slice(c.ki).some(s => s.ties.some(ccMine))); };
function ccDay() {   // joga uma rodada inteira; devolve no formato do jogo principal { user, results }
  const c = G.cc, d = ccToday(), out = { user: null, results: [] }, rr = []; if (!d) return out;
  const pl = Object.values(G.players), s0 = pl.filter(p => p.susp > 0), i0 = pl.filter(p => p.inj > 0), on = NWQ.on, um = JUR.um, jd0 = JUR.d; NWQ.on = false; NWQ.k = null; JUR.d = null;
  try {
    d.ms.forEach(m => {
      const neu = ccNeu(d.s), v = neu ? venueStr(CCV[c.ven]) : '', single = d.s && d.s.lg === 1; JUR.um = v ? { h: m.h, a: m.a, arena: v } : null;
      const res = simMatch(T(m.h), T(m.a), { cup: !!single, nl: true, neu }); if (v) res.arena = v;
      const r = { h: m.h, a: m.a, hg: res.hg, ag: res.ag }; if (m.g != null) r.g = m.g; if (res.pen) r.pen = res.pen; rr.push(r);
      [[m.h, res.hg, res.ag], [m.a, res.ag, res.hg]].forEach(([id, f, k]) => { const s = c.tb[id]; s.j++; s.gp += f; s.gc += k; if (f > k) { s.v++; s.p += 3; } else if (f === k) { s.e++; s.p++; } else s.d++; });
      if (d.s) { const t = m.t;
        if (single) { t.hg = res.hg; t.ag = res.ag; t.pen = res.pen || null; t.w = res.w; }
        else if (!d.leg) t.l1 = [res.hg, res.ag];
        else { t.l2 = [res.ag, res.hg]; t.hg = t.l1[0] + t.l2[0]; t.ag = t.l1[1] + t.l2[1];
          if (t.hg !== t.ag) t.w = t.hg > t.ag ? t.h : t.a; else { t.pen = shootout(t.h, t.a); t.w = t.pen[0] > t.pen[1] ? t.h : t.a; }
          r.ko = res.ko = { l: [t.l1[1], t.l1[0]], w: t.w === m.h ? 0 : 1 }; if (t.pen) r.ko.p = [t.pen[1], t.pen[0]]; if (d.s.n === 'Final') r.ko.f = 1; } }
      if (ccMine(m)) {
        const home = m.h === G.me, f = home ? res.hg : res.ag, k = home ? res.ag : res.hg, x = { date: G.date, comp: c.name, round: d.lb, h: m.h, a: m.a, hg: res.hg, ag: res.ag, pen: res.pen, home, r: res.pen ? (res.w === G.me ? 'V' : 'D') : f > k ? 'V' : f < k ? 'D' : 'E' };
        if (r.ko) x.ko = r.ko; c.my.unshift(x); moraleMatch(res); out.user = { res, m: x };
      }
    });
  } finally { NWQ.on = on; JUR.um = um; JUR.d = jd0; }
  const pld = new Set(rr.flatMap(r => [r.h, r.a]));   // só cumpre suspensão quem teve jogo
  s0.forEach(p => { if (pld.has(p.club)) p.susp--; }); i0.forEach(p => p.inj--); if (!c.cards) pl.forEach(p => { p.y = p.susp = p.inj = 0; });
  c.rs.push({ lb: d.lb, rr, k: d.s ? 1 : 0 }); out.results.push({ cup: 1, rr }); out.lb = d.lb; c.day++; G.date = addDays(G.date, 7); ccStep(d); return out;
}
function ccStep(d) {   // passa para a próxima rodada, fase ou para a taça
  const c = G.cc;
  if (!d.s) { c.rd++; if (c.rd < c.fx.length) return; if (c.fmt === 'liga') { const r = ccRank(c.gs[0]); ccEnd(r[0], r[1], r[2]); } else { Object.values(G.players).forEach(p => { p.y = 0; }); ccToKO(); } return; }
  if (d.s.lg === 2 && !c.lg) { c.lg = 1; return; }
  c.lg = 0; const w = d.s.ties.map(t => t.w), lo = d.s.ties.map(t => t.w === t.h ? t.a : t.h);
  if (d.s.n === 'Final') { const q = c.ks.find(s => s.t3); ccEnd(w[0], lo[0], q ? q.ties[0].w : 0); return; }
  c.ki++; if (d.s.t3) return;
  if (w.length === 2 && c.third) { ccStageAdd([lo], 'Disputa de 3º lugar'); c.ks[c.ks.length - 1].t3 = 1; }
  const P_ = []; for (let i = 0; i < w.length; i += 2) P_.push([w[i], w[i + 1]]); ccStageAdd(P_);
}
const ccTop = (k, n) => Object.values(G.players).filter(p => p[k] > 0).sort((a, b) => b[k] - a[k] || (k === 'g' ? b.as - a.as : b.g - a.g) || a.a - b.a).slice(0, n);
function ccEnd(w, v, t3) {
  const c = G.cc, bst = k => { const p = ccTop(k, 1)[0]; return p ? { n: p.name, c: p.club, v: p[k] } : null; }, gk = Object.values(G.players).filter(p => p.pos === 'GL' && p.cs > 0).sort((a, b) => b.cs - a.cs || b.a - a.a)[0];
  c.champ = w; c.vice = v; c.trd = t3 || 0; c.aw = { g: bst('g'), as: bst('as'), gk: gk ? { n: gk.name, c: gk.club, v: gk.cs } : null };
  c.hist.unshift({ ed: c.ed, champ: w, vice: v, art: c.aw.g }); c.fresh = 1;
}
function ccAfter() {   // depois de jogar: grava e, se acabou, prepara a entrega da taça
  const c = G.cc; FINQ.length = 0; XQ.length = 0; NTQ.length = 0;
  if (c.fresh) { delete c.fresh; const l = ccRead(CCGAL); l.unshift({ n: c.name, ed: c.ed, tro: c.tro, t: ccMini(T(c.champ)), me: c.champ === G.me ? 1 : 0, y: new Date().toISOString().slice(0, 10) }); if (l.length > 60) l.length = 60; ccWrite(CCGAL, l); queue.push(ccChampModal); }
  ccPut();
}

// ---------- telas do campeonato ----------
const ccCr = (id, s) => crest(T(id), s), ccNm = id => nwe(T(id).name), ccPanN = panelNP;
function ccTable(gi, short) {
  const c = G.cc, ids = ccRank(c.gs[gi], c.gt || c.tb), th = c.fmt === 'grupos' ? ccQual(c.gs.length)[1] : 0, col = i => c.fmt === 'liga' ? (i === 0 ? '#2DD36F' : 'transparent') : i < 2 ? '#2DD36F' : i === 2 && th ? '#F0BE4B' : 'transparent';
  let sh = ids; if (short && ids.length > 8) { const m = Math.max(0, ids.indexOf(G.me)); sh = m < 6 ? ids.slice(0, 7) : ids.slice(0, 3).concat(ids.slice(Math.min(m - 1, ids.length - 4), Math.min(m - 1, ids.length - 4) + 4)); }
  return ccPanN(c.fmt === 'liga' ? 'Classificação' : 'Grupo ' + 'ABCDEFGH'[gi], '📋', `<table class="tbl"><tr><th>#</th><th class="l">Clube</th><th>P</th><th>J</th><th>V</th><th>SG</th></tr>${sh.map(id => { const i = ids.indexOf(id), s = (c.gt || c.tb)[id]; return `<tr class="${id === G.me ? 'me' : ''}" data-a="ccclub" data-id="${id}"><td style="border-left:3px solid ${col(i)}">${i + 1}</td><td class="l"><div class="cl">${ccCr(id, 20)}<span class="n">${ccNm(id)}</span></div></td><td><b>${s.p}</b></td><td>${s.j}</td><td>${s.v}</td><td>${s.gp - s.gc}</td></tr>`; }).join('')}</table>`);
}
const ccTie = t => { const row = (id, g, w) => `<div class="${w ? 'w' : t.w ? 'o' : ''}">${id ? ccCr(id, 18) + `<span>${ccNm(id)}</span>` : '<span class="mu">A definir</span>'}<b>${g == null ? '' : g}</b></div>`, sc = t.w != null || t.l1 ? [t.w != null ? t.hg : t.l1[0], t.w != null ? t.ag : t.l1[1]] : [];
  return `<div class="cck ${t.h && ccMine(t) ? 'me' : ''}">${row(t.h, sc[0], t.w && t.w === t.h)}${row(t.a, sc[1], t.w && t.w === t.a)}${t.pen ? `<small>Pênaltis: ${t.pen[0]} x ${t.pen[1]}</small>` : t.l1 && t.w == null ? '<small>Placar da ida</small>' : t.l2 ? '<small>Placar agregado</small>' : ''}</div>`; };
function ccBracket() {
  const c = G.cc, n0 = c.fmt === 'mata' ? G.teams.length / 2 : c.gs.length === 1 ? 0 : { 2: 2, 3: 4, 4: 4, 6: 8, 8: 8 }[c.gs.length]; if (!n0) return '';
  let o = ''; for (let n = n0; n >= 1; n /= 2) { const s = c.ks.find(x => x.n === CCKO[n]); o += `<div><h4>${CCKO[n]}${(s ? s.lg : n === 1 ? 1 : c.lg2) === 2 ? ' • ida e volta' : ''}</h4><div class="r">${(s ? s.ties : Array.from({ length: n }, () => ({}))).map(ccTie).join('')}</div></div>`; }
  const t3 = c.ks.find(x => x.t3); return ccPanN('Mata-mata', '🥇', `<div class="ccb">${o}</div>${t3 ? `<div class="pb" style="max-width:260px"><div class="lab">Disputa de 3º lugar</div>${ccTie(t3.ties[0])}</div>` : ''}`);
}
const ccRow = r => `<tr class="${ccMine(r) ? 'me' : ''}"><td class="l" style="text-align:right">${ccNm(r.h)}</td><td>${ccCr(r.h, 20)}</td><td class="num" style="width:74px">${r.hg == null ? 'x' : `<b style="font-size:17px">${r.hg} - ${r.ag}</b>${r.pen ? `<div class="mu" style="font-size:10px">pên. ${r.pen[0]}-${r.pen[1]}</div>` : r.ko ? `<div class="mu" style="font-size:10px">agr. ${koAg(r).join('-')}${r.ko.p ? ' • pên. ' + r.ko.p.join('-') : ''}</div>` : ''}`}</td><td>${ccCr(r.a, 20)}</td><td class="l">${ccNm(r.a)}</td></tr>`;
const ccRowsT = l => `<table class="tbl">${l.map(ccRow).join('')}</table>`;
const ccTopT = (k, n, lb) => { const l = ccTop(k, n); return l.length ? `<table class="tbl"><tr><th>#</th><th class="l">Jogador</th><th class="l">Clube</th><th>${lb}</th></tr>${l.map((p, i) => `<tr class="${p.club === G.me ? 'me' : ''}"><td>${i + 1}</td><td class="l n">${nwe(p.name)}</td><td class="l"><div class="cl">${ccCr(p.club, 18)}<span class="n">${nwe(T(p.club).short)}</span></div></td><td><b>${p[k]}</b></td></tr>`).join('')}</table>` : '<div class="pb mu">Ninguém na lista ainda.</div>'; };
function ccJk(d, m) {   // final, clássico, mata-mata ou jogo importante: usa os mesmos cartões da carreira
  const c = G.cc, rv = rivNm(T(m.h).name, T(m.a).name), l = m.t && d.leg ? m.t.l1 : null;
  if (d.s) {
    const s = l ? jkDif(m.a === G.me ? l[0] - l[1] : l[1] - l[0]) : d.s.lg === 2 ? 'Jogo de ida. A decisão fica para a volta.' : 'Jogo único: quem vencer passa.';
    if (d.s.n === 'Final') return { k: 'fin', t: 'Final: ' + c.name, s: 'Jogo único: quem vencer leva a taça.' + (rv ? ` É dia de ${rv.replace(/^(Duelo|Clássico|Final)/, x => x.toLowerCase())}.` : '') };
    if (/3º/.test(d.s.n)) return { k: 'big', t: 'Decisão do 3º lugar', s: 'Jogo único: quem vencer fica em 3º.' };
    return rv ? { k: 'riv', t: rv, s: d.s.n + '. ' + s } : { k: 'ko', t: d.s.n, s };
  }
  if (rv) return { k: 'riv', t: rv, s: '' };
  if (c.rd !== c.fx.length - 1 || !c.gs[m.g]) return null;
  const rk = ccRank(c.gs[m.g]), i = rk.indexOf(G.me), p = c.tb[G.me].p, tb = [m.h, m.a].map(id => [rk.indexOf(id) + 1, c.tb[id].p]);
  if (c.fmt === 'liga') return (i ? c.tb[rk[0]].p - p : p - c.tb[rk[1]].p) <= 3 ? { k: 'big', t: 'Vale o título', s: 'A taça sai nesta rodada.', tb } : null;
  return { k: 'big', t: 'Última rodada da fase', s: `Seu time está em ${i + 1}º no grupo.`, tb };
}
function ccHome() {
  const c = G.cc, d = ccToday(), m = ccNextMine(); let a;
  if (c.champ) a = panel('Campeonato encerrado', '🏆', `<div style="text-align:center">${ccTro(c.tro, 110)}<div style="margin:8px 0 4px">${ccCr(c.champ, 54)}</div><b style="font:700 22px var(--disp)" class="gold">${ccNm(c.champ)}</b><div class="mu">Campeão da ${c.ed}ª edição • vice: ${ccNm(c.vice)}${c.trd ? ' • 3º lugar: ' + ccNm(c.trd) : ''}</div></div><div class="sp"></div><button class="btn gold" style="width:100%" data-a="ccagain">🔁 ${G.teams.length === 2 ? 'Jogar a revanche' : 'Jogar outra edição'}</button>`);
  else if (m) { const ng = ccNeu(d.s), ko = m.t && d.leg ? m.t.l1 : null, tm = id => `<div data-a="ccclub" data-id="${id}" style="cursor:pointer">${ccCr(id, 64)}<div class="tn">${ccNm(id).toUpperCase()}</div><div class="mu" style="font-size:12px">Força ${Math.round(T(id).f)}</div></div>`;
    const v = ng ? vLoc(venueStr(CCV[c.ven])) : locOf(T(m.h)), wx = wxAt(v, G.date);
    const J = ccJk(d, m), body = `<div class="match">${tm(m.h)}<div>${ccTro(c.tro, 46)}<div class="gold" style="font-weight:700;font-size:12px;margin-top:4px">${d.lb.toUpperCase()}</div></div>${tm(m.a)}</div><!--jkt--><div class="info">${ko ? `<div>🔁 Na ida: ${ccNm(m.a)} ${ko[0]} x ${ko[1]} ${ccNm(m.h)}</div>` : ''}<div>🏟️ ${ng ? venueStr(CCV[c.ven]) + ' • campo neutro' : nwe(T(m.h).arena || 'Casa do mandante')}</div>${wx ? `<div>${ambWxTx(wx)}</div>` : ''}<div>💪 <span>${moInfo(T(m.h), T(m.a))}</span></div></div>`;
    a = J ? jkPanel(J, body, '', jkSty(T(m.h).c1, T(m.a).c1)) : panel('Próximo jogo', '⚽', body); }
  else a = panel(G.me ? ccIn() ? 'Rodada sem jogo do seu time' : 'Seu time está fora' : 'Você está assistindo', G.me ? '⏳' : '📺', `<div class="mu">${G.me && !ccIn() ? 'O campeonato continua. Simule as próximas rodadas para ver quem fica com a taça.' : 'Simule a rodada para seguir em frente.'} Agora: <b>${d.lb}</b>.</div>`);
  const gi = c.gs ? Math.max(0, c.gs.findIndex(g => g.includes(G.me))) : -1, last = c.rs[c.rs.length - 1];
  const nx = d ? ccPanN('Jogos da rodada', '📅', ccRowsT(d.ms), d.lb) : '';
  return `${sqMd()}<div class="g2"><div class="gc">${a}${nx}</div><div class="gc">${!c.ks.length && gi >= 0 ? ccTable(gi, 1) : ''}${last ? ccPanN('Últimos resultados', '🕑', ccRowsT(last.rr), last.lb) : ''}${ccTop('g', 1).length ? ccPanN('Artilharia', '📈', ccTopT('g', 5, 'Gols')) : ''}</div></div>`;
}
function ccTab() {
  const c = G.cc, br = ccBracket(), gs = c.gs ? c.gs.map((g, i) => ccTable(i)).join('') : '', n = c.rs.length, u = ui(), r = u.ccr != null && u.ccr < n ? u.ccr : n - 1;
  const leg = c.fmt === 'grupos' ? `<div class="mu" style="font-size:12px;padding:8px 18px">🟩 Mata-mata${ccQual(c.gs.length)[1] ? ` • 🟨 Os ${ccQual(c.gs.length)[1]} melhores terceiros também passam` : ''}</div>` : '';
  return (c.ks.length ? br + (gs ? `<div class="g2">${gs}</div>` : '') : (gs ? `<div class="g2">${gs}</div>` : '') + leg + br)
    + (n ? ccPanN('Rodadas', '🗓️', `<div style="padding:0 16px 10px"><select class="sel" data-c="ccr" aria-label="Rodada">${c.rs.map((x, i) => `<option value="${i}" ${i === r ? 'selected' : ''}>${x.lb}</option>`).join('')}</select></div>${ccRowsT(c.rs[r].rr)}`) : '');
}
function ccTeam() {
  if (!G.me) return panel('Você está assistindo', '📺', '<span class="mu">Neste campeonato você não comanda nenhum time. Toque em um clube na tabela para ver o elenco.</span>');
  const t = me(), slots = FORMS[t.form], lu = getLineup(t), st = strengthOf(t, lu), bench = t.squad.map(P).filter(p => !lu.includes(p.id)).sort((a, b) => b.ovr - a.ovr);
  const rows = lu.map((id, i) => { const p = P(id); return `<div class="rowb" data-a="slot" data-i="${i}" data-dp="${id}"${pcDrag()}><div style="width:34px;font-weight:700" class="gold">${slots[i]}</div><div class="g"><b>${nwe(p.name)}</b> <small>${p.pos} • ${p.age} anos</small><div>${stBadge(p)}</div></div>${ov(p.ovr * fit(p.pos, slots[i]))}</div>`; }).join('');
  return `<div class="g2"><div class="gc">` + panel('Escalação', '📋', `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><select class="sel" data-c="form" style="flex:1" aria-label="Formação">${Object.keys(FORMS).concat(G.cc && G.cc.cl ? '4-2-4' : []).map(f => `<option ${f === t.form ? 'selected' : ''}>${f}</option>`).join('')}</select><button class="btn sm" data-a="ccauto">Automático</button></div><div class="grid3" style="margin-bottom:6px"><div class="tile"><b>${Math.round(st.ovr)}</b><span>Overall</span></div><div class="tile"><b>${Math.round(st.atk)}</b><span>Ataque</span></div><div class="tile"><b>${Math.round(st.def)}</b><span>Defesa</span></div></div>${cnTabs()}${cnOn() ? cnField() : `<div class="mu" style="font-size:12px">Toque numa posição para trocar o jogador.</div>${rows}`}`)
    + '</div><div class="gc">' + tacPanel() + ccPanN('Banco de reservas', '🪑', `<table class="tbl">${bench.map(p => `<tr data-dp="${p.id}"${pcDrag()}><td class="l">${pp(p.pos)}</td><td class="l n">${nwe(p.name)}</td><td>${p.age}</td><td>${ov(p.ovr)}</td><td>${stBadge(p)}</td></tr>`).join('')}</table>`) + '</div></div>';
}
function ccStats() {
  const c = G.cc, h = c.hist.map(x => `<tr><td>${x.ed}ª</td><td class="l"><div class="cl">${ccCr(x.champ, 20)}<span class="n">${ccNm(x.champ)}</span></div></td><td class="l n">${ccNm(x.vice)}</td><td class="l n pcx" style="font-size:12px">${x.art ? nwe(x.art.n) + ' (' + x.art.v + ')' : ''}</td></tr>`).join('');
  return `<div class="g2">${ccPanN('Artilharia', '⚽', ccTopT('g', 15, 'Gols'))}${ccPanN('Assistências', '🤝', ccTopT('as', 15, 'Assist.'))}${ccPanN('Goleiros sem sofrer gol', '🧤', ccTopT('cs', 10, 'Jogos'))}${ccPanN('Campeões', '📜', h ? `<table class="tbl"><tr><th>Edição</th><th class="l">Campeão</th><th class="l">Vice</th><th class="l pcx">Artilheiro</th></tr>${h}</table>` : '<div class="pb mu">A primeira edição ainda está em andamento.</div>')}</div>`;
}
function ccRules(c, n) {
  return [CCF[c.fmt][1] + ' com ' + n + (c.cl ? ' times' : ' clubes'), c.fmt !== 'mata' ? (c.turn === 2 ? 'Turno e returno' : 'Turno único') : '', c.fmt !== 'liga' && n > 2 ? (c.lg2 === 2 ? 'Mata-mata em ida e volta, final em jogo único' : 'Mata-mata em jogo único') : '', c.fmt !== 'liga' && c.third && n > 2 ? 'Com disputa de 3º lugar' : '', c.neu ? 'Sede única: ' + venueStr(CCV[c.ven]) : c.fmt === 'liga' ? 'Jogos na casa do mandante' : 'Final: ' + venueStr(CCV[c.ven]), c.fmt === 'mata' ? (c.seed ? 'Sorteio com cabeças de chave' : 'Sorteio livre') : c.fmt === 'grupos' ? (c.seed ? 'Sorteio com potes por força' : 'Sorteio livre') : '', c.cards ? 'Com suspensões e lesões' : 'Sem suspensões nem lesões entre os jogos'].filter(Boolean);
}
function ccSet() {
  const c = G.cc;
  return panel('Regulamento', '📜', ccRules(c, G.teams.length).map(x => `<div style="padding:4px 0">• ${x}</div>`).join('')) + lvSetPanel() + smPanel() + ambPanel()
    + panel('Este campeonato', '⚙️', `<div class="mu" style="font-size:13px;margin-bottom:10px">Ele salva sozinho neste aparelho e não muda nada na sua carreira.</div><div class="grid2"><button class="btn" data-a="ccexit">🏠 Sair</button><button class="btn red" data-a="ccdel" data-id="${c.id}">🗑️ Apagar</button></div>`);
}
function ccAct() {
  const c = G.cc, d = ccToday(), m = ccNextMine();
  if (!d) return `<div class="act"><div class="t"><b>${ccNm(c.champ)} é o campeão</b><span class="mu">${G.teams.length === 2 ? 'Os dois times de novo em campo' : 'Sorteie tudo de novo com os mesmos ' + (c.cl ? 'times' : 'clubes')}</span></div><button class="btn gold" data-a="ccagain">🔁 ${G.teams.length === 2 ? 'Revanche' : 'Nova edição'}</button>${PCKH}</div>`;
  if (m) { const o = m.h === G.me ? m.a : m.h; return `<div ${bjA('cc')}>${ccCr(o, 30)}<div class="t"><b>${bjV(1)}${ccNm(o)}</b><span class="mu">${d.lb}</span></div><button class="btn ghost" data-a="ccsim" title="Simular sem assistir" aria-label="Simular sem assistir" style="margin-right:6px">⏩</button><button class="btn gold" data-a="ccplay">▶ Jogar</button>${PCKH}</div>`; }
  return `<div ${bjA('cc')}><div class="t"><b>${d.lb}</b><span class="mu">${G.me && ccIn() ? 'Seu time folga nesta rodada' : 'Sem jogo do seu time'}</span></div>${ccIn() ? '' : '<button class="btn ghost" data-a="ccall" style="margin-right:6px">⏭ Até o fim</button>'}<button class="btn gold" data-a="ccsim">⏩ Simular</button>${PCKH}</div>`;
}
function ccRender() {   // chamada por render() quando G.mode = 'cc'
  const c = G.cc, u = ui(), p = u.ccp || 'home', y = window.scrollY; ccTheme(c.col);
  const nv = [['home', '🏠', 'Início'], ['tab', '🏆', 'Tabela'], ['team', '👥', 'Meu time'], ['stat', '📈', 'Números'], ['set', '⚙️', 'Config.']];
  APP().className = 'game' + (p === 'home' ? '' : ' hdc');
  APP().innerHTML = EI(`<div class="hd"><div class="top">${ccTro(c.tro, 76)}<div class="idt"><h1>${nwe(c.name)}</h1><div class="coach">${c.ed}ª edição <i>•</i> <span>${ccStage()}</span></div><div class="cmp" data-a="ccexit">🏠 ${c.cl ? 'Times Clássicos' : 'Meus campeonatos'}</div></div></div></div><main class="pg pg-md">${{ home: ccHome, tab: ccTab, team: ccTeam, stat: ccStats, set: ccSet }[p]()}</main>` + ccAct()
    + `<div class="nav n5">${nv.map(([v, i, l]) => `<div class="${p === v ? 'on' : ''}" data-a="ccnav" data-p="${v}"><b>${i}</b>${l}</div>`).join('')}</div>`);
  applyTheme('cc'); if (lastPage !== 'cc' + p) { window.scrollTo(0, 0); lastPage = 'cc' + p; } else window.scrollTo(0, y);
}
function ccResModal(out) { openModal(`${X()}<h3>${out.lb}</h3>${ccRowsT(out.results[0].rr)}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`, 'cc'); }
function ccChampModal() {
  const c = G.cc, me_ = c.champ === G.me, aw = (i, l, x, s) => x ? `<div class="tile"><span>${i} ${l}</span><b style="font-size:16px;overflow:hidden;text-overflow:ellipsis">${nwe(x.n)}</b><span>${nwe(T(x.c).name)} • ${x.v} ${s}</span></div>` : '';
  const cf = Array.from({ length: 34 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${((i * 53) % 24) / 10}s;--c:${[CCC[c.col], '#FFE9A3', '#FFFFFF'][i % 3]}"></i>`).join('');
  openModal(`<div style="position:relative;text-align:center;overflow:hidden;padding:6px 0"><div class="fconf">${cf}</div>${X()}<div class="mu">${nwe(c.name)} • ${c.ed}ª edição</div><div class="ftro flift" style="display:inline-block;margin:10px 0">${ccTro(c.tro, 150)}</div><div>${ccCr(c.champ, 60)}</div><h3 style="font-size:30px;margin:6px 0 0">${ccNm(c.champ)}</h3><div class="gold" style="font-weight:700">${me_ ? 'A TAÇA É SUA!' : 'CAMPEÃO'}</div><div class="mu" style="margin:6px 0 12px">Vice: ${ccNm(c.vice)}${c.trd ? ' • 3º lugar: ' + ccNm(c.trd) : ''}</div><div class="grid3">${aw('⚽', 'Artilheiro', c.aw.g, c.aw.g && c.aw.g.v === 1 ? 'gol' : 'gols')}${aw('🤝', 'Garçom', c.aw.as, 'assist.')}${aw('🧤', 'Muralha', c.aw.gk, 'sem levar gol')}</div></div><div class="sp"></div><button class="btn gold" style="width:100%" data-a="close">Continuar</button>`, 'cc');
}
function ccDrawModal() {   // resultado do sorteio
  const c = G.cc, dl = i => `style="animation-delay:${(i * .12).toFixed(2)}s"`, tm = id => `<div class="cl" style="padding:4px 0">${ccCr(id, 22)}<span class="${id === G.me ? 'neon' : ''}">${ccNm(id)}</span></div>`;
  const b = c.fmt === 'grupos' ? `<div class="grid2 ccr">${c.gs.map((g, i) => `<div class="tile" ${dl(i)}><div style="text-align:left"><b style="font-size:17px">Grupo ${'ABCDEFGH'[i]}</b>${g.map(tm).join('')}</div></div>`).join('')}</div>` : c.fmt === 'mata' ? `<div class="ccr">${c.ks[0].ties.map((t, i) => `<div ${dl(i)}>${ccRowsT([{ h: t.h, a: t.a }])}</div>`).join('')}</div>` : `<div class="ccr">${ccRowsT(c.fx[0].map(m => ({ h: m[0], a: m[1] })))}</div>`;
  openModal(`${X()}<h3>🎲 ${c.fmt === 'liga' ? 'Tabela sorteada: 1ª rodada' : 'Sorteio: ' + (c.fmt === 'mata' ? c.ks[0].n : 'fase de grupos')}</h3>${b}<div class="sp"></div><button class="btn gold" style="width:100%" data-a="close">Bora jogar</button>`, 'cc');
}
function ccClubModal(id) {
  const t = T(id), s = G.cc.tb[id], lu = new Set(getLineup(t));
  openModal(`${X()}<div class="cl" style="gap:12px">${crest(t, 54)}<div><h3 style="margin:0">${nwe(t.name)}</h3><div class="mu">Força ${Math.round(t.f)} • ${t.form} • ${s.v}V ${s.e}E ${s.d}D</div></div></div><div class="sp"></div><table class="tbl"><tr><th class="l">Pos</th><th class="l">Jogador</th><th>Id</th><th>Gols</th><th>Ovr</th></tr>${t.squad.map(P).sort((a, b) => lu.has(b.id) - lu.has(a.id) || b.ovr - a.ovr).map(p => `<tr><td class="l">${pp(p.pos)}</td><td class="l n">${ftNm(p, `${nwe(p.name)}${lu.has(p.id) ? ' <span class="badge b-c">titular</span>' : ''} ${stBadge(p)}`)}</td><td>${p.age}</td><td>${p.g}</td><td>${ov(p.ovr)}</td></tr>`).join('')}</table>`, 'cc');
}

// ---------- telas de lista e criação ----------
function ccScreen() {   // chamada por render() enquanto CCU existir
  if (CCU.v[0] === 'c') { clScreen(); return; }   // Times Clássicos (classicos.js)
  const y = window.scrollY, k = 'ccu' + CCU.v + (CCU.st || 0); APP().className = 'ccw';
  APP().innerHTML = EI(CCU.v === 'new' ? ccNewScr() : ccHub()); if (CCU.v === 'new') { ccTheme(CCU.d.col); applyTheme('cc'); } else applyTheme(null);
  if (lastPage !== k) { window.scrollTo(0, 0); lastPage = k; } else window.scrollTo(0, y);
}
function ccHub() {
  const l = ccRead(CCIX), g = ccRead(CCGAL), full = l.length >= CCMAX;
  return `<div class="start"><button class="btn ghost sm" data-a="ccback">‹ ${CCB ? 'Voltar à carreira' : 'Tela inicial'}</button><h1 style="font-size:32px;margin-top:14px">CRIAR CAMPEONATO</h1><div class="sub">Você escolhe os clubes, o formato e o troféu</div>
  <button class="btn gold" style="width:100%" data-a="ccnew" ${full ? 'disabled' : ''}>🏆 Criar do zero</button>${full ? `<div class="mu" style="font-size:13px;margin-top:6px">Você já tem ${CCMAX} campeonatos. Apague um para criar outro.</div>` : ''}
  ${full ? '' : `<div class="stit">Ou comece por um pronto<i></i></div>${CCPRE.map((p, i) => `<div class="cont" data-a="ccpre" data-i="${i}" style="margin-bottom:8px">${ccTro(p[2].tro, 44)}<div class="g"><b>${p[0]}</b><div class="mu" style="font-size:12px">${p[1]}</div></div><span class="gold" style="font-size:22px">›</span></div>`).join('')}`}
  ${l.length ? `<div class="stit">Meus campeonatos<i></i></div>${l.map(x => `<div class="cont" data-a="ccgo" data-id="${x.id}" style="margin-bottom:8px">${ccTro(x.tro, 48)}<div class="g"><b>${nwe(x.name)}</b><div class="mu" style="font-size:12px">${x.ed}ª edição • ${x.champ ? 'campeão: ' + nwe(x.champ.name) : nwe(x.st)}</div><div class="mu" style="font-size:12px">${x.my ? 'Seu time: ' + nwe(x.my.name) : 'Assistindo'}</div></div>${x.my ? crest(x.my, 30) : ''}<button class="btn ghost sm" data-a="ccdel" data-id="${x.id}" aria-label="Apagar ${nwe(x.name)}" style="padding:6px 10px">🗑️</button></div>`).join('')}` : ''}
  ${g.length ? `<div class="stit">Sala de troféus<i></i></div><div class="ccg">${g.map(x => `<div class="${x.me ? 'me' : ''}">${ccTro(x.tro, 62)}<b>${nwe(x.n)}</b><div class="mu">${x.ed}ª edição</div><div class="cl" style="justify-content:center;margin-top:4px">${x.t ? crest(x.t, 18) + `<span class="${x.me ? 'gold' : ''}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nwe(x.t.name)}</span>` : ''}</div></div>`).join('')}</div><div class="mu" style="font-size:12px;margin-top:8px">Borda dourada: taça conquistada por você.</div>` : ''}</div>`;
}
const ccSeg = (k, v, o) => `<div class="seg" style="grid-template-columns:repeat(${o.length},1fr);gap:6px">${o.map(([x, l]) => `<div class="${v === x ? 'on' : ''}" data-a="ccset" data-k="${k}" data-v="${x}" role="button"><b style="font-size:14px">${l}</b></div>`).join('')}</div>`;
const ccOpt = (t, s, k, v, o) => `<div class="cco"><div>${t}<small>${s}</small></div><div style="flex:0 0 190px">${ccSeg(k, v, o)}</div></div>`;
function ccList() {
  const d = CCU.d, W = ccWorld(d.src), q = norm(CCU.q || '').trim(), f = CCL.find(x => x[0] === CCU.lg) || CCL[0], l = W.L.filter(x => q ? x.q.includes(q) : f[2](x.t)), sh = l.slice(0, 60);
  return (sh.length ? sh.map(x => `<div class="${d.ids.includes(x.id) ? 'on' : ''}" data-a="cctg" data-id="${x.id}" role="button">${crest(x.t, 28)}<div class="g"><b>${nwe(x.name)}</b><small>${nwe(x.t.uf || '')}</small></div>${ov(x.ovr)}</div>`).join('') : '<div class="mu" style="cursor:default">Nenhum clube encontrado.</div>') + (l.length > sh.length ? `<div class="mu" style="cursor:default">Mais ${l.length - sh.length} clubes: use a busca.</div>` : '');
}
function ccNewScr() {
  const u = CCU, d = u.d, ST = ['Troféu', 'Formato', 'Clubes', 'Seu time'], miss = d.n - d.ids.length; let b, nx = 'Continuar', no = '';
  if (u.st === 0) b = `<div style="text-align:center;margin:4px 0 8px">${ccTro(d.tro, 132)}</div><div class="lab">Nome do campeonato</div><input type="text" value="${nwe(d.name)}" maxlength="32" data-c="ccname" placeholder="Ex.: Copa dos Amigos" autocomplete="off" aria-label="Nome do campeonato">
    <div class="lab">Troféu</div><div class="cct">${CCS.map((n, i) => `<div class="${d.tro.s === i ? 'on' : ''}" data-a="cctro" data-k="s" data-v="${i}" role="button">${ccTro({ s: i, m: d.tro.m }, 58)}${n}</div>`).join('')}</div>
    <div class="lab">Material: ${CCM[d.tro.m][0]}</div><div class="ccd">${CCM.map((m, i) => `<button class="${d.tro.m === i ? 'on' : ''}" data-a="cctro" data-k="m" data-v="${i}" aria-label="${m[0]}" title="${m[0]}" style="background:linear-gradient(135deg,${m[1]},${m[2]} 50%,${m[3]})"></button>`).join('')}</div>
    <div class="lab">Cor do campeonato</div><div class="ccd">${CCC.map((c, i) => `<button class="${d.col === i ? 'on' : ''}" data-a="ccset" data-k="col" data-v="${i}" aria-label="Cor ${i + 1}" style="background:${c}"></button>`).join('')}</div>`;
  else if (u.st === 1) b = Object.keys(CCF).map(k => `<div class="ccf ${d.fmt === k ? 'on' : ''}" data-a="ccfmt" data-v="${k}" role="button"><span style="font-size:26px">${CCF[k][0]}</span><div><b>${CCF[k][1]}</b><div class="mu" style="font-size:13px">${CCF[k][2]}</div></div></div>`).join('')
    + `<div class="lab">Quantos clubes</div><div class="subs" style="padding:0 0 8px;flex-wrap:wrap">${CCN[d.fmt].map(n => `<div class="chip ${d.n === n ? 'on' : ''}" data-a="ccset" data-k="n" data-v="${n}" role="button">${n}</div>`).join('')}</div>`
    + (d.fmt !== 'mata' ? ccOpt(d.fmt === 'liga' ? 'Turnos' : 'Turnos nos grupos', 'Quantas vezes cada um se enfrenta', 'turn', d.turn, [[1, 'Só ida'], [2, 'Ida e volta']]) : '')
    + (d.fmt !== 'liga' && d.n > 2 ? ccOpt('Mata-mata', 'A final é sempre em jogo único', 'lg2', d.lg2, [[1, 'Jogo único'], [2, 'Ida e volta']]) + ccOpt('Disputa de 3º lugar', 'Entre quem perde a semifinal', 'third', d.third, [[1, 'Sim'], [0, 'Não']]) + ccOpt('Sorteio', 'Dirigido: os mais fortes não se cruzam no início', 'seed', d.seed, [[1, 'Dirigido'], [0, 'Livre']]) : '')
    + ccOpt('Onde são os jogos', 'Sede única: todos no mesmo estádio', 'neu', d.neu, [[0, 'Em casa'], [1, 'Sede única']])
    + (d.fmt !== 'liga' || d.neu ? `<div class="cco"><div>${d.neu ? 'Estádio da sede' : 'Palco da final'}</div><select class="sel" data-c="ccven" aria-label="Estádio">${CCV.map((v, i) => `<option value="${i}" ${d.ven === i ? 'selected' : ''}>${v[0]} (${v[1]})</option>`).join('')}</select></div>` : '')
    + ccOpt('Suspensões e lesões', 'Tiram jogadores das próximas partidas', 'cards', d.cards, [[1, 'Sim'], [0, 'Não']]);
  else if (u.st === 2) { const W = ccWorld(d.src), S = ccSrcs(); if (miss) no = miss > 0 ? `Faltam ${miss}` : `Tire ${-miss}`;
    b = (S.length > 1 ? `<div class="lab">Elencos de qual momento?</div><select class="sel" data-c="ccsrc" style="max-width:100%;width:100%">${S.map(([v, l]) => `<option value="${v}" ${d.src === v ? 'selected' : ''}>${l}</option>`).join('')}</select>` : '')
      + `<div class="lab">Escolhidos: <b class="${miss ? '' : 'neon'}">${d.ids.length} de ${d.n}</b></div>${d.ids.length ? `<div class="ccs">${d.ids.map(id => `<span data-a="cctg" data-id="${id}" role="button">${crest(W.by[id].t, 20)}${nwe(W.by[id].name)} ✕</span>`).join('')}</div>` : '<div class="mu" style="font-size:13px">Toque nos clubes abaixo ou deixe o jogo completar.</div>'}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0"><button class="btn sm" data-a="ccfill" data-v="r" ${miss > 0 ? '' : 'disabled'}>🎲 Completar por sorteio</button><button class="btn sm" data-a="ccfill" data-v="s" ${miss > 0 ? '' : 'disabled'}>Completar com os mais fortes</button><button class="btn sm ghost" data-a="ccclr" ${d.ids.length ? '' : 'disabled'}>Limpar</button></div>
      <div class="mu" style="font-size:12px;margin-bottom:6px">Os botões usam a lista aberta: ${(CCL.find(x => x[0] === u.lg) || CCL[0])[1]}.</div>
      <div class="subs" style="padding:0 0 8px">${CCL.map(([k, l]) => `<div class="chip ${u.lg === k ? 'on' : ''}" data-a="cclg" data-v="${k}" role="button">${l}</div>`).join('')}</div>
      <div class="srch"><input type="text" id="ccq" placeholder="Buscar em todos os clubes" value="${nwe(u.q || '')}" autocomplete="off" aria-label="Buscar clube"></div><div class="ccl" id="ccl">${ccList()}</div>`; }
  else { const W = ccWorld(d.src); nx = '🎲 Sortear e começar'; if (d.my == null) no = 'Escolha seu time';
    b = `<div class="lab">Qual time você comanda?</div><div class="ccl">${d.ids.map(id => W.by[id]).sort((a, c) => c.ovr - a.ovr).map(x => `<div class="${d.my === x.id ? 'on' : ''}" data-a="ccmy" data-id="${x.id}" role="button">${crest(x.t, 28)}<div class="g"><b>${nwe(x.name)}</b></div>${ov(x.ovr)}</div>`).join('')}<div class="${d.my === 0 ? 'on' : ''}" data-a="ccmy" data-id="0" role="button"><span style="font-size:22px;width:28px;text-align:center">📺</span><div class="g"><b>Só assistir</b><small>Você simula as rodadas</small></div></div></div>
      ${d.my ? `<div class="lab">Dificuldade</div>${ccSeg('diff', d.diff, [[0, 'Fácil'], [1, 'Normal'], [2, 'Difícil']])}` : ''}
      <div class="stit">Resumo<i></i></div><div style="display:flex;gap:14px;align-items:center">${ccTro(d.tro, 84)}<div><b style="font:700 20px var(--disp)">${nwe(ccClean(d.name) || 'Meu Campeonato')}</b>${ccRules(d, d.n).map(x => `<div class="mu" style="font-size:13px">${x}</div>`).join('')}</div></div>`; }
  return `<div class="start" style="padding-bottom:120px"><button class="btn ghost sm" data-a="ccprev" style="margin-bottom:14px">‹ ${u.st ? 'Voltar' : 'Cancelar'}</button><div class="ccp">${ST.map((s, i) => `<div class="${i === u.st ? 'on' : i < u.st ? 'ok' : ''}" ${i < u.st ? `data-a="ccstep" data-v="${i}" role="button"` : ''}>${i + 1}. ${s}</div>`).join('')}</div>${b}</div>
  <div class="dock"><div>${ccTro(d.tro, 34)}<div class="g" style="min-width:0;flex:1"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nwe(ccClean(d.name) || 'Meu Campeonato')}</b><small class="mu" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${CCF[d.fmt][1]} • ${d.n} clubes</small></div><button class="btn gold" style="white-space:nowrap" data-a="ccnext" ${no ? 'disabled' : ''}>${no || nx}</button></div></div>`;
}
const ccCard = c => `<div class="cont" data-a="cchub" style="margin-bottom:8px">${ccTro({ s: 0, m: 0 }, 40)}<div class="g"><b>Criar campeonato</b><div class="mu" style="font-size:12px">${(n => { const s = n + (n === 1 ? ' campeonato seu' : ' campeonatos seus'); return c ? n ? s : 'Clubes e formato' : (n ? s + ' • escolha' : 'Escolha') + ' clubes, formato e troféu e jogue quando quiser'; })(ccRead(CCIX).length)}</div></div><span class="gold" style="font-size:22px">›</span></div>`;
const ccEntry = () => G && (G.on || G.mode) ? '' : `<div class="cce"><div class="hsm">${hyCard(1)}${clCard(1)}${avCard(1)}${ccCard(1)}</div></div>`;   // atalho na aba Competições da carreira

function ccGo(quick) {
  if (!ccToday()) return;
  if (!quick && ccNextMine() && lvStart(ccDay, r => { ccAfter(); return { user: r.user, results: r.results, xs: [] }; })) return;
  const out = ccDay(); ccAfter(); render(); if (!quick && out.user) liveMatch(out); else ccResModal(out);
}
const ccHubGo = () => { G = null; CCU = { v: 'hub' }; queue = []; $('#modal').innerHTML = ''; lastPage = null; render(); };
const ccStart = (d, st) => { CCU = { v: 'new', st, d, lg: '1', q: '' }; render(); };
Object.assign(A, {
  cchub() { if (G && (G.mode || G.on)) return; CCB = !!G; if (G) save(true); CCW = {}; ccHubGo(); },
  ccback() { const b = CCB; CCB = false; CCU = null; CCW = {}; lastPage = null; if (b && !load()) G = null; render(); },
  ccnew() { ccStart(ccDraft(), 0); },
  ccpre(d) { const p = CCPRE[+d.i], x = ccDraft(p[2]), l = p[3](ccWorld(0).L); x.tro = Object.assign({}, x.tro); x.ids = l.map(t => t.id); ccStart(x, 3); },
  ccgo(d, e) { if (e && e.target.closest('button')) return; if (ccOpen(ccId(d.id))) render(); else alert2('Este campeonato não pôde ser aberto.'); },
  ccprev() { if (CCU.st) CCU.st--; else CCU = { v: 'hub' }; render(); }, ccstep(d) { CCU.st = +d.v; render(); },
  ccnext() { const d = CCU.d; if (CCU.st < 3) { CCU.st++; if (CCU.st === 3 && !d.ids.includes(d.my)) d.my = d.my === 0 ? 0 : d.ids.includes(ccWorld(d.src).me) ? ccWorld(d.src).me : null; render(); return; } if (d.ids.length !== d.n || d.my == null) return; ccNew(d); CCU = null; CCW = {}; lastPage = null; render(); ccDrawModal(); },
  cctro(d) { CCU.d.tro[d.k] = +d.v; render(); }, ccset(d) { CCU.d[d.k] = +d.v; render(); },
  ccfmt(d) { const x = CCU.d; x.fmt = d.v; if (!CCN[d.v].includes(x.n)) x.n = CCN[d.v].find(n => n >= x.n) || CCN[d.v][CCN[d.v].length - 1]; render(); },
  cclg(d) { CCU.lg = d.v; CCU.q = ''; const s = document.querySelector('.start .subs'), x = s ? s.scrollLeft : 0; render(); const n = document.querySelector('.start .subs'); if (n) n.scrollLeft = x; },
  cctg(d) { const l = CCU.d.ids, id = +d.id, i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else if (l.length >= CCU.d.n) { nwFlash('Já são ' + CCU.d.n + ' clubes. Tire um para trocar.'); return; } else l.push(id); const s = document.querySelector('.start .subs'), x = s ? s.scrollLeft : 0; render(); const n = document.querySelector('.start .subs'); if (n) n.scrollLeft = x; },
  ccfill(d) { const x = CCU.d, W = ccWorld(x.src), f = CCL.find(z => z[0] === CCU.lg) || CCL[0], free = t => !x.ids.includes(t.id), g = l => d.v === 'r' ? R.shuffle(l) : l; let l = g(W.L.filter(t => f[2](t.t) && free(t))); if (l.length < x.n - x.ids.length) l = l.concat(g(W.L.filter(t => !f[2](t.t) && free(t)))); x.ids.push(...l.slice(0, x.n - x.ids.length).map(t => t.id)); render(); },
  ccclr() { CCU.d.ids = []; render(); }, ccmy(d) { CCU.d.my = +d.id; render(); },
  ccnav(d) { ui().ccp = d.p; render(); }, ccclub(d) { ccClubModal(+d.id); }, ccauto() { const t = me(); t.lineup = autoLineup(t, t.form); render(); },
  ccplay() { ccGo(false); }, ccsim() { ccGo(true); },
  ccall() { let o = null, n = 0; while (ccToday() && n++ < 200) o = ccDay(); if (!o) return; ccAfter(); render(); nextModal(queue.shift()); },
  ccagain() { const c = G.cc; if (!c.champ) return; c.ed++; G.date = addDays(G.date, 28); ccDraw(); ccPut(); ui().ccp = 'home'; ui().ccr = null; lastPage = null; render(); if (G.teams.length > 2) ccDrawModal(); },
  ccexit() { const l = G.cc.cl; ccPut(); if (l) clHubGo(); else ccHubGo(); },
  ccdel(d) { const x = ccRead(ccIx(d.id[0] === 'c')).find(z => z.id === ccId(d.id)); openModal(`${X()}<h3>Apagar ${nwe(x ? x.name : 'campeonato')}?</h3><div class="mu">Os jogos e a tabela serão apagados. As taças já conquistadas continuam na sala de troféus.</div><div class="sp"></div><button class="btn red" style="width:100%" data-a="ccdelgo" data-id="${ccId(d.id)}">Sim, apagar</button>`); },
  ccdelgo(d) { clearTimeout(saveT); saveT = null; try { localStorage.removeItem(ccKey(ccId(d.id))); } catch (e) { } const l = d.id[0] === 'c'; ccWrite(ccIx(l), ccRead(ccIx(l)).filter(z => z.id !== ccId(d.id))); if (l) clHubGo(); else ccHubGo(); }
});
Object.assign(C, {
  ccname(v) { CCU.d.name = ccClean(v); const b = document.querySelector('.dock b'); if (b) b.textContent = CCU.d.name || 'Meu Campeonato'; }, ccven(v) { CCU.d.ven = +v; },
  async ccsrc(v) { if (+v && !CCW[+v] && typeof svGet === 'function') await svGet(+v); const d = CCU.d, a = ccWorld(d.src), b = ccWorld(+v); if (!b) { alert2('Não consegui ler os elencos desse save.'); return; } const nm = d.ids.map(i => a.by[i].name); d.src = +v; d.ids = nm.map(n => (b.L.find(t => t.name === n) || {}).id).filter(Boolean); d.my = null; render(); },
  ccr(v) { ui().ccr = +v; render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'ccq' && CCU) { CCU.q = e.target.value; const l = $('#ccl'); if (l) l.innerHTML = EI(ccList()); } });

/* Gestão FC: as peças do campo animado (jogadores, bola, rede e festa do gol).
   Cada jogador é um botão de futebol de mesa com a camisa do clube: aro, listras, brilho, número e, quando se sabe quem é, o nome de quem está com a bola.
   pchMake (index.html) cuida da partida (posições, passes, lances) e chama jgMake para desenhar. Aqui só há visual: nada muda o resultado.
   As peças são desenhadas uma vez por tamanho e reaproveitadas a cada quadro, para o celular não pesar. Sem Math.random: a temporada online usa o mesmo sorteio nos aparelhos. */
'use strict';

// ===================== camisa =====================
// desenho da camisa: vem da ficha do escudo (CRS). Só listras, faixas e metades viram camisa; anel, topo e chevron são coisa de escudo
function jgPat(t) {
  const k = CRS[t.name || t.n], p = k ? k[1] : { v: 'v5', h: 'h5', d: 'd' }[t.pat] || '';
  return /^[vhwzdamcyq3]/.test(p || '') ? { p: p[0], n: Math.min(5, +p.slice(1) || 5), c: k && k[5] || '#ffffff' } : null;
}
function jgPaint(c, r, a, b, q) {   // pinta a camisa num círculo de raio r (já recortado): a cor principal, b cor do detalhe
  c.fillStyle = a; c.fillRect(-r, -r, r * 2, r * 2); if (!q) return; const d = r * 2, n = q.n, R_ = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  if (q.p === 'v') for (let i = 1; i < n; i += 2) R_(-r + i * d / n, -r, d / n, d, b);
  else if (q.p === 'h') for (let i = 1; i < n; i += 2) R_(-r, -r + i * d / n, d, d / n, b);
  else if (q.p === 'w' || q.p === 'z') for (let i = 1; i < n; i++) { const f = [a, b, q.c][i % 3]; if (q.p === 'w') R_(-r + i * d / n, -r, d / n, d, f); else R_(-r, -r + i * d / n, d, d / n, f); }
  else if (q.p === '3') { R_(-r * .36, -r, r * .72, d, q.c); R_(r * .36, -r, r, d, b); }
  else if (q.p === 'm') R_(-r, -r * .3, d, r * .6, b);
  else if (q.p === 'c') R_(-r * .3, -r, r * .6, d, b);
  else if (q.p === 'y') R_(0, -r, r, d, b);
  else if (q.p === 'q') { R_(0, -r, r, r, b); R_(-r, 0, r, r, b); }
  else { c.save(); c.rotate(q.p === 'd' ? Math.PI / 4 : -Math.PI / 4); R_(-r * 1.5, -r * .28, r * 3, r * .56, b); c.restore(); }
}
const jgMix = (h, k, t) => { const a = pchRgb(h), b = pchRgb(k); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`; };
const jgLum = h => { const a = pchRgb(h); return (a[0] * .299 + a[1] * .587 + a[2] * .114) / 255; };
const jgRim = (a, b, q) => (q ? jgLum(a) < .16 : jgLum(b) > .16 || jgLum(a) < .16) ? b : a;   // cor do aro: com listras, a cor principal; sem listras, o detalhe. Aro escuro sumiria no contorno
function jgDisc(r, z, a, b, q, num) {   // uma peça pronta. r: raio em px da tela; z: densidade da tela
  const m = Math.ceil(r * 1.18), cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(m * 2 * z); const c = cv.getContext('2d'); c.scale(z, z); c.translate(m, m);
  const circ = (R, y) => { c.beginPath(); c.arc(0, y || 0, R, 0, 7); };
  c.fillStyle = 'rgba(6,14,10,.85)'; circ(r * 1.06); c.fill();   // contorno: separa a peça do gramado e das outras
  const w = jgRim(a, b, q); c.fillStyle = jgMix(w, '#000000', .42); circ(r); c.fill(); c.fillStyle = w; circ(r * .97, -r * .05); c.fill();   // aro com a lateral mais escura embaixo
  const f = r * .78; c.fillStyle = 'rgba(6,10,14,.55)'; circ(f * 1.07, -r * .05); c.fill(); c.save(); circ(f, -r * .05); c.clip(); c.translate(0, -r * .05); jgPaint(c, f, a, b, q);
  const g = c.createRadialGradient(-f * .35, -f * .5, f * .1, 0, 0, f * 1.15); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.42, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(0,0,0,.34)'); c.fillStyle = g; c.fillRect(-f, -f, f * 2, f * 2); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(.6, r * .07); c.lineCap = 'round'; c.beginPath(); c.arc(0, -r * .05, r * .89, Math.PI * 1.08, Math.PI * 1.62); c.stroke();   // luz do refletor no aro
  if (num && r >= 5.5) {
    const lt = q || jgLum(a) < .6, px = r * (String(num).length > 1 ? 1.02 : 1.2); c.font = `700 ${px}px Rajdhani,'Arial Narrow',system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (q || Math.abs(jgLum(a) - (lt ? 1 : 0)) < .45) { c.strokeStyle = lt ? 'rgba(8,10,14,.92)' : 'rgba(255,255,255,.9)'; c.lineWidth = px * .26; c.strokeText(num, 0, r * .03); }
    c.fillStyle = lt ? '#ffffff' : '#0b0f14'; c.fillText(num, 0, r * .03);
  }
  return [cv, m];
}

// ===================== números =====================
// numeração clássica: 1 no gol, 2 e 6 nas laterais, 9 no comando do ataque; quem entra no jogo recebe de 12 em diante
const JG_N = { LD: [2], LE: [6], ZG: [3, 4], VL: [5, 8], MC: [8, 10, 5], MD: [7, 8], ME: [11, 10], AD: [7], AE: [11], CA: [9, 10, 11], GL: [1] };
function jgNums(sl) {
  const used = new Set([1]), out = sl.map(s => s === 'GL' ? 1 : 0);
  ['LD', 'LE', 'AD', 'AE', 'CA', 'ZG', 'VL', 'MD', 'ME', 'MC'].forEach(k => sl.forEach((s, i) => { if (s !== k || out[i]) return; const n = (JG_N[k] || []).find(x => !used.has(x)); if (n) { used.add(n); out[i] = n; } }));
  return out.map(n => { if (n) return n; let k = 2; while (used.has(k)) k++; used.add(k); return k; });
}
const JG_LD = { LE: 0, ME: 0, AE: 0, LD: 2, MD: 2, AD: 2 };   // lado de cada posição: 0 esquerda, 1 meio, 2 direita
function jgSlots(form, n) {   // posições na ordem das peças de pchMake: goleiro e depois linha por linha, da esquerda para a direita. Cada item: [posição, índice na escalação]
  const F = n === 11 && FORMS[form]; if (!F) return null; const L = form.split('-').map(Number), out = [[F[0], 0]]; let i = 1;
  L.forEach(k => { const l = F.slice(i, i + k).map((s, j) => [s, i + j]); i += k; out.push(...l.sort((a, b) => (JG_LD[a[0]] == null ? 1 : JG_LD[a[0]]) - (JG_LD[b[0]] == null ? 1 : JG_LD[b[0]]))); });
  return out;
}
const jgNm = n => { n = String(n || ''); if (n.length <= 12) return n; const w = n.split(' '), l = w.length > 1 && /^(jr\.?|júnior|junior|neto|filho|sobrinho)$/i.test(w[w.length - 1]) ? w.slice(-2) : w.slice(-1); return l.join(' ').slice(0, 14); };

// ===================== desenho =====================
// o: { TM, kit, GKC, teams, KL, form, who } ; who() devolve as duas escalações do momento em ids (ou null quando o modo não tem elenco)
function jgMake(o) {
  const { TM, kit, GKC } = o, ALL = TM[0].concat(TM[1]), calm = noMotion(), far = (a, b) => pchDist(a, b) > 95;
  // as listras só aparecem se a cor delas não confundir com o adversário
  const pat = o.teams.map((t, s) => far(kit[s][1], kit[1 - s][0]) && (jgLum(kit[s][0]) > .04 || jgLum(kit[s][1]) > .04) ? jgPat(t) : null);
  TM.forEach((T_, s) => {
    const S = jgSlots(o.form[s], T_.length), nums = jgNums(S ? S.map(x => x[0]) : T_.map((p, i) => i ? '' : 'GL'));
    T_.forEach((p, i) => { if (s) p.by = 1 - p.by; p.no = nums[i]; p.sl = S ? S[i][1] : null; p.id = null; p.nm = ''; p.hx = s ? -1 : 1; p.hy = 0; p.sp = 0; p.lx = p.x; p.ly = p.y; p.ox = p.oy = 0; p.fl = 0; p.pop = 0; p.lb = 0; });
  });
  const nx = [12, 12]; let live = false;
  const roster = first => {   // acompanha a escalação: quem saiu dá lugar a quem entrou, com a peça virando
    const L = o.who && o.who(); if (!L) return; live = true; const nw = [];
    TM.forEach((T_, s) => T_.forEach(p => { if (p.sl == null || p.off) return; const id = L[s][p.sl]; if (id === p.id) return;
      if (id == null) { if (first) p.off = 1; return; } const q = P(id); if (!q) return; if (p.id != null && !first) { p.no = nx[s] === 13 ? ++nx[s] : nx[s]; nx[s]++; p.fl = 1; nw.push(p); } p.id = id; p.nm = jgNm(q.name); }));
    if (nw.length < 3) nw.forEach(p => { p.lb = 2.6; p.sub = 1; });   // ao pular a partida, as trocas chegam todas juntas: sem nomes para não tapar o campo
  };
  roster(true);
  const find = (s, nm) => {   // a peça de um jogador citado no lance; sem elenco, o nome passa a ser de uma peça da frente
    if (!nm) return null; const k = jgNm(nm), l = TM[s].filter(p => !p.gk && !p.off), p = l.find(q => q.nm === k); if (p || live) return p || null;
    const f = l.filter(q => !q.nm).sort((a, b) => b.bx - a.bx)[0]; if (f) f.nm = k; return f || null;
  };
  const rim = kit.map((k, s) => jgRim(k[0], k[1], pat[s])); let spr = new Map(), sk = '', ball = null, trail = [], roll = 0, con = [], efx = [], rfS = null, n = 0, tm = 0;
  const get = (p, r, z) => { const k = p.s + '|' + (p.gk ? 'g' : '') + p.no + (HD ? '|' + (p.id != null ? p.id : p.nm) : ''); let v = spr.get(k); if (!v && spr.size > 80) spr.clear(); if (!v) spr.set(k, v = HD ? rsDisc(r * 1.12, z, p.gk ? GKC[p.s] : kit[p.s][0], p.gk ? '#ffffff' : kit[p.s][1], p.gk ? null : pat[p.s], p.no, face(p)) : p.gk ? jgDisc(r, z, GKC[p.s], '#ffffff', null, p.no) : jgDisc(r, z, kit[p.s][0], kit[p.s][1], pat[p.s], p.no)); return v; };
  let sh = null; const shadow = (r, z) => {   // refletores do estádio: uma sombra forte e outra leve do lado oposto
    const m = Math.ceil(r * 2.05), cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(m * 2 * z); const c = cv.getContext('2d'); c.scale(z, z); c.translate(m, m);
    [[.95, .62, .32], [-.9, .5, .13]].forEach(([x, y, a]) => { const g = c.createRadialGradient(r * x * .75, r * y * .9, r * .2, r * x * .75, r * y * .9, r * 1.2); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.6, `rgba(0,0,0,${a * .7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-m, -m, m * 2, m * 2); });
    return [cv, m];
  };
  // bonecos em 3D (bonecos.js) quando o aparelho abre; senão, cabeças (rostos.js): com escalação, o rosto é o do jogador; sem ela, um rosto fixo para cada número do time
  const HD = rsOn(), M3 = rsMode() === 3 && bnGet(), D3 = () => M3 && !BN.off && !M3.lost, FEM = /^(fem|fcb|flib|fmund|wwc)$/.test((SMO && SMO.k) || ''), face = p => { const q = p.id != null && P(p.id); return rsOf(q ? q.name : p.nm || (o.teams[p.s].name || o.teams[p.s].n || p.s) + ' ' + p.no, q ? q.age : 25, FEM); };
  if (M3) M3.reset(); let ju = null, ptm = 0, bl = null, bq = [0, 0, 0, 1];   // ju: árbitro e assistentes deste quadro; ptm: relógio do último quadro desenhado; bl: bola deste quadro; bq: giro dela
  const JUC = ['#15181d', '#ffe14d', '#ff5fa2', '#39e0e6'].find(h => [kit[0][0], kit[1][0], GKC[0], GKC[1]].every(u => pchDist(u, h) > 100)) || '#ff5fa2';   // cor do juiz: uma que nenhum time usa
  const J = {
    hd: HD, d3: D3,
    hz: 0,   // altura da cabeça de um boneco, na medida de ball.z (0 fora do 3D)
    gol: [], goal(i, g) { J.gol[i] = g; },   // traves em 3D: medidas que vêm de pchMake
    // ações curtas dos bonecos: falta sofrida, lamento, cabeceio (com espera) e comemoração de braços abertos
    act(p, k, T, w) { if (p && !calm) p.ac = { k, t: -(w || 0), T }; }, fall(p, T) { J.act(p, 'cai', T); }, sad(l, T) { l.forEach((p, i) => J.act(p, 'triste', T, .1 + i % 4 * .13)); }, head(p, w) { J.act(p, 'salto', .7, w); }, plane(p) { if (p && !calm) p.av = 2.6; },
    find, foot: p => { const g = (J.gap || .03) * .6; return D3() ? [p.x + p.ox + p.hx * g * .85, p.y + p.oy + p.hy * g * .85 / .65] : HD ? [p.x + p.ox + p.hx * g * .9, p.y + p.oy + g * 1.25] : [p.x + p.ox + p.hx * g, p.y + p.oy + p.hy * g / .65]; },   // onde a bola fica: à frente de quem a conduz
    pop(p) { if (!p) return; p.pop = 1; if (p.gk && p.hb) J.act(p, 'solta', .7); else p.kt = 1; },
    cut() { ALL.forEach(p => { p.lx = p.x; p.ly = p.y; p.sp = 0; p.dv = 0; p.cr = 0; p.ac = null; p.av = 0; }); trail = []; ball = null; con = []; efx = []; },   // corte de câmera: nada de rastro ligando uma cena à outra
    dive(p, y, got) { if (calm || !p) return; p.dv = 1; p.dg = got; p.da = y < p.y ? -1 : 1; },   // o goleiro se estica para o lado de y
    slide(p, t) { if (calm || !p) return; p.cr = p.ct = t; },   // carrinho (ou festa de joelhos): marca na grama e corpo esticado
    // efeitos curtos: 'kick' batida, 'save' defesa, 'post' trave, 'div' dividida, 'mark' risco do carrinho. d: para onde (1 direita)
    fx(k, x, y, d) { if (k === 'kick') { const p = ALL.filter(q => !q.off).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (p && !(p.ac && p.ac.k === 'salto')) p.kt = 1; } if (calm) return; if (efx.length > 40) efx.shift(); efx.push({ k, x, y, d: d || 1, t: 0, T: k === 'mark' ? 3.2 : k === 'post' ? .55 : .42 }); }, flip() { ALL.forEach(p => { p.by = 1 - p.by; }); },
    party(s, x, y) { if (calm) return; for (let i = 0; i < 70; i++) { const a = i * 2.399, v = .15 + (i * .7548 % 1) * .85; con.push({ x, y, x0: x, y0: y, vx: Math.cos(a) * v * .5, vy: Math.sin(a) * v * .5 - .28, t: 1.5 + (i * .37 % 1) * 1.1, c: i % 3 ? kit[s][0] : i % 2 ? kit[s][1] : '#ffffff', a }); } },
    // passo de tempo: dt é o da partida (acelera com a velocidade) e rt o do relógio, para efeitos que valem também com o jogo parado
    step(dt, rt, b, hold, lab) {
      tm += rt; if (++n % 12 === 0) roster(false);
      ALL.forEach(p => {
        const dx = p.x - p.lx, dy = (p.y - p.ly) * .65, d = Math.hypot(dx, dy); p.lx = p.x; p.ly = p.y; const v = dt > 0 ? Math.min(.5, d / dt) : 0; p.sp += (v - p.sp) * Math.min(1, rt * 8);
        let tx = b.x - p.x, ty = (b.y - p.y) * .65; if (v > .05) { tx = dx; ty = dy; } const l = Math.hypot(tx, ty); if (l > 1e-4) { const k = Math.min(1, rt * 7); p.hx += (tx / l - p.hx) * k; p.hy += (ty / l - p.hy) * k; }
        if (p.fl > 0) p.fl = Math.max(0, p.fl - rt * 1.5); if (p.pop > 0) p.pop = Math.max(0, p.pop - rt * 4);
        const on = lab.includes(p); if (on) { p.lb = Math.max(p.lb, .25); p.sub = 0; } p.lb = Math.max(0, p.lb - rt); p.la = (p.la || 0) + ((p.lb > 0 ? 1 : 0) - (p.la || 0)) * Math.min(1, rt * 9);
        p.ox *= .9; p.oy *= .9;
      });
      // peças não ficam uma em cima da outra: quem está sem a bola abre um pouco de espaço (só no desenho)
      const R_ = J.gap || .03; for (let z = 0; z < 3; z++) for (let i = 0; i < ALL.length; i++) for (let k = i + 1; k < ALL.length; k++) {
        const p = ALL[i], q = ALL[k], x = q.x + q.ox - p.x - p.ox; if (x > R_ || x < -R_) continue; const y = (q.y + q.oy - p.y - p.oy) * .65, d = Math.hypot(x, y); if (d >= R_) continue;
        const u = d > 1e-4 ? [x / d, y / d] : [Math.cos(i + k), Math.sin(i + k)], f = (R_ - d) * .6, a = p === hold ? 0 : q === hold ? 1 : .5; p.ox -= u[0] * f * a; p.oy -= u[1] * f * a / .65; q.ox += u[0] * f * (1 - a); q.oy += u[1] * f * (1 - a) / .65; }
      ALL.forEach(p => { if (p.dv > 0) p.dv = Math.max(0, p.dv - rt * 1.15); if (p.cr > 0) { p.cr = Math.max(0, p.cr - dt); if (p.sp > .05) { const q = p.mk; if (!q || Math.hypot(q.x - p.x, q.y - p.y) > .012) { J.fx('mark', p.x, p.y, Math.atan2(p.hy, p.hx) || .001); p.mk = { x: p.x, y: p.y }; } } } });
      efx = efx.filter(e => (e.t += e.k === 'mark' ? dt : rt) < e.T);
      if (ball) { const d = Math.hypot(b.x - ball.x, (b.y - ball.y) * .65); roll += d * 46; J.bv = dt > 0 ? d / dt : 0; J.ba = d > 1e-4 ? Math.atan2((b.y - ball.y) * .65, b.x - ball.x) : J.ba || 0; } if (ball && M3) { const dx = b.x - ball.x, dz = (b.y - ball.y) * .65, d = Math.hypot(dx, dz), a = Math.min(.9, d * 60) / 2; if (d > 1e-4) { const s = Math.sin(a) / d; bq = bnMul([dz * s, 0, -dx * s, Math.cos(a)], bq); const n = Math.hypot(...bq); bq = bq.map(q => q / n); } } ball = { x: b.x, y: b.y };
      trail.push([b.x, b.y, b.z]); if (trail.length > 9) trail.shift();
      con = con.filter(c => { c.t -= rt; c.vy += rt * .55; c.vx *= 1 - rt * 1.1; c.x += c.vx * rt; c.y += c.vy * rt; return c.t > 0; });
    },
    floor(c, v) {   // no gramado, embaixo das peças
      const { X, Y, r } = v; efx.forEach(e => { const k = e.t / e.T, x = X(e.x), y = Y(e.y);
        if (e.k === 'mark') { c.save(); c.translate(x, y); c.rotate(e.d); c.globalAlpha = (1 - k) * .5; c.fillStyle = '#5b4a2a'; c.fillRect(-r * .7, -r * .32, r * 1.5, r * .22); c.fillRect(-r * .7, r * .14, r * 1.5, r * .18); c.restore(); }
        else if (e.k === 'kick') { c.globalAlpha = (1 - k) * .8; c.strokeStyle = '#ffffff'; c.lineWidth = r * .22 * (1 - k); c.beginPath(); c.arc(x, y, r * (.6 + k * 2.2), 0, 7); c.stroke(); } });
      c.globalAlpha = 1;
    },
    spark(c, v) {   // por cima das peças: grama que voa, faíscas da trave, impacto da defesa
      const { X, Y, r } = v; efx.forEach(e => { if (e.k === 'mark') return; const k = e.t / e.T, x = X(e.x), y = Y(e.y), n = e.k === 'post' ? 9 : 7; c.globalAlpha = 1 - k; c.strokeStyle = c.fillStyle = e.k === 'post' ? '#fff3b0' : e.k === 'save' ? '#ffffff' : '#8fe08a'; c.lineCap = 'round'; c.lineWidth = r * .16;
        if (e.k === 'post' || e.k === 'save') { c.beginPath(); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.6 + (e.d > 0 ? 0 : Math.PI), d = r * (.8 + k * 2.6); c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.lineTo(x + Math.cos(a) * (d + r * .8 * (1 - k)), y + Math.sin(a) * (d + r * .8 * (1 - k))); } c.stroke(); }
        else for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.8 + (e.d > 0 ? Math.PI : 0), d = r * (.5 + k * (1.4 + i % 3 * .7)), q = r * .13; c.fillRect(x + Math.cos(a) * d - q, y + Math.sin(a) * d - Math.sin(k * Math.PI) * r * .8 - q, q * 2, q * 2); } });
      c.globalAlpha = 1;
    },
    refs(c, v, l) {   // árbitro e assistentes: peças menores, sem número, numa cor que nenhum time usa
      if (D3()) { ju = l; return; } const { X, Y, r, z } = v, R_ = r * .78, key = R_.toFixed(2) + '|' + z; if (!rfS || rfS.k !== key) { rfS = { k: key, d: jgDisc(R_, z, JUC, JUC === '#15181d' ? '#ffe14d' : '#15181d', { p: 'c', n: 3, c: '#fff' }, '') }; }
      const s = rfS.d; l.forEach((q, i) => { const x = X(q.x), y = Y(q.y); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + R_ * .4, y + R_ * .5, R_, R_ * .75, 0, 0, 7); c.fill(); c.drawImage(s[0], x - s[1], y - s[1], s[1] * 2, s[1] * 2);
        if (i) { const u = q.up ? -1 : .25, a = q.up ? Math.sin(tm * 9) * .3 : 0; c.save(); c.translate(x + R_ * .8, y); c.rotate(a); c.strokeStyle = '#eee'; c.lineWidth = Math.max(1, R_ * .16); c.beginPath(); c.moveTo(0, 0); c.lineTo(R_ * .5, R_ * 1.3 * u); c.stroke(); c.fillStyle = '#ff5a1f'; c.fillRect(R_ * .5, R_ * 1.3 * u - R_ * .35, R_ * .9, R_ * .7); c.restore(); } });
    },
    // v: { X, Y, r, z (densidade), hold, ring (destaca quem tem a bola), ac (cor de destaque), font, hop: time em festa, W }
    players(c, v) {
      if (D3()) { J.bonecos(c, v); return; }
      const { X, Y, r, z } = v, key = r.toFixed(2) + '|' + z + '|' + (document.fonts ? document.fonts.status : ''); if (sk !== key) { sk = key; spr.clear(); sh = shadow(r, z); }
      const l = ALL.filter(p => !(p.off && p.y < -.06)).sort((a, b) => a.y - b.y), at = p => [X(p.x + p.ox), Y(p.y + p.oy)];
      l.forEach(p => { const [x, y] = at(p); c.drawImage(sh[0], x - sh[1], y - sh[1], sh[1] * 2, sh[1] * 2); });
      if (v.hold && v.ring) {   // quem tem a bola: anel que pulsa no gramado
        const [x, y] = at(v.hold), k = calm ? .3 : (tm * 1.1) % 1; c.lineWidth = Math.max(1.2, r * .16); c.strokeStyle = '#ffffff'; c.globalAlpha = .95; c.beginPath(); c.arc(x, y, r * 1.34, 0, 7); c.stroke(); c.globalAlpha = (1 - k) * .75; c.beginPath(); c.arc(x, y, r * (1.34 + k * .8), 0, 7); c.stroke(); c.globalAlpha = 1;
      }
      l.forEach((p, i) => {
        let [x, y] = at(p); const s = get(p, r, z), a = Math.atan2(p.hy, p.hx), run = Math.min(1, p.sp / .3), hop = v.hop === p.s && !calm ? Math.abs(Math.sin(tm * 7 + p.i * 1.3)) * r * .75 : 0;
        if (run > .45 && !calm) { c.globalAlpha = (run - .45) * .5; c.strokeStyle = p.gk ? GKC[p.s] : kit[p.s][0]; c.lineCap = 'round'; c.lineWidth = r * 1.25; c.beginPath(); c.moveTo(x, y); c.lineTo(x - p.hx * r * 2.1 * run, y - p.hy * r * 2.1 * run); c.stroke(); c.globalAlpha = 1; }   // rastro da corrida
        if (p.dv > 0) {   // goleiro no ar: corpo esticado de lado, com as duas luvas à frente
          const u = 1 - p.dv, e = Math.min(1, u * 5) * Math.min(1, p.dv * 3), an = Math.atan2(p.da, p.hx * .35); c.save(); c.translate(x, y - Math.sin(Math.min(1, u * 1.8) * Math.PI) * r * .5); c.rotate(an); c.fillStyle = GKC[p.s]; c.strokeStyle = 'rgba(6,14,10,.85)'; c.lineWidth = Math.max(.7, r * .1);
          c.beginPath(); c.ellipse(-r * (HD ? 1.1 : .7) * e, 0, r * (1 + .9 * e), r * .62, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; [-1, 1].forEach(q => { c.beginPath(); c.arc(r * ((HD ? 1.05 : .9) + .95 * e), q * r * (HD ? .62 : .36), r * .34, 0, 7); c.fill(); c.stroke(); }); c.rotate(HD ? (1 - e) * -an + e * Math.PI / 2 : -an);   // a cabeça vai na frente
          c.drawImage(s[0], -s[1], -s[1], s[1] * 2, s[1] * 2); c.restore(); return;
        }
        if (p.cr > 0 && !p.gk) { c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; c.strokeStyle = 'rgba(6,14,10,.85)'; c.lineWidth = r * .62; c.beginPath(); c.moveTo(0, -r * .25); c.lineTo(r * 1.7, -r * .25); c.moveTo(0, r * .35); c.lineTo(r * 1.25, r * .35); c.stroke(); c.strokeStyle = rim[p.s]; c.lineWidth = r * .4; c.stroke(); c.restore(); }   // pernas esticadas no carrinho
        y -= hop; c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = p.gk ? '#ffffff' : rim[p.s]; c.strokeStyle = 'rgba(6,14,10,.85)'; c.lineWidth = Math.max(.7, r * .1); c.lineJoin = 'round';
        if (p.gk) [-1, 1].forEach(q => { c.beginPath(); c.arc(r * .92, q * r * .62, r * .3, 0, 7); c.fill(); c.stroke(); });   // luvas do goleiro
        else if (!HD) { c.beginPath(); c.moveTo(r * 1.46, 0); c.lineTo(r * .86, -r * .5); c.lineTo(r * .86, r * .5); c.closePath(); c.fill(); c.stroke(); }   // para onde o jogador está virado
        if (!calm) { const st = 1 + run * .07 + p.pop * .16; c.scale(st, (1 - run * .05) * (1 + p.pop * .16)); } c.rotate(-a);
        if (p.fl > 0 && !calm) c.scale(Math.max(.06, Math.abs(Math.cos(p.fl * Math.PI))), 1);   // troca: a peça vira
        c.drawImage(s[0], -s[1], -s[1], s[1] * 2, s[1] * 2); c.restore();
      });
      J.names(c, v, l);
    },
    // bonecos em 3D: o WebGL desenha todos numa imagem do tamanho do campo, que entra aqui com o mesmo zoom do gramado
    bonecos(c, v) {
      const { X, Y, r } = v, E = v.vw, l = ALL.filter(p => !(p.off && p.y < -.06)).sort((a, b) => a.y - b.y), m = c.getTransform(), S = r * 2.35, zk = v.d * E.k, scr = (x, y) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }), rt = Math.max(0, Math.min(.05, tm - ptm)); ptm = tm;
      if (v.hold && v.ring) { const p = v.hold, x = X(p.x + p.ox), y = Y(p.y + p.oy), k = calm ? .3 : (tm * 1.1) % 1, ring = R_ => { c.beginPath(); c.ellipse(x, y, R_, R_ * (E.i ? 1 : .8), 0, 0, 7); c.stroke(); }; c.lineWidth = Math.max(1.2, r * .16); c.strokeStyle = '#ffffff'; c.globalAlpha = .95; ring(r * 1.25); c.globalAlpha = (1 - k) * .75; ring(r * (1.25 + k * .8)); c.globalAlpha = 1; }
      const it = l.map(p => { const f = face(p), g = p.gk, K = kit[p.s]; return { p, ...scr(X(p.x + p.ox), Y(p.y + p.oy)), s: S * zk, m: (J.mud || 0) * (g ? 1.15 : .7 + esH(p.i, p.s) * .3), hr: f.hr, hop: v.hop === p.s && !calm, seed: p.i + p.s * 11, k: p.s + '|' + (g ? 'g' : '') + p.no + '|' + (p.id != null ? p.id : p.nm), o: () => ({ a: g ? GKC[p.s] : K[0], b: g ? '#15181d' : K[1], q: g ? null : pat[p.s], no: p.no, f, sh: g ? '#15181d' : K[1], so: g ? GKC[p.s] : K[0], gk: g }) }; });
      if (ju) ju.forEach((q, i) => {   // juiz e assistentes: sem escalação, então o andamento fica guardado na própria peça
        const s = q.b4 || (q.b4 = { hx: 0, hy: 1, sp: 0, x: q.x, y: q.y }), dx = q.x - s.x, dy = (q.y - s.y) * .65, d = Math.hypot(dx, dy), k = Math.min(1, rt * 7); s.x = q.x; s.y = q.y; if (rt) s.sp += (Math.min(.5, d / rt) - s.sp) * k; let tx = (ball ? ball.x : .5) - q.x, ty = ((ball ? ball.y : .5) - q.y) * .65; if (s.sp > .05 && d) { tx = dx; ty = dy; } const n = Math.hypot(tx, ty) || 1; s.hx += (tx / n - s.hx) * k; s.hy += (ty / n - s.hy) * k; s.up = q.up;
        it.push({ p: s, ...scr(X(q.x), Y(q.y)), s: S * .94 * zk, hr: 1, hop: false, seed: 31 + i, k: 'juiz' + i, o: () => ({ a: JUC, b: JUC === '#15181d' ? '#ffe14d' : '#15181d', q: null, no: '', f: rsOf('Juiz ' + i, 36, FEM), sh: '#15181d', so: '#15181d', ref: 1 }) }); });
      ALL.forEach(p => { p.hb = p.gk && v.hold === p; }); J.hz = 1.95 * S * BN_E[0] / v.fh;
      const b = bl && bl.b, rb = Math.max(2.8, r * .42), B = b && { ...scr(X(b.x), Y(b.y)), s: rb * zk, z: b.z * v.fh / rb / BN_E[0], q: bq, sn: bl.snow }; bl = null;
      const G = J.gol.map(g => ({ ...scr(g.x, g.y), s: S * zk, w: g.w / S / (E.i ? 1 : BN_E[1]), d: g.d / S, h: 2.15, m: g.m, k: calm ? Math.min(.6, g.k) : g.k, by: g.by, tm: calm ? 0 : tm }));
      const im = M3.draw(c.canvas.width, c.canvas.height, it, rt, B, G, E); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(im, 0, 0); c.restore();
      if (ju) ju.forEach((q, i) => { if (!i) return; const u = q.up ? -1 : .35, [x0, y0] = E.at(X(q.x), Y(q.y)), x = x0 + r * E.k * .75, y = y0 - r * E.up * (q.up ? 3 : 1.5); c.save(); c.setTransform(v.d, 0, 0, v.d, 0, 0); c.translate(x, y); c.scale(E.k, E.k); if (q.up) c.rotate(Math.sin(tm * 9) * .3); c.strokeStyle = '#eee'; c.lineWidth = Math.max(1, r * .13); c.beginPath(); c.moveTo(0, 0); c.lineTo(r * .4, r * u); c.stroke(); c.fillStyle = '#ff5a1f'; c.fillRect(r * .4, r * u - r * .3, r * .8, r * .6); c.restore(); }); ju = null;   // bandeirinhas
      J.names(c, v, l);
    },
    names(c, v, l) {
      const { X, Y } = v, r = v.r * v.vw.k, at = p => v.vw.at(X(p.x + p.ox), Y(p.y + p.oy)), b3 = D3(); c.save(); c.setTransform(v.d, 0, 0, v.d, 0, 0);   // direto na tela: nem giram nem achatam com a câmera
      l.forEach(p => { if (!p.nm || !(p.la > .04)) return; let [x, y] = at(p); const f = Math.max(9.5, v.vw.i ? Math.min(14, r * .6) : r * .98), t = (p.sub ? '▲ ' : '') + (HD && p.no && v.r < 9 ? p.no + ' ' : '') + p.nm; c.font = v.font(f); const w = c.measureText(t).width + f * .9, h = f * 1.32; x = Math.max(w / 2 + 2, Math.min(v.W - w / 2 - 2, x)); y += r * (b3 ? .7 : HD ? 1.52 : 1.62) + h / 2;
        c.globalAlpha = p.la; c.fillStyle = 'rgba(6,12,10,.8)'; c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - h / 2, w, h, h * .3); else c.rect(x - w / 2, y - h / 2, w, h); c.fill(); c.fillStyle = p.gk ? GKC[p.s] : kit[p.s][jgLum(kit[p.s][0]) > .16 ? 0 : 1]; c.fillRect(x - w / 2 + h * .3, y + h / 2 - Math.max(1.2, h * .1), w - h * .6, Math.max(1.2, h * .1));
        c.fillStyle = p.sub ? '#7df0a6' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; c.globalAlpha = 1; }); c.restore();
    },
    ball(c, v, b, snow) {
      const { X, Y, r, fh } = v, R_ = Math.max(2.8, r * .46), x = X(b.x), y = Y(b.y), up = b.z * fh, S = R_ * (1 + b.z * 2.4), col = snow ? '#ff8a1f' : '#ffffff';
      if (J.bv > .55 && !calm) { const E = v.vw, q_ = t => { const a = E.at(X(t[0]), Y(t[1])); return [a[0], a[1] - t[2] * fh * E.up]; }; c.save(); c.setTransform(v.d, 0, 0, v.d, 0, 0); c.lineCap = 'round'; c.strokeStyle = col; for (let i = 1; i < trail.length; i++) { const p = trail[i - 1], q = trail[i], k = i / trail.length; c.globalAlpha = k * .5; c.lineWidth = S * 1.7 * k * E.k; c.beginPath(); c.moveTo(...q_(p)); c.lineTo(...q_(q)); c.stroke(); } c.restore(); c.globalAlpha = 1; }
      if (D3()) { bl = { b, snow }; return; }
      c.fillStyle = `rgba(0,0,0,${up > 2 ? .24 : .4})`; c.beginPath(); c.ellipse(x + up * .35 + 1, y + up * .1 + R_ * .5, R_ * (1.05 + b.z * 2), R_ * (.62 + b.z), 0, 0, 7); c.fill();
      c.save(); c.translate(x, y - up); c.fillStyle = col; c.beginPath(); c.arc(0, 0, S, 0, 7); c.fill(); c.save(); c.clip(); c.rotate(J.ba || 0); c.fillStyle = '#161b22';   // gomos que giram com a bola
      for (let i = -1; i < 2; i++) { const u = ((roll * .5 + i * .667 + 40) % 2 - 1) * 1.35, q = Math.sqrt(Math.max(0, 1 - u * u * .5)); [[0, .36], [-.8, .27], [.8, .27]].forEach(([w, k], j) => { const uu = j ? ((u + 1.35 + .67) % 2.7) - 1.35 : u; c.beginPath(); c.ellipse(uu * S, w * S, S * k * q, S * k, 0, 0, 7); c.fill(); }); }
      c.restore(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(0, 0, S, .3, Math.PI - .1); c.fill(); c.strokeStyle = '#10151a'; c.lineWidth = Math.max(.8, S * .16); c.beginPath(); c.arc(0, 0, S, 0, 7); c.stroke(); c.restore();
    },
    net(c, x, y, w, h, side, k, by) {   // rede: malha que estufa onde a bola entrou (k de 1 a 0, by altura do chute)
      const nx_ = 4, ny = 8, bul = (u, t) => k > 0 ? w * .55 * Math.sin(Math.min(1, u) * Math.PI / 2) * Math.exp(-Math.pow((t - by) * 3.2, 2)) * k * (1 + (calm ? 0 : .35 * Math.sin(tm * 30))) : 0, P_ = (u, t) => [x + side * (u * w + bul(u, t)), y + t * h];
      c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(Math.min(x, x + side * w), y, w, h); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .7; c.beginPath();
      for (let i = 0; i <= nx_; i++) for (let j = 0; j <= ny; j++) { const q = P_(i / nx_, j / ny); if (j) c.lineTo(...q); else c.moveTo(...q); } for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx_; i++) { const q = P_(i / nx_, j / ny); if (i) c.lineTo(...q); else c.moveTo(...q); } c.stroke();
    },
    conf(c, v) { const E = v.vw; con.forEach(q => { const o = E.at(v.X(q.x0), v.Y(q.y0)); c.globalAlpha = Math.min(1, q.t * 2); c.fillStyle = q.c; c.save(); c.translate(o[0] + (v.X(q.x) - v.X(q.x0)) * E.k, o[1] + (v.Y(q.y) - v.Y(q.y0)) * E.k); c.rotate(q.a + q.t * 5); const k = Math.max(2, v.r * .34) * E.k; c.fillRect(-k, -k * .5 * Math.abs(Math.cos(q.t * 7 + q.a)), k * 2, k * Math.abs(Math.cos(q.t * 7 + q.a)) + .6); c.restore(); }); c.globalAlpha = 1; }
  };
  return J;
}

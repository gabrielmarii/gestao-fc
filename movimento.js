/* Gestão FC: movimento das telas. Carrega por último e envolve render, openModal, closeModal e dlSwap: a tela é montada como sempre e, depois, o que mudou se anima.
   - troca de aba: o conteúdo entra pelo lado da aba escolhida e o traço embaixo dela desliza; troca de seção no menu: os quadros sobem em sequência;
   - tabelas: cada clube sai da posição em que você o viu pela última vez e vai até a atual; - diretoria, torcida e orçamento: o número e a barra andam até o valor novo;
   - partida: entrada dos times, gol no placar, lance decisivo e vitória.
   Só anima quando a tela muda de verdade: redesenhar a mesma tela não repete nada. Usa el.animate, que não deixa estilo para trás, e nenhum Math.random (a temporada online depende dele).
   Config. › Animações das telas liga e desliga; sem escolha, vale o pedido do aparelho (noMotion). */
'use strict';
const MV = { last: null, board: null, tb: [] };
const MVE = 'cubic-bezier(.2,.8,.2,1)', MVB = 'cubic-bezier(.3,1.5,.5,1)';   // chegada suave e chegada com repique
const mvA = (e, k, d, o) => { try { return e && e.animate ? e.animate(k, Object.assign({ duration: d, easing: MVE, fill: 'backwards' }, o)) : null; } catch (x) { return null; } };
const mvSafe = f => { if (noMotion()) return; try { f(); } catch (e) { NWERR.push('animação: ' + e.message); } };

// ===================== o que está na tela =====================
const mvOn = (l, c) => l.findIndex(e => e.classList.contains(c || 'on'));
function mvState() {
  const a = APP(), nav = [...a.querySelectorAll('.nav>div')], tb = a.querySelector('.tabs'), tabs = tb ? [...tb.children] : [], h = a.querySelector('h1,h2'), on = tabs[mvOn(tabs)];
  return { app: a.classList.contains('game') ? 'g' + (G && G.mode || '') : 's' + (h ? h.textContent : ''), nav: mvOn(nav), tab: mvOn(tabs), n: tabs.length, x: on ? [on.offsetLeft, on.offsetWidth] : null, sub: [...a.querySelectorAll('.subs')].map(s => mvOn([...s.children])).join() };
}
// quadros da tela, de cima para baixo: só os que estão à vista, porque animar o que ninguém vê gasta bateria
function mvBlocks(root) {
  const out = [], H = innerHeight, go = e => {
    if (out.length > 13) return; const r = e.getBoundingClientRect(); if (r.top > H || r.bottom < 0 || !r.width || !r.height || r.left > innerWidth) return;
    if (e.matches('.g2,.gc,.dh,.dh-nx,.dh-sd,.dh-l,.gst,.grid2,.grid3')) [...e.children].forEach(go); else if (!e.matches('.tabs,script,style')) out.push(e);
  }; [...root.children].forEach(go); return out;
}
const mvIn = (l, x, y, gap) => l.forEach((e, i) => mvA(e, [{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: 'none' }], 420, { delay: Math.min(i, 9) * (gap || 32) }));

// ===================== números e barras =====================
const mvTween = (d, f) => { const t0 = performance.now(), go = t => { const p = Math.min(1, Math.max(0, (t - t0) / d)); if (f(1 - Math.pow(1 - p, 3), p === 1) !== false && p < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
function mvFill(root) {   // barras que enchem e números que contam quando um quadro aparece
  [...root.querySelectorAll('.bar>i,.lvb>i,.bb>i')].slice(0, 40).forEach((e, i) => mvA(e, [{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'none', transformOrigin: 'left' }], 700, { delay: 120 + Math.min(i, 12) * 25 }));
  [...root.querySelectorAll('.tile>b')].slice(0, 16).forEach(e => {
    const s = e.textContent, m = /^(\D{0,4})(\d{1,3}(?:\.\d{3})+|\d+)((?:,\d+)?)(\D{0,6})$/.exec(s); if (!m || e.children.length) return; const v = +(m[2].replace(/\./g, '') + m[3].replace(',', '.')), dc = Math.max(0, m[3].length - 1); if (!v || (!dc && v > 1900 && v < 2200)) return;   // ano não conta
    mvTween(650, (p, end) => { if (!e.isConnected) return false; e.textContent = end ? s : m[1] + (v * p).toLocaleString('pt-BR', { minimumFractionDigits: dc, maximumFractionDigits: dc }) + m[4]; });
  });
}
function mvBoard() {   // diretoria, torcida e orçamento: mostra quanto mudou desde a última vez
  const b = document.querySelector('#app>.hd .board'), old = MV.board; if (!b || !G || G.mode || !G.board) { MV.board = null; return; }
  const now = MV.board = { c: G.me, v: [G.board.dir, G.board.fans, me().money] }; if (!old || old.c !== now.c || noMotion()) return;
  [...b.children].forEach((e, i) => { const a = old.v[i], z = now.v[i], d = z - a, tx = i > 1 ? money : x => Math.round(x) + '%'; if (tx(a) === tx(z)) return; const n = e.querySelector('.bv'), bar = e.querySelector('.bar>i'), full = n && n.textContent;
    if (n) mvTween(1100, (p, end) => { if (!n.isConnected) return false; n.textContent = end ? full : tx(a + d * p); });
    if (bar) mvA(bar, [{ width: a + '%' }, { width: z + '%' }], 1100);
    const c = document.createElement('span'); c.className = 'mvd' + (d < 0 ? ' dn' : ''); c.setAttribute('aria-hidden', 'true'); c.textContent = (d < 0 ? '▼ ' : '▲ ') + (i > 1 ? money(Math.abs(d)) : Math.max(1, Math.abs(Math.round(z) - Math.round(a)))); if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.append(c);
    const k = mvA(c, [{ opacity: 0, transform: 'translateY(8px) scale(.7)' }, { opacity: 1, transform: 'none', offset: .12 }, { opacity: 1, transform: 'none', offset: .8 }, { opacity: 0, transform: 'translateY(-8px)' }], 2600, { fill: 'both' }); if (k) k.onfinish = () => c.remove(); else c.remove(); });
}

// ===================== tabelas =====================
// MV.tb: uma ficha por classificação, { y: temporada e clube, m: id do clube -> última posição vista }. O Painel mostra só parte da tabela, por isso a ficha é achada pelos clubes em comum
function mvTables(root, wait) {
  if (!G) return; const y = G.me + '|' + G.year + '|' + (G.mode || ''); MV.tb = MV.tb.filter(f => f.y === y);
  root.querySelectorAll('table').forEach(t => {
    const l = [...t.querySelectorAll('tr[data-a="club"][data-id]')], th = [...t.querySelectorAll('th')].map(x => x.textContent.trim()); if (l.length < 3 || !th.includes('P') || !th.includes('SG')) return;   // só tabelas de pontos
    const rk = l.map(r => parseInt(r.cells[0].textContent, 10)); if (rk.some(isNaN)) return; const ids = l.map(r => r.dataset.id), f = MV.tb.find(q => ids.filter(i => q.m.has(i)).length >= ids.length * .5);
    if (!f) { MV.tb.push({ y, m: new Map(ids.map((id, i) => [id, rk[i]])) }); return; }
    const old = ids.map(id => f.m.get(id)); ids.forEach((id, i) => f.m.set(id, rk[i])); if (noMotion() || old.every((o, i) => o === rk[i])) return; const h = l[1].offsetTop - l[0].offsetTop, n = l.length;
    l.forEach((r, i) => { const d = Math.max(-n, Math.min(n, (old[i] == null ? rk[n - 1] + 2 : old[i]) - rk[i])); if (!d) return; const c = `color-mix(in srgb,${d > 0 ? '#2dd36f' : '#ef5b5b'} 34%,var(--s1))`;
      if (d > 0) { r.style.position = 'relative'; r.style.zIndex = 1; }   // quem sobe passa por cima
      const k = mvA(r, [{ transform: `translateY(${d * h}px)`, backgroundColor: c }, { transform: 'none', backgroundColor: c, offset: .55 }, { transform: 'none', backgroundColor: 'transparent' }], 1700, { delay: wait || 0, easing: 'cubic-bezier(.5,0,.15,1)' }); if (k) k.onfinish = () => { r.style.position = r.style.zIndex = ''; }; });
  });
}

// ===================== depois de cada redesenho =====================
function mvRender() {
  const a = APP(), o = MV.last, s = MV.last = mvState(), main = a.querySelector('main'); mvBoard(); if (document.querySelector('#modal .ov')) return;   // com uma janela aberta, a tela de trás fica quieta
  if (noMotion()) { mvTables(a); return; }
  const box = main || a; let ch = 1;
  if (!o || o.app !== s.app) {   // tela nova: o topo desce, o menu sobe e os quadros entram
    if (main) { mvA(a.querySelector('.hd'), [{ opacity: 0, transform: 'translateY(-18px)' }, { opacity: 1, transform: 'none' }], 460); mvIn(mvBlocks(box), 0, 26); } else if (o) mvIn(mvBlocks(box), 0, 16, 30); else ch = 0;
  } else if (o.nav !== s.nav) {
    const n = a.querySelectorAll('.nav>div')[s.nav], ic = n && n.firstElementChild; mvA(ic, [{ transform: 'translateY(5px) scale(.7)' }, { transform: 'none' }], 420, { easing: MVB }); mvIn(mvBlocks(box), 0, 26);
  } else if (o.tab !== s.tab && o.n === s.n) {
    mvIn(mvBlocks(box), s.tab > o.tab ? 34 : -34, 0);
    const t = a.querySelector('.tabs .tab.on'); if (t && o.x && s.x && getComputedStyle(t, '::after').content !== 'none') mvA(t, [{ transform: `translateX(${o.x[0] - s.x[0]}px) scaleX(${o.x[1] / (s.x[1] || 1)})`, transformOrigin: 'left' }, { transform: 'none', transformOrigin: 'left' }], 380, { pseudoElement: '::after' });
  } else if (o.sub !== s.sub) mvIn(mvBlocks(box).filter(e => !e.matches('.subs')), 0, 12, 30); else ch = 0;
  if (ch && main) mvFill(box); mvTables(a, ch ? 380 : 0);
}

// ===================== janelas =====================
function mvModal(had) {
  const ov = document.querySelector('#modal .ov'), s = ov && ov.querySelector('#sheet'); if (!s || s.classList.contains('jrs')) return;
  if (s.classList.contains('live')) { mvLive(s, ov, had); return; }
  if (had) { s.style.animation = 'none'; mvA(s, [{ opacity: .55 }, { opacity: 1 }], 160); return; }   // a janela já estava aberta: só o conteúdo mudou
  mvA(ov, [{ backgroundColor: 'rgba(3,6,4,0)' }, { backgroundColor: 'rgba(3,6,4,.8)' }], 220); s.style.animation = 'none'; mvA(s, [{ opacity: 0, transform: 'translateY(46px) scale(.97)' }, { opacity: 1, transform: 'none' }], 360); mvFill(s);
}
function mvGhost(ov) {   // ao fechar, o fundo escuro clareia aos poucos
  const g = document.createElement('div'); g.className = 'mvgh'; document.body.append(g); const k = mvA(g, [{ opacity: 1 }, { opacity: 0 }], 240, { easing: 'ease-out' }); if (k) k.onfinish = () => g.remove(); else g.remove();
}

// ===================== partida ao vivo =====================
function mvConf(cols) {   // papel picado na vitória
  const b = document.createElement('div'); b.className = 'mvc'; b.setAttribute('aria-hidden', 'true'); const W = innerWidth, H = innerHeight; let last = null;
  for (let i = 0; i < 64; i++) { const e = document.createElement('i'), x = (i * .618 % 1) * W, d = 1500 + (i * .7548 % 1) * 1300, sw = 30 + (i * .37 % 1) * 60; e.style.cssText = `left:${x.toFixed(0)}px;top:-16px;background:${cols[i % cols.length]}`; b.append(e);
    last = mvA(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${i % 2 ? sw : -sw}px,${H * .55}px) rotate(${i * 47 % 360 + 260}deg) rotateX(${360 + i * 31}deg)`, opacity: 1, offset: .65 }, { transform: `translate(${i % 2 ? -sw / 2 : sw / 2}px,${H + 30}px) rotate(${i * 47 % 360 + 620}deg) rotateX(${900 + i * 31}deg)`, opacity: .6 }], d, { delay: (i * .29 % 1) * 500, easing: 'cubic-bezier(.25,.4,.6,1)', fill: 'both' }); }
  document.body.append(b); setTimeout(() => b.remove(), 3400);
}
function mvGoal(s, i) {   // o número novo cai no placar, o escudo de quem marcou salta e a faixa pisca na cor do time
  const n = s.querySelector(i ? '#sa' : '#sh'), sb = s.querySelector('.scoreb'), hd = s.querySelector('.lvh'), side = sb && sb.children[i ? 2 : 0], cr = side && side.firstElementChild, col = getComputedStyle(s).getPropertyValue(i ? '--ak1' : '--ak0').trim() || '#ffffff';
  if (n) { n.style.display = 'inline-block'; mvA(n, [{ transform: 'translateY(-.7em) scale(1.7)', opacity: 0 }, { transform: 'translateY(.06em) scale(1.12)', opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], 620); }
  mvA(cr, [{ transform: 'none' }, { transform: 'translateY(-10px) scale(1.22) rotate(-6deg)', offset: .25 }, { transform: 'scale(1.08) rotate(5deg)', offset: .5 }, { transform: 'none' }], 900, { easing: 'ease-in-out' });
  if (hd) { const f = document.createElement('i'); f.className = 'mvs'; hd.style.position = 'relative'; hd.style.isolation = 'isolate'; hd.append(f); const k = mvA(f, [{ background: `linear-gradient(${i ? 270 : 90}deg,${col},transparent 75%)`, opacity: .85 }, { background: `linear-gradient(${i ? 270 : 90}deg,${col},transparent 75%)`, opacity: 0 }], 1300, { easing: 'ease-out' }); if (k) k.onfinish = () => f.remove(); else f.remove(); }
}
function mvLive(s, ov, had) {
  s.style.animation = 'none'; if (!had) mvA(ov, [{ backgroundColor: 'rgba(3,6,4,0)' }, { backgroundColor: 'rgba(3,6,4,.8)' }], 260); mvA(s, [{ opacity: 0, transform: 'scale(.965)' }, { opacity: 1, transform: 'none' }], 340);
  const sb = s.querySelector('.scoreb'); if (!sb) return; const c = [...sb.children];   // os times entram, um de cada lado, e o placar abre no meio
  mvA(c[0], [{ opacity: 0, transform: 'translateX(-90px)' }, { opacity: 1, transform: 'none' }], 700, { delay: 140 }); mvA(c[2], [{ opacity: 0, transform: 'translateX(90px)' }, { opacity: 1, transform: 'none' }], 700, { delay: 140 }); mvA(c[1], [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], 520, { delay: 520, easing: MVB });
  mvA(s.querySelector('.pchw'), [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], 560, { delay: 260 }); mvA(s.querySelector('.lvp'), [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], 560, { delay: 340 });
  const el = [s.querySelector('#sh'), s.querySelector('#sa')], v = el.map(e => e ? +e.textContent : 0); let q = '', won = false;
  new MutationObserver(ms => { if (!s.isConnected) return; mvSafe(() => {
    let i = -1; el.forEach((e, k) => { const x = e ? +e.textContent : 0; if (x > v[k]) i = k; v[k] = x; }); if (i >= 0) mvGoal(s, i);
    ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return;
      if (n.parentNode && n.parentNode.id === 'evs' && n === n.parentNode.firstElementChild) { const g = /GOL!/.test(n.textContent); mvA(n, [{ opacity: 0, transform: 'translateX(-22px)', backgroundColor: g ? 'rgba(242,194,48,.5)' : 'transparent' }, { opacity: 1, transform: 'none', backgroundColor: g ? 'rgba(242,194,48,.5)' : 'transparent', offset: .3 }, { opacity: 1, transform: 'none', backgroundColor: 'transparent' }], g ? 1500 : 500); }
      const k = n.matches('.lvq') ? n : n.querySelector('.lvq'); if (k && q !== k.textContent) { q = k.textContent; mvA(k, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], 380, { easing: MVB }); k.querySelectorAll('.lvo button').forEach((b, j) => mvA(b, [{ opacity: 0, transform: 'translateX(34px)' }, { opacity: 1, transform: 'none' }], 340, { delay: 130 + j * 80 })); }
      if (!won) { const w = [n, ...n.querySelectorAll('.neon,.red,.gold')].find(e => /^(VITÓRIA!|DERROTA|EMPATE)$/.test(e.textContent.trim())); if (w) { won = true; if (w.children.length === 0) w.style.display = 'inline-block'; mvA(w, [{ opacity: 0, transform: 'scale(2.6)' }, { opacity: 1, transform: 'scale(.94)', offset: .55 }, { opacity: 1, transform: 'none' }], 620); mvFill(s); if (/VIT/.test(w.textContent) && !s.classList.contains('dz')) { const st = getComputedStyle(s), z = x => st.getPropertyValue(x).trim(); mvConf([z('--acc') || '#f2c230', '#ffffff', z('--ac') || '#2dd36f']); } } }
    }));
  }); }).observe(s, { childList: true, subtree: true });
}

// ===================== ligação com o jogo =====================
{
  const r0 = render, o0 = openModal, c0 = closeModal, d0 = dlSwap;
  render = function () { const x = r0.apply(this, arguments); try { mvRender(); } catch (e) { NWERR.push('animação: ' + e.message); } return x; };
  openModal = function () { const had = !!document.querySelector('#modal .ov'), x = o0.apply(this, arguments); mvSafe(() => mvModal(had)); return x; };
  closeModal = function () { const ov = document.querySelector('#modal .ov'), x = c0.apply(this, arguments); if (ov) mvSafe(() => mvGhost(ov)); return x; };
  dlSwap = function (e) { const x = d0.apply(this, arguments); try { mvTables(e, 460); } catch (z) { } return x; };
}
function mvPanel() {
  const on = !noMotion(); return panel('Animações das telas', '✨', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">Telas que deslizam, clubes que sobem e descem na tabela, números que correm e a festa do gol. Se o celular ficar lento, desligue aqui.</div><button class="btn sm ${on ? 'gold' : 'ghost'}" data-a="mvset">${on ? 'Ligadas' : 'Desligadas'}</button></div>`);
}
Object.assign(A, { mvset() { mvPref(noMotion() ? '1' : '0'); render(); } });

/* Gestão FC: jogar pelo teclado e por controle (Gamepad API), no site e no APK.
   Uma marca anda pela tela na direção pedida e clica no botão marcado, então valem as mesmas regras do mouse e do toque: tela nova não precisa de nada aqui.
   A marca é o atributo nvc no elemento (não usa o foco do navegador, que se perde quando a tela é redesenhada e abriria o teclado do celular).
   Os atalhos de letra continuam em pcKeyModal e pcKeyPage (index.html). A lista de comandos é tcModal, aqui embaixo. */
'use strict';
const NV = { on: 0, cur: null, sig: null, rc: null, scope: null, base: null, q: 0, qs: null, at: 0 };
const NVQ = '[data-a=lvans],[data-a=dzans],[data-a=pressans]';   // perguntas: a marca vai sozinha para a primeira resposta
const NVS = 'button,a[href],input,select,textarea,summary,[data-a],[data-g]';
const nvRoot = () => document.getElementById('nvs') || document.getElementById('guia') || document.querySelector('.mmo') || document.querySelector('.dzo') || (l => l[l.length - 1])(document.querySelectorAll('#modal .sheet')) || document.getElementById('app');
const nvPage = r => r && r.id === 'app';
function nvOk(e) {
  if (e.disabled || e.type === 'hidden' || e.classList.contains('ov')) return 0;
  const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return 0; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.pointerEvents !== 'none';
}
const nvAll = root => root ? [...root.querySelectorAll(NVS)].filter(nvOk) : [];
const nvSig = e => e.tagName + '#' + e.id + '|' + (Object.keys(e.dataset).length ? JSON.stringify(e.dataset) : e.textContent.slice(0, 40));
const nvSee = r => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
function nvFixed(e) { for (; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return 1; return 0; }
function nvSet(e, still) {
  if (NV.cur && NV.cur !== e) NV.cur.removeAttribute('nvc'); NV.cur = e || null; if (!e) { NV.sig = null; return; }
  e.setAttribute('nvc', ''); const s = nvSig(e); NV.sig = [s, nvAll(NV.scope).filter(x => nvSig(x) === s).indexOf(e)];
  if (!still) e.scrollIntoView({ block: nvFixed(e) && nvPage(NV.scope) ? 'nearest' : 'center', inline: 'center' }); NV.rc = e.getBoundingClientRect();
}
function nvFind(sig) { if (!sig) return null; const l = nvAll(NV.scope).filter(e => nvSig(e) === sig[0]); return l[sig[1]] || l[0] || null; }
function nvDef(root) {   // por onde começar em cada tela
  const g = s => [...root.querySelectorAll(s)].filter(nvOk), q = g(NVQ); if (q.length) return q[0];
  if (nvPage(root)) return g('.act .btn.gold')[0] || g('.btn.gold')[0] || nvAll(root).find(e => nvSee(e.getBoundingClientRect())) || null;
  const on = root.id === 'nvs' && g('.on')[0]; if (on) return on;
  return g('[data-a=lvgo]')[0] || g('.btn.gold,.gold[data-g]')[0] || g('.btn:not(.red):not(.ghost)')[0] || g('.btn')[0] || nvAll(root).find(e => e.dataset.a !== 'close') || nvAll(root)[0] || null;
}
function nvSync() {   // a tela mudou: acha de novo o que estava marcado
  if (!NV.on) return; const root = nvRoot(); if (!root) return;
  if (root !== NV.scope) {
    if (nvPage(NV.scope)) NV.base = NV.sig; NV.scope = root; NV.q = 0; NV.qs = null;
    nvSet((nvPage(root) && nvFind(NV.base)) || nvDef(root), nvPage(root)); NV.q = NV.cur && NV.cur.matches(NVQ) ? 1 : 0; if (NV.q) NV.at = Date.now(); return;
  }
  const c = NV.cur, q = [...root.querySelectorAll(NVQ)].find(nvOk);
  if (q && !(c && c.isConnected && c.matches(NVQ))) { const same = NV.q && nvFind(NV.sig); if (!NV.q) NV.qs = NV.sig; NV.q = 1; if (!same) NV.at = Date.now(); nvSet(same || q); return; }   // um toque dado antes de a pergunta aparecer não responde por engano
  if (!q && NV.q) { NV.q = 0; nvSet(nvFind(NV.qs), 1); return; }
  if (c && c.isConnected && nvOk(c)) { if (!c.hasAttribute('nvc')) c.setAttribute('nvc', ''); return; }
  if (!NV.sig) return; const f = nvFind(NV.sig); if (f) { nvSet(f, 1); return; }
  const r = NV.rc; let b = null, bd = 1e9; if (r && nvPage(root)) nvAll(root).forEach(e => { const k = e.getBoundingClientRect(), d = Math.abs(k.left - r.left) + Math.abs(k.top - r.top); if (d < bd && d < 260 && nvSee(k)) { bd = d; b = e; } });
  nvSet(b || (root.querySelector('#ctl') ? null : nvDef(root)), 1);
}
let _nvT = 0; const nvMo = new MutationObserver(() => { if (!_nvT) _nvT = requestAnimationFrame(() => { _nvT = 0; nvSync(); }); });
function nvOn() {
  if (!NV.on) { NV.on = 1; NV.scope = null; NV.base = null; nvMo.observe(document.body, { childList: true, subtree: true }); }
  const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); nvSync();
}
function nvOff() { if (!NV.on) return; nvSet(null); NV.on = 0; NV.scope = null; nvMo.disconnect(); }
function nvScroll(dy) { let e = NV.cur && NV.cur.isConnected ? NV.cur : NV.scope; for (; e && e !== document.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { const t = e.scrollTop; e.scrollTop += dy; if (e.scrollTop !== t) return 1; } if (nvPage(NV.scope)) { const y = scrollY; scrollBy(0, dy); return scrollY !== y; } return 0; }
const nvGap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1);
function nvMove(d) {   // d: 'l', 'r', 'u' ou 'd'
  const fresh = !NV.on || !NV.cur; nvOn(); if (fresh) { if (!NV.cur) nvSet(nvDef(NV.scope)); return; }
  const c = NV.cur, ver = d === 'u' || d === 'd', s = d === 'd' || d === 'r' ? 1 : -1;
  if (!ver && c.matches('input[type=range],input[type=number]')) { try { s > 0 ? c.stepUp() : c.stepDown(); } catch (e) { return; } ['input', 'change'].forEach(t => c.dispatchEvent(new Event(t, { bubbles: true }))); return; }
  const r = c.getBoundingClientRect(), all = nvAll(NV.scope).filter(e => e !== c), pg = nvPage(NV.scope), fx = pg && nvFixed(c);
  if (!nvSee(r) && !fx) { const v = all.find(e => nvSee(e.getBoundingClientRect()) && !(pg && nvFixed(e))); if (v) { nvSet(v); return; } }   // rolou para longe da marca: recomeça pelo que está à vista
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, L = [];
  for (const e of all) {
    const k = e.getBoundingClientRect(), ex = k.left + k.width / 2, ey = k.top + k.height / 2, dm = s * (ver ? ey - cy : ex - cx); if (dm < 2 || fx && !nvSee(k)) continue;
    const inn = c.contains(e), out = e.contains(c); if (ver && (inn || out)) continue;
    const m = ver ? nvGap(r.top, r.bottom, k.top, k.bottom) : nvGap(r.left, r.right, k.left, k.right), o = ver ? nvGap(r.left, r.right, k.left, k.right) : nvGap(r.top, r.bottom, k.top, k.bottom);
    if (!ver && o > m * 1.5 + 6) continue;
    if (ver && fx && !m && !nvFixed(e)) continue;   // coberto pela barra
    L.push([m + o * 2 + dm * .1 + Math.abs(ver ? ex - cx : ey - cy) * .2 + (out ? 60 : 0), e, k]);
  }
  L.sort((a, b) => a[0] - b[0]); let b = L[0];
  if (pg && !fx && b && nvFixed(b[1])) b = L.find(x => !nvFixed(x[1])) || b;   // o menu fixo só entra quando a página acabou
  if (ver && b) { const far = s > 0 ? b[2].top - innerHeight : -b[2].bottom; if (far > innerHeight * .4 && nvScroll(s * innerHeight * .45)) return; }   // trecho só de leitura no caminho: rola antes de pular
  if (b && !(ver && !fx && pg && nvFixed(b[1]) && nvScroll(s * 200))) nvSet(b[1]); else if (!b && ver) nvScroll(s * 160);
}
function nvClick() {
  if (!NV.on || !NV.cur) { nvOn(); if (!NV.cur) nvSet(nvDef(NV.scope)); return; }
  nvSync(); const c = NV.cur; if (!c || c.matches(NVQ) && Date.now() - NV.at < 350) return;
  if (c.tagName === 'SELECT') { nvPick(c); return; }
  if (c.matches('textarea,input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file])')) { c.focus(); if (c.select) c.select(); return; }
  c.click();
}
function nvPick(sel) {   // lista de opções no lugar da nativa, que o controle não abre
  const o = document.createElement('div'), end = () => { o.remove(); nvSync(); }; o.id = 'nvs'; o.setAttribute('role', 'listbox');
  const b = document.createElement('div'); [...sel.options].forEach((p, i) => { if (p.disabled) return; const x = document.createElement('button'); x.type = 'button'; x.className = 'btn ghost' + (i === sel.selectedIndex ? ' on' : ''); x.dataset.nv = i; x.textContent = p.textContent; b.append(x); });
  o.append(b); o.addEventListener('click', e => { e.stopPropagation(); const x = e.target.closest('[data-nv]'); end(); if (!x) return; sel.selectedIndex = +x.dataset.nv; ['input', 'change'].forEach(t => sel.dispatchEvent(new Event(t, { bubbles: true }))); });
  document.body.append(o); nvSync();
}
// abas (na janela ou na página) e seções do menu
function nvTab(dir, two) {
  const root = nvRoot(), vis = [...root.querySelectorAll(nvPage(root) ? '.tabs,.subs' : '.lvtb,.tabs,.subs')].filter(g => g.children.length > 1 && nvOk(g)), own = NV.on && NV.cur && NV.cur.closest('.lvtb,.tabs,.subs');
  const g = two ? vis[1] : own && vis.includes(own) ? own : vis[0]; if (!g) return false; nvStep([...g.children].filter(nvOk), dir); return true;
}
function nvStep(l, dir) {
  if (!l.length) return; const n = l[(l.findIndex(x => x.classList.contains('on')) + dir + l.length) % l.length], s = nvSig(n); n.click();
  if (NV.on) { nvSync(); const e = nvAll(NV.scope).find(x => nvSig(x) === s); if (e) nvSet(e); }
}
const nvNav = dir => { if (nvPage(nvRoot())) nvStep([...document.querySelectorAll('#app .nav>[data-p]')], dir); };
function nvBack() {
  const a = document.activeElement; if (a && a.matches && a.matches('input,textarea')) { a.blur(); return; }
  const r = nvRoot(); if (r.id === 'nvs') { r.click(); return; } if (r.id === 'guia') { guGo('x'); return; } if (r.classList.contains('mmo')) { mmClose(); return; }
  if (!nvPage(r)) { const v = r.querySelector('[data-a=lvout][data-i="-1"]'); if (v) v.click(); else pcKeyModal('Escape', $('#modal')); return; }
  const v = nvAll(r).find(e => /^\W*Voltar\b/.test(e.textContent) && !e.children.length); if (v) { v.click(); return; }
  const h = r.querySelector('.nav>[data-p]'); if (h && !h.classList.contains('on')) h.click();
}
// ---------- teclado ----------
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || document.getElementById('splash')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, t = e.target, r = nvRoot(), stop = () => { e.preventDefault(); e.stopPropagation(); };
  if (k === 'Tab') { nvOff(); return; }
  if (!r || r.id === 'guia' || r.classList.contains('mmo')) return;   // têm teclas próprias
  if (t.closest && t.closest('input,select,textarea,[contenteditable]')) { if (NV.on && k === 'Enter' && t === NV.cur && t.blur) { t.blur(); stop(); } return; }
  const d = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[k];
  if (d && !e.shiftKey) { stop(); nvMove(d); return; }
  if (e.repeat) { if (r.id === 'nvs') stop(); return; }
  if (k === 'Escape' && r.id === 'nvs') { stop(); nvBack(); return; }
  if (k === 'Backspace') { stop(); nvBack(); return; }
  if (NV.on && NV.cur && (k === 'Enter' || k === ' ' && (NV.q || r.id === 'nvs'))) { stop(); nvClick(); return; }
  if (r.id === 'nvs') { stop(); return; }
  if ((k === 'q' || k === 'e') && nvTab(k === 'q' ? -1 : 1, e.shiftKey)) stop();
}, true);
document.addEventListener('pointerdown', nvOff, true);
// ---------- controle ----------
const PD = { b: [], t: {}, on: 0, raf: 0 };
const PDK = [nvClick, nvBack, () => pdKey('s', 'v'), () => pdKey(' ', ' '), () => nvTab(-1), () => nvTab(1), () => nvNav(-1), () => nvNav(1), () => { if (nvPage(nvRoot())) tcModal('c'); }, () => pdKey(' ', ' '), () => pdKey('', 'k'), () => pdKey('', 'c')];
function pdKey(p, m) {   // mesmo efeito da tecla p (página) ou m (janela)
  const r = nvRoot(); if (r.id === 'nvs' || r.id === 'guia') { if (p === ' ') nvClick(); return; }
  if (r.classList.contains('mmo')) { if (m === ' ') A.mmpp({}); else if (m === 'v') A.mmv({}); else if (m === 'k') A.camera(); return; }
  if (nvPage(r)) { if (p) pcKeyPage(p, {}); } else if (!pcKeyModal(m, $('#modal')) && m === 'c') pcKeyModal('k', $('#modal'));
}
function pdPress(i) {
  const s = document.getElementById('splash'); if (s) { s.click(); return; }
  const r = nvRoot(); if (r && r.classList.contains('mmo') && (i === 4 || i === 5)) { mmClip(MMO.c + (i === 4 ? -1 : 1)); return; }
  if (i < 8 && !NV.on) { if (i === 0) { nvClick(); return; } nvOn(); } if (PDK[i]) PDK[i]();
}
function pdDirs(g) {
  const a = g.axes, hat = (x, y) => [x < -.5 && 'l', x > .5 && 'r', y < -.5 && 'u', y > .5 && 'd'], o = new Set(hat(a[0] || 0, a[1] || 0));
  if (g.mapping === 'standard' || g.buttons.length > 15) [[12, 'u'], [13, 'd'], [14, 'l'], [15, 'r']].forEach(([i, d]) => { if (g.buttons[i] && g.buttons[i].pressed) o.add(d); });
  else if (a.length === 10 && Math.abs(a[9]) <= 1.01) { const q = Math.round((a[9] + 1) * 3.5); if (q < 2 || q === 7) o.add('u'); if (q > 0 && q < 4) o.add('r'); if (q > 2 && q < 6) o.add('d'); if (q > 4) o.add('l'); }   // direcional de controles antigos: um eixo só
  else if (a.length >= 8) hat(a[6], a[7]).forEach(d => o.add(d));
  o.delete(false); return o;
}
function pdList() { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected && g.buttons.length > 3); } catch (e) { return []; } }
function pdTick(now) {
  const L = pdList(); if (!L.length) { PD.raf = 0; PD.on = 0; PD.b = []; PD.t = {}; return; } PD.raf = requestAnimationFrame(pdTick);
  const B = [], D = new Set(); let ry = 0; L.forEach(g => { g.buttons.forEach((b, i) => { if (b.pressed || b.value > .6) B[i] = 1; }); pdDirs(g).forEach(d => D.add(d)); if (g.mapping === 'standard' && Math.abs(g.axes[3] || 0) > .25) ry = g.axes[3]; });
  try {
    for (let i = 0; i < 12; i++) if (B[i] && !PD.b[i]) pdPress(i);
    ['l', 'r', 'u', 'd'].forEach(d => { if (!D.has(d)) { delete PD.t[d]; return; } if (PD.t[d] && now < PD.t[d]) return; const f = !PD.t[d]; PD.t[d] = now + (f ? 380 : 110); if (!document.getElementById('splash') && (f || !(NV.cur && NV.cur.matches(NVQ)))) nvMove(d); });
    if (ry) { nvOn(); nvScroll(ry * 16); }
  } catch (e) { console.error(e); }
  PD.b = B;
}
function pdStart() { if (PD.raf || !pdList().length) return; if (!PD.on) { PD.on = 1; pdList().forEach(g => g.buttons.forEach((b, i) => { if (b.pressed) PD.b[i] = 1; })); if (!document.getElementById('splash')) nwFlash('Controle conectado'); nvOn(); } PD.raf = requestAnimationFrame(pdTick); }
addEventListener('gamepadconnected', pdStart); pdStart();
// ---------- lista de comandos e quadro em Config. ----------
function tcModal(v) {
  v = v || (pdList().length || !PC_FINE.matches ? 'c' : 't'); const md = G && (G.mode || G.av || G.hy), row = L => L.map(([t, k]) => `<div class="kbl"><span>${t}</span><span>${k.map(x => `<kbd>${x}</kbd>`).join('')}</span></div>`).join('');
  const T = [['Mover a marca', ['↑', '↓', '←', '→']], ['Confirmar o que está marcado', ['Enter']], ['Jogar, continuar, pausar a partida', ['Espaço']], ['Voltar ou fechar', ['Esc', 'Backspace']], ['Aba anterior ou próxima', ['Q', 'E']], ['Segunda linha de abas', ['Shift', 'Q', 'E']], ['Seções do menu', [md ? '1 a 5' : '1 a 6']], ['Simular sem assistir', ['S']]]
    .concat(md ? [] : [['Escalação', ['L']], ['Mercado', ['M']]], [['Buscar', ['/']], ['Partida: responder ao lance', ['1 a 6']], ['Partida: chutar no canto marcado', ['Espaço']], ['Partida: velocidade', ['V']], ['Partida: câmera', ['K']], ['Partida: mostrar o campo', ['C']], ['Partida: pular para o fim', ['P']], ['Salvar', ['Ctrl', 'S']], ['Tela cheia', ['F']], ['Esta lista', ['?']]]);
  const P = [['Mover a marca', ['Direcional', 'Analógico esquerdo']], ['Confirmar, chutar', ['A', '✕']], ['Voltar ou fechar', ['B', '○']], ['Jogar, continuar, pausar a partida', ['Y', '△', 'Start']], ['Simular; na partida, velocidade', ['X', '□']], ['Aba anterior ou próxima', ['LB', 'RB']], ['Seções do menu', ['LT', 'RT']], ['Rolar a tela', ['Analógico direito']], ['Partida: câmera', ['L3']], ['Partida: mostrar o campo', ['R3']], ['Esta lista', ['Select']]];
  openModal(`${X()}<h3>Teclado e controle</h3><div class="subs" style="padding:0 0 10px"><div class="chip ${v === 't' ? 'on' : ''}" data-a="pckeys" data-v="t">Teclado</div><div class="chip ${v === 'c' ? 'on' : ''}" data-a="pckeys" data-v="c">Controle</div></div>`
    + (v === 'c' ? `<div class="mu" style="font-size:13px;margin-bottom:8px">Ligue o controle por Bluetooth ou cabo e aperte qualquer botão. Os nomes são do Xbox e do PlayStation.</div>` : '') + row(v === 'c' ? P : T)
    + (v === 'c' ? '<div class="mu" style="font-size:13px;margin-top:10px">No chute, marque o canto e confirme quando a barra passar pelo verde.</div>' : ''));
}
Object.assign(A, { pckeys(d) { tcModal(d && d.v); } });
const tcPanel = () => panel('Teclado e controle', '', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">O jogo inteiro funciona por teclado e por controle, inclusive os lances da partida.</div><button class="btn sm" data-a="pckeys">Ver comandos</button></div>`);
document.head.insertAdjacentHTML('beforeend', `<style>
[nvc]{outline:3px solid var(--tx)!important;outline-offset:2px!important}
:is(tr,.rowb,.tab,.chip,.nav>div,.lvtb button,.ljg button,#ctl *,.lvo button)[nvc]{outline-offset:-3px!important}.ljg button[nvc]{outline-color:#ffd21f!important;background:rgba(255,210,31,.28)}.btn[nvc]{outline-color:#fff!important;box-shadow:0 0 0 2px #10151c,inset 0 0 0 5px #10151c!important;outline-offset:-3px!important}
.dzo [nvc],.mmo [nvc]{outline-color:#fff!important}
#nvs{position:fixed;inset:0;z-index:500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,8,12,.7)}#nvs>div{display:flex;flex-direction:column;gap:6px;width:100%;max-width:380px;max-height:80vh;overflow-y:auto;padding:12px;border-radius:12px;background:var(--s1)}#nvs .btn{flex:0 0 auto;width:100%;text-align:left}#nvs .btn.on{color:var(--ac)}
</style>`);

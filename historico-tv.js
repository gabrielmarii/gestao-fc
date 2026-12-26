// Anos Históricos: a partida ao vivo com cara de transmissão de TV do fim dos anos 90. Só visual: veste o placar (alFam, em aovivo.js, pede as cores aqui)
// e põe por cima do campo as linhas do tubo, o aviso de ao vivo e os letreiros. Nenhuma emissora é imitada. Liga e desliga em Config. da temporada.
const HYTV = 'gestaofc_hist_tv', hyTvOk = () => { try { return localStorage.getItem(HYTV) !== '0'; } catch (e) { return true; } };
const hyTv = () => !!(typeof G !== 'undefined' && G && G.hy && hyTvOk());
AL_L.tv = ['Archivo', 900, 100, 15, 44, 1];
function hyTvF(k) {   // cores do placar a partir das cores do campeonato
  const C = hyR().comps[String(k).replace(/^hy\d{4}/, '')], c = C ? C.c : ['#1239A8'], a = c.find(x => { const l = _clum(x); return l > .02 && l < .32; }) || '#1239A8', h = _hsl(a), S = Math.min(.85, h[1]), m = l => _hex(h[0], S, l);
  return { l: 'tv', bg: `linear-gradient(180deg,${m(.42)},${m(.2)} 52%,${m(.12)} 53%,${m(.26)})`, s: `linear-gradient(180deg,${m(.5)},${m(.24)} 48%,${m(.14)} 50%,${m(.2)})`, ac: '#FFE100', ak: '#10131c', p: [`linear-gradient(180deg,${m(.3)},${m(.08)} 50%,#05070d 51%,${m(.16)})`, '#FFE100'], r: '3px', g: ['v12', '#1f7a38', '#278a42'], b: [m(.16), '#fff'], c: 'sq' };
}
const hyTvEsc = s => nwe(String(s));
function hyTvDress(s, o) {   // depois de alSkin: camada por cima do campo
  const w = s.querySelector('#pchw'), cv = w && w.querySelector('canvas'); s.classList.add('tv90'); if (!cv) return; const e = document.createElement('div'); e.className = 'tvo'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i class="tvs"></i><b class="tva">AO VIVO</b><div class="tvl" hidden><b></b><span></span></div>'; w.append(e);
  const l = e.querySelector('.tvl'), at = () => { e.style.left = cv.offsetLeft + 'px'; e.style.top = cv.offsetTop + 'px'; e.style.width = cv.offsetWidth + 'px'; e.style.height = cv.offsetHeight + 'px'; }; let tm = 0;
  const say = (a, b, ms, cl) => { clearTimeout(tm); at(); l.hidden = true; l.className = 'tvl ' + (cl || ''); l.innerHTML = `<b>${hyTvEsc(a)}</b><span>${hyTvEsc(b)}</span>`; void l.offsetWidth; l.hidden = false; tm = setTimeout(() => { l.hidden = true; }, ms); };
  const v = q => { const x = s.querySelector(q); return x ? x.textContent.trim() : ''; }, nm = i => o.T[i].n, pl = () => `${o.T[0].s} ${v('#sh') || 0} x ${v('#sa') || 0} ${o.T[1].s}`; let sc = [0, 0], mn = '';
  const goal = i => { const m0 = mn; setTimeout(() => { if (!e.isConnected || e.classList.contains('end')) return; const g = [...s.querySelectorAll('#evs>div')].slice(0, 8).map(x => /GOL!\s*(.+?)\s*\(/.exec(x.textContent)).find(Boolean); say('GOL', (g ? g[1] + ' • ' : '') + nm(i) + (m0 ? ' • ' + m0 : ''), 5200, 'g'); }, cv.offsetWidth && !noMotion() ? 2300 : 140); };   // o campo mostra o próprio GOL! primeiro
  const look = () => {
    if (!s.isConnected || !e.isConnected) { ob.disconnect(); clearTimeout(tm); return; }
    const n = [+v('#sh') || 0, +v('#sa') || 0], m = v('#mn'); if (/fim/i.test(m)) { } else if (n[0] > sc[0]) goal(0); else if (n[1] > sc[1]) goal(1); sc = n;
    if (m !== mn) { if (/^45/.test(m)) say('INTERVALO', pl(), 6000); else if (/^46/.test(m)) say('2º TEMPO', pl(), 3500); else if (/fim|^90/i.test(m) && !/fim|^90/i.test(mn)) { say('FIM DE JOGO', pl(), 9000); e.classList.add('end'); } mn = m; }
  };
  const ob = new MutationObserver(look), h = s.querySelector('.scoreb'); if (h) ob.observe(h, { childList: true, characterData: true, subtree: true });
  requestAnimationFrame(at); if (window.ResizeObserver) { const r = new ResizeObserver(() => { if (e.isConnected) at(); else r.disconnect(); }); r.observe(cv); }
  setTimeout(() => { if (e.isConnected) say(String(o.comp || ''), o.T.map(t => t.n).join(' x ') + (o.ven ? ' • ' + o.ven : ''), 4800); }, 350);
}
const hyTvSet = () => panel('Imagem de TV da época', '📺', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">Na partida ao vivo, placar e letreiros no estilo das transmissões de ${G.hy.y}. Desligado, volta o visual de hoje.</div><button class="btn sm ${hyTvOk() ? 'gold' : 'ghost'}" data-a="hytvs">${hyTvOk() ? 'Ligado' : 'Desligado'}</button></div>`);
Object.assign(A, { hytvs() { try { localStorage.setItem(HYTV, hyTvOk() ? '0' : '1'); } catch (e) { } render(); } });
{ const s = document.createElement('style'); s.textContent = `.tv90 .alt{border-top:1px solid #fff8;border-bottom:2px solid #0009;text-shadow:1px 1px 0 #000}.sheet.live.tv90 .alt b{font-style:italic;color:#FFE100;text-shadow:1px 1px 0 #000,2px 2px 0 #000a;letter-spacing:.01em}.tv90 .alt span{font-weight:600}
.sheet.live.tv90 .scoreb{gap:4px}.sheet.live.tv90 .scoreb .tn{font-size:13px;font-stretch:78%;font-style:italic;color:#fff;text-shadow:1px 1px 0 #000,2px 2px 0 #000b}.sheet.live.tv90.al .scoreb .sc{border:2px solid;border-color:#fff9 #0007 #0009 #fff6;border-radius:2px;font-style:italic;text-shadow:2px 2px 0 #000;box-shadow:0 3px 0 #0006}.sheet.live.tv90 #mn{border-radius:2px;background:#10131c;color:#FFE100;border:1px solid;border-color:#fff7 #000 #000 #fff5}
.tv90 .pchw{position:relative}.tvo{position:absolute;pointer-events:none;overflow:hidden;border-radius:12px;box-shadow:inset 0 0 26px #000a}.tvs{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#0000 0 2px,#0002 2px 3px),radial-gradient(120% 120% at 50% 50%,#0000 62%,#0007)}
.tva{position:absolute;right:6px;bottom:4px;font:italic 900 10px/1 'Archivo',sans-serif;letter-spacing:.04em;color:#fff;background:linear-gradient(180deg,#ff5a4d,#b30d0d 52%,#8a0404);border:1px solid;border-color:#fff9 #0008 #000a #fff5;padding:3px 6px;text-shadow:1px 1px 0 #0009}.tvo.end .tva{display:none}
.tvl{position:absolute;left:5%;bottom:9%;max-width:88%;filter:drop-shadow(2px 3px 0 #0007);animation:tvin .42s cubic-bezier(.2,.8,.3,1)}.tvl[hidden]{display:none}.tvl b{display:inline-block;font:italic 900 15px/1 'Archivo',sans-serif;font-stretch:112%;color:#FFE100;text-transform:uppercase;text-shadow:1px 1px 0 #000,2px 2px 0 #000a;background:var(--asb);border:1px solid;border-color:#fffb #0008 #0000 #fff7;padding:5px 14px 5px 10px;clip-path:polygon(0 0,calc(100% - 9px) 0,100% 100%,0 100%)}
.tvl span{display:block;font:italic 800 13px/1.2 'Archivo',sans-serif;color:#10131c;background:linear-gradient(180deg,#fff,#d4d9e4 50%,#b4bccc 52%,#dfe4ee);border:1px solid;border-color:#fff #0006 #0009 #fff;padding:5px 12px 6px 10px}.tvl.g b{font-size:24px;padding:4px 20px 4px 12px}@keyframes tvin{from{transform:translateX(-108%)}to{transform:none}}
@media(min-width:900px){.sheet.live.tv90 .scoreb .tn{font-size:20px;font-stretch:105%}.tvl b{font-size:20px}.tvl span{font-size:16px}.tvl.g b{font-size:34px}.tva{font-size:12px}}@media(prefers-reduced-motion:reduce){.tvl{animation:none}}`; document.head.appendChild(s); }

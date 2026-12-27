/* Gestão FC: guia de primeiros passos. Na primeira carreira criada no aparelho, mostra em quatro passos onde escalar, contratar e jogar, sobre as telas de verdade.
   Aparece sozinho uma vez só (GUK no localStorage) e só para quem não tem outro save; Config. › Como jogar mostra de novo.
   O quadro fica fora de #app e de #modal, para sobreviver aos redesenhos. Não muda nada no save. Vale na carreira e no modo livre; o online e os outros modos têm telas próprias. */
'use strict';
const GUK = 'gestaofc_guia', GU = { i: -1, want: 0, el: null, back: null };
// p: seção do menu, s: item da seção, q: o que fica iluminado, t: título, x: explicação
const GUS = [
  { p: 'home', q: '.hd .board', t: 'Fique de olho aqui', x: 'Diretoria e torcida reagem aos resultados. Se a confiança da diretoria cair demais, você pode ser demitido. Ao lado está o dinheiro para contratar.' },
  { p: 'squad', s: 'lineup', q: '[data-a="auto"]', up: 1, t: 'Escale o time', x: 'Em <b>Elenco › Escalação</b>, escolha a formação ou toque em <b>Automático</b> para o jogo escalar por você. Para trocar alguém, toque na posição dele na lista.' },
  { p: 'squad', s: 'market', q: '#mkl tr:nth-child(2)', t: 'Contrate reforços', x: 'Em <b>Elenco › Mercado</b>, toque em um jogador para ver o preço e fazer a proposta. Sem ideia de quem comprar? O <b>Assistente</b>, ao lado do Mercado, sugere nomes que cabem na verba.' },
  { p: 'home', q: '.act', t: 'Entre em campo', x: 'Este botão leva sempre ao próximo jogo. Durante a partida, você faz substituições, muda a tática e decide os lances importantes.' }
];
const guSeen = v => { try { if (v) localStorage.setItem(GUK, '1'); return !!localStorage.getItem(GUK); } catch (e) { return true; } };   // sem armazenamento, não insiste
const guOk = () => !!(G && !G.mode && !G.av && !G.hy && !G.on && !G.fired);

function guOpen() {   // convite
  guSeen(1); GU.want = 0; GU.back = Object.assign({}, ui(), { sub: Object.assign({}, ui().sub) }); GU.i = 0;
  const e = GU.el = document.createElement('div'); e.id = 'guia'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-labelledby', 'gut');
  e.addEventListener('click', v => { v.stopPropagation(); const b = v.target.closest('[data-g]'); if (b) guGo(b.dataset.g); });
  document.body.append(e); guDraw();
}
function guGo(k) {
  if (k === 'x') return guEnd();
  GU.i += k === 'b' ? -1 : 1; if (GU.i > GUS.length) return guEnd();
  const s = GUS[GU.i - 1]; if (s) { const u = ui(); u.page = s.p; if (s.p === 'home') u.tab = 'next'; if (s.s) { u.sub.squad = s.s; u.sub.mkv = 'pl'; } render(); window.scrollTo(0, 0); guStill(); }
  guDraw();
}
// a entrada da tela (movimento.js) desloca os quadros por instantes: termina já, para a luz cair no lugar certo
function guStill() { try { document.getAnimations().forEach(a => { const t = a.effect && a.effect.target; if (t && t.closest('#app') && a.effect.getComputedTiming().endTime < 5000) a.finish(); }); } catch (e) { } }
function guEnd() {
  if (!GU.el) return; GU.el.remove(); GU.el = null; GU.i = -1;
  if (G && GU.back) { const u = ui(), b = GU.back; u.page = b.page; u.tab = b.tab; u.sub = b.sub; render(); window.scrollTo(0, 0); } GU.back = null;
}
function guTarget() { const s = GUS[GU.i - 1]; let t = s && document.querySelector('#app ' + s.q); if (t && s.up) t = t.parentElement; return t; }
function guDraw() {
  const e = GU.el, n = GUS.length, i = GU.i, s = GUS[i - 1];
  e.className = s ? '' : 'gu0';
  e.innerHTML = EI(`<div class="guh"></div><div class="guc">` + (s
    ? `<div class="gud" aria-label="Passo ${i} de ${n}">${GUS.map((_, j) => `<i class="${j < i ? 'on' : ''}"></i>`).join('')}</div><h3 id="gut">${s.t}</h3><p>${s.x}</p><div class="gub"><button class="btn ghost" data-g="b">Voltar</button><button class="btn gold" data-g="n">${i === n ? 'Começar' : 'Próximo'}</button>${i < n ? '<button class="gux" data-g="x">Pular guia</button>' : ''}</div>`
    : `<h3 id="gut">Primeira vez por aqui?</h3><p>Veja em ${n} passos como escalar o time, contratar e jogar. Leva menos de um minuto.</p><div class="gub"><button class="btn ghost" data-g="x">Já sei jogar</button><button class="btn gold" data-g="n">Mostrar</button></div><small>Dá para rever quando quiser em Config. › Como jogar.</small>`) + '</div>');
  guPlace(1); e.querySelector('.gold').focus({ preventScroll: true });
}
function guPlace(first) {   // ilumina o alvo e põe o quadro do lado que sobra
  if (!GU.el) return; const h = GU.el.querySelector('.guh'), c = GU.el.querySelector('.guc'), t = guTarget(); c.style.cssText = ''; h.style.display = t ? '' : 'none';
  if (!t) { GU.el.classList.add('gu0'); return; }
  if (first && !t.closest('.act')) t.scrollIntoView({ block: 'center' });
  if (first && innerHeight < 500 && !t.closest('.act')) scrollBy(0, t.getBoundingClientRect().top - 62);   // celular deitado: o alvo sobe até o menu e o quadro cabe embaixo
  const r = t.getBoundingClientRect(), H = innerHeight, W = innerWidth, m = 6, k = c.getBoundingClientRect(), dn = H - r.bottom - m, up = r.top - m;
  h.style.cssText = `left:${Math.max(2, r.left - m)}px;top:${Math.max(2, r.top - m)}px;width:${Math.min(W - 4, r.width + 2 * m)}px;height:${r.height + 2 * m}px`;
  const y = dn >= k.height + 24 ? r.bottom + m + 12 : up >= k.height + 24 ? r.top - m - 12 - k.height : dn > up ? H - k.height - 8 : 8;
  c.style.top = Math.max(8, y) + 'px'; c.style.left = Math.max(8, Math.min(W - k.width - 8, r.left + r.width / 2 - k.width / 2)) + 'px';
}
addEventListener('resize', () => guPlace(1));
addEventListener('keydown', e => {   // com o guia aberto, os atalhos do jogo ficam parados
  if (!GU.el) return; if (e.key !== 'Tab') e.stopPropagation();
  if (e.key === 'Escape') guGo('x'); else if (e.key === 'ArrowRight') guGo('n'); else if (e.key === 'ArrowLeft' && GU.i > 1) guGo('b');
  else if (e.key === 'Tab') { const l = [...GU.el.querySelectorAll('button')], j = l.indexOf(document.activeElement); e.preventDefault(); l[(j + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); }
}, true);

const guPanel = () => guOk() ? panel('Como jogar', '❔', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">Guia rápido, em ${GUS.length} passos: escalar o time, contratar e entrar em campo.</div><button class="btn sm gold" data-a="guia">Ver o guia</button></div>`) : '';
Object.assign(A, { guia() { if (!GU.el) guOpen(); } });
{
  const r0 = render, s0 = A.start;
  A.start = function () {   // só na primeira carreira do aparelho
    let old = guSeen(); for (let n = 1; n <= NSLOT && !old; n++) old = !!saveRaw(n);
    const g = G, x = s0.apply(this, arguments); if (G && G !== g && !old) GU.want = 1; guTry(); return x;
  };
  render = function () { const x = r0.apply(this, arguments); if (GU.want) guTry(); else if (GU.el) guPlace(); return x; };
}
function guTry() {   // espera as janelas do começo (montar o elenco) fecharem
  if (!GU.want || GU.el) return; if (!G) { GU.want = 0; return; }
  setTimeout(() => { if (GU.want && !GU.el && guOk() && ui().page === 'home' && !document.querySelector('#modal .ov') && !queue.length) guOpen(); }, 500);
}

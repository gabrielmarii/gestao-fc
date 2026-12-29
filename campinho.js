/* Gestão FC: escalar o time pelo campinho (Elenco › Escalação).
   Cada titular aparece na posição dele, com o rosto de rostos.js, e os reservas ficam numa fila logo abaixo. Para trocar: tocar em um jogador e depois em outro
   (titular com titular ou com reserva) ou arrastar um até o outro; no celular o arrasto começa segurando o dedo, para não atrapalhar a rolagem da página.
   A troca em si é a mesma da lista (A.setslot), então a escalação automática, o online e os outros modos seguem as regras de sempre.
   CPS.s = jogador escolhido (id), só da tela. A opção Campinho ou Lista fica no aparelho (localStorage gestaofc_campinho). */
'use strict';
const CNKEY = 'gestaofc_campinho', CPS = { s: null, msg: '' };
const cnOn = () => { try { return localStorage.getItem(CNKEY) !== '0'; } catch (e) { return true; } };
const cnTabs = () => `<div class="cnvw">${[['1', '⚽ Campinho'], ['0', '📋 Lista']].map(([v, l]) => `<div class="chip ${cnOn() === (v === '1') ? 'on' : ''}" data-a="cnset" data-v="${v}">${l}</div>`).join('')}</div>`;
// altura de cada peça no campo (0 em cima, no ataque): a linha dela, com volante um pouco atrás e pontas e laterais um pouco à frente
const CN_DY = { VL: 5, LD: -3, LE: -3, AD: 3, AE: 3, MD: -2, ME: -2 };
function cnSpots(form) {   // [vaga, x%, y%] de cada peça
  const S = jgSlots(form, 11), L = form.split('-').map(Number), out = [[S[0][1], 50, 90]]; let k = 1;
  L.forEach((n, r) => { const y = 71 - r * (60 / (L.length - 1)), w = n === 1 ? 0 : n === 2 ? 34 : n === 3 ? 60 : n === 4 ? 76 : 80;
    for (let j = 0; j < n; j++, k++) out.push([S[k][1], 50 + (n === 1 ? 0 : (j / (n - 1) - .5) * w), y + (n > 2 ? CN_DY[S[k][0]] || 0 : 0)]); });
  return out;
}
const cnOut = p => p.inj || p.susp;
const cnFem = () => { try { return !!(G.av && G.lx && lxC().fe); } catch (e) { return false; } };   // ligas femininas de "Jogar um campeonato"
const cnFace = p => ftFace(p, 42, cnFem());   // foto ou desenho (fotos.js)
function cnField() {
  const t = me(), slots = FORMS[t.form], lu = getLineup(t), s = CPS.s != null && t.squad.includes(CPS.s) ? P(CPS.s) : null; if (!s) CPS.s = null;
  const si = s ? lu.indexOf(s.id) : -1, val = p => p.ovr * (si >= 0 ? fit(p.pos, slots[si]) : 1), cl = p => s ? (p.id === s.id ? ' on' : ' tg') : '';
  const fld = cnSpots(t.form).map(([i, x, y]) => { const p = P(lu[i]), sl = slots[i], f = fit(p.pos, sl);
    return `<div class="cnp${cl(p)}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" data-a="cnpick" data-i="${i}" data-id="${p.id}" data-dp="${p.id}"${pcDrag()} title="${nwe(p.name)}"><div class="cnf">${cnFace(p)}${ov(p.ovr * f)}</div><b>${eaPin(p)}${nwe(jgNm(p.name))}</b><small class="${f >= 1 ? '' : f >= .85 ? 'mei' : 'fora'}">${sl}${f < 1 ? ' (' + p.pos + ')' : ''}</small>${fgBadge(p)}</div>`; }).join('');
  const bench = t.squad.map(P).filter(p => !lu.includes(p.id)).sort((a, b) => !!cnOut(a) - !!cnOut(b) || val(b) - val(a));
  const bn = bench.map(p => `<div class="cnp bn${cl(p)}${cnOut(p) ? ' off' : ''}" data-a="cnpick" data-id="${p.id}" data-dp="${p.id}"${cnOut(p) ? '' : pcDrag()} title="${nwe(p.name)}"><div class="cnf">${cnFace(p)}${ov(val(p))}</div><b>${eaPin(p)}${nwe(jgNm(p.name))}</b><small>${p.inj ? '🏥 ' + p.inj + 's' : p.susp ? '🟥 susp' : p.pos}</small>${fgBadge(p)}</div>`).join('');
  const tip = CPS.msg ? `<span>${CPS.msg}</span>` : s ? `<span><b>${nwe(s.name)}</b> (${s.pos}): toque em quem vai trocar com ele.</span><button class="btn sm ghost" data-a="player" data-id="${s.id}">Ficha</button><button class="btn sm ghost" data-a="cnclear">Cancelar</button>`
    : '<span>Toque em um jogador e depois em outro para trocar os dois, ou segure e arraste.</span>';
  return `<div id="cnf"><div class="cnh">${tip}</div><div class="cng"><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i>${fld}</div><div class="lab">Reservas${si >= 0 ? ' <small class="mu">(força na vaga de ' + POSN[slots[si]].toLowerCase() + ')</small>' : ''}</div><div class="cnb">${bn}</div></div>`;
}
function cnDraw() { const e = document.getElementById('cnf'); if (!e) return; const b = e.querySelector('.cnb'), x = b ? b.scrollLeft : 0, k = CPS.k === CPS.s; e.outerHTML = EI(cnField()); CPS.k = CPS.s; const n = document.querySelector('#cnf .cnb'); if (n && k) n.scrollLeft = x; }
// troca dois jogadores do elenco: pelo menos um deles tem de ser titular
function cnSwap(a, b) {
  const lu = getLineup(me()); let i = lu.indexOf(a), id = b; if (i < 0) { i = lu.indexOf(b); id = a; }
  CPS.s = null; CPS.msg = ''; if (i < 0 || a === b) { cnDraw(); return; }
  const p = P(id); if (cnOut(p)) { CPS.msg = `<b>${nwe(p.name)}</b> está ${p.inj ? 'machucado' : 'suspenso'} e não pode jogar.`; cnDraw(); return; }
  A.setslot({ i, id });
}
Object.assign(A, {
  cnset(d) { try { localStorage.setItem(CNKEY, d.v); } catch (e) { } CPS.s = null; CPS.msg = ''; render(); },
  cnclear() { CPS.s = null; CPS.msg = ''; cnDraw(); },
  cnpick(d) {
    if (CPS.dr) return; const id = +d.id, s = CPS.s, lu = getLineup(me()), p = P(id); CPS.msg = '';
    if (s === id) { CPS.s = null; cnDraw(); return; }
    if (s != null && (lu.includes(s) || lu.includes(id))) { cnSwap(s, id); return; }
    if (cnOut(p)) { CPS.s = null; CPS.msg = `<b>${nwe(p.name)}</b> está ${p.inj ? 'machucado' : 'suspenso'} e não pode jogar.`; } else CPS.s = id;
    cnDraw();
  }
});
// arrastar no computador: usa o arrasto da lista (index.html), que guarda o jogador em _dp
const cnAt = e => e.target.closest ? e.target.closest('.cnp') : null;
document.addEventListener('dragover', e => { const r = _dp && cnAt(e); if (r && r.dataset.dp !== _dp) { e.preventDefault(); r.classList.add('dgo'); } });
document.addEventListener('drop', e => { const r = _dp && cnAt(e); if (!r) return; e.preventDefault(); const id = +_dp; _dp = null; cnSwap(id, +r.dataset.dp); });
// arrastar no celular: segurar 220 ms pega o jogador; antes disso, mover o dedo é rolagem normal
let _cnT = 0, _cnD = null;
const cnEnd = () => { clearTimeout(_cnT); if (!_cnD) return; _cnD.g.remove(); _cnD.el.classList.remove('dgs'); document.querySelectorAll('.cnp.dgo').forEach(o => o.classList.remove('dgo')); _cnD = null; CPS.dr = 1; setTimeout(() => { CPS.dr = 0; }, 60); };
const cnMove = (x, y) => { const D = _cnD; D.g.style.transform = `translate(${x - 36}px,${y - 62}px)`; const o = document.elementFromPoint(x, y), r = o && o.closest('.cnp'); if (r === D.on) return; if (D.on) D.on.classList.remove('dgo'); D.on = r && r !== D.el ? r : null; if (D.on) D.on.classList.add('dgo'); };
document.addEventListener('touchstart', e => {
  cnEnd(); const el = cnAt(e); if (!el || e.touches.length > 1 || el.classList.contains('off')) return; const p = e.touches[0], x = p.clientX, y = p.clientY;
  _cnT = setTimeout(() => { if (!el.isConnected) return; const g = el.cloneNode(true); g.className = 'cnp cngh'; g.removeAttribute('style'); document.body.appendChild(g); el.classList.add('dgs'); _cnD = { el, g, on: null }; cnMove(x, y); try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) { } }, 220);
  _cnD = null; CPS.p0 = [x, y];
}, { passive: true });
document.addEventListener('touchmove', e => {
  const p = e.touches[0]; if (_cnD) { if (e.cancelable) e.preventDefault(); cnMove(p.clientX, p.clientY); } else if (CPS.p0 && Math.hypot(p.clientX - CPS.p0[0], p.clientY - CPS.p0[1]) > 8) clearTimeout(_cnT);
}, { passive: false });
document.addEventListener('touchend', e => { const D = _cnD; cnEnd(); if (!D) return; if (e.cancelable) e.preventDefault(); if (D.on && D.on.isConnected) cnSwap(+D.el.dataset.dp, +D.on.dataset.dp); }, { passive: false });
document.addEventListener('touchcancel', cnEnd);
document.addEventListener('contextmenu', e => { if (_cnD || (cnAt(e) && !PC_FINE.matches)) e.preventDefault(); });

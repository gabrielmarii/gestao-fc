/* Gestão FC: finais e mata-matas com clima de decisão.
   Entrada em campo, visual próprio da partida, situação da vaga ao vivo, disputa de pênaltis jogável, comemoração, eliminação e som.
   Usado por liveCoach, liveMatch e xLive (index.html) e pelo confronto online (temporada.js). Aqui só há tela e som: a única coisa que
   muda o resultado é a disputa de pênaltis, que entra no dia por LVP.pks (ver shootout e natGame). */
'use strict';
const DZKEY = 'gestaofc_som';
const dzSnd = () => { try { return localStorage.getItem(DZKEY) !== '0'; } catch (e) { return true; } };
let DZO = null;   // o que está por cima da partida: { end() encerra na hora, ans(i) escolha do pênalti }

// ===================== que jogo é este? =====================
const DZ_FIN = /(^|[•:(]\s*)(grande )?final\b/i, DZ_KO = /final|oitavas|quartas|\d+[ªa] fase|mata-mata|playoff|repescagem|recopa|\bida\b|\bvolta\b|dezesseis|trinta/i, DZ_NO = /rodada|grupo|fase de liga|pontos/i;
function dzMake(o) {   // o: { T: [mandante, visitante], my, rd, comp, one, ko, fin, venue, pub, ck, ns, nx, ch }. Devolve null se for jogo comum
  const rd = String(o.rd || ''), liga = /DECISIVA/.test(o.fin || ''), koL = DZ_KO.test(rd) && !DZ_NO.test(rd);
  if (!liga && !o.ko && !o.one && !koL) return null;
  const leg = liga ? 0 : o.ko ? 2 : /\bida\b/i.test(rd) ? 1 : 0, fin = !liga && (/FINAL/.test(o.fin || '') || (o.ko && o.ko.f) || DZ_FIN.test(rd) || /\bouro\b/i.test(rd)), p3 = /bronze|3º lugar/i.test(rd);
  const ph = liga ? 'Rodada decisiva' : rd.replace(/\s*[•-]?\s*\(?\b(jogo de )?(ida|volta)\b\)?\s*•?\s*/i, ' ').replace(/ • .*$/, '').trim() || (fin ? 'Final' : 'Mata-mata');
  return Object.assign({ k: liga ? 'liga' : fin ? 'fin' : 'ko', p3, leg, ph, kit: pchKits(o.T[0], o.T[1]) }, o);
}
const dzLeg = d => d.leg === 1 ? ' • Jogo de ida' : d.leg === 2 ? ' • Jogo de volta' : '';
const dzClub = t => ({ id: t.id, n: t.name, s: t.short, c1: t.c1, c2: t.c2, cr: z => crest(t, z) });
function dzStake(d) {   // o que está em jogo, do ponto de vista do seu time
  if (d.k === 'liga') return 'Última rodada: a taça sai hoje.';
  if (d.leg === 1) return d.k === 'fin' ? 'Primeiro jogo da final. A taça sai na volta.' : 'Jogo de ida. A vaga sai na volta.';
  if (d.hi && d.leg !== 1) { const v = d.leg === 2 ? d.ko.l[0] - d.ko.l[1] : 0; if (!v) return d.my === 0 ? 'Seu time joga pelo empate: fez a melhor campanha.' : 'Só a vitória serve: o empate classifica o adversário, dono da melhor campanha.'; }
  if (d.leg === 2) { const v = d.ko.l[d.my] - d.ko.l[1 - d.my], s = (d.hi && d.my === 0 ? v === -1 ? 'Basta vencer: o empate no agregado classifica o seu time.' : jkDif(v + 1) : jkDif(v)) + (d.ko.x ? ' Gols fora de casa desempatam.' : ''); return d.k === 'fin' ? s.replace('para passar direto', 'para ser campeão no tempo normal').replace('Seu time passa', 'Seu time é campeão').replace('quem vencer passa', 'quem vencer leva a taça').replace('joga pelo empate', 'é campeão com um empate') : s; }
  if (d.p3) return 'Jogo único: quem vencer sobe ao pódio.';
  return d.k === 'fin' ? 'Jogo único: quem vencer leva a taça.' : 'Jogo único: quem perder está fora.' + (d.nx ? ' Quem passar vai para: ' + d.nx + '.' : '');
}
// quem leva com este placar: 0 mandante, 1 visitante, -1 pênaltis, null se a decisão não sai hoje
function dzWho(d, sc) {
  if (d.k === 'liga' || d.leg === 1) return null;
  const a = d.leg === 2 ? [d.ko.l[0] + sc[0], d.ko.l[1] + sc[1]] : sc;
  if (a[0] !== a[1]) return a[0] > a[1] ? 0 : 1;
  return d.leg === 2 && d.ko.x && sc[1] !== d.ko.l[0] ? (sc[1] > d.ko.l[0] ? 1 : 0) : d.hi ? 0 : -1;
}
function dzNow(d, sc) {   // linha da vaga embaixo do placar
  const w = dzWho(d, sc), df = sc[0] - sc[1];
  if (d.k === 'liga') return 'A taça está em jogo';
  if (d.leg === 1) return df ? `${d.T[df > 0 ? 0 : 1].n} leva ${Math.abs(df)} gol${Math.abs(df) > 1 ? 's' : ''} de vantagem para a volta` : 'Tudo aberto para o jogo de volta';
  return w < 0 ? 'Assim a decisão vai para os pênaltis' : `Assim ${d.T[w].n} ${d.k === 'fin' ? 'fica com a taça' : d.p3 ? 'fica em 3º lugar' : 'fica com a vaga'}`;
}

// ===================== visual da partida =====================
const dzMute = () => `<button class="dzm" data-a="dzmute" aria-label="${dzSnd() ? 'Desligar o som' : 'Ligar o som'}" title="Som da decisão">${dzSnd() ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'}</button>`;
const dzBan = d => `<div class="dzb"><span>${d.k === 'fin' ? jkIco('fin', 16) : d.k === 'ko' ? jkIco('ko', 16) : jkIco('big', 16)}${nwe(d.ph)}${dzLeg(d)}</span></div>`;
const dzBar = d => d.leg === 2 ? '' : `<div class="lvag" id="dzst">${dzNow(d, [0, 0])}</div>`;
function dzSkin(d) { const s = $('#sheet'); if (!s) return; s.classList.add('dz', 'dz-' + d.k); s.insertAdjacentHTML('beforeend', '<div class="dzv" aria-hidden="true"></div>' + dzMute()); DZS.on(); }
function dzUp(d, sc, goal) {   // placar mudou: refaz a linha da vaga e avisa a consequência
  const e = $('#dzst'), h = dzNow(d, sc); if (e && e.textContent !== h) e.textContent = h;
  if (goal == null) return; const p = e || $('#lvag'), w = dzWho(d, sc), s = $('#sheet');
  if (p && p.animate && !noMotion()) p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: .25 }, { transform: 'scale(1)' }], { duration: 900 });
  if (s) { s.style.setProperty('--dzc', d.kit[goal][0]); s.classList.remove('dzgol'); void s.offsetWidth; s.classList.add('dzgol'); }
  if (goal === d.my) DZS.roar(1); else if (d.my === 0) DZS.hush(); else DZS.roar(.6);
  return w;
}
// minutos finais com a vaga em aberto: relógio mais lento, luz pulsando e coração batendo
function dzHot(d, sc, min) {
  const w = dzWho(d, sc), a = d.leg === 2 ? [d.ko.l[0] + sc[0], d.ko.l[1] + sc[1]] : sc, h = min >= 80 && min < 90 && (w != null || d.k === 'liga') && Math.abs(a[0] - a[1]) <= 1, s = $('#sheet');
  if (s) s.classList.toggle('dzhot', h); DZS.heart(h); return h;
}
const DZ_TALK = {   // narração da arquibancada: [minuto, situação do seu time (1 passando, 0 pênaltis, -1 caindo fora), frase]
  60: { 1: 'A torcida {d} canta alto: falta meia hora', 0: 'Ninguém senta na arquibancada: tudo igual', '-1': 'A torcida {d} pede mais do time' },
  78: { 1: 'A torcida {d} já conta os minutos', 0: 'Silêncio nervoso no estádio: um gol resolve', '-1': 'A torcida {d} não desiste e empurra o time' },
  86: { 1: 'Mãos na cabeça, terço na mão: falta pouco para {q}', 0: 'O estádio inteiro de pé: os pênaltis estão chegando', '-1': 'É tudo ou nada: {n} precisa de um gol agora' }
};
function dzTalk(d, sc, min) {
  const t = DZ_TALK[min], w = dzWho(d, sc); if (!t || w == null) return ''; const me = d.T[d.my];
  return t[w < 0 ? 0 : w === d.my ? 1 : -1].replace('{d}', 'de ' + nwe(me.n)).replace('{n}', nwe(me.n)).replace('{q}', d.k === 'fin' ? 'a taça' : d.p3 ? 'o pódio' : 'a vaga');
}

// ===================== desenho do estádio =====================
const DZSK = ['#f0c9a0', '#d9a06b', '#a86b3c', '#7a4a28', '#5a3520'], DZHR = ['#1a1310', '#2b1c12', '#0e0c0b', '#5b3a1c'];
function dzMan(c, x, y, h, o) {   // jogador visto de frente. o: { a, b (cores), sk, hr, st (passo), up (braços erguidos 0-1), sad, n, bk }
  const u = h / 8, st = Math.sin(o.st || 0), bob = o.st ? Math.abs(Math.cos(o.st)) * u * .18 : 0, L = (x1, y1, x2, y2, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(x, y, u * 1.5, u * .34, 0, 0, 7); c.fill();
  const hip = y - u * 3.7 - bob, sh = y - u * 6.3 - bob, l1 = st * u * .5;
  [[-1, l1], [1, -l1]].forEach(([s, l]) => { const fy = y - Math.max(0, l) * .9; L(x + s * u * .5, hip, x + s * u * .55, hip + u * 1.7 - Math.max(0, l) * .5, u * .72, o.sk); L(x + s * u * .55, hip + u * 1.9 - Math.max(0, l) * .5, x + s * u * .55, fy - u * .35, u * .62, o.a); L(x + s * u * .5, fy - u * .12, x + s * u * .72, fy - u * .08, u * .4, '#101010'); });
  c.fillStyle = o.b; c.beginPath(); c.moveTo(x - u * 1.02, hip + u * .95); c.lineTo(x - u * .92, hip - u * .3); c.lineTo(x + u * .92, hip - u * .3); c.lineTo(x + u * 1.02, hip + u * .95); c.lineTo(x + u * .1, hip + u * .95); c.lineTo(x, hip + u * .5); c.lineTo(x - u * .1, hip + u * .95); c.fill();
  const up = o.up || 0; [-1, 1].forEach(s => { const sw = up ? 0 : st * s * u * .5, ex = x + s * u * (1.5 + up * .5), ey = sh + u * (1.5 - up * 1.9), hx = x + s * u * (1.45 + up * .25) + sw * .4, hy = sh + u * (2.75 - up * 4.9) - Math.abs(sw) * .5; L(x + s * u * 1.05, sh + u * .32, ex, ey, u * .62, o.a); L(ex, ey, hx, hy, u * .44, o.sk); });
  c.fillStyle = o.a; c.beginPath(); c.moveTo(x - u * 1.3, sh + u * .25); c.quadraticCurveTo(x - u * .9, sh - u * .12, x - u * .4, sh - u * .12); c.lineTo(x + u * .4, sh - u * .12); c.quadraticCurveTo(x + u * .9, sh - u * .12, x + u * 1.3, sh + u * .25); c.lineTo(x + u * .95, hip); c.lineTo(x - u * .95, hip); c.fill();
  c.fillStyle = o.b; c.fillRect(x - u * .42, sh - u * .14, u * .84, u * .24);
  if (o.n && u > 5) { c.font = `700 ${u * 1.35}px Rajdhani,sans-serif`; c.textAlign = 'center'; c.fillText(o.n, x, sh + u * (o.bk ? 1.75 : 1.6)); }
  const hy = sh - u * .85 + (o.sad ? u * .28 : 0); c.fillStyle = o.sk; c.fillRect(x - u * .24, sh - u * .4, u * .48, u * .4); c.beginPath(); c.ellipse(x, hy, u * .56, u * .68, 0, 0, 7); c.fill();
  c.fillStyle = o.hr; c.beginPath(); if (o.bk || o.sad) c.ellipse(x, hy - u * .08, u * .6, u * .66, 0, 0, 7); else { c.ellipse(x, hy - u * .2, u * .6, u * .54, 0, Math.PI, 0); } c.fill();
}
const dzMix = (a, b, t) => a + (b - a) * t, dzCl = v => v < 0 ? 0 : v > 1 ? 1 : v, dzE = v => { v = dzCl(v); return 1 - Math.pow(1 - v, 3); };
function dzStage(cv, d, o) {   // o: { mode: 'in' | 'win' | 'lose' | 'pk', txt }. Devolve draw(t) e size()
  const c = cv.getContext('2d'); let W = 0, H = 0, D = 1, A0 = null, B0 = null; const K = d.kit, me = K[d.my], M = o.mode;
  const men = Array.from({ length: 14 }, (_, i) => ({ sk: DZSK[(i * 3 + (i >> 1)) % 5], hr: DZHR[(i * 5) % 4], n: [1, 4, 3, 6, 5, 10, 9][i % 7], p: i * 1.7 })), rnd = lvRng(77);
  const conf = Array.from({ length: 90 }, () => [rnd(), rnd(), rnd(), rnd()]), hz = () => H * (M === 'pk' ? .5 : .47);
  const seats = () => {
    const hy = hz(), top = H * .06, st = Math.max(3.2, W / 170), cols = Math.ceil(W / st), rows = Math.ceil((hy - top) / st), mk = () => { const q = document.createElement('canvas'); q.width = W * D; q.height = Math.ceil(hy * D); const z = q.getContext('2d'); z.scale(D, D); return [q, z]; };
    const [qa, a] = mk(), [qb, b] = mk(), R1 = lvRng(5), gap = Math.round(rows * .24), t0 = document.createElement('canvas'); t0.width = cols; t0.height = rows; const tz = t0.getContext('2d', { willReadFrequently: true });
    a.fillStyle = '#0b1016'; a.fillRect(0, 0, W, hy); b.fillStyle = '#0b1016'; b.fillRect(0, 0, W, hy);
    const own = o.txt || d.T[0].s || d.T[0].n, txt = String(own).toUpperCase(); let f = Math.round(rows * .52); tz.textAlign = 'center'; tz.textBaseline = 'middle'; const fit = () => { tz.font = `700 ${f}px Rajdhani,'Arial Narrow',Arial,sans-serif`; return tz.measureText(txt).width; }; const two = !o.txt && d.pub && d.pub.neu, t2 = two ? [txt, String(d.T[1].s || d.T[1].n).toUpperCase()] : [txt], w1 = () => { fit(); return Math.max(...t2.map(z => tz.measureText(z).width)); }; while (f > 7 && w1() > cols * (two ? .42 : .8)) f--; fit(); t2.forEach((z, i) => tz.fillText(z, cols * (two ? .25 + i * .5 : .45), gap + (rows - gap) * .43));
    const px = tz.getImageData(0, 0, cols, rows).data, side = o.txt ? d.my : 0, k0 = K[side], neu = !o.txt && d.pub && d.pub.neu, kx = K[1 - side];
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const x = q * st, y = top + r * st, away = neu ? q > cols / 2 : q > cols * .86, kk = away ? kx : k0, v = R1(); if (r === gap || r === gap + 1) continue;
      const dim = .5 + .5 * (r / rows); a.globalAlpha = b.globalAlpha = dim;
      a.fillStyle = v < .5 ? kk[0] : v < .72 ? kk[1] : ['#c99b73', '#7a4e30', '#cfd3d8', '#39414d', '#222a35'][Math.floor(R1() * 5)]; a.beginPath(); a.arc(x + st / 2, y + st / 2 + (v - .5) * st * .5, st * .43, 0, 7); a.fill();
      const on = px[(r * cols + q) * 4 + 3] > 110; b.fillStyle = r < gap ? (Math.floor(q / 6) % 2 ? kk[0] : kk[1]) : on ? kk[1] : kk[0]; b.globalAlpha = .55 + .45 * (r / rows); b.fillRect(x + .3, y + .3, st - .6, st - .6);
    }
    a.globalAlpha = b.globalAlpha = 1; [a, b].forEach(z => { z.fillStyle = '#05080b'; z.fillRect(0, top + gap * st, W, st * 2); z.fillStyle = 'rgba(255,255,255,.18)'; z.fillRect(0, top + gap * st + st * 1.7, W, 1); const g = z.createLinearGradient(0, 0, 0, top * 2); g.addColorStop(0, '#04070a'); g.addColorStop(1, 'rgba(4,7,10,0)'); z.fillStyle = g; z.fillRect(0, 0, W, top * 2); });
    A0 = qa; B0 = qb;
  };
  const size = () => { const r = cv.parentNode.getBoundingClientRect(), w = Math.max(200, Math.round(r.width)), h = Math.max(200, Math.round(r.height)), p = Math.min(2, window.devicePixelRatio || 1); if (w === W && h === H) return; W = w; H = h; D = p; cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; seats(); };
  const light = (on, sad) => {
    [.12, .88].forEach((fx, i) => { const k = dzCl(on * 2 - i * .5); if (!k) return; const x = W * fx, y = H * .035, s = Math.max(6, W * .02);
      for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) { c.fillStyle = `rgba(255,252,235,${k * (sad ? .45 : 1)})`; c.beginPath(); c.arc(x + (a - 2) * s * .95, y + b * s * .9, s * .34, 0, 7); c.fill(); }
      const g = c.createRadialGradient(x, y, 0, x, y, W * .42); g.addColorStop(0, `rgba(225,238,255,${.5 * k * (sad ? .3 : 1)})`); g.addColorStop(1, 'rgba(225,238,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .6);
      c.save(); c.globalCompositeOperation = 'lighter'; const bm = c.createLinearGradient(x, y, W * (i ? .3 : .7), H * .9); bm.addColorStop(0, `rgba(190,215,255,${.16 * k * (sad ? .3 : 1)})`); bm.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = bm; c.beginPath(); c.moveTo(x - s * 2, y); c.lineTo(x + s * 2, y); c.lineTo(W * (i ? .62 : .98), H * .92); c.lineTo(W * (i ? .02 : .38), H * .92); c.fill(); c.restore(); });
  };
  const flares = (t, k) => { c.save(); c.globalCompositeOperation = 'lighter'; [.09, .24, .4, .61, .78, .93].forEach((fx, i) => { const p = dzCl((t - 1.4 - i * .22) * 2) * k; if (p <= 0) return; const x = W * fx, y = hz() - H * (.05 + (i % 3) * .035), r = W * .085 * (1 + .15 * Math.sin(t * 9 + i * 2)), col = d.k === 'fin' ? '255,196,70' : '255,70,60'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,240,215,${p})`); g.addColorStop(.14, `rgba(${col},${.75 * p})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    for (let s = 0; s < 4; s++) { const q = (t * .22 + s / 4 + i * .13) % 1, sr = W * (.02 + q * .07); c.fillStyle = `rgba(${col},${.13 * (1 - q) * p})`; c.beginPath(); c.arc(x + Math.sin(q * 5 + i) * W * .03, y - q * H * .2, sr, 0, 7); c.fill(); } }); c.restore(); };
  const grass = () => { const hy = hz(), g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#1c6a37'); g.addColorStop(1, '#0d3a1e'); c.fillStyle = g; c.fillRect(0, hy, W, H - hy); for (let i = 0; i < 9; i += 2) { const f = v => hy + Math.pow(v / 9, 1.7) * (H - hy); c.fillStyle = 'rgba(255,255,255,.045)'; c.fillRect(0, f(i), W, f(i + 1) - f(i)); } };
  const board = t => { const hy = hz(), bh = H * .032; c.fillStyle = '#070b10'; c.fillRect(0, hy - bh, W, bh); c.fillStyle = d.k === 'fin' ? '#f2c230' : d.k === 'liga' ? '#5cb8ff' : '#ff5d6c'; c.font = `700 ${bh * .72}px Rajdhani,sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; const s = String(d.ph + '   ' + (d.comp || '') + '   ').toUpperCase(), w = c.measureText(s).width; for (let x = -(t * 26 % w); x < W; x += w) c.fillText(s, x, hy - bh * .48); c.textBaseline = 'alphabetic'; };
  const tunnel = () => { const hy = hz(), w = Math.min(W * .2, H * .13), h = w * .75; c.fillStyle = '#10161d'; c.fillRect(W / 2 - w * .62, hy - h * 1.12, w * 1.24, h * 1.12); const g = c.createLinearGradient(0, hy - h, 0, hy); g.addColorStop(0, '#000'); g.addColorStop(1, '#3a4a5c'); c.fillStyle = g; c.fillRect(W / 2 - w / 2, hy - h, w, h); };
  const cup = (x, y, h) => arCupCv(c, x, y, h * 1.35, arCupOf(d.ck));
  const ped = t => { const x = W / 2, y = H * .69, w = Math.min(W, H) * .085; c.fillStyle = '#0c1218'; c.fillRect(x - w * .6, y - w * 1.1, w * 1.2, w * 1.1); c.fillStyle = d.k === 'fin' ? '#f2c230' : '#ff5d6c'; c.fillRect(x - w * .7, y - w * 1.18, w * 1.4, w * .12);
    if (d.k === 'fin' && d.leg !== 1) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y - w * 2.2, 0, x, y - w * 2.2, w * 3); g.addColorStop(0, `rgba(255,214,110,${.42 + .1 * Math.sin(t * 3)})`); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(x - w * 3, y - w * 5.2, w * 6, w * 6); c.restore(); cup(x, y - w * 1.18, w * 2.2); }
    else { c.fillStyle = '#f5f5f5'; c.beginPath(); c.arc(x, y - w * 1.6, w * .42, 0, 7); c.fill(); c.fillStyle = '#1b1b1b'; [[0, 0], [-.25, -.2], [.26, -.16], [-.16, .27], [.2, .26]].forEach(p => { c.beginPath(); c.arc(x + p[0] * w, y - w * 1.6 + p[1] * w, w * .085, 0, 7); c.fill(); }); } };
  const paper = (t, cols, k) => conf.forEach((p, i) => { if (i / conf.length > k) return; const y = ((p[1] + t * (.11 + p[2] * .1)) % 1.1) * H - 10, x = (p[0] + Math.sin(t * 1.4 + p[3] * 9) * .025) * W, w = 4 + p[2] * 5; c.save(); c.translate(x, y); c.rotate(t * 2 * (p[3] - .5) + p[3] * 6); c.fillStyle = cols[i % cols.length]; c.fillRect(-w / 2, -w * .3 * Math.abs(Math.cos(t * 3 + i)), w, w * .7 * Math.abs(Math.cos(t * 3 + i)) + .8); c.restore(); });
  const draw = t => {
    if (!W) size(); c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#05080b'; c.fillRect(0, 0, W, H); const hy = hz(), sad = M === 'lose', on = M === 'in' ? dzCl(t / .9) : 1, amp = sad ? 0 : M === 'win' ? H * .006 : H * .0025;
    c.globalAlpha = .22 + .78 * on; c.drawImage(A0, 0, Math.sin(t * (M === 'win' ? 9 : 3)) * amp, W, hy);
    const rv = M === 'in' ? dzE((t - 1.1) / 1.5) : M === 'pk' || sad ? 0 : 1;   // o mosaico abre do meio para as pontas
    if (rv > 0) { c.save(); c.beginPath(); c.rect(W / 2 * (1 - rv), 0, W * rv, hy); c.clip(); c.drawImage(B0, 0, Math.sin(t * (M === 'win' ? 9 : 2.4)) * amp, W, hy); c.restore(); } c.globalAlpha = 1;
    if (!sad) for (let i = 0; i < 16; i++) { const p = conf[i], a = Math.max(0, Math.sin(t * (3 + p[2] * 5) + p[3] * 20) - .82) * 5; if (a) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(p[0] * W, H * .08 + p[1] * hy * .75, 1.6, 0, 7); c.fill(); } }
    if (!sad && M !== 'pk') flares(M === 'in' ? t : 9 + t, d.k === 'liga' ? .5 : 1);
    if (M === 'in') tunnel(); board(sad ? 0 : t); grass();
    if (M === 'pk') { c.fillStyle = 'rgba(3,6,10,.5)'; c.fillRect(0, 0, W, hy - H * .032); light(1); return { c, W, H, hy }; }
    if (M === 'in') {   // as duas filas saem do túnel
      ped(t); const n = 6, L = [];
      for (let i = 0; i < n; i++) for (const s of [0, 1]) { const end = 1 - i * .125, u = Math.min(end, (t - 1.5 - i * .34) / 3.1); if (u > 0) L.push([u, s, i, u < end]); }
      L.sort((a, b) => a[0] - b[0]).forEach(([u, s, i, mv]) => { const z = Math.pow(u, 1.35), m = men[i * 2 + s]; dzMan(c, W / 2 + (s ? 1 : -1) * (Math.min(W, H * .9) * (.045 + z * .3)), hy + z * H * .285, H * (.055 + z * .165), { a: K[s][0], b: K[s][1], sk: m.sk, hr: m.hr, n: m.n, st: mv ? t * 8 + i : 0 }); });
      if (d.k === 'fin') paper(Math.max(0, t - 2), [K[0][0], K[0][1], K[1][0], '#ffd34d'], dzCl((t - 2) / 2) * .6);
    } else {   // comemoração ou eliminação
      const n = sad ? 5 : 7, sp = Math.min(W * .13, H * .1); for (let i = 0; i < n; i++) { const m = men[i], j = sad ? 0 : Math.abs(Math.sin(t * 5.5 + m.p)) * H * .03, x = W / 2 + (i - (n - 1) / 2) * sp * (sad ? 1.35 : 1.05), y = H * (.64 + (sad ? (i % 2) * .035 : Math.abs(i - (n - 1) / 2) * -.006)); dzMan(c, x, y - j, H * .155, { a: me[0], b: me[1], sk: m.sk, hr: m.hr, n: m.n, up: sad ? 0 : .75 + .25 * Math.sin(t * 5.5 + m.p), sad }); }
      if (!sad && d.k !== 'ko') { const y = H * (.475 - .015 * Math.sin(t * 3)); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(W / 2, y - H * .05, 0, W / 2, y - H * .05, H * .2); g.addColorStop(0, 'rgba(255,214,110,.6)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(0, y - H * .3, W, H * .5); c.restore(); cup(W / 2, y + H * .03, H * .125); }
      if (!sad) paper(t, d.k === 'ko' ? [me[0], me[1]] : [me[0], me[1], '#ffd34d', '#fff'], 1);
    }
    light(on, sad);
    if (sad) { c.fillStyle = 'rgba(8,12,18,.42)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(170,190,215,.28)'; c.lineWidth = 1; c.beginPath(); conf.forEach(p => { const y = ((p[1] + t * (.9 + p[2])) % 1.1) * H, x = p[0] * W; c.moveTo(x, y); c.lineTo(x - 2, y + H * .03); }); c.stroke(); }
    return { c, W, H, hy };
  };
  size(); return { draw, size };
}
// abre uma tela por cima da partida; f(t, estágio) é chamado a cada quadro. Devolve a camada, com close()
function dzLayer(cls, d, st, html, f) {
  const ov = document.querySelector('#modal .ov'); if (!ov) return null;
  const el = document.createElement('div'); el.className = 'dzo dz-' + d.k + ' ' + cls; el.innerHTML = `<canvas></canvas>${html}${dzMute()}`; ov.appendChild(el);
  const S = dzStage(el.querySelector('canvas'), d, st), t0 = performance.now(), still = noMotion(); let live = true, last = -1; el.t = 0;
  const loop = now => { if (!live || !el.isConnected) { live = false; return; } el.t = Math.max(0, (now - t0) / 1000); const t = still && st.mode !== 'pk' ? 6 : el.t; if (!still || st.mode === 'pk' || el.t - last > .5) { last = el.t; S.size(); const g = S.draw(t); if (f) f(el.t, g); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  el.shut = () => { if (!live) return; live = false; if (still || !el.animate) el.remove(); else { el.style.pointerEvents = 'none'; const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320 }); a.onfinish = a.oncancel = () => el.remove(); setTimeout(() => el.remove(), 500); } };
  return el;
}

// ===================== entrada em campo =====================
function dzIntro(d, go) {   // chama go() quando a bola pode rolar
  const lg = compLogo(d.ck, d.comp) || '', pb = d.pub && !d.pub.cl && d.pub.n ? d.pub.n.toLocaleString('pt-BR') + ' torcedores' : '';
  const el = dzLayer('dzin', d, { mode: 'in' }, `<div class="dzt"><i>${lg}</i><h2>${nwe(d.ph)}</h2><p>${nwe(d.comp)}${dzLeg(d)}</p></div>
    <div class="dzf"><div class="dzx"><span>${d.T[0].cr(54)}<b>${nwe(d.T[0].n)}</b></span><em>x</em><span>${d.T[1].cr(54)}<b>${nwe(d.T[1].n)}</b></span></div>
    <p class="dzk">${nwe(dzStake(d))}</p><small>${[nwe(d.venue || ''), pb].filter(Boolean).join(' • ')}</small><button class="btn gold" data-a="dzend">Começar o jogo</button></div>`);
  if (!el) { go(); return; }
  let ok = false; const end = () => { if (ok) return; ok = true; clearTimeout(tm); DZO = null; el.shut(); DZS.whistle(1); go(); }, tm = setTimeout(() => { if (el.isConnected) end(); else DZO = null; }, 7600);
  DZO = { el, end }; DZS.lamp(); DZS.drums(1); setTimeout(() => { if (!ok) DZS.roar(.7); }, 1500);
}

// ===================== disputa de pênaltis =====================
const DZS3 = ['à esquerda', 'no meio', 'à direita'];
function dzSeq(p) {   // cobranças que terminam no placar p, para quem só assiste (null se o placar for impossível)
  for (let n = 0; n < 6000; n++) { const K = { sc: [0, 0], k: [[], []], f: n % 2 }; let g = 0; while (!ddPkEnd(K) && g++ < 40) { const s = K.k[0].length === K.k[1].length ? K.f : 1 - K.f, v = Math.random() < .74 ? 1 : 0; K.k[s].push(v); K.sc[s] += v; } if (K.sc[0] === p[0] && K.sc[1] === p[1]) return K; }
  return null;
}
// o: { ord: [nomes, nomes], seq (só assistir), done([mandante, visitante]) }
function dzPens(d, o) {
  const K = { sc: [0, 0], k: [[], []], f: o.seq ? o.seq.f : R.rnd(0, 1) }, my = d.my, auto = !!o.seq, X = { ph: 'wait', t: 0, dive: 1, side: 1, res: '', s: K.f }; let tm = null, over = false, cur = null, el;
  const dots = s => { const x = K.k[s], z = Math.max(5, Math.ceil(Math.max(K.k[0].length, K.k[1].length) / 5) * 5) - 5; return `<div class="dzr"><span>${d.T[s].cr(26)}<b>${nwe(d.T[s].s || d.T[s].n)}</b></span><span class="ddpk">${Array.from({ length: 5 }, (_, i) => { const v = x[z + i]; return `<i class="${v == null ? '' : v ? 'g' : 'e'}"></i>`; }).join('')}</span><strong>${K.sc[s]}</strong></div>`; };
  const win = w => (w === my ? nwe(d.T[w].n) + (d.k === 'fin' ? ' é campeão' : d.p3 ? ' fica em 3º lugar' : ' está classificado') : nwe(d.T[w].n) + (d.k === 'fin' ? ' leva a taça' : d.p3 ? ' fica em 3º lugar' : ' fica com a vaga'));
  const stake = s => { const t = v => { const Z = { sc: K.sc.slice(), k: K.k.map(x => x.slice()) }; Z.k[s].push(v); Z.sc[s] += v; return ddPkEnd(Z); }; return t(1) && K.sc[s] + 1 > K.sc[1 - s] ? (s === my ? 'Se fizer, acabou: a vitória é sua.' : 'Se fizerem, acabou para o seu time.') : t(0) && K.sc[s] < K.sc[1 - s] ? (s === my ? 'Se errar, acabou para o seu time.' : 'Se errarem, a vitória é sua.') : ''; };
  el = dzLayer('dzpk', d, { mode: 'pk' }, `<div class="dzq"><h2>Pênaltis</h2><div id="dzd"></div></div><div class="dzf"><p class="dzk" id="dzm" aria-live="polite"></p><div id="dzo"></div></div>`, (t, g) => paint(t, g));
  if (!el) { o.done(null); return; }
  const say = h => { const m = el.querySelector('#dzm'); if (m) m.innerHTML = h; }, dt = () => { const e = el.querySelector('#dzd'); if (e) e.innerHTML = dots(0) + dots(1); }, ctl = h => { const e = el.querySelector('#dzo'); if (e) e.innerHTML = h; };
  const wait = (ms, f) => { clearTimeout(tm); tm = setTimeout(() => { if (el.isConnected) f(); else DZO = null; }, ms); };
  const sim = () => `<button class="btn ghost sm" data-a="dzend">${auto ? 'Pular a disputa' : 'Simular o resto'}</button>`;
  const fin = () => { if (over) return; over = true; clearTimeout(tm); DZO = null; DZS.heart(false); el.shut(); o.done(K.sc.slice()); };
  const prob = (s, x, y) => s === my ? (x === y ? .4 : .9) : (x === y ? .42 : .92);
  const next = () => {
    dt(); if (ddPkEnd(K)) { const w = K.sc[0] > K.sc[1] ? 0 : 1; X.ph = 'end'; X.s = w; ctl(''); say(`<b>${win(w)}!</b>`); DZS.heart(false); if (w === my) DZS.roar(1.2); else DZS.hush(); wait(2300, fin); return; }
    const s = K.k[0].length === K.k[1].length ? K.f : 1 - K.f, mine = s === my, l = o.ord[s] || [], nm = l.length ? l[K.k[s].length % l.length] : '', side = R.rnd(0, 2), tru = Math.random() < .3 ? side : R.rnd(0, 2), st = stake(s);
    cur = { s, mine, nm, side }; Object.assign(X, { ph: 'aim', t: el.t, s, res: '', dive: 1, side: 1, lean: mine ? tru : 1, n: K.k[s].length });
    const who = nwe(nm) || (mine ? 'Seu cobrador' : 'O cobrador de ' + nwe(d.T[s].s || d.T[s].n)); DZS.heart(!!st || K.k[s].length >= 3);
    say(`${auto ? `<b>${who}</b> (${nwe(d.T[s].s || d.T[s].n)}) vai para a bola.` : mine ? `<b>${who}</b> vai bater. O goleiro parece ${['pender para a esquerda', 'querer ficar no meio', 'pender para a direita'][tru]}.` : `<b>${who}</b> olhou ${['para a esquerda', 'para o meio', 'para a direita'][tru]}. Para onde vai o seu goleiro?`}${st ? `<span class="dzw">${st}</span>` : ''}`);
    if (auto) { ctl(sim()); wait(700, () => kick(0, 0)); return; }
    ctl(`<div class="dzc">${(mine ? ['Esquerda', 'Meio', 'Direita'] : ['Pula à esquerda', 'Fica no meio', 'Pula à direita']).map((x, i) => `<button data-a="dzans" data-i="${i}"><kbd>${i + 1}</kbd>${x}</button>`).join('')}</div><div class="lvt"><i style="animation-duration:12s"></i></div>${sim()}`);
    wait(12000, () => ans(R.rnd(0, 2)));
  };
  const put = ok => { K.k[cur.s].push(ok ? 1 : 0); if (ok) K.sc[cur.s]++; };
  const kick = (x, y) => {   // x canto da bola, y lado do goleiro
    const s = cur.s; let ok; if (auto) { ok = !!o.seq.k[s][K.k[s].length]; x = R.rnd(0, 2); y = ok ? (x + R.rnd(1, 2)) % 3 : Math.random() < .7 ? x : (x + 1) % 3; } else ok = Math.random() < prob(s, x, y);
    const res = ok ? 'g' : x === y ? 'sv' : 'wd'; Object.assign(X, { ph: 'run', t: el.t, side: x, dive: y, res }); ctl(auto ? sim() : '<div class="dzc hid"></div>'); say(cur.mine ? 'Correu para a bola...' : 'Partiu o cobrador...'); DZS.hold();
    wait(auto ? 750 : 1050, () => { X.ph = 'fly'; X.t = el.t; DZS.kick(); wait(430, () => { put(ok); X.ph = 'out'; X.t = el.t; dt(); const good = ok === cur.mine; if (good) DZS.roar(.9); else DZS.hush(); el.classList.remove('dzok', 'dzno'); void el.offsetWidth; el.classList.add(good ? 'dzok' : 'dzno');
      say(`<b>${ok ? 'Gol!' : res === 'sv' ? 'Defendeu!' : 'Para fora!'}</b> ${nwe(cur.nm) || 'O cobrador'} bateu ${DZS3[x]}, goleiro ${y === 1 ? 'no meio' : DZS3[y]}.`); wait(auto ? 1000 : 1500, next); }); });
  };
  const ans = i => { if (over || !cur || X.ph !== 'aim' || auto) return; if (cur.mine) kick(i, cur.side); else kick(cur.side, i); };
  const end = () => {   // simula o que falta
    if (over) return; if (auto) { K.sc = o.seq.sc.slice(); fin(); return; } if (X.ph === 'run' || X.ph === 'fly') put(X.res === 'g');
    while (!ddPkEnd(K)) { const s = K.k[0].length === K.k[1].length ? K.f : 1 - K.f, v = Math.random() < prob(s, R.rnd(0, 2), R.rnd(0, 2)) ? 1 : 0; K.k[s].push(v); K.sc[s] += v; } fin();
  };
  const paint = (t, { c, W, H, hy }) => {
    const gw = Math.min(W * .86, H * .72, 620), gh = gw * .36, gx = W / 2 - gw / 2, gy = hy + H * .035, up = gy - gh, dl = t - X.t, spot = H * .635, px = i => W / 2 + (i - 1) * gw * .34, net = X.ph === 'out' && X.res === 'g' ? Math.max(0, 1 - dl * 1.5) : 0;
    c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + gw, gy); c.lineTo(gx + gw * 1.28, H * .72); c.lineTo(gx - gw * .28, H * .72); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
    c.strokeStyle = 'rgba(230,240,250,.3)'; c.lineWidth = 1; c.beginPath(); const bx = px(X.side); for (let i = 0; i <= 26; i++) { const x = gx + gw * i / 26, b = net * gh * .16 * Math.exp(-Math.pow((x - bx) / (gw * .14), 2)); c.moveTo(x, up); c.quadraticCurveTo(x, up + gh * .6 - b, x, gy - gh * .04); } for (let i = 0; i <= 10; i++) { const y = up + gh * i / 10; c.moveTo(gx, y); c.quadraticCurveTo(bx, y - net * gh * .3 * Math.sin(Math.PI * i / 10), gx + gw, y); } c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(4, gw * .014); c.lineJoin = 'round'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, up); c.lineTo(gx + gw, up); c.lineTo(gx + gw, gy); c.stroke();
    // goleiro
    const gs = 1 - X.s, dv = X.ph === 'fly' ? dzE(dl / .4) : X.ph === 'out' ? 1 : 0, dir = X.dive - 1, kh = gh * .86, sway = X.ph === 'aim' ? Math.sin(t * 3) * gw * .02 + (X.lean - 1) * gw * .025 : 0, kc = pchDist(d.kit[X.s][0], '#f2c230') > 110 ? ['#f2c230', '#111'] : ['#18c8d8', '#111'];
    if (X.ph !== 'end') { c.save(); c.translate(W / 2 + sway + dir * dv * gw * .3, gy - Math.abs(dir) * Math.sin(Math.min(1, dv) * Math.PI * .5) * gh * .12); c.rotate(dir * dv * 1.15); dzMan(c, 0, 0, kh, { a: kc[0], b: kc[1], sk: DZSK[(gs + 1) % 5], hr: DZHR[gs], up: .32 + dv * .6, n: '' }); c.restore(); }
    // bola
    const r0 = Math.max(7, gw * .028); let bX = W / 2, bY = spot, br = r0; const tx = X.res === 'wd' ? W / 2 + (X.side === 1 ? 0 : (X.side - 1) * gw * .6) : px(X.side), ty = X.res === 'wd' ? (X.side === 1 ? up - gh * .3 : up + gh * .35) : X.side === 1 ? up + gh * .42 : up + gh * .4;
    if (X.ph === 'fly' || X.ph === 'out') { const p = X.ph === 'out' ? 1 : dzCl(dl / .43); bX = dzMix(W / 2, tx, p); bY = dzMix(spot, ty, p) - Math.sin(p * Math.PI) * gh * .1; br = dzMix(r0, r0 * .55, p); if (X.ph === 'out') { if (X.res === 'g') bY = dzMix(ty, gy - r0 * .5, dzCl(dl * 1.6 - .2)); else if (X.res === 'sv') { bX += dir * dl * gw * .25 + (dir ? 0 : dl * gw * .2); bY = dzMix(ty, gy + H * .05, dzCl(dl * 1.4)); } else bY -= dl * gh * .25; } }
    if (X.ph !== 'end') { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(bX, Math.max(gy, X.ph === 'aim' || X.ph === 'run' ? spot + r0 : gy + 2), br, br * .3, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = '#222'; c.lineWidth = 1; c.beginPath(); c.arc(bX, bY, br, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(bX, bY, br * .32, 0, 7); c.fill(); }
    // cobrador, de costas
    const run = X.ph === 'aim' ? 0 : X.ph === 'run' ? dzE(dl / (auto ? .75 : 1.05)) : 1, kx = W / 2 - gw * .17 * (1 - run) - gw * .035, ky = spot + H * .045 * (1 - run) + r0, k = d.kit[X.s];
    dzMan(c, X.ph === 'end' ? W / 2 : kx, X.ph === 'end' ? spot - Math.abs(Math.sin(t * 6)) * H * .03 : ky, H * .17, { a: k[0], b: k[1], sk: DZSK[(X.n || 0) % 5], hr: DZHR[(X.n || 0) % 4], n: [9, 10, 7, 8, 5, 11, 6, 4][(X.n || 0) % 8], bk: X.ph !== 'end', st: X.ph === 'run' ? t * 13 : 0, up: X.ph === 'end' ? 1 : 0 });
  };
  DZO = { el, end, ans }; DZS.hold(); DZS.drums(0); ctl(sim()); dt(); say(auto ? 'A decisão vai para os pênaltis.' : 'A decisão vai para os pênaltis. Escolha o canto na sua vez e para onde o goleiro pula na vez deles.'); wait(auto ? 1300 : 2600, next);
}

// ===================== fim: taça, vaga ou eliminação =====================
function dzOut(d, sc, pen) {   // como a decisão terminou para o seu time (null se ela não sai hoje)
  let w = dzWho(d, sc); if (w == null) return null; if (w < 0) { if (!pen) return null; w = pen[0] > pen[1] ? 0 : 1; } return w === d.my ? 'win' : 'lose';
}
function dzEnd(d, sc, pen) {
  const r = dzOut(d, sc, pen), t = d.T[d.my], o = d.T[1 - d.my]; DZS.heart(false); DZS.whistle(3); const s = $('#sheet'), z = $('#dzst'); if (s) s.classList.remove('dzhot'); if (z && r) z.textContent = d.T[r === 'win' ? d.my : 1 - d.my].n + (d.k === 'fin' ? ' leva a taça' : d.p3 ? ' fica em 3º lugar' : ' passou'); if (!r) { DZS.calm(); return; }
  const f = d.ns === 'fem' ? 'as' : d.ns === 'sel' ? '' : FEMT.has(t.n) ? 'a' : 'o', fin = d.k === 'fin', win = r === 'win';
  const h = d.p3 ? (win ? 'No pódio!' : 'Fora do pódio') : win ? (fin ? (f === 'as' ? 'Campeãs!' : f === 'a' ? 'Campeã!' : f === 'o' ? 'Campeão!' : 'O título é nosso!') : f ? 'Classificad' + f + '!' : 'A vaga é nossa!') : fin ? (f === 'as' ? 'Vice-campeãs' : f === 'a' ? 'Vice-campeã' : f === 'o' ? 'Vice-campeão' : 'Faltou a taça') : f ? 'Eliminad' + f : 'Fim da linha';
  const a = d.leg === 2 ? [d.ko.l[0] + sc[0], d.ko.l[1] + sc[1]] : null, pt = `${d.T[0].s || d.T[0].n} ${sc[0]} x ${sc[1]} ${d.T[1].s || d.T[1].n}`, ex = [a ? `agregado ${a[0]} x ${a[1]}` : '', pen ? `pênaltis ${pen[0]} x ${pen[1]}` : ''].filter(Boolean).join(', ');
  const tx = d.p3 ? (win ? t.n : o.n) + ' termina em 3º lugar: ' + d.comp + '.' : win ? (fin ? `${t.n} levanta a taça: ${d.comp}.` : d.nx ? `Próxima fase: ${d.nx}.` : /acesso$/.test(d.ph) ? `${t.n} conquista o acesso: ${d.comp}.` : /permanência$/.test(d.ph) ? `${t.n} garante a permanência: ${d.comp}.` : `${t.n} segue vivo: ${d.comp}.`) : fin ? `${o.n} fica com a taça. A torcida aplaude a campanha.` : `${t.n} se despede: ${d.comp}, ${d.ph.toLowerCase()}.`;
  const el = dzLayer('dzfm ' + (win ? 'dzwin' : 'dzlose'), d, { mode: win ? 'win' : 'lose', txt: t.s || t.n }, `<div class="dzt"><h2>${h}</h2></div><div class="dzf"><p class="dzk">${nwe(tx)}</p><div class="dzpt">${nwe(pt)}</div>${ex ? `<small>${ex}</small>` : ''}<button class="btn ${win ? 'gold' : ''}" data-a="dzend">Ver o resumo</button></div>`);
  if (!el) return; DZO = { el, end() { DZO = null; el.shut(); DZS.calm(); } }; if (win) { DZS.roar(1.4); DZS.drums(1); } else DZS.sad();
}

// ===================== som (feito na hora pelo aparelho, sem arquivos) =====================
const DZS = (() => {
  let C = null, out = null, cr = null, cf = null, nz = null, iv = null, hv = null, dv = null, base = .1;
  const mk = X => {   // monta a mesa de som num contexto (também usada para conferir o volume)
    const o = X.createGain(); o.gain.value = .55; const cp = X.createDynamicsCompressor(); o.connect(cp); cp.connect(X.destination);
    const b = X.createBuffer(2, X.sampleRate * 4, X.sampleRate); for (let c = 0; c < 2; c++) { const z = b.getChannelData(c); let l = 0; for (let i = 0; i < z.length; i++) { l = l * .6 + (Math.random() * 2 - 1) * .4; z[i] = l * 1.6; } }
    const s = X.createBufferSource(); s.buffer = b; s.loop = true; const f = X.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .55; const g = X.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(o); s.start(); return { o, b, f, g };
  };
  const ok = () => !!C && dzSnd() && C.state !== 'closed', T0 = () => C.currentTime;
  const ramp = (p, v, t) => { const n = T0(); p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); p.linearRampToValueAtTime(v, n + t); };
  const tone = (f0, f1, t, v, at, ty) => { if (!ok()) return; const n = T0() + (at || 0), o = C.createOscillator(), g = C.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .008); g.gain.exponentialRampToValueAtTime(.0008, n + t); o.connect(g); g.connect(out); o.start(n); o.stop(n + t + .02); };
  const hit = (fr, t, v, at) => { if (!ok()) return; const n = T0() + (at || 0), s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = nz; f.type = 'highpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0008, n + t); s.connect(f); f.connect(g); g.connect(out); s.start(n, Math.random() * 2, t + .02); };
  const swell = (v, up, hold, down, fq) => { if (!ok()) return; const n = T0(), g = cr.gain, f = cf.frequency; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(v, n + up); g.setValueAtTime(v, n + up + hold); g.linearRampToValueAtTime(base, n + up + hold + down); f.cancelScheduledValues(n); f.setValueAtTime(f.value, n); f.linearRampToValueAtTime(fq, n + up); f.linearRampToValueAtTime(620, n + up + hold + down); };
  const stop = () => { clearInterval(iv); clearInterval(hv); clearInterval(dv); iv = hv = dv = null; if (!C) return; const c = C; C = null; try { out.gain.linearRampToValueAtTime(0, c.currentTime + .4); } catch (e) { } setTimeout(() => { try { c.close(); } catch (e) { } }, 600); };
  const api = {
    mk, stop,
    on() { if (!dzSnd() || C) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { C = new AC(); const m = mk(C); out = m.o; cr = m.g; cf = m.f; nz = m.b; base = .1; ramp(cr.gain, base, 1.5); if (C.state === 'suspended') C.resume().catch(() => { }); } catch (e) { C = null; return; }
      clearInterval(iv); iv = setInterval(() => { if (!document.querySelector('.sheet.dz')) stop(); else if (C && document.hidden && C.state === 'running') C.suspend(); else if (C && !document.hidden && C.state === 'suspended') C.resume().catch(() => { }); }, 400); },
    roar(k) { swell(Math.min(.62, .42 * k), .18, 1.1 * k, 2.6, 1150); }, hush() { swell(.03, .15, 1.2, 2.5, 380); }, hold() { swell(.05, .5, .8, 1.5, 500); }, calm() { base = .06; swell(.12, .5, 1, 3, 600); }, sad() { base = .025; api.drums(0); swell(.05, .8, 1, 2, 340); },
    whistle(n) { for (let i = 0; i < n; i++) { const t = i * .42, l = i === n - 1 ? .7 : .28; for (let j = 0; j < l / .035; j++) tone(j % 2 ? 2850 : 2700, j % 2 ? 2840 : 2720, .05, .07, t + j * .035, 'triangle'); } },
    kick() { tone(150, 45, .16, .7); hit(900, .06, .25); }, lamp() { [0, .35].forEach(t => { tone(90, 38, .3, .5, t); hit(2500, .05, .16, t); }); },
    heart(on) { if (!on) { clearInterval(hv); hv = null; return; } if (hv) return; const b = () => { tone(62, 40, .16, .75); tone(56, 36, .2, .55, .24); }; b(); hv = setInterval(b, 860); },
    drums(on) { clearInterval(dv); dv = null; if (!on) return; let n = 0; const bar = () => { if (n++ > 7) { clearInterval(dv); dv = null; return; } const q = .29; [0, 4].forEach(i => tone(i ? 74 : 92, i ? 48 : 58, .42, i ? .6 : .42, i * q / 2)); [0, 1.5, 3, 4, 5.5, 7].forEach(i => hit(1700, .07, .13, i * q / 2)); [2, 6].forEach(i => hit(3200, .04, .1, i * q / 2)); }; bar(); dv = setInterval(bar, 1160); }
  };
  return api;
})();
Object.assign(A, {
  dzend() { if (DZO) DZO.end(); }, dzans(x) { if (DZO && DZO.ans) DZO.ans(+x.i); },
  dzmute() { try { localStorage.setItem(DZKEY, dzSnd() ? '0' : '1'); } catch (e) { } if (dzSnd()) DZS.on(); else DZS.stop(); document.querySelectorAll('.dzm').forEach(b => { b.outerHTML = dzMute(); }); },
  dzset() { try { localStorage.setItem(DZKEY, dzSnd() ? '0' : '1'); } catch (e) { } render(); }
});
const dzSetPanel = () => panel('Som das decisões', '🏆', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">Torcida, bateria, apito e coração nas finais e nos mata-matas. Também dá para ligar e desligar dentro da partida.</div><button class="btn sm ${dzSnd() ? 'gold' : 'ghost'}" data-a="dzset">${dzSnd() ? 'Ligado' : 'Desligado'}</button></div>`);
// próxima fase do mata-mata do seu clube (só na carreira, onde o calendário diz qual é)
function dzNext(m) {
  try { if (G.lx) return lxNxN(); if (G.mode) return ''; const ev = G.cal[G.ci], C = ev && (ev.type === 'copa' ? null : getC(ev.k)), L = ev.type === 'copa' ? cupN() : C && !C.qual ? C.ko : null; return L && L[ev.stage + 1] || ''; } catch (e) { return ''; }
}
// sinalizadores e papel picado em volta do campo animado
function dzField(c, W, H, t, d, kit) {
  c.save(); c.globalCompositeOperation = 'lighter'; const col = d.k === 'fin' ? '255,196,70' : d.k === 'ko' ? '255,80,70' : '92,184,255';
  [[.08, .05], [.3, .04], [.55, .05], [.8, .04], [.18, .96], [.45, .97], [.7, .96], [.93, .95]].forEach(([x, y], i) => { const p = .45 + .4 * Math.sin(t * 1.3 + i * 2.1); if (p < .2) return; const r = H * .1 * (1 + .1 * Math.sin(t * 11 + i)), X = x * W, Y = y * H, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(255,240,215,${p})`); g.addColorStop(.2, `rgba(${col},${p * .7})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }); c.restore();
  if (t < 7) { const cl = [kit[0][0], kit[0][1], kit[1][0], '#ffffff']; for (let i = 0; i < 46; i++) { const x = (i * .618 % 1 + Math.sin(t * 1.5 + i) * .015) * W, y = ((i * .37 % 1) * -.6 + t * (.16 + (i % 5) * .03)) * H; c.globalAlpha = Math.min(1, 7 - t); c.fillStyle = cl[i % 4]; c.fillRect(x, y, 3, 2 + Math.abs(Math.cos(t * 4 + i)) * 2); } c.globalAlpha = 1; }
}

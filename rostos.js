/* Gestão FC: rosto desenhado de cada jogador. O mesmo nome dá sempre o mesmo rosto, em qualquer tela, save ou aparelho (nada fica gravado e não há Math.random).
   rsOf(nome, idade, fem) devolve os traços; rsHead desenha a cabeça num canvas; rsDisc monta a peça do campo (cabeça e ombros com a camisa) para jogadores.js;
   rsImg(p, px, fem) devolve uma imagem pronta para as outras telas. É desenho, não foto: RS_K dá o jeito de alguns jogadores conhecidos, os demais são sorteados pelo nome. */
'use strict';
const RSKEY = 'gestaofc_cabecas';
const rsMode = () => { try { const v = localStorage.getItem(RSKEY); return v === '0' ? 0 : v === '2' ? 2 : 3; } catch (e) { return 3; } };   // jogadores no campo: 0 bolinhas, 2 cabeças, 3 bonecos em 3D (bonecos.js)
const rsOn = () => rsMode() > 0;
const RS_SK = ['#f6d3b3', '#eabf94', '#d3a071', '#ad7446', '#80502d', '#5b3720'];
const RS_HR = { p: '#17120f', c: '#4d3019', l: '#d8ae56', r: '#a4501f', d: '#f0e2ae', g: '#8d8d8d' };
// cabelo: 0 careca, 1 curto, 2 topete, 3 black, 4 tranças, 5 longo, 6 raspado, 7 coque, 8 moicano, 9 cacheado. barba: 0 sem, 1 cheia, 2 cavanhaque, 3 por fazer
// nome: pele, cabelo, cor, barba
const RS_K = {}; `Erling Haaland07l0|Kylian Mbappé46p0|Lamine Yamal39p0|Gianluigi Donnarumma02c1|Pedri02c3|Jude Bellingham31p0|Vinícius Júnior56p0|Michael Olise39p0|Harry Kane01c3|Vitinha11c3|Ousmane Dembélé51p2|William Saliba56p0|Gabriel Magalhães41p1|Declan Rice01c3|Rodri01c0|Thibaut Courtois01c0|Lautaro Martínez11p1|Achraf Hakimi31p1|Nuno Mendes44p0|Khvicha Kvaratskhelia09c1|David Raya11p1|Bukayo Saka41p0|Alisson Becker02c1|Rúben Dias11c1|Bruno Fernandes11p1|Julián Álvarez01c0|Raphinha31p2|Federico Valverde01c0|Mike Maignan44p1|Joshua Kimmich01c0|Jamal Musiala39p0|Luis Díaz31p0|João Neves11c0|Bruno Guimarães21p1|Martin Ødegaard01l0|Moisés Caicedo51p0|Cole Palmer01c0|Virgil van Dijk37p1|Florian Wirtz01c0|Dominik Szoboszlai02c0|Alexander Isak31p0|Frenkie de Jong01l0|Ryan Gravenberch41p0|Marquinhos21p3|Victor Osimhen51d0|Viktor Gyökeres02l1|Alexis Mac Allister01r1|Marc Cucurella05c1|Phil Foden01c0|Jérémy Doku54p0|Bryan Mbeumo44p0|Lionel Messi11c1|Cristiano Ronaldo12p0|Mohamed Salah29p1|Kevin De Bruyne01l0|Robert Lewandowski01c0|Luka Modrić05c0|Neymar21p3|Arrascaeta11c1|Lucas Paquetá21p3|Pedro21p3|Memphis Depay44p1|Hugo Souza41p1|Weverton11p3|Flaco López11c1|Gustavo Gómez11p1|Bruno Henrique41p2|Vitor Roque31p0|Yuri Alberto11c1|Rodrigo Garro02c3|Jorginho01c1|Calleri12c1|Fábio11p3|Alex Sandro40p0|Hulk21p1|Casemiro21p3|Endrick41p0|Rodrygo41p0|Thiago Silva31p0`.split('|').forEach(x => { RS_K[x.slice(0, -4)] = x.slice(-4); });
const _rsM = new Map();
function rsOf(nm, age, fem) {
  const key = nm + '|' + (age > 33 ? 1 : 0) + (fem ? 'f' : ''); let f = _rsM.get(key); if (f) return f; let h = 2166136261; for (const c of String(nm)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  const r = lvRng(h || 1); r(); const pick = s => s[Math.floor(r() * s.length)], k = !fem && RS_K[nm];
  const sk = k ? +k[0] : +pick('00112223334455'), cor = k ? k[2] : pick(sk > 2 ? 'pppppppppppd' : sk ? 'ppppccccl' : 'pccccllr'), hr = k ? +k[1] : +pick(fem ? '55577755' + (sk > 2 ? '4433' : '99') : sk > 2 ? '1166663349281' : '11111222259167'), ba = k ? +k[3] : fem ? 0 : +pick('00001123333');
  f = { sk, hr: !k && !fem && age > 33 && r() < .3 ? 0 : hr, cor: !k && !fem && age > 35 && r() < .3 ? 'g' : cor, ba, ol: r(), bo: r(), lar: .95 + r() * .1, fx: fem ? r() < .3 : r() < .06 }; if (_rsM.size > 1500) _rsM.clear(); _rsM.set(key, f); return f;
}
const rsTom = (h, k) => jgMix(h, k < 0 ? '#000000' : '#ffffff', Math.abs(k));
function rsHead(c, R, f) {   // cabeça de frente centrada em 0,0; R = metade da altura
  const s = RS_SK[f.sk], hr = RS_HR[f.cor], w = R * .8 * f.lar, ell = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }, ink = 'rgba(8,10,14,.9)', H = f.hr;
  // o que fica atrás da cabeça
  if (H === 3) ell(0, -R * .3, w * 1.32, R * .98, hr); else if (H === 5) { ell(0, R * .02, w * 1.24, R * 1.02, hr); c.fillRect(-w * 1.2, 0, w * 2.4, R * .85); } else if (H === 7) ell(0, -R * 1.06, w * .42, R * .34, hr); else if (H === 4) for (let i = -3; i <= 3; i++) if (i) ell(i * w * .36, R * (.5 - Math.abs(i) * .04), w * .17, R * .62, hr);
  [-1, 1].forEach(k => ell(k * w * 1.0, R * .1, w * .2, R * .22, rsTom(s, -.14))); ell(0, 0, w, R, s);   // orelhas e rosto
  c.save(); c.beginPath(); c.ellipse(0, 0, w, R, 0, 0, 7); c.clip(); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(w * .5, -R, w, R * 2);
  if (f.ba === 1 || f.ba === 3) { c.globalAlpha = f.ba === 1 ? .95 : .3; c.fillStyle = f.cor === 'd' ? RS_HR.p : hr; c.beginPath(); c.moveTo(-w * 1.1, R * .08); c.quadraticCurveTo(-w * .62, R * .42, -w * .42, R * .3); c.quadraticCurveTo(0, R * .2, w * .42, R * .3); c.quadraticCurveTo(w * .62, R * .42, w * 1.1, R * .08); c.lineTo(w * 1.1, R * 1.1); c.lineTo(-w * 1.1, R * 1.1); c.fill(); c.globalAlpha = 1; }
  if (f.ba === 2) ell(0, R * .72, w * .34, R * .3, f.cor === 'd' ? RS_HR.p : hr);
  // cabelo
  c.fillStyle = hr; const testa = y => { c.beginPath(); c.moveTo(-w * 1.1, R * .04); c.quadraticCurveTo(-w * .86, R * y, -w * .5, R * (y - .04)); c.quadraticCurveTo(0, R * (y - .14), w * .5, R * (y - .04)); c.quadraticCurveTo(w * .86, R * y, w * 1.1, R * .04); c.lineTo(w * 1.1, -R * 1.1); c.lineTo(-w * 1.1, -R * 1.1); c.fill(); };
  if (H === 6) { c.globalAlpha = .62; testa(-.46); c.globalAlpha = 1; } else if (H === 8) { c.globalAlpha = .4; testa(-.46); c.globalAlpha = 1; c.fillRect(-w * .32, -R * 1.1, w * .64, R * .72); } else if (H) testa(H === 5 || H === 7 ? -.5 : -.42);
  if (H === 4) { c.strokeStyle = rsTom(s, -.1); c.lineWidth = R * .07; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w * .34, -R * .5); c.lineTo(i * w * .2, -R); c.stroke(); } }
  c.restore();
  if (H === 2) { c.fillStyle = hr; c.beginPath(); c.moveTo(-w * .86, -R * .52); c.quadraticCurveTo(-w * .8, -R * 1.34, w * .3, -R * 1.24); c.quadraticCurveTo(w * 1.05, -R * 1.1, w * .86, -R * .5); c.quadraticCurveTo(w * .2, -R * .86, -w * .86, -R * .52); c.fill(); }
  else if (H === 9) for (let i = 0; i < 8; i++) { const a = Math.PI * (1.02 + i * .137); ell(Math.cos(a) * w * .93, Math.sin(a) * R * .86, w * .3, R * .27, hr); }
  else if (H === 8) { c.fillStyle = hr; c.beginPath(); c.ellipse(0, -R * .86, w * .32, R * .34, 0, 0, 7); c.fill(); }
  if (f.fx && H) { c.strokeStyle = '#ffffff'; c.lineWidth = R * .13; c.beginPath(); c.ellipse(0, -R * .1, w * .98, R * .5, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
  // olhos, sobrancelhas, nariz e boca
  [-1, 1].forEach(k => { ell(k * w * .4, R * .08, w * .2, R * .13, '#ffffff'); ell(k * w * .38, R * .09, w * .11, R * .115, ink); c.strokeStyle = H === 0 || f.cor === 'd' ? '#2a1c12' : hr; c.lineWidth = R * .085; c.lineCap = 'round'; c.beginPath(); c.moveTo(k * w * .62, -R * (.14 + f.ol * .05)); c.lineTo(k * w * .2, -R * .18); c.stroke(); });
  c.strokeStyle = rsTom(s, -.32); c.lineWidth = R * .07; c.beginPath(); c.moveTo(0, R * .14); c.lineTo(w * .1, R * .36); c.lineTo(-w * .04, R * .38); c.stroke();
  c.strokeStyle = f.ba === 1 || f.sk > 3 ? '#e9a99a' : '#8c3f36'; c.lineWidth = R * .09; c.beginPath(); c.arc(0, R * (.5 - f.bo * .03), w * .27, .35, Math.PI - .35); c.stroke();
}
function rsBody(c, r, a, b, q) {   // ombros com a camisa do clube, na base da peça
  const p = k => { c.beginPath(); c.moveTo(-r * 1.08 * k, r * 1.02 * k); c.quadraticCurveTo(-r * 1.1 * k, r * .3, -r * .42, r * .22); c.lineTo(r * .42, r * .22); c.quadraticCurveTo(r * 1.1 * k, r * .3, r * 1.08 * k, r * 1.02 * k); c.quadraticCurveTo(0, r * 1.26 * k, -r * 1.08 * k, r * 1.02 * k); c.closePath(); };
  c.fillStyle = 'rgba(6,14,10,.9)'; p(1.08); c.fill(); c.save(); p(1); c.clip(); c.translate(0, r * .55); jgPaint(c, r * 1.12, a, b, q); c.restore(); c.save(); p(1); c.strokeStyle = q ? jgRim(a, b, q) : b; c.lineWidth = Math.max(.8, r * .13); c.stroke(); c.restore();
}
// peça do campo: devolve [canvas, metade do lado], como jgDisc
function rsDisc(r, z, a, b, q, num, f) {
  const m = Math.ceil(r * 1.75), cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(m * 2 * z); const c = cv.getContext('2d'); c.scale(z, z); c.translate(m, m); rsBody(c, r, a, b, q);
  c.save(); c.translate(0, -r * .42); c.lineJoin = 'round'; const R = r * .86; c.shadowColor = 'rgba(4,8,6,.95)'; c.shadowBlur = Math.max(1, r * .12) * z; rsHead(c, R, f); c.shadowColor = 'transparent'; rsHead(c, R, f); c.restore();
  if (num && r >= 9) { const px = r * .78, lt = q || jgLum(a) < .6; c.font = `700 ${px}px Rajdhani,'Arial Narrow',system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = lt ? 'rgba(8,10,14,.95)' : 'rgba(255,255,255,.95)'; c.lineWidth = px * .28; c.strokeText(num, 0, r * .86); c.fillStyle = lt ? '#ffffff' : '#0b0f14'; c.fillText(num, 0, r * .86); }
  return [cv, m];
}
const _rsI = new Map();
function rsImg(p, px, fem) {   // para as outras telas: imagem (data:) do rosto do jogador p, com a camisa do clube dele
  const t = p.club != null && T(p.club), k = p.name + '|' + (p.age > 33 ? 1 : 0) + '|' + px + '|' + (t ? t.id : '') + (fem ? 'f' : ''); let u = _rsI.get(k); if (u) return u; const K = t ? pchKits(t, t)[0] : ['#8b93a1', '#ffffff'];
  u = rsDisc(px / 3.5, 2, K[0], K[1], t ? jgPat(t) : null, '', rsOf(p.name, p.age, fem))[0].toDataURL(); if (_rsI.size > 300) _rsI.clear(); _rsI.set(k, u); return u;
}
Object.assign(A, { rsset(d) { try { localStorage.setItem(RSKEY, d.v); } catch (e) { } if (d.v === '3') BN.off = false; render(); } });

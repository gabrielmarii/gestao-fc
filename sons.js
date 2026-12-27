/* Gestão FC: os sons das partidas (torcida, apito, chute, passe, dividida, rede, trave, defesa, cartões, VAR, chuva, coração e o eco do estádio).
   smOn(o) é chamada por liveCoach, liveMatch e xLive (index.html) e por ddOpen (temporada.js) depois de abrir a tela. O campo animado (pchMake) avisa
   cada lance por SM.ev; o placar avisa os gols por SM.gol; finais e mata-matas (decisao.js) usam SM.pk, SM.heart, SM.hold e SM.end.
   Aqui só há som: nada muda o resultado e o acaso é próprio (SMR), porque a temporada online depende do Math.random com semente.
   Variações, cantos extras, trovão, fogos e a festa do título vêm do mais.mp3 (XB), abertos só quando a partida pede; narrador, músicas e menus ficam em trilha.js (TR).
   sons.mp3 junta todos os sons e SOMS diz onde cada um começa: ferramentas/montar-sons.py monta os dois. Sem o arquivo, o aparelho faz um som simples. */
'use strict';
// Os sons do sons.mp3 foram gerados no plano grátis do ElevenLabs: uso não comercial e com crédito (está em Config. › Sons da partida). Para uma versão
// de loja, gere de novo num plano pago e troque o arquivo, ou deixe SOM_LIB em false: o crédito some e só tocam os sons feitos pelo aparelho.
const SOM_LIB = true;
const SOMS = { fundo: [0.08, 15], canto: [15.39, 20], cantoeu: [35.7, 16], pequena: [52.01, 14], gol: [66.24, 8], lamento: [74.39, 3.4], quase: [77.94, 3.2], vaia: [81.29, 4.8], aplauso: [86.24, 5.6], ataque: [91.99, 3.7], apito: [95.84, 0.75], fim: [96.74, 3], chute: [99.89, 0.35], trave: [100.39, 1.1], defesa: [101.64, 0.4], rede: [102.19, 0.8] };
const SMKEY = 'gestaofc_som', SMVOL = 'gestaofc_som_vol', SMVS = [['Baixo', .4], ['Médio', .7], ['Alto', 1]];
const smSnd = () => { try { return localStorage.getItem(SMKEY) !== '0'; } catch (e) { return true; } };
const smVol = () => { let v = null; try { v = localStorage.getItem(SMVOL); } catch (e) { } return v === '0' || v === '2' ? +v : 1; };
const SMR = lvRng(Date.now() % 4294967296);

const SM = (() => {
  let C = null, out = null, cr = null, fx = null, ec = null, nz = null, nf = null, ng = null, buf = null, ld = null, beds = null, rain = null, iv = null, hv = null, dv = null, zz = null;
  let S = null, base = .1, cool = {}, live = [], mood = 0, sing = 0, nextSing = 0, silent = 0, endAt = 0, trial = 0;   // S: a partida aberta; mood: agitação da torcida (0 a 1)
  let XB = {}, ult = {}, canto = 'canto', saida = null;   // XB: sons do mais.mp3 já abertos; ult: última variação tocada; canto: o que a torcida canta agora
  const VARS = { gol: ['gol2', 'gol3'], quase: ['quase2', 'quase3'], vaia: ['vaia2'], chute: ['chute2', 'chute3'], toque: ['toque2', 'toque3'], carrinho: ['carrinho2'] }, LACO = ['canto2', 'canto3', 'bateria'];
  const now = () => C.currentTime, ok = () => !!C && !!S && smSnd() && C.state !== 'closed';
  const ramp = (p, v, t) => { const n = now(); p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); p.linearRampToValueAtTime(v, n + t); };
  const mesa = () => {   // mesa de som: torcida (cr) e campo (fx) passam pelo volume geral (out) e por um limitador
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; C = new AC();
    out = C.createGain(); out.gain.value = 0; const cp = C.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 6; cp.attack.value = .004; cp.release.value = .22; out.connect(cp); cp.connect(C.destination); saida = cp;
    cr = C.createGain(); cr.connect(out); fx = C.createGain(); fx.connect(out);
    { const n = Math.floor(C.sampleRate * .9), ir = C.createBuffer(1, n, C.sampleRate), d = ir.getChannelData(0), q = C.createConvolver(); let l = 0; for (let i = Math.floor(C.sampleRate * .03); i < n; i++) { l = l * .55 + (SMR() * 2 - 1) * .45; d[i] = l * Math.pow(1 - i / n, 3.2); } q.buffer = ir; ec = C.createGain(); ec.gain.value = 0; fx.connect(ec); ec.connect(q); q.connect(out); }   // eco do estádio: apito, chute e trave batem nas arquibancadas
    nz = C.createBuffer(1, C.sampleRate * 4, C.sampleRate); const z = nz.getChannelData(0); let l = 0; for (let i = 0; i < z.length; i++) { l = l * .6 + (SMR() * 2 - 1) * .4; z[i] = l * 1.6; }
    const s = C.createBufferSource(); s.buffer = nz; s.loop = true; nf = C.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 620; nf.Q.value = .55; ng = C.createGain(); ng.gain.value = 0; s.connect(nf); nf.connect(ng); ng.connect(cr); s.start(); return true;
  };
  const load = () => {   // uma vez por visita: baixa e abre o sons.mp3
    if (!SOM_LIB || buf || ld) return ld || Promise.resolve();
    return ld = fetch('sons.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((y, n) => { const p = C.decodeAudioData(b, y, n); if (p && p.catch) p.catch(n); })).then(b => { buf = b; if (S) { ramp(ng.gain, 0, 1.2); bedsOn(); } }).catch(() => { ld = null; });
  };
  const pan = p => { if (!C.createStereoPanner) return null; const n = C.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, p)); return n; };
  const fonte = k => {   // sorteia uma variação do som, sem repetir a última
    const l = [k, ...(VARS[k] || [])].filter(x => SOMS[x] || XB[x]), q = l.length > 1 ? l.filter(x => x !== ult[k]) : l, v = ult[k] = q[Math.floor(SMR() * q.length)]; return SOMS[v] ? { b: buf, o: SOMS[k][0], d: SOMS[k][1] } : XB[v];
  };
  // um som do arquivo. o: { p lado (-1 a 1), at atraso, r velocidade, t torcida (vem dos dois lados), cd intervalo mínimo }. Devolve false se o arquivo não está pronto
  const shot = (k, v, o = {}) => {
    if (!ok() || !(SOMS[k] ? buf : XB[k])) return false; const n = now(), at = n + (o.at || 0); if (cool[k] > n) return true; cool[k] = n + (o.cd == null ? .12 : o.cd); if (v <= .004) return true; live = live.filter(x => x.e > n); if (live.length > 26) return true;
    const f = fonte(k), st = f.o, du = f.d, one = (p, r, d) => { const s = C.createBufferSource(), g = C.createGain(), q = pan(p); s.buffer = f.b; s.playbackRate.value = r; g.gain.value = v; s.connect(g); if (q) { g.connect(q); q.connect(o.t ? cr : fx); } else g.connect(o.t ? cr : fx); s.start(at + d, st, du); live.push({ s, g, k, e: at + d + du / r }); };
    const r = o.r || .97 + SMR() * .06; if (o.t && C.createStereoPanner) { one((o.p || 0) - .55, r, 0); one((o.p || 0) + .55, r * .985, .021); } else one(o.p || 0, r, 0); return true;
  };
  const cut = (ks, t) => { if (!C) return; const n = now(); live.forEach(x => { if (ks && !ks.includes(x.k)) return; try { x.g.gain.cancelScheduledValues(n); x.g.gain.setTargetAtTime(0, n, t / 3); x.s.stop(Math.max(n, x.e - 99) + t + .1); } catch (e) { } }); };
  // sons de fundo: o mesmo trecho em dois pontos diferentes, um de cada lado, para a torcida cercar quem ouve
  const bedsOn = () => {
    if (!buf || beds || !S) return; beds = {};
    ['fundo', 'pequena', 'canto', ...LACO.filter(b => XB[b])].forEach(bedOn); mix(1.2);
  };
  const bedOn = b => {
    { const x = XB[b], [st, du] = x ? [x.o, x.d] : SOMS[b === 'canto' && S.eu ? 'cantoeu' : b], ca = b === 'canto' || LACO.includes(b), g = C.createGain(), ss = []; g.gain.value = 0; g.connect(cr);
      (ca || !C.createStereoPanner ? [0] : [-.7, .7]).forEach((p, i) => { const s = C.createBufferSource(), q = p ? pan(p) : null; s.buffer = x ? x.b : buf; s.loop = true; s.loopStart = st; s.loopEnd = st + du; if (q) { s.connect(q); q.connect(g); } else s.connect(g); s.start(0, st + (i ? du * .46 : 0)); ss.push(s); }); beds[b] = { g, ss }; }
  };
  const outro = () => { const l = ['canto', ...LACO].filter(b => beds && beds[b] && b !== canto); if (l.length) canto = l[Math.floor(SMR() * l.length)]; };   // a torcida muda de música
  // sons extras desta partida: poucos por vez, porque cada um aberto ocupa memória
  const extras = () => {
    if (!SOM_LIB || S.cl) return; const s0 = S, l = ['chute2', 'toque', 'carrinho', 'chute3', 'toque2', 'toque3', 'carrinho2']; if (S.sz > .1) l.push('gol2', 'gol3', 'quase2', 'quase3', 'vaia2'); if (S.sz > .3) { l.push('ole'); if (!S.eu) { const q = LACO.slice(); q.splice(Math.floor(SMR() * 3), 1); l.push(...q); } if (S.riv) l.push('provoca'); if (S.dz) l.push('contagem', 'sinal'); if (S.fin) l.push('fogos', 'festa'); } if (S.wet) l.push('trovao');
    l.reduce((p, k) => p.then(() => S !== s0 ? null : TR.abre('mais', k).then(x => { if (S !== s0) return; XB[k] = x; if (LACO.includes(k) && beds) { bedOn(k); mix(.5); } }).catch(() => { })), Promise.resolve());
  };
  const bedsOff = () => { if (!beds) return; Object.values(beds).forEach(b => b.ss.forEach(s => { try { s.stop(); } catch (e) { } })); beds = null; };
  const mix = t => {   // quanto cada fundo toca agora
    if (!ok() || !beds) return; const n = now(), q = n < silent ? .45 : 1, m = S.over ? .55 : S.ht ? .5 : 1, big = S.sz;
    ramp(beds.fundo.g.gain, big * (.62 + .5 * mood) * q * m, t); ramp(beds.pequena.g.gain, S.cl ? 0 : (1 - big) * (.85 + .3 * mood) * m, t); ['canto', ...LACO].forEach(b => { if (beds[b]) ramp(beds[b].g.gain, b === canto && sing && n >= silent && !S.ht ? Math.max(0, big - .25) * (S.dz ? .62 : .42) * (S.over ? .8 : 1) : 0, sing ? Math.max(t, 2.2) : Math.max(t, 1.4)); });
  };
  const chuva = () => { if (rain) { try { rain.stop(); } catch (e) { } rain = null; } if (!S || !S.wet) return; const f = C.createBiquadFilter(), g = C.createGain(); rain = C.createBufferSource(); rain.buffer = nz; rain.loop = true; f.type = 'highpass'; f.frequency.value = 2600; g.gain.value = S.wet; rain.connect(f); f.connect(g); g.connect(fx); rain.start(); };
  // sons feitos pelo aparelho: reserva para quando o arquivo não abre, e os que são sempre assim (coração, VAR)
  const tone = (f0, f1, t, v, at, ty) => { if (!ok()) return; const n = now() + (at || 0), o = C.createOscillator(), g = C.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .008); g.gain.exponentialRampToValueAtTime(.0008, n + t); o.connect(g); g.connect(fx); o.start(n); o.stop(n + t + .02); };
  const hit = (fr, t, v, at) => { if (!ok()) return; const n = now() + (at || 0), s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = nz; f.type = 'highpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0008, n + t); s.connect(f); f.connect(g); g.connect(fx); s.start(n, SMR() * 2, t + .02); };
  const swell = (v, up, hold, down, fq) => { if (!ok() || buf || S.cl) return; const n = now(), g = ng.gain, f = nf.frequency; v *= S.sz * .7 + .3; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(v, n + up); g.setValueAtTime(v, n + up + hold); g.linearRampToValueAtTime(base, n + up + hold + down); f.cancelScheduledValues(n); f.setValueAtTime(f.value, n); f.linearRampToValueAtTime(fq, n + up); f.linearRampToValueAtTime(620, n + up + hold + down); };
  const pip = (n, at) => { for (let i = 0; i < n; i++) { const t = (at || 0) + i * .42, l = i === n - 1 ? .7 : .28; for (let j = 0; j < l / .035; j++) tone(j % 2 ? 2850 : 2700, j % 2 ? 2840 : 2720, .05, .07, t + j * .035, 'triangle'); } };
  const drums = on => { clearInterval(dv); dv = null; if (!on || buf) return; let n = 0; const bar = () => { if (n++ > 7) { clearInterval(dv); dv = null; return; } const q = .29; [0, 4].forEach(i => tone(i ? 74 : 92, i ? 48 : 58, .42, i ? .6 : .42, i * q / 2)); [0, 1.5, 3, 4, 5.5, 7].forEach(i => hit(1700, .07, .13, i * q / 2)); [2, 6].forEach(i => hit(3200, .04, .1, i * q / 2)); }; bar(); dv = setInterval(bar, 1160); };
  // de quem é a reação: 1 a torcida da casa gostou, -1 não gostou. No campo neutro a referência é o seu time
  const side = s => s === (S.neu ? S.my : 0) ? 1 : -1, K = () => S.cl ? 0 : .3 + .7 * S.sz, crowd = (k, v, o) => shot(k, v * K(), Object.assign({ t: 1, cd: .8 }, o));
  const lider = () => { const c = S.neu ? S.my : 0; return S.sc[c] - S.sc[1 - c]; };   // saldo do time da torcida
  const hot = (m, sec) => { mood = Math.max(mood, m); if (sec) silent = 0; mix(.4); };
  const away = v => S.cl ? 0 : crowd('gol', v * (S.neu ? 1.9 : 1), { p: S.neu ? .4 : .6, cd: 1 });   // o setor visitante
  const stop = () => {
    clearInterval(iv); clearInterval(hv); clearInterval(dv); iv = hv = dv = null; S = null; if (!C) return; ramp(out.gain, 0, .4); clearTimeout(zz);
    zz = setTimeout(() => { bedsOff(); cut(null, .05); if (rain) { try { rain.stop(); } catch (e) { } rain = null; } XB = {}; if (C && !TR.toca()) C.suspend().catch(() => { }); }, 600); TR.cala();
  };
  const tick = () => {
    if (!S) return; if (!document.querySelector('.sheet.live') && Date.now() > trial) { stop(); return; }
    if (document.hidden) { if (C.state === 'running') C.suspend().catch(() => { }); return; } if (C.state === 'suspended') C.resume().catch(() => { });
    const n = now(); mood = Math.max(S.dz ? .3 : 0, mood - .035); const mn = $('#mn'), mi = mn ? parseInt(mn.textContent, 10) : 0; if (mi) S.min = mi; if (S.wet && XB.trovao && n > S.tr) { shot('trovao', (S.wet > .04 ? .7 : .4) * (.7 + SMR() * .3), { cd: 6, p: SMR() * 1.2 - .6, r: .85 + SMR() * .25 }); S.tr = n + (S.wet > .04 ? 18 : 40) + SMR() * 30; }
    if (n > nextSing) { if (!sing && S.riv && XB.provoca && !S.over && lider() >= 0 && SMR() < .5) { crowd('provoca', .7, { cd: 9 }); nextSing = n + 9; return; } if (!sing) outro(); sing = sing ? 0 : 1; nextSing = n + (sing ? 24 + SMR() * 20 : S.dz ? 7 + SMR() * 8 : 16 + SMR() * 22); mix(1); return; }
    if (S.over && endAt && n > endAt) { sing = 0; nextSing = 1e9; endAt = 0; } mix(.5);
  };
  const api = {
    // o: { my seu lado, pub público (pubOf), wx clima, ind ginásio, yth base, eu torcida da Europa, dz decisão, k competição }
    on(o) {
      const p = o.pub, n = p && p.n; S = { my: o.my, neu: !!(p && p.neu), cl: !!(p && p.cl), dz: !!o.dz, fin: !!(o.dz && o.dz.k === 'fin' && !o.dz.p3), eu: !!o.eu, yth: !!o.yth, T: o.T || ['', ''], k: o.k || null, riv: !!(o.T && !o.yth && rivNm(o.T[0], o.T[1])), sc: (o.sc || [0, 0]).slice(), min: 0, tr: 0, wet: o.ind || !o.wx ? 0 : o.wx.k === 'tem' ? .05 : o.wx.k === 'chu' ? .032 : 0, over: 0, ht: 0,
        sz: p && p.cl ? 0 : o.yth || o.ind ? .16 : n && !(p.neu) ? Math.max(.08, Math.min(1, (Math.log10(Math.max(300, n)) - 2.9) / 1.6)) : .9 };   // 800 pessoas = 0, 8 mil = .63, 32 mil = 1
      S.d = S.sc[0] - S.sc[1]; S.atras = S.sc[S.my] < S.sc[1 - S.my]; if (!smSnd()) return; try { if (!C && !mesa()) return; } catch (e) { C = null; return; }
      clearTimeout(zz); cool = {}; XB = {}; ult = {}; canto = 'canto'; S.tr = now() + 8 + SMR() * 12; mood = S.dz ? .5 : .2; sing = S.dz ? 1 : 0; nextSing = now() + (sing ? 26 : 5 + SMR() * 8); silent = 0; endAt = 0; base = S.cl ? 0 : S.dz ? .1 : .07; if (C.state === 'suspended') C.resume().catch(() => { });
      bedsOff(); cut(null, .2); ramp(out.gain, SMVS[smVol()][1], .5); ec.gain.value = o.ind ? .3 : S.cl ? .34 : .08 + .16 * S.sz; chuva(); if (buf) bedsOn(); else ramp(ng.gain, base * (S.sz * .7 + .3), 1.5); load().then(() => { if (S) extras(); }); TR.on(S); clearInterval(iv); iv = setInterval(tick, 500);
    },
    stop, mesa() { try { return C || mesa() ? { C, saida, fx } : null; } catch (e) { C = null; return null; } }, viva: () => !!S,
    baixa(at, d) { if (!ok()) return; const n = now() + at; cr.gain.cancelScheduledValues(now()); cr.gain.setTargetAtTime(.6, n, .08); cr.gain.setTargetAtTime(1, n + d, .25); },   // a torcida baixa um pouco enquanto o narrador fala
    vol() { TR.vol(); if (C && S) ramp(out.gain, SMVS[smVol()][1], .2); },
    ini() { if (!S) return; const go = () => { if (!ok()) return; shot('apito', .5, { cd: 1 }) || pip(1); crowd('aplauso', .5, { at: .25 }); hot(.6); TR.nar('ini', 0, S); if (S.dz) setTimeout(() => { if (S) { crowd('sinal', .5, { cd: 5 }); if (S.fin) crowd('fogos', .7, { at: .8, cd: 8 }); } }, 2500); }; if (buf || !SOM_LIB) go(); else { let d = 0; const f = () => { if (!d++) go(); }; load().then(f); setTimeout(f, 1200); } },   // espera o arquivo abrir, no máximo 1,2 s
    // lances do campo. s: time do lance (nas faltas e cartões, quem cometeu); x: posição no campo, de 0 a 1
    ev(k, s, x) {
      if (!ok()) return; const h = side(s), p = x == null ? 0 : (x - .5) * .9; TR.nar(k, s, S);
      if (k === 'toque') { (XB.toque ? shot('toque', .2 + SMR() * .12, { p, cd: .16, r: .92 + SMR() * .2 }) : shot('chute', .09 + SMR() * .05, { p, cd: .16, r: 1.05 + SMR() * .25 })); if (h > 0 && lider() >= 3 && S.min >= 55 && XB.ole) crowd('ole', .6, { cd: 1.5 }); return; }
      if (k === 'chute' || k === 'cruz') { shot('chute', k === 'chute' ? .95 : .5, { p, r: .92 + SMR() * .1 }) || (tone(150, 45, .16, .7), hit(900, .06, .25)); if (k === 'chute') tone(130, 42, .15, .32); return; }
      if (k === 'div') { if (!shot('carrinho', .5, { p, cd: .5, r: .92 + SMR() * .18 })) hit(500, .12, .2); return; }
      if (k === 'rede') { shot('rede', .85, { p }) || hit(2400, .25, .12); if (S.sz > .1) tone(84, 30, .5, .3 * S.sz, .05); return; }
      if (k === 'atk') { crowd('ataque', h > 0 ? .62 : .3, { cd: 2.2 }); hot(h > 0 ? .7 : .4); swell(.16, .9, .4, 1.6, 800); }
      else if (k === 'sv') { shot('defesa', .85, { p, cd: .3 }) || hit(700, .08, .3); if (h > 0) crowd('quase', .6, { at: .08 }); else crowd('aplauso', .6, { at: .15 }); swell(.24, .15, .4, 1.4, 900); hot(.6); }
      else if (k === 'pt') { shot('trave', 1, { p, cd: .4 }) || tone(900, 860, .5, .22, 0, 'triangle'); crowd('quase', h > 0 ? 1 : .5, { at: .06 }); swell(.32, .12, .5, 1.6, 950); hot(.8); }
      else if (k === 'wd') { crowd('quase', h > 0 ? .7 : .22); swell(.22, .15, .3, 1.4, 850); hot(.5); }
      else if (k === 'fl') { shot('apito', .3, { cd: .5 }) || pip(1); if (h < 0) crowd('vaia', .25, { at: .3, cd: 4 }); }
      else if (k === 'y') { shot('apito', .38, { cd: .5 }) || pip(1); crowd(h > 0 ? 'vaia' : 'aplauso', h > 0 ? .55 : .45, { at: .5, cd: 2 }); }
      else if (k === 'r') { shot('apito', .46, { cd: .5 }) || pip(1); if (h > 0) { crowd('vaia', 1, { at: .35 }); crowd('lamento', .6, { at: .2 }); } else crowd('gol', .4, { at: .4 }); swell(.3, .3, .8, 2, h > 0 ? 420 : 1000); hot(.8); }
      else if (k === 'cn') { if (h > 0) crowd('aplauso', .42, { cd: 3 }); }
      else if (k === 'i') crowd('lamento', .3, { cd: 3 });
      else if (k === 'tenso') { crowd('ataque', .8, { cd: 2 }); hot(.9); swell(.14, .5, 1, 1.5, 700); }
      else if (k === 'pen') { shot('apito', .5, { cd: .5 }) || pip(1); crowd(h > 0 ? 'gol' : 'vaia', h > 0 ? .4 : .85, { at: .25 }); hot(.9); }
      else if (k === 'var') { [0, .22].forEach(t => tone(1180, 1175, .12, .1, t)); silent = now() + 3; mix(.6); }
      else if (k === 'conta') { if (lider() === 1 && XB.contagem) { sing = 0; nextSing = now() + 12; mix(.6); crowd('contagem', .95, { cd: 60 }); } }   // decisão nos últimos minutos: a torcida conta o tempo
      else if (k === 'hyd') crowd('aplauso', .3, { cd: 4 });
      else if (k === 'ht') { shot('fim', .42, { cd: 2 }) || pip(2); S.ht = 1; crowd(S.neu || !S.d ? 'aplauso' : S.d > 0 ? 'aplauso' : 'vaia', .5, { at: 1.2 }); mix(3); }
      else if (k === 'h2') { S.ht = 0; shot('apito', .46, { cd: .5 }) || pip(1); crowd('aplauso', .4, { at: .3 }); hot(.5); }
    },
    // onde está a bola (campo, a cada meio segundo): s tem a posse, a vai de 0 (defesa) a 1 (área do rival). A torcida sobe junto com o ataque e assobia quando o visitante prende a bola
    bola(s, a) {
      if (!ok() || S.cl || S.ht || S.over) return; const h = side(s), k = Math.max(0, (a - .5) / .45); if (h > 0) { S.pr = 0; if (now() >= silent) mood = Math.max(mood, Math.min(.72, k * .75)); if (k > .75) crowd('ataque', .26, { cd: 7 }); }
      else { S.pr = (S.pr || 0) + 1; if (k > .7) mood = Math.max(mood, .35); if (S.pr > 14 && S.sz > .3 && !S.neu) { S.pr = 0; crowd('vaia', .2, { cd: 16 }); } }
    },
    rep(i, x) {   // replay do gol: 0 a vinheta, 1 a batida em câmera lenta
      if (!ok()) return; const n = now(); if (!i) { const w = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); w.buffer = nz; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(400, n); f.frequency.exponentialRampToValueAtTime(3200, n + .32); g.gain.setValueAtTime(.0008, n); g.gain.exponentialRampToValueAtTime(.3, n + .22); g.gain.exponentialRampToValueAtTime(.0008, n + .45); w.connect(f); f.connect(g); g.connect(fx); w.start(n, SMR() * 2, .5); }
      else { shot('chute', .7, { p: (x - .5) * .9, r: .55, cd: 0 }); tone(90, 34, .35, .4); }
    },
    gol(s, n) {   // o placar mudou: n > 0 gol, n < 0 gol anulado
      if (!S) return; const h = side(s); S.d += s ? -n : n; S.sc[s] = Math.max(0, S.sc[s] + n); if (S.sc[S.my] < S.sc[1 - S.my]) S.atras = 1; if (!ok()) return; TR.nar(n < 0 ? 'anulado' : 'gol', s, S); cut(['ataque', 'quase', 'gol', 'contagem', 'provoca', 'ole'], .25); cool.gol = 0;
      if (n < 0) { if (h > 0) { crowd('lamento', 1); crowd('vaia', .9, { at: .8 }); silent = now() + 6; } else crowd('gol', .5); swell(h > 0 ? .06 : .3, .3, .8, 2, h > 0 ? 380 : 950); mix(.5); return; }
      if (h > 0) { crowd('gol', 1.15, { r: .98 + SMR() * .05 }); crowd('aplauso', .6, { at: 5 }); if (S.dz) crowd('sinal', .5, { at: 1.6, cd: 5 }); hot(1, 1); if (!sing) outro(); sing = 1; nextSing = now() + 34; swell(.44, .16, 1.3, 2.8, 1150); }
      else { crowd('lamento', .95); away(s === S.my ? .42 : .2); mood = 0; silent = now() + (s === S.my ? 9 : 14); sing = 0; nextSing = silent + 6 + SMR() * 10; mix(.35); swell(.04, .15, 1.2, 2.5, 380); }
    },
    pk(s, res) {   // cobrança da disputa de pênaltis: 'g' gol, 'sv' defesa, 'wd' para fora
      if (!ok()) return; const h = side(s); cut(['ataque'], .2); if (res === 'sv') shot('defesa', 1, { cd: .3 }) || hit(700, .08, .3); if (res === 'g') shot('rede', .8); TR.nar('pk', s, S, res);
      if (res === 'g' ? h > 0 : h < 0) { crowd('gol', res === 'g' ? .85 : 1, { r: 1.03, cd: .5 }); swell(.4, .18, 1, 2.6, 1150); } else { crowd('lamento', .9, { cd: .5 }); away(.24); swell(.03, .15, 1.2, 2.5, 380); }
    },
    end(w, big) {   // fim de jogo. w: 0 mandante venceu, 1 visitante, -1 empate; big: 2 título, 1 vaga
      if (!S || S.over) return; S.over = 1; S.ht = 0; if (!ok()) return; api.heart(false); cut(['ataque', 'contagem', 'provoca', 'ole'], .3); TR.para(.5); TR.nar('fim', w, S, big); shot('apito', .5, { cd: 1 }); shot('fim', .5, { at: .5, cd: 1 }) || pip(3); const h = w < 0 ? 0 : side(w), at = 1.1;
      if (h > 0) { crowd('gol', big ? 1.2 : .7, { at }); crowd('aplauso', .9, { at: at + 3 }); if (big === 2) { crowd('gol', .9, { at: at + 6.5, cd: 0 }); crowd('festa', 1, { at: at + 5, cd: 20 }); crowd('fogos', .9, { at: at + 2, cd: 10 }); setTimeout(() => { if (S && S.over) crowd('fogos', .8, { cd: 0 }); }, 14000); } sing = 1; nextSing = 1e9; endAt = now() + (big === 2 ? 60 : 18); mood = 1; swell(.5, .18, 1.6, 3, 1150); if (big) drums(1); }
      else if (h < 0) { sing = 0; nextSing = 1e9; crowd('lamento', .8, { at }); if (!S.neu && !big) crowd('vaia', .8, { at: at + 1.2 }); else crowd('aplauso', .5, { at: at + 2.5 }); if (w === S.my || S.neu) crowd('gol', big ? .5 : .3, { at: at + .3, p: .5 }); if (w === S.my && big === 2) crowd('festa', .55, { at: at + 3, p: .4, cd: 20 }); mood = 0; swell(.05, .8, 1, 2, 340); }
      else { sing = 0; nextSing = 1e9; crowd('aplauso', .6, { at }); swell(.1, .4, 1, 2, 600); } mix(2);
    },
    sub(s) { if (ok()) TR.sub(s, S); }, tec(i) { if (ok()) TR.tec(i); }, penais() { if (ok()) TR.nar('pks', 0, S); },   // troca, grito do técnico e começo da disputa
    kick() { api.ev('chute', 0); }, hold() { if (!ok()) return; silent = now() + 1.6; mix(.5); crowd('ataque', .4, { cd: 1.5 }); swell(.05, .5, .8, 1.5, 500); }, calm() { drums(0); mood = 0; mix(3); },
    heart(on) { if (!on) { clearInterval(hv); hv = null; return; } if (hv) return; const b = () => { tone(62, 40, .16, .75); tone(56, 36, .2, .55, .24); }; b(); hv = setInterval(b, 860); },
    prova() { if (document.querySelector('.sheet.live')) return; api.on({ my: 0, pub: { n: 45000 }, eu: 0, T: G && !G.mode ? [me().name, ''] : ['', ''] }); trial = Date.now() + 9500; const go = () => { if (S) { api.ev('chute', 0, .8); setTimeout(() => { api.ev('rede', 0, .95); api.gol(0, 1); }, 280); } }; let d = 0; const f = () => { if (!d++) go(); }; load().then(f); setTimeout(f, 2500); }   // Config.: ouvir um gol
  };
  return api;
})();

// abre o som da partida e põe o botão de ligar e desligar no canto da tela
function smOn(o) {
  try { const s = $('#sheet'); if (s && !s.querySelector(':scope>.dzm')) s.insertAdjacentHTML('beforeend', smMute()); SM.on(o); SMO = o; } catch (e) { NWERR.push('som da partida: ' + e.message); }
}
let SMO = null;
const smEu = id => { try { return confOf(id) !== 'SA'; } catch (e) { return false; } };   // torcida que canta sem bateria
const smWin = sc => sc[0] > sc[1] ? 0 : sc[0] < sc[1] ? 1 : -1;   // quem venceu, para o SM.end
const smMute = () => `<button class="dzm" data-a="smmute" aria-label="${smSnd() ? 'Desligar o som' : 'Ligar o som'}" title="Som da partida">${smSnd() ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'}</button>`;
const smTog = () => { try { localStorage.setItem(SMKEY, smSnd() ? '0' : '1'); } catch (e) { } if (!smSnd()) SM.stop(); };
Object.assign(A, {
  smmute() { smTog(); if (smSnd() && SMO) SM.on(SMO); document.querySelectorAll('.dzm').forEach(b => { b.outerHTML = smMute(); }); },
  smset() { smTog(); render(); }, smvol(x) { try { localStorage.setItem(SMVOL, x.v); } catch (e) { } SM.vol(); render(); }, smprova() { SM.prova(); }
});
function smPanel() {
  const on = smSnd(); return panel('Sons da partida', '🔊', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">Torcida, apito, chute, passe, dividida, rede, trave, defesa e cartões em todas as partidas ao vivo, com o eco do estádio. A torcida cresce quando a bola chega perto da área. A torcida é a do dono da casa: comemora, lamenta e vaia, e muda com o público do estádio. Final tem fogos e sinalizador, clássico tem provocação e temporal tem trovão. Também dá para desligar dentro da partida, no botão do alto-falante.</div><button class="btn sm ${on ? 'gold' : 'ghost'}" data-a="smset">${on ? 'Ligados' : 'Desligados'}</button></div>
  ${on ? `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px"><span class="mu" style="font-size:13px">Volume</span>${SMVS.map((v, i) => `<button type="button" class="chip ${smVol() === i ? 'on' : ''}" data-a="smvol" data-v="${i}">${v[0]}</button>`).join('')}<button class="btn ghost sm" data-a="smprova" style="margin-left:auto">▶ Ouvir um gol</button></div>` : ''}${SOM_LIB ? '<div class="mu" style="font-size:11px;margin-top:8px">Sons gerados com ElevenLabs (elevenlabs.io).</div>' : ''}`) + trPanel();
}

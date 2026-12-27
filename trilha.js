/* Gestão FC: narrador, músicas e sons dos menus. Fica por cima de sons.js (SM), que faz a torcida e o campo, e usa a mesma mesa de som.
   - narrador: SM avisa cada lance por TR.nar(tipo, lado, S); depois do gol ele grita o nome do time, se houver gravação em VZT;
   - músicas: tema na tela inicial, vinheta do campeonato no começo da partida e festa do campeão. Vinheta de cada competição: trVin;
   - menus: toque nos botões, contratação, dinheiro, notícia urgente, sorteio e coletiva. trOlha vê o que mudou depois de cada redesenho.
   vozes.mp3, mais.mp3 e musica.mp3 têm taxa fixa: TR.abre busca o arquivo uma vez e abre só o pedaço pedido, para gastar pouca memória.
   Tabelas: ferramentas/montar-vozes.py escreve VOZ, VZT e MAIS; ferramentas/compor-musicas.py imprime MUS.
   Licença: vozes.mp3 e mais.mp3 são do plano grátis do ElevenLabs (SOM_LIB, em sons.js, desliga os dois numa versão de loja). musica.mp3 é composição própria, livre.
   Nada aqui muda o resultado e o acaso é o SMR, porque a temporada online depende do Math.random com semente. */
'use strict';
const VOZ = { gol1: [0.2, 2.318], gol2: [2.678, 2.604], gol3: [5.442, 2.596], gol4: [8.199, 3.473], contra1: [11.831, 1.429], contra2: [13.421, 2.675], empate: [16.256, 1.14], virada: [17.555, 2.241], pt1: [19.956, 1.298], pt2: [21.414, 1.628], sv1: [23.202, 1.31], sv2: [24.672, 1.545], sv3: [26.377, 1.403], wd1: [27.94, 0.895], wd2: [28.995, 1.627], atk1: [30.782, 1.03], atk2: [31.972, 1.423], atk3: [33.555, 1.174], cn: [34.889, 0.92], pen: [35.968, 2.04], passeio: [38.168, 1.46], ini1: [39.788, 2.431], ini2: [42.38, 1.304], final: [43.843, 1.897], y: [45.901, 1.1], r: [47.16, 2.375], var: [49.695, 1.468], anulado: [51.323, 1.066], ht: [52.549, 1.339], h2: [54.048, 1.7], fim1: [55.907, 1.863], fim2: [57.93, 1.393], vitoria: [59.483, 1.087], campeao: [60.73, 2.96], vaga: [63.85, 1.565], pks: [65.575, 1.503], perdeu: [67.238, 1.315], converteu: [68.713, 0.971], gol5: [180.536, 1.905], pa1: [206.246, 6.307], pa_casa: [212.713, 2.65], pa_fora: [215.524, 2.808], pa_pub: [218.491, 3.048], tec1: [221.7, 1.281], tec2: [223.141, 1.419], tec3: [224.719, 2.057], tec4: [226.937, 1.526], tec5: [228.623, 1.803], tec6: [230.586, 1.387] };
const VZT = { Flamengo: [69.843, 0.914], Palmeiras: [70.917, 0.92], Cruzeiro: [71.998, 0.89], Fluminense: [73.048, 0.981], Corinthians: [74.189, 0.876], 'São Paulo': [75.225, 0.962], 'Atlético-MG': [76.346, 1.229], Botafogo: [77.735, 1.011], 'Grêmio': [78.906, 0.742], 'Athletico-PR': [79.809, 1.392], Bahia: [81.361, 0.824], Santos: [82.345, 0.837], Vasco: [83.342, 0.733], Bragantino: [84.234, 0.966], Fortaleza: [85.361, 0.931], Coritiba: [86.451, 0.807], 'Vitória': [87.418, 0.863], Juventude: [88.441, 0.887], Novorizontino: [89.488, 1.186], 'Vila Nova': [90.834, 0.859], Internacional: [91.853, 1.061], Mirassol: [93.074, 0.781], 'Ceará': [94.015, 0.884], Sport: [95.059, 0.885], 'Goiás': [96.103, 0.827], 'Criciúma': [97.09, 0.88], CRB: [98.13, 0.874], 'Atlético-GO': [99.164, 1.722], Remo: [101.047, 0.675], 'Náutico': [101.882, 0.737], Chapecoense: [102.779, 1.194], 'Operário-PR': [104.133, 0.812], 'São Bernardo': [105.105, 0.99], 'Cuiabá': [106.255, 0.721], 'Santa Cruz': [107.136, 0.977], Athletic: [108.273, 0.882], 'Ferroviária': [109.315, 0.861], 'Maringá': [110.336, 0.833], 'Inter de Limeira': [111.329, 1.277], 'Avaí': [112.766, 0.581], 'Ponte Preta': [113.507, 0.829], Guarani: [114.497, 0.74], Paysandu: [115.396, 0.761], Figueirense: [116.317, 0.945], Londrina: [117.422, 0.813], ABC: [118.395, 0.812], Brusque: [119.367, 0.708], 'Volta Redonda': [120.235, 0.967], Caxias: [121.363, 0.917], Ypiranga: [122.439, 0.694], Amazonas: [123.293, 1.075], Floresta: [124.528, 0.606], 'Nacional (URU)': [125.294, 0.771], 'Maranhão': [126.225, 0.811], ASA: [127.196, 0.6], Gama: [127.956, 0.6], 'Anápolis': [128.717, 0.831], Barra: [129.708, 0.548], 'América-MG': [130.415, 1.11], Ituano: [131.686, 0.79], 'Uberlândia': [132.636, 0.667], Goiatuba: [133.463, 0.838], 'Real Madrid': [134.461, 1.145], Barcelona: [135.766, 1.116], 'Atlético de Madrid': [137.042, 1.48], Sevilla: [138.682, 0.946], 'Manchester City': [139.788, 1.247], 'Manchester United': [141.196, 1.347], Liverpool: [142.703, 0.865], Arsenal: [143.728, 0.756], Chelsea: [144.644, 0.791], Tottenham: [145.595, 0.744], Newcastle: [146.499, 0.96], 'Aston Villa': [147.619, 1.025], Juventus: [148.804, 0.935], Milan: [149.899, 0.707], 'Inter de Milão': [150.766, 1.112], Napoli: [152.038, 0.76], Roma: [152.959, 0.682], Lazio: [153.801, 0.799], 'Bayern de Munique': [154.76, 1.179], 'Borussia Dortmund': [156.098, 1.154], 'Bayer Leverkusen': [157.412, 1.272], 'Paris Saint-Germain': [158.845, 1.146], Marseille: [160.151, 0.801], Lyon: [161.112, 0.797], Monaco: [162.069, 0.573], Benfica: [162.803, 0.804], Porto: [163.767, 0.614], 'Sporting CP': [164.541, 0.853], Ajax: [165.554, 0.741], PSV: [166.456, 0.903], 'Boca Juniors': [167.518, 1.052], 'River Plate': [168.731, 0.915], 'Racing Club': [169.806, 0.706], Estudiantes: [170.672, 0.995], Independiente: [171.827, 0.99], 'Peñarol': [172.978, 0.731], 'Colo-Colo': [173.869, 0.868], 'LDU Quito': [174.897, 0.841], Olimpia: [175.898, 0.744], 'Atlético Nacional': [176.802, 1.338], 'Al Hilal': [178.3, 0.866], 'Inter Miami': [179.326, 1.05], Brasil: [182.602, 0.756], Argentina: [183.518, 0.89], Uruguai: [184.568, 0.663], 'Colômbia': [185.391, 0.739], Portugal: [186.29, 0.797], Espanha: [187.246, 0.734], 'França': [188.14, 0.733], Alemanha: [189.033, 0.765], Inglaterra: [189.958, 0.895], 'Itália': [191.013, 0.791], Holanda: [191.963, 0.717], 'Estados Unidos': [192.841, 1.224], 'México': [194.224, 0.761], 'Japão': [195.146, 0.755], 'FURIA F.C.': [196.061, 0.684], 'Fluxo FC': [196.905, 0.667], 'LOUD SC': [197.731, 0.636], 'G3X FC': [198.528, 1.039], 'Nyvelados FC': [199.727, 0.978], 'Podpah Funkbol Clube': [200.866, 1.503], DesimpaiN: [202.529, 0.885], 'Dendele FC': [203.574, 0.699], 'Capim FC': [204.433, 0.781], 'Dibrados FC': [205.374, 0.712] };
const MAIS = { gol2: [0.2, 6.2], gol3: [6.56, 6.2], quase2: [12.92, 3.3], quase3: [16.38, 2.8], vaia2: [19.34, 4.5], canto2: [24.1, 15], canto3: [39.46, 15], bateria: [54.82, 12], ole: [67.08, 1.1], provoca: [68.34, 7], contagem: [75.5, 7], sinal: [82.66, 4.8], fogos: [87.62, 7.4], trovao: [95.18, 6.4], festa: [101.74, 11.8], contrato: [113.7, 1.4], dinheiro: [115.26, 1.48], bolas: [116.9, 3], cameras: [120.06, 4], chute2: [124.22, 0.4], chute3: [124.78, 0.4], toque: [125.34, 0.3], toque2: [125.8, 0.3], toque3: [126.26, 0.3], carrinho: [126.72, 0.8], carrinho2: [127.68, 0.8] };
const MUS = { tema: [0.300, 55.3846], campeao: [56.185, 15.2381], liga: [71.823, 5.6678], acesso: [77.790, 5.2363], copa: [83.327, 5.8857], lib: [89.513, 6.6000], sula: [96.413, 6.0444], europa: [102.757, 7.3143], europa2: [110.371, 5.4710], ingles: [116.142, 5.6000], espanha: [122.042, 5.3500], italia: [127.692, 6.4000], alemanha: [134.392, 5.2923], franca: [139.985, 6.4000], mundo: [146.685, 6.0444], kings: [153.029, 5.0286], fem: [158.358, 5.5344], nordeste: [164.192, 6.0444], sul: [170.536, 5.9636], viola: [176.800, 5.7379], norte: [182.838, 5.1821], paulista: [188.320, 6.4000], base: [195.020, 5.6000], taca: [200.920, 6.2154] };
// times que o jogo escreve de outro jeito, mas têm o mesmo grito
const VZA = { 'Red Bull Bragantino': 'Bragantino', 'Botafogo-SP': 'Botafogo', 'Botafogo-PB': 'Botafogo', 'Nacional-AM': 'Nacional (URU)', 'Nacional (PAR)': 'Nacional (URU)', 'Racing (URU)': 'Racing Club', 'Liverpool (URU)': 'Liverpool', 'Barcelona SC': 'Barcelona', 'Vitória SC': 'Vitória', 'Vitória-ES': 'Vitória', 'Operário-VG': 'Operário-PR', 'Operário-MS': 'Operário-PR', 'Ypiranga-AP': 'Ypiranga', 'Santa Cruz-AC': 'Santa Cruz', 'Santos-AP': 'Santos', 'Porto-BA': 'Porto', 'Fluminense-PI': 'Fluminense', 'Bragantino-PA': 'Bragantino', 'Guaraní (PAR)': 'Guarani', 'Real Sociedad B': '', 'Universidad Católica (ECU)': '' };
const trNome = n => { n = String(n || '').replace(/ (Sub-\d+|Feminino|\(F\))$/, ''); const k = n in VZA ? VZA[n] : n; return Object.prototype.hasOwnProperty.call(VZT, k) ? k : ''; };

// ===================== vinheta de cada competição =====================
const TR_V = { liga: 'liga', b: 'acesso', c: 'acesso', d: 'acesso', copa: 'copa', copa20: 'copa', fcb: 'copa', sup: 'taca', lib: 'lib', libp: 'lib', flib: 'lib', rec: 'lib', sula: 'sula', sulap: 'sula', ucl: 'europa', uyl: 'europa', uel: 'europa2', uecl: 'europa2', usup: 'taca',
  ENG: 'ingles', facup: 'ingles', eflc: 'ingles', csh: 'ingles', ESP: 'espanha', cdr: 'espanha', sesp: 'espanha', ITA: 'italia', cit: 'italia', sita: 'italia', GER: 'alemanha', dfb: 'alemanha', dfls: 'alemanha', FRA: 'franca', cdf: 'franca', tdc: 'franca',
  mund: 'mundo', fmund: 'mundo', inter: 'mundo', wc: 'mundo', wwc: 'mundo', ca: 'mundo', euro: 'mundo', fz: 'mundo', elim: 'mundo', oly: 'mundo', kl: 'kings', fem: 'fem', ne: 'nordeste', verde: 'norte', ss: 'sul', sub20: 'base', sub17: 'base', cop: 'base', cc: 'taca',
  zENG: 'ingles', zESP: 'espanha', zITA: 'italia', zGER: 'alemanha', zFRA: 'franca' };
const TR_UF = { nordeste: 'BA SE AL PE PB RN CE PI MA', norte: 'PA AM AP AC RO RR TO', viola: 'GO MT MS DF MG', sul: 'RS SC PR', paulista: 'SP RJ ES' };
const trVin = k => {   // sem competição (amistoso): a vinheta leve; competição sem vinheta: a do futebol mundial
  if (!k) return 'base'; k = bjKey(k); if (TR_V[k]) return TR_V[k]; const u = /^u([A-Z]{2})$/.exec(k); return u ? Object.keys(TR_UF).find(r => TR_UF[r].split(' ').includes(u[1])) || 'liga' : 'mundo';
};

// ===================== preferências =====================
const TRK = { nar: 'gestaofc_narrador', ui: 'gestaofc_som_menu', mus: 'gestaofc_musica' };
const trOn = k => { if (k !== 'mus' && !SOM_LIB && k === 'nar') return false; try { return localStorage.getItem(TRK[k]) !== '0'; } catch (e) { return true; } };

const TR = (() => {
  const ARQ = { voz: ['vozes.mp3', 8000], mais: ['mais.mp3', 8000], mus: ['musica.mp3', 12000] }, dado = {}, pronto = new Map(), ATR = .026;   // [arquivo, bytes por segundo]; ATR: atraso de quem abre mp3
  let C = null, vz = null, ug = null, mg = null, fala = null, vez = 0, livre = 0, mus = null, musN = 0, uiN = {}, dorme = null;
  const mesa = () => { if (C) return true; const m = SM.mesa(); if (!m) return false; C = m.C; [vz, ug, mg] = [0, 0, 0].map(() => { const g = C.createGain(); g.connect(m.saida); return g; }); api.vol(); return true; };
  const acorda = () => { if (!mesa()) return false; clearTimeout(dorme); if (C.state === 'suspended' && !document.hidden) C.resume().catch(() => { }); return true; };
  const cochila = () => { clearTimeout(dorme); dorme = setTimeout(() => { if (C && !SM.viva() && !api.toca()) C.suspend().catch(() => { }); }, 2500); };
  const pega = a => dado[a] || (dado[a] = fetch(ARQ[a][0]).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Uint8Array(b)).catch(e => { delete dado[a]; throw e; }));
  // abre o trecho [t, d] de um arquivo: { b: som, o: onde começa, d: duração }
  const abre = (a, [t, d], sr) => pega(a).then(u => {
    const kb = ARQ[a][1], quadro = i => Math.floor(144 * kb * 8 / 44100) + (u[i + 2] >> 1 & 1), eh = i => u[i] === 255 && u[i + 1] === u[1] && (u[i + 2] & 0xfc) === (u[2] & 0xfc);
    let i = Math.max(0, Math.floor((t - .11) * kb)); while (i < u.length && !(eh(i) && (i + quadro(i) >= u.length || eh(i + quadro(i))))) i++;
    const parte = u.slice(i, Math.ceil((t + d + .13) * kb)).buffer, X = sr ? new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, sr) : C;
    return new Promise((y, n) => { const p = X.decodeAudioData(parte, y, n); if (p && p.catch) p.catch(n); }).then(b => ({ b, o: Math.max(0, t - i / kb + ATR), d }));
  });
  const voz = k => { const T = VOZ[k] || VZT[k]; if (!T) return Promise.reject(new Error(k)); let p = pronto.get(k); if (p) { pronto.delete(k); pronto.set(k, p); return p; } p = abre('voz', T); p.catch(() => pronto.delete(k)); pronto.set(k, p); if (pronto.size > 36) pronto.delete(pronto.keys().next().value); return p; };
  const solta = (x, g, at, r) => { const s = C.createBufferSource(); s.buffer = x.b; if (r) s.playbackRate.value = r; s.connect(g); s.start(at, x.o, x.d); return s; };
  const some = (g, t) => { const n = C.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + t); };
  const calaVoz = () => { vez++; if (fala && fala.g) { some(fala.g, .09); const l = fala.s; setTimeout(() => l.forEach(s => { try { s.stop(); } catch (e) { } }), 140); } fala = null; };
  // o narrador: uma fala por vez. l: gravações em sequência; p: importância (a maior corta a menor; igual só corta com c); at: espera
  const diz = (l, p, o = {}) => {
    if (!trOn('nar') || !smSnd() || !SM.viva() || !acorda()) return false; const n = C.currentTime; if (fala && fala.e > n && (p < fala.p || (p === fala.p && !o.c))) return false;
    if (o.q != null && (n < livre || SMR() > o.q)) return false; calaVoz(); const eu = ++vez, dur = l.reduce((a, k) => a + ((VOZ[k] || VZT[k] || [0, 0])[1]) + .05, 0); fala = { p, e: n + (o.at || 0) + dur, s: [], g: null }; livre = fala.e + 2.5;
    Promise.all(l.map(voz)).then(xs => { if (eu !== vez || !SM.viva()) return; const g = C.createGain(); g.connect(vz); let t = Math.max(C.currentTime, n + (o.at || 0)); const t0 = t; fala.g = g; xs.forEach(x => { fala.s.push(solta(x, g, t)); t += x.d + .05; }); fala.e = t; livre = t + 2.5; SM.baixa(t0 - C.currentTime, t - t0); if (mus && mus.v) mus.g.gain.setTargetAtTime(mus.a * .45, t0, .12); }).catch(() => { if (eu === vez) fala = null; });
    return true;
  };
  let soltos = [];   // gritos de fora da narração: param quando a partida acaba ou fecha
  const calaTudo = () => { calaVoz(); soltos.forEach(s => { try { s.stop(); } catch (e) { } }); soltos = []; };
  const um = (...l) => l[Math.floor(SMR() * l.length)];
  // outras vozes, que saem pelo campo: locutor do estádio (pa) e técnico (tec)
  const grito = (k, v, at, p) => { if (!SOM_LIB || !smSnd() || !SM.viva() || !acorda()) return; const n = C.currentTime; voz(k).then(x => { if (!SM.viva()) return; const g = C.createGain(); g.gain.value = v; if (C.createStereoPanner && p) { const q = C.createStereoPanner(); q.pan.value = p; g.connect(q); q.connect(SM.mesa().fx); } else g.connect(SM.mesa().fx); soltos.push(solta(x, g, Math.max(C.currentTime, n + (at || 0)))); }).catch(() => { }); };
  const nota = (f, at, d, v, ty) => { const n = C.currentTime + at, o = C.createOscillator(), g = C.createGain(); o.type = ty || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0006, n + d); o.connect(g); g.connect(ug); o.start(n); o.stop(n + d + .02); };
  const UI = {   // sons de menu feitos pelo aparelho; os outros vêm do mais.mp3
    clique() { nota(1250, 0, .05, .1); nota(620, .004, .06, .09, 'triangle'); }, noticia() { [[587, 0], [880, .13], [1175, .26], [880, .42], [1175, .52]].forEach(([f, t], i) => { nota(f, t, i > 3 ? .7 : .2, .13, 'triangle'); nota(f * 2, t, .16, .04); }); },
    dinheiro() { [[1568, 0], [2093, .07], [2637, .14]].forEach(([f, t]) => { nota(f, t, .34, .09); nota(f * 2.76, t, .12, .025); }); [.24, .31, .36, .45].forEach((t, i) => nota(4100 + i * 370, t, .09, .035)); }, din() { nota(784, 0, .9, .09); nota(659, .32, 1.1, .09); }
  };
  const UIV = { contrato: .8, bolas: .55, cameras: .45, dinheiro: .6 };
  const api = {
    abre: (a, k) => abre(a, a === 'mais' ? MAIS[k] : MUS[k]), acorda, toca: () => !!mus, cala: calaTudo, mus: () => mus && mus.k,
    vol() { if (!C) return; const v = SMVS[smVol()][1]; vz.gain.value = v * 1.05; ug.gain.value = v; mg.gain.value = v; },
    ui(k) {
      if (!trOn('ui') || !acorda()) return; const n = C.currentTime; if (uiN[k] > n) return; uiN[k] = n + (k === 'clique' ? .05 : 1.2); cochila();
      if (SOM_LIB && MAIS[k]) abre('mais', MAIS[k]).then(x => { const g = C.createGain(); g.gain.value = UIV[k] || .6; g.connect(ug); solta(x, g, C.currentTime); }).catch(() => { if (UI[k]) UI[k](); }); else if (UI[k]) UI[k]();
    },
    // k: música de MUS; v: volume; o: { t: entrada suave, laco: repete, fim: segundos até ir embora, vive: função que diz se a tela dela ainda está aberta }
    musica(k, v, o = {}) {
      if (!trOn('mus') || !acorda()) return; if (mus && mus.k === k) return; api.para(.6); const eu = ++musN, m = mus = { k, a: v, v: null, g: C.createGain(), iv: null }; m.g.gain.value = 0; m.g.connect(mg);
      abre('mus', MUS[k], o.laco ? 24000 : 0).then(x => {
        if (eu !== musN || mus !== m) return; const s = C.createBufferSource(), n = C.currentTime; s.buffer = x.b; m.v = s; if (o.laco) { s.loop = true; s.loopStart = x.o; s.loopEnd = x.o + x.d; } s.connect(m.g); s.start(n, x.o, o.laco ? undefined : x.d);
        m.g.gain.setValueAtTime(0, n); m.g.gain.linearRampToValueAtTime(v, n + (o.t || .03)); if (!o.laco) s.onended = () => { if (mus === m) { mus = null; cochila(); } };
        if (o.fim || o.vive) { const lim = n + (o.fim || 1e9); m.iv = setInterval(() => { if (mus !== m || C.currentTime > lim || (o.vive && !o.vive())) { clearInterval(m.iv); if (mus === m) api.para(1.4); } }, 400); }
      }).catch(() => { if (mus === m) mus = null; });
    },
    para(t) { const m = mus; if (!m) return; mus = null; musN++; clearInterval(m.iv); if (m.v) { some(m.g, t || .4); setTimeout(() => { try { m.v.stop(); } catch (e) { } m.g.disconnect(); }, (t || .4) * 1000 + 80); } cochila(); },
    // ---- a partida ---- S: estado do SM { my, T: nomes, k: competição, sz: tamanho do público, dz: decisão, fin: final }
    on(S) { livre = 0; if (trOn('nar') && SOM_LIB && smSnd() && mesa()) pega('voz').then(() => { [1, 2, 3, 4, 5].forEach(i => voz('gol' + i).catch(() => { })); S.T.map(trNome).filter(Boolean).forEach(k => voz(k).catch(() => { })); }).catch(() => { }); },
    nar(k, s, S, x) {
      const meu = s === S.my, nome = S.T[s] && trNome(S.T[s]);
      if (k === 'ini') { api.musica(trVin(S.k), .5); diz([S.fin ? 'final' : um('ini1', 'ini2')], 3, { at: 1.6 }); if (S.sz > .35 && !S.yth) { grito('pa1', .5, 5.2); } }
      else if (k === 'gol') { api.para(.3); const [a, b] = [S.sc[s], S.sc[1 - s]], l = meu ? [um('gol1', 'gol2', 'gol3', 'gol4', 'gol5')] : [um('contra1', 'contra2')]; if (nome && (meu || SMR() < .6)) l.push(nome); if (a === b && a) l.push('empate'); else if (meu && a === b + 1 && S.atras) l.push('virada'); else if (meu && a - b === 4) l.push('passeio'); diz(l, 5, { c: 1, at: meu ? .1 : .5 }); if (meu && SMR() < .3) grito('tec5', .35, 4.4, -.4); }
      else if (k === 'anulado') diz(['anulado'], 6, { c: 1, at: .2 });
      else if (k === 'sv') diz([um('sv1', 'sv2', 'sv3')], 2, { q: .75, at: .1 }); else if (k === 'pt') diz([um('pt1', 'pt2')], 3, { c: 1, at: .1 }); else if (k === 'wd') diz([um('wd1', 'wd2')], 2, { q: .5, at: .15 });
      else if (k === 'atk') diz([um('atk1', 'atk2', 'atk3')], 1, { q: .35 }); else if (k === 'cn') diz(['cn'], 1, { q: .35, at: .2 }); else if (k === 'y') diz(['y'], 2, { q: .7, at: .7 }); else if (k === 'r') diz(['r'], 4, { c: 1, at: .6 });
      else if (k === 'pen') diz(['pen'], 4, { c: 1, at: .4 }); else if (k === 'var') diz(['var'], 4, { at: .4 }); else if (k === 'ht') { diz(['ht'], 4, { c: 1, at: 1.4 }); if (S.sz > .35 && !S.yth) { grito('pa_pub', .45, 4.2); } } else if (k === 'h2') diz(['h2'], 3, { at: .7 });
      else if (k === 'pks') diz(['pks'], 5, { c: 1, at: .3 }); else if (k === 'pk') diz([x === 'g' ? 'converteu' : x === 'sv' && !meu ? um('sv1', 'sv2', 'sv3') : 'perdeu'], 3, { c: 1, at: .25 });
      else if (k === 'fim') { calaTudo(); const l = [um('fim1', 'fim2')]; if (meu) l.push(x === 2 ? 'campeao' : x === 1 ? 'vaga' : 'vitoria'); diz(l, 7, { c: 1, at: 1.7 }); }
    },
    sub(s, S) { if (S.sz > .35 && !S.yth && !(uiN.sub > C.currentTime)) { uiN.sub = C.currentTime + 7; grito(s ? 'pa_fora' : 'pa_casa', .5, .2); } },
    tec(i) { grito(['tec6', 'tec3', 'tec1', 'tec4', 'tec2', 'tec5'][i], .75, 0, -.35); }
  };
  // o aparelho foi para o fundo: silêncio; voltou: continua de onde parou
  document.addEventListener('visibilitychange', () => { if (!C) return; if (document.hidden) C.suspend().catch(() => { }); else if (SM.viva() || api.toca()) C.resume().catch(() => { }); });
  return api;
})();

// ===================== menus e tela inicial =====================
const trSafe = f => { try { f(); } catch (e) { NWERR.push('som dos menus: ' + e.message); } };
let TRT = 0, TRU = null;   // TRT: a pessoa já tocou na tela (antes disso o navegador não deixa sair som); TRU: última ficha vista por trOlha
const trTema = () => { if (!TRT) return; if (!G) TR.musica('tema', .3, { laco: 1, t: 1.6 }); else if (TR.mus() === 'tema') TR.para(1.2); };
const trFesta = (meu, k) => trSafe(() => { const vive = () => !!document.querySelector('.sheet.cp'); if (meu) TR.musica('campeao', .55, { laco: 1, t: .1, vive, fim: 60 }); else TR.musica(trVin(k), .4, { vive }); });
const nwLast = () => { const n = (G.nw || []).slice(0, 40).find(n => nwUrgent(n) && nwLoc(n)); return n ? n.i : 0; };
function trOlha() {   // o que mudou desde o último redesenho: reforço que chegou, dinheiro que entrou, notícia urgente
  if (!G || G.mode || G.av || !G.ledger) { TRU = null; return; }
  const t = me(), L = G.ledger, u = nwLast(), v = { id: SLOT + '|' + G.me + '|' + G.year, sq: new Set(t.squad), d: G.date, din: (L.vend || 0) + (L.prem || 0), u }, a = TRU; TRU = v; if (!a || a.id !== v.id || document.querySelector('.sheet.live')) return;
  if (a.d === v.d && t.squad.some(i => !a.sq.has(i))) TR.ui('contrato'); else if (v.din > a.din + .001) TR.ui('dinheiro'); else if (v.u && v.u !== a.u) TR.ui('noticia');
}
{
  const r = render, o = openModal; render = function () { const x = r.apply(this, arguments); trSafe(() => { trTema(); trOlha(); }); return x; };
  openModal = function () { const x = o.apply(this, arguments); trSafe(trOlha); return x; };
  const ss = startScreen; startScreen = function () { const x = ss.apply(this, arguments), h = document.querySelector('.start .hero'); if (h) h.insertAdjacentHTML('beforeend', trBt()); return x; };
}
const trBt = () => `<button class="trb" data-a="trmus" aria-pressed="${trOn('mus')}" aria-label="${trOn('mus') ? 'Desligar a música' : 'Ligar a música'}" title="Música">${trOn('mus') ? '♫' : '<s>♫</s>'}</button>`;
const TR_CL = { renewgo: 'contrato', scsign: 'contrato' };   // toques que têm som próprio
document.addEventListener('click', e => trSafe(() => { const t = e.target.closest('[data-a],button,.btn'); if (!TRT) { TRT = 1; if (!G) setTimeout(trTema, 0); } if (t && t.dataset.a !== 'ovclose') TR.ui(TR_CL[t.dataset.a] || 'clique'); }), true);
const trPoe = (k, v) => { try { localStorage.setItem(TRK[k], v ? '1' : '0'); } catch (e) { } };
Object.assign(A, {
  trmus() { trPoe('mus', !trOn('mus')); if (!trOn('mus')) TR.para(.3); const b = document.querySelector('.trb'); if (b) b.outerHTML = trBt(); trTema(); },
  trset(x) { trPoe(x.k, !trOn(x.k)); if (x.k === 'mus' && !trOn('mus')) TR.para(.3); if (x.k === 'nar' && !trOn('nar')) TR.cala(); render(); if (x.k === 'mus' && trOn('mus') && G) { const c = trVin(ctxKey()); TR.musica(c, .45); } }
});
function trPanel() {   // Config.: logo abaixo de Sons da partida
  const L = [['nar', 'Narrador', 'Grita os gols e os lances em português e fala o nome de mais de 120 times.'], ['ui', 'Sons dos menus', 'Toque nos botões, contratação, dinheiro, notícia urgente, sorteio e coletiva.'], ['mus', 'Música', 'Tema na tela inicial, vinheta própria de cada campeonato no começo da partida e festa do campeão.']].filter(l => SOM_LIB || l[0] !== 'nar');
  return panel('Narrador, menus e música', '🎙️', L.map(([k, n, t]) => `<div class="trl"><div><b>${n}</b><div class="mu">${t}</div></div><button class="btn sm ${trOn(k) ? 'gold' : 'ghost'}" data-a="trset" data-k="${k}" aria-pressed="${trOn(k)}" aria-label="${n}">${trOn(k) ? 'Ligado' : 'Desligado'}</button></div>`).join('') + `<div class="mu" style="font-size:11px;margin-top:8px">${SOM_LIB ? 'Vozes geradas com ElevenLabs (elevenlabs.io). ' : ''}Músicas compostas para o jogo.</div>`);
}

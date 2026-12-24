/* Gestão FC — ligas e copas que não existem na carreira, jogáveis em "Jogar um campeonato" (avulso.js):
   segundas divisões da Europa, Brasileirão Feminino A2, ligas femininas da Europa e copas de clubes da Ásia, África, Concacaf e Oceania.
   É a família 'l' de avulso.js. Clubes e elencos ficam em ligas-dados.js (LXT). Nada daqui entra na carreira nem em COMPS.
   Cada competição de LXC é uma lista de etapas, jogadas em ordem:
     grupos      { g: 1, n, gr(s): [[ids]], tw: turnos | sw: jogos por clube, d: [início, fim], w: dias da semana, z: faixas da tabela }
     mata-mata   { n, lg: jogos, d: datas, p(s): [[melhor, pior]], neu: palco neutro, ag: vale gol fora, hi: empate classifica o melhor }
   O melhor de cada par decide em casa. s.rk(i, g) = classificação do grupo g da etapa i; s.w(i) e s.l(i) = quem venceu e quem perdeu na etapa i.
   Estado em G.lx: { in: participantes, st: [etapas já montadas], i: etapa atual, r: rodada ou jogo atual, ex: dados que a competição guarda }. */
'use strict';

// ---------- países: [nome, cidade, lat, lon, idioma dos nomes inventados] ----------
const LXN = {
  ENG: ['Inglaterra', 0, 0, 0, 'en'], ESP: ['Espanha', 0, 0, 0, 'es'], ITA: ['Itália', 0, 0, 0, 'it'], GER: ['Alemanha', 0, 0, 0, 'de'], FRA: ['França', 0, 0, 0, 'fr'], POR: ['Portugal', 0, 0, 0, 'pt'], DEN: ['Dinamarca', 0, 0, 0, 'no'], SWE: ['Suécia', 0, 0, 0, 'no'], SUI: ['Suíça', 0, 0, 0, 'fr'], BEL: ['Bélgica', 0, 0, 0, 'nl'], AUT: ['Áustria', 0, 0, 0, 'de'],
  CHN: ['China', 'Pequim', 39.9, 116.4, 'as'], KOR: ['Coreia do Sul', 'Seul', 37.57, 126.98, 'as'], JPN: ['Japão', 'Tóquio', 35.68, 139.69, 'jp'], THA: ['Tailândia', 'Bangcoc', 13.76, 100.5, 'as'], MAS: ['Malásia', 'Kuala Lumpur', 3.14, 101.69, 'as'], VIE: ['Vietnã', 'Hanói', 21.03, 105.85, 'as'], HKG: ['Hong Kong', 'Hong Kong', 22.32, 114.17, 'as'], SIN: ['Singapura', 'Singapura', 1.35, 103.82, 'as'], IDN: ['Indonésia', 'Bandung', -6.92, 107.61, 'as'], CAM: ['Camboja', 'Phnom Penh', 11.56, 104.92, 'as'], IND: ['Índia', 'Calcutá', 22.57, 88.36, 'as'],
  KSA: ['Arábia Saudita', 0, 0, 0, 'ar'], UAE: ['Emirados Árabes', 'Abu Dhabi', 24.45, 54.38, 'ar'], QAT: ['Catar', 'Doha', 25.29, 51.53, 'ar'], IRN: ['Irã', 'Teerã', 35.69, 51.39, 'ar'], IRQ: ['Iraque', 'Bagdá', 33.31, 44.36, 'ar'], UZB: ['Uzbequistão', 'Tashkent', 41.3, 69.24, 'x'], KUW: ['Kuwait', 'Kuwait', 29.38, 47.99, 'ar'], BHR: ['Bahrein', 'Manama', 26.23, 50.59, 'ar'], TKM: ['Turcomenistão', 'Arkadag', 38.06, 58.06, 'x'], JOR: ['Jordânia', 'Amã', 31.95, 35.93, 'ar'], OMA: ['Omã', 'Mascate', 23.59, 58.41, 'ar'],
  TUN: ['Tunísia', 'Túnis', 36.81, 10.18, 'ar'], ALG: ['Argélia', 'Argel', 36.75, 3.06, 'ar'], MAR: ['Marrocos', 0, 0, 0, 'ar'], EGY: ['Egito', 0, 0, 0, 'ar'], LBY: ['Líbia', 'Trípoli', 32.89, 13.19, 'ar'], SDN: ['Sudão', 'Omdurman', 15.65, 32.48, 'ar'], MTN: ['Mauritânia', 'Nouadhibou', 20.93, -17.03, 'ar'], ANG: ['Angola', 'Luanda', -8.84, 13.23, 'pt'], MOZ: ['Moçambique', 'Maputo', -25.97, 32.57, 'pt'], TAN: ['Tanzânia', 'Dar es Salaam', -6.79, 39.21, 'af'], RSA: ['África do Sul', 0, 0, 0, 'af'], CMR: ['Camarões', 'Sangmélima', 2.93, 11.98, 'af'], GUI: ['Guiné', 'Conacri', 9.64, -13.58, 'af'], TOG: ['Togo', 'Kara', 9.55, 1.19, 'af'], ZAM: ['Zâmbia', 'Lusaka', -15.39, 28.32, 'af'], COD: ['RD Congo', 'Kindu', -2.94, 25.92, 'af'], MLI: ['Mali', 'Bamako', 12.64, -8, 'af'],
  USA: ['Estados Unidos', 0, 0, 0, 'en'], CAN: ['Canadá', 'Toronto', 43.65, -79.38, 'en'], MEX: ['México', 0, 0, 0, 'es'], JAM: ['Jamaica', 'Kingston', 17.97, -76.79, 'en'], HAI: ['Haiti', 'Porto Príncipe', 18.59, -72.31, 'fr'], CRC: ['Costa Rica', 'San José', 9.93, -84.09, 'es'], SLV: ['El Salvador', 'San Salvador', 13.69, -89.22, 'es'], GUA: ['Guatemala', 'Cidade da Guatemala', 14.63, -90.51, 'es'], PAN: ['Panamá', 'Cidade do Panamá', 8.98, -79.52, 'es'], NCA: ['Nicarágua', 'Manágua', 12.11, -86.24, 'es'], HON: ['Honduras', 'Tegucigalpa', 14.07, -87.19, 'es'], BLZ: ['Belize', 'Belmopan', 17.25, -88.77, 'en'],
  AUS: ['Austrália', 'Melbourne', -37.81, 144.96, 'en'], NZL: ['Nova Zelândia', 0, 0, 0, 'en'], FIJ: ['Fiji', 'Suva', -18.14, 178.44, 'pc'], PNG: ['Papua-Nova Guiné', 'Port Moresby', -9.44, 147.18, 'pc'], SOL: ['Ilhas Salomão', 'Honiara', -9.43, 159.95, 'pc'], TAH: ['Taiti', 'Papeete', -17.54, -149.57, 'pc'], VAN: ['Vanuatu', 'Porto Vila', -17.73, 168.32, 'pc'], NCL: ['Nova Caledônia', 'Nouméa', -22.27, 166.46, 'pc'], SAM: ['Samoa', 'Apia', -13.83, -171.76, 'pc'], COK: ['Ilhas Cook', 'Avarua', -21.21, -159.78, 'pc'], ASA: ['Samoa Americana', 'Pago Pago', -14.28, -170.7, 'pc'], TGA: ['Tonga', 'Nucualofa', -21.14, -175.2, 'pc']
};
Object.keys(LXN).forEach(c => { if (LXN[c][1] && !CTRY[c]) CTRY[c] = LXN[c].slice(1, 4); });
const LXNP = {   // nomes inventados que o jogo ainda não tinha: ilhas do Pacífico e os primeiros nomes femininos por idioma
  pc: [['Tomasi', 'Sione', 'Josefa', 'Setareki', 'Manu', 'Roy', 'Epeli', 'Raphael', 'Michel', 'Kaltack', 'Samuela', 'Teva', 'Heimano', 'Nigel', 'Benjamin'], ['Waqa', 'Tuilagi', 'Kaltak', 'Fa’arodo', 'Naiqama', 'Tehau', 'Koroi', 'Tissot', 'Vakalala', 'Semi', 'Feleti', 'Wete', 'Lulu', 'Nawatu', 'Hnautra', 'Tafua']],
  fw: { it: ['Giulia', 'Martina', 'Chiara', 'Sara', 'Elisa', 'Valentina', 'Alice', 'Federica', 'Sofia', 'Marta', 'Beatrice', 'Ilaria', 'Camilla', 'Greta'], es: ['Lucía', 'Marta', 'Paula', 'Carla', 'Irene', 'Alba', 'Nerea', 'Laura', 'Claudia', 'Ainhoa', 'Noelia', 'Sara', 'Andrea', 'Elena'], en: ['Emily', 'Grace', 'Lucy', 'Olivia', 'Ella', 'Chloe', 'Megan', 'Hannah', 'Katie', 'Jess', 'Amy', 'Ruby'], fr: ['Camille', 'Léa', 'Manon', 'Chloé', 'Inès', 'Julie', 'Emma', 'Clara', 'Sarah', 'Marine', 'Louise', 'Élise'], de: ['Lena', 'Laura', 'Anna', 'Lea', 'Julia', 'Sophie', 'Marie', 'Lisa', 'Nina', 'Paula', 'Klara', 'Emilia'] }
};

// ---------- as competições ----------
const LXZ = { up: '#2DD36F', po: '#F0BE4B', dn: '#E5484D', dp: '#F28A1C', ok: '#2DD36F', q2: '#4C9BE8' };
const lxRow = (a, b) => a.map((x, i) => [x, b[i]]), lxSeed = l => { const h = l.length / 2; let o = [0]; while (o.length < h) { const z = o.length * 2; o = o.flatMap(i => [i, z - 1 - i]); } return o.map(i => [l[i], l[l.length - 1 - i]]); };   // 1x8, 4x5, 2x7, 3x6
const lxNx = w => { const o = []; for (let i = 0; i < w.length; i += 2) o.push(lxBet(w[i], w[i + 1])); return o; };   // vencedores vizinhos se enfrentam; a melhor campanha decide em casa
const lxLeag = (n, d, z, o) => Object.assign({ g: 1, n: 'Temporada regular', gr: s => [s.in.slice()], tw: 2, d, w: [6, 2], z }, o);
const LXB = new Set(['Real Sociedad B', 'Celta Fortuna']), lxNoB = s => s.rk(0, 0).filter(i => !LXB.has(T(i).name));   // times B não sobem
const LXC = {
  // segundas divisões da Europa
  zENG: { n: 'Championship', cr: '2ª divisão da Inglaterra', eu: 1, src: 'ENG2', c: ['#1F3FBF', '#FFFFFF', '#E5484D'], top: 'ENG', low: ['ENG3'], up: 3, dn: 3, info: 'Os 2 primeiros sobem. Do 3º ao 8º disputam a última vaga nos playoffs. Os 3 últimos caem.',
    st: [lxLeag(0, ['08-14', '05-01'], [[2, 'up', 'Sobem'], [6, 'po', 'Playoffs'], [-3, 'dn', 'Caem']]),
      { n: 'Playoffs: primeira fase', lg: 1, d: ['05-05'], p: s => { const r = s.rk(0, 0); return [[r[4], r[7]], [r[5], r[6]]]; } },
      { n: 'Playoffs: semifinal', lg: 2, d: ['05-10', '05-14'], p: s => { const r = s.rk(0, 0), w = s.w(1).sort((a, b) => r.indexOf(b) - r.indexOf(a)); return [[r[2], w[0]], [r[3], w[1]]]; } },
      { n: 'Playoffs: decisão do acesso', lg: 1, d: ['05-22'], neu: 'Wembley (Londres)', p: s => [s.w(2)] }],
    end: s => { const r = s.rk(0, 0); return { up: [r[0], r[1], s.w(3)[0]], dn: r.slice(-3) }; } },
  zESP: { n: 'La Liga 2', cr: '2ª divisão da Espanha', eu: 1, src: 'ESP2', h2h: 1, nob: 1, c: ['#E5484D', '#FFFFFF', '#F2C230'], top: 'ESP', up: 3, dn: 4, info: 'Os 2 primeiros sobem. Do 3º ao 6º disputam a última vaga nos playoffs, com vantagem do empate para o mais bem colocado. Os 4 últimos caem. Times B não podem subir.',
    st: [lxLeag(0, ['08-15', '05-30'], [[2, 'up', 'Sobem'], [4, 'po', 'Playoffs'], [-4, 'dn', 'Caem']]),
      { n: 'Playoffs: semifinal', lg: 2, d: ['06-06', '06-10'], hi: 1, p: s => { const r = lxNoB(s); return [[r[2], r[5]], [r[3], r[4]]]; } },
      { n: 'Playoffs: decisão do acesso', lg: 2, d: ['06-15', '06-20'], hi: 1, p: s => { const r = s.rk(0, 0); return [s.w(1).sort((a, b) => r.indexOf(a) - r.indexOf(b))]; } }],
    end: s => { const r = lxNoB(s); return { up: [r[0], r[1], s.w(2)[0]], dn: s.rk(0, 0).slice(-4) }; } },
  zITA: { n: 'Série B Italiana', cr: '2ª divisão da Itália', eu: 1, src: 'ITA2', h2h: 1, c: ['#1FB45A', '#0B2A66', '#FFFFFF'], top: 'ITA', up: 3, dn: 4, info: 'Os 2 primeiros sobem. Do 3º ao 8º disputam a última vaga nos playoffs. Os 3 últimos caem e o 16º e o 17º jogam a permanência.',
    st: [lxLeag(0, ['08-21', '05-14'], [[2, 'up', 'Sobem'], [6, 'po', 'Playoffs'], [-5, 'dp', 'Playout', 2], [-3, 'dn', 'Caem']]),
      { n: 'Playout da permanência', lg: 2, d: ['05-18', '05-23'], hi: 1, p: s => { const r = s.rk(0, 0); return [[r[15], r[16]]]; } },
      { n: 'Playoffs: primeira fase', lg: 1, d: ['05-19'], hi: 1, p: s => { const r = s.rk(0, 0); return [[r[4], r[7]], [r[5], r[6]]]; } },
      { n: 'Playoffs: semifinal', lg: 2, d: ['05-24', '05-28'], hi: 1, p: s => { const r = s.rk(0, 0), w = s.w(2); return [[r[3], w[0]], [r[2], w[1]]]; } },
      { n: 'Playoffs: decisão do acesso', lg: 2, d: ['06-01', '06-05'], hi: 1, p: s => { const r = s.rk(0, 0); return [s.w(3).sort((a, b) => r.indexOf(a) - r.indexOf(b))]; } }],
    end: s => { const r = s.rk(0, 0); return { up: [r[0], r[1], s.w(4)[0]], dn: r.slice(-3).concat(s.l(1)) }; } },
  zGER: { n: '2. Bundesliga', cr: '2ª divisão da Alemanha', eu: 1, src: 'GER2', c: ['#E5484D', '#FFFFFF', '#0B0B0B'], top: 'GER', up: 3, dn: 3, wt: 2, info: 'Os 2 primeiros sobem e o 3º enfrenta o 16º da Bundesliga. Os 2 últimos caem e o 16º joga a permanência contra o 3º da 3. Liga.',
    st: [lxLeag(0, ['08-07', '05-23'], [[2, 'up', 'Sobem'], [1, 'po', 'Repescagem de acesso'], [-3, 'dp', 'Repescagem', 1], [-2, 'dn', 'Caem']]),
      { n: 'Repescagem de acesso', lg: 2, d: ['05-27', '05-31'], p: s => [[s.rk(0, 0)[2], lxGuest('top')]] },
      { n: 'Repescagem da permanência', lg: 2, d: ['05-28', '06-01'], p: s => [[s.rk(0, 0)[15], lxGuest('low')]] }],
    end: s => { const r = s.rk(0, 0), a = r.slice(0, 2), b = r.slice(-2); if (s.w(1)[0] === r[2]) a.push(r[2]); if (s.w(2)[0] !== r[15]) b.push(r[15]); return { up: a, dn: b }; } },
  zFRA: { n: 'Ligue 2', cr: '2ª divisão da França', eu: 1, src: 'FRA2', c: ['#2F7DE1', '#0B1A4A', '#FFFFFF'], top: 'FRA', up: 3, dn: 3, info: 'Os 2 primeiros sobem. O 4º e o 5º jogam, quem passa enfrenta o 3º e o vencedor decide a vaga com o 16º da Ligue 1. Os 2 últimos caem e o 16º joga a permanência.',
    st: [lxLeag(0, ['08-08', '05-15'], [[2, 'up', 'Sobem'], [3, 'po', 'Playoffs'], [-3, 'dp', 'Repescagem', 1], [-2, 'dn', 'Caem']]),
      { n: 'Playoffs: primeira fase', lg: 1, d: ['05-18'], p: s => { const r = s.rk(0, 0); return [[r[3], r[4]]]; } },
      { n: 'Playoffs: segunda fase', lg: 1, d: ['05-21'], p: s => [[s.rk(0, 0)[2], s.w(1)[0]]] },
      { n: 'Repescagem de acesso', lg: 2, d: ['05-26', '05-30'], p: s => [[lxGuest('top'), s.w(2)[0]]] },
      { n: 'Repescagem da permanência', lg: 2, d: ['05-27', '05-31'], p: s => [[s.rk(0, 0)[15], lxGuest('low')]] }],
    end: s => { const r = s.rk(0, 0), a = r.slice(0, 2), b = r.slice(-2); if (s.w(3)[0] === s.w(2)[0]) a.push(s.w(2)[0]); if (s.w(4)[0] !== r[15]) b.push(r[15]); return { up: a, dn: b }; } },

  // feminino
  wbr: { n: 'Brasileirão Feminino A2', cr: '2ª divisão do Brasil', fe: 1, src: 'wbr', nn: 16, br: 1, c: ['#F2C230', '#1FB45A', '#FFFFFF', '#2468D6'], info: 'Todos contra todos em turno único. Os 8 primeiros vão às quartas e os 4 semifinalistas sobem para a Série A1.',
    st: [{ g: 1, n: '1ª fase', gr: s => [s.in.slice()], tw: 1, d: ['03-13', '07-10'], w: [6, 3], z: [[8, 'ok', 'Quartas'], [-2, 'dn', 'Caem']] },
      { n: 'Quartas de final', lg: 2, d: ['07-24', '07-31'], p: s => { const r = s.rk(0, 0); return [[r[0], r[7]], [r[3], r[4]], [r[1], r[6]], [r[2], r[5]]]; } },
      { n: 'Semifinal', lg: 2, d: ['08-14', '08-21'], p: s => lxNx(s.w(1)) }, { n: 'Final', lg: 2, d: ['09-04', '09-11'], fin: 1, p: s => lxNx(s.w(2)) }],
    end: s => ({ up: s.w(1), dn: s.rk(0, 0).slice(-2) }), nx: s => s.names(['up', 'dn'], lxPool('wbr').concat(lxA1())) },
  wENG: { n: "Women's Super League", cr: '1ª divisão da Inglaterra', eu: 1, fe: 1, src: 'wENG', nn: 14, c: ['#E0508F', '#1B1464', '#FFFFFF'], info: 'Todos contra todos em turno e returno. Quem somar mais pontos é campeão. O último cai.',
    st: [lxLeag(0, ['09-05', '05-16'], [[1, 'up', 'Campeão'], [2, 'q2', 'Champions'], [-1, 'dn', 'Cai']], { w: [0, 3] })], end: s => ({ up: [], dn: s.rk(0, 0).slice(-1) }), nx: s => s.names(['dn'], lxPool('wENG')) },
  wESP: { n: 'Liga F', cr: '1ª divisão da Espanha', eu: 1, fe: 1, h2h: 1, src: 'wESP', nn: 16, c: ['#B13CFF', '#1A0B33', '#FFFFFF'], info: 'Todos contra todos em turno e returno. Quem somar mais pontos é campeão. Os 2 últimos caem.',
    st: [lxLeag(0, ['08-29', '05-23'], [[1, 'up', 'Campeão'], [2, 'q2', 'Champions'], [-2, 'dn', 'Caem']], { w: [0, 3] })], end: s => ({ up: [], dn: s.rk(0, 0).slice(-2) }), nx: s => s.names(['dn'], lxPool('wESP')) },
  wGER: { n: 'Frauen-Bundesliga', cr: '1ª divisão da Alemanha', eu: 1, fe: 1, src: 'wGER', nn: 14, c: ['#E5484D', '#FFFFFF', '#0B0B0B'], info: 'Todos contra todos em turno e returno. Quem somar mais pontos é campeão. Os 2 últimos caem.',
    st: [lxLeag(0, ['08-28', '05-23'], [[1, 'up', 'Campeão'], [2, 'q2', 'Champions'], [-2, 'dn', 'Caem']], { w: [0, 3] })], end: s => ({ up: [], dn: s.rk(0, 0).slice(-2) }), nx: s => s.names(['dn'], lxPool('wGER')) },
  wFRA: { n: 'Première Ligue', cr: '1ª divisão da França', eu: 1, fe: 1, src: 'wFRA', nn: 12, c: ['#2F7DE1', '#0B1A4A', '#FFFFFF'], info: 'Turno e returno. Os 4 primeiros disputam o título em semifinal e final de jogo único. Os 2 últimos caem.',
    st: [lxLeag(0, ['09-04', '05-14'], [[4, 'ok', 'Semifinal'], [-2, 'dn', 'Caem']], { w: [0, 6] }),
      { n: 'Semifinal', lg: 1, d: ['05-29'], p: s => { const r = s.rk(0, 0); return [[r[0], r[3]], [r[1], r[2]]]; } }, { n: 'Final', lg: 1, d: ['06-05'], fin: 1, p: s => { const r = s.rk(0, 0); return [s.w(1).sort((a, b) => r.indexOf(a) - r.indexOf(b))]; } }],
    end: s => ({ up: [], dn: s.rk(0, 0).slice(-2) }), nx: s => s.names(['dn'], lxPool('wFRA')) },
  wITA: { n: 'Série A Feminina', cr: '1ª divisão da Itália', eu: 1, fe: 1, h2h: 1, src: 'wITA', nn: 12, c: ['#1CB5C9', '#0B2A66', '#FFFFFF'], info: 'Todos contra todos em turno e returno. Quem somar mais pontos é campeão. O último cai.',
    st: [lxLeag(0, ['09-26', '05-16'], [[1, 'up', 'Campeão'], [2, 'q2', 'Champions'], [-1, 'dn', 'Cai']], { w: [0, 6] })], end: s => ({ up: [], dn: s.rk(0, 0).slice(-1) }), nx: s => s.names(['dn'], lxPool('wITA')) },
  wucl: { n: 'Champions League Feminina', cr: 'Europa', eu: 1, fe: 1, h2h: 0, nn: 18, c: ['#8A6BFF', '#0A1A4A', '#FFFFFF', '#B8C4D8'], info: 'Fase de liga com 6 jogos por time. Os 4 primeiros vão direto às quartas e do 5º ao 12º jogam os playoffs.',
    src: () => ['Barcelona', 'Lyon', 'Chelsea', 'Bayern de Munique', 'Arsenal', 'Real Madrid', 'Manchester City', 'Paris Saint-Germain', 'Juventus', 'Roma', 'Paris FC', 'Inter de Milão', 'Benfica', 'Häcken', 'HB Køge', 'Servette', 'OH Leuven', 'Austria Viena'],
    st: [{ g: 1, n: 'Fase de liga', gr: s => [s.in.slice()], sw: 6, d: ['10-06', '12-16'], w: [3], z: [[4, 'ok', 'Quartas'], [8, 'po', 'Playoffs']] },
      { n: 'Playoffs', lg: 2, d: ['02-10', '02-17'], p: s => { const r = s.rk(0, 0); return [[r[7], r[8]], [r[4], r[11]], [r[6], r[9]], [r[5], r[10]]]; } },
      { n: 'Quartas de final', lg: 2, d: ['03-23', '03-31'], p: s => lxRow([0, 3, 1, 2].map(i => s.rk(0, 0)[i]), s.w(1)) }, { n: 'Semifinal', lg: 2, d: ['04-24', '05-01'], p: s => lxNx(s.w(2)) },
      { n: 'Final', lg: 1, d: ['05-22'], neu: 'Estádio Nacional (Varsóvia)', fin: 1, p: s => lxNx(s.w(3)) }],
    nx: s => s.swap(5, ['wENG', 'wESP', 'wFRA', 'wGER', 'wITA'].flatMap(k => LXT[k].slice().sort((a, b) => b[5] - a[5]).slice(0, 5).map(t => t[0])).concat(LXT.wucl.map(t => t[0]))) },

  // Ásia
  acle: { n: 'Champions da Ásia Elite', cr: 'AFC Champions League Elite', eu: 1, src: 'acle', h2h: 0, c: ['#E0A93B', '#0A1A4A', '#FFFFFF', '#1CB5C9'], reg: ['Leste', 'Oeste'], info: 'Duas regiões de 16 clubes, com 8 jogos para cada um. Os 8 melhores de cada região vão às oitavas. Das quartas em diante, jogo único na Arábia Saudita.',
    st: [{ g: 1, n: 'Fase de liga', gr: s => lxReg(s.in), gn: ['Região Leste', 'Região Oeste'], sw: 8, d: ['09-14', '02-17'], w: [2], z: [[8, 'ok', 'Oitavas']] },
      { n: 'Oitavas de final', lg: 2, d: ['03-02', '03-09'], p: s => [0, 1].flatMap(g => lxSeed(s.rk(0, g).slice(0, 8))) },
      { n: 'Quartas de final', lg: 1, d: ['04-23'], neu: 'Estádio Rei Abdullah (Jidá)', p: s => { const w = s.w(1); return [[w[0], w[5]], [w[4], w[1]], [w[2], w[7]], [w[6], w[3]]]; } },
      { n: 'Semifinal', lg: 1, d: ['04-27'], neu: 'Estádio Rei Abdullah (Jidá)', p: s => lxNx(s.w(2)) }, { n: 'Final', lg: 1, d: ['05-01'], neu: 'Estádio Rei Abdullah (Jidá)', fin: 1, p: s => lxNx(s.w(3)) }],
    nx: s => s.swapReg(4, 'acl2') },
  acl2: { n: 'Champions da Ásia 2', cr: 'AFC Champions League Two', eu: 1, src: 'acl2', h2h: 1, c: ['#1CB5C9', '#0A2540', '#FFFFFF', '#E0A93B'], info: '32 clubes em 8 grupos. Os 2 primeiros avançam. Mata-mata em ida e volta, com final em jogo único.',
    st: [{ g: 1, n: 'Fase de grupos', gr: s => s.ex.n ? lxReg(s.in).flatMap(r => lxDraw(r, 4)) : lxCut(s.in, 4), tw: 2, d: ['09-15', '12-23'], w: [3], z: [[2, 'ok', 'Oitavas']] },
      { n: 'Oitavas de final', lg: 2, d: ['02-10', '02-17'], p: s => [0, 2, 4, 6].flatMap(g => [[s.rk(0, g)[0], s.rk(0, g + 1)[1]], [s.rk(0, g + 1)[0], s.rk(0, g)[1]]]) },
      { n: 'Quartas de final', lg: 2, d: ['03-03', '03-10'], p: s => { const w = s.w(1); return [[0, 2], [1, 3], [4, 6], [5, 7]].map(([a, b]) => lxBet(w[a], w[b])); } }, { n: 'Semifinal', lg: 2, d: ['04-07', '04-14'], p: s => lxNx(s.w(2)) },
      { n: 'Final', lg: 1, d: ['05-15'], fin: 1, p: s => lxNx(s.w(3)) }],
    nx: s => s.swapReg(4, 'acle', -1) },

  // África
  cafcl: { n: 'Champions da África', cr: 'CAF Champions League', eu: 1, src: 'cafcl', h2h: 1, c: ['#E0A93B', '#0B5A33', '#FFFFFF', '#D12F2F'], info: '16 clubes em 4 grupos. Os 2 primeiros avançam. Todo o mata-mata, inclusive a final, é em ida e volta, com gol fora de casa como desempate.',
    st: [{ g: 1, n: 'Fase de grupos', gr: s => s.ex.n ? lxDraw(s.in, 4) : lxCut(s.in, 4), tw: 2, d: ['11-20', '02-13'], w: [6], z: [[2, 'ok', 'Quartas']] },
      { n: 'Quartas de final', lg: 2, d: ['03-12', '03-19'], ag: 1, p: lxCaf }, { n: 'Semifinal', lg: 2, d: ['04-09', '04-16'], ag: 1, p: s => lxNx(s.w(1)) }, { n: 'Final', lg: 2, d: ['05-15', '05-22'], ag: 1, fin: 1, p: s => lxNx(s.w(2)) }],
    nx: s => s.swap(4, lxPool('cafcc', 1)) },
  cafcc: { n: 'Copa das Confederações da África', cr: 'CAF Confederation Cup', eu: 1, src: 'cafcc', h2h: 1, c: ['#F28A1C', '#0B2A66', '#FFFFFF', '#1FB45A'], info: '16 clubes em 4 grupos. Os 2 primeiros avançam. Todo o mata-mata, inclusive a final, é em ida e volta, com gol fora de casa como desempate.',
    st: [{ g: 1, n: 'Fase de grupos', gr: s => s.ex.n ? lxDraw(s.in, 4) : lxCut(s.in, 4), tw: 2, d: ['11-21', '02-14'], w: [0], z: [[2, 'ok', 'Quartas']] },
      { n: 'Quartas de final', lg: 2, d: ['03-13', '03-20'], ag: 1, p: lxCaf }, { n: 'Semifinal', lg: 2, d: ['04-10', '04-17'], ag: 1, p: s => lxNx(s.w(1)) }, { n: 'Final', lg: 2, d: ['05-08', '05-15'], ag: 1, fin: 1, p: s => lxNx(s.w(2)) }],
    nx: s => s.swap(4, lxPool('cafcl', -1)) },

  // Concacaf
  ccc: { n: 'Copa dos Campeões da Concacaf', cr: 'Concacaf Champions Cup', c: ['#E0A93B', '#0B0B0B', '#FFFFFF', '#1CB5C9'], info: '27 clubes em mata-mata. Cinco entram direto nas oitavas. Ida e volta com gol fora de casa como desempate, e final em jogo único.',
    src: () => ['Inter Miami', 'Cartaginés', 'St. Louis City', 'Motagua', 'Tigres UANL', 'Cavalry FC', 'León', 'Olimpia (HON)', 'Club América', 'Forge FC', 'Pumas UNAM', 'Portmore United', 'Nashville SC', 'New England Revolution', 'Monterrey', 'Atlético Ottawa', 'Guadalajara', 'Saprissa', 'Pachuca', 'Violette', 'FC Dallas', 'Marathón', 'Cruz Azul', 'Mount Pleasant', 'Alajuelense', 'Toluca', 'Vancouver Whitecaps'],
    st: [{ n: '1ª fase', lg: 2, d: ['02-03', '02-10'], ag: 1, p: s => { const l = s.ex.n ? lxCcc(s) : s.in; return lxCut(l.slice(0, 22), 2); } },
      { n: 'Oitavas de final', lg: 2, d: ['03-10', '03-17'], ag: 1, p: s => { const w = s.w(0), b = s.in.slice(22); return [[b[0], w[0]], lxBet(b[1], w[1]), lxBet(w[2], w[3]), lxBet(b[2], w[4]), [b[3], w[5]], lxBet(w[6], w[7]), lxBet(w[8], w[9]), [b[4], w[10]]]; } },
      { n: 'Quartas de final', lg: 2, d: ['04-07', '04-14'], ag: 1, p: s => lxNx(s.w(1)) }, { n: 'Semifinal', lg: 2, d: ['04-28', '05-05'], ag: 1, p: s => lxNx(s.w(2)) }, { n: 'Final', lg: 1, d: ['06-05'], fin: 1, p: s => lxNx(s.w(3)) }],
    nx: s => s.swap(6, lxPool('cac').concat(['Seattle Sounders', 'LAFC'])) },
  cac: { n: 'Copa Centro-Americana', cr: 'Concacaf Central American Cup', src: 'cac', c: ['#2F7DE1', '#0A1A4A', '#FFFFFF', '#E0A93B'], info: '20 clubes em 4 grupos de 5, em turno único. Os 2 primeiros avançam. Mata-mata e final em ida e volta.',
    st: [{ g: 1, n: 'Fase de grupos', gr: s => s.ex.n ? lxDraw(s.in, 5) : lxCut(s.in, 5), tw: 1, d: ['07-28', '08-26'], w: [3], z: [[2, 'ok', 'Quartas']] },
      { n: 'Quartas de final', lg: 2, d: ['09-15', '09-22'], ag: 1, p: s => { const a = lxAll(s, 0, 4, 1), b = lxAll(s, 0, 4, 2); return [[a[0], b[3]], [a[3], b[0]], [a[1], b[2]], [a[2], b[1]]]; } },
      { n: 'Semifinal', lg: 2, d: ['10-20', '10-27'], ag: 1, p: s => lxNx(s.w(1)) }, { n: 'Final', lg: 2, d: ['11-24', '12-01'], ag: 1, fin: 1, p: s => lxNx(s.w(2)) }],
    nx: () => null },

  // Oceania
  ofcp: { n: 'Liga Profissional da Oceania', cr: 'OFC Pro League', src: 'ofcp', c: ['#1CB5C9', '#0A2540', '#FFFFFF', '#2DBE6C'], info: '8 clubes em turno e returno. Os 4 melhores vão ao grupo dos líderes e os outros ao dos desafiantes. O 4º líder defende a vaga na semifinal contra o melhor desafiante.',
    st: [{ g: 1, n: 'Fase de circuito', gr: s => [s.in.slice()], tw: 2, d: ['01-17', '04-11'], w: [6, 3], neu: r => LXOV[Math.floor(r / 3) % LXOV.length], z: [[4, 'ok', 'Líderes']] },
      { g: 1, n: 'Líderes e desafiantes', gr: s => [s.rk(0, 0).slice(0, 4), s.rk(0, 0).slice(4)], gn: ['Líderes', 'Desafiantes'], tw: 1, d: ['04-24', '05-06'], w: [6, 3], neu: r => LXOV[Math.floor(r / 3) % LXOV.length], z: [[3, 'ok', 'Semifinal'], [1, 'po', 'Repescagem']], z2: [[1, 'po', 'Repescagem']] },
      { n: 'Repescagem', lg: 1, d: ['05-12'], neu: 'Eden Park (Auckland)', p: s => [[s.rk(1, 0)[3], s.rk(1, 1)[0]]] },
      { n: 'Semifinal', lg: 1, d: ['05-16'], neu: 'Eden Park (Auckland)', p: s => { const r = s.rk(1, 0); return [[r[0], s.w(2)[0]], [r[1], r[2]]]; } }, { n: 'Final', lg: 1, d: ['05-23'], neu: 'Eden Park (Auckland)', fin: 1, p: s => lxNx(s.w(3)) }],
    nx: () => null },
  ofcl: { n: 'Champions da Oceania', cr: "OFC Men's Champions League", src: 'ofcl', nn: 8, c: ['#2DBE6C', '#0B3B5C', '#FFFFFF', '#F2C230'], info: '8 clubes em 2 grupos de turno único. Os 2 primeiros vão à semifinal. Tudo em jogo único, em Fiji.',
    st: [{ g: 1, n: 'Fase de grupos', gr: s => s.ex.n ? lxDraw(s.in, 4) : lxCut(s.in, 4), tw: 1, d: ['08-08', '08-15'], w: [0, 3, 6], neu: 'HFC Bank Stadium (Suva)', z: [[2, 'ok', 'Semifinal']] },
      { n: 'Semifinal', lg: 1, d: ['08-18'], neu: 'HFC Bank Stadium (Suva)', p: s => [[s.rk(0, 0)[0], s.rk(0, 1)[1]], [s.rk(0, 1)[0], s.rk(0, 0)[1]]] }, { n: 'Final', lg: 1, d: ['08-22'], neu: 'HFC Bank Stadium (Suva)', fin: 1, p: s => lxNx(s.w(1)) }],
    nx: s => s.swap(1, lxPool('ofcl')) }
};
const LXOV = ['Eden Park (Auckland)', 'PNG Football Stadium (Port Moresby)', 'Estádio Nacional (Honiara)', 'HFC Bank Stadium (Suva)', 'Lakeside Stadium (Melbourne)'];   // a liga da Oceania passa por uma cidade de cada vez
const LXK = Object.keys(LXC);
LXK.forEach(k => { const c = LXC[k].c.slice(); TH[k] = { c, a: 0, b: c[1] === '#FFFFFF' ? 0 : 1, g: [0, c.length > 3 ? 3 : 2], s: c.length > 3 ? 3 : 0 }; });
const lxIco = k => { const c = LXC[k].c, d = c[1] === '#FFFFFF' ? c[2] : c[1], t = { z: 'B', w: '♀', a: 'AS', c: 'AF', o: 'OC' }[k[0]], q = k === 'ccc' || k === 'cac' ? 'CN' : t; return `<svg class="clg" viewBox="0 0 40 40" role="img" aria-label="${LXC[k].n}"${OF_LIB && OFC['c:' + k] ? ` data-of="c:${k}"` : ''} xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="18" fill="${d}" stroke="${c[0]}" stroke-width="2.6"/><path d="M13 9h14v5c0 5-3 8-7 8s-7-3-7-8z" fill="${c[0]}"/><rect x="18.5" y="21" width="3" height="4" fill="${c[0]}"/><text x="20" y="34" font-size="9" font-weight="900" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" fill="#fff">${q}</text></svg>`; };

LXK.forEach(k => { LGO[k] = lxIco(k); CKN[LXC[k].n] = CKN[LXC[k].n] || k; });

// ---------- clubes e jogadores ----------
const lxSt = () => G.lx.st[0], lxC = () => LXC[G.av.k];
const lxEast = new Set(['CHN', 'AUS', 'JPN', 'KOR', 'THA', 'MAS', 'VIE', 'HKG', 'SIN', 'IDN', 'CAM']);
const lxNmOf = t => {   // nome inventado, no idioma do país do clube
  const L = (LXN[t.cty] || [])[4], w = lxC().fe; if (w && !L) return R.pick(FNF) + ' ' + R.pick(LN);
  const p = L === 'pc' ? LXNP.pc : AVNP[L] || NM[L] || NM.x, f = w ? LXNP.fw[L] : null; return R.pick(f || p[0]) + ' ' + R.pick(p[1]);
};
function lxPl(t, pos, ovr, age, name) {
  ovr = R.clamp(Math.round(ovr), 25, 97); const p = { id: G.nid++, name, pos, age, ovr, pot: R.clamp(ovr + (age < 24 ? R.rnd(2, 12) : 0), ovr, 99), at: ATOFF[POSG[pos]].map(x => R.clamp(ovr + x + R.rnd(-4, 4), 20, 99)), club: t.id, contract: 3, g: 0, gl: 0, a: 0, as: 0, al: 0, cs: 0, cl: 0, y: 0, susp: 0, inj: 0, cg: 0, cas: 0, ca: 0 };
  G.players[p.id] = p; t.squad.push(p.id); return p;
}
function lxFit(t) {   // acerta os overalls para o time ter exatamente a força t.f
  for (let i = 0; i < 4; i++) { const d = Math.round(t.f - teamOvr(t)); if (!d) return; t.squad.forEach(id => { const p = P(id); p.ovr = R.clamp(p.ovr + d, 25, 97); p.pot = Math.max(p.pot, p.ovr); p.at = p.at.map(x => R.clamp(x + d, 20, 99)); }); }
}
const LXMIN = { GL: 2, ZG: 4, LD: 2, LE: 2, VL: 2, MC: 3, MD: 1, ME: 1, AD: 1, AE: 1, CA: 2 };
function lxAdd(o) {
  const t = Object.assign({ id: G.teams.length + 1, form: R.pick(['4-4-2', '4-3-3', '4-3-3']), style: R.pick(['eq', 'eq', 'pre', 'pos', 'ctr']), lineup: null, squad: [], ext: 'LX', pat: 's', cap: 15000, money: 0, rep: 50 }, o);
  if (!FORMS[t.form]) t.form = '4-4-2'; G.teams.push(t); return t;
}
function lxMk(n) {   // clube pelo nome: o que já está no jogo, o de ligas-dados.js ou o da carreira. Devolve o id
  const e = G.teams.find(t => t.name === n); if (e) return e.id;
  const fe = !!lxC().fe, d = Object.keys(LXT).filter(k => (k[0] === 'w') === fe).flatMap(k => LXT[k]).find(x => x[0] === n), a = !fe && ARENAS[n];
  if (!d) {   // clube que já existe na carreira (rebaixado da 1ª divisão, por exemplo): leva o elenco do início do jogo
    const f = fe && FEMC.find(x => x[0] === n);
    if (f) { const t = lxAdd({ name: n, short: f[1], uf: f[2], cty: f[2], c1: f[3], c2: f[4], pat: f[5], f: Math.min(64, f[6]), arena: 'Estádio ' + n }), q = { G: ['GL'], D: ['ZG', 'LD', 'ZG', 'LE'], M: ['VL', 'MC', 'MC', 'MD', 'ME'], A: ['CA', 'AD', 'AE'] }; (f[8] || '').split('|').filter(Boolean).forEach(l => l.slice(2).split(',').forEach((x, i) => lxPl(t, q[l[0]][i % q[l[0]].length], t.f - Math.floor(i / q[l[0]].length) * 2.5, R.rnd(19, 32), x))); lxFill(t); return t.id; }
    const W = ccWorld(0), w = W.L.find(x => x.name === n); if (!w) throw new Error('clube sem ficha: ' + n);
    const t = lxAdd(Object.assign(ccMini(w.t), { cap: w.t.cap, arena: w.t.arena, form: w.t.form, cty: w.t.lg || w.t.l2 || w.t.uf, f: Math.round(w.ovr * 10) / 10 }));
    w.t.squad.forEach(i => { const p = W.g.players[i]; lxPl(t, p.pos, p.ovr, p.age, p.name); }); t.f = Math.round(teamOvr(t) * 10) / 10; return t.id;
  }
  const t = lxAdd({ name: n, short: d[1], uf: d[2], cty: d[2], c1: d[3], c2: d[4], f: d[5], arena: a ? a[0] : 'Estádio ' + n, cap: a ? a[1] : Math.round(4 + d[5] / 3) * 1000 }), L = d[6] ? d[6].split('|') : [];
  L.forEach((x, i) => {   // do mais ao menos utilizado: titulares um pouco acima da média, reservas abaixo
    const [nm, c] = x.split('~'), pos = POS[parseInt(c[0], 16)], yy = c.length > 1 ? +c.slice(1) : null, age = yy == null ? R.rnd(20, 31) : R.clamp(Y0 - (yy > 50 ? 1900 : 2000) - yy, 16, 42);
    lxPl(t, pos, t.f + 2.5 - Math.min(i, 24) * .42 + R.rnd(-1, 1), age, nm);
  });
  lxFill(t); return t.id;
}
function lxFill(t) {   // completa com nomes inventados só quando faltam jogadores
  const real = t.squad.length > 0, cnt = {}; t.squad.forEach(i => { const q = P(i).pos; cnt[q] = (cnt[q] || 0) + 1; });
  for (const pos in LXMIN) for (let i = cnt[pos] || 0; i < LXMIN[pos] && (t.squad.length < 21 || (pos === 'GL' && !i)); i++) lxPl(t, pos, t.f - (real ? 6 : i * 3) + R.rnd(-3, 2), ageRand(), lxNmOf(t));
  lxFit(t);
}
function lxYear() {   // virada de edição: idade, evolução, aposentadorias e estatísticas zeradas
  G.teams.forEach(t => {
    t.squad.slice().forEach(id => {
      const p = P(id), d = p.age <= 21 ? R.rnd(0, 3) : p.age <= 25 ? R.rnd(-1, 2) : p.age <= 30 ? R.rnd(-1, 1) : p.age <= 33 ? R.rnd(-2, 0) : R.rnd(-3, -1); p.age++;
      if (p.age > (p.pos === 'GL' ? 39 : 35) + R.rnd(0, 3)) { t.squad.splice(t.squad.indexOf(id), 1); delete G.players[id]; lxPl(t, p.pos, t.f - R.rnd(1, 7), R.rnd(18, 22), lxNmOf(t)); return; }
      p.ovr = R.clamp(p.ovr + d, 25, 97); p.pot = Math.max(p.pot, p.ovr); p.at = p.at.map(x => R.clamp(x + d, 20, 99));
    });
    t.f = Math.round(R.clamp(t.f + R.rnd(-15, 15) / 10, 32, 95) * 10) / 10; t.lineup = null; lxFit(t);
  });
}

// ---------- sorteios e tabelas ----------
const lxCut = (l, n) => { const o = []; for (let i = 0; i < l.length; i += n) o.push(l.slice(i, i + n)); return o; };
const lxReg = l => [l.filter(i => lxEast.has(T(i).cty)), l.filter(i => !lxEast.has(T(i).cty))];
const lxClash = l => { let c = 0; l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (T(a).cty === T(b).cty) c++; })); return c; };
function lxDraw(ids, n) {   // potes por força; evita clubes do mesmo país no mesmo grupo
  const l = ids.slice().sort((a, b) => T(b).f - T(a).f), q = ids.length / n; let best = null, bc = 1e9;
  for (let i = 0; i < 120 && bc; i++) { const g = Array.from({ length: q }, () => []); for (let p = 0; p < n; p++) R.shuffle(l.slice(p * q, (p + 1) * q)).forEach((id, j) => g[j].push(id)); const c = g.reduce((s, x) => s + lxClash(x), 0); if (c < bc) { bc = c; best = g; } }
  return best;
}
function lxBet(a, b) {   // [melhor campanha na fase de grupos, a outra]; sem grupos, vale a força
  if (!a || !b) return [a, b]; const s = lxSt(), t = s && s.g ? lxTab(s) : null, k = i => t && t[i] && t[i].j ? t[i].p / t[i].j * 1000 + (t[i].gp - t[i].gc) * 5 + t[i].gp + T(i).f / 1000 : T(i).f; return k(a) >= k(b) ? [a, b] : [b, a];
}
function lxCaf(s) {   // quartas: 1º de um grupo contra 2º de outro
  let r, n = 0; do { r = R.shuffle([0, 1, 2, 3]); } while (r.some((x, i) => x === i) && n++ < 200); return [0, 1, 2, 3].map(i => [s.rk(0, i)[0], s.rk(0, r[i])[1]]);
}
const lxAll = (s, i, n, p) => Array.from({ length: n }, (_, g) => s.rk(i, g)[p - 1]).sort((a, b) => lxBet(a, b)[0] === a ? -1 : 1);   // todos os colocados em p-ésimo, do melhor ao pior
function lxCcc(s) {   // 5 entram nas oitavas; os outros 22 se enfrentam, fortes contra fracos, sem confronto do mesmo país
  const l = s.in.slice().sort((a, b) => T(b).f - T(a).f), by = R.shuffle(l.slice(0, 9)).slice(0, 5), o = l.filter(i => !by.includes(i)), a = R.shuffle(o.slice(0, 11)); let b = o.slice(11), bc = 99, bb = b;
  for (let i = 0; i < 200 && bc; i++) { b = R.shuffle(b.slice()); const c = b.filter((x, j) => T(x).cty === T(a[j]).cty).length; if (c < bc) { bc = c; bb = b.slice(); } }
  G.lx.in = a.flatMap((x, i) => [x, bb[i]]).concat(by); s.in = G.lx.in; return s.in;
}
const lxPool = (k, best = 0) => LXT[k].slice().sort((a, b) => best * (b[5] - a[5])).slice(0, best ? 9 : 99).map(t => t[0]);   // best: 1 = só os mais fortes, -1 = só os mais fracos
const lxA1 = () => FEMC.slice().sort((a, b) => a[6] - b[6]).slice(0, 4).map(x => x[0]);   // clubes da A1 que podem cair para a A2
function lxEuler(rs) {   // distribui o mando: em cada jogo, quem recebe; todos com o mesmo número de jogos em casa e fora
  const adj = {}, E = []; rs.forEach((m, r) => m.forEach(([a, b]) => { const e = { a, b, r, u: 0 }; E.push(e); (adj[a] = adj[a] || []).push(e); (adj[b] = adj[b] || []).push(e); }));
  const o = rs.map(() => []); E.forEach(e0 => { if (e0.u) return; let v = e0.a; for (;;) { const e = adj[v].find(x => !x.u); if (!e) break; e.u = 1; const w = e.a === v ? e.b : e.a; o[e.r].push([v, w]); v = w; } }); return o;
}
function lxSwiss(ids, n) {   // n rodadas em que todos jogam, sem repetir adversário e com o mínimo de jogos entre clubes do mesmo país
  let best = null, bc = 1e9; for (let i = 0; i < 300 && bc; i++) { const rs = R.shuffle(roundRobin(ids).slice(0, ids.length - 1)).slice(0, n), c = rs.flat().filter(m => T(m[0]).cty === T(m[1]).cty).length; if (c < bc) { bc = c; best = rs; } } return lxEuler(best);
}
function lxFx(ids, S) {   // rodadas de um grupo: [[mandante, visitante], ...]
  if (S.sw) return lxSwiss(ids, S.sw); const l = ids.slice(), odd = l.length % 2; if (odd) l.push(0);
  let rs = roundRobin(l).map(r => r.filter(m => m[0] && m[1])); if (S.tw === 1) { rs = rs.slice(0, l.length - 1); if (odd) rs = lxEuler(rs); } return rs;
}
const lxIso = md => (lxC().eu && md < '07' ? G.year + 1 : G.year) + '-' + md;
function lxDays(a, b, n, w) {   // n datas entre a e b, sempre nos dias da semana de w (0 = domingo)
  const o = [], wd = d => new Date(d + 'T12:00:00Z').getUTCDay(), len = daysTo(a, b); let last = '';
  for (let i = 0; i < n; i++) { const x = addDays(a, Math.round(n < 2 ? 0 : len * i / (n - 1))); let d = x; for (let j = 0; j < 7; j++) { const p = [addDays(x, j), addDays(x, -j)].find(q => w.includes(wd(q)) && q > last); if (p) { d = p; break; } } while (d <= last || !w.includes(wd(d))) d = addDays(d, 1); o.push(d); last = d; } return o;
}
const lxMm = new WeakMap();
function lxTab(s) {   // tabela de uma etapa de grupos, somada dos resultados
  const n = s.r.length, c = lxMm.get(s); if (c && c.n === n) return c.t; const t = {}; s.gr.flat().forEach(i => { t[i] = { p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }; });
  s.r.forEach((r, i) => r.forEach((g, j) => { const m = s.fx[i][j]; [[m[0], g[0], g[1]], [m[1], g[1], g[0]]].forEach(([id, f, k]) => { const x = t[id]; x.j++; x.gp += f; x.gc += k; if (f > k) { x.v++; x.p += 3; } else if (f === k) { x.e++; x.p++; } else x.d++; }); }));
  lxMm.set(s, { n, t, rk: {} }); return t;
}
function lxRank(s, g) {   // desempate: saldo e gols; vitórias primeiro no Brasil; confronto direto primeiro onde o regulamento manda
  const t = lxTab(s), c = lxMm.get(s); if (c.rk[g]) return c.rk[g].slice(); const C = lxC(), sg = i => t[i].gp - t[i].gc, by = (a, b) => (C.br ? t[b].v - t[a].v : 0) || sg(b) - sg(a) || t[b].gp - t[a].gp || t[b].v - t[a].v || a - b;
  let l = s.gr[g].slice().sort((a, b) => t[b].p - t[a].p || by(a, b));
  if (C.h2h && s.r.length) { const o = []; for (let i = 0; i < l.length;) { let j = i; while (j < l.length && t[l[j]].p === t[l[i]].p) j++; const q = l.slice(i, j); if (q.length > 1) { const S = new Set(q), m = {}; q.forEach(x => { m[x] = [0, 0]; }); s.r.forEach((r, a) => r.forEach((z, b) => { const [h, w] = s.fx[a][b]; if (!S.has(h) || !S.has(w)) return; const d = z[0] - z[1]; m[h][1] += d; m[w][1] -= d; if (d > 0) m[h][0] += 3; else if (d < 0) m[w][0] += 3; else { m[h][0]++; m[w][0]++; } })); q.sort((x, y) => m[y][0] - m[x][0] || m[y][1] - m[x][1] || by(x, y)); } o.push(...q); i = j; } l = o; }
  c.rk[g] = l; return l.slice();
}
function lxH() {   // o que as regras de cada competição enxergam
  const L = G.lx, s = { in: L.in, ex: L.ex, rk: (i, g) => lxRank(L.st[i], g), w: i => L.st[i] ? L.st[i].ties.map(t => t.w).filter(Boolean) : [], l: i => L.st[i] ? L.st[i].ties.filter(t => t.w).map(t => t.w === t.h ? t.a : t.h) : [] };
  const has = n => L.in.some(i => T(i).name === n), f = n => { const t = G.teams.find(x => x.name === n), d = t || Object.keys(LXT).filter(k => (k[0] === 'w') === !!lxC().fe).flatMap(k => LXT[k]).find(x => x[0] === n); return t ? t.f : d ? d[5] : 55; };
  s.names = (ks, pool) => { const o = [...new Set(ks.flatMap(k => L.end[k]))], p = R.shuffle([...new Set(pool)].filter(n => !has(n))).slice(0, o.length); return { out: o.slice(0, p.length), in: p }; };
  s.swap = (n, pool, from) => { const weak = i => T(i).f + R.rnd(0, 6), o = (from || L.in).map(i => [i, weak(i)]).filter(x => x[0] !== L.end.ch).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]), p = [...new Set(pool)].filter(x => !has(x)).map(x => [x, f(x) + R.rnd(0, 6)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]); return { out: o.slice(0, p.length), in: p }; };
  s.swapReg = (n, sec, b = 1) => { const r = lxReg(L.in), e = [true, false].map((ea, i) => s.swap(n, LXT[sec].filter(t => lxEast.has(t[2]) === ea).sort((x, y) => b * (y[5] - x[5])).slice(0, 7).map(t => t[0]), r[i])); return { out: e.flatMap(x => x.out), in: e.flatMap(x => x.in) }; };
  return s;
}
const LXTIER = { ENG: ['Leicester City'], ESP: [], ITA: [], GER: [], FRA: [] };
function lxDivs() {   // segundas divisões: nomes de quem está na 1ª (top) e de quem pode subir da 3ª (low)
  const C = lxC(), x = G.lx.ex; if (x.top) return x; const W = ccWorld(0).L, src = new Set(LXT[C.src].map(t => t[0])), tp = W.filter(w => w.t.lg === C.top).map(w => w.name).filter(n => !src.has(n));
  x.top = tp; x.low = [...new Set((C.low || []).concat([C.top + '3']).flatMap(k => (LXT[k] || []).map(t => t[0])).concat(LXTIER[C.top], W.filter(w => w.t.l2 === C.top).map(w => w.name)))].filter(n => !src.has(n) && !tp.includes(n)); return x;
}
let lxDry = false;
function lxGuest(k) {   // adversário de fora nas repescagens: o 16º da 1ª divisão ou o 3º da 3ª
  if (lxDry) return 0; const x = lxDivs(), W = ccWorld(0).L, f = n => (W.find(w => w.name === n) || { ovr: 60 }).ovr; x.g = x.g || {};
  if (!x.g[k]) x.g[k] = k === 'top' ? R.pick(x.top.slice().sort((a, b) => f(a) - f(b)).slice(0, 5)) : R.pick(x.low); return lxMk(x.g[k]);
}

// ---------- edições ----------
function lxBuild() {   // monta a etapa G.lx.i
  const L = G.lx, C = lxC(), S = C.st[L.i], s = lxH(); L.r = 0;
  if (S.g) { const gr = S.gr(s), fx = []; gr.forEach((ids, g) => lxFx(ids, S).forEach((r, i) => { (fx[i] = fx[i] || []).push(...r.map(m => [m[0], m[1], g])); })); L.st[L.i] = { g: 1, gr, fx, r: [], dt: lxDays(lxIso(S.d[0]), lxIso(S.d[1]), fx.length, S.w) }; }
  else L.st[L.i] = { lg: S.lg, dt: S.d.map(lxIso), ties: S.p(s).map(([a, b]) => S.lg === 2 ? { h: b, a, w: null } : { h: a, a: b, w: null }) };
}
function lxStart() { const L = G.lx; L.st = []; L.i = 0; L.r = 0; L.end = null; G.players && Object.values(G.players).forEach(p => { ['g', 'gl', 'a', 'as', 'al', 'cs', 'cl', 'y', 'susp', 'inj', 'cg', 'cas', 'ca'].forEach(k => { p[k] = 0; }); }); G.morale = 60; lxBuild(); G.date = addDays(L.st[0].dt[0], -1); }
function lxPrep(k) {
  const C = LXC[k]; G = { mode: 'cc', v: 1, year: AVY[k] || Y0, date: Y0 + '-01-02', nid: 1, diff: 1, me: 1, teams: [], players: {}, news: [], nw: [], nwId: 0, ledger: {}, morale: 60, coach: { name: avCoach() }, amb: { w: 1, c: 1, v: 1 }, av: { k, f: 'l', my: null, ed: [] }, lx: { ex: { n: 0 }, in: [] }, ui: {} };
  const l = typeof C.src === 'function' ? C.src() : LXT[C.src].map(t => t[0]).slice(0, C.nn || 99); G.lx.in = l.map(lxMk); lxStart();
}
function lxNext() {   // próxima edição: quem sobe, quem cai e quem se classifica
  const L = G.lx, C = lxC(), x = L.ex; let e = null; x.n++;
  if (C.top) {
    const D = lxDivs(), W = ccWorld(0).L, f = n => (G.teams.find(t => t.name === n) || W.find(w => w.name === n) || {}).f || (W.find(w => w.name === n) || { ovr: 60 }).ovr, up = L.end.up.map(i => T(i).name), nd = Math.min(L.end.dn.length, D.low.length), dn = L.end.dn.slice(-nd).map(i => T(i).name);
    const fall = D.top.map(n => [n, f(n) + R.rnd(0, 7)]).sort((a, b) => a[1] - b[1]).slice(0, up.length).map(a => a[0]), rise = R.shuffle(D.low.slice()).slice(0, nd);
    D.top = D.top.filter(n => !fall.includes(n)).concat(up); D.low = D.low.filter(n => !rise.includes(n)).concat(dn); D.g = null; e = { out: L.end.up.concat(L.end.dn.slice(-nd)), in: fall.concat(rise) };
  } else if (C.nx) e = C.nx(lxH());
  G.year++; const add = e ? e.in.map(lxMk) : []; lxYear(); if (e) L.in = L.in.filter(i => !e.out.includes(i)).concat(add);
  x.up = L.end.up; x.dn = L.end.dn; lxStart();
}

// ---------- jogos ----------
const lxLb = (S, s, r) => S.g ? (s.gr[0].length === G.lx.in.length ? (S.n === 'Temporada regular' ? '' : S.n + ' • ') : S.n + ' • ') + (r + 1) + 'ª rodada' : S.n + (S.lg === 2 ? r ? ' (volta)' : ' (ida)' : '');
function lxCur() {   // a próxima data: { S, s, d, lb, ms: [{ h, a, g?, t? }], v: palco neutro }
  const L = G.lx, S = lxC().st[L.i], s = L.st[L.i]; if (L.end || !s) return null; const v = typeof S.neu === 'function' ? S.neu(L.r) : S.neu || '';
  return { S, s, v, r2: !S.g && L.r > 0, d: s.dt[L.r], lb: lxLb(S, s, L.r), ms: S.g ? s.fx[L.r].map(m => ({ h: m[0], a: m[1], g: m[2] })) : s.ties.map(t => L.r ? { h: t.a, a: t.h, t } : { h: t.h, a: t.a, t }) };
}
const lxNxN = () => { const L = G.lx, st = lxC().st, S = st[L.i], n = st[L.i + 1], no = /^(Playout|Repescagem)/; return S && n && !S.g && !n.g && !no.test(S.n) && !no.test(n.n) ? n.n : ''; };   // fase seguinte de um mata-mata
function lxDay() {   // joga uma data inteira; também roda no ensaio da partida ao vivo. Devolve { user, results }
  const L = G.lx, C = lxC(), c = lxCur(), out = { user: null, results: [] }, rr = []; if (!c) return out; const { S, s } = c, leg = L.r; G.date = c.d;
  const pl = Object.values(G.players), s0 = pl.filter(p => p.susp > 0), i0 = pl.filter(p => p.inj > 0), on = NWQ.on, um = JUR.um, jd0 = JUR.d; NWQ.on = false; NWQ.k = null; JUR.d = null;
  try {
    c.ms.forEach(m => {
      const one = !S.g && S.lg === 1; JUR.um = c.v ? { h: m.h, a: m.a, arena: c.v } : null;
      const res = simMatch(T(m.h), T(m.a), { cup: one && !S.hi, nl: true, neu: !!c.v }); if (c.v) res.arena = c.v; const r = { h: m.h, a: m.a, hg: res.hg, ag: res.ag }, t = m.t; if (m.g != null) r.g = m.g; if (res.pen) r.pen = res.pen; rr.push(r);
      if (one) { t.hg = res.hg; t.ag = res.ag; t.pen = res.pen || null; t.w = res.hg === res.ag ? (S.hi ? t.h : res.w) : res.hg > res.ag ? t.h : t.a; if (S.hi && res.hg === res.ag) t.why = 'melhor campanha'; }
      else if (!S.g && !leg) t.l1 = [res.hg, res.ag];
      else if (!S.g) {
        t.l2 = [res.ag, res.hg]; t.hg = t.l1[0] + t.l2[0]; t.ag = t.l1[1] + t.l2[1];
        if (t.hg !== t.ag) t.w = t.hg > t.ag ? t.h : t.a; else if (S.hi) { t.w = t.a; t.why = 'melhor campanha'; } else if (S.ag && t.l1[1] !== t.l2[0]) { t.w = t.l1[1] > t.l2[0] ? t.a : t.h; t.why = 'gols fora'; } else { t.pen = shootout(t.h, t.a); t.w = t.pen[0] > t.pen[1] ? t.h : t.a; }
        r.ko = res.ko = { l: [t.l1[1], t.l1[0]], w: t.w === m.h ? 0 : 1 }; if (t.pen) r.ko.p = [t.pen[1], t.pen[0]]; if (S.fin) r.ko.f = 1; if (S.ag) r.ko.x = 1; if (S.hi) r.ko.hi = 1;
      }
      if (ccMine(m)) {
        const home = m.h === G.me, f = home ? res.hg : res.ag, k = home ? res.ag : res.hg, x = { date: G.date, comp: C.n, round: c.lb, h: m.h, a: m.a, hg: res.hg, ag: res.ag, pen: res.pen, home, r: res.pen ? (res.w === G.me ? 'V' : 'D') : f > k ? 'V' : f < k ? 'D' : 'E' };
        if (r.ko) x.ko = r.ko; if (one && S.hi) x.hi = 1; moraleMatch(x.r, f, k); out.user = { res, m: x };
      }
    });
  } finally { NWQ.on = on; JUR.um = um; JUR.d = jd0; }
  const pld = new Set(rr.flatMap(r => [r.h, r.a])); s0.forEach(p => { if (pld.has(p.club)) p.susp--; }); i0.forEach(p => { if (pld.has(p.club)) p.inj--; });
  if (S.g) s.r.push(rr.map(r => [r.hg, r.ag])); L.last = { lb: c.lb, d: c.d, rr }; out.results.push({ cup: 1, rr }); out.lb = c.lb;
  if (out.user) { const v = G.av; v.mt = v.mt || []; v.mt.unshift(avLogOf(out.user.m)); if (v.mt.length > 60) v.mt.length = 60; }
  L.r++; if (L.r >= s.dt.length) { L.i++; if (L.i < C.st.length) lxBuild(); else lxEnd(); } return out;
}
function lxEnd() {
  const L = G.lx, C = lxC(), s = lxH(), f = C.st.findIndex(S => S.fin), r = f < 0 ? s.rk(0, 0) : [s.w(f)[0], s.l(f)[0]]; L.i = C.st.length - 1; L.r = 0; L.end = Object.assign({ up: [], dn: [] }, C.end ? C.end(s) : {}, { ch: r[0], vi: r[1] });
}
const lxMine = () => { const c = lxCur(); return c && c.ms.find(ccMine); };
function lxFut() {   // seu time já tem lugar garantido em alguma etapa mais à frente?
  const L = G.lx, C = lxC(), s = lxH(); lxDry = true;
  try { for (let j = L.i + 1; j < C.st.length; j++) { try { if (!C.st[j].g && C.st[j].p(s).flat().includes(G.me)) return true; } catch (e) { } } } finally { lxDry = false; } return false;
}
const AV_L = {
  mine() { const c = lxCur(), m = lxMine(); if (!m) return null; const ko = m.t && m.t.l1 ? `Ida: ${ccNm(m.t.h)} ${m.t.l1[0]} x ${m.t.l1[1]} ${ccNm(m.t.a)}` : ''; return { h: m.h, a: m.a, lb: c.lb, d: c.d, ar: c.v || T(m.h).arena, m: { arena: c.v }, ko, kn: !c.S.g && { t: c.S.n, leg: c.S.lg === 2 ? c.r2 ? 2 : 1 : 0, fin: c.S.fin, hi: c.S.hi, ag: c.S.ag, l: c.r2 ? m.t.l1.slice().reverse() : null } }; },
  lb() { const c = lxCur(); return c ? c.lb : ''; }, rdy: () => !!G.av.done || !!G.lx.end || !!lxMine() || (!G.av.auto && !AV_L.alive()),
  alive() {
    const L = G.lx, me_ = G.me; if (L.end) return false; const s = L.st[L.i]; if (s.g) return s.gr.flat().includes(me_) || lxFut();
    return s.ties.some(t => (t.h === me_ || t.a === me_) && (!t.w || t.w === me_)) || lxFut();
  },
  slice() { lxDay(); avClear(); avCheck(); }, champ: () => G.lx.end ? [G.lx.end.ch, G.lx.end.vi] : null,
  next() { const L = G.lx, c = lxCur(), o = []; if (!c) return o; for (let r = L.r; r < c.s.dt.length && o.length < 6; r++) { const m = c.S.g ? c.s.fx[r].find(x => x[0] === G.me || x[1] === G.me) : (t => t && (r ? [t.a, t.h] : [t.h, t.a]))(c.s.ties.find(ccMine)); if (m) o.push({ h: m[0], a: m[1], lb: lxLb(c.S, c.s, r), d: c.s.dt[r] }); } return o; },
  view: lxView, team: () => ccTeam(), teams: () => G.lx.in.map(i => ({ id: i, n: T(i).name, s: Math.round(T(i).f), u: LXN[T(i).cty] ? (lxC().top || (lxC().fe && G.av.k !== 'wucl') ? lxC().cr : LXN[T(i).cty][0]) : T(i).uf })),
  take(id) { G.av.my = G.me = +id; const t = me(); t.lineup = autoLineup(t, t.form); G.morale = 60; },
  fase() {
    const L = G.lx, C = lxC(), me_ = G.me, e = L.end, o = []; let g = null;
    L.st.forEach((s, i) => { if (s.g) { const q = s.gr.findIndex(x => x.includes(me_)); if (q >= 0) g = (lxRank(s, q).indexOf(me_) + 1) + 'º ' + (s.gr.length > 1 ? 'no grupo' : 'lugar'); } });
    if (g) o.push(g); const k = L.st.map((s, i) => !s.g && s.ties.some(t => t.h === me_ || t.a === me_) ? i : -1).filter(i => i >= 0).pop(); if (k != null) o.push(C.st[k].n);
    if (e && (C.top || G.av.k === 'wbr') && e.up.includes(me_)) o.push('subiu de divisão'); if (e && e.dn.includes(me_)) o.push('rebaixado'); return o.join(' • ');
  },
  top() { const p = ccTop('g', 1)[0]; return p ? [p.name, T(p.club).name, p.g] : null; },
  outTx: () => { const x = G.lx.ex, n = nwe(T(G.av.my).name); return (lxC().top || G.av.k === 'wbr') && (x.up || []).includes(G.av.my) ? `${n} subiu de divisão e não joga mais aqui. Escolha outro time para continuar.` : (x.dn || []).includes(G.av.my) ? `${n} foi rebaixado. Escolha outro time para continuar.` : ''; }
};
function lxGo(quick) {
  const end = out => { FINQ.length = XQ.length = NTQ.length = 0; avClear(); avCheck(); if (G.av.done && G.av.done.pop) { delete G.av.done.pop; queue.push(avEndModal); } save(); setTimeout(avSettle, 0); };
  if (lxMine() && !quick && lvStart(lxDay, r => { end(r); return { user: r.user, results: r.results, xs: [] }; })) return;
  const out = lxDay(); end(out); render(); if (!quick && out.user) liveMatch(out); else lxResModal(out);
}
function lxResModal(out) { const rr = out.results.flatMap(x => x.rr), l = rr.filter(ccMine).concat(rr.filter(r => !ccMine(r))); openModal(`${X()}<h3>${out.lb || 'Resultados'}</h3>${ccRowsT(l)}<div class="sp"></div><button class="btn" style="width:100%" data-a="close">Continuar</button>`, G.av.k); }

// ---------- telas ----------
function lxZone(S, l, g) {   // cor de cada posição: faixas positivas contam de cima, negativas de baixo
  const n = l.length, z = (g && S.z2) || S.z || [], o = Array(n).fill(''), ok = l.map((_, i) => i).filter(i => !lxC().nob || !LXB.has(T(l[i]).name)); let a = 0; z.filter(x => x[0] > 0).forEach(([q, c]) => { for (let i = 0; i < q; i++) o[ok[a++]] = LXZ[c]; }); z.filter(x => x[0] < 0).forEach(([q, c, , k]) => { for (let i = 0; i < (k || -q); i++) o[n + q + i] = LXZ[c]; }); return o;
}
function lxTable(i, g) {
  const s = G.lx.st[i], S = lxC().st[i], t = lxTab(s), l = lxRank(s, g), z = lxZone(S, l, g), nm = s.gr.length === 1 ? 'Classificação' : S.gn ? S.gn[g] : 'Grupo ' + 'ABCDEFGH'[g], lg = (g && S.z2) || S.z || [];
  return panelNP(nm, '📋', `<table class="tbl"><tr><th>#</th><th class="l">Clube</th><th>P</th><th>J</th><th>V</th>${l.length > 6 ? '<th class="pcx">E</th><th class="pcx">D</th>' : ''}<th>SG</th></tr>${l.map((id, j) => { const x = t[id]; return `<tr class="${id === G.me ? 'me' : ''}" data-a="lxclub" data-id="${id}"><td style="border-left:3px solid ${z[j] || 'transparent'}">${j + 1}</td><td class="l"><div class="cl">${ccCr(id, 20)}<span class="n">${ccNm(id)}</span></div></td><td><b>${x.p}</b></td><td>${x.j}</td><td>${x.v}</td>${l.length > 6 ? `<td class="pcx">${x.e}</td><td class="pcx">${x.d}</td>` : ''}<td>${x.gp - x.gc}</td></tr>`; }).join('')}</table>${lg.length ? `<div class="pb lxl">${lg.map(x => `<span><i style="background:${LXZ[x[1]]}"></i>${x[2]}</span>`).join('')}</div>` : ''}`, S.g && s.r.length < s.fx.length ? 'rodada ' + s.r.length + ' de ' + s.fx.length : '');
}
const lxTie = t => ccTie(t.why ? Object.assign({}, t, { l2: null }) : t).replace(/<\/div>$/, t.why ? `<small>${t.l2 ? 'Placar agregado • ' : ''}Passou por ${t.why === 'gols fora' ? 'gols fora' : 'melhor campanha'}</small></div>` : '</div>');
function lxKo() {   // todas as etapas de mata-mata, inclusive as que ainda não têm confrontos
  const C = lxC(), L = G.lx, o = C.st.map((S, i) => { if (S.g) return ''; const s = L.st[i]; return `<div><h4>${S.n}${S.lg === 2 ? ' • ida e volta' : ''}</h4><div class="r">${s ? s.ties.map(lxTie).join('') : `<div class="cck"><div><span class="mu">${fd(lxIso(S.d[0]))}</span></div></div>`}</div></div>`; }).join('');
  return o ? panelNP('Mata-mata', '🥇', `<div class="ccb">${o}</div>`) : '';
}
function lxView() {
  const C = lxC(), L = G.lx, u = ui().sub = ui().sub || {}, gs = C.st.map((S, i) => S.g && L.st[i] ? i : -1).filter(i => i >= 0), hk = C.st.some(S => !S.g), tabs = (gs.length ? gs.map(i => ['g' + i, gs.length > 1 ? C.st[i].n : 'Tabela']) : []).concat(hk ? [['ko', 'Mata-mata']] : [], [['jg', 'Jogos'], ['art', 'Artilharia']]);
  const df = L.st[L.i].g ? 'g' + L.i : gs.length && C.top ? 'g0' : 'ko', c = tabs.some(x => x[0] === u.lxt) ? u.lxt : df; let b;
  if (c === 'ko') b = lxKo(); else if (c === 'art') b = `<div class="g2">${panelNP('Artilharia', '⚽', ccTopT('g', 15, 'Gols'))}${panelNP('Assistências', '🤝', ccTopT('as', 15, 'Assist.'))}</div>`;
  else if (c === 'jg') { const n = lxCur(); b = `<div class="g2">${n ? panelNP('Próxima data: ' + n.lb, '📅', ccRowsT(n.ms.map(m => ({ h: m.h, a: m.a }))), fd(n.d)) : ''}${L.last ? panelNP('Última: ' + L.last.lb, '⚽', ccRowsT(L.last.rr), fd(L.last.d)) : ''}</div>`; }
  else { const i = +c.slice(1), s = L.st[i], mg = s.gr.findIndex(x => x.includes(G.me)), or = s.gr.map((_, g) => g).sort((a, b) => (b === mg) - (a === mg) || a - b); b = s.gr.length === 1 ? lxTable(i, 0) : `<div class="g2 avgr">${or.map(g => lxTable(i, g)).join('')}</div>`; }
  return subs(tabs, c, 'lxt') + b + `<div class="mu" style="font-size:12px;padding:4px 18px 12px">${C.info}</div>`;
}
function lxMini(pan) {   // no Início: a parte da tabela perto do seu time, ou o confronto atual do mata-mata
  const L = G.lx, i = L.st.map((s, j) => s.g && s.gr.flat().includes(G.me) ? j : -1).filter(j => j >= 0).pop(), s = L.st[L.i];
  const k = !s.g && s.ties.length <= 8 ? panelNP(lxC().st[L.i].n, '🥇', `<div class="pb lxk">${s.ties.map(lxTie).join('')}</div>`) : ''; if (i == null) return k; const q = L.st[i], g = q.gr.findIndex(x => x.includes(G.me)), t = lxTab(q);
  return k + pan(q.gr.length > 1 ? lxC().st[i].gn ? lxC().st[i].gn[g] : 'Seu grupo' : 'Classificação', lxRank(q, g), id => t[id]);
}
A.lxclub = d => {
  const t = T(+d.id), lu = new Set(getLineup(t)), n = LXN[t.cty];
  openModal(`${X()}<div class="cl" style="gap:12px">${crest(t, 54)}<div><h3 style="margin:0">${nwe(t.name)}</h3><div class="mu">${n ? n[0] + ' • ' : ''}Força ${Math.round(t.f)} • ${t.form}</div></div></div><div class="sp"></div><table class="tbl"><tr><th class="l">Pos</th><th class="l">Jogador</th><th>Id</th><th>Gols</th><th>Ovr</th></tr>${t.squad.map(P).sort((a, b) => lu.has(b.id) - lu.has(a.id) || b.ovr - a.ovr).map(p => `<tr><td class="l">${pp(p.pos)}</td><td class="l n">${nwe(p.name)}${lu.has(p.id) ? ' <span class="badge b-c">titular</span>' : ''} ${stBadge(p)}</td><td>${p.age}</td><td>${p.g}</td><td>${ov(p.ovr)}</td></tr>`).join('')}</table>`, G.av.k);
};
{ const s = document.createElement('style'); s.textContent = '.lxl{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--tx2)}.lxl span{display:inline-flex;align-items:center;gap:6px}.lxl i{width:10px;height:10px;border-radius:3px}.lxk{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}'; document.head.appendChild(s); }

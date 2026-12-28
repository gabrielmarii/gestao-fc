/* Gestão FC: Times Clássicos. Escolhe um time que fez história (classicos-dados.js) e joga um duelo, uma copa, um mundial ou uma liga contra os outros.
   As partidas, os saves e as telas do torneio são do criador de campeonato (campeonato.js): aqui ficam só o elenco dos clássicos, a escolha e o cartaz de cada time.
   O jogo criado tem G.mode = 'cc' e G.cc.cl = 1; os saves têm id 'c1', 'c2'... e lista própria (CLIX). CCU = { v: 'cl' } é a galeria e { v: 'clt' } o time escolhido. */
'use strict';
const CLIX = 'gestaofc5_clx', CLMAX = 8, CLDU = 'Duelo de Lendas', CLB = {};
CLD.forEach(d => { CLB[d.n] = d; CRA[d.n] = d.e; });
Object.defineProperty(FORMS, '4-2-4', { value: ['GL', 'LD', 'ZG', 'ZG', 'LE', 'MC', 'MC', 'AE', 'CA', 'CA', 'AD'] });   // formação da época: fora das listas e das contas da carreira, que percorrem FORMS
Object.assign(VCITY, { 'Londres': ['Londres', 51.5, -.1], 'Madri': ['Madri', 40.4, -3.7], 'Barcelona': ['Barcelona', 41.4, 2.2], 'Milão': ['Milão', 45.5, 9.2], 'Cidade do México': ['Cidade do México', 19.4, -99.1, 2240] });
CCV.push(['Wembley', 'Londres'], ['Santiago Bernabéu', 'Madri'], ['Camp Nou', 'Barcelona'], ['San Siro', 'Milão'], ['La Bombonera', 'Buenos Aires'], ['Azteca', 'Cidade do México']);
const CLF = [['tr', 'Trios famosos', d => d.tr], ['S', 'Seleções', d => d.g === 'S'], ['B', 'Clubes do Brasil', d => d.g === 'B'], ['E', 'Clubes de fora', d => d.g === 'E'], ['all', 'Todos', () => true]];
const CLTOP = ['Barcelona 2015', 'Real Madrid 2014', 'Brasil 2002', 'Brasil 1966', 'Alemanha 2010', 'Paris Saint-Germain 2022', 'Brasil 2006', 'Manchester United 1968', 'Santos 2011', 'Flamengo 1995', 'Alemanha 2014', 'Brasil 1970', 'Santos 1962', 'Milan 1989', 'Flamengo 2019'];
const CLM = {   // modos: rótulo, texto, tamanhos e o que vai para o criador de campeonato
  duelo: ['⚔️', 'Duelo', 'Um jogo só, valendo a taça, contra o rival que você quiser', [2], { name: CLDU, fmt: 'mata', tro: { s: 1, m: 0 }, col: 2 }],
  copa: ['🏆', 'Copa das Lendas', 'Mata-mata em jogo único até a final', [8, 16, 32], { name: 'Copa das Lendas', fmt: 'mata', tro: { s: 0, m: 0 }, col: 2 }],
  mundial: ['🌎', 'Mundial das Lendas', 'Grupos de 4 e depois mata-mata, como na Copa', [16, 32], { name: 'Mundial das Lendas', fmt: 'grupos', tro: { s: 2, m: 0 }, col: 1 }],
  liga: ['📋', 'Liga das Lendas', 'Pontos corridos, todos contra todos', [6, 10, 16, 20], { name: 'Liga das Lendas', fmt: 'liga', tro: { s: 3, m: 1 }, col: 0 }]
};
const CLQ = { all: ['Todos', () => true], S: ['Só seleções', d => d.g === 'S'], C: ['Só clubes', d => d.g !== 'S'] };

// ---------- jeito de cada craque (rostos.js): pele, cabelo, cor, barba ----------
`Pelé51p0|Garrincha31p0|Tostão11c0|Didi51p0|Vavá21c0|Rivellino12p2|Jairzinho43p0|Gérson10c0|Carlos Alberto Torres31p0|Zico15c0|Sócrates15p1|Leandro13p0|Romário36p0|Bebeto11c0|Dunga01c0|Ronaldo36p0|Ronaldinho45p2|Rivaldo31p0|Roberto Carlos40p0|Cafu41p0|Miroslav Klose01c0|Thomas Müller01c0|Mesut Özil01p0|Bastian Schweinsteiger01l0|Toni Kroos01l0|Manuel Neuer01l0|Lukas Podolski01c0|Franz Beckenbauer01p0|Gerd Müller05p0|Paul Breitner03c1|Diego Maradona19p0|Jorge Valdano19c0|Jorge Burruchaga15c0|Ángel Di María11p0|Johan Cruyff05c0|Johan Neeskens05c0|Rob Rensenbrink05p0|Ruud Krol05c0|Ferenc Puskás01p0|Sándor Kocsis01p0|Zoltán Czibor01c0|Obdulio Varela31p0|Alcides Ghiggia01p2|Juan Alberto Schiaffino01p0|Eusébio51p0|Mário Coluna51p0|António Simões11p0|Zinédine Zidane10p0|Marcel Desailly56p0|Youri Djorkaeff11p0|Antoine Griezmann02l0|Olivier Giroud02p1|N’Golo Kanté50p0|Paul Pogba58p1|Fabio Cannavaro11p0|Gianluigi Buffon15p0|Andrea Pirlo15c1|Francesco Totti05l0|Andrés Iniesta01c0|Xavi11p0|David Villa11p2|Carles Puyol05c0|Sergio Ramos15l1|Luis Suárez11p0|Karim Benzema16p1|Gareth Bale07c0|Marcelo33p0|Dani Alves31p1|Alfredo Di Stéfano00l0|Francisco Gento11p0|David Beckham02l0|Luís Figo11p0|Raúl11p0|Coutinho51p0|Pepe11p0|Amarildo31p0|Raí11p0|Müller31p0|Djalminha15p0|Jardel11p0|Paulo Nunes05l0|Arce11p0|Alex11p0|Aristizábal15p0|Deivid41p0|Juninho Pernambucano11p0|Juninho Paulista11c0|Paolo Guerrero31p0|Paulinho41p0|Cássio25p3|Fernandão11p0|Alexandre Pato11p0|Iarley31p0|Jô46p0|Diego Tardelli31p3|Assis31p2|Washington41p0|Romerito15p0|Gabigol36d1|Marco van Basten01c0|Ruud Gullit44p2|Frank Rijkaard49p0|Franco Baresi01c0|Paolo Maldini15p0|Arjen Robben00l0|Franck Ribéry01p3|Wayne Rooney01c0|Carlos Tevez25p0|Thierry Henry46p2|Dennis Bergkamp01l0|Robert Pirès15p2|Sadio Mané51p0|Roberto Firmino31p1|Diego Milito11p0|Wesley Sneijder00c0|Samuel Eto’o56p0|Juan Román Riquelme11p0|Martín Palermo02l0|Marcelo Delgado11p0|Zagallo11p0|Kaká11p0|Adriano41p0|Paolo Rossi11p0|Marco Tardelli15c0|Bruno Conti15p0|Roberto Baggio14p0|Lothar Matthäus01c0|Jürgen Klinsmann05l0|Rudi Völler09g2|Andreas Brehme01l0|Michel Platini19c0|Jean Tigana43p2|Alain Giresse11c0|Ronald Koeman01l0|Robin van Persie11p0|Bobby Charlton00l0|Geoff Hurst01c0|Bobby Moore01l0|Mario Kempes15p0|Daniel Passarella11p0|Osvaldo Ardiles11p0|Carlos Valderrama29l2|Faustino Asprilla51p0|Freddy Rincón56p0|Davor Šuker01c0|Zvonimir Boban11p0|Robert Prosinečki05l0|Roger Milla50p2|François Omam-Biyik51p0|Thomas N’Kono51p2|Diego Forlán05l0|Edinson Cavani15p3|Deco11p0|Robinho46p0|Diego11p0|Elano11p0|Paulo Henrique Ganso11p0|Edmundo11p0|Sávio11p0|Marcos10p0|Rogério Ceni11p0|Diego Lugano11p0|Amoroso41p0|Marcelinho Carioca31p0|Edílson46p0|Luizão31p0|Renato Gaúcho15c0|Hugo de León19p1|Mário Sérgio19p0|Figueroa15p2|Falcão09l0|Paulo César Carpeggiani15p0|Hulk31p1|Guilherme Arana21p0|Matías Zaracho12p0|Túlio31p0|Donizete51p0|Sérgio Manoel41p0|Germán Cano11p1|Bobô31p2|Charles41p0|Hristo Stoichkov11p3|Michael Laudrup01c0|George Best05p1|Denis Law02l0|Ryan Giggs19p0|Dwight Yorke56p0|Steven Gerrard01c0|Xabi Alonso01c3|Jerzy Dudek01c0|Alessandro Del Piero11p2|Gianluca Vialli10p2|Fabrizio Ravanelli11g0|Ricardo Carvalho11p0|Maniche11p2|José Águas11p0|Robert Lewandowski01c0|Marco Reus02l0|Mario Götze01c0|Careca31p0|Alemão11l0|Jari Litmanen05l0|Patrick Kluivert46p0|Edgar Davids44p0|Sepp Maier09c0|Enzo Francescoli11p0|Ariel Ortega11p0|Hernán Crespo15c0`.split('|').forEach(x => { const n = x.slice(0, -4); if (!RS_K[n]) RS_K[n] = x.slice(-4); });

// ---------- elencos ----------
const clAge = (b, y) => y - (y - 1900 - b > 45 ? 2000 + b : 1900 + b);
function clSq(d) {   // [{ n, pos, o: força, age, xi }] na ordem das vagas da formação
  if (d.sq) return d.sq; const sl = FORMS[d.f];
  return d.sq = d.xi.split('|').map((x, i) => { const q = x.split('~'); return { n: q[0], pos: q[3] || sl[i], o: +q[1], age: clAge(+q[2], d.y), xi: 1 }; }).concat(d.bk.split('|').map(x => { const q = x.split('~'); return { n: q[1], pos: q[0], o: +q[2], age: clAge(+q[3], d.y), xi: 0 }; }));
}
const clOv = d => clSq(d).slice(0, 11).reduce((s, p) => s + p.o, 0) / 11, clTm = d => ({ name: d.n, short: d.s, uf: d.uf, c1: d.c[0], c2: d.c[1], pat: d.p || 's' });
function clWorld(now) {   // no formato de ccWorld(); now = junta os clubes de hoje, para servirem de rival no duelo
  if (CCW.cl && (!now || CCW.cl.now)) return CCW.cl; const g = { year: Y0, players: {} }, L = []; let id = 900000;
  CLD.forEach((d, i) => {
    const t = Object.assign(clTm(d), { id: 900001 + i, rep: 90, cap: 60000, form: d.f, style: d.st, cl: 1, squad: [] });
    clSq(d).forEach(p => { g.players[++id] = { id, name: p.n, pos: p.pos, age: p.age, ovr: p.o, pot: p.o, at: evAttr(p.pos, p.age, p.o) }; t.squad.push(id); }); t.lineup = t.squad.slice(0, 11);
    L.push({ t, id: t.id, name: d.n, ovr: clOv(d), q: norm(d.n + ' ' + d.k + ' ' + d.t), d });
  });
  if (now) { const W = ccWorld(0); Object.assign(g.players, W.g.players); L.push(...W.L); }
  return (CCW.cl = { g, L, by: Object.fromEntries(L.map(x => [x.id, x])), me: 0, now: !!now });
}
const clX = n => clWorld().L.find(x => x.name === n);

// ---------- o que muda nas outras telas ----------
const CLRV = [['Brasil', 'Argentina', 'Superclássico das Américas'], ['Brasil', 'Uruguai', 'Clássico do Rio Negro'], ['Argentina', 'Uruguai', 'Clássico do Rio da Prata'], ['Alemanha', 'Holanda', 'Clássico europeu'], ['Brasil', 'Itália', 'Duelo de campeões do mundo'], ['Brasil', 'Alemanha', 'Duelo de campeões do mundo'], ['Brasil', 'França', 'Duelo de campeões do mundo'], ['Argentina', 'Alemanha', 'Final de três Copas'], ['Inglaterra', 'Alemanha', 'Clássico europeu'], ['Inglaterra', 'Argentina', 'Clássico das Copas'], ['Brasil', 'Inglaterra', 'Duelo de campeões do mundo'], ['Itália', 'Alemanha', 'Duelo de campeões do mundo'], ['Itália', 'França', 'Duelo de campeões do mundo']];
function clRiv(a, b) {   // clássico entre times de anos diferentes; o mesmo clube em duas épocas também é um jogo especial
  const f = n => { const e = CRA[n]; return !e ? n : e[1] === ':' ? e.slice(2) : e; }, x = f(a), y = f(b); if (x === y) return x + ' contra ' + x;
  return (CLRV.find(r => r[0] === x && r[1] === y || r[0] === y && r[1] === x) || [])[2] || rivNm0(x, y);
}
function clFlag(t, s, n, tag = '') {   // seleção sem escudo da época (ou com ele ainda a caminho): a bandeira num círculo, com o ano embaixo
  const y = String(t.name).slice(-4); return `<svg width="${s}" height="${Math.round(s * 1.1)}" viewBox="0 0 100 110" style="flex:0 0 auto"${tag}><defs><clipPath id="clcp"><circle cx="50" cy="48" r="44"/></clipPath></defs><g clip-path="url(#clcp)"><g transform="translate(-16 4) scale(4.400)">${FLAG[n] || ''}</g></g><circle cx="50" cy="48" r="44" fill="none" stroke="#E8C46A" stroke-width="5"/><rect x="14" y="76" width="72" height="31" rx="7" fill="#15110A" stroke="#E8C46A" stroke-width="4"/><text x="50" y="92.500" text-anchor="middle" dominant-baseline="central" font-family="Rajdhani,Arial" font-weight="700" font-size="29" fill="#FFE9A3">${y}</text></svg>`;
}

// ---------- cartaz do time ----------
const _clI = new Map();
function clFace(d, n, px) {   // rosto desenhado com a camisa daquele time
  const k = d.n + '|' + n + '|' + px; let u = _clI.get(k); if (u) return u; const p = clSq(d).find(x => x.n === n) || { age: 26 }, t = clTm(d);
  u = rsDisc(px / 3.5, 2, t.c1, t.c2, jgPat(t), '', rsOf(n, p.age))[0].toDataURL(); _clI.set(k, u); return u;
}
const clTrio = d => d.t.split('|'), clPic = (d, px) => { const [a, b, c] = clTrio(d), i = (n, z) => `<img src="${clFace(d, n, px)}" alt="" width="${px}" height="${px}" class="${z}" draggable="false">`; return `<div class="lgpx" style="--a:${d.c[0]};--b:${d.c[1]}">${i(b, 'l')}${i(c, 'r')}${i(a, 'm')}</div>`; };
const clSh = n => { const w = n.split(' '); return w.length < 2 || /^(Di|Del|Mac|van|Júnior|Hugo)$/i.test(w[0]) ? n : /^(Di|Del|de|van)$/i.test(w[w.length - 2]) ? w.slice(-2).join(' ') : /^(Pernambucano|Paulista|Alberto|Nunes|Pato|Tardelli|Henrique|Ronaldo|Carioca|Gaúcho|Manoel|Sérgio|Carlos|Ceni)$/.test(w[w.length - 1]) && !/^(Cristiano|Marco)$/.test(w[0]) ? n : w[w.length - 1]; };
const clNm = d => { const l = clTrio(d).map(clSh); return l.slice(0, 2).join(', ') + ' e ' + l[2]; };
const clPost = d => `<div class="lgcx" data-a="clpick" data-n="${nwe(d.n)}" role="button" tabindex="0">${clPic(d, 76)}<div class="lgtx"><b>${nwe(d.k)}</b><span>${nwe(clNm(d))}</span><small>${crest(clTm(d), 18)}${nwe(d.n)}<i>${Math.round(clOv(d))}</i></small></div></div>`;
const clCard = c => { const l = ccRead(CLIX), x = l.find(z => !z.champ); return `<div class="cont" data-a="clhub" style="margin-bottom:8px"><span class="clst">★</span><div class="g"><b>Times Clássicos</b><div class="mu" style="font-size:12px">${x && x.my ? 'Continuar: ' + nwe(x.my.name) : c ? 'MSN, BBC, 3 R' : 'Jogue com o MSN, o BBC, os três R, o Brasil de 70 e outros times que fizeram história'}</div></div><span class="gold" style="font-size:22px">›</span></div>`; };

// ---------- telas ----------
function clScreen() {
  const y = window.scrollY, k = 'clu' + CCU.v + (CCU.my || ''); APP().className = 'ccw'; APP().innerHTML = EI(CCU.v === 'clt' ? clTeam() : clHub()); applyTheme(null);
  if (lastPage !== k) { window.scrollTo(0, CCU.v === 'cl' && CCU.y || 0); lastPage = k; } else window.scrollTo(0, y);
}
const clChips = (l, on, a) => `<div class="subs" style="padding:0 0 10px">${l.map(([k, n]) => `<div class="chip ${on === k ? 'on' : ''}" data-a="${a}" data-v="${k}" role="button">${n}</div>`).join('')}</div>`;
function clHub() {
  const l = ccRead(CLIX), f = CLF.find(x => x[0] === CCU.f) || CLF[0], w = n => { const i = CLTOP.indexOf(n); return i < 0 ? 99 : i; }, t = CLD.filter(f[2]); if (f[0] === 'tr' || f[0] === 'all') t.sort((a, b) => w(a.n) - w(b.n)); else t.sort((a, b) => a.y - b.y);
  return `<div class="start clw"><button class="btn ghost sm" data-a="ccback">‹ ${CCB ? 'Voltar à carreira' : 'Tela inicial'}</button><h1>TIMES CLÁSSICOS</h1><div class="sub">Escolha um time que fez história e descubra quem ganharia</div>
  ${l.length ? `<div class="stit">Seus jogos<i></i></div>${l.map(x => `<div class="cont" data-a="ccgo" data-id="${x.id}" style="margin-bottom:8px">${x.my ? crest(x.my, 36) : ''}<div class="g"><b>${nwe(x.name)}</b><div class="mu" style="font-size:12px">${x.my ? nwe(x.my.name) + ' • ' : ''}${x.champ ? 'campeão: ' + nwe(x.champ.name) : nwe(x.st)}</div></div><button class="btn ghost sm" data-a="ccdel" data-id="${x.id}" aria-label="Apagar ${nwe(x.name)}" style="padding:6px 10px">🗑️</button></div>`).join('')}<div class="stit">Jogo novo<i></i></div>` : ''}
  ${clChips(CLF, f[0], 'clf')}<div class="lggx">${t.map(clPost).join('')}</div></div>`;
}
const clPool = u => CLD.filter(d => d.n === u.my || CLQ[u.q][1](d)), clSizes = u => CLM[u.md][3].filter(n => n <= clPool(u).length);
const clSeg = (k, v, o) => ccSeg(k, v, o).replace(/data-a="ccset"/g, 'data-a="clset"');
function clRivals() {   // lista de rivais do duelo
  const u = CCU, q = norm(u.s || '').trim(), W = clWorld(u.rf === 'now'), l = W.L.filter(x => x.name !== u.my && (u.rf === 'now' ? !x.d : !!x.d) && (!q || x.q.includes(q))), sh = l.slice(0, 48); if (u.rf !== 'now') sh.sort((a, b) => b.ovr - a.ovr);
  return (sh.length ? sh.map(x => `<div class="${u.rv === x.id ? 'on' : ''}" data-a="clrv" data-id="${x.id}" role="button">${crest(x.t, 28)}<div class="g"><b>${nwe(x.name)}</b><small>${x.d ? nwe(x.d.k) : 'Elenco de ' + Y0}</small></div>${ov(x.ovr)}</div>`).join('') : '<div class="mu" style="cursor:default">Nenhum time encontrado.</div>') + (l.length > sh.length ? `<div class="mu" style="cursor:default">Mais ${l.length - sh.length} times: use a busca.</div>` : '');
}
function clTeam() {
  const u = CCU, d = CLB[u.my], sq = clSq(d), sl = d.f, M = CLM[u.md], du = u.md === 'duelo', rv = du && u.rv && clWorld().by[u.rv], ok = !du || rv, sz = clSizes(u), row = p => `<div>${pp(p.pos)}<b>${nwe(p.n)}</b>${ov(p.o)}</div>`;
  return `<div class="start clw" style="padding-bottom:130px"><button class="btn ghost sm" data-a="clback">‹ Outro time</button>
  <div class="lghx">${clPic(d, 116)}<div class="lgtx"><b>${nwe(d.k)}</b><span>${nwe(clNm(d))}</span><p>${nwe(d.x)}.</p><small>${crest(clTm(d), 26)}${nwe(d.n)}<i>${Math.round(clOv(d))}</i></small></div></div>
  <details class="lgex"${u.el ? ' open' : ''}><summary data-a="clel">Ver o elenco <span class="mu">${sl}</span></summary><div class="lgsx">${sq.slice(0, 11).map(row).join('')}</div><div class="lab">Reservas</div><div class="lgsx">${sq.slice(11).map(row).join('')}</div></details>
  <div class="stit">O que você quer jogar?<i></i></div>${Object.keys(CLM).map(k => `<div class="ccf ${u.md === k ? 'on' : ''}" data-a="clmd" data-v="${k}" role="button"><span style="font-size:24px">${CLM[k][0]}</span><div><b>${CLM[k][1]}</b><div class="mu" style="font-size:13px">${CLM[k][2]}</div></div></div>`).join('')}
  ${du ? `<div class="stit">Contra quem?<i></i></div>${clChips([['cl', 'Times clássicos'], ['now', 'Times de hoje']], u.rf, 'clrf')}<div class="lgrx"><input type="text" id="clq" placeholder="Buscar time" value="${nwe(u.s || '')}" autocomplete="off" aria-label="Buscar time"><button class="btn sm" data-a="clrnd">🎲 Sortear</button></div><div class="ccl" id="cll">${clRivals()}</div>`
    : `<div class="cco"><div>Quem participa<small>O jogo sorteia os outros times</small></div></div>${clSeg('q', u.q, Object.keys(CLQ).map(k => [k, CLQ[k][0]]))}<div class="lab">Quantos times</div>${clSeg('n', u.n, sz.map(n => [n, n]))}`}
  <div class="lab">Dificuldade</div>${clSeg('diff', u.diff, [[0, 'Fácil'], [1, 'Normal'], [2, 'Difícil']])}
  <div class="cco" style="margin-top:12px"><div>Estádio<small>Campo neutro para os dois</small></div><select class="sel" data-c="clven" aria-label="Estádio">${CCV.map((v, i) => `<option value="${i}" ${u.ven === i ? 'selected' : ''}>${v[0]} (${v[1]})</option>`).join('')}</select></div></div>
  <div class="dock"><div>${crest(clTm(d), 34)}<div class="g" style="min-width:0;flex:1"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nwe(d.n)}</b><small class="mu" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${du ? rv ? 'contra ' + nwe(rv.name) : M[1] : M[1] + ' • ' + u.n + ' times'}</small></div>${rv ? crest(rv.t, 34) : ''}<button class="btn gold" style="white-space:nowrap" data-a="clgo" ${ok ? '' : 'disabled'}>${ok ? '▶ Jogar' : 'Escolha o rival'}</button></div></div>`;
}
const clFix = u => { const s = clSizes(u); if (!s.includes(u.n)) u.n = s.filter(n => n <= u.n).pop() || s[0]; };
function clGo() {
  const u = CCU, M = CLM[u.md], W = clWorld(), my = clX(u.my).id, ot = u.md === 'duelo' ? [u.rv] : R.shuffle(clPool(u).filter(d => d.n !== u.my)).slice(0, u.n - 1).map(d => clX(d.n).id); if (ot.some(i => !W.by[i])) return;
  const l = ccRead(CLIX), old = l.filter(x => x.n === 2 && x.champ);   // duelo encerrado dá lugar ao próximo; a taça continua na sala de troféus
  if (l.length - old.length >= CLMAX) { alert2(`Você já tem ${CLMAX} jogos de Times Clássicos. Apague um deles para começar outro.`); return; }
  old.forEach(x => { try { localStorage.removeItem(ccKey(x.id)); } catch (e) { } }); if (old.length) ccWrite(CLIX, l.filter(x => !old.includes(x)));
  ccNew(ccDraft(Object.assign({}, M[4], { cl: 1, src: 'cl', n: ot.length + 1, ids: [my].concat(ot), my, neu: 1, ven: u.ven, diff: u.diff, cards: u.md === 'duelo' ? 0 : 1 }))); CCU = null; CCW = {}; lastPage = null; render(); if (ot.length > 1) ccDrawModal();
}
const clHubGo = () => { G = null; CCU = { v: 'cl', f: 'tr' }; queue = []; $('#modal').innerHTML = ''; lastPage = null; render(); };
Object.assign(A, {
  clhub() { if (G && (G.mode || G.on)) return; CCB = !!G; if (G) save(true); CCW = {}; clHubGo(); },
  clf(d) { CCU.f = d.v; render(); },
  clpick(d) { CCU = { v: 'clt', my: d.n, f: CCU.f, y: window.scrollY, md: 'duelo', rf: 'cl', rv: null, n: 8, q: 'all', diff: 1, ven: 0 }; render(); },
  clback() { CCU = { v: 'cl', f: CCU.f, y: CCU.y }; render(); },
  clel(d, e) { if (e) e.preventDefault(); CCU.el = !CCU.el; render(); },
  clmd(d) { CCU.md = d.v; if (d.v !== 'duelo') { if (d.v === 'mundial' && CCU.n < 16) CCU.n = 16; clFix(CCU); } render(); },
  clset(d) { CCU[d.k] = d.k === 'q' ? d.v : +d.v; if (d.k === 'q') clFix(CCU); render(); },
  clrf(d) { CCU.rf = d.v; CCU.s = ''; render(); }, clrv(d) { CCU.rv = +d.id; render(); },
  clrnd() { const l = clWorld(CCU.rf === 'now').L.filter(x => x.name !== CCU.my && (CCU.rf === 'now' ? !x.d : !!x.d)); CCU.rv = R.pick(CCU.rf === 'now' ? l.slice(0, 40) : l).id; render(); },
  clgo() { clGo(); }
});
C.clven = v => { CCU.ven = +v; };
document.addEventListener('input', e => { if (e.target.id === 'clq' && CCU) { CCU.s = e.target.value; const l = $('#cll'); if (l) l.innerHTML = EI(clRivals()); } });
{ const s = document.createElement('style'); s.textContent = `
.clw h1{font-size:34px;margin-top:14px}.clst{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:#15110A;border:2px solid #E8C46A;color:#FFE9A3;font-size:18px;flex:0 0 auto}
.lggx{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media (min-width:600px){.lggx{grid-template-columns:repeat(3,1fr)}}@media (min-width:1000px){#app.ccw .clw{max-width:1000px}.lggx{grid-template-columns:repeat(4,1fr)}}
.lgcx,.lghx{border:1px solid var(--bd2);border-radius:14px;overflow:hidden;background:var(--s1);min-width:0}.lgcx{display:flex;flex-direction:column;cursor:pointer}.lgcx:hover,.lgcx:focus-visible{border-color:#E8C46A}
.lgpx{position:relative;height:92px;overflow:hidden;background:linear-gradient(100deg,transparent 0 68%,var(--b) 68% 72%,transparent 72% 75%,var(--b) 75% 77%,transparent 77%),linear-gradient(rgba(8,10,14,.12),rgba(8,10,14,.5)),var(--a)}.lgpx img{position:absolute;bottom:-9px;left:50%;object-fit:contain}.lgpx .m{transform:translateX(-50%) scale(1.18);transform-origin:50% 100%}.lgpx .l{transform:translateX(-108%)}.lgpx .r{transform:translateX(8%)}
.lgtx{padding:9px 10px 10px;display:flex;flex-direction:column;gap:3px;flex:1}.lgtx b{font:700 19px/1.05 var(--disp)}.lgtx span{font-size:12.5px;line-height:1.3;color:var(--tx2)}.lgtx small{margin-top:auto;padding-top:5px;display:flex;align-items:center;gap:6px;font-size:12px;color:var(--tx3)}.lgtx i{margin-left:auto;font:700 16px var(--disp);color:#E8C46A}
.lghx{margin:12px 0}.lghx .lgpx{height:140px}.lghx .lgtx{padding:12px 14px}.lghx .lgtx b{font-size:30px}.lghx .lgtx span{font-size:15px}.lghx p{margin:4px 0;font-size:13.5px;color:var(--tx3)}.lghx small{font-size:14px;color:var(--tx)}.lghx .lgtx i{font-size:24px}
.lgex{border:1px solid var(--bd2);border-radius:14px;background:var(--s1);padding:0 14px;margin-bottom:4px}.lgex summary{padding:12px 0;cursor:pointer;font-weight:600}.lgex[open]{padding-bottom:12px}.lgsx{display:grid;grid-template-columns:1fr;gap:4px}@media (min-width:600px){.lgsx{grid-template-columns:1fr 1fr;gap:4px 18px}}.lgsx>div{display:flex;align-items:center;gap:8px;font-size:14px;min-width:0}.lgsx b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
.lgrx{display:flex;gap:8px;align-items:center}.lgrx input{flex:1;min-width:0;margin:0}.lgrx .btn{white-space:nowrap}
`; document.head.appendChild(s); }

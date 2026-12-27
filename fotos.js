/* Gestão FC: foto real dos jogadores conhecidos no elenco, na ficha, no mercado e na escalação; os demais usam o rosto desenhado de rostos.js.
   As imagens não ficam no repositório: no APK vão dentro do app (pasta fot, montada por ferramentas/baixar-fotos.mjs, já recortadas no rosto);
   no site vêm direto do TheSportsDB. A foto é só recortada pelo enquadramento, nunca alterada.
   Uso pessoal: com OF_LIB = false (index.html) nada disto aparece nem é baixado, como nos escudos oficiais.
   FTD: nome no jogo | ano de nascimento | código da foto | centro, topo e lado do rosto, em % da imagem. Nome e ano têm de bater, para não trocar xarás;
   cada linha foi conferida com a ficha da fonte (nascimento, clube e, no gol, a posição). Na dúvida, fica de fora e vale o desenho. */
'use strict';
const FTKEY = 'gestaofc_fotos';
const FTD = `
Aaron Wan-Bissaka|1997|b3plaa1788604864|50,-1,42
Abdukodir Khusanov|2004|fjiwvf1789117765|50,0,38
Achraf Hakimi|1998|mzvwt61797105833|49,6,31
Ademir|1995|1bn4911763831448|49,-1,32
Ademola Lookman|1997|wg0pod1772033492|50,7,46
Adrien Rabiot|1995|av63j31795643247|59,4,44
Adson|2000|4iaemy1767964890|50,4,63
Afonso Moreira|2005|nba9bd1798317602|50,-1,49
Agustín Canobbio|1998|qgh8yj1767539679|48,2,32
Agustín Giay|2004|bci0rf1750411804|48,0,38
Agustín Sant’Anna|1997|xfcw871767205616|51,-1,40
Aladji Bamba|2006|qfywpp1787504703|44,0,44
Alan Franco|1998|d4dtcf1763755226|45,3,28
Alan Lescano|2001|w8lj3j1716829643|50,2,41
Alan Minda|2003|7ejsp81767799895|50,4,29
Alan Patrick|1991|m3dyrk1767558419|50,5,29
Aleix García|1997|8abnca1756316053|50,-1,52
Alejandro Balde|2003|t5jg971788528301|50,-1,49
Alejandro Garnacho|2004|diaokn1788605013|49,-1,47
Alejo Véliz|2003|n9bg8q1792617493|49,-1,31
Aleksandar Pavlović|2004|22ti3z1756408943|50,-2,48
Aleksandar Stankovic|2005|k5y1ht1795432267|50,20,30
Alerrandro|2000|tlfa4t1767973827|48,-1,54
Alessandro Bastoni|1999|sl0jw01795431904|48,16,30
Alessandro Buongiorno|1999|01fcb61762288142|50,1,42
Alesson|1999|taz6cx1767623029|50,2,34
Alex Meret|1997|jh5q3x1764089642|49,2,39
Alex Muralha|1989|t6g2a51767625391|50,3,36
Alex Sandro|1991|e24f0a1750920769|49,2,32
Alex Telles|1992|ub4njs1749549235|49,-1,54
Alexander Barboza|1995|nk26571789925023|53,6,32
Alexander Isak|1999|x5czue1788551058|44,0,33
Alexander Meyer|1991|9uexf01756326428|50,-1,47
Alexander Sørloth|1995|kx86zz1794920774|47,-2,38
Alexis Mac Allister|1998|t0d3bt1788551187|41,1,30
Alexis Saelemaekers|1999|jrndxl1795643315|52,4,36
Alexsander|2003|6e8bcw1763755089|40,2,27
Alisson Becker|1992|xj6j4o1788592263|42,1,39
Alix Vinicius|1999|bfvptz1767202341|56,-1,37
Allan Elias|2004|r6686m1789054029|49,3,37
Allan|1991|td53fh1749561434|50,1,65
Alphadjo Cissè|2006|qxazq61795642820|51,3,42
Alphonso Davies|2000|11afh31756409066|49,-2,48
Alysson|2006|ow9mlh1788605192|50,-1,42
Amad Diallo|2002|rg6wt01789120099|50,7,42
Amadou Onana|2001|sgia231788605427|49,-1,41
Amar Dedic|2002|zo3qz61789128768|49,10,34
Amir Rrahmani|1994|hvd5tq1762288248|49,2,45
Andrea Cambiaso|2000|vuccuv1795364096|50,2,33
Andreas Christensen|1996|ynkck21768321682|51,1,34
Andreas Pereira|1996|0moxnx1767691272|51,2,35
Andrey Santos|2004|tc6lcf1789120127|49,8,43
Andriy Lunin|1999|eg2iom1788111915|50,-2,47
André Carrillo|1991|1z2j2f1767276930|49,0,50
André Luis|1994|ipv7k91777628601|51,1,42
André Ramalho|1992|5bieee1767273459|49,-1,41
André Silva|1997|j5lkz71780993616|51,3,50
André-Frank Zambo Anguissa|1995|bedkjv1762288303|49,0,41
Andrés Gómez|2002|emzyri1767963292|48,0,34
Andy Diouf|2003|4swvz31795434371|48,20,31
Ange-Yoan Bonny|2003|1wz9901795431937|49,16,33
Angileri|1994|1rb0b01767276539|50,1,32
Anthony Elanga|2002|d3ico61789128529|50,11,34
Anthony Gordon|2001|3brugk1787516172|52,2,47
Antoine Semenyo|2000|cx612n1789117038|50,0,37
Antonio Galeano|2000|i7wehz1749463713|50,-1,32
Antonio Rüdiger|1993|5asi451788113447|51,-2,46
Antonio Sanabria|1996|3vkhoo1758886470|52,0,44
Antonio Vergara|2003|49ahmp1764089705|50,0,51
Arda Güler|2005|ye6tv41788113953|50,-2,48
Ardon Jashari|2002|xdmjkb1795643079|59,4,45
Arrascaeta|1994|2p9j0d1750919894|47,-2,42
Arthur Cabral|1998|n1ijv61758350130|48,-1,61
Arthur Chaves|2001|yyonsi1773671706|49,-1,48
Arthur Dias|2007|h82z6z1767189174|49,3,42
Arthur Melo|1996|8fj9af1767547502|50,0,50
Artur|1998|rgh96e1780993177|49,0,46
Aurélien Tchouaméni|2000|8ov2ro1788113887|50,-2,50
Aurélio Buta|1997|qsmrsx1762975856|53,1,34
Ayrton Lucas|1997|43k8ej1750919435|49,-1,44
Ayyoub Bouaddi|2007|ef9imx1789053882|50,1,54
Bara Sapoko Ndiaye|2007|6zaanq1798373257|49,-2,50
Barreal|2000|fb0v1p1767780948|50,2,31
Bazoumana Touré|2006|c6y2941789128505|50,11,35
Ben White|1997|vwzzwn1788606671|49,2,44
Benassi|2003|d3omig1767285597|48,6,26
Benjamin Pavard|1996|r2mb601795432211|49,18,30
Benjamin Šeško|2003|71xbb31789120433|51,12,41
Benoît Badiashile|2001|z6rj361795264594|48,1,33
Bernardo Silva|1994|zfv07e1788114024|51,-2,49
Bernard|1992|oa1yu81763755150|44,2,28
Billy Gilmour|2001|axk63s1764089469|52,6,38
Boubacar Kamara|1999|ob3iqq1788604973|50,-1,44
Bradley Barcola|2002|bvm4vi1788550565|50,1,38
Brenner|2000|07qsnw1766429849|50,0,42
Breno Bidon|2005|u9o9021767276978|51,1,30
Breno|1996|zciewb1749724047|49,5,34
Brian Fariñas|2006|kowfbh1793735087|53,-1,44
Bruno Fernandes|1994|utrk0y1789119923|50,9,42
Bruno Fuchs|1999|2gl5bt1751140162|49,0,38
Bruno Gomes|2001|75m8c01767558299|48,5,26
Bruno Guimarães|1997|kd16421793611636|48,1,43
Bruno Henrique|1989|dyem8p1767558244|51,6,27
Bruno Henrique|1990|a0znu71750455127|49,2,29
Bruno Melo|1992|q6qkm61767314965|52,10,32
Bruno Zapelli|2002|6avjuv1767189518|50,3,43
Bryan Cristante|1995|dj2wxk1795182307|50,3,34
Bryan Mbeumo|1999|ajz1961789120176|50,12,42
Bukayo Saka|2001|7np7651788606735|47,1,42
Cacá|1999|dalg8z1767275836|50,0,34
Caio Alexandre|1999|x7knrg1763831462|49,-1,32
Caio Paulista|1998|nvbpim1763755367|38,2,28
Caique|1995|cxivvb1770033193|48,1,49
Camilo|1999|kqb5jt1770032519|48,5,34
Camutanga|1993|jua6qf1767971998|49,10,30
Carlo Pinsoglio|1990|b7tupo1795364417|49,10,32
Carlos Augusto|1999|efqafk1795432194|50,21,32
Carlos Baleba|2004|lhr2y31789120270|50,0,52
Carlos Coronel|1996|dpulog1766755790|52,-3,55
Carlos Miguel|1999|ltaryy1767690471|50,2,34
Carlos Terán|2000|29ph571767188981|52,0,40
Carlos Vinícius|1995|cq3lps1767545462|50,0,52
Carney Chukwuemeka|2003|oa3p4i1741868651|49,-2,44
Casemiro|1992|ydr3j41766826524|48,-2,56
Charles|1996|tg2wvp1767277073|49,1,39
Christian Kofane|2006|2eqfyx1756316089|50,-2,47
Christian Oliva|1996|na7xkz1632343104|48,2,44
Christian Pulisic|1998|h5hpmh1795643229|58,1,41
Christos Tzolis|2002|pd6ti91793611518|48,0,45
Cleiton|1997|v8yjio1766834849|51,4,37
Cody Gakpo|1999|lnikpg1788551025|50,0,32
Cole Palmer|2002|q6nnho1787689956|48,0,47
Conor Bradley|2003|rpjvit1788591636|46,1,42
Cristhian Mosquera|2004|pb7f471788606654|49,2,44
Cristian Olivera|2002|wm06mj1767547686|49,-1,47
Cristian Pavón|1996|rsbb4r1767545725|50,2,46
Cristian Romero|1998|l731ix1792179437|48,-2,43
Curtis Jones|2001|29fhtq1795432077|48,15,38
Cássio|1987|cta4jv1767453871|49,-2,50
Damián Bobadilla|2001|617tsc1716917227|51,3,40
Dan Burn|1992|61a41v1789128750|50,10,30
Dani Olmo|1998|s9hzoh1725611346|49,0,42
Daniel Borges|1993|nvhzpx1767621491|51,4,37
Daniel Svensson|2002|q4wdbj1756326141|50,-1,46
Daniele Ghilardi|2003|83cgod1795182355|50,2,42
Danielzinho|1994|5a6o7f1770030087|52,-2,51
Danilo Barbosa|1996|jykf0x1751140123|50,5,42
Danilo|1991|6hr4w81750454528|52,3,42
Danny Welbeck|1990|mjo6g31787690678|50,1,45
David Ayala|2002|vpzzr51778677506|51,-1,47
David Duarte|1995|jplkyn1763831544|50,0,34
David Neres|1997|8i5j8e1762288449|48,2,43
David Raya|1995|esy9341788606559|47,10,41
Davide Bartesaghi|2005|izcs051795642760|62,3,46
Dayne St. Clair|1997|at1um91776499323|50,-1,54
Dayot Upamecano|1998|a1hyfj1756416177|49,-1,46
Dean Huijsen|2005|8o5pj11788112604|51,-1,46
Declan Rice|1999|v1ijg61788607059|49,-1,42
Devis Vásquez|1998|l2ol461795182721|50,4,38
Devyne Rensch|2003|axdctv1795182635|50,2,36
Diego Moreira|2004|p5zb8c1795643163|48,2,52
Diego Tarzia|2003|27of091762854735|48,0,41
Diogo Dalot|1999|ljpt7b1789119760|50,12,42
Djed Spence|2000|7bj8g11795432248|51,18,33
Dodi|1996|24nj171767546629|49,0,47
Domingos Duarte|1995|n1jkyk1762430094|48,-1,42
Dominik Livaković|1995|yfq89d1794916715|49,3,38
Dominik Szoboszlai|2000|ummq671788551244|48,1,38
Donyell Malen|1999|2l456n1795182463|50,3,34
Douglas Luiz|1998|wa2sfz1795364316|50,9,31
Dudu|1992|11l0pt1763755196|44,2,30
Dyogo Alves|2004|9l3nad1751002902|51,-1,41
Dávid Hancko|1997|k77zyf1794947032|47,-1,42
Eberechi Eze|1998|15phjf1788606753|48,1,53
Edmond Tapsoba|1999|y3bmxs1756316512|50,-1,53
Eduardo Doma|1998|4lypsi1767207979|50,2,51
Eduardo Santos|1997|ojakce1766834070|55,0,46
Eduardo Sasha|1992|ifjyhc1766835102|49,-1,42
Elliot Anderson|2002|vyqnfz1787493776|49,2,35
Emanuel Emegha|2003|xh453m1797001994|48,-2,56
Emanuele Lulli|2007|cvjq3p1795182438|50,-1,36
Emiliano Martínez|1992|8434nm1793651449|50,-2,48
Emiliano Martínez|1999|64z3jd1751140388|51,3,38
Emre Can|1994|grs3841756326161|50,-1,46
Eric García|2001|agfrk61726510225|49,1,42
Eric Ramires|2000|p6wrg71767202912|54,-1,43
Erick Noriega|2001|d503d81789925058|49,-1,59
Erick Pulga|1997|gy61h01763831845|48,-1,34
Erling Haaland|2000|e8cart1789115621|49,2,34
Estêvão|2007|gfgv301787727867|51,0,48
Ethan Nwaneri|2007|div1tk1788606937|49,4,43
Evan Ndicka|1999|qc5y2s1795182573|50,1,34
Everson|1990|yyjl7p1763755210|36,1,29
Ezri Konsa|1997|dovk0i1793611584|50,1,41
Fabian Schär|1991|jkao5o1789128263|54,6,34
Fabinho|2002|v48acd1767690886|45,11,35
Fabián Balbuena|1991|f72xxx1789925252|50,0,56
Fabricio Bustos|1996|p5u4qs1762728442|51,2,38
Fabrício Bruno|1996|cdnj3m1767454196|48,-1,42
Facundo Medina|1999|7a5ra81798317912|52,-1,54
Facundo Mura|1999|qr66de1773999361|54,4,49
Fagner|1989|63czr61767454160|49,1,46
Federico Dimarco|1997|e09k1y1795431972|49,21,30
Federico Gatti|1998|8exs1t1795364187|51,11,35
Felipe Jonatan|1998|jxjl501767623415|46,6,49
Felix Nmecha|2000|g7bqrz1756326448|50,-1,44
Fikayo Tomori|1997|dxafi81795643410|60,3,41
Filippo Mané|2005|hxuw061756326401|50,0,46
Filippo Pagnucco|2006|j5bbvl1796130151|49,0,45
Filippo Terracciano|2003|kdps0j1795643358|51,4,41
Florian Wirtz|2003|njg95e1788551216|40,1,29
Francisco Conceição|2002|4wsg361795364133|49,10,34
Fred|1993|iqja711795783021|41,1,32
Frenkie de Jong|1997|b8k6611726510284|48,2,41
Fábio Silva|2002|qgss7i1762964939|52,-3,64
Fábio|1980|mz87de1766763417|49,0,42
Gabriel Barbosa|1996|yfna9l1767455650|51,-1,60
Gabriel Bontempo|2005|h32s7u1767781730|50,-1,34
Gabriel Magalhães|1997|nvp3jz1788606720|48,1,42
Gabriel Rojas|1997|eexben1716469472|48,1,36
Gastón Benavídez|1995|j4f8nv1767189099|48,2,38
Geovany Quenda|2007|xus0gs1787690603|51,4,60
Germán Berterame|1998|3vn3bw1773998895|49,-2,52
Germán Cano|1988|ohtv591699196612|50,0,51
Gerson|1997|6bq1pi1770029676|51,0,44
Gianluca Mancini|1996|eyi8dx1795182483|50,2,34
Gianluigi Donnarumma|1999|f5rne61789053799|50,1,36
Gilberto|1993|smbgwb1763831584|49,-1,33
Giuliano Simeone|2002|rmxhng1794947188|52,-1,44
Gonzalo Luján|2001|2quyq31750313900|51,-2,43
Guga|1998|o39zgc1780324617|52,0,32
Guilherme Arana|1997|7pi6qx1780324575|49,2,33
Gustavo Gómez|1993|ytrnlp1750412203|49,3,42
Guéla Doué|2002|gz6hov1798318067|49,-2,50
Harry Kane|1993|j4ouvd1756408895|49,-2,52
Harry Maguire|1993|56w2px1789119842|51,9,42
Harvey Barnes|1997|2p4qk91789128413|48,9,34
Hiroki Ito|1999|9jngzv1756409131|49,-1,53
Ian Maatsen|2002|on5i3g1788604825|50,-1,47
Ibrahim Mbaye|2008|2nudp41788605058|50,-1,50
Ismael Saibari|2001|txgsvs1798373410|50,0,47
Jamal Musiala|2003|vbkv611756416067|50,-1,47
Jhon Arias|1997|z3xhar1777628018|49,6,34
Jonas Urbig|2003|tulqq91756408991|49,-2,48
João Marcelo|2000|ikmdiw1767456485|50,2,41
João Pedro|2001|lqt5qe1787690084|51,1,65
Jude Bellingham|2003|7idg7x1788113677|50,-1,45
Kevin Viveros|2000|ab8t1o1767189400|50,1,41
Kylian Mbappé|1998|cxrmkm1788114306|48,-1,46
Lamine Yamal|2007|m9n4ja1761512633|50,3,42
Lucas Paquetá|1997|wz75kq1770378434|48,-1,32
Léo Ortiz|1996|ekw3vu1750919212|49,-1,42
Léo Pereira|1996|cuvmse1750919246|48,-1,42
Matheus Pereira|1996|5vcf831767454692|51,1,42
Michael Olise|2001|r4vx6b1756408807|52,-2,53
Murilo|1997|2dsmlk1750412043|50,2,34
Ousmane Dembélé|1997|nmbaae1797105756|49,8,32
Rollheiser|2000|po3wk01767783268|50,3,28
Rossi|1995|um7xb01750919100|52,-1,42
Samuel Lino|1999|8cl2ir1767467376|50,-2,47
Thibaut Courtois|1992|w5p8eo1788111831|50,-2,48
Vinícius Júnior|2000|z5o9zt1788114155|52,-1,48
Vitor Roque|2005|scy93v1750411536|48,5,36
William Saliba|2001|pnctap1788606629|49,2,44
Álex Baena|2001|zgacyt1794920696|48,-2,39
Álvaro Carreras|2003|cn44j11788113370|50,-2,51
Álvaro Montoro|2007|zfoima1766833089|48,7,41
`;
const FT = new Map();
if (OF_LIB) FTD.trim().split('\n').forEach(l => { const [n, y, m, b] = l.split('|'); if (b) FT.set(n + '|' + y, [m, ...b.split(',').map(Number)]); });
const ftOn = () => { if (!OF_LIB) return false; try { return localStorage.getItem(FTKEY) !== '0'; } catch (e) { return true; } };
const ftUrl = (m, z) => `https://r2.thesportsdb.com/images/media/player/cutout/${m}.png/${z}`;
const _ftX = new Set();   // fotos que não carregaram nesta sessão (sem internet, por exemplo)
const ftOf = p => p.real && !G.hy && ftOn() ? FT.get(p.name + '|' + (G.year - p.age)) : null;
// rosto redondo do jogador p com px de lado: foto, se houver, ou desenho
function ftFace(p, px, fem) {
  const f = !fem && ftOf(p), s = `width:${px}px;height:${px}px`;
  if (!f || _ftX.has(f[0])) return `<span class="fto" style="${s}"><img src="${rsImg(p, px, fem)}" alt="" draggable="false"></span>`;
  const [m, c, t, l] = f, pk = (window.GFC_FOT || {})[m], k = px / l * 100;   // k = largura da imagem inteira para o rosto ocupar px
  return `<span class="fto ft" style="${s}"><img ${pk ? `src="fot/${pk}" style="width:100%;height:100%"` : `src="${ftUrl(m, px > 50 ? 'medium' : 'small')}" style="width:${k.toFixed(1)}px;height:${k.toFixed(1)}px;left:${(px / 2 - c / 100 * k).toFixed(1)}px;top:${(-t / 100 * k).toFixed(1)}px"`} alt="" loading="lazy" decoding="async" draggable="false" data-ft="${p.id}" data-m="${m}" data-px="${px}"></span>`;
}
const ftNm = (p, h, px) => `<div class="ftr">${ftFace(p, px || 30)}<div>${h}</div></div>`;   // rosto ao lado do nome, nas tabelas
document.addEventListener('error', e => {   // a foto não veio: entra o desenho
  const i = e.target; if (!i || !i.dataset || !i.dataset.ft) return; _ftX.add(i.dataset.m); const p = P(+i.dataset.ft), b = i.parentNode; if (p && b) b.outerHTML = ftFace(p, +i.dataset.px);
}, true);
addEventListener('online', () => _ftX.clear());
const ftCfg = () => !OF_LIB ? '' : panel('Fotos dos jogadores', '📸', `<div style="display:flex;gap:10px;align-items:center"><div class="mu" style="font-size:13px;flex:1">Mostra a foto real de ${FT.size} jogadores conhecidos no elenco, na ficha, no mercado e na escalação. Quem não tem foto aparece com o rosto desenhado. Desligado, todos usam o desenho.</div><button class="btn sm ${ftOn() ? 'gold' : 'ghost'}" data-a="ftset">${ftOn() ? 'Ligado' : 'Desligado'}</button></div>`);
Object.assign(A, { ftset() { try { localStorage.setItem(FTKEY, ftOn() ? '0' : '1'); } catch (e) { } render(); } });

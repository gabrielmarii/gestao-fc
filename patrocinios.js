// ===================== PATROCINADORES REAIS POR PAÍS =====================
// O patrocinador inicial é o que o clube usa na vida real (SPR) e as propostas vêm de marcas do país do clube (SPC).
// Nos clubes brasileiros entram também marcas do estado (SPU): Série A e B recebem mais marcas nacionais; Série C e D, mais regionais.
// Pesquisa de dezembro de 2026 (temporada 2026 no Brasil e na América do Sul, 2026/27 na Europa).
// Brasil sem casas de apostas: a MP 1.394, de 25/09/2026, proibiu esse patrocínio e as marcas saíram das camisas. Lá fora, a marca real fica.
// Clube sem patrocinador principal na pesquisa usa outra marca que estampa a camisa; se não achei nenhuma, fica de fora de SPR e recebe uma marca do país.
// Versão de loja: com OF_LIB = false (index.html) voltam os três nomes inventados.
// Online: patrocínio é pessoal, então nada aqui pode usar o acaso compartilhado (R). A escolha sai do clube e do ano.
'use strict';
const SP_FIC = ['Banco Nacional', 'Telecom Brasil', 'Cervejaria Sol'];
const spMap = s => { const o = {}; s.trim().split('\n').forEach(l => l.split(';').forEach(x => { const i = x.indexOf('='); if (i > 0) o[x.slice(0, i).trim()] = x.slice(i + 1).trim(); })); return o; };
const spLists = s => { const o = spMap(s); Object.keys(o).forEach(k => { o[k] = o[k].split(',').map(x => x.trim()); }); return o; };

// ---------- patrocinador real de cada clube ----------
const SPR = spMap(`
Flamengo=BRB; Palmeiras=Pierre Finance; Cruzeiro=CIMED; Fluminense=Superscore; Corinthians=Shopee; São Paulo=Ademicon; Atlético-MG=Cemig; Grêmio=Banrisul; Athletico-PR=Copacol; Bahia=BYD
Santos=Agibank; Vasco=Allu; Bragantino=Red Bull; Fortaleza=Santana Textiles; Coritiba=Foxlux; Vitória=Plano Brasil Saúde; Juventude=RodOil; Novorizontino=Trident; Vila Nova=BYD Saga; Mirassol=Guaraná Poty
Botafogo=Ava; Internacional=Banrisul; Ceará=Banco Genial; Sport=Moura Dubeux; Goiás=Italac; Criciúma=Hipper Freios; CRB=GWM Cycosa; Atlético-GO=IPM; Remo=Banpará; Náutico=TopField
Chapecoense=Aurora; Operário-PR=Espaço Smart; São Bernardo=Magnum SCD; Cuiabá=Sicredi; Botafogo-SP=Nicnet; Santa Cruz=Nord Pharma; Athletic=Multimarcas Consórcios; Ferroviária=BaladAPP; Maringá=Cresol; Inter de Limeira=Construjá
Avaí=Ringgo; Ponte Preta=Crear Empreendimentos; Guarani=Única Saúde; Paysandu=Banpará; Figueirense=Grupo Liderança; Londrina=Sicoob Ouro Verde; Brusque=Havan; Volta Redonda=CINBAL; Caxias=Banrisul; Botafogo-PB=Setai
Ypiranga=Banrisul; Amazonas=Amazonas Shopping; Maranhão=Franklin Tendas; Anápolis=Brejeiro; Barra=KNN Idiomas; América-MG=Supermercados BH; Ituano=ADGM Sports; Confiança=Banese Card; Itabaiana=Banese Card
Boca Juniors=Betsson; River Plate=Betano; Racing Club=Betsson; Estudiantes=Banco Supervielle; Independiente=Sports.bet.ar; Talleres=Holcim; Lanús=Mapei; Vélez Sarsfield=Saphirus; San Lorenzo=Casino Buenos Aires Online; Argentinos Juniors=Mr. Bet
Rosario Central=City Center Online; Huracán=Mr. Bet; Newell's Old Boys=City Center Online; Belgrano=Banco Macro; Platense=Planes ESCO; Gimnasia La Plata=Correo OCA
Colo-Colo=JugaBet; Universidad Católica=BICE; Universidad de Chile=JugaBet; Coquimbo Unido=Pin-Up Casino; Palestino=Bank of Palestine; Huachipato=Apuestas Royal; Ñublense=Apuestas Royal; Audax Italiano=Traverso
LDU Quito=Banco Pichincha; Independiente del Valle=Banco Guayaquil; Barcelona SC=Pilsener; Emelec=SOLCA; Universidad Católica (ECU)=Fundación Crisfe; Orense=Banco de Machala
Olimpia=Tigo; Cerro Porteño=Tigo; Libertad=Tigo; Guaraní (PAR)=Tigo; Nacional (PAR)=Banco Continental; Sportivo Trinidense=Lácteos Trébol; 2 de Mayo=Banco Continental; Sportivo Ameliano=Slots del Sol
Atlético Nacional=Betsson; Millonarios=Cerveza Andina; Junior Barranquilla=BetPlay; Deportivo Cali=Wplay; Independiente Medellín=Colanta; América de Cali=Cerveza Poker; Santa Fe=Colanta; Deportes Tolima=BetPlay
Alianza Lima=Apuesta Total; Universitario=Apuesta Total; Sporting Cristal=Caja Piura; Melgar=Stake; Cusco FC=Caja Cusco; Cienciano=Caja Cusco; ADT=Caja Huancayo; Sport Huancayo=Caja Huancayo
Caracas=Maltín Polar; Deportivo Táchira=TriunfoBet; Universidad Central=PDVSA; Academia Puerto Cabello=CLX Samsung; Carabobo=Frigilux; Metropolitanos=Aerolíneas Estelar; Monagas=Banplus; Deportivo La Guaira=Traki
Arsenal=Emirates; Aston Villa=Visit Rwanda; Bournemouth=Vitality; Brentford=Indeed; Brighton=American Express; Chelsea=USDC; Coventry City=Monzo; Crystal Palace=Temporal; Everton=CMC Markets; Fulham=ClickHouse
Hull City=Corendon Airlines; Ipswich Town=Halo; Leeds United=Red Bull; Liverpool=Standard Chartered; Manchester City=Etihad Airways; Manchester United=Snapdragon; Newcastle=Knox Hydrate; Nottingham Forest=Marex; Tottenham=AIA
West Ham=BoyleSports; Wolverhampton=Midnite; Burnley=Vertu Motors; Southampton=P&O Cruises; Middlesbrough=Midnite; Norwich City=Blakely Clothing; Sheffield United=Midnite; Watford=BOXT; West Bromwich=Ideal Heating; Stoke City=bet365; Derby County=Loaded
Alavés=MK TIYU News; Athletic Bilbao=Kutxabank; Atlético de Madrid=Riyadh Air; Barcelona=Spotify; Celta de Vigo=Estrella Galicia 0,0; Deportivo La Coruña=Estrella Galicia 0,0; Elche=Flexicar; Espanyol=Arctempus; Getafe=Tecnocasa; Levante=Sesame HR
Málaga=Sabor a Málaga; Osasuna=Kosner; Racing Santander=Plenitude; Rayo Vallecano=Digi; Real Betis=Gree; Real Madrid=Emirates; Real Sociedad=Baghdadi Capital; Sevilla=Wizz Air; Valencia=TM Real Estate Group; Villarreal=Pamesa Cerámica
Mallorca=αGEL by Taica; Girona=Etihad Airways; Las Palmas=Gran Canaria; Real Valladolid=Estrella Galicia 0,0; Leganés=OnTime; Granada=Cámara Granada; Sporting Gijón=Siroko; Almería=SMC Group; Cádiz=Digi; Eibar=Smartlog Group
Atalanta=Lete; Bologna=Saputo; Cagliari=Sardegna Turismo; Como=Revolut; Fiorentina=Mediacom; Frosinone=Banca Popolare del Frusinate; Genoa=Pulsee Luce e Gas; Inter de Milão=Betsson.sport; Juventus=Jeep; Lazio=Risparmio Casa
Lecce=DEGHI; Milan=Emirates; Monza=DAZN Bet Club; Napoli=MSC Cruises; Parma=Prometeon; Roma=Eurobet.live; Sassuolo=Mapei; Torino=Suzuki; Udinese=Io sono Friuli-Venezia Giulia; Venezia=Cynar Spritz
Pisa=Cetilar; Hellas Verona=Aircash; Empoli=Computer Gross; Sampdoria=Banca Ifis; Palermo=Sicily by Car; Cremonese=Ilta Inox; Modena=Kerakoll; Cesena=Amadori; Catanzaro=Coop
Augsburg=WWK Versicherung; Union Berlin=Raisin Bank; Werder Bremen=Matthäi; Borussia Dortmund=Vodafone; Elversberg=HYLO; Eintracht Frankfurt=Indeed; Freiburg=Lexware; Hamburger SV=HanseMerkur; Hoffenheim=SAP
Colônia=REWE; RB Leipzig=Red Bull; Bayer Leverkusen=BarmeniaGothaer; Mainz 05=Kömmerling; Borussia Mönchengladbach=Reuter; Bayern de Munique=Deutsche Telekom; Paderborn=C. Hedenkamp; Schalke 04=Beumer Group; Stuttgart=LBBW
Wolfsburg=Volkswagen; Heidenheim=MHP; St. Pauli=Congstar; Bochum=Vonovia; Hertha Berlin=Sparda-Bank Berlin; Hannover 96=Heise; Kaiserslautern=Novoline; Karlsruher SC=SWEG; Nürnberg=Toolcraft; Darmstadt=HAIX; Holstein Kiel=Famila; Greuther Fürth=Hofmann Personal; Magdeburg=Humanas
Angers=École Noir&Blanc; Auxerre=X1; Brest=Quéguiner Matériaux; Le Havre=Seafrigo; Le Mans=Hexaom; Lens=Auchan; Lille=Boulanger; Lorient=Jean Floc'h; Lyon=Emirates; Marseille=CMA CGM
Monaco=APM Monaco; Nice=Robinhood; Paris FC=Bahrain Victorious; Paris Saint-Germain=Qatar Airways; Rennes=Samsic; Strasbourg=Winamax; Toulouse=Casadora; Troyes=Etihad Airways
Nantes=Synergie; Montpellier=Swile; Saint-Étienne=Loire; Reims=Yasuda; Metz=Car Avenue; Guingamp=Breizh Cola; Grenoble=Vinci Immobilier; Red Star=TRUST'iT; Dunkerque=Intersport; Laval=Lactel
Benfica=Emirates; Porto=Betano; Sporting CP=Betano; Braga=Solverde.pt; Vitória SC=Placard.pt; Santa Clara=Lebull
Ajax=Ziggo; PSV=Brainport Eindhoven; Feyenoord=MediaMarkt; AZ Alkmaar=AFAS Software; Twente=GGM Gastro; Go Ahead Eagles=One Click Steel; Utrecht=Indeed
Galatasaray=Pasifik Holding; Fenerbahçe=Otokoç; Beşiktaş=Beko; Başakşehir=Todini Costruzioni; Samsunspor=CoreX Holding; Trabzonspor=Papara
Celtic=Dafabet; Rangers=Unibet; Aberdeen=Texo Group; Hearts=Stellar Omada
`);

// ---------- marcas de cada país (siglas de MWN, em mercado.js) ----------
const SPC = spLists(`
AR=Banco Macro, Banco Supervielle, YPF, Naldo, Rapicuotas, Flecha Bus, Río Uruguay Seguros, Cetrogar, Quilmes, Personal
BO=Entel Bolivia, Tigo Bolivia, Banco Unión, Banco Mercantil Santa Cruz, Paceña, Sofía, Viva
CL=BICE, Entel Chile, Banco de Chile, Falabella, Sodimac, Traverso, Pullman Bus, Cristal
CO=Colanta, Cerveza Águila, Cerveza Poker, Bancolombia, Postobón, Mercacentro, Éxito, Financiera Comultrasan
EC=Banco Pichincha, Banco Guayaquil, Pilsener, Chubb Seguros, CNT, Produbanco, Banco del Austro
PY=Tigo, Ueno, Banco Continental, Lácteos Trébol, Personal Paraguay, Pilsen Paraguay
PE=Caja Huancayo, Caja Cusco, Caja Piura, Interbank, BCP, Inca Kola, Cristal
UY=Antel, Conaprole, OCA, Ancap, BROU, Pilsen, Banco de Seguros del Estado
VE=Maltín Polar, Banplus, Aerolíneas Estelar, PDVSA, Traki, Daka, Banesco
ENG=Barclays, Vodafone, Tesco, BT, Vitality, Monzo, Aviva, Octopus Energy, Cazoo, CMC Markets, Virgin Atlantic
ESP=Santander, CaixaBank, Movistar, Estrella Galicia, Iberdrola, Mapfre, Repsol, Iberia, Mahou, El Corte Inglés, MGS Seguros
ITA=Enel, TIM, Intesa Sanpaolo, UniCredit, Eni, Barilla, Lavazza, Fastweb, Generali, Pirelli
GER=Deutsche Telekom, Allianz, SAP, REWE, Volkswagen, Bosch, Commerzbank, Lidl, DHL, Siemens
FRA=Orange, Carrefour, TotalEnergies, BNP Paribas, Renault, Crédit Agricole, Boulanger, AXA, Decathlon, E.Leclerc
POR=MEO, NOS, Sagres, Super Bock, EDP, Galp, Millennium bcp, CTT, Delta Cafés, TAP
NED=Ziggo, KPN, ING, Rabobank, Heineken, Philips, Albert Heijn, Eurojackpot
BEL=Proximus, KBC, Jupiler, BNP Paribas Fortis, Telenet, Ethias, AG Insurance, Belfius
TUR=Turkish Airlines, Beko, Türk Telekom, Turkcell, Papara, Vestel, Ülker, Otokoç
SCO=Tennent's, Bank of Scotland, ScottishPower, Irn-Bru, Arnold Clark, Royal Bank of Scotland
AUT=Red Bull, Raiffeisen, Wien Energie, Puntigamer, BWT, ÖBB
GRE=Cosmote, OPAP, Alpha Bank, Piraeus Bank, Aegean Airlines, Stoiximan
UKR=SCM, Nova Poshta, PrivatBank, Kyivstar, Obolon
CZE=Škoda, Pilsner Urquell, Kooperativa, ČEZ, Fortuna, Tipsport
SVK=Slovnaft, Tatra banka, Slovenská sporiteľňa, Slovak Telekom, Niké
SVN=Cinkarna Celje, Triglav, Petrol, Telekom Slovenije, NLB, Laško
DEN=Carlsberg, Danske Spil, TDC, Jyske Bank, Arla, Norlys
NOR=DNB, Telenor, Equinor, SpareBank 1, Norsk Tipping
SWE=Volvo, Telia, Swedbank, ICA, Svenska Spel
SUI=Swisscom, Novartis, UBS, Migros, Swiss Life
CRO=Hrvatski Telekom, Tommy, INA, Podravka, Konzum, Croatia osiguranje
SRB=mts, NIS, Air Serbia, Jelen pivo, Mozzart
POL=Orlen, PKO Bank Polski, InPost, Enea, Tauron, Żabka, STS
HUN=MOL, OTP Bank, MVM, Magyar Telekom, Tippmix
ROU=Digi, BCR, Banca Transilvania, Dacia, OMV Petrom, Superbet
BUL=Vivacom, Huvepharma, Kamenitza, DSK Bank, efbet
ISR=Bank Hapoalim, Bank Leumi, El Al, Cellcom, Strauss, Tnuva
CYP=Cyta, Bank of Cyprus, KEO, Primetel, Petrolina
KAZ=Kaspi.kz, Air Astana, Halyk Bank, KazMunayGas, Kcell
AZE=Azersun, SOCAR, Azercell, Kapital Bank, Bakcell
IRL=Aer Lingus, An Post, SSE Airtricity, Bank of Ireland, AIB, Eir
KSA=stc, Jahez, Red Sea Global, Riyadh Air, Almarai, Aramco, Al Rajhi Bank
KOR=HD Hyundai, Kia, Samsung, LG, Hana Bank, Coupang
UAE=Etihad Airways, First Abu Dhabi Bank, e&, ADNOC, Aldar
JPN=Toyota, Rakuten, Japan Airlines, Sony, Panasonic, NTT Docomo
RSA=MTN, Vodacom, Standard Bank, Absa, Nedbank
EGY=WE Telecom Egypt, Vodafone Egypt, Banque Misr, Juhayna, Orange Egypt
MAR=Royal Air Maroc, Maroc Telecom, Attijariwafa Bank, inwi, Afriquia
TUN=Tunisie Telecom, Ooredoo Tunisie, Délice, Banque Zitouna, Tunisair
MEX=Corona, BBVA México, Telcel, Cemento Cruz Azul, Bimbo, Banorte
USA=AT&T, Delta Air Lines, Target, Verizon, BMO, Royal Caribbean
NZL=Air New Zealand, ASB, ANZ, Fonterra, Spark
`);
// ---------- Brasil: marcas nacionais (0 = grandes, 1 = de todas as divisões) e de cada estado ----------
const SPB = ['Shopee,BYD,CIMED,Ademicon,Banco Inter,Banco BMG,Agibank,Nubank,Zé Delivery,Havan,GWM,Lubrax,Assaí,Mercado Livre'.split(','), 'Unimed,Sicoob,Sicredi,UniCesumar,UNIASSELVI,Havan,Banco BMG,Zé Delivery,Gazin'.split(',')];
const SPU = spLists(`
AC=Banco da Amazônia, Arasuper, Recol, Unimed Rio Branco
AL=Coringa, Lojas Guido, Cooperativa Pindorama, QualiCoco
AM=Bemol, Amazonas Shopping, Supermercados Nova Era, Banco da Amazônia
AP=Domestilar, Banco da Amazônia, Santa Lúcia
BA=Canaã Alimentos, Atacadão dos Pisos, Hiperideal, Ferreira Costa
CE=Mercadão São Luiz, Normatel Home Center, Hidracor, Banco do Nordeste, Pague Menos
DF=BRB, Big Box, Dona de Casa Supermercados
ES=Banestes, Extrabom, Garoto, Buaiz Alimentos
GO=Cristal Alimentos, Italac, Brejeiro, Piracanjuba, Tintas Luztol
MA=Grupo Mateus, Potiguar Home Center, Franklin Tendas, Guaraná Jesus
MG=Supermercados BH, Cemig, Vilma Alimentos, Multimarcas Consórcios, Gerdau
MS=Comper, Sicredi, Fort Atacadista, Energisa
MT=Agro Amazônia, Sicredi, Comper, Amaggi
PA=Banpará, Supermercados Líder, Banco da Amazônia, Cerpa
PB=Armazém Paraíba, São Braz, Setai, Alpargatas
PE=Moura Dubeux, Baterias Moura, Real Hospital Português, Ferreira Costa, Vitarella
PI=Armazém Paraíba, Houston Bicicletas, Carvalho Supermercados
PR=Copacol, Cresol, Super Muffato, Paraná Banco, Foxlux, Frimesa
RJ=Frescatto, Predialnet, Supermercados Guanabara, Piraquê, CINBAL
RN=Nordestão, Café Santa Clara, Miranda, Banco do Nordeste
RO=Gazin, Irmãos Gonçalves, Eucatur, Banco da Amazônia
RR=Supermercados Goiana, Banco da Amazônia, Unimed Boa Vista
RS=Banrisul, RodOil, Tramontina, Marcopolo, Randon
SC=Havan, KNN Idiomas, Aurora, Intelbras, Hipper Freios, Anjo Tintas
SE=Banese Card, Maratá, GBarbosa
SP=Guaraná Poty, Kodilar Alimentos, Rodobens, Única Saúde, Magnum SCD
TO=Quartetto Supermercados, Sicredi, Banco da Amazônia
`);

// ---------- escolha ----------
const spReal = t => OF_LIB && SPR[t.name] || '';
const spHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
function spPick(list, seed, no) {   // sempre a mesma marca para o mesmo clube e ano; não repete quem já está em no ("BYD" e "BYD Saga" contam como a mesma)
  const l = list.filter(n => !no.some(x => x === n || x.startsWith(n + ' ') || n.startsWith(x + ' '))); return l.length ? l.slice().sort((a, b) => spHash(seed + a) - spHash(seed + b))[0] : '';
}
function spNames(t) {   // três marcas do país do clube, sem repetir o patrocinador atual
  if (!OF_LIB) return SP_FIC;
  const c = mwC(t), s = t.name + G.year, no = t.spon ? [t.spon.name] : [], out = [];
  const big = t.div === 1 || t.div === 2, all = c === 'BR' ? SPB[0].concat(SPB[1]) : SPC[c] || SPC.ENG, from = c !== 'BR' ? [all, all, all] : big ? [SPB[0], SPU[t.uf] || all, SPB[0]] : [SPU[t.uf] || all, SPB[1], SPU[t.uf] || all];
  from.forEach(l => { const n = spPick(l, s, no) || spPick(all, s, no); no.push(n); out.push(n); });
  return out;
}
function sponFor(t) {   // propostas: fixo sem bônus, valor cheio, e fixo menor com bônus alto de título
  const b = sponBase(t), n = spNames(t); return [[.85, 0], [1, .15], [.7, .6]].map(([v, x], i) => ({ name: n[i], val: +(b * v).toFixed(1), bonus: +(b * x).toFixed(1) }));
}
function sponFirst(t) {   // contrato em vigor quando o técnico chega ao clube
  const b = sponBase(t); return { name: spReal(t) || spNames(t)[t.div > 2 ? 0 : 1], val: +b.toFixed(1), bonus: +(b * .15).toFixed(1), base: b };
}
function spMigrate() {   // saves antigos: troca só o nome inventado, os valores do contrato e das propostas ficam
  if (!OF_LIB) return;
  G.teams.forEach(t => { if (t.spon && SP_FIC.includes(t.spon.name)) t.spon.name = sponFirst(t).name; });
  if (G.sponOffers && G.sponOffers.some(o => SP_FIC.includes(o.name))) { const n = spNames(me()); G.sponOffers.forEach((o, i) => { o.name = n[i] || o.name; }); }
}
const spClub = t => { const n = t.id === G.me && t.spon && t.spon.name || spReal(t); return n ? `<div class="mu" style="margin-bottom:8px">🤝 Patrocinador: <b>${nwe(n)}</b></div>` : ''; };   // ficha do clube

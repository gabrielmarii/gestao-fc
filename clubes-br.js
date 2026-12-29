/* Gestão FC: clubes do Brasil inteiro e divisões de acesso dos estaduais.
   BRX_T: um clube por linha: nome|sigla|UF|cor1|cor2|força|desenho|cidade|lat|lon|estádio|lugares|escudo (mesmo código de OFC, no index.html).
   Clube novo entra no fim do seu estado e na ordem de BRX_O; ferramentas/baixar-escudos.mjs lê os escudos daqui.
   BRX_O: ordem de cada estado na 1ª temporada (as divisões são fatias dela); '+' é o próximo clube de BRX_T daquele estado.
   Dados (cidade, estádio, cores, escudo): Wikipédia em português e Wikimedia Commons, dezembro de 2026. */
const BRX_T = `
Grêmio Prudente|GPR|SP|d71920|1e57c9|14|v|Presidente Prudente|-22.13|-51.39|Prudentão|45954|p4/41/Grêmio_Prudente2019.png
Linense|LIN|SP|d71920|ffffff|14|s|Lins|-21.68|-49.74|Gilbertão|15770|p8/8b/Linense-logo.png
Monte Azul|MAZ|SP|1e57c9|ffffff|14|s|Monte Azul Paulista|-20.91|-48.64|Otacília Patrício Arroyo|13100|pb/b1/Atlético_Monte_Azul_logo.svg
Osasco Sporting|OSP|SP|8ec9f2|ffffff|14|s|São Paulo|-23.55|-46.63|||ce/e3/Osasco_Sporting.svg
São Bento|SBE|SP|1e57c9|8ec9f2|14|s|Sorocaba|-23.5|-47.46|Walter Ribeiro|13772|cb/bb/São_Bento.svg
Sertãozinho|SER|SP|7a1230|ffffff|14|s|Sertãozinho|-21.14|-47.99|Frederico Dalmaso|7860|ca/a0/Sertãozinho_Futebol_Clube.svg
Taubaté|TAU|SP|111111|ffffff|14|s|Taubaté|-23.03|-45.55|Joaquinzão|9600|c1/1c/Escudo_do_Esporte_Clube_Taubaté.svg
Votuporanguense|VOT|SP|111111|ffffff|14|s|Votuporanga|-20.42|-49.97|Arena Plínio Marin|8145|cc/c4/Clube_Atlético_Votuporanguense.svg
Portuguesa Santista|PSA|SP|d71920|ffffff|12|s|Santos|-23.93|-46.33|Ulrico Mursa|7635|c5/56/Escudo_da_Portuguesa_Santista.png
Rio Claro|RCL|SP|1e57c9|ffffff|12|s|Rio Claro|-22.41|-47.56|Schmidtão|8284|c5/59/Rio_Claro_Futebol_Clube.svg
Catanduvense|CAT|SP|1e57c9|ffffff|12|s|Catanduva|-21.14|-48.97|Silvio Salles|16444|P5/51/Grêmio_Catanduvense_de_Futebol.png
Osvaldo Cruz|OCR|SP|1e2a5c|ffffff|12|s|Osvaldo Cruz|-21.8|-50.88|Breno Ribeiro do Val|15784|pe/e6/Escudo_do_Osvaldo_Cruz_FC_(2022).png
Taboão da Serra|TSE|SP|d71920|111111|12|s|Taboão da Serra|-23.6|-46.75|Municipal Vereador José Feres|7600|p1/11/Cats.png
São Vicente|SVI|SP|111111|ffffff|12|s|São Vicente|-23.97|-46.39|Mansueto Pierotti|4912|C0/0a/Escudo_SVAC_(1).JPG
Comercial-SP|COM|SP|111111|ffffff|12|s|Ribeirão Preto|-21.18|-47.81|Rua Tibiriçá|18277|ca/ad/Comercial_Futebol_Clube.svg
Lemense|LEM|SP|1e57c9|ffffff|12|s|Leme|-22.19|-47.39|Bruno Lazzarini|7018|p9/92/EC_Lemense.png
Rio Preto|RPR|SP|0b6b34|111111|12|s|São José do Rio Preto|-20.82|-49.38|Anísio Haddad||p4/4f/Rio_Preto_EC.png
Rio Branco-SP|RBR|SP|111111|ffffff|12|s|Americana|-22.74|-47.33|Décio Vitta|16300|ce/e0/Rio_Branco_Esporte_Clube_logo.svg
Bandeirante|BAN|SP|111111|ffffff|12|s|Birigui|-21.29|-50.34|Pedro Marin Berbel||ce/e5/BandeiranteEsporteClube.svg
Catanduva|CAA|SP|f6c63a|ffffff|12|s|Catanduva|-21.14|-48.97|Silvio Salles|16444|p2/22/CatanduvaFC.png
Desportivo Brasil|DBR|SP|d71920|ffffff|12|s|Porto Feliz|-23.21|-47.52|Municipal Ernesto Rocco|6160|c9/91/Desportivo_Brasil.png
EC São Bernardo|SAB|SP|111111|ffffff|12|s|São Bernardo do Campo|-23.69|-46.56|Baetão|6315|cb/b2/Esporte_Clube_São_Bernardo.svg
Francana|FRA|SP|0b6b34|ffffff|10|s|Franca|-20.54|-47.4|José Lancha Filho|10400|cd/d3/Associacao-atletica-francana.png
Itapirense|ITA|SP|d71920|ffffff|10|s|Itapira|-22.44|-46.82|Coronel Francisco Vieira|7000|c6/6c/Escudo_Oficial_da_Sociedade_Esportiva_Itapirense.svg
Marília|MAR|SP|1e57c9|ffffff|10|s|Marília|-22.21|-49.95|Abreuzão|19800|cc/cf/Marília_Atlético_Clube.svg
União Suzano|USU|SP|111111|ffffff|10|s|Suzano|-23.54|-46.31|||p9/91/União_Suzano_Atlético_Clube_logo.png
XV de Jaú|XJA|SP|0b6b34|f6c63a|10|s|Jaú|-22.3|-48.56|Zezinho Magalhães|12978|c3/33/XV_de_Jaú.svg
Jaboticabal|JAB|SP|111111|ffffff|10|s|Jaboticabal|-21.25|-48.32|Robert Todd Locke|7512|P9/99/JaboticabalA.gif
Guapira|GUA|SP|1e57c9|ffffff|10|s|São Paulo|-23.55|-46.63|Aníbal de Freitas|7000|Pe/e3/CCAA_Guapira.png
União Barbarense|UBA|SP|111111|ffffff|10|s|Santa Bárbara d'Oeste|-22.75|-47.41|Antônio Lins Ribeiro Guimarães||c7/7d/Uniao_Barbarense_FC.png
Paulista|PAU|SP|d71920|111111|10|s|Jundiaí|-23.19|-46.88|Jayme Cintra|13905|c5/50/Paulista_Futebol_Clube.svg
Osasco Audax|OAU|SP|d71920|ffffff|10|s|Osasco|-23.53|-46.79|José Liberatti|17430|cc/cd/Osasco_Audax.png
Matonense|MAT|SP|1e57c9|ffffff|10|s|Matão|-21.6|-48.37|Hudson Buck Ferreira||Pd/d7/SEMatonense.png
Colorado Caieiras|CCA|SP|d71920|ffffff|10|s|Caieiras|-23.36|-46.74|Municipal Carlos Ferracini||P6/6f/Escudo_do_Colorado_Caieiras.png
Araçatuba|ARA|SP|f6c63a|1e57c9|10|s|Araçatuba|-21.21|-50.43|Adhemar de Barros|11284|ce/e3/Associacao_esportiva_aracatuba_26.svg
Barretos|BAR|SP|0b6b34|d71920|10|s|Barretos|-20.56|-48.57|Antônio Gomes Martins|13007|c4/42/Barretos_EC.svg
Inter de Bebedouro|IBE|SP|d71920|ffffff|10|s|Bebedouro|-20.95|-48.48|Sócrates Stamato|15300|Pe/ef/Escudo_Inter_de_Bebedouro.png
Jabaquara|JAA|SP|d71920|ffffff|10|s|Santos|-23.93|-46.33|Espanha|8031|cc/cb/Jabaquara_Atlético_Clube.svg
Joseense|JOS|SP|1e57c9|ffffff|8|s|Jacareí|-23.3|-45.97|Du Cambusano|4090|c2/2b/JacareíFC.svg
Nacional-SP|NAC|SP|1e57c9|ffffff|8|v|São Paulo|-23.55|-46.63|Nicolau Alayon|10723|c8/82/Nacional_AC_-_SP_-_06.svg
Penapolense|PEN|SP|d71920|1e57c9|8|s|Penápolis|-21.42|-50.08|Tenente Carriço|8769|cb/bb/Clube_Atlético_Penapolense_logo.png
São-Carlense|SAO|SP|d71920|1e57c9|8|s|São Carlos|-22.02|-47.89|Luís Augusto de Oliveira||P4/4c/GDSãocarlense.png
Taquaritinga|TAQ|SP|d71920|111111|8|s|Taquaritinga|-21.41|-48.51|Taquarão|18805|c1/1e/Clube_Atlético_Taquaritinga_logo.svg
VOCEM|VOC|SP|7a1230|ffffff|8|s|Assis|-22.66|-50.41|Tonicão||pe/e4/Vocem.png
Ska Brasil|SBR|SP|f08a24|1e57c9|8|s|Santana de Parnaíba|-23.44|-46.92|Gabriel Marques da Silva|7200|pe/ed/SKA_Brasil_Logo.png
América-SP|AME|SP|d71920|ffffff|8|s|São José do Rio Preto|-20.82|-49.38|Benedito Teixeira||cc/c4/America_FC-SJ_(A1)_-_SP.svg
Tanabi|TAN|SP|0b6b34|ffffff|8|s|Tanabi|-20.63|-49.65|Municipal Alberto Victolo|8400|c9/99/Tanabi_Esporte_Clube.svg
ECUS|ECU|SP|111111|ffffff|8|s|Suzano|-23.54|-46.31|Francisco Marques Figueira|3445|cf/f4/ECUS_logo.svg
Guarulhos|GUR|SP|111111|ffffff|8|s|Guarulhos|-23.47|-46.53|Antônio Soares de Oliveira|6000|c0/08/Escudo_da_AD_Guarulhos.svg
Batatais|BAT|SP|d71920|ffffff|8|s|Batatais|-20.89|-47.59|Dr. Oswaldo Scatena|7500|c4/4a/Batatais_FC.png
Assisense|ASS|SP|1e57c9|ffffff|8|s|Assis|-22.66|-50.41|Antônio Viana Silva|8525|pb/b5/CAAssisense.jpg
Flamengo-SP|FLA|SP|d71920|111111|8|h|Guarulhos|-23.47|-46.53|Antônio Soares de Oliveira|6235|ce/e1/Associação_Atlética_Flamengo_(2021)_logo.png
Independente-SP|IND|SP|111111|ffffff|8|s|Limeira|-22.56|-47.4|Agostinho Prada|9483|p8/8e/Independente_limeira.png
Manthiqueira|MAN|SP|f08a24|111111|8|s|Guaratinguetá|-22.82|-45.23|||Pc/cf/AD_Manthiqueira.png
Mauá|MAU|SP|f6c63a|111111|6|s|Mauá|-23.67|-46.46|Pedro Benedetti|8567|p4/4f/Mauá_Futebol_Clube.png
Mauaense|MAA|SP|1e57c9|ffffff|6|s|Mauá|-23.67|-46.46|Pedro Benedetti|8567|p1/1f/GE_Mauaense.png
Olímpia|OLI|SP|1e57c9|ffffff|6|s|Olímpia|-20.74|-48.91|Maria Tereza Breda|15022|P0/04/OlímpiaFCSP.png
Santacruzense|SAN|SP|d71920|ffffff|6|s|Santa Cruz do Rio Pardo|-22.9|-49.63|Leônidas Camarinha|7500|c8/85/Associação_Esportiva_Santacruzense_logo.png
São Carlos|SCA|SP|111111|ffffff|6|s|São Carlos|-22.02|-47.89|Luís Augusto de Oliveira||pf/f8/SaoCarlosFC.png
Tupã|TUP|SP|d71920|111111|6|s|Tupã|-21.93|-50.51|Municipal Alonso Carvalho Braga|7000|cb/b5/Escudo_Novo_Tupã_FC.png
União Mogi|UMO|SP|d71920|ffffff|6|s|Mogi das Cruzes|-23.52|-46.19|Nogueirão|14383|pf/f2/UniaoMogi.png
Barcelona-SP|BAC|SP|1e57c9|7a1230|6|s|São Paulo|-23.55|-46.63|Capela|5000|P9/93/Barcelona_Esportivo_Capela.png
Atlético Mogi|AMO|SP|1e57c9|ffffff|6|v|Mogi das Cruzes|-23.52|-46.19|Nogueirão|14384|pf/f0/ClubeAtléticoMogi.png
Fernandópolis|FER|SP|1e2a5c|ffffff|6|s|Fernandópolis|-20.28|-50.25|Cláudio Rodante|5000|pb/b1/FernandópolisFC2019.png
Resende|RES|RJ|111111|ffffff|10|s|Resende|-22.47|-44.45|do Trabalhador|7500|c1/1d/Resende_FC_logo.png
America-RJ|AMR|RJ|d71920|ffffff|10|s|Mesquita|-22.78|-43.43|Giulite Coutinho|13544|c3/38/America_Football_Club_(Rio_de_Janeiro,_Brazil)_logo.svg
Serrano-RJ|SEA|RJ|1e57c9|ffffff|10|s|Petrópolis|-22.5|-43.18|Atílio Marotti|8500|c5/5d/Serranofc.png
Audax Rio|ARI|RJ|f08a24|ffffff|10|s|São João de Meriti|-22.8|-43.37|||p2/2a/Escudo_Audax_Rio_2017.png
Bonsucesso|BON|RJ|d71920|1e57c9|10|v|Rio de Janeiro|-22.91|-43.21|Leônidas da Silva|2390|c7/76/Bonsucesso_FC_-_Oficial.png
São Gonçalo-RJ|SGO|RJ|1e57c9|ffffff|10|s|São Gonçalo|-22.83|-43.05|Clube Esportivo Mauá||pe/e1/Escudo_do_S._Gonçalo_EC.png
Araruama|ARR|RJ|1e57c9|1e2a5c|10|s|Araruama|-22.87|-42.34|Rei Pelé||p0/0c/Araruama_FC.jpg
Olaria|OLA|RJ|111111|ffffff|10|v|Rio de Janeiro|-22.91|-43.21|Rua Bariri||pd/d4/Olaria_Atlético_Clube.svg
Cabofriense|CAB|RJ|0b6b34|ffffff|10|s|Cabo Frio|-22.88|-42.02|Alair Corrêa|4200|cf/f5/AD_Cabofriense_-_RJ.svg
Pérolas Negras|PNE|RJ|111111|ffffff|10|s|Piraí|-22.63|-43.9|||P5/55/AFPérolasNegras.png
Belford Roxo|BRO|RJ|1e57c9|ffffff|10|s|Belford Roxo|-22.76|-43.4|Marrentão|7000|P4/4d/Belford_Roxo_Futebol_Clube.png
Niteroiense|NIT|RJ|1e57c9|ffffff|9|s|Niterói|-22.88|-43.1|Concha Acústica||cc/cc/Niteroiense_Futebol_Clube_logo.png
Carapebus|CAR|RJ|1e2a5c|ffffff|9|s|Carapebus|-22.19|-41.66|de Cardoso Moreira||c4/4f/AA_Carapebus_(RJ)_-_Logo.png
Goytacaz|GOY|RJ|1e57c9|ffffff|9|v|Campos dos Goytacazes|-21.75|-41.32|Aryzão|5800|C9/92/Goytacaz_Futebol_Clube.png
Macaé|MAC|RJ|111111|ffffff|9|s|Macaé|-22.37|-41.79|Moacyrzão|15000|p0/04/Macaé_Esporte_FC.png
São Cristóvão|SCR|RJ|111111|ffffff|9|s|Rio de Janeiro|-22.91|-43.21|Ronaldo Nazário|1100|pd/d6/São_Cristóvão_de_Futebol_e_Regatas.jpg
Nova Cidade|NCI|RJ|d71920|ffffff|9|s|Nilópolis|-22.81|-43.41|Joaquim de Almeida Flores||p8/86/Nova_Cidade.png
Campo Grande-RJ|CGR|RJ|111111|ffffff|9|s|Rio de Janeiro|-22.91|-43.21|Ítalo Del Cima||cb/bb/Campo_Grande_AC_-_RJ.svg
Duque de Caxias|DCA|RJ|1e57c9|ffffff|9|s|Duque de Caxias|-22.79|-43.31|Marrentão||pe/e3/Duque_de_Caxias_Futebol_Clube.png
Petrópolis|PET|RJ|f6c63a|ffffff|9|s|Petrópolis|-22.5|-43.18|||p6/6f/Petrópolis_Futebol_Clube_logo.png
Serra Macaense|SMA|RJ|0b6b34|ffffff|9|s|Macaé|-22.37|-41.79|Moacyrzão|15000|Pa/ae/SerraMacaense.png
SE Belford Roxo|BER|RJ|d71920|1e57c9|9|s|Belford Roxo|-22.76|-43.4|Nélio Gomes||pc/ca/Escudo_do_Belford_Roxo.jpeg
Búzios|BUZ|RJ|d71920|ffffff|9|s|Cabo Frio|-22.88|-42.02|Correão||p5/52/Se_buzios-rj.gif
Paraty|PAR|RJ|1e57c9|f08a24|8|s|Paraty|-23.22|-44.71|Municipal Antônio Mário Pompeu Nardelli|1000|pf/fe/EscudoSEParaty.png
Paduano|PAD|RJ|1e57c9|ffffff|8|s|Santo Antônio de Pádua|-21.54|-42.18|Waldo Carneiro Xavier|3000|pf/fe/Paduano.png
Friburguense|FRI|RJ|1e57c9|ffffff|8|s|Nova Friburgo|-22.28|-42.53|Eduardo Guinle||p0/00/Friburguense.png
Cardoso Moreira|CMO|RJ|d71920|ffffff|8|s|Cardoso Moreira|-21.49|-41.62|Ferreirão|900|p5/5a/Cardoso_Moreira_Futebol_Clube.svg
Campos|CAM|RJ|111111|ffffff|8|s|Campos dos Goytacazes|-21.75|-41.32|Ary de Souza||p0/08/CamposAA.png
Santa Cruz-RJ|SAC|RJ|0b6b34|d71920|8|h|Rio de Janeiro|-22.91|-43.21|||p2/27/SantaCruzFCRJ.png
7 de Abril|7AB|RJ|f6c63a|ffffff|8|s|Rio de Janeiro|-22.91|-43.21|||pb/b1/7DeAbril.png
FC Rio de Janeiro|RJA|RJ|1e57c9|111111|8|s|Rio de Janeiro|-22.91|-43.21|||p6/69/FCRiodeJaneiro.png
Passo Fundo|PFU|RS|d71920|ffffff|11|s|Passo Fundo|-28.26|-52.41|Vermelhão da Serra|15000|c8/8a/Esporte_Clube_Passo_Fundo_logo.svg
Monsoon|MON|RS|111111|ffffff|11|s|Capão da Canoa|-29.76|-50.03|Passo D'Areia||c0/0e/Monsoon.png
Lajeadense|LAJ|RS|1e57c9|8ec9f2|10|s|Lajeado|-29.47|-51.96|Alviazul|8000|c6/6e/CE_Lejaedense_(RS).svg
Gramadense|GRA|RS|1e2a5c|ffffff|10|s|Gramado|-29.38|-50.87|Arena Gramadense|1500|ce/e4/CEGramadense.svg
Aimoré|AIM|RS|1e57c9|ffffff|10|s|São Leopoldo|-29.76|-51.15|João Corrêa da Silveira|10000|Pc/c8/CEAimoré.png
Apafut|APA|RS|1e57c9|ffffff|10|s|Caxias do Sul|-29.17|-51.18|Complexo Esportivo do SESI Caxias do Sul||p2/27/EscudoApafut.png
Bagé|BAG|RS|f6c63a|111111|10|s|Bagé|-31.33|-54.11|Pedra Moura||c6/6e/GE_Bage.svg
Brasil de Farroupilha|BFA|RS|d71920|0b6b34|10|s|Farroupilha|-29.23|-51.35|Castanheiras|3500|p4/49/Sociedade_Esportiva_Recreativa_e_Cultural_Brasil_escudo.png
Esportivo-RS|ESP|RS|1e57c9|ffffff|10|s|Bento Gonçalves|-29.17|-51.52|Montanha dos Vinhedos|12859|c3/36/Clube_Esportivo_Bento_Gonçalves_logo.svg
Gaúcho|GAU|RS|0b6b34|ffffff|10|s|Passo Fundo|-28.26|-52.41|Arena Be8|3338|c8/81/SC_Gaúcho.png
Glória|GLO|RS|8ec9f2|ffffff|10|s|Vacaria|-28.51|-50.93|Altos da Glória|8000|c6/60/Gloria-logo.png
Guarani-VA|GUN|RS|111111|d71920|10|s|Venâncio Aires|-29.61|-52.19|Edmundo Feix|4000|P3/3e/Guarani-VA.png
Santa Cruz-RS|SCZ|RS|111111|ffffff|9|h|Santa Cruz do Sul|-29.72|-52.43|dos Plátanos|2490|p6/69/FC-Santa-CruzRS.png
União Frederiquense|UFR|RS|d71920|ffffff|9|s|Frederico Westphalen|-27.36|-53.39|Arena União|3000|pe/ec/União_Frederiquense_de_Futebol.png
Veranópolis|VER|RS|111111|ffffff|9|s|Veranópolis|-28.94|-51.55|Antônio David Farina|5000|p4/40/Safe_image.png
São Borja|SBO|RS|d71920|1e57c9|9|s|São Borja|-28.66|-56.0|Vicentão|8000|p2/22/Esporte_Clube_São_Borja.png
Elite|ELI|RS|d71920|111111|9|s|Santo Ângelo|-28.3|-54.26|Carlos Wilson Schröeder|4000|Pa/a8/EliteCD.png
Nova Prata|NPR|RS|d71920|0b6b34|9|s|Nova Prata|-28.78|-51.61|Mario Cini|3000|Pf/fb/ANovaPrata.png
Novo Horizonte-RS|NHO|RS|0b6b34|f6c63a|9|s|Esteio|-29.86|-51.18|||Pb/be/NovoHorizonteEsteio.png
São Paulo-RS|SPA|RS|0b6b34|ffffff|9|h|Rio Grande|-32.03|-52.1|Aldo Dapuzzo|7800|c8/8a/Sport_Club_São_Paulo.svg
Rio Grande|RGR|RS|0b6b34|d71920|9|s|Rio Grande|-32.03|-52.1|Arthur Lawson|4661|cc/c1/S.C._Rio_Grande.png
Riograndense-RG|RIO|RS|d71920|ffffff|9|s|Rio Grande|-32.03|-52.1|Torquato Pontes|15000|c7/70/Football_Club_Riograndense.svg
São Gabriel-RS|SGA|RS|111111|ffffff|9|s|São Gabriel|-30.34|-54.32|Sílvio de Faria Corrêa|8500|pa/a0/ECSãoGabriel.png
Real-RS|REA|RS|f6c63a|1e2a5c|9|s|Tramandaí|-29.98|-50.13|||p9/9f/RealSCCapãoDaCanoa.png
Cruzeiro-RS|CRU|RS|1e57c9|ffffff|8|s|Cachoeirinha|-29.95|-51.09|Arena Cruzeiro|16000|c8/8f/Esporte_Clube_Cruzeiro_(Porto_Alegre)_logo.png
Farroupilha|FAR|RS|d71920|0b6b34|8|s|Pelotas|-31.77|-52.34|||cb/bb/Grêmio_Atlético_Farroupilha.png
Cachoeira|CAC|RS|d71920|ffffff|8|s|Cachoeira do Sul|-30.04|-52.9|Joaquim Vidal|5000|pa/a7/CachoeiraFC.png
Marau|MRA|RS|0b6b34|d71920|8|s|Marau|-28.45|-52.2|Carlos Renato Bebber|2000|Pc/cb/Marau-RS.png
Foz do Iguaçu|FIG|PR|1e57c9|ffffff|11|s|Foz do Iguaçu|-25.54|-54.59|do ABC|6969|pc/c2/FOZ-FC-2014-229x300_(1).png
Paranavaí|PAA|PR|d71920|ffffff|11|s|Paranavaí|-23.07|-52.47|Dr. Waldemiro Wagner|17147|c5/58/ACParanavaí.svg
Andraus|AND|PR|8ec9f2|1e57c9|10|s|Campo Largo|-25.46|-49.53|Atílio Gionédis|2000|c1/1c/Clube_Andraus_Brasil_Ltda_(2019).png
Galo Maringá|GMA|PR|1e57c9|ffffff|10|s|Maringá|-23.43|-51.94|||p2/20/Galo_ADAP.png
PSTC|PST|PR|111111|ffffff|10|s|Alvorada do Sul|-22.78|-51.23|Álvaro Alves|1018|pf/f9/Paraná_Soccer_Technical_Center.png
Batel|BAE|PR|111111|ffffff|10|s|Guarapuava|-25.39|-51.46|Waldomiro Gelinski|2300|p9/98/Escudo_Batel_Guarapuava.png
Prudentópolis|PRU|PR|1e57c9|0b6b34|10|s|Prudentópolis|-25.21|-50.98|Newton Agibert|3090|Pe/ec/PrudentopolisFC.png
Araucária|ARU|PR|f6c63a|111111|10|s|Paranaguá|-25.52|-48.51|Gigante do Itiberê||p9/92/AraucáriaEC.png
Toledo|TOL|PR|1e57c9|7a1230|10|s|Toledo|-24.71|-53.74|14 de Dezembro|7260|cd/de/ToledoEC2026.png
Laranja Mecânica|LME|PR|f08a24|ffffff|10|s|Arapongas|-23.42|-51.42|dos Pássaros|10440|pd/dd/EC_Laranja.png
Nacional-PR|NAI|PR|1e57c9|ffffff|10|v|Rolândia|-23.31|-51.37|Municipal José Carlos Galbier|4000|c5/58/NACNacionalCampoMourao.png
Patriotas-PR|PAT|PR|f6c63a|111111|10|s|Campo Largo|-25.46|-49.53|||c8/80/PatriotasFC.png
Iguaçu|IGU|PR|f6c63a|1e57c9|10|s|União da Vitória|-26.23|-51.09|Municipal Antiocho Pereira|4087|c3/31/AA_Iguaçu_logo.png
Apucarana Sports|ASP|PR|111111|ffffff|9|s|Apucarana|-23.55|-51.46|Olímpio Barreto||P8/89/ApucaranaSports.png
Grêmio Maringá|GRM|PR|111111|ffffff|9|v|Maringá|-23.43|-51.94|Willie Davids||cd/d1/Grêmio_de_Esportes_Maringá.png
Betim|BET|MG|1e2a5c|ffffff|11|s|Betim|-19.97|-44.2|Jurandir Elias|2000|P4/48/Logo_Betim_Futebol.png
Democrata-SL|DEM|MG|d71920|ffffff|11|s|Sete Lagoas|-19.47|-44.25|Arena do Jacaré||c7/77/Democrata_de_Sete_Lagoas.svg
Minas do Sul|MSU|MG|0b6b34|d9b13b|11|s|Varginha|-21.55|-45.43|Melão|15471|p9/94/Logo_Itabirito.png
Aymorés|AYM|MG|1e57c9|ffffff|10|s|Ubá|-21.12|-42.94|Paulo Paschoalino|2800|cd/d8/Sport_Club_Aymorés_logo.png
Varginha|VAR|MG|111111|ffffff|10|s|Varginha|-21.55|-45.43|Melão|15471|c5/59/Varginha_Esporte_Clube_(Escudo_2021).png
Mamoré|MAM|MG|0b6b34|ffffff|10|s|Patos de Minas|-18.59|-46.51|Bernardo Queiroz|10252|pd/d6/ECMamore.png
Patrocinense|PAO|MG|7a1230|ffffff|10|s|Patrocínio|-18.94|-46.99|Pedro Alves|10250|C3/39/Patrocinense.png
Uberaba|UBE|MG|d71920|ffffff|10|s|Uberaba|-19.75|-47.93|Uberabão|15306|pa/a7/Uberaba_SC.png
Guarani-MG|GUI|MG|d71920|ffffff|10|s|Divinópolis|-20.14|-44.88|Farião|4181|ca/ac/Escudoguaranimg.png
Valeriodoce|VAL|MG|d71920|ffffff|10|s|Itabira|-19.62|-43.23|Israel Pinheiro|5000|p5/57/ValeriodoceEC.png
Atlético Três Corações|ATC|MG|d71920|ffffff|10|v|Três Corações|-21.69|-45.26|Walter Antunes|3500|P2/23/AtléticoCTC.png
Tupynambás|TUY|MG|d71920|ffffff|9|s|Juiz de Fora|-21.75|-43.35|José Paiz Soares|2000|p5/5c/TupynambasFC2023.png
Villa Real-MG|VRE|MG|111111|ffffff|9|s|Machado|-21.68|-45.92|||pe/e3/EscudoVillaReal.png
Inter de Minas|IMI|MG|0b6b34|111111|9|s|Itaúna|-20.07|-44.58|||pf/fd/ADInterDeMinas2019.png
Novo Esporte|NES|MG|0b6b34|ffffff|9|s|Itabirinha|-18.57|-41.23|Municipal Dr. Adilson Machado de Farias||p5/5e/Novo_Esporte_Ipatinga.png
Nacional de Muriaé|NMU|MG|d71920|111111|9|v|Muriaé|-21.13|-42.37|Soares de Azevedo|13971|p7/7a/Nacional_de_Muriaé.svg
Santarritense|SAT|MG|1e57c9|ffffff|9|s|Santa Rita do Sapucaí|-22.25|-45.7|Coronel Erasmo Cabral|3500|p0/01/SantarritenseFC.png
Araxá|ARX|MG|111111|ffffff|9|s|Araxá|-19.59|-46.94|Fausto Alvim|4500|c7/7e/Araxa_EC_-_MG.svg
Siderúrgica|SID|MG|1e57c9|ffffff|9|s|Sabará|-19.89|-43.81|Praia do Ó|1000|P5/56/ECSiderúrgica2021.png
Coimbra|COI|MG|f08a24|ffffff|9|s|Contagem|-19.93|-44.05|Indepedência||p2/2f/Coimbra_Sports.png
Boa Esporte|BES|MG|d71920|ffffff|9|s|Ituiutaba|-18.97|-49.47|||cb/ba/Boa_EC_-_MG.svg
Juventus Minasnovense|JMI|MG|d71920|ffffff|9|s|Minas Novas|-17.22|-42.59|Municipal Dr. Pedro Anísio Maia|8000|cf/f0/JuventusMinasNovas.png
Nacional de Uberaba|NUB|MG|111111|ffffff|9|v|Uberaba|-19.75|-47.93|Juscelino Kubitschek|5000|c7/7e/Escudo_Nacional_Uberaba.png
Passos|PAS|MG|d71920|ffffff|8|s|Passos|-20.72|-46.61|Starling Soares|12000|p7/70/PassosFC.png
Serranense|SEN|MG|111111|f6c63a|8|s|Nova Serrana|-19.88|-44.98|Arena do Calçado|10000|p3/30/CASerranense.png
Tupi|TUI|MG|111111|ffffff|8|v|Juiz de Fora|-21.75|-43.35|Dr. Francisco de Salles Oliveira|1150|p3/3e/Tupi_Football_Club.png
União Luziense|ULU|MG|111111|d71920|8|s|Santa Luzia|-19.77|-43.85|||Pf/fd/UniaoLuziense.png
Formiga|FOR|MG|1e57c9|ffffff|8|s|Formiga|-20.46|-45.43|Juca Pedro|2500|ce/eb/Formiga_EC_-_MG.svg
Guaxupé|GUX|MG|0b6b34|ffffff|8|s|Guaxupé|-21.3|-46.71|Municipal Carlos Costa Monteiro|5000|ce/ee/Esportiva_Guaxupé.png
Montes Claros|MCL|MG|111111|8ec9f2|8|s|Montes Claros|-16.73|-43.86|José Maria de Melo|5000|cf/fa/ESCUDO_MCEC.png
Araguari|ARG|MG|d71920|1e57c9|8|s|Araguari|-18.65|-48.19|Vasconcelos Montes||P3/3a/Araguari_AC.png
Social|SOC|MG|111111|ffffff|8|s|Coronel Fabriciano|-19.52|-42.63|Louis Ensch|2290|p8/83/Social_logo.gif
Poços de Caldas|PCA|MG|f08a24|ffffff|8|s|Poços de Caldas|-21.79|-46.56|Dr. Ronaldo Junqueira|7600|p3/30/Poços_de_Caldas_FC.png
Contagem|CON|MG|0b6b34|1e57c9|8|s|Contagem|-19.93|-44.05|Campo do Frigoarnaldo|5000|P3/34/ContagemEC.png
América de Teófilo Otoni|ATO|MG|d71920|ffffff|8|s|Teófilo Otoni|-17.86|-41.51|Nassri Mattar|3970|ca/aa/America_FC_(TO-MG).svg
Santa Catarina|SAA|SC|f08a24|111111|11|s|Rio do Sul|-27.21|-49.64|Alfredo João Krieck|4000|p3/3e/Santa_Catarina_Clube_logo.png
Camboriú|CAO|SC|111111|ffffff|11|s|Camboriú|-27.02|-48.65|Robertão|3500|p1/17/Escudo_do_Camboriú_FC_(2022).png
Carlos Renaux|CRE|SC|1e57c9|d71920|10|s|Brusque|-27.1|-48.92|Augusto Bauer|6000|pf/f1/CACarlos_Renaux.png
Nação|NAA|SC|f6c63a|ffffff|10|s|Araquari|-26.37|-48.72|Arena Joinville|22400|C0/0a/Naçãoaraquari.png
Metropolitano|MET|SC|0b6b34|ffffff|10|s|Blumenau|-26.92|-49.07|Monumental do Sesi|3624|c3/3e/CA_Metropolitano_Escudo.png
Caravaggio|CAV|SC|1e57c9|ffffff|10|s|Nova Veneza|-28.64|-49.5|da Montanha|1000|p5/54/Escudo_Caravaggio_2024.png
Blumenau|BLU|SC|0b6b34|7a1230|10|s|Blumenau|-26.92|-49.07|Monumental do SESI||c7/77/EscudoBlumenauEC.svg
Atlético Tubarão|ATU|SC|111111|1e57c9|10|v|Tubarão|-28.47|-49.01|Domingos Silveira Gonzales|1706|pb/bb/Atlético_Tubarão-SC.png
Juventus-SC|JUV|SC|7a1230|111111|10|s|Jaraguá do Sul|-26.49|-49.07|João Marcatto|6000|p2/28/Juventus_de_Jaraguá-SC.png
Caçador|CAD|SC|1e2a5c|ffffff|10|s|Caçador|-26.77|-51.02|Salézio Kindermann|6500|p1/1a/CACCaçadorense.png
Pedra Branca|PBR|SC|1e2a5c|ffffff|10|s|Palhoça|-27.64|-48.67|Renato Silveira|2081|p8/8a/Escudo_Pedra_Branca_EC.png
Próspera|PRO|SC|d71920|ffffff|10|s|Criciúma|-28.68|-49.37|Mário Balsini|4900|p9/9f/ECPróspera.png
Canoinhas|CAN|SC|111111|ffffff|10|s|Canoinhas|-26.18|-50.39|Ditão|3000|p7/73/Canoinhas_Atlético_Clube_(2006)_logo.png
Inter de Lages|ILA|SC|1e57c9|ffffff|10|s|Lages|-27.82|-50.33|Vidal Ramos Júnior|9600|cd/d7/Inter-de-lages-escudo.png
Jaraguá|JAR|SC|111111|ffffff|9|s|Jaraguá do Sul|-26.49|-49.07|Botafogo||pb/b6/SCJaraguáSC.png
Guarani de Palhoça|GPA|SC|1e2a5c|ffffff|9|s|Palhoça|-27.64|-48.67|Renato Silveira|2081|pa/aa/GuaraniPalhoca.png
Imbituba|IMB|SC|1e57c9|d71920|9|s|Imbituba|-28.24|-48.67|Emília Mendes Rodrigues|5000|pf/f2/Imbituba_FC.png
Fluminense-SC|FLU|SC|7a1230|ffffff|9|v|Joinville|-26.3|-48.85|Caldeirão do Itaum||Pb/be/Fluminensedejoinville.png
CRAC|CRA|GO|1e57c9|ffffff|11|s|Catalão|-18.17|-47.94|Genervino da Fonseca|9000|cd/d2/Escudo_do_Clube_Recreativo_e_Atlético_Catalano_(CRAC).svg
Jataiense|JAT|GO|0b6b34|ffffff|11|s|Jataí|-17.88|-51.71|Municipal Jerônimo Ferreira Fraga|17000|cc/c9/Associação_Esportiva_Jataiense_2025(1).png
Goianésia|GOI|GO|1e57c9|ffffff|11|s|Goianésia|-15.32|-49.12|Valedir José de Oliveira|6000|c2/23/Escudo_Goianésia_EC.png
Rio Verde-GO|RVE|GO|0b6b34|ffffff|11|s|Rio Verde|-17.8|-50.93|Mozart Veloso do Carmo|9000|cc/c6/ESPORTE_CLUBE_RIO_VERDE.png
Inhumas|INH|GO|7a1230|ffffff|10|s|Inhumas|-16.36|-49.5|Toca da Pantera|4380|pd/da/InhumasEC.png
Centro Oeste|COE|GO|1e57c9|ffffff|10|s|Senador Canedo|-16.71|-49.09|Jaime Guerra|4000|pc/c2/Centro_Oeste_FC.png
Morrinhos|MOR|GO|111111|ffffff|10|s|Morrinhos|-17.73|-49.1|Centro Esportivo João Vilela|5040|cd/da/Morrinhos_FC.svg
Iporá|IPO|GO|f6c63a|1e57c9|10|s|Iporá|-16.44|-51.12|Ferreirão|6520|pb/b6/IporaEC.png
Grêmio Anápolis|GAN|GO|111111|ffffff|10|v|Anápolis|-16.33|-48.95|Jonas Duarte|21170|p5/50/Grêmio_Anápolis.png
ASEEV|ASE|GO|111111|ffffff|10|s|Guapó|-16.83|-49.53|Valdir Cândido de Queiroz||pc/cb/ASSEEV.png
Novo Horizonte-GO|NOH|GO|111111|ffffff|10|s|Ipameri|-17.72|-48.16|Durval Ferreira Franco|3100|p6/65/NovoHorizonteFC.png
Santa Helena|SHE|GO|111111|ffffff|10|s|Santa Helena de Goiás|-17.81|-50.6|Pedro Romualdo Cabral|7500|c9/93/Logo_SHEC.png
Mineiros|MIN|GO|1e57c9|ffffff|10|s|Mineiros|-17.57|-52.55|Odilon Flores|7000|pe/e4/MineirosEC.png
Bom Jesus|BJE|GO|0b6b34|ffffff|10|s|Bom Jesus de Goiás|-18.21|-49.74|Gilmar Alves Oliveira||p5/5b/BomJesusEC_(2023).png
Cerrado|CER|GO|f08a24|ffffff|10|s|Aparecida de Goiânia|-16.82|-49.24|Annibal de Toledo|4800|p8/85/Cerrado_Esporte_Clube.png
Umuarama|UMU|GO|7a1230|ffffff|9|s|Iporá|-16.44|-51.12|Francisco José Ferreira|6520|pa/a3/UmuaramaEC.gif
Pires do Rio|PRI|GO|111111|ffffff|9|s|Pires do Rio|-17.3|-48.28|Edson Monteiro de Godoy|5000|pc/c3/PiresDoRio.png
Bela Vista-GO|BVI|GO|1e57c9|ffffff|9|s|Senador Canedo|-16.71|-49.09|||p3/3b/Canedo_FC_Goiás.png
Guanabara City|GCI|GO|111111|ffffff|9|s|Goiânia|-16.68|-49.26|Olímpico|13500|p7/7b/Guanambara_City.png
América-GO|AMI|GO|d71920|ffffff|9|s|Morrinhos|-17.73|-49.1|João Vilela|5040|c1/16/America_FC_(GO).svg
Ceres-GO|CEE|GO|111111|ffffff|9|s|Ceres|-15.31|-49.6|Centro Olímpico|25000|p6/64/CeresEC.png
Itumbiara|ITU|GO|d71920|1e57c9|9|s|Itumbiara|-18.42|-49.22|Presidente Juscelino Kubitschek de Oliveira|38000|pe/e7/ItumbiaraEC.png
Aparecida|APR|GO|111111|ffffff|9|s|Aparecida de Goiânia|-16.82|-49.24|Anníbal Batista de Toledo|5000|P0/03/AparecidaEC.png
Trindade|TRI|GO|1e57c9|ffffff|9|s|Trindade|-16.65|-49.49|Abrão Manoel da Costa|4000|p0/05/TrindadeAtléticoClube.png
Jaraguá-GO|JAG|GO|111111|ffffff|9|s|Jaraguá|-15.76|-49.33|Amintas de Freitas|6000|c7/7c/Jaraguá_EC_1-01.png
Cristalina|CRI|GO|d71920|ffffff|9|s|Cristalina|-16.77|-47.61|Municipal Salvador Amado|5000|pd/dc/CRISTALINA_ATLETICO_CLUBE.jpg.png
Raça|RAC|GO|111111|d71920|9|s|Goiânia|-16.68|-49.26|Arena do Touro||pc/c2/RacaSB.png
Izabelense|IZA|PA|d71920|ffffff|11|s|Santa Izabel do Pará|-1.3|-48.16|Edilson Abreu|3400|p1/1d/ACIzabelense.png
Santa Rosa|SRO|PA|111111|ffffff|11|s|Belém|-1.46|-48.5|Abelardo Conduru|3500|p1/19/SantaRosaEC.png
São Raimundo-PA|SRA|PA|111111|ffffff|11|s|Santarém|-2.44|-54.71|Panterão|8500|p2/29/SaoRaimundoPA.png
Amazônia Independente|AIN|PA|111111|0b6b34|11|s|Belterra|-2.64|-54.94|Dedé Cão|5000|p7/72/Escudo_AIFC.png
Independente-PA|INE|PA|0b6b34|ffffff|10|s|Tucuruí|-3.77|-49.67|Navegantão|8200|p0/0c/Escudo_do_Independente_de_Tucuruí.png
Tapajós|TAP|PA|0b6b34|ffffff|10|s|Santarém|-2.44|-54.71|Colosso do Tapajós|8000|p6/6f/TapajosFC.png
Canaã-PA|CNA|PA|0b6b34|ffffff|10|s|Canaã dos Carajás|-6.5|-49.88|Municipal Benezão|3000|pe/e9/EscudoCanaaPA.png
Itupiranga|ITP|PA|d71920|ffffff|10|s|Itupiranga|-5.13|-49.33|Jaime Sena Pimentel|1000|p0/04/SCItupiranga.png
São Francisco-PA|SFR|PA|1e57c9|ffffff|10|s|Santarém|-2.44|-54.71|Colosso do Tapajós|8500|Pb/b8/São_Francisco_Futebol_Clube_Santarém_Pará.png
Caeté|CAE|PA|0b6b34|ffffff|10|s|Bragança|-1.06|-46.77|Diogão|5000|P9/95/SECaeté.png
ESMAC|ESM|PA|f6c63a|ffffff|10|s|Ananindeua|-1.37|-48.37|||p3/34/Escudo_do_ESMAC.png
União Paraense|UPA|PA|1e2a5c|1e57c9|10|s|Benevides|-1.36|-48.24|||pb/b2/UniãoParaensefc.png
Pinheirense|PIN|PA|111111|ffffff|10|s|Belém|-1.46|-48.5|Abelardo Conduru||c0/0d/Escudo_do_pinheirense.png
Paragominas|PAG|PA|0b6b34|ffffff|10|s|Paragominas|-3.0|-47.35|Arena Verde|15000|pd/de/Paragominas_Futebol_Clube.png
Carajás|CAJ|PA|f08a24|ffffff|10|s|Parauapebas|-6.07|-49.9|Rosenão|5000|cf/f3/CarajasECpa.png
Abaeté|ABA|PA|1e57c9|d71920|10|s|Abaetetuba|-1.72|-48.88|Humberto Parente|3100|p3/38/AbaeteFC.png
Atlético-PA|ATL|PA|111111|ffffff|9|v|Parauapebas|-6.07|-49.9|Rosenão|10000|P3/39/Clube_Atlético_Paraense.png
Santos-PA|SAS|PA|111111|ffffff|9|s|Castanhal|-1.3|-47.92|Complexo Esportivo do Japiim|700|P6/65/SantosDoPará.png
Parauapebas|PAP|PA|0b6b34|ffffff|9|s|Parauapebas|-6.07|-49.9|Rosenão|10000|c7/76/Escudo_Parauapebas_FC.png
Altamira|ALT|PA|111111|0b6b34|9|s|Altamira|-3.2|-52.21|Bandeirão|2000|pd/de/Escudo_Altamira.png
Gavião|GAV|PA|111111|ffffff|9|s|Marabá|-5.37|-49.12|Zinho de Oliveira|4000|P7/7f/Gavião_Kyikatejê_Futebol_Clube.png
Paraense|PAE|PA|d71920|1e2a5c|9|s|Marituba|-1.35|-48.34|||p7/7a/Paraense_Sport_Club.png
Pedreira|PED|PA|1e57c9|ffffff|9|s|Belém|-1.46|-48.5|São Sebastião|3500|P4/42/PedreiraEsporteClube.png
Sport Belém|SPB|PA|111111|ffffff|9|s|Belém|-1.46|-48.5|Mangueirão|45007|p1/11/SCBelem.png
Tiradentes-PA|TIR|PA|f6c63a|1e57c9|9|s|Vigia|-0.86|-48.14|Agostinho Luzeiro Silva||c3/31/Escudo_AATiradentes.svg
Vênus|VEN|PA|1e57c9|ffffff|9|s|Abaetetuba|-1.72|-48.88|Humberto Parente||p2/2f/VenusAC.png
Galícia|GAL|BA|1e57c9|ffffff|11|s|Salvador|-12.98|-38.49|Arena Parque Santiago|8000|cb/bb/Galícia_Esporte_Clube_logo.svg
Fluminense de Feira|FFE|BA|7a1230|0b6b34|11|v|Feira de Santana|-12.27|-38.97|Joia da Princesa|16274|cb/b0/Fluminense-de-feira.png
SSA|SSA|BA|f08a24|ffffff|11|s|Salvador|-12.98|-38.49|Pituaçu|32157|ce/e8/SSAFC.png
Jacobina|JAC|BA|1e57c9|1e2a5c|10|s|Jacobina|-11.18|-40.52|José Rocha|6000|p5/59/JacobinaEC.gif
Colo Colo-BA|CCO|BA|f6c63a|ffffff|10|s|Ilhéus|-14.79|-39.05|Mário Pessoa|10000|p8/85/ColoColoFR2020.png
Itabuna|ITB|BA|1e57c9|ffffff|10|s|Itabuna|-14.79|-39.28|Fernando Gomes Oliveira|15200|c6/6d/ItabunaECBA.png
Doce Mel|DME|BA|1e57c9|d71920|10|s|Jequié|-13.86|-40.08|Waldomirão||pa/a7/Doce_Mel_Esporte_Clube.png
Jacobinense|JAO|BA|1e57c9|d9b13b|10|s|Jacobina|-11.18|-40.52|José Rocha|6000|p5/5a/JacobinenseEC.png
Grapiúna|GRP|BA|f6c63a|111111|10|s|Itabuna|-14.79|-39.28|Fernando Gomes Oliveira|14000|p4/43/GrapiúnaAC.png
Leônico|LEO|BA|111111|ffffff|10|s|Simões Filho|-12.78|-38.4|Edgard Santos|30000|c6/66/ADLeônico.png
Redenção|RED|BA|111111|ffffff|10|s|Salvador|-12.98|-38.49|Pituaçu|32000|Pc/c5/RedençãoFC.png
Camaçari|CAI|BA|1e57c9|ffffff|10|s|Camaçari|-12.7|-38.32|Fernando Lopes Ferreira|7000|p1/1d/Escudo_do_Camaça.png
Vitória da Conquista|VCO|BA|0b6b34|ffffff|10|h|Vitória da Conquista|-14.87|-40.84|Lomanto Júnior|13000|p5/5b/ECPPVitoriaDaConquista.png
Feira Forte|FFO|BA|d71920|ffffff|9|s|Feira de Santana|-12.27|-38.97|Arena Cajueiro|7000|c1/1b/Feira_Forte_Club.svg
Barreiras|BAI|BA|0b6b34|ffffff|9|s|Barreiras|-12.15|-44.99|Municipal Geraldo Pereira|4288|cf/f3/Escudo_do_Barreiras_FC.png
Portela Teixeira de Freitas|PTF|BA|d71920|111111|9|s|Teixeira de Freitas|-17.54|-39.74|Tomatão|2493|p1/10/AAPortelaTF.png
Ypiranga-BA|YPI|BA|f6c63a|111111|9|s|Salvador|-12.98|-38.49|Vila Canária|5000|cb/ba/EC_YpirangaBA.png
Canaã|CAN|BA|1e57c9|ffffff|9|s|Fercal|-15.6|-47.87|Municipal de Planaltina|8000|pe/ed/EscudoCanaãEC.png
Feirense-BA|FEI|BA|d71920|0b6b34|9|s|Feira de Santana|-12.27|-38.97|Jóia da Princesa|10000|p2/2a/EscudoFeirense.png
Tirol-CE|TIO|CE|111111|ffffff|11|s|Fortaleza|-3.73|-38.53|||pf/f6/Logo_Grêmio_Pague_Menos.png
Quixadá|QUI|CE|1e57c9|0b6b34|11|s|Quixadá|-4.97|-39.02|Abilhão||pd/d8/Quixada_logo.png
Maranguape|MAG|CE|0b6b34|ffffff|10|s|Maranguape|-3.89|-38.69|Moraisão|5000|c5/52/MARANGUAPE_FC_2027.png
Itapipoca|ITI|CE|f6c63a|ffffff|10|s|Itapipoca|-3.49|-39.58|Perilo Teixeira||ca/a1/Brasão_Itapipoca_2026.png
Guarany de Sobral|GSO|CE|d71920|ffffff|10|s|Sobral|-3.69|-40.34|do Junco||pb/b8/Escudo_do_Guarany_Sporting_Club.png
Guarani-CE|GAR|CE|d71920|111111|10|s|Juazeiro do Norte|-7.21|-39.31|||pe/ee/Escudo_do_Guarani_de_Juazeiro.png
Caucaia|CAU|CE|111111|ffffff|10|s|Caucaia|-3.73|-38.66|Raimundão|4000|pf/fb/CaucaiaEC2019.png
Cariri|CRR|CE|1e57c9|111111|10|s|Juazeiro do Norte|-7.21|-39.31|||ca/a7/Cariri_Football_Club_logo.png
Crateús|CRT|CE|111111|ffffff|10|s|Crateús|-5.18|-40.68|Municipal Juvenal Melo|6000|pf/f2/Crateús_EC.png
Barbalha|BAB|CE|1e57c9|d71920|10|s|Barbalha|-7.3|-39.3|Lírio Callou|5000|P3/33/BarbalhaFC2021.png
Acopiara|ACO|CE|111111|ffffff|10|s|Acopiara|-6.09|-39.45|||pa/ae/FCAcopiara.png
Vila Real-CE|VIR|CE|d71920|ffffff|10|s|Sobral|-3.69|-40.34|||cd/d4/VILA_REAL_FUTEBOL_CLUBE_(SOBRAL).png
Tiradentes-CE|TIA|CE|1e57c9|d71920|10|s|Fortaleza|-3.73|-38.53|Toca do Tigre||p5/52/AETiradentes.png
Limoeiro|LIM|CE|111111|ffffff|9|s|Limoeiro do Norte|-5.15|-38.1|Bandeirão|5000|pf/fb/Limoeiro_FC.png
Calouros do Ar|CAL|CE|0b6b34|7a1230|9|s|Fortaleza|-3.73|-38.53|Valdir Bezerra|3000|pf/ff/Calouros_do_Ar.png
Pacajus|PAC|CE|f6c63a|0b6b34|9|s|Pacajus|-4.17|-38.46|João Ronaldo||pc/c0/PacajusEC.png
Itarema|ITR|CE|1e57c9|ffffff|9|s|Itarema|-2.92|-39.91|Municipal de Itarema|4000|Pe/e2/ItaremaEC.png
São Benedito|SAE|CE|111111|ffffff|9|s|São Benedito|-4.05|-40.87|Tarcisão|5000|P5/5c/Sao_benedito_logo.png
Nova Russas|NRU|CE|111111|ffffff|9|s|Nova Russas|-4.7|-40.57|José do Santos Neto|2500|C5/50/A._Nova_Russas_EC.png
Uruburetama|URU|CE|f6c63a|1e57c9|9|s|Uruburetama|-3.62|-39.51|Antonio de Paula Sales|3000|pa/a5/Uruburetama_FC.png
Crato|CRO|CE|1e57c9|ffffff|9|s|Crato|-7.23|-39.41|Mirandão|10000|pa/a0/CratoEC.png
Pacatuba|PAB|CE|1e57c9|ffffff|9|s|Pacatuba|-3.98|-38.62|Alberto Oliveira Sobrinho|3000|p5/59/Pacatuba_Futebol_Clube.png
Tianguá|TIN|CE|0b6b34|f6c63a|9|s|Tianguá|-3.73|-40.99|Tancredão|2000|pa/ab/TianguaEC.png
Arsenal-CE|ARS|CE|1e57c9|ffffff|9|s|Morada Nova|-5.11|-38.37|Domingão|10500|pc/cc/Escudo_do_Arsenal_do_Ceará.png
Itapajé|ITJ|CE|1e57c9|d71920|9|s|Itapajé|-3.69|-39.59|Vieirão|2000|P7/72/Itapajé_Futebol_Clube.png
Paracuru|PRA|CE|0b6b34|1e2a5c|8|s|Paracuru|-3.41|-39.03|Ribeirão|3000|P5/53/ParacuruAC.png
Eusébio|EUS|CE|f6c63a|0b6b34|8|s|Eusébio|-3.89|-38.45|||P6/62/Eúsebio_EC.png
Maguary-PE|MAY|PE|1e57c9|ffffff|11|s|Bonito|-8.47|-35.73|Arthur Tavares de Melo|4000|p1/10/AA_Maguari.jpg
Jaguar|JAU|PE|1e2a5c|ffffff|11|s|Jaboatão dos Guararapes|-8.11|-35.02|Gileno de Carli|5459|e8/8a/Associação_Desportiva_Jaboatão_dos_Guararapes.png
Vitória-PE|VIT|PE|d71920|1e57c9|11|h|Vitória de Santo Antão|-8.13|-35.31|||p1/1e/AADVitoriaT.png
Petrolina|PER|PE|d71920|f6c63a|10|s|Petrolina|-9.39|-40.51|Paulo Coelho|3000|Pc/cf/PetrolinaSFC.png
Porto-PE|POR|PE|1e57c9|111111|10|s|Caruaru|-8.28|-35.98|||pf/fd/Clube_Atlético_do_Porto.png
Flamengo de Arcoverde|FAE|PE|d71920|111111|10|h|Arcoverde|-8.42|-37.05|Áureo Bradley|3000|cf/f3/Logo-fla-de-arcoverde_2022-logo-frame.png
Serrano-PE|SEO|PE|f6c63a|111111|10|s|Serra Talhada|-7.99|-38.3|Pereirão|3000|p9/9d/SerranoFCPE.png
América-PE|AMC|PE|0b6b34|ffffff|10|s|Recife|-8.05|-34.88|||c6/6c/America_FC_(PE).svg
Vera Cruz-PE|VCR|PE|d71920|111111|10|s|Vitória de Santo Antão|-8.13|-35.31|Municipal Antônio Luiz de Carvalho|3100|c4/41/Escudo_do_Vera_Cruz.png
Centro Limoeirense|CLI|PE|d71920|ffffff|10|s|Limoeiro|-7.88|-35.45|Varedão|3500|pe/e6/CentroLimoeirenseF.png
Águia de Cumaru|ACU|PE|1e57c9|f6c63a|10|s|Cumaru|-8.01|-35.7|||ca/aa/Escudo_Águia_de_Cumaru.png
Caruaru City|CCI|PE|1e57c9|ffffff|10|s|Caruaru|-8.28|-35.98|Antônio Inácio de Souza||Pa/a7/Escudo_Caruaru_City.png
Belo Jardim|BJA|PE|0b6b34|ffffff|10|s|Belo Jardim|-8.34|-36.42|Mendonção|7050|C2/2c/Logo_bjfc-1.png
Íbis|IBI|PE|111111|d71920|10|s|Paulista|-7.94|-34.87|Ademir Cunha||p2/22/ÍbisSC.png
Atlético-PE|ATE|PE|f08a24|ffffff|9|v|Vicência|-7.66|-35.33|José Vareda|3500|p9/92/Clube_Atlético_Pernambucano_(Logo).png
Cabense|CAS|PE|1e2a5c|ffffff|9|s|Cabo de Santo Agostinho|-8.29|-35.03|Municipal Gileno de Carli|5459|p5/55/ADCabense.png
Ipojuca|IPJ|PE|0b6b34|ffffff|9|s|Ipojuca|-8.4|-35.06||3000|pd/d7/IpojucaAC.png
Ypiranga-PE|YPR|PE|1e57c9|ffffff|9|s|Santa Cruz do Capibaribe|-7.96|-36.2||5039|c2/25/Sociedade_Esportiva_Ypiranga_Futebol_Clube_Escudo.png
1º de Maio|1MA|PE|111111|ffffff|9|s|Petrolina|-9.39|-40.51|Paulo Coelho|5000|cc/c4/1º_de_Maio_EC.png
Ferroviário do Cabo|FCA|PE|d71920|0b6b34|9|s|Cabo de Santo Agostinho|-8.29|-35.03|Gileno de Carli|5459|p1/1e/Escudo_do_Ferroviário_do_Cabo.png
Araripina|ARP|PE|1e57c9|f6c63a|9|s|Araripina|-7.55|-40.57|Gilson Tiburtino de Souza|5341|P4/44/Araripina2015.png
Serra Talhada|STA|PE|f08a24|ffffff|9|s|Serra Talhada|-7.99|-38.3|Pereirão|3000|p6/6c/SerraTalhadaFC.png
Timbaúba|TIM|PE|f6c63a|0b6b34|9|s|Timbaúba|-7.5|-35.32|João Ferreira Lima|3750|p2/26/TimbaubaFC.png
Pesqueira|PES|PE|f6c63a|1e2a5c|9|s|Pesqueira|-8.36|-36.69|Joaquim de Brito||Pc/ce/PesqueiraFC.png
Chã Grande|CHG|PE|111111|ffffff|9|s|Chã Grande|-8.24|-35.46|Barbosão|3400|P6/6d/ChaGrande.png
Sete de Setembro-PE|SSE|PE|0b6b34|ffffff|9|s|Garanhuns|-8.89|-36.49|Marco Antônio Maciel|6356|c8/8b/SeteDeSetembroECPE.png
Falcon|FAL|SE|6b2a9e|ffffff|10|s|Aracaju|-10.92|-37.05|Adolfo Rollemberg|3000|p6/6f/Falcon_FC.png
Atlético Gloriense|AGL|SE|0b6b34|ffffff|10|v|Nossa Senhora da Glória|-10.22|-37.42|||p6/6d/ADAtléticaGloriense.png
Freipaulistano|FRE|SE|1e57c9|f6c63a|10|s|Frei Paulo|-10.55|-37.53|Titão|4000|pa/a9/ADFreipaulistano.png
América-SE|AMA|SE|0b6b34|ffffff|10|s|Propriá|-10.21|-36.84|Durval Feitosa|3000|p2/22/AmericaSE.png
Guarany-SE|GUY|SE|0b6b34|ffffff|10|s|Porto da Folha|-9.92|-37.28|Caio Feitosa|3000|p4/4b/AAGuarany.png
Maruinense|MAI|SE|111111|ffffff|10|s|Maruim|-10.74|-37.08|Vavazão|10235|cd/d5/CentroSportivoMaruinense.png
Dorense|DOR|SE|d71920|ffffff|9|s|Nossa Senhora das Dores|-10.49|-37.19|Ariston Azevedo|3000|pe/ef/Dorense_FC_escudo.png
Barra-SE|BAA|SE|0b6b34|ffffff|9|s|Barra dos Coqueiros|-10.91|-37.04|João Cruz|2000|p5/5b/Escudo_AD_Barra.png
Carmópolis|CAP|SE|1e57c9|ffffff|9|s|Carmópolis|-10.65|-36.99|Fernando França|5000|p7/71/EscudoCarmopolis.png
Olímpico|OLM|SE|1e57c9|ffffff|9|s|Itabaianinha|-11.27|-37.79|Souzão||c6/69/Olímpico_Itabaianinha.svg
Boca Júnior-SE|BJU|SE|1e57c9|ffffff|9|s|Cristinápolis|-11.48|-37.76|Geraldo Oliveira|2000|p6/69/BocaJúniorSE2020.png
Rosário Central-SE|RCE|SE|1e57c9|f6c63a|9|s|Barra dos Coqueiros|-10.91|-37.04|Campo do Limão|5000|c9/94/Atlético_Central-SE.png
América de Pedrinhas|APE|SE|d71920|ffffff|9|s|Pedrinhas|-11.19|-37.67|Roberto da Silva|600|c2/29/America_FC.svg
Canindé|CNI|SE|f6c63a|1e57c9|9|s|Canindé de São Francisco|-9.64|-37.79|Andrezão|2200|pf/f8/CDCanindeSF.png
Independente-SE|INP|SE|111111|f6c63a|9|s|Simão Dias|-10.74|-37.81|||p0/0b/ADIndependenteFC.png
Santa Cruz-SE|SAR|SE|d71920|ffffff|9|h|Riachuelo|-10.73|-37.19|Chico Leite|2000|Pa/a8/Santa_Cruz(R)-SEBR(1).png
Cotinguiba|COT|SE|1e57c9|1e2a5c|9|s|Aracaju|-10.92|-37.05|||pb/bb/CotinguibaEC.png
Laranjeiras|LAR|SE|d71920|ffffff|9|s|Laranjeiras|-10.81|-37.17|Aníbal Franco|3000|Pf/f8/LaranjeirasEC.png
Estanciano|EST|SE|f6c63a|0b6b34|8|s|Estância|-11.27|-37.44|Francão|8000|p1/1f/EstancianoEsporteClube.png
Socorrense|SOO|SE|f6c63a|1e2a5c|8|s|Nossa Senhora do Socorro|-10.86|-37.13|Wellington Elias|3000|pb/be/ADSocorrense.png
Socorro|SOR|SE|d71920|111111|8|s|Nossa Senhora do Socorro|-10.86|-37.13|Wellington Elias|3000|pc/c5/SocorroSC.png
Amadense|AMD|SE|0b6b34|ffffff|8|s|Tobias Barreto|-11.18|-38.0|Brejeirão||pc/c1/AmadenseEC.png
Aracaju|ARC|SE|0b6b34|ffffff|8|s|Aracaju|-10.92|-37.05|Adolfo Rolemberg||p2/2a/AracajuFC3.png
Botafogo-SE|BOT|SE|111111|ffffff|8|v|Cristinápolis|-11.48|-37.76|Geraldão|2000|P0/00/BotafogoASF.png
Boquinhense|BOQ|SE|0b6b34|ffffff|8|s|Boquim|-11.15|-37.62|Trindadão|5000|cd/d0/Associação_Boquinhense_de_Desporto.png
Coritiba-SE|COR|SE|111111|0b6b34|8|s|Itabaiana|-10.69|-37.42|Tremendão da Serra|12000|p8/87/ICoritibaFBC.png
Propriá|PRP|SE|1e57c9|ffffff|8|s|Propriá|-10.21|-36.84|Constantino Tavares|5000|p3/3e/ECPropria.png
Riachão|RIA|SE|f6c63a|0b6b34|8|s|Riachão do Dantas|-11.07|-37.73|||pa/a3/Escudo_Riachão_EC.png
Sete de Junho|SJU|SE|d71920|ffffff|8|s|Tobias Barreto|-11.18|-38.0|Brejeirão|5000|pa/ae/SeteDeJunho.gif
Riachuelo-SE|RIC|SE|d71920|111111|8|s|Riachuelo|-10.73|-37.19|Francisco Leite||p1/1f/RiachueloFC.png
Atlético de Cajazeiras|ACA|PB|1e57c9|ffffff|10|v|Cajazeiras|-6.89|-38.56|Perpetão|12000|P3/38/AtleticoCajazeirenseD.png
Nacional-PB|NAO|PB|0b6b34|ffffff|10|v|Patos|-7.02|-37.28|José Cavalcanti||p3/32/NacionalPatos.png
Esporte-PB|ESO|PB|d71920|ffffff|10|s|Patos|-7.02|-37.28|José Cavalcanti||pc/c8/Esporte_Clube_de_Patos_logo.png
Pombal|POM|PB|1e57c9|ffffff|10|s|Pombal|-6.77|-37.8|Municipal Francisco Pereira Vieira|5000|p0/0a/Escudo_Pombal.png
Confiança-PB|COF|PB|111111|d71920|10|s|Sapé|-7.09|-35.23|Toca do Papão|1000|p1/1a/ConfiançaSapé.png
Picuiense|PIC|PB|d71920|ffffff|9|s|Picuí|-6.55|-36.35|Amauri Sales de Melo|4000|p8/81/ADPicuiense.png
Auto Esporte-PB|AES|PB|d71920|ffffff|9|s|João Pessoa|-7.12|-34.88|Almeidão|25770|c2/2b/Auto_Esporte_Clube_(Paraíba)_logo.png
CSP|CSP|PB|1e57c9|ffffff|9|s|João Pessoa|-7.12|-34.88|Almeidão|20000|p6/65/CSP.png
Queimadense|QUE|PB|d71920|1e57c9|9|s|Queimadas|-7.36|-35.9|Municipal Moura Filho|2000|p1/1e/SEQueimadense.png
Sabugy|SAU|PB|111111|ffffff|9|s|Santa Luzia|-6.87|-36.92|Machadão||pa/ae/SabugyFC.png
Miramar-PB|MIR|PB|111111|ffffff|9|s|Cabedelo|-6.98|-34.83|Almeidão|25770|p2/2d/MiramarEC.png
Spartax|SPR|PB|d71920|ffffff|9|s|João Pessoa|-7.12|-34.88|Almeidão|25770|p9/9d/SpartaxFC.png
São Paulo Crystal|SPC|PB|d71920|111111|9|h|Alagoa Nova|-7.07|-35.76||1200|P1/19/São_Paulo_Crystal.jpg
Cruzeiro-PB|CRZ|PB|1e57c9|ffffff|9|s|João Pessoa|-7.12|-34.88|Almeidão||p0/07/CruzeiroPB.png
Desportiva Guarabira|DGU|PB|1e57c9|ffffff|9|v|Guarabira|-6.86|-35.49|Sílvio Porto|4000|pa/a7/ADGuarabira.png
Serrano-PB|SRR|PB|1e57c9|ffffff|9|s|Monteiro|-7.89|-37.12|Feitosão|4000|p7/74/GremioRSerrano.png
Femar|FEM|PB|111111|ffffff|9|s|Umbuzeiro|-7.7|-35.66|Municipal Rodrigão|2000|pd/d7/FemarFutebolClube.png
Lucena|LUC|PB|111111|ffffff|8|s|Lucena|-6.9|-34.87|Toscanão|5400|p4/4e/EscudoSportClubPB.png
Internacional-PB|INT|PB|d71920|111111|8|s|Caaporã|-7.52|-34.91|o lundrigão|5000|p8/88/Inter_PB_2021.png
Perilima|PEI|PB|111111|ffffff|8|s|Campina Grande|-7.23|-35.88|Amigão|20000|pd/db/DesportivaPerilima.png
Nacional de Cabedelo|NCA|PB|1e57c9|ffffff|8|v|Cabedelo|-6.98|-34.83|Francisco Figueiredo de Lima|5000|P7/7a/NacionalCabedelo.png
São Raimundo-AM|SAI|AM|1e57c9|ffffff|10|s|Manaus|-3.12|-60.02|Ismael Benigno|11000|c7/7d/São_Raimundo-AM_2017.png
Nacional Fast|NFA|AM|111111|ffffff|10|v|Manaus|-3.12|-60.02|Colina|10000|c3/32/Fast_Clube.png
Parintins|PAI|AM|d71920|1e57c9|10|s|Parintins|-2.63|-56.74|||pf/f9/ParintinsFC.png
Itacoatiara|ITC|AM|0b6b34|ffffff|10|s|Itacoatiara|-3.14|-58.44|Floro de Mendonça||cf/f4/Escudo_Itacoatiara_FC.png
Sete-AM|SET|AM|0b6b34|f6c63a|9|s|Manaus|-3.12|-60.02|Carlos Zamith|5500|p9/92/EscudoSeteFC.png
Rio Negro-AM|RNE|AM|111111|ffffff|9|s|Manaus|-3.12|-60.02|||c7/73/A._Rio_Negro_C..png
Iranduba|IRA|AM|0b6b34|ffffff|9|s|Iranduba|-3.29|-60.19|Arena da Amazônia|44000|p0/0c/ECIrandubaA.png
RB do Norte|RNO|AM|8ec9f2|ffffff|9|s|Novo Airão|-2.62|-60.94|||p0/03/RB_do_Norte.png
Operário-AM|OPE|AM|111111|d71920|9|s|Manacapuru|-3.3|-60.62|Gilbertão|10500|c4/4a/Operário_PNG.png
CDC Manicoré|CMA|AM|1e57c9|f6c63a|9|s|Manicoré|-5.81|-61.3|Bacurauzão|3500|c7/7a/CDC_Manicoré.png
Clipper|CLP|AM|f6c63a|111111|9|s|Manaus|-3.12|-60.02|Carlos Zamith||p7/71/AtléticoClipperClube.png
Penarol|PEA|AM|1e57c9|ffffff|9|s|Itacoatiara|-3.14|-58.44|Floro de Mendonça|5000|p1/15/Penarol_AC_-_AM.png
Unidos do Alvorada|UAL|AM|1e57c9|ffffff|9|s|Manaus|-3.12|-60.02|||P5/58/UnidosDoAlvorada.png
Tarumã|TAR|AM|d71920|111111|9|s|Manaus|-3.12|-60.02|||p7/7f/ECTaruma.png
Sul América|SAM|AM|d71920|ffffff|9|s|Manaus|-3.12|-60.02|||cd/d6/Sul_América.svg
Humaitá|HUM|AC|7a1230|ffffff|10|s|Porto Acre|-9.59|-67.53|Arena da Floresta|13784|p7/7f/SCHumaita.png
Independência|INN|AC|d71920|ffffff|10|s|Rio Branco|-9.98|-67.81|Marinho Monte|1000|ca/ad/Escudoindependenciafc.png
ADESG|ADE|AC|f6c63a|ffffff|10|s|Senador Guiomard|-10.15|-67.74|Nabor Júnior|2000|ce/ec/Escudoadesg.png
Atlético-AC|ATT|AC|1e2a5c|1e57c9|10|v|Rio Branco|-9.98|-67.81|Antônio Aquino Lopes|8000|c8/89/Atlético_Acreano-AC.png
Vasco-AC|VAS|AC|111111|ffffff|10|d|Rio Branco|-9.98|-67.81|Arena da Floresta|13784|pa/ac/ADVascoAC.png
Plácido de Castro|PLC|AC|1e57c9|d71920|9|s|Plácido de Castro|-10.28|-67.15|Ferreirão|1200|pa/a1/Escudo_Plácido_de_Castro.png
Nauás|NAU|AC|f6c63a|ffffff|9|s|Cruzeiro do Sul|-7.63|-72.67|Arena do Juruá|8000|Cd/d8/NáuasEC.png
São Francisco-AC|SAF|AC|111111|ffffff|9|s|Rio Branco|-9.98|-67.81|Carlos Alberto Simão Antônio|1000|p0/09/Escudo_do_São_Francisco_do_Acre.png
Grêmio Acreano|GAC|AC|d71920|ffffff|9|v|Sena Madureira|-9.07|-68.66|Didier Tramborz|1000|p7/78/GrêmioEAcreano.png
Acriano|ACR|AC|1e57c9|d71920|9|s|Rodrigues Alves|-7.74|-72.65|José Agostino de Melo|2000|P6/64/AcrianoFC.png
Andirá|ANI|AC|111111|0b6b34|9|s|Rio Branco|-9.98|-67.81|||p7/7f/Andira-Esporte-Clube-AC.png
Alto Acre|AAC|AC|0b6b34|ffffff|9|s|Epitaciolândia|-11.02|-68.74|Antônio Araújo Lopes|2000|p3/3f/AltoAcreFC.png
Amax|AMX|AC|1e57c9|ffffff|9|s|Xapuri|-10.65|-68.5|Álvaro Abrahão|2000|c8/87/Escudoamaxec.png
Murici|MUR|AL|0b6b34|ffffff|10|s|Murici|-9.31|-35.61|José Gomes da Costa||cb/bd/Murici_SC.png
Penedense|PEE|AL|d71920|ffffff|10|s|Penedo|-10.29|-36.59|Alfredo Leahy|6000|c9/9f/Penedense-AL.png
Cruzeiro de Arapiraca|CRP|AL|1e57c9|ffffff|10|s|Arapiraca|-9.75|-36.65|Coaracy da Mata Fonseca||p6/6a/Escudo_do_Cruzeiro_de_Arapiraca.png
Coruripe|COU|AL|0b6b34|ffffff|10|s|Coruripe|-10.13|-36.18|Gerson Amaral|7000|pb/b4/EscudoAACoruripe.png
Desportivo Aliança|DAL|AL|f6c63a|1e57c9|9|s|Barra de Santo Antônio|-9.4|-35.5|Municipal Tadeuzão|500|c7/7d/DESPORTIVO_ALIANÇA_OFICIAL.png
Miguelense|MIG|AL|0b6b34|ffffff|9|s|São Miguel dos Campos|-9.78|-36.09|Ferreirão|15000|p4/4e/MiguelenseFC.png
FF Sport|FSP|AL|111111|ffffff|9|s|Pilar|-9.6|-35.96|Rubens Canuto|5000|p8/83/FFSport.png
Jacyobá|JAY|AL|1e57c9|ffffff|9|s|Pão de Açúcar|-9.75|-37.44|Elisão|5000|p7/73/JaciobáAC.png
Ipanema|IPA|AL|0b6b34|f6c63a|9|s|Santana do Ipanema|-9.38|-37.24|Governador Arnon de Mello|5000|c8/8a/Escudoipanema.png
São Domingos|SDO|AL|1e57c9|d71920|9|s|Marechal Deodoro|-9.71|-35.9|Cordeirão|4000|pc/c5/ASSaoDomingos.png
Santa Rita|SRI|AL|d71920|111111|9|s|Boca da Mata|-9.64|-36.22|Olival Elias de Morais|2500|p2/2a/SportClubSantaRita.png
Zumbi|ZUM|AL|0b6b34|ffffff|9|s|União dos Palmares|-9.16|-36.03|Orlandão|5000|p5/5e/Escudo_do_Zumbi_2020.png
Agrimaq|AGR|AL|f08a24|ffffff|9|s|Jequiá da Praia|-10.0|-36.02|Rubens Canuto|5000|p1/1b/Agrimaq.png
Teotônio|TEO|AL|f6c63a|1e57c9|9|s|Teotônio Vilela|-9.91|-36.35|Municipal O Pereirão|2000|P7/73/TeotônioEC.png
União-AL|UNI|AL|0b6b34|ffffff|9|s|União dos Palmares|-9.16|-36.03|Praxedão|4000|p6/6a/UniãoFCAL.png
Comercial-AL|COC|AL|1e57c9|f6c63a|9|s|Viçosa|-9.37|-36.24|Teotônio Vilela|10000|pf/f5/SC_Comercial_de_Viçosa.png
Santa Cruz-AL|SAZ|AL|111111|ffffff|8|h|Barra de São Miguel|-9.83|-35.9|Olival Elias de Moraes||p4/40/SantaCruzFCBSM.png
Capelense|CPE|AL|d71920|ffffff|8|s|Capela|-9.41|-36.07|Manoel Moreira|8000|C5/56/Escudo_do_CS_Capelense.png
Corinthians-AL|COH|AL|111111|ffffff|8|s|Maceió|-9.67|-35.73|||p7/76/SC_Corinthians_Alagoano.svg
Igaci|IGA|AL|1e57c9|d71920|8|s|Igaci|-9.54|-36.63|||p6/6b/Igaci_FC.png
Independente-AP|IDE|AP|0b6b34|ffffff|10|s|Santana|-0.04|-51.17|Zerão||pf/ff/Logo_Independente-AP.png
Macapá|MAP|AP|1e57c9|ffffff|10|s|Macapá|0.03|-51.07|Municipal Glicério Marques||pd/df/Esporte_Clube_Macapá.png
Portuguesa-AP|POT|AP|0b6b34|ffffff|10|s|Macapá|0.03|-51.07|Zerão||p3/31/Portuguesa-AP_escudo_(2025).png
Cristal|CRS|AP|d71920|ffffff|9|s|Macapá|0.03|-51.07|Zerão|4984|ce/e4/CACRISTALpng.png
São Paulo-AP|SAP|AP|111111|ffffff|9|h|Macapá|0.03|-51.07|Glicério Marques|3000|cb/bd/São_Paulo_Futebol_Clube_(Macapá).png
Lagoa|LAG|AP|d71920|ffffff|9|s|Macapá|0.03|-51.07|Glicerão|3500|c6/69/Lagoa_Esporte_Clube_logo_(2025).png
Cruzeiro-AP|CUZ|AP|1e57c9|ffffff|9|s|Macapá|0.03|-51.07|Glicerão|3500|P9/9d/Cruzeiro-APBR(1)-1.png
Canário|CNR|AP|111111|ffffff|9|s|Macapá|0.03|-51.07|Zerão||P8/86/Canário-APBR(2).png
Santana|SNT|AP|f6c63a|111111|9|s|Santana|-0.04|-51.17|Augusto Antunes|5000|c9/99/Santana_EC.png
Guarany-AP|GAA|AP|1e2a5c|ffffff|9|s|Macapá|0.03|-51.07|Glicério Marques|3500|ce/e6/GuaranyAmapá.png
Mazagão|MAO|AP|1e57c9|ffffff|9|s|Mazagão|-0.12|-51.29|Videirão|2000|p8/80/Mazagão_Atlético_Clube.png
Samambaia|SMM|DF|111111|ffffff|10|s|Samambaia|-15.88|-48.09|Rorizão|6000|pa/a2/Samambaia_Futebol_Clube_escudo.png
Brasília|BRA|DF|d71920|ffffff|10|s|Brasília|-15.79|-47.88|||c6/6b/BrasiliaFC_(2020_logo).png
Santa Maria-DF|SNA|DF|7a1230|ffffff|9|s|Santa Maria|-16.02|-48.01|||pd/d9/Santa_Maria.gif
Luziânia|LUZ|DF|8ec9f2|ffffff|9|s|Luziânia|-16.25|-47.95|Serra do Lago||p2/23/AALuziania2020.png
Formosa|FOM|DF|0b6b34|ffffff|9|s|Formosa|-15.54|-47.33|Diogão||pa/af/BosqueFormosaEC.png
Taguatinga|TAG|DF|111111|ffffff|9|s|Taguatinga|-15.83|-48.06|||p0/09/Taguatinga_EC.png
CFZ de Brasília|CBR|DF|d71920|ffffff|9|s|Brasília|-15.79|-47.88|||p6/69/CFZ_Brasília.png
Botafogo-DF|BOA|DF|1e57c9|ffffff|9|v|Cristalina|-16.77|-47.61|Salvador Amado|5000|p6/66/Botafogo-Cristalina-1.png
Riacho City|RCI|DF|f6c63a|111111|9|s|Riacho Fundo|-15.88|-48.02|||p0/05/EscudoRiachoCity.png
Valparaíso|VAP|DF|1e57c9|ffffff|9|s|Valparaíso de Goiás|-16.07|-47.98|||Pb/b5/Grêmio_Esportivo_Valparaíso.png
Unaí|UNA|DF|0b6b34|ffffff|9|s|Unaí|-16.36|-46.89|Urbano Adjuto||pb/bc/UnaíEC.png
Ceilandense|CEI|DF|111111|ffffff|9|s|Ceilândia|-15.82|-48.11|||p2/23/SECeilandense2019.png
Brazlândia|BRZ|DF|1e57c9|ffffff|9|s|Brazlândia|-15.68|-48.2|Chapadinha||pa/ab/GEBrazlândia2021.png
Paranoá|PAN|DF|1e2a5c|ffffff|9|s|Paranoá|-15.77|-47.78|JK Paranoá||p4/46/ParanoáEC2022.png
Planaltina-DF|PLA|DF|d71920|ffffff|8|s|Planaltina|-15.62|-47.65|Adonir Guimarães||pa/aa/PlanaltinaEC.png
Legião|LEG|DF|f08a24|ffffff|8|s|Brasília|-15.79|-47.88|Mané Garrincha||p2/26/Legião_DF.png
Desportiva Ferroviária|DFE|ES|7a1230|ffffff|10|v|Cariacica|-20.26|-40.42|Engenheiro Araripe||ce/e4/EscudoDesportivaFerroviária.png
Rio Branco-VN|RIB|ES|0b6b34|ffffff|10|s|Venda Nova do Imigrante|-20.34|-41.13|Olímpio Perim|2100|c9/9e/Rio-branco-futebol-clube-de-venda-nova-es.png
Vilavelhense|VIL|ES|1e57c9|d71920|10|s|Vila Velha|-20.34|-40.29|Manoel Araújo de Oliveira|1000|pd/d3/Vilavelhense_VV.png
Capixaba|CAX|ES|8ec9f2|ffffff|9|s|Vila Valério|-19.0|-40.39|||p1/13/SCCapixaba.png
Estrela do Norte|ENO|ES|111111|ffffff|9|s|Cachoeiro de Itapemirim|-20.85|-41.11|Mário Monteiro||c0/03/Escudo_Estrela_do_Norte_FC_2021.png
Tupy-ES|TPY|ES|f6c63a|0b6b34|9|s|Vila Velha|-20.34|-40.29|Toca do Índio|1000|p4/43/Tupy_Escudo.png
Linhares|LIH|ES|1e57c9|ffffff|9|s|Linhares|-19.4|-40.07|Conilon|2664|P9/9d/Linhares_Futebol_Clube_Escudo_Novo.png
Pinheiros-ES|PIH|ES|0b6b34|ffffff|9|s|Pinheiros|-18.41|-40.23|João Soares de Moura Filho|1500|p7/7e/Pinheiros_Futebol_Clube.png
GEL|GEL|ES|1e57c9|ffffff|9|s|Serra|-20.13|-40.31|Roberto Siqueira Costa|2000|p4/44/Grêmio_Esportivo_Laranjeiras.png
Gálatas|GAT|ES|d71920|ffffff|9|s|Alegre|-20.76|-41.53|Arsílio Caiado Ferreira||C8/85/RiveAC.png
CTE Colatina|CTC|ES|1e2a5c|ffffff|9|s|Colatina|-19.54|-40.63|Justiniano de Mello e Silva|2600|p3/32/Escudo_CTE_Colatina.png
Sport-ES|SPO|ES|d71920|ffffff|9|s|Serra|-20.13|-40.31|Kleber Andrade|21800|P4/4b/SportClubCapixaba.png
Castelo-ES|CST|ES|111111|ffffff|9|s|Castelo|-20.6|-41.19|Emílio Nemer|2000|c9/9f/Escudo_do_Castelo_F.C.png
Aracruz|ARZ|ES|111111|ffffff|9|s|Aracruz|-19.82|-40.27|Eugênio Antônio Bitti|5058|P4/43/Aracruz_Escudo.gif
São Mateus|SMS|ES|111111|ffffff|9|s|São Mateus|-18.72|-39.86|Manoel Moreira Sobrinho|4500|ca/af/AA_São_Mateus_(2023).png
Atlético Itapemirim|AIT|ES|1e57c9|ffffff|8|v|Itapemirim|-21.01|-40.83|José Olívio Soares||cf/ff/CAI-512p.png
Doze|DOZ|ES|f08a24|ffffff|8|s|Vitória|-20.31|-40.3|Kleber Andrade||p9/97/Doze_Futebol_Clube_12.png
Nova Venécia|NVE|ES|f6c63a|0b6b34|8|s|Nova Venécia|-18.71|-40.4|Zenor Pedrosa Rocha||p9/9a/Escudo_do_Novo_Venécia.png
Jaguaré|JAE|ES|d71920|ffffff|8|s|Jaguaré|-18.91|-40.08|Conilon||p2/2d/Escudo_Jaguaré.png
Imperatriz|IMP|MA|d71920|ffffff|10|s|Imperatriz|-5.53|-47.48|Frei Epifânio|10000|pf/fc/SImperatrizD.png
ITZ Sport|ISP|MA|0b6b34|111111|10|s|Imperatriz|-5.53|-47.48|Frei Epifânio D'Abadia||pc/c9/ITZ_Sport.png
Luminense|LUM|MA|0b6b34|f6c63a|10|s|Paço do Lumiar|-2.53|-44.11|Arena Charlles Muller|500|p2/28/Luminense_AC.png
Tuntum|TUN|MA|1e57c9|ffffff|10|s|Tuntum|-5.26|-44.65|Rafael Seabra|7000|p7/7c/Escudo_Tuntum_EC.png
Pinheiro|PIE|MA|d71920|0b6b34|9|s|Pinheiro|-2.52|-45.08|Costa Rodrigues|5000|c7/72/PAC_Pinheiro_2019.png
Viana|VIA|MA|1e57c9|8ec9f2|9|s|Viana|-3.22|-45.0|Municipal Djalma Campos|3725|pa/aa/ECViana.png
Bacabal|BAL|MA|111111|ffffff|9|s|Bacabal|-4.22|-44.78|Correão|7856|c4/41/BacabalEC.png
JV Lideral|JLI|MA|f6c63a|d71920|9|s|Imperatriz|-5.53|-47.48|Walter Lira|1200|p6/61/JVLideral.png
Cordino|COD|MA|f6c63a|111111|9|s|Barra do Corda|-5.51|-45.24|Leandrão|7000|p2/2b/CordinoEC.png
São José-MA|SJO|MA|0b6b34|1e57c9|9|s|São José de Ribamar|-2.56|-44.05|Dário Santos|500|p0/01/Escudo-do-São-José-de-Ribamar.png
Timon|TMO|MA|1e57c9|ffffff|9|s|Timon|-5.09|-42.84|Miguel Lima|1200|p0/03/TimonEC.png
Balsas|BAS|MA|d71920|ffffff|9|s|Balsas|-7.53|-46.04|Municipal Cazuza Ribeiro|1000|P2/23/BalsasEC.png
Sabiá|SBI|MA|0b6b34|ffffff|9|s|Caxias|-4.86|-43.36|Duque de Caxias|3500|p4/4f/SabiaFC.png
Chapadinha|CHA|MA|1e57c9|ffffff|9|s|Chapadinha|-3.74|-43.36|Lucidão|2300|pb/b5/Chapadinha-MABR(1).png
Americano-MA|AMN|MA|1e57c9|d71920|9|s|São Luís|-2.53|-44.3|Nhozinho Santos|12000|pe/e7/AmericanoMA.png
Araioses|ARO|MA|1e57c9|ffffff|9|s|Araioses|-2.89|-41.9|Mariano Cardoso|1000|p8/8a/AraiosesFC.png
Caxiense|CXI|MA|d71920|ffffff|8|s|Caxias|-4.86|-43.36|Duque de Caxias|6000|p3/39/AECaxiense.png
Açailândia|ACI|MA|111111|ffffff|8|s|Açailândia|-4.95|-47.51|Pedro Maranhão|5000|P5/58/AçailândiaFC.png
Tocantins-MA|TOC|MA|0b6b34|ffffff|8|s|Imperatriz|-5.53|-47.48|Frei Epifânio D'Abadia|10100|P1/1a/TocantinsECMA.png
Coroatá|COO|MA|0b6b34|d71920|8|s|Coroatá|-4.13|-44.12|Municipal Víctor Trovão|5000|c1/10/Coroatá_Futebol_Clube.png
Santa Inês|SIN|MA|111111|ffffff|8|s|Santa Inês|-3.67|-45.38|Artemas Santos|9146|p8/8e/SESantaInes.gif
Tupan|TUA|MA|111111|ffffff|8|s|São Luís|-2.53|-44.3|Castelão|40000|p9/9c/SETupan.png
Juventude-MA|JUE|MA|d71920|111111|8|s|São Mateus do Maranhão|-4.04|-44.47|Municipal Marcos Pinheiro Neto|1500|p0/0b/SEJuventude.png
Expressinho|EXP|MA|d71920|0b6b34|8|s|São Luís|-2.53|-44.3|Nhozinho Santos|11429|pb/ba/ExpressinhoFC2019.png
Primavera-MT|PRM|MT|6b2a9e|ffffff|10|s|Primavera do Leste|-15.53|-54.35|Cerradão|3000|Pa/ad/PrimaveraAC.png
Nova Mutum|NOM|MT|1e57c9|ffffff|10|s|Nova Mutum|-13.84|-56.08|Municipal Valdir Doilho Wons|1200|P8/81/NovaMutumEC.png
Várzea Grande|VGR|MT|7a1230|ffffff|9|s|Várzea Grande|-15.65|-56.13|||p2/23/VárzeaGrandeEC2025.png
Paulistano-MT|PAL|MT|d71920|ffffff|9|s|Cuiabá|-15.6|-56.1|Apolônio Bouret de Melo||pf/f7/Logo_paulistano_mt.png
Sinop|SIO|MT|1e57c9|ffffff|9|s|Sinop|-11.86|-55.5|Massami Uriu|13000|p0/05/SinopFCMT.png
Vila Aurora|VAU|MT|1e57c9|ffffff|9|s|Rondonópolis|-16.47|-54.64|Luthero Lopes|19000|pc/c9/SEVilaAuroraNovo.png
Jaciara|JAI|MT|111111|ffffff|9|s|Jaciara|-15.96|-54.97|Márcio Cassiano da Silva|3000|p1/16/Grêmio_de_Jaciara.PNG
Academia-MT|ACD|MT|1e2a5c|ffffff|9|s|Rondonópolis|-16.47|-54.64|Engenheiro Lutero Lopes|19000|p3/35/AcademiaFC.png
Ação|AAO|MT|111111|ffffff|9|s|Santo Antônio de Leverger|-15.87|-56.08|||Pe/ef/AcaoFutebol.png
Cáceres|CCE|MT|1e57c9|ffffff|9|s|Cáceres|-16.07|-57.68|Geraldão|5000|P7/71/CáceresEC.png
Alta Floresta|AFL|MT|d71920|ffffff|9|s|Alta Floresta|-9.88|-56.09|Maestrão||pe/ec/AltaFlorestaAA.png
Santa Cruz-MT|SNC|MT|0b6b34|ffffff|9|h|Barra do Bugres|-15.07|-57.18|Raimundão|2000|p7/78/Santa_Cruz_EC-MT_(BRA)_2025.png
Dom Bosco|DBO|MT|1e57c9|ffffff|9|s|Cuiabá|-15.6|-56.1|Arena Pantanal|44097|p0/01/CEDomBosco.png
Sorriso|SOI|MT|0b6b34|ffffff|9|s|Sorriso|-12.54|-55.71|Egídio José Preima||pa/ac/SorrisoEC2021.png
Cacerense|CCR|MT|8ec9f2|ffffff|8|s|Cáceres|-16.07|-57.68|Geraldão||P3/32/CacerenseEC.png
Araguaia|AAG|MT|0b6b34|ffffff|8|s|Alto Araguaia|-17.32|-53.22|Bilinão|3000|p6/60/AraguaiaAC.png
Juventude-MT|JUN|MT|d71920|ffffff|8|s|Primavera do Leste|-15.53|-54.35|Asa Delta|12000|pd/d7/SERJuventude.png
Chapada|CHP|MT|d71920|ffffff|8|s|Chapada dos Guimarães|-15.46|-55.75|Apolônio Bouret de Melo|3000|c5/5d/ChapadaFC.png
Rondonópolis|RON|MT|1e57c9|ffffff|8|s|Rondonópolis|-16.47|-54.64|Engenheiro Lutero Lopes|19000|pf/fb/RondonópolisEC.png
Juara|JUA|MT|d71920|ffffff|8|s|Juara|-11.26|-57.52|Danilo Pagot||P8/8e/Juara_Atlético_Clube.png
Camponovense|CMP|MT|1e57c9|f6c63a|8|s|Campo Novo do Parecis|-13.68|-57.89|Ari Tomazelli|3500|p1/1f/CampoNovoDoParecis.png
Tangará|TAA|MT|0b6b34|ffffff|8|s|Tangará da Serra|-14.62|-57.49|Municipal Mané Garrincha|4000|p8/81/TangaraEC.png
Campoverdense|CMV|MT|1e57c9|ffffff|8|s|Campo Verde|-15.55|-55.17|Municipal Félix Belém de Castro|2500|p4/4b/Clube_Atlético_Campoverdense.jpg
Brasil Central|BCE|MT|0b6b34|ffffff|8|s|Cuiabá|-15.6|-56.1|||pe/e0/BrasilCentral.png
Ivinhema|IVI|MS|1e57c9|ffffff|10|s|Ivinhema|-22.3|-53.81|Luiz Saraiva Vieira||pc/cb/IvinhemaFC.png
Dourados|DOU|MS|f6c63a|ffffff|10|s|Dourados|-22.22|-54.81|||pd/d3/DouradosAC.png
Corumbaense|COB|MS|111111|ffffff|10|s|Corumbá|-19.01|-57.65|Arthur Marinho||c6/6d/Escudo_do_Corumbaense_FC.png
Pantanal|PNT|MS|111111|ffffff|10|s|Campo Grande|-20.47|-54.62|Jacques da Luz|4500|c2/26/FC_Pantanal-MS_(BRA)_2025.png
Aquidauanense|AQU|MS|1e57c9|ffffff|9|s|Aquidauana|-20.47|-55.79|Municipal Mário Pinto de Souza||c4/41/AQUIDAUANENSE.png
Coxim|COX|MS|d71920|ffffff|9|s|Coxim|-18.51|-54.76|||pf/fd/CACoxim.png
Águia Negra|ANE|MS|d71920|111111|9|s|Rio Brilhante|-21.8|-54.55|Iliê Vidal||p1/19/ECAguiaNegra.png
Novo-MS|NOV|MS|0b6b34|ffffff|9|s|Sidrolândia|-20.93|-54.96|||p3/3d/NovoperarioFC.png
Chapadão|CHD|MS|1e57c9|ffffff|9|s|Chapadão do Sul|-18.79|-52.62|||P1/10/SercChapadao.png
Operário de Caarapó|OCA|MS|111111|ffffff|9|s|Caarapó|-22.63|-54.82|||p1/10/OperarioDourados.png
Aquidauana|AQI|MS|111111|0b6b34|9|s|Aquidauana|-20.47|-55.79|Municipal Mário Pinto de Souza|5000|p0/06/CR_Aquidauana-MS.png
Comercial-MS|COA|MS|d71920|ffffff|9|s|Campo Grande|-20.47|-54.62|||pd/db/EC_Comercial_ms.png
Maracaju|MAJ|MS|1e2a5c|ffffff|9|s|Maracaju|-21.61|-55.17|||P1/1e/Maracaju_AC.gif
São Gabriel-MS|SAG|MS|0b6b34|f6c63a|9|s|São Gabriel do Oeste|-19.39|-54.57|Municipal Laerte Paes Coelho|3000|p0/02/São_Gabriel_ec-ms.png
Taveirópolis|TAV|MS|111111|ffffff|9|s|Campo Grande|-20.47|-54.62|Elias Gadia|2500|pc/c0/ECTaveirópolis.png
Náutico-MS|NAT|MS|111111|0b6b34|9|s|Campo Grande|-20.47|-54.62|Jacques da Luz|4500|p4/42/Náutico-MS_(BRA).png
Misto-MS|MIS|MS|111111|ffffff|8|s|Três Lagoas|-20.75|-51.68|Madrugadão|6500|p9/9f/MistoEC.png
Sete de Setembro-MS|SES|MS|1e2a5c|ffffff|8|s|Dourados|-22.22|-54.81|||P2/22/CDSeteDeSetembro.png
Oeirense|OEI|PI|1e57c9|ffffff|10|s|Oeiras|-7.03|-42.13|Gerson Campos|4000|p7/7e/AAOeirense.png
Corisabbá|COS|PI|111111|ffffff|10|s|Floriano|-6.77|-43.02|Tibério Barbosa Nunes|4200|P2/2f/AACoriSabba.png
Flamengo-PI|FLM|PI|d71920|111111|9|h|Teresina|-5.09|-42.82|Albertão|44200|c6/62/EC_Flamengo-PI_(BRA)_2023.png
4 de Julho|4JU|PI|d71920|ffffff|9|s|Piripiri|-4.27|-41.78|Arena Ytacoatiara|8500|c1/1f/4_de_Julho_Esporte_Clube_logo_(with_4_stars).png
Picos|PIO|PI|111111|0b6b34|9|s|Picos|-7.08|-41.47|||cd/da/Picos.png
Caiçara|CIC|PI|d71920|ffffff|9|s|Campo Maior|-4.83|-42.17|Deusdeth de Melo|4000|cd/d8/Caiçara_Esporte_Clube_logo.png
Ferroviário-PI|FEO|PI|111111|ffffff|9|s|Parnaíba|-2.9|-41.78|Pedro Alelaf|5000|p3/35/FerroviarioACPiaui.png
Tiradentes-PI|TID|PI|f6c63a|ffffff|9|s|Teresina|-5.09|-42.82|Lindolfo Monteiro|8000|pc/ce/Sociedade_Esportiva_Tiradentes.png
Barras|BRR|PI|d71920|1e57c9|9|s|Barras|-4.25|-42.3|Juca Fortes|4870|Pa/ae/BarrasFC.png
Comercial-PI|COL|PI|1e57c9|ffffff|9|s|Campo Maior|-4.83|-42.17|Deusdeth Melo|4000|cc/ca/Comercial-PI_logo_(2021).png
Auto Esporte-PI|AUE|PI|0b6b34|ffffff|9|s|Teresina|-5.09|-42.82|Lindolfo Monteiro|8000|pd/df/AutoEsporteCPI.png
Botafogo-PI|BOF|PI|1e57c9|ffffff|9|v|Teresina|-5.09|-42.82|||p4/41/BotafogoECPI.png
Laguna SAF|LAU|RN|8ec9f2|ffffff|10|s|Tibau do Sul|-6.19|-35.09|Frasqueirão|18000|c2/2c/Laguna_-_Simbolo_azul_2024.svg
Santa Cruz-RN|SNR|RN|0b6b34|d71920|10|h|Santa Cruz|-6.23|-36.02|Iberezão|7000|C0/00/Sport_Club_Santa_Cruz_(Rio_Grande_do_Norte).png
Quinho|QUN|RN|1e57c9|111111|10|s|Parnamirim|-5.92|-35.26|Francisco Ribeiro|1550|p0/04/Quinho_Futebol_Clube_SAF.png
Baraúnas|BAU|RN|0b6b34|ffffff|10|s|Mossoró|-5.19|-37.34|Edgarzão|2000|p1/1d/ACECBaraunas.png
Alecrim|ALE|RN|0b6b34|ffffff|10|s|Natal|-5.79|-35.21|Barrettão||p3/35/AlecrimFC2019.png
Palmeira-RN|PAM|RN|0b6b34|ffffff|9|s|Senador Elói de Souza|-6.04|-35.69|Domição|2000|c3/3e/Escudo-palmeira-do-potengi.png
ASSU|ASU|RN|0b6b34|ffffff|9|s|Assu|-5.58|-36.91|Edgar Borges Montenegro|4000|P0/0b/ASSU.png
Força e Luz|FOL|RN|111111|d71920|9|s|Natal|-5.79|-35.21|Barretão|10000|pe/ee/ForcaeLuz.png
Atlético Potengi|APO|RN|d71920|ffffff|9|v|Natal|-5.79|-35.21|Nazarenão|7000|cd/d1/Atlético_Potengi.png
Visão Celeste|VCE|RN|1e57c9|8ec9f2|9|s|Parnamirim|-5.92|-35.26|Maninho|1500|c1/13/VisãoCeleste.png
Riachuelo-RN|RIH|RN|1e57c9|ffffff|9|s|Natal|-5.79|-35.21|Nazarenão|7000|p5/56/Escudo_Riachuelo_RN.png
Mossoró|MOS|RN|1e57c9|ffffff|9|s|Mossoró|-5.19|-37.34|CT do Mossoró|600|pd/db/Mossoró_Esporte_Clube.png
Potyguar de Currais Novos|PCN|RN|d71920|1e57c9|9|s|Currais Novos|-6.26|-36.52|Coronel José Bezerra|2440|pa/a6/Escudo_do_Potyguar.png
Apodi|APD|RN|d71920|1e57c9|9|s|Apodi|-5.66|-37.8|Antônio Lopes Filho|5000|pe/ef/ApodiEC.png
Caicó|CIO|RN|111111|d71920|9|s|Caicó|-6.46|-37.1|Marizão|7000|pa/a1/CaicóEC.png
Corintians de Caicó|CRN|RN|111111|ffffff|9|s|Caicó|-6.46|-37.1|Marizão||pc/c4/Atlético_Clube_Corintians_(Caicó_-_RN).svg
Potiguar de Parnamirim|PPA|RN|d71920|ffffff|9|s|Parnamirim|-5.92|-35.26|Tenente Luís Gonzaga|3000|p2/2b/PotiguarEC.png
Macau|MCA|RN|1e57c9|111111|8|s|Macau|-5.12|-36.63|Walter Bichão|5000|p2/27/MacauEC.png
Centenário|CEN|RN|1e57c9|ffffff|8|s|Parelhas|-6.69|-36.66|Nazarenão|7000|pc/cd/CentenárioECParelhas.png
Cruzeiro-RN|CUE|RN|1e57c9|ffffff|8|s|Macaíba|-5.86|-35.35|Campo do Cruzeiro||c2/2b/Escudo_do_Cruzeiro_de_Macaíba.png
Real Independente|RIN|RN|111111|ffffff|8|s|Jardim de Piranhas|-6.38|-37.35|Bezerrão|2000|cc/c4/Real_Independente.svg
União Cacoalense|UCA|RO|0b6b34|ffffff|10|s|Cacoal|-11.44|-61.45|Aglair Tonelli|4000|pe/e1/SEUniaoCacoalense.png
Barcelona-RO|BAO|RO|1e57c9|1e2a5c|10|s|Porto Velho|-8.76|-63.9|Aluízio Ferreira|7000|p1/1c/BarcelonaFCVilhena.png
Genus|GEN|RO|f6c63a|7a1230|10|s|Porto Velho|-8.76|-63.9|Aluizão|7000|P0/01/SCGenus.png
Pimentense|PIM|RO|d71920|111111|9|s|Pimenta Bueno|-11.67|-61.19|Luiz Alves Ataíde|2000|p1/19/CAtléticoPimentense.png
Rolim de Moura|RMO|RO|0b6b34|ffffff|9|s|Rolim de Moura|-11.73|-61.78|Cassolão|5000|p4/42/RolimDeMouraEC.png
Vilhena|VIH|RO|7a1230|ffffff|9|s|Vilhena|-12.74|-60.15|Portal da Amazônia|2500|pa/a7/Escudo_do_Vilhena_(2023).png
Espigão|ESI|RO|1e2a5c|ffffff|9|s|Espigão d'Oeste|-11.52|-61.01|Luizinho Turatti|2000|p3/35/ECEspigão_escudo.png
Guajará|GUJ|RO|d71920|ffffff|9|s|Guajará-Mirim|-10.78|-65.34|João Saldanha|3000|p9/95/GuajaráEC.png
Ariquemes-RO|ARQ|RO|1e57c9|0b6b34|9|s|Ariquemes|-9.92|-63.04|Valerião|2500|pd/d8/AriquemesFC.png
Monte Roraima|MRO|RR|0b6b34|f6c63a|10|s|Boa Vista|2.82|-60.67|Canarinho|4556|cc/c5/Monte_Roraima_Futebol.png
Atlético Roraima|ATR|RR|0b6b34|7a1230|10|v|Boa Vista|2.82|-60.67|Canarinho|4556|c5/5d/ARCRoraima_2018.png
River-RR|RIV|RR|0b6b34|ffffff|10|s|Boa Vista|2.82|-60.67|Flamarion Vasconcelos|4556|c4/4f/Escudo_do_River_RR.png
Náutico-RR|NUT|RR|d71920|ffffff|10|s|Boa Vista|2.82|-60.67|Canarinho|4556|cf/f3/NauticoRR.png
Rio Negro-RR|RIE|RR|111111|ffffff|10|s|Boa Vista|2.82|-60.67|Flamarion Vasconcelos|4556|c1/12/Atlético_Rio_Negro_RR.png
Real-RR|REL|RR|f6c63a|ffffff|9|s|Boa Vista|2.82|-60.67|Canarinho|4556|ce/ec/Real-RR.png
Progresso|PRG|RR|0b6b34|ffffff|9|s|Mucajaí|2.43|-60.9|Municipal de Mucajai|1000|c3/36/ProgressoRR.png
Bela Vista-TO|BEV|TO|111111|f08a24|10|s|Cachoeirinha|-6.12|-47.92|Heraldão||pe/ee/Bela_Vista_TO.png
Interporto|INR|TO|f6c63a|1e57c9|10|s|Porto Nacional|-10.71|-48.42|General Sampaio||p0/0d/InterportoFC.png
Palmas|PLM|TO|1e57c9|ffffff|10|s|Palmas|-10.18|-48.33|Nilton Santos|10000|p8/83/PalmasFutebolRegatas.png
Kaburé|KAB|TO|d71920|ffffff|10|s|Colinas do Tocantins|-8.06|-48.48|Não tem||p6/6b/KaburéEsporteClube.png
Colinas|CLN|TO|d71920|ffffff|10|s|Colinas do Tocantins|-8.06|-48.48|Concessão Municipal|4000|p7/75/ColinasEC.png
Alvorada-TO|ALV|TO|0b6b34|ffffff|9|s|Alvorada|-12.48|-49.12|Elias Natan Coelho|1200|p5/50/Associação_Atlética_Alvorada_logo.png
Tocantins de Miracema|TMI|TO|1e57c9|ffffff|9|s|Miracema do Tocantins|-9.57|-48.39|Castanheirão|2500|p9/98/Tocantins_Esporte_Clube_de_Miracema.png
Arsenal-TO|ARE|TO|8ec9f2|ffffff|9|s|Tocantinópolis|-6.33|-47.42|||p7/7f/ArsenalECTO.png
ARUEC|AUC|TO|f08a24|0b6b34|9|s|Palmas|-10.18|-48.33|||p4/48/UniaoPalmas.png
Embuguaçuano|EMB|TO|1e57c9|f6c63a|9|s|Colméia|-8.73|-48.77|||Pb/b7/Embuguacuano.png
Sparta-TO|SPT|TO|111111|1e57c9|9|s|Araguaína|-7.19|-48.21|Mirandão|10000|p8/84/SDSparta.png
Araguacema|ARM|TO|1e57c9|ffffff|9|s|Araguacema|-8.8|-49.56|Arena Taça|1500|p2/2a/AraguacemaFC.png
Guaraí|GAI|TO|0b6b34|ffffff|9|s|Guaraí|-8.83|-48.51|Muncipal Delfino Pereira Lopes||P8/80/SC_Guaraí.png
Batalhão|BAH|TO|1e57c9|ffffff|9|s|Palmas|-10.18|-48.33|Nilton Santos|12000|p3/34/EscudoBatalhao.png
Tocantins de Palmas|TPA|TO|1e57c9|ffffff|9|s|Palmas|-10.18|-48.33|Nilton Santos||pd/d3/Tocantins_Futebol_Clube.png
Paraíso-TO|PRS|TO|0b6b34|f6c63a|9|s|Paraíso do Tocantins|-10.18|-48.87|||p2/20/Paraíso_(2021).png
Força Jovem-TO|FJO|TO|1e57c9|ffffff|9|s|Lavandeira|-12.79|-46.51||5000|pc/cd/AAForçaJovemEC.png
Miranorte|MIA|TO|111111|ffffff|8|s|Miranorte|-9.53|-48.59|Não tem||p1/11/ECMiranorte.png
Ipiranga-TO|IPI|TO|1e57c9|f6c63a|8|s|Aliança do Tocantins|-11.31|-48.94|Ipirangão|3000|pb/b2/IpirangaDeAliançaEC.png
`;
const BRX_O = {
  SP: 'Palmeiras|Corinthians|São Paulo|Santos|Bragantino|Novorizontino|Mirassol|São Bernardo|Botafogo-SP|Capivariano|Primavera|Guarani|Noroeste|Portuguesa|Ferroviária|Juventus-SP|Ponte Preta|Velo Clube|Água Santa|+|Inter de Limeira|Ituano|+|+|+|Santo André|+|São José-SP|+|+|+|XV de Piracicaba|São Caetano|União São João|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  RJ: 'Flamengo|Fluminense|Botafogo|Vasco|Volta Redonda|Madureira|Bangu|Nova Iguaçu|Boavista|Portuguesa-RJ|Americano|Sampaio Corrêa-RJ|+|+|+|+|+|+|+|+|+|+|Maricá|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  RS: 'Grêmio|Internacional|Juventude|Caxias|Ypiranga|Brasil de Pelotas|São José-RS|Novo Hamburgo|Guarany de Bagé|São Luiz|+|+|Pelotas|Avenida|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  PR: 'Athletico-PR|Coritiba|Operário-PR|Maringá|Londrina|Cianorte|Azuriz|Cascavel|São Joseense|Paraná|+|+|+|+|+|Rio Branco-PR|+|+|+|+|+|+|+|+|+|+',
  MG: 'Cruzeiro|Atlético-MG|América-MG|Athletic|Tombense|Pouso Alegre|Uberlândia|URT|North|+|+|+|Caldense|Villa Nova|Democrata-GV|Ipatinga|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  SC: 'Criciúma|Chapecoense|Avaí|Figueirense|Brusque|Marcílio Dias|Hercílio Luz|Barra|Concórdia|+|+|Joinville|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  GO: 'Vila Nova|Goiás|Atlético-GO|Aparecidense|Anápolis|Goiatuba|Agro|Anapolina|+|+|+|+|+|+|+|+|Goiânia|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  PA: 'Remo|Paysandu|Águia de Marabá|Castanhal|Tuna Luso|Bragantino-PA|Cametá|Capitão Poço|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  BA: 'Bahia|Vitória|Jacuipense|Juazeirense|Barcelona de Ilhéus|Porto-BA|Jequié|+|+|+|+|+|+|+|+|Atlético de Alagoinhas|Bahia de Feira|+|+|+|+|+|+|+|+|+|+|+',
  CE: 'Fortaleza|Ceará|Ferroviário|Floresta|Maracanã-CE|Horizonte|Iguatu|Icasa|+|+|Atlético-CE|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  PE: 'Sport|Náutico|Santa Cruz|Retrô|Central|Decisão|+|+|+|Afogados|+|+|+|Salgueiro|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  SE: 'Confiança|Sergipe|Itabaiana|Lagarto|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  PB: 'Botafogo-PB|Treze|Campinense|Sousa|Serra Branca|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  AM: 'Amazonas|Manaus|Nacional-AM|Manauara|+|+|+|+|+|+|+|Princesa do Solimões|+|+|+|+|+|+|+|+',
  AC: 'Rio Branco-AC|Galvez|Santa Cruz-AC|+|+|+|+|+|+|+|+|+|+|+|+|+',
  AL: 'CRB|CSA|ASA|CSE|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  AP: 'Trem|Ypiranga-AP|Santos-AP|São José-AP|Oratório|+|+|+|+|+|+|+|+|+|+|+',
  DF: 'Brasiliense|Gama|Ceilândia|Capital-DF|Real Brasília|Sobradinho|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  ES: 'Rio Branco-ES|Real Noroeste|Porto Vitória|Vitória-ES|Serra|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  MA: 'Sampaio Corrêa|Maranhão|Moto Club|IAPE|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  MT: 'Cuiabá|Mixto|Operário-VG|Luverdense|União Rondonópolis|Sport Sinop|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  MS: 'Operário-MS|Costa Rica-MS|Bataguassu|Naviraiense|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  PI: 'Altos|Fluminense-PI|Parnahyba|Atlético-PI|Piauí|+|+|River-PI|+|+|+|+|+|+|+|+|+|+',
  RN: 'ABC|América-RN|Potiguar|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+',
  RO: 'Porto Velho|Ji-Paraná|Rondoniense|Guaporé|Real Ariquemes|+|+|+|+|+|+|+|+|+',
  RR: 'São Raimundo-RR|GAS|Baré|+|+|+|+|+|+|+',
  TO: 'Tocantinópolis|União-TO|Gurupi|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+|+'
};

// ---------- clubes ----------
// [nome, sigla, UF, cor1, cor2, força, desenho, cidade, lat, lon, estádio, lugares]
const BRX = BRX_T.trim().split('\n').map(l => { const c = l.split('|'); c[3] = '#' + c[3]; c[4] = '#' + c[4]; c[5] = +c[5]; c[8] = +c[8]; c[9] = +c[9]; c[11] = +c[11] || 0; return c; });
const BRX_S = new Set(BRX.map(c => c[0]));
BRX.forEach(c => {
  CITY[c[0]] = [c[7], c[8], c[9]]; OFC[c[0]] = c[12];
  ARX[c[0]] = [c[10] || 'Estádio ' + c[0], c[11] || Math.round((1500 + c[5] * 250) / 500) * 500];
});
'São Vicente|Jaboticabal|Colorado Caieiras|Assisense|Tupã|Araruama|São Cristóvão|SE Belford Roxo|Búzios|Andraus|Social|Umuarama|Jacobina|Maguary-PE|Atlético-PE|Chã Grande|Sete de Junho|São Paulo Crystal|RB do Norte|Santa Maria-DF|Valparaíso|Aracruz|Santa Inês|Campoverdense|Maracaju|4 de Julho|Potiguar de Parnamirim'.split('|').forEach(n => { OFX[n] = 'k'; }); OFX['Caicó'] = 'kf';   // escudos com fundo liso, que é recortado
{ const nx = {}; BRX.forEach(c => { (nx[c[2]] = nx[c[2]] || []).push(c[0]); }); Object.keys(BRX_O).forEach(u => { BRX_O[u] = BRX_O[u].split('|').map(n => n === '+' ? nx[u].shift() : n); }); }   // '+' = o próximo clube novo do estado
// posição na lista de clubes de uma carreira nova (mesma ordem de addNew): serve para escolher o clube antes de o mundo existir
const nbId = j => lowId(LOW.length + j), brxId = j => lowId(LOW.length + NEWBR.length + NEWSA.length + NEWEU.length + NEWWD.length + NEWL2.length + j);
const brxTop = uf => { const l = NEWBR.map((c, j) => [c, nbId(j)]).filter(x => x[0][7] === 5).concat(BRX.map((c, j) => [c, brxId(j)])).filter(x => x[0][2] === uf); return l.sort((a, b) => b[0][5] - a[0][5])[0][1]; };
function brxTag(t) {   // divisão do estadual em que o clube começa
  const L = BRX_O[t.uf], i = L ? L.indexOf(t.name) : -1; if (i < 0) return COMPS['u' + t.uf].n; let a = 0; const s = epSizes(t.uf, L.length);
  for (let n = 0; n < s.length; n++) if (i < (a += s[n])) return COMPS[epK(t.uf, n)].n; return COMPS['u' + t.uf].n;
}
function addBrx(has) {   // chamada no fim de addNew: os clubes entram sem série nacional e com elenco enxuto
  BRX.forEach(c => { if (!has.has(c[0])) nwTeam({ name: c[0], short: c[1], uf: c[2], c1: c[3], c2: c[4], rep: c[5], pat: c[6], div: 5, lite: 1, pop: R.clamp(c[5] * .85 + R.rnd(-3, 3), 10, 98), money: startMoney(c[5]), price: 20 }); });
}
// o clube do técnico nunca fica com elenco enxuto; e quem começa num clube sem série nacional entra na Série D, no lugar do mais fraco (de preferência do mesmo estado)
function brxMe(t, first) {
  if (!t || t.ext || t.foreign) return;
  if (t.lite) { delete t.lite; const n = {}; t.squad.forEach(i => { const p = P(i); n[p.pos] = (n[p.pos] || 0) + 1; }); for (const pos in COMP) for (let i = n[pos] || 0; i < COMP[pos]; i++) t.squad.push(mkPlayer(pos, bov(t) + R.rnd(-10, 4), ageRand(), t.id, { name: nameFor(t) }).id); }
  if (first && t.div === 5) { const d = G.teams.filter(x => x.div === 4 && !x.ext && !x.foreign && !hum(x.id)).sort((a, b) => (b.uf === t.uf) - (a.uf === t.uf) || a.rep - b.rep)[0]; if (d) { d.div = 5; t.div = 4; } }
}

// ---------- divisões dos estaduais ----------
// G.epy[UF] = todos os clubes do estado em ordem; as divisões são fatias dessa lista. No fim do ano, 2 sobem e 2 caem em cada uma.
// Chaves: a 1ª divisão continua 'est' (estado do técnico) ou 'uSP'; as de baixo são 'uSP2', 'uSP3'... para todos.
const EP_T1 = { SP: 16, RJ: 12, MG: 12, RS: 12, PR: 12, SC: 12, GO: 12, PA: 12, BA: 10, CE: 10, PE: 10, SE: 10, PB: 10 };
const EP_NM = { SP: ['Série A2', 'Série A3', 'Série A4', 'Segunda Divisão', 'Série B'], RJ: ['Série A2', 'Série B1', 'Série B2'], MG: ['Módulo II', 'Segunda Divisão', 'Terceira Divisão'], RS: ['Série A2', 'Série B', 'Série C'], SC: ['Série B', 'Série C'], CE: ['Série B', 'Série C', 'Série D'], PE: ['Série A2', 'Série A3'], SE: ['Série A2', 'Série A3'] };
function epSizes(uf, n) {   // tamanho de cada divisão, sempre par; se sobrar um clube, ele fica de fora naquele ano
  const a = [], t1 = EP_T1[uf] || 8; n -= n % 2; if (n < 4) return n ? [n] : []; if (n - t1 < 4) { if (n <= 16) return [n]; }
  a.push(t1); let r = n - t1; if (uf === 'SP') while (r > 30) { a.push(16); r -= 16; }
  const k = Math.max(1, Math.ceil(r / (uf === 'SP' ? 16 : 12))), p = r / 2; for (let i = 0; i < k; i++) a.push(2 * (Math.floor(p / k) + (i < p % k ? 1 : 0)));
  return a;
}
const epK = (uf, i) => 'u' + uf + (i ? i + 1 : '');
FEDS.forEach(f => { const u = f[0], n = epSizes(u, BRX_O[u].length).length; for (let i = 1; i <= n; i++) { const k = epK(u, i); UF2[k] = u; LGO[k] = LGO['u' + u]; NWMASC.add(k); NWW[k] = .05;   // uma divisão a mais do que hoje, para saves com mais clubes
  COMPS[k] = { n: f[1].replace('Campeonato ', '') + ' ' + ((EP_NM[u] || [])[i - 1] || (i + 1) + 'ª Divisão'), r: 'UF', t: 'G', ic: LGO[k] }; CONTN[k] = COMPS[k].n; } });
CP.est2 = [.02, .01, .1, .1, .2, .4];
function epList(uf) {   // ordem do estado, criada na primeira temporada e completada quando entra clube novo
  const E = G.epy = G.epy || {}, all = fedPool(uf), ok = new Set(all);
  let L = E[uf];
  if (!L) {
    const id = {}; all.forEach(i => { id[T(i).name] = i; }); L = BRX_O[uf].map(n => id[n]).filter(Boolean);
    if (G.year > Y0) { const n = epSizes(uf, all.length)[0] || 0, keep = i => hum(i) || T(i).div <= 3; L.slice(n).filter(keep).forEach(i => { const o = L.slice(0, n).filter(x => !keep(x)).sort((a, b) => T(a).rep - T(b).rep)[0]; if (!o) return; const a = L.indexOf(i), b = L.indexOf(o); L[a] = o; L[b] = i; }); }   // save antigo: quem é grande ou é seu fica na 1ª divisão
  }
  L = [...new Set(L)].filter(i => ok.has(i)); const has = new Set(L); all.forEach(i => { if (!has.has(i)) L.push(i); });
  return (E[uf] = L);
}
const epTiers = uf => { const L = epList(uf), s = epSizes(uf, L.length); let a = 0; return s.map(n => L.slice(a, a += n)); };
const epC = (uf, i) => i ? (G.cx || {})[epK(uf, i)] : estOf(uf);
function epRank(C) {   // classificação final: campeão, vice e o resto pela pontuação (sem grupos, pela fase em que saiu)
  const g = C.groups ? C.groups.flat().sort((a, b) => { const x = C.st[a], y = C.st[b]; return y.p - x.p || y.v - x.v || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || T(b).rep - T(a).rep; }) : C.hist.slice().reverse().flatMap(h => h.ties.map(t => t.w === t.h ? t.a : t.h));
  return [...new Set([C.champ, C.vice].concat(g, C.teams))].filter(i => i && T(i));
}
function epMove() {   // fim do ano: acesso e queda
  if (!G.epy) return; const my = me(), ups = [], dws = [];
  FEDS.forEach(f => {
    const uf = f[0]; if (!G.epy[uf]) return; const L = epList(uf), s = epSizes(uf, L.length); let a = 0;
    const R0 = s.map((n, i) => { const t = L.slice(a, a += n), C = epC(uf, i); if (!C || !C.champ) return null; const r = epRank(C).filter(x => t.includes(x)); return r.concat(t.filter(x => !r.includes(x))); });
    const N = R0.map((r, i) => r || L.slice(s.slice(0, i).reduce((x, y) => x + y, 0)).slice(0, s[i])), out = N.map(r => r.slice());
    for (let i = 0; i + 1 < N.length; i++) { if (!R0[i] || !R0[i + 1]) continue; const q = N[i].length < 8 || N[i + 1].length < 6 ? 1 : 2, dn = N[i].slice(-q), up = N[i + 1].slice(0, q);
      out[i] = out[i].filter(x => !dn.includes(x)).concat(up); out[i + 1] = dn.concat(out[i + 1].filter(x => !up.includes(x)));
      up.forEach(x => { if (T(x).div === 5) T(x).rep = R.clamp(T(x).rep + 1, 5, 30); ups.push([x, uf, i]); }); dn.forEach(x => { if (T(x).div === 5) T(x).rep = R.clamp(T(x).rep - 1, 5, 99); dws.push([x, uf, i + 1]); }); }
    G.epy[uf] = [].concat(...out, L.slice(a));
  });
  if (!my || my.ext || my.foreign) return; const nm = (uf, i) => COMPS[epK(uf, i)].n, u = ups.find(x => x[0] === my.id), d = dws.find(x => x[0] === my.id);
  if (u) pushNews('Acesso no estadual: seu clube disputa o ' + nm(u[1], u[2]) + ' em ' + (G.year + 1) + '!', 'title'); else if (d) pushNews('Queda no estadual: seu clube disputa o ' + nm(d[1], d[2]) + ' em ' + (G.year + 1) + '.', 'result');
  const l = ups.filter(x => x[1] === my.uf && x[2] === 0 && x[0] !== my.id).map(x => T(x[0]).name); if (l.length) pushNews('Sobem para o ' + nm(my.uf, 0) + ' em ' + (G.year + 1) + ': ' + l.join(' e ') + '.', 'club');
}
// formato pela quantidade de clubes: 10 ou mais, 2 grupos que se cruzam; 6 e 8, turno único; 4, mata-mata
function epMake(k, uf, ids, i) {
  ids = ids.slice().sort((a, b) => T(b).rep - T(a).rep); const x = { uf, niv: i + 1, pz: i ? CP.est2 : CP.est }, n = ids.length;
  if (n >= 10) { const g = drawGroups(ids, 2, { key: () => 1, max: () => 99 }); return mkC2(k, { groups: g, fix: crossFix(g[0], g[1]), ko: ['Semifinal', 'Final'], legs: [2, 2], x: Object.assign(x, { adv: 'ss' }) }); }
  if (n >= 6) return mkC2(k, { groups: [ids], fix: roundRobin(ids).slice(0, n - 1), ko: ['Semifinal', 'Final'], legs: [2, 2], x: Object.assign(x, { lp: 1, adv: 'est8' }) });
  return n < 4 ? null : mkC2(k, { teams: ids, ko: ['Semifinal', 'Final'], legs: [2, 2], ties: [newTie(ids[3], ids[0]), newTie(ids[2], ids[1])], x });
}
const epFase = C => C.pl ? 'Fase de liga' : C.lp ? 'Fase de classificação' : C.groups ? 'Fase de grupos' : 'Semifinal';
function epBuild(mine) {   // chamada por buildEst2: todas as divisões de todos os estados
  FEDS.forEach(f => { const uf = f[0]; epTiers(uf).forEach((ids, i) => { const k = !i && uf === mine ? 'est' : epK(uf, i), C = i || ids.length !== 16 || uf !== 'SP' ? epMake(k, uf, ids, i) : estPl(k, ids);
    if (!C || (i && !COMPS[k])) return; G.cx[k] = C; if (C.teams.includes(G.me)) enter(k, epFase(C)); }); });
}
// divisões de acesso sem clube de técnico rodam caladas: sem notícias, prêmios nem remarcação de jogos (são umas 60 competições ao mesmo tempo)
const epQt = ev => ev.type === 'x' && ev.k in UF2 && !!(G.cx && G.cx[ev.k]) && !G.cx[ev.k].teams.some(hum);
function epRun(ev, out) { const o = NWQ.on; NWQ.on = false; try { runEv0(ev, out); } finally { NWQ.on = o; } }
const brxOrd = l => l.flatMap(k => k in UF2 ? [] : k === 'est' ? [k].concat(Object.keys(UF2)) : [k]);   // na lista de campeonatos, as divisões de baixo vêm logo depois do estadual
const epTxt = C => { const n = C.teams.length, d = COMPS['u' + C.uf + (C.niv > 1 ? C.niv : '')], lo = COMPS[epK(C.uf, C.niv)] && G.cx[epK(C.uf, C.niv)], q = n < 8 ? 1 : 2;
  return n + ' clubes. ' + (C.groups && C.groups.length === 2 ? 'Dois grupos: cada clube enfrenta os do outro grupo em turno único, e os 2 melhores de cada um vão à semifinal.' : C.groups ? 'Turno único; os 4 melhores vão à semifinal.' : 'Mata-mata desde a semifinal.') + ' Semifinal e final em ida e volta, de janeiro a março.' + (C.niv > 1 ? ' O campeão e o vice sobem para o ' + COMPS[epK(C.uf, C.niv - 2)].n + '.' : ' A campanha vale vaga na Copa do Brasil do ano seguinte.') + (lo ? q === 1 ? ' O último colocado cai.' : ' Os 2 últimos caem.' : ''); };
function epTabs(k) {   // botões para trocar de divisão na tela do estadual
  const C = G.cx && G.cx.est, uf = k === 'est' ? C && C.uf : isUF(k) ? k.slice(1, 3) : null; if (!uf || !G.epy) return ''; const own = C && C.uf === uf;
  const ks = [own ? 'est' : 'u' + uf]; for (let i = 1; G.cx[epK(uf, i)]; i++) ks.push(epK(uf, i)); return ks.length < 2 ? '' : subs(ks.map((x, i) => [x, i ? COMPS[x].n.replace(fedName(uf).replace('Campeonato ', '') + ' ', '') : '1ª Divisão']), k, 'ck');
}
if (OF_LIB) BRX.forEach(c => { const f = ofPack(c[0]); if (f && !OFR.test(OFX[c[0]] || '')) _ofu[c[0]] = 'esc/' + f; });   // no APK a imagem já vem no app
if (!G) render();   // a tela inicial espera a lista de clubes

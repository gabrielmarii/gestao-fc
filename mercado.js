// ===================== MERCADO MUNDIAL =====================
// O clube do usuário pode contratar de qualquer clube do jogo, de qualquer país (antes, quem treinava no Brasil só via Brasil e América do Sul).
// As propostas que ele recebe e o mercado entre os clubes da máquina seguem as regras de sempre (outMkt e rivais.js).
// Online: compras passam por tryBuy, que roda só no aparelho de quem comprou e chega pronto aos outros.
const MWN = {   // país do clube pela sigla em t.uf: [nome, região]. PE é Peru nos clubes estrangeiros e Pernambuco nos brasileiros
  BR: ['Brasil', 0], AR: ['Argentina', 1], BO: ['Bolívia', 1], CL: ['Chile', 1], CO: ['Colômbia', 1], EC: ['Equador', 1], PY: ['Paraguai', 1], PE: ['Peru', 1], UY: ['Uruguai', 1], VE: ['Venezuela', 1],
  GER: ['Alemanha', 2], AUT: ['Áustria', 2], AZE: ['Azerbaijão', 2], BEL: ['Bélgica', 2], BUL: ['Bulgária', 2], KAZ: ['Cazaquistão', 2], CYP: ['Chipre', 2], CRO: ['Croácia', 2], DEN: ['Dinamarca', 2], SCO: ['Escócia', 2], SVK: ['Eslováquia', 2], SVN: ['Eslovênia', 2], ESP: ['Espanha', 2], FRA: ['França', 2], GRE: ['Grécia', 2], NED: ['Holanda', 2], HUN: ['Hungria', 2], ENG: ['Inglaterra', 2], IRL: ['Irlanda', 2], ISR: ['Israel', 2], ITA: ['Itália', 2], NOR: ['Noruega', 2], POL: ['Polônia', 2], POR: ['Portugal', 2], ROU: ['Romênia', 2], SRB: ['Sérvia', 2], SWE: ['Suécia', 2], SUI: ['Suíça', 2], CZE: ['Tchéquia', 2], TUR: ['Turquia', 2], UKR: ['Ucrânia', 2],
  MEX: ['México', 3], USA: ['Estados Unidos', 3], KSA: ['Arábia Saudita', 4], KOR: ['Coreia do Sul', 4], UAE: ['Emirados Árabes', 4], JPN: ['Japão', 4], RSA: ['África do Sul', 5], EGY: ['Egito', 5], MAR: ['Marrocos', 5], TUN: ['Tunísia', 5], NZL: ['Nova Zelândia', 6]
};
const MWR = ['Brasil', 'América do Sul', 'Europa', 'América do Norte', 'Ásia', 'África', 'Oceania'];
const mwBr = t => !t.foreign && (!t.ext || t.ext === 'NE' || t.ext === 'VD');
const mwC = t => mwBr(t) ? 'BR' : t.uf;   // sigla do país do clube
const mwNm = t => (MWN[mwC(t)] || [t.uf])[0];
const mwFl = (t, h) => flag(mwNm(t), h || 10);
function mwIn(p, f) {   // filtro de país do mercado: 'all', 'r' + região ou sigla do país
  if (!f || f === 'all') return true; if (!p.club) return false; const c = mwC(T(p.club)); return f[0] === 'r' ? !!MWN[c] && MWN[c][1] === +f.slice(1) : c === f;
}
function mwSel(cur) {   // lista de países que têm clubes neste save, por região
  const on = new Set(G.teams.map(mwC)), o = (v, l) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`;
  return `<select class="sel" data-c="mk" data-k="cty" aria-label="País do clube" style="flex:1 1 260px;max-width:420px">${o('all', '🌍 Todos os países')}${o('BR', 'Brasil')}${MWR.slice(1).map((r, i) => {
    const l = Object.keys(MWN).filter(c => MWN[c][1] === i + 1 && on.has(c)).sort((a, b) => MWN[a][0].localeCompare(MWN[b][0], 'pt')); return l.length ? `<optgroup label="${r}">${l.length > 1 ? o('r' + (i + 1), r + ': todos') : ''}${l.map(c => o(c, MWN[c][0])).join('')}</optgroup>` : '';
  }).join('')}</select>`;
}
// ---------- preço para o seu clube ----------
// Os preços do jogo foram medidos com o dinheiro do futebol brasileiro: sem ajuste, um clube rico da Série A comprava meia seleção do mundo.
// Clube de fora da América do Sul cobra um extra pelas estrelas (overall acima de 78), que não cai com a idade como o valor cai.
const MWK = .12;
function askMe(p) {
  const a = askOf(p), t = p.club ? T(p.club) : null; if (!t || !t.ext || mwBr(t) || !rvOn() || me().lg) return a;
  return a + .3 * Math.exp(.1 * (p.ovr - 40)) * MWK * Math.max(0, p.ovr - 78);
}
const mwTx = p => askMe(p) - askOf(p) > .5 ? `<div class="mu" style="font-size:12px;margin-top:4px">O ${T(p.club).name} cobra mais que o valor para liberar uma estrela ao futebol ${me().foreign ? 'sul-americano' : 'brasileiro'}.</div>` : '';
function mwNo(p, loan) {   // por que o clube não negocia agora (null = negocia)
  const t = p && p.club ? T(p.club) : null; if (!t || hum(t.id)) return null;
  if (t.squad.length <= 14) return t.name + ' está com o elenco curto e não libera mais ninguém agora.';
  if (p.pos === 'GL' && t.squad.filter(i => P(i).pos === 'GL').length <= 1) return t.name + ' só tem ' + p.name + ' no gol e não negocia.';
  if (loan && t.ext && !mwBr(t) && p.ovr >= rvCut(t).b) return t.name + ' não empresta titular. Só aceita vender.';
  return null;
}
// ---------- Seleção Brasileira ----------
// O jogo não guarda a nacionalidade. Quem vem de clube de fora fica marcado (p.xf) e não é convocado, a não ser os brasileiros desta lista.
const MWB = new Set('Abner,Alisson,Andrey Santos,André,Antony,Arthur,Bento,Bruno Guimarães,Caio Henrique,Carlos Augusto,Casemiro,Danilo,Diego Carlos,Douglas Luiz,Ederson,Éderson,Emerson,Emerson Royal,Endrick,Estêvão,Evanilson,Éder Militão,Fabinho,Gabriel Jesus,Gabriel Magalhães,Gabriel Martinelli,Gabriel Sara,Galeno,Gleison Bremer,Igor Jesus,Igor Paixão,Igor Thiago,Jair Cunha,Joelinton,João Gomes,João Pedro,Kaio Jorge,Lucas Beraldo,Lucas Paquetá,Lucas Perri,Malcom,Marcos Leonardo,Marquinhos,Matheus Cunha,Morato,Murillo,Natan,Neto,Neymar,Otávio,Pepê,Raphinha,Rayan,Richarlison,Rodrygo,Roger Ibañez,Savinho,Vanderson,Vinícius Júnior,Vitor Reis,Vitor Roque,Wesley,Yan Couto'.split(','));
function mwMark(p, toId) {   // chamado em transfer(): igual em todos os aparelhos da sala online
  const f = p.club != null ? T(p.club) : null, t = toId ? T(toId) : null; if (f && t && !mwBr(f) && mwBr(t) && !p.cp && !p.xf && !p.brz && !MWB.has(p.name)) p.xf = 1;
  else if (f && t && mwBr(f) && !mwBr(t) && !p.xf) p.brz = 1;   // saiu do Brasil: se voltar, continua podendo ser convocado
}

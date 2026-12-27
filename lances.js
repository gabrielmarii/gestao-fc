/* Gestão FC: jogadas em etapas na partida ao vivo (comando técnico, liveCoach em index.html).
   No ataque você conduz o lance: passar, driblar, abrir na ponta, cruzar ou chutar, e no chute escolhe onde bater e a hora certa da força.
   Na defesa, escolhe como parar o ataque e, se ele passar, o canto do goleiro. Cada tela dá uma pista: a leitura certa vale mais que as outras.
   Aqui ficam as regras e o desenho dos botões; quem conta o gol, anota e anima é o liveCoach (ljStep, ljFin) com o campo (pc.step, pc.lose).
   Falta, escanteio e pênalti seguem em LV_Q. O confronto online não usa este arquivo.
   Jogada (a): { lj: 1, d: defesa?, z: zona, p: quem está com a bola, n: passos dados, k: pista, aim: mira aberta, by: quem deu o passe, lv: vantagem do time (-.1 a .1) } */
'use strict';
const LJ_T = 9, LJ_TA = 8;   // segundos para escolher a jogada e para chutar
const LJ_A = {   // ações do ataque: [ícone, nome]
  pas: ['👟', 'Passar'], dri: ['🌀', 'Driblar'], pon: ['↗️', 'Abrir na ponta'], cru: ['🎯', 'Cruzar'], chu: ['🥅', 'Chutar'], cav: ['🪶', 'Cavadinha']
};
const LJ_Z = {   // far: distância do chute; o: opções; to: para onde a jogada vai; c: pistas [texto, melhor opção]
  meio: { n: 'Contra-ataque', far: 2, x: .66, o: ['pas', 'dri', 'pon', 'chu'], to: { pas: 'ent', dri: 'ent', pon: 'lado' }, c: [['Dois marcadores fecham em cima dele e tem gente livre na frente.', 'pas'], ['Só um zagueiro no caminho, lento e já cansado.', 'dri'], ['O meio está congestionado, mas o corredor está vazio.', 'pon'], ['O goleiro está adiantado e ninguém sai na bola.', 'chu']] },
  lado: { n: 'Bola na ponta', far: 1, x: .84, o: ['cru', 'dri', 'pas', 'chu'], to: { dri: 'ent', pas: 'ent' }, c: [['A área está cheia de camisas do seu time.', 'cru'], ['O lateral deu o lado de dentro para o corte.', 'dri'], ['A zaga afundou e a entrada da área ficou livre.', 'pas'], ['O goleiro largou o primeiro pau esperando o cruzamento.', 'chu']] },
  ent: { n: 'Na entrada da área', far: 1, x: .77, o: ['chu', 'pas', 'dri', 'pon'], to: { pas: 'area', dri: 'area', pon: 'lado' }, c: [['A defesa recuou e deixou espaço para o chute.', 'chu'], ['Um companheiro se mexe nas costas da zaga.', 'pas'], ['O zagueiro veio seco, com o corpo todo aberto.', 'dri'], ['Todo mundo fechou o meio e a ponta ficou sozinha.', 'pon']] },
  area: { n: 'Cara a cara com o goleiro', far: 0, x: .87, o: ['chu', 'dri', 'pas', 'cav'], to: {}, c: [['O goleiro ficou plantado debaixo das traves.', 'chu'], ['O goleiro está perdido no meio do caminho.', 'dri'], ['O goleiro fechou o ângulo, mas tem companheiro livre do lado.', 'pas'], ['O goleiro já está caindo antes da hora.', 'cav']] }
};
const LJ_DA = { bot: ['🦵', 'Dar o bote'], cer: ['🧱', 'Cercar e atrasar'], lin: ['✋', 'Fechar o passe'], fal: ['🚫', 'Fazer a falta'], dob: ['👥', 'Dobrar a marcação'], tra: ['🛑', 'Travar o chute'], sai: ['🧤', 'Goleiro sai nos pés'] };
const LJ_D = {
  meio: { n: 'Contra-ataque do rival', x: .66, o: ['bot', 'cer', 'lin', 'fal'], c: [['Ele adiantou demais a bola.', 'bot'], ['São três deles contra dois seus.', 'cer'], ['Ele procura o companheiro que corre nas costas da zaga.', 'lin']] },
  lado: { n: 'Rival na ponta', x: .84, o: ['dob', 'lin', 'bot', 'fal'], c: [['Ele encara o lateral e chama para o drible.', 'dob'], ['Ele levantou a cabeça e olha para a área.', 'lin'], ['Ele dominou mal, colado na linha.', 'bot']] },
  area: { n: 'Rival dentro da área', x: .86, o: ['tra', 'cer', 'sai'], c: [['Ele demora para armar o chute.', 'tra'], ['Ele está de costas para o gol.', 'cer'], ['A bola escapou um pouco do pé dele.', 'sai']] }
};
const ljR = l => l[Math.floor(Math.random() * l.length)], ljCl = (v, a, b) => v < a ? a : v > b ? b : v, LJ_L = ['no canto esquerdo', 'no meio', 'no canto direito'];
const ljSet = (a, z) => { a.z = z; a.k = ljR((a.d ? LJ_D : LJ_Z)[z].c); a.aim = null; return a; };
function ljNew(d, s, p, lv, mate) {   // mate(p, ponta): outro jogador do mesmo time, de preferência de lado quando ponta = 1
  const a = { lj: 1, d, s, p, lv, mate, n: 0, by: null, tx: '' };
  ljSet(a, ljR(d ? ['meio', 'lado', 'area'] : ['meio', 'meio', 'lado', 'ent', 'area'])); if (a.z === 'lado') a.p = mate(p, 1); ljNext(a); return a;
}
const ljNm = p => p && p.name ? nwe(p.name) : 'o companheiro';
function ljNext(a) { a.m = a.mate(a.p, 0); a.w = a.mate(a.p, 1); }   // quem recebe o passe e quem está aberto na ponta
const ljOpt = a => (a.d ? LJ_D : LJ_Z)[a.z].o;
const ljN = a => a.aim ? a.d ? 3 : 6 : ljOpt(a).length;
function ljAim(a, o) {   // abre a mira. gk: onde o goleiro parece estar; re: onde ele vai estar de verdade
  const gk = Math.floor(Math.random() * 3), q = a.d ? .6 : .72;
  a.aim = Object.assign({ gk, re: Math.random() < q ? gk : Math.floor(Math.random() * 3), far: a.d ? 0 : LJ_Z[a.z].far, b: 0 }, o); return { next: 1 };
}
// uma escolha: devolve { next } (a jogada continua) ou { o: 'g' | 'sv' | 'wd' | 'lost', tx } (acabou). pw: força do chute, de -1 (fraco) a 1 (forte)
function ljDo(a, i, pw) {
  if (a.aim) return a.d ? ljSave(a, i) : ljShoot(a, i, pw || 0);
  const k = ljOpt(a)[i], good = k === a.k[1]; a.last = k; a.good = good; return a.d ? ljDef(a, k, good) : ljAtk(a, k, good);
}
function ljAtk(a, k, good) {
  const nm = ljNm(a.p), hit = p => Math.random() < ljCl(p + a.lv, .15, .95), tip = good ? '' : ' Havia opção melhor';
  if (k === 'chu') return ljAim(a, { b: good ? .05 : 0, tx: nm + ' arma o chute.' });
  if (k === 'cav') return hit(good ? .62 : .26) ? { o: 'g', tx: '' } : { o: Math.random() < .6 ? 'sv' : 'wd', tx: good ? 'A cavadinha não entrou por pouco.' : 'O goleiro não caiu na cavadinha.' + tip };
  if (!hit((good ? .88 : .7) - a.n * .04)) return { o: 'lost', tx: { pas: `✂️ O passe de ${nm} foi cortado.`, dri: `🦵 ${nm} perdeu a bola no drible.`, pon: `✂️ A bola de ${nm} para a ponta saiu errada.`, cru: `🙆 A zaga afasta o cruzamento de ${nm}.` }[k] + tip };
  a.n++; const z0 = a.z;
  if (k === 'cru') { a.by = a.p; a.p = a.m; ljNext(a); return ljAim(a, { b: good ? .05 : 0, cab: 1, far: 1, tx: `${ljNm(a.by)} cruza e ${ljNm(a.p)} sobe para cabecear.` }); }
  if (k === 'dri') { a.by = null; if (z0 === 'area') return ljAim(a, { open: 1, tx: `${nm} passou pelo goleiro! É só empurrar.` }); ljSet(a, LJ_Z[z0].to.dri); a.tx = `✅ ${nm} deixou o marcador para trás.`; }
  else { const q = k === 'pon' ? a.w : a.m; a.by = a.p; a.p = q; ljNext(a); if (z0 === 'area') { ljAim(a, { b: .12, tx: `${ljNm(a.p)} recebe livre, com o goleiro atrasado.` }); a.aim.re = a.aim.gk; return { next: 1 }; } ljSet(a, LJ_Z[z0].to[k]); a.tx = `✅ ${ljNm(a.p)} recebe${k === 'pon' ? ' aberto na ponta' : ''}.`; }
  if (a.n >= 3) return ljAim(a, { tx: a.tx + ' A marcação chegou, tem que bater agora!' });
  return { next: 1 };
}
function ljShoot(a, c, pw) {
  const m = a.aim, hi = c < 3, col = c % 3, D = Math.abs(col - m.re), t = Math.abs(pw), ok = t < .3, bad = t > .74, f = m.far; a.col = col - 1;
  let on = (hi ? .74 : .89) - f * .08 + a.lv + (ok ? .09 : bad && pw > 0 ? -.32 : 0), sv = [hi ? .7 : .86, hi ? .34 : .46, hi ? .24 : .36][D] + f * .1 - m.b - a.lv - (ok ? .08 : 0) + (bad && pw < 0 ? .28 : 0);
  if (m.open) { on += .06; sv = bad && pw < 0 ? .25 : .03; }
  if (Math.random() >= ljCl(on, .12, .98)) return { o: 'wd', tx: bad && pw > 0 ? 'Pegou forte demais e isolou.' : hi ? 'Tentou o ângulo e mandou para fora.' : 'A bola passou raspando a trave.' };
  if (Math.random() < ljCl(sv, .02, .96)) return { o: 'sv', tx: bad && pw < 0 ? 'O chute saiu fraco, fácil para o goleiro.' : D === 0 ? 'O goleiro estava bem nesse canto.' : 'Que defesa! O goleiro voou no canto.' };
  return { o: 'g', tx: '' };
}
function ljDef(a, k, good) {
  const nm = ljNm(a.p), to = o => { const r = ljAim(a, o); return r; };
  if (k === 'fal') return Object.assign(to({ far: 2, tx: `Falta em ${nm}. ${nm} mesmo vai para a cobrança.` }), { foul: 1 });
  if (Math.random() < ljCl((good ? .38 : .17) - a.lv, .05, .7)) return { o: 'lost', tx: '💪 ' + { bot: 'Bote certo: a bola é sua!', cer: 'O rival foi cercado e perdeu a bola.', lin: 'Passe cortado pela sua defesa!', dob: 'Marcação dobrada, a bola é sua!', tra: 'Chute travado pelo zagueiro!', sai: 'Seu goleiro saiu nos pés e ficou com ela!' }[k] };
  return to({ tx: `${nm} ${ljR(['escapou da marcação', 'levou a melhor', 'ganhou o lance'])} e vai chutar.` });
}
function ljSave(a, c) {
  const m = a.aim, ok = c === m.re, f = m.far; a.col = m.re - 1;
  if (Math.random() < ljCl((ok ? .14 : .74) - f * (ok ? .04 : .17) + a.lv, .03, .85)) return { o: 'g', tx: ok ? 'O goleiro foi no canto certo, mas não alcançou.' : 'O goleiro foi para o lado errado.' };
  return ok || Math.random() < .3 ? { o: 'sv', tx: 'Seu goleiro ' + (ok ? 'leu o chute e defendeu!' : 'ainda buscou a bola!') } : { o: 'wd', tx: 'O rival mandou para fora.' };
}
function ljAuto(a) {   // o auxiliar joga até o fim (partida pulada)
  for (let n = 0; n < 9; n++) { const r = ljDo(a, Math.floor(Math.random() * ljN(a)), Math.random() * 2 - 1); if (r.foul) a.foul = 1; if (r.o) return r; } return { o: 'lost', tx: '' };
}
// ---------- tela ----------
const LJ_GK = '<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M24 40l-5 16M36 40l5 16" stroke="#10151c" stroke-width="7"/><path d="M22 23L7 12M38 23l15-11" stroke="#ffb020" stroke-width="7"/></g><path d="M20 19q10-5 20 0l-2 23H22z" fill="#ffb020"/><circle cx="7" cy="11" r="5" fill="#fff"/><circle cx="53" cy="11" r="5" fill="#fff"/><circle cx="30" cy="10" r="7.5" fill="#c98f68"/><path d="M22.5 9a7.5 7.5 0 0 1 15 0q-7-4-15 0z" fill="#2a1c14"/></svg>';
function ljHtml(a, min) {
  const m = a.aim, Z = (a.d ? LJ_D : LJ_Z)[a.z], cap = a.d ? 'PERIGO' : 'SUA JOGADA', bar = s => `<div class="lvt"><i style="animation-duration:${s}s"></i></div>`;
  if (m) {
    const lb = a.d ? ['⬅️ Esquerda', '⬆️ Meio', '➡️ Direita'] : ['Ângulo esquerdo', 'Alto, no meio', 'Ângulo direito', 'Canto esquerdo', 'Baixo, no meio', 'Canto direito'];
    const h = a.d ? `Seu goleiro: para onde ele vai? O cobrador olhou para ${['a esquerda', 'o meio', 'a direita'][m.gk]}.`.replace('O cobrador', m.far ? 'O cobrador' : 'O atacante') : (m.open ? 'O gol está vazio.' : `Goleiro ${LJ_L[m.gk]}.`) + ' Toque onde bater quando a marca passar pelo verde.';
    return `<div class="lvq ljq"><small>${cap} • ${min}'</small><p><b>${m.tx}</b> ${h}</p><div class="ljg${a.d ? ' df' : ''}">${m.open ? '' : `<span class="ljk" style="left:${a.d ? 50 : 18 + m.gk * 32}%">${LJ_GK}</span>`}${lb.map((l, i) => `<button data-a="lvans" data-i="${i}" aria-label="${l}" title="${l}">${a.d ? l : '<i></i>'}</button>`).join('')}</div>${a.d ? '' : `<div class="ljf"><span>Fraco</span><div id="ljf"><i></i></div><span>Forte</span></div>`}${bar(LJ_TA)}</div>`;
  }
  const A = a.d ? LJ_DA : LJ_A, tx = k => { if (a.d) return A[k][1]; const n = A[k][1]; return k === 'pas' ? (a.z === 'area' ? 'Rolar para ' : 'Passar para ') + ljNm(a.m) : k === 'pon' ? 'Abrir para ' + ljNm(a.w) : k === 'cru' ? 'Cruzar para ' + ljNm(a.m) : k === 'dri' && a.z === 'area' ? 'Driblar o goleiro' : k === 'dri' && a.z === 'lado' ? 'Cortar para o meio' : k === 'chu' && a.z === 'meio' ? 'Chutar de longe' : k === 'chu' && a.z === 'lado' ? 'Chutar sem ângulo' : n; };
  return `<div class="lvq ljq"><small>${cap} • ${min}'</small><h4>${Z.n}</h4><p>${a.tx ? a.tx + ' ' : ''}<b>${ljNm(a.p)}</b> está com a bola. ${a.k[0]}</p><div class="lvo ljo">${Z.o.map((k, i) => `<button data-a="lvans" data-i="${i}"><span>${A[k][0]}</span>${tx(k)}</button>`).join('')}</div>${bar(LJ_T)}</div>`;
}
function ljPow() {   // onde a marca da força estava no toque: o que vale é o que aparece na tela
  const b = $('#ljf'), i = b && b.firstElementChild; if (!i) return Math.random() * 2 - 1; const r = b.getBoundingClientRect(), q = i.getBoundingClientRect(); return r.width ? ljCl((q.left + q.width / 2 - r.left) / r.width * 2 - 1, -1, 1) : 0;
}
document.head.insertAdjacentHTML('beforeend', `<style>
.ljq p b{color:var(--tx)}.ljo{grid-template-columns:1fr 1fr}.ljo button{line-height:1.15;min-width:0;overflow-wrap:anywhere}.ljo span{font-size:19px;flex:0 0 auto}
.ljg{position:relative;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;height:clamp(80px,35cqh,190px);max-width:460px;margin:0 auto;border:5px solid #f4f7fa;border-bottom:0;border-radius:5px 5px 0 0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.17) 0 1px,transparent 1px 12px),repeating-linear-gradient(90deg,rgba(255,255,255,.17) 0 1px,transparent 1px 12px),linear-gradient(#16324a,#1c5a37);touch-action:manipulation}
.ljg.df{grid-template-rows:1fr}.ljg button{position:relative;z-index:1;border:1px dashed rgba(255,255,255,.3);background:none;color:#fff;font:700 13px var(--ui);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;text-shadow:0 1px 3px #000}.ljg.df button{align-items:flex-start;padding-top:6px}
.ljg button i{width:22px;height:22px;border:2px solid rgba(255,255,255,.85);border-radius:50%;box-shadow:inset 0 0 0 5px transparent,inset 0 0 0 8px rgba(255,255,255,.85)}.ljg button:hover,.ljg button:focus-visible{background:rgba(255,255,255,.2)}
.ljk{position:absolute;bottom:0;height:78%;aspect-ratio:1;transform:translateX(-50%);opacity:.95}.ljk svg{width:100%;height:100%;display:block}
.ljf{display:flex;align-items:center;gap:8px;margin:9px auto 0;max-width:460px;font-size:12px;color:var(--tx2)}.ljf div{position:relative;flex:1;height:14px;border-radius:8px;background:linear-gradient(90deg,#e5484d 0 13%,#f0b429 13% 35%,#2dd36f 35% 65%,#f0b429 65% 87%,#e5484d 87%)}
.ljf i{position:absolute;top:-4px;bottom:-4px;left:50%;width:5px;margin-left:-2.5px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px #10151c;animation:ljf .85s ease-in-out infinite alternate}@keyframes ljf{from{left:1%}to{left:99%}}
.ljw{margin:auto 0;padding:14px;text-align:center;font:600 15px var(--ui)}
@container lvp (max-height:300px){.lvq:not(.ljq) .mu{display:none}.lvq:not(.ljq) .lvo button{min-height:40px}.lvq:not(.ljq) .lvo{gap:5px}.ljq{padding:9px 13px}.ljq h4{font-size:19px}}
@container lvp (max-height:235px){.ljq h4{display:none}.ljq p{font-size:13px;margin:0 0 6px}.ljg{height:clamp(74px,38cqh,110px)}.ljo button{min-height:38px;font-size:13px;padding:4px 8px}}
</style>`);

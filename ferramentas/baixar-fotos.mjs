// Baixa as fotos das tabelas FTD e FTLD do fotos.js, recorta no rosto e guarda em WebP numa pasta, para irem dentro do APK.
// Uso: node ferramentas/baixar-fotos.mjs <pasta> [minutos]   (precisa do convert, do ImageMagick)
// As fotos não entram no repositório: o workflow do APK roda isto antes de compilar. Pode rodar de novo na mesma pasta: só busca o que falta.
import { execFile } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const dir = process.argv[2], limit = Date.now() + (Number(process.argv[3]) || 8) * 60000, run = promisify(execFile);
if (!dir) { console.error('Informe a pasta de destino.'); process.exit(1); }
mkdirSync(dir, { recursive: true });

const PX = 192;   // lado da imagem final: nítida na ficha do jogador sem pesar no APK
const src = readFileSync(new URL('../fotos.js', import.meta.url), 'utf8'), tab = t => { const a = src.indexOf(`const ${t} = \``) + t.length + 10; return src.slice(a, src.indexOf('`;', a)).trim().split('\n').map(l => l.split('|')); };
const jobs = [...new Map([...tab('FTD'), ...tab('FTLD'), ...tab('FTCD')].map(([, , m, b]) => {
  if (!/^[a-z0-9]+(-\d+-\d+)?$/i.test(m) || !/^-?\d+,-?\d+,\d+$/.test(b)) throw new Error('Linha fora do padrão no fotos.js: ' + m);
  return [m, { m, b: b.split(',').map(Number), f: `${m}-${b.replace(/,/g, '_')}-${PX}.webp` }];   // o recorte faz parte do nome: se mudar, baixa de novo
})).values()];
// times da Serie A italiana, pela letra do código (Ia..., Ib...)
const IT = '0ae9210dce6f4f9b9d50aeeb19b0d371 25aecd0eda3e4453aabd9a9d5e7fba0d 3294993c79b14d918ccdc78da0fb90c5 367e70bf50b346209f8a0f16429850cb 4af71b35aab34ad5a7d06148abe66ad6 5bce12d5bd864c2297695d970f92576d 630b1e3631db42498d1b7bc94595c5e0 8c7aa94d22f44738951748e2ccdf319a 8ddc09c1aa73448da2dff953edd95d82 9ba470f39580450fac7654956ba574fa a28236708d214df3a2e2e04ceb7e5c54 a55dcc2058e94976b572262fc564a74c b283fcc0aeda401bb081fcd764e290db b5846a2413804c2e8cab8b773b18370a b70390ba4e3c4bc2947a37617d53e8a3 b7421caff23448c49134fa4f9095ee09 ced7bf0df3a140dfa48138311122133b d0867ddf777c41789ca282b8276002b0 f791dab8f0e4449e9884dd8dbd42dbcc fe6490f2b16e45be9956a1cd04aaf3a2'.split(' ');
// e os da liga saudita (Sa..., Sb..., Sc...)
const SA = '94263b19841944c38cb20892b176c862 ae14a651fb584440979f8c4d02b89428 efdd3327b51d4fbd95b83d784301d411'.split(' ');
const CLUBES = JSON.parse(readFileSync(new URL('fotos-clubes.json', import.meta.url), 'utf8'));   // sites oficiais dos clubes (W...)
const WIKI = new Map(tab('FTW')), wikiUrl = p => {   // Wikimedia Commons (W...): os mesmos endereços do fotos.js, no maior tamanho pronto
  const o = p[0] === '!', [d, ...r] = p.slice(o).split('/'), n = encodeURIComponent(r.join('/')), c = `${d[0]}/${d}/${n}`;
  return o ? `https://upload.wikimedia.org/wikipedia/commons/${c}` : `https://thumb.wikimedia.org/wikipedia/commons/thumb/${c}/960px-${n}${/\.tiff?$/i.test(n) ? '.jpg' : /\.svg$/i.test(n) ? '.png' : ''}`;
};
// mesmos códigos do fotos.js
const url = m => {
  const [i, c = 1, y = 2027] = m.slice(1).split('-');
  return m[0] === 'U' ? `https://img.uefa.com/imgml/TP/players/${c}/${y}/324x324/${i}.jpg`
    : m[0] === 'P' ? `https://resources.premierleague.com/premierleague25/photos/players/110x140/${i}.png`
    : m[0] === 'F' ? `https://s3.eu-west-3.amazonaws.com/ligue1.image/players/${y}/all/player_official_${y}_${c}_${i}-125x125.png`
    : m[0] === 'I' ? `https://media-sdp.legaseriea.it/playerImages/ec93b94f74294dc98ab5bcfd67fc0d88/ed7fdc2a3e7b408b942ec177b7b956b5/${IT[m.charCodeAt(1) - 97]}/home/${m.slice(2)}_left.webp`
    : m[0] === 'S' ? `https://media-sdp.spl.com.sa/playerImages/47d9987fd5044e0dba6c6c1df7d6cfa8/3677a75aaa514e43b2840e7fa367c91d/${SA[m.charCodeAt(1) - 97]}/home/${m.slice(2)}_middle.webp`
    : m[0] === 'L' ? `https://assets.laliga.com/squad/${y}/t${c}/p${i}/1024x1024/p${i}_t${c}_${y}_1_003_000.png`
    : m[0] === 'M' ? `https://images.mlssoccer.com/image/private/w_400,h_400,c_pad,q_auto,f_png/mls/${m.slice(1)}`
    : m[0] === 'A' ? `https://imagecache.365scores.com/image/upload/w_400,q_auto,f_webp/Athletes/${i}`
    : m[0] === 'W' ? CLUBES[m] || wikiUrl(WIKI.get(m))
    : m[0] === 'C' ? `https://www.cbf.com.br/futebol-brasileiro/atletas/campeonato-brasileiro/serie-a/2026/${i}`
    : `https://r2.thesportsdb.com/images/media/player/cutout/${m}.png`;
};
// a foto da CBF vem embutida (base64) nos dados da página do atleta
function cbf(html, id) {
  let f = ''; for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) f += JSON.parse(m[1]);
  const m = new RegExp(`"data":\\{"atleta_id":"${id}".*?"atleta_foto":"([^"]*)"`, 's').exec(f); if (!m) throw new Error('página sem foto');
  let d = m[1]; if (d[0] === '$') { const r = new RegExp(`(?:^|\\W)${d.slice(1)}:T([0-9a-f]+),`).exec(f); if (!r) throw new Error('foto não encontrada na página'); d = f.substr(r.index + r[0].length, parseInt(r[1], 16)); }
  if (!/^data:image\/\w+;base64,/.test(d)) throw new Error('foto em formato desconhecido');
  return Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
}
const have = new Set(readdirSync(dir).filter(f => f.endsWith('.webp') && statSync(join(dir, f)).size > 300));

async function get(j, tent) {
  const tmp = join(tmpdir(), j.m + '.png');
  for (let t = 1; t <= tent && Date.now() < limit; t++) {
    let espera = 0;
    try {
      const r = await fetch(url(j.m), { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; photo-fetch/1.0)' }, signal: AbortSignal.timeout(20000) });
      if (r.ok) {
        writeFileSync(tmp, j.m[0] === 'C' ? cbf(await r.text(), j.m.slice(1)) : Buffer.from(await r.arrayBuffer()));
        const w = Number((await run('identify', ['-format', '%w', tmp])).stdout), [c, y, l] = j.b, s = Math.round(l / 100 * w), sg = v => (v < 0 ? '' : '+') + v;
        await run('convert', [tmp, '-background', 'none', '+repage', '-crop', `${s}x${s}${sg(Math.round(c / 100 * w - s / 2))}${sg(Math.round(y / 100 * w))}!`, '-flatten', '-resize', `${PX}x${PX}`, '-strip', '-quality', '76', join(dir, j.f)]);
        have.add(j.f); rmSync(tmp, { force: true }); return;
      }
      espera = Math.min(90, Number(r.headers.get('retry-after')) || 0) * 1000;
      j.err = 'HTTP ' + r.status; j.espera = espera; if (r.status !== 429 && r.status < 500) return;
    } catch (e) { j.err = e.cause?.code || e.message; }
    if (t < tent) await new Promise(z => setTimeout(z, Math.max((wiki(j) ? 8000 : 2000) * t, espera)));
  }
}
const todo = jobs.filter(j => !have.has(j.f)), n = todo.length;
const fila = (q, n, f) => Promise.all(Array.from({ length: n }, async () => { while (q.length && Date.now() < limit) await f(q.shift()); }));
// A CBF deixa de responder ao GitHub Actions depois de umas cem páginas: vai devagar, dos clubes maiores para os menores, e desiste após 6 falhas seguidas.
// O que faltar entra nas próximas compilações, porque o workflow guarda a pasta em cache.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), real = html.slice(html.indexOf('const REAL = {')), nome = new Map(tab('FTD').map(l => [l[2], l[0].split('/')[0]]));
const pos = m => { const i = real.indexOf(`['${nome.get(m)}'`); return i < 0 ? 1e9 : i; }, cbfs = todo.filter(j => j.m[0] === 'C').map(j => [pos(j.m), j]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
let falhas = 0;
// A Wikimedia responde 429 quando recebe pedidos demais: uma foto por vez, os craques dos Times Clássicos primeiro, espera a cada recusa e para depois de 5: o jogo busca o resto no aparelho.
const wiki = j => url(j.m).includes('.wikimedia.org/'), dorme = ms => new Promise(z => setTimeout(z, Math.max(0, Math.min(ms, limit - Date.now()))));
const ordem = new Map(tab('FTCD').map((l, i) => [l[2], i])), wikis = todo.filter(wiki).sort((a, b) => (ordem.get(a.m) ?? 1e6) - (ordem.get(b.m) ?? 1e6));
let pausa = 200, recusas = 0;
await Promise.all([fila(todo.filter(j => j.m[0] !== 'C' && !wiki(j)), 6, j => get(j, 4)), fila(wikis, 1, async j => {
  if (recusas >= 5) { j.err = 'fonte parou de responder'; return; }
  await get(j, 1); if (have.has(j.f) || j.err !== 'HTTP 429') { pausa = Math.max(200, pausa * .97); return dorme(pausa); }
  recusas++; wikis.push(j); pausa = Math.min(8000, pausa * 3); await dorme(Math.max(15000, j.espera || 0));
}), fila(cbfs, 3, async j => {
  if (falhas >= 6) { j.err = 'fonte parou de responder'; return; }
  await get(j, 1); falhas = have.has(j.f) ? 0 : falhas + 1; await new Promise(z => setTimeout(z, 700));
})]);

const used = new Set(jobs.map(j => j.f)), ok = jobs.filter(j => have.has(j.f)), miss = jobs.filter(j => !have.has(j.f));
for (const f of have) if (!used.has(f)) rmSync(join(dir, f));   // sobras de fotos antigas
writeFileSync(join(dir, 'lista.js'), 'window.GFC_FOT=' + JSON.stringify(Object.fromEntries(ok.map(j => [j.m, j.f]))) + ';\n');
console.log(`${ok.length} de ${jobs.length} fotos na pasta (${n} a buscar nesta vez${recusas ? `, ${recusas} recusas da Wikimedia` : ''}).`);
if (miss.length) console.log(`::warning::Faltaram ${miss.length} fotos: ` + miss.filter(j => j.err !== 'fonte parou de responder').slice(0, 20).map(j => `${j.m} (${j.err || 'sem tempo'})`).join(', '));

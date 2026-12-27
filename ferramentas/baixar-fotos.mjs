// Baixa as fotos da tabela FTD do fotos.js, recorta no rosto e guarda em WebP numa pasta, para irem dentro do APK.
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

const PX = 200;   // lado da imagem final: cobre a ficha do jogador em tela de alta densidade
const src = readFileSync(new URL('../fotos.js', import.meta.url), 'utf8'), a = src.indexOf('const FTD = `') + 13;
const jobs = [...new Map(src.slice(a, src.indexOf('`;', a)).trim().split('\n').map(l => l.split('|')).map(([, , m, b]) => {
  if (!/^[a-z0-9]+$/i.test(m) || !/^-?\d+,-?\d+,\d+$/.test(b)) throw new Error('Linha fora do padrão no fotos.js: ' + m);
  return [m, { m, b: b.split(',').map(Number), f: `${m}-${b.replace(/,/g, '_')}.webp` }];   // o recorte faz parte do nome: se mudar, baixa de novo
})).values()];
const have = new Set(readdirSync(dir).filter(f => f.endsWith('.webp') && statSync(join(dir, f)).size > 300));

async function get(j) {
  const tmp = join(tmpdir(), j.m + '.png');
  for (let t = 1; t <= 4 && Date.now() < limit; t++) {
    try {
      const r = await fetch(`https://r2.thesportsdb.com/images/media/player/cutout/${j.m}.png`, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; photo-fetch/1.0)' }, signal: AbortSignal.timeout(30000) });
      if (r.ok) {
        writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
        const [w, h] = (await run('identify', ['-format', '%w %h', tmp])).stdout.split(' ').map(Number), [c, y, l] = j.b, s = Math.round(l / 100 * w), sg = v => (v < 0 ? '' : '+') + v;
        await run('convert', [tmp, '-background', 'none', '+repage', '-crop', `${s}x${s}${sg(Math.round(c / 100 * w - s / 2))}${sg(Math.round(y / 100 * h))}!`, '-flatten', '-resize', `${PX}x${PX}`, '-quality', '82', join(dir, j.f)]);
        have.add(j.f); rmSync(tmp, { force: true }); return;
      }
      j.err = 'HTTP ' + r.status; if (r.status !== 429 && r.status < 500) return;
    } catch (e) { j.err = e.message; }
    await new Promise(z => setTimeout(z, 2000 * t));
  }
}
const q = jobs.filter(j => !have.has(j.f)), n = q.length;
await Promise.all(Array.from({ length: 6 }, async () => { while (q.length && Date.now() < limit) await get(q.shift()); }));

const used = new Set(jobs.map(j => j.f)), ok = jobs.filter(j => have.has(j.f)), miss = jobs.filter(j => !have.has(j.f));
for (const f of have) if (!used.has(f)) rmSync(join(dir, f));   // sobras de fotos antigas
writeFileSync(join(dir, 'lista.js'), 'window.GFC_FOT=' + JSON.stringify(Object.fromEntries(ok.map(j => [j.m, j.f]))) + ';\n');
console.log(`${ok.length} de ${jobs.length} fotos na pasta (${n} a buscar nesta vez).`);
if (miss.length) console.log(`::warning::Faltaram ${miss.length} fotos: ` + miss.slice(0, 20).map(j => `${j.m} (${j.err || 'sem tempo'})`).join(', '));

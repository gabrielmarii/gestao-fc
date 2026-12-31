/* Gestão FC: service worker (modo offline). Troque VERSION a cada versão nova. */
'use strict';
const VERSION = 'teclado-e-controle-2026-12-31-v198';
const CACHE = 'gestaofc-app-' + VERSION;
const FONTS = 'gestaofc-fonts-v1';
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,800&family=Inter:wght@400;500;600;700&family=Rajdhani:wght@500;600;700&display=swap';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const CRESTS = 'gfc-escudos-v1';   // o mesmo cache do jogo (OF_CACHE)
const CORE = ['./', './index.html', './manifest.webmanifest', './album.css', './fonte-album.woff2', './fonte-album-2.woff2', './figurinha.svg', './pwa.js', './temporada.js', './sequencias.js', './duelos.js', './livre.js', './elenco.js', './clubes-br.js', './campeonato.js', './classicos-dados.js', './classicos.js', './avulso.js', './ligas-dados.js', './ligas.js', './historico.js', './historico-desafios.js', './historico-tv.js', './historico-1999.js', './historico-2000.js', './historico-2001.js', './historico-2002.js', './logo-mundial-2000.png', './logo-toyota-cup.png', './logo-libertadores-1998.png', './escudo-atletico-pr-1999.png', './preparo.js', './vestiario.js', './calendario.js', './confrontos.js', './analise.js', './rivais.js', './bilheteria.js', './base-real.js', './evolucao.js', './comissao.js', './mercado.js', './patrocinios.js', './reforcos.js', './contratacoes.js', './contratos.js', './decisao.js', './sons.js', './sons.mp3', './trilha.js', './vozes.mp3', './mais.mp3', './musica.mp3', './arte.js', './artes.js', './paulistao.js', './fonte-paulistao.woff2', './taca-paulistao.png', './champions.js', './europa.js', './conference.js', './fonte-europa.woff2', './fonte-conference.woff2', './fonte-conference-2.woff2', './arte-europa.webp', './poster-europa.webp', './arte-conference.webp', './serieb.js', './fonte-serie-b.woff2', './taca-serie-b.png', './supercopa.js', './fonte-supercopa.woff2', './coroa-supercopa.webp', './fonte-champions.woff2', './fonte-ouro.woff2', './espanha.js', './fonte-laliga.woff2', './fonte-rey.woff2', './fonte-rfef.woff2', './taca-laliga.png', './taca-rey.png', './taca-supercopa-espanha.png', './taca-champions.png', './taca-europa.png', './taca-conference.png', './kings.js', './barra.js', './menus.js', './extintos.js', './base-copas.js', './base-selecoes.js', './taca-supercopa-lib.png', './taca-mercosul.png', './taca-conmebol.png', './taca-ouro.png', './jogadores.js', './rostos.js', './fotos.js', './bonecos.js', './campinho.js', './escalador.js', './lances.js', './estadio.js', './arenas-dados.js', './arenas.js','./arenas-cena.js', './momentos.js', './movimento.js', './guia.js', './controle.js', './nitido.js', './aovivo.js', './campeao.js', './mundo.js', './copinha.js', './fonte-copinha.woff2', './fonte-copinha-2.woff2', './taca-copinha.png', './fonte-mundo.woff2', './taca-mundo.png', './fonte-kings.woff2', './taca-kings.svg', './kl-fur.webp', './kl-flx.webp', './kl-lsc.webp', './kl-g3x.webp', './kl-nyv.webp', './kl-fnk.webp', './kl-dep.webp', './kl-ddl.webp', './kl-cap.webp', './kl-dib.webp', './copaamerica.js', './fonte-america.woff2', './fonte-america-2.woff2', './taca-america.png', './america-usa.webp', './america-brasil.webp', './america-conosur.webp', './finalissima.js', './fonte-finalissima.woff2', './taca-finalissima.png', './olimpiadas.js', './fonte-olimpiadas.woff2', './fonte-olimpiadas-2.woff2', './arte-olimpiadas.svg', './tocha-olimpica.webp', './simbolo-olimpiadas.webp', './seriec.js', './fonte-seriec.woff2', './taca-seriec.png', './premier.js', './fonte-premier.woff2', './fonte-festa.woff2', './taca-premier.png', './taca-brasileirao.png', './taca-recopa.png', './taca-supercopa.png', './taca-copa.png', './taca-mundial.png',
  './favicon.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

async function cacheFonts() {
  if (!FONT_CSS) return;
  const fc = await caches.open(FONTS);
  const res = await fetch(FONT_CSS, { mode: 'cors' });
  if (!res.ok) return;
  const css = await res.clone().text();
  await fc.put(FONT_CSS, res);
  const urls = Array.from(new Set((css.match(/url\((https:[^)]+)\)/g) || []).map(s => s.slice(4, -1).replace(/['"]/g, ''))));
  await Promise.all(urls.map(async u => {
    try { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await fc.put(u, r); } catch (e) { }
  }));
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
    try { await cacheFonts(); } catch (err) { /* fontes são opcionais */ }
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [CACHE, FONTS];
    for (const k of await caches.keys()) if (k.startsWith('gestaofc-') && !keep.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith((async () => {
      const fc = await caches.open(FONTS);
      const hit = await fc.match(req, { ignoreVary: true });
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) fc.put(req, res.clone());
        return res;
      } catch (err) { return Response.error(); }
    })());
    return;
  }

  if (url.hostname === 'r2.thesportsdb.com' && !url.pathname.includes('/player/')) {   // fotos de jogador ficam só no cache do navegador: guardadas aqui sem CORS, ocupariam a cota dos saves
   // logos que o jogo não consegue guardar sozinho (sem CORS)
    e.respondWith((async () => {
      const c = await caches.open(CRESTS), hit = await c.match(req, { ignoreVary: true });
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
        return res;
      } catch (err) { return Response.error(); }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match('./index.html', { ignoreSearch: true });
      if (hit) return hit;
      try { return await fetch(req); } catch (err) { return new Response('Sem conexão.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
    })());
    return;
  }

  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    } catch (err) { return Response.error(); }
  })());
});

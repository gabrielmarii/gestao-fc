/* Gestão FC — modo online (fase 1): conta (e-mail/senha e Google), saves na nuvem por espaço de save,
   ranking e amigos. Tudo opcional: sem configuração, sem internet ou sem login o jogo funciona igual.
   O jogo continua gravando só no localStorage; este arquivo copia essas chaves para a nuvem e de volta.
   Banco: Supabase (tabelas e regras em online/supabase-schema.sql). */
(function () {
  'use strict';
  // ---- configuração: URL do projeto e chave PÚBLICA (publishable/anon). Nunca a service_role/secret. ----
  var SB_URL = '';
  var SB_KEY = '';
  var LIB = 'vendor/supabase-2.119.1.js';
  var SITE = 'https://gabrielmarii.github.io/gestao-fc/';
  var APP_CB = 'br.gestaofc.app://auth';            // volta do login com Google no APK (intent-filter no AndroidManifest)
  var PRIV = SITE + 'privacidade.html';
  var AUTHK = 'gfc_sb_auth', METAK = 'gfc_cloud', PFK = 'gestaofc5_perfil';

  var LS = null; try { LS = window.localStorage; } catch (e) { }
  var CONF = !!(SB_URL && SB_KEY);
  var IS_APP = !!window.GFCAndroid;
  var sb = null, libP = null, user = null, prof = null, profLoaded = false;
  var signingUp = false, busy = false, again = false, last = 0, lastErr = '', conflicts = [], rankSent = '', view = 'conta', hashC = {}, sumC = {};

  // ---------- utilidades ----------
  function lsGet(k) { try { return LS.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) LS.removeItem(k); else LS.setItem(k, v); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function hash(s) {   // FNV-1a 32 bits + tamanho (só para saber se mudou)
    if (s == null) return null; if (hashC.s === s) return hashC.h;
    var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    var r = (h >>> 0).toString(16) + ':' + s.length; hashC = { s: s, h: r }; return r;
  }
  function G0() { try { return typeof G !== 'undefined' ? G : null; } catch (e) { return null; } }
  function activeKey() { if (!G0()) return null; try { return svKey(); } catch (e) { return 'gestaofc5'; } }
  function keys() {   // espaços de save que existem nesta versão do jogo
    var ks = ['gestaofc5'];
    try { if (typeof NSLOT === 'number' && typeof svSlotKey === 'function') for (var n = 1; n <= NSLOT; n++) { var k = svSlotKey(n); if (ks.indexOf(k) < 0) ks.push(k); } } catch (e) { }
    try { if (typeof MDK === 'object') Object.keys(MDK).forEach(function (m) { if (ks.indexOf(MDK[m]) < 0) ks.push(MDK[m]); }); } catch (e) { }
    return ks;
  }
  function label(k) {
    if (k === PFK) return 'Perfil (todas as carreiras)';
    try { if (typeof MDK === 'object') for (var m in MDK) if (MDK[m] === k) return (typeof MDN === 'object' && MDN[m]) || m; } catch (e) { }
    var multi = false; try { multi = typeof NSLOT === 'number' && NSLOT > 1; } catch (e) { }
    if (k === 'gestaofc5') return multi ? 'Save 1' : 'Carreira';
    var mm = /^gestaofc5_s(\d+)$/.exec(k); return mm ? 'Save ' + mm[1] : k;
  }
  function summary(raw) {   // clube, temporada e treinador de um save (sem carregar o jogo)
    var h = hash(raw); if (sumC[h]) return sumC[h];
    var o = {}; try { var g = unpackSave(raw), t = g.teams[g.me - 1]; o = { club: String(t.name).slice(0, 40), year: +g.year || 0, coach: String((g.coach && g.coach.name) || '').slice(0, 30), date: String(g.date || '').slice(0, 10) }; } catch (e) { }
    sumC[h] = o; return o;
  }
  function devName() { var u = navigator.userAgent || ''; return IS_APP ? 'App Android' : /Android/i.test(u) ? 'Celular Android' : /iPhone|iPad|iPod/i.test(u) ? 'iPhone/iPad' : 'Computador'; }
  function ago(t) {
    if (!t) return 'nunca'; var s = Math.round((Date.now() - t) / 1000);
    return s < 60 ? 'há pouco' : s < 3600 ? 'há ' + Math.round(s / 60) + ' min' : s < 86400 ? 'há ' + Math.round(s / 3600) + ' h' : new Date(t).toLocaleDateString('pt-BR');
  }
  function when(iso) { try { var d = new Date(iso); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function errMsg(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || String(e || '');
    if (/Invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.';
    if (/already registered|already exists/i.test(m)) return 'Esse e-mail já tem conta. Use Entrar.';
    if (/Password should be at least/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/Email not confirmed/i.test(m)) return 'Confirme o e-mail antes de entrar.';
    if (/not authorized/i.test(m)) return 'O envio de e-mails ainda não está liberado no servidor do jogo.';
    if (/rate limit/i.test(m)) return 'Muitas tentativas. Espere alguns minutos.';
    if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return 'Sem conexão com a internet.';
    return m || 'Algo deu errado.';
  }
  function metaGet() { var m = null; try { m = JSON.parse(lsGet(METAK) || 'null'); } catch (e) { } if (!m || !user || m.uid !== user.id) m = { uid: user ? user.id : null, k: {} }; m.k = m.k || {}; return m; }
  function metaSet(m) { lsSet(METAK, JSON.stringify(m)); }
  function modal(html) { if (typeof openModal === 'function') openModal('<div class="gon">' + (typeof X === 'function' ? X() : '') + html + '</div>'); }
  function shut() { if (typeof closeModal === 'function') closeModal(); }
  function toast(msg) { if (typeof alert2 === 'function') alert2(msg); }
  function modalOpen() { var m = document.getElementById('modal'); return !!(m && m.innerHTML.trim()); }
  function byId(id) { return document.getElementById(id); }

  // ---------- biblioteca e sessão ----------
  function lib() {
    if (!CONF) return Promise.reject(new Error('Modo online não configurado.'));
    if (sb) return Promise.resolve(sb);
    if (libP) return libP;
    libP = new Promise(function (ok, no) {
      if (window.supabase && window.supabase.createClient) return ok();
      var s = document.createElement('script'); s.src = LIB; s.async = true;
      s.onload = function () { ok(); }; s.onerror = function () { libP = null; no(new Error('Sem conexão com a internet.')); };
      document.head.appendChild(s);
    }).then(function () {
      sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: !IS_APP, storageKey: AUTHK } });
      sb.auth.onAuthStateChange(function (ev, ses) {
        var nu = ses && ses.user || null, changed = (nu && nu.id) !== (user && user.id);
        user = nu; if (changed) { prof = null; profLoaded = false; rankSent = ''; }
        if (ev === 'PASSWORD_RECOVERY') setTimeout(newPassModal, 50);
        if (changed && user) setTimeout(afterLogin, 0);
        paint();
      });
      return sb.auth.getSession().then(function (r) { user = r.data && r.data.session ? r.data.session.user : null; cleanUrl(); return sb; });
    });
    return libP;
  }
  function cleanUrl() {   // tira ?code= e #access_token da barra depois do login
    try { if (/[?&](code|error)=|access_token=|type=recovery/.test(location.search + location.hash)) history.replaceState(null, '', location.pathname); } catch (e) { }
  }
  function afterLogin() {
    if (signingUp) return;   // o cadastro cuida do apelido
    loadProf().then(function () {
      if (!prof) { nickModal(true); return; }
      sync();
    });
  }
  function loadProf() {
    if (!sb || !user) return Promise.resolve(null);
    return sb.from('profiles').select('id,nick').eq('id', user.id).maybeSingle().then(function (r) { prof = r.data || null; profLoaded = !r.error; paint(); return prof; }, function () { return null; });
  }

  // ---------- sincronização ----------
  function dirty() {   // alguma chave mudou desde a última sincronização?
    var M = metaGet(), ks = keys().concat([PFK]);
    for (var i = 0; i < ks.length; i++) { var L = lsGet(ks[i]), b = M.k[ks[i]]; if ((L ? hash(L) : null) !== (b ? b.h : null)) return true; }
    return false;
  }
  function put(k, L, rev, M) {   // envia um save; rev = versão que a nuvem tem agora (null = ainda não existe)
    var lh = hash(L), row = { slot: k, data: L, hash: lh, meta: k === PFK ? {} : summary(L), device: devName(), updated_at: new Date().toISOString() };
    if (rev == null) {
      row.rev = 1;
      return sb.from('saves').insert(row).select('rev').then(function (r) {
        if (r.error) { if (r.error.code === '23505') { again = true; return; } throw r.error; }
        M.k[k] = { rev: 1, h: lh };
      });
    }
    row.rev = rev + 1;
    return sb.from('saves').update(row).eq('user_id', user.id).eq('slot', k).eq('rev', rev).select('rev').then(function (r) {
      if (r.error) throw r.error;
      if (!r.data || !r.data.length) { again = true; return; }   // outro aparelho gravou no meio: sincroniza de novo
      M.k[k] = { rev: row.rev, h: lh };
    });
  }
  function fetchData(k) {
    return sb.from('saves').select('data,rev').eq('user_id', user.id).eq('slot', k).maybeSingle().then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function download(k, M) {
    return fetchData(k).then(function (d) {
      if (!d) return false;
      if (!lsSet(k, d.data)) throw new Error('O armazenamento do aparelho está cheio.');
      M.k[k] = { rev: d.rev, h: hash(d.data) }; return true;
    });
  }
  function pfMerge(a, b) {   // mesma regra do pfSync do jogo: por carreira, fica o registro com mais jogos
    var M = {}; (a || []).concat(b || []).forEach(function (x) { if (!x || typeof x.id !== 'string' || typeof x.j !== 'number') return; var o = M[x.id]; if (!o || x.j > o.j || (x.j === o.j && (x.at || 0) > (o.at || 0))) M[x.id] = x; });
    return Object.keys(M).map(function (i) { return M[i]; }).sort(function (x, y) { return (x.t0 - y.t0) || ((x.at || 0) - (y.at || 0)); }).slice(-60);
  }
  function pfList(raw) { try { var l = JSON.parse(raw || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function syncProfile(R, M) {   // perfil de todas as carreiras: junta os dois lados (nunca dá conflito)
    var r = R[PFK], L = lsGet(PFK), lh = L ? hash(L) : null;
    if (!r && !L) return Promise.resolve();
    if (r && r.hash === lh) { M.k[PFK] = { rev: r.rev, h: lh }; return Promise.resolve(); }
    var remP = r ? fetchData(PFK) : Promise.resolve(null);
    return remP.then(function (d) {
      var merged = JSON.stringify(pfMerge(pfList(L), pfList(d && d.data)));
      if (merged !== L) lsSet(PFK, merged);
      if (d && hash(merged) === hash(d.data)) { M.k[PFK] = { rev: d.rev, h: hash(merged) }; return; }
      return put(PFK, merged, d ? d.rev : null, M);
    });
  }
  function sync(force) {
    if (!sb || !user || busy) return Promise.resolve();
    if (navigator.onLine === false) { lastErr = 'Sem conexão com a internet.'; paint(); return Promise.resolve(); }
    busy = true; again = false; paint();
    var M = metaGet(), act = activeKey(), changed = false, cf = [];
    return sb.from('saves').select('slot,rev,hash,meta,device,updated_at').eq('user_id', user.id).then(function (res) {
      if (res.error) throw res.error;
      var R = {}; (res.data || []).forEach(function (r) { R[r.slot] = r; });
      var chain = Promise.resolve();
      keys().forEach(function (k) {
        chain = chain.then(function () {
          var L = lsGet(k), lh = L ? hash(L) : null, b = M.k[k], r = R[k];
          if (!L && !r) { delete M.k[k]; return; }
          if (r && L && r.hash === lh) { M.k[k] = { rev: r.rev, h: lh }; return; }
          if (!r) {
            if (b && lh === b.h && k !== act) { lsSet(k, null); delete M.k[k]; changed = true; return; }   // apagado em outro aparelho
            return put(k, L, null, M);
          }
          if (!L) {
            if (b && b.rev === r.rev) return sb.from('saves').delete().eq('user_id', user.id).eq('slot', k).eq('rev', r.rev).then(function () { delete M.k[k]; });   // apagado aqui
            if (k === act) return;
            return download(k, M).then(function (x) { changed = changed || x; });
          }
          if (b && b.rev === r.rev) return put(k, L, r.rev, M);                       // só este aparelho mudou
          if (b && b.h === lh) { if (k === act) return; return download(k, M).then(function (x) { changed = changed || x; }); }   // só a nuvem mudou
          cf.push({ k: k, r: r });                                                   // os dois mudaram (ou primeiro login com saves diferentes)
        });
      });
      return chain.then(function () { return syncProfile(R, M); });
    }).then(function () {
      metaSet(M); conflicts = cf; last = Date.now(); lastErr = '';
      if (changed && !G0()) refreshStart();
      return pushRank();
    }).catch(function (e) { metaSet(M); lastErr = errMsg(e); }).then(function () {
      busy = false; paint();
      if (again) { again = false; return sync(); }
      if (conflicts.length && !G0() && !modalOpen()) conflictModal();
    });
  }
  function refreshStart() { try { if (!G0() && typeof startScreen === 'function' && !modalOpen()) startScreen(); } catch (e) { } }

  // ---------- conflitos ----------
  function conflictModal() {
    var c = conflicts[0]; if (!c) return;
    var L = lsGet(c.k), s = L ? summary(L) : {}, m = c.r.meta || {};
    var box = function (t, o, sub) { return '<div class="cont" style="cursor:default;margin:6px 0"><div class="g"><b>' + t + '</b><div class="mu" style="font-size:12px">' + (o.club ? esc(o.club) + ' • ' + (o.date ? 'jogo em ' + esc(o.date.split('-').reverse().join('/')) : 'temporada ' + esc(o.year)) + (o.coach ? ' • ' + esc(o.coach) : '') : 'Carreira') + '</div><div class="mu" style="font-size:11px">' + sub + '</div></div></div>'; };
    modal('<h3>☁️ Dois progressos diferentes</h3><div class="mu" style="font-size:13px">O <b>' + esc(label(c.k)) + '</b> mudou neste aparelho e na nuvem. Escolha qual versão continua. A outra será substituída.</div>'
      + box('📱 Este aparelho', s, 'Neste aparelho agora')
      + box('☁️ Nuvem', m, 'Salvo em ' + when(c.r.updated_at) + (c.r.device ? ' • ' + esc(c.r.device) : ''))
      + '<div class="grid2" style="margin-top:8px"><button class="btn" data-on="cfl">📱 Este aparelho</button><button class="btn gold" data-on="cfc">☁️ Nuvem</button></div>'
      + '<div class="mu" style="font-size:11px;margin-top:8px">Dica: antes de escolher, você pode exportar um backup em Config. › Backup do save.</div>');
  }
  function conflictPick(local) {
    var c = conflicts.shift(); if (!c || !sb || !user) return;
    var M = metaGet(), L = lsGet(c.k);
    var p = local && L ? put(c.k, L, c.r.rev, M) : download(c.k, M);
    shut(); busy = true; paint();
    p.then(function () { metaSet(M); }, function (e) { lastErr = errMsg(e); }).then(function () {
      busy = false; if (!local) refreshStart();
      if (conflicts.length) conflictModal(); else sync(); paint();
    });
  }

  // ---------- ranking e amigos ----------
  function myStats() {   // soma das carreiras guardadas no perfil (o mesmo que a aba Meu Perfil mostra)
    var l = pfList(lsGet(PFK)), z = { score: 0, titles: 0, seasons: 0, games: 0, wins: 0, careers: l.length, best: null };
    l.forEach(function (x) {
      var t = (x.tl || []).length, v = x.v || 0, e = x.e || 0, ns = x.ns || 0;
      z.titles += t; z.seasons += ns; z.games += x.j || 0; z.wins += v;
      z.score += v * 3 + e + t * 100 + ns * 20;
      var b = x.best; if (b && (!z.best || b.t < z.best.t || (b.t === z.best.t && b.p < z.best.p))) z.best = b;
    });
    z.best = z.best ? (z.best.p + 'º ' + (z.best.dn || '') + ' ' + (z.best.y || '')).slice(0, 80) : null;
    return z;
  }
  function pushRank() {
    if (!sb || !user || !prof) return Promise.resolve();
    var z = myStats(), row = { user_id: user.id, score: Math.min(z.score, 5e7), titles: z.titles, seasons: z.seasons, games: z.games, wins: z.wins, careers: Math.min(z.careers, 1000), best: z.best };
    var key = JSON.stringify(row); if (key === rankSent) return Promise.resolve();
    row.updated_at = new Date().toISOString();
    return sb.from('ranking').upsert(row).then(function (r) { if (!r.error) rankSent = key; });
  }
  function rankRow(r, i, meId) {
    var mine = r.user_id === meId;
    return '<tr class="' + (mine ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="l n">' + esc(r.nick) + '</td><td>' + r.titles + '</td><td>' + r.seasons + '</td><td><b>' + Number(r.score).toLocaleString('pt-BR') + '</b></td></tr>';
  }
  function withNicks(rows) {
    var ids = rows.map(function (r) { return r.user_id; }); if (!ids.length) return Promise.resolve(rows);
    return sb.from('profiles').select('id,nick').in('id', ids).then(function (p) {
      var N = {}; (p.data || []).forEach(function (x) { N[x.id] = x.nick; });
      return rows.map(function (r) { r.nick = N[r.user_id] || '—'; return r; });
    });
  }
  function rankView() {
    var el = byId('gon-body'); if (!el) return;
    el.innerHTML = '<div class="mu">Carregando ranking…</div>';
    var meId = user && user.id;
    sb.from('ranking').select('user_id,score,titles,seasons,games,wins,careers').order('score', { ascending: false }).limit(50).then(function (r) {
      if (r.error) throw r.error; return withNicks(r.data || []);
    }).then(function (rows) {
      var mine = rows.findIndex(function (x) { return x.user_id === meId; }), z = myStats();
      var pos = mine >= 0 ? Promise.resolve(mine + 1) : (meId && prof ? sb.from('ranking').select('user_id', { count: 'exact', head: true }).gt('score', z.score).then(function (c) { return (c.count || 0) + 1; }) : Promise.resolve(null));
      return pos.then(function (p) {
        if (!byId('gon-body')) return;
        byId('gon-body').innerHTML = (p ? '<div class="cont" style="cursor:default"><div class="g"><b>Sua posição: ' + p + 'º</b><div class="mu" style="font-size:12px">' + z.titles + ' títulos • ' + z.seasons + ' temporadas • ' + z.score.toLocaleString('pt-BR') + ' pontos</div></div></div>' : '')
          + '<table class="tbl"><tr><th>#</th><th class="l">Treinador</th><th>Títulos</th><th>Temp.</th><th>Pontos</th></tr>' + rows.map(function (x, i) { return rankRow(x, i, meId); }).join('') + '</table>'
          + '<div class="mu" style="font-size:11px;margin-top:8px">Pontos = 3 por vitória + 1 por empate + 100 por título + 20 por temporada, somando todas as suas carreiras (as carreiras do Feminino e da Kings League não contam).</div>';
      });
    }).catch(function (e) { if (byId('gon-body')) byId('gon-body').innerHTML = '<div class="mu">' + esc(errMsg(e)) + '</div>'; });
  }
  function friendsView() {
    var el = byId('gon-body'); if (!el) return;
    if (!prof) { el.innerHTML = '<div class="mu">Escolha um apelido para usar os amigos.</div>'; return; }
    el.innerHTML = '<div class="lab" style="margin-top:0">Adicionar amigo pelo apelido</div><div style="display:flex;gap:8px"><input type="text" id="gon-fn" maxlength="20" autocomplete="off" placeholder="Apelido do amigo"><button class="btn" data-on="fadd" style="white-space:nowrap">Adicionar</button></div><div id="gon-fm" class="mu" style="font-size:12px;margin-top:6px">Seu apelido: <b>' + esc(prof.nick) + '</b>. Passe para os amigos te adicionarem.</div><div class="sp"></div><div id="gon-fl" class="mu">Carregando…</div>';
    sb.from('friends').select('friend_id').eq('user_id', user.id).then(function (r) {
      if (r.error) throw r.error;
      var ids = (r.data || []).map(function (x) { return x.friend_id; }); ids.push(user.id);
      return Promise.all([sb.from('ranking').select('user_id,score,titles,seasons,games,wins').in('user_id', ids), sb.from('profiles').select('id,nick').in('id', ids)]).then(function (a) {
        var N = {}; (a[1].data || []).forEach(function (x) { N[x.id] = x.nick; });
        var S = {}; (a[0].data || []).forEach(function (x) { S[x.user_id] = x; });
        var rows = ids.map(function (id) { var s = S[id] || { score: 0, titles: 0, seasons: 0, games: 0, wins: 0 }; return { id: id, nick: N[id] || '—', s: s }; }).sort(function (x, y) { return y.s.score - x.s.score; });
        var fl = byId('gon-fl'); if (!fl) return;
        fl.className = '';
        fl.innerHTML = ids.length < 2 ? '<div class="mu">Nenhum amigo ainda.</div>' : '<table class="tbl"><tr><th class="l">Treinador</th><th>Títulos</th><th>Temp.</th><th>% vit.</th><th>Pontos</th><th></th></tr>' + rows.map(function (x) {
          var mine = x.id === user.id, ap = x.s.games ? Math.round(x.s.wins / x.s.games * 100) + '%' : '—';
          return '<tr class="' + (mine ? 'me' : '') + '"><td class="l n">' + esc(x.nick) + (mine ? ' (você)' : '') + '</td><td>' + x.s.titles + '</td><td>' + x.s.seasons + '</td><td>' + ap + '</td><td><b>' + Number(x.s.score).toLocaleString('pt-BR') + '</b></td><td>' + (mine ? '' : '<span data-on="fdel" data-id="' + esc(x.id) + '" style="cursor:pointer;color:var(--da)" title="Remover">✕</span>') + '</td></tr>';
        }).join('') + '</table>';
      });
    }).catch(function (e) { var fl = byId('gon-fl'); if (fl) fl.textContent = errMsg(e); });
  }
  function friendAdd() {
    var i = byId('gon-fn'), m = byId('gon-fm'), n = i ? i.value.trim() : '';
    if (n.length < 3) { if (m) m.textContent = 'Digite o apelido do amigo.'; return; }
    sb.from('profiles').select('id,nick').ilike('nick', n.replace(/[%_\\]/g, '\\$&')).limit(1).then(function (r) {
      var f = r.data && r.data[0];
      if (!f) { if (m) m.textContent = 'Nenhum treinador com esse apelido.'; return; }
      if (f.id === user.id) { if (m) m.textContent = 'Esse é você.'; return; }
      return sb.from('friends').upsert({ user_id: user.id, friend_id: f.id }).then(function (x) { if (x.error) throw x.error; friendsView(); });
    }).catch(function (e) { if (m) m.textContent = errMsg(e); });
  }

  // ---------- telas ----------
  var CSS = '.gon input[type=email],.gon input[type=password]{background:var(--s2);border:1px solid var(--bd2);border-radius:12px;padding:11px 12px;width:100%;color:inherit;font:inherit}'
    + '.gon input[type=email]:focus,.gon input[type=password]:focus{border-color:var(--ac);outline:0}'
    + '.gon .gerr{color:var(--da);font-size:13px;margin-top:8px;min-height:1em}.gon .gok{color:var(--ok);font-size:13px;margin-top:8px}'
    + '.gon .gsep{display:flex;align-items:center;gap:10px;color:var(--tx3);font-size:12px;margin:12px 0}.gon .gsep:before,.gon .gsep:after{content:"";flex:1;height:1px;background:var(--bd)}'
    + '.gon .glink{color:var(--ac);cursor:pointer;font-size:13px}.gon a{color:var(--ac)}'
    + '.gon .gsv{display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--bd);font-size:13px}.gon .gsv:last-child{border-bottom:0}.gon .gsv .g{flex:1;min-width:0}';
  function addCss() { if (byId('gon-css')) return; var s = document.createElement('style'); s.id = 'gon-css'; s.textContent = CSS; document.head.appendChild(s); }
  function statusTxt() {
    if (busy) return '☁️ Sincronizando…';
    if (lastErr) return '⚠️ ' + lastErr;
    if (conflicts.length) return '⚠️ Escolha qual versão do save manter';
    return '☁️ Sincronizado ' + ago(last);
  }
  function card() {   // cartão da tela inicial
    if (!CONF) return '';
    addCss();
    var t = user ? '<b>' + esc(prof ? prof.nick : (user.email || 'Conta online')) + '</b><div class="mu" style="font-size:12px">' + esc(statusTxt()) + '</div>'
      : '<b>Modo online</b><div class="mu" style="font-size:12px">Saves na nuvem, outro aparelho, ranking e amigos</div>';
    return '<div class="stit">Modo online<i></i></div><div class="cont" id="gon-card" data-on="open" style="margin-bottom:10px"><div style="font-size:26px;width:36px;text-align:center">☁️</div><div class="g">' + t + '</div><span class="gold" style="font-size:22px">›</span></div>';
  }
  function panelHtml() {   // painel em Config.
    if (!CONF) return '';
    addCss();
    var body = user ? '<div class="mu" style="font-size:13px">Conectado como <b>' + esc(prof ? prof.nick : '') + '</b> (' + esc(user.email || '') + '). Os saves vão para a nuvem sozinhos.</div><div class="mu" id="gon-st" style="font-size:12px;margin-top:6px">' + esc(statusTxt()) + '</div>'
      : '<div class="mu" style="font-size:13px">Opcional: crie uma conta para guardar os saves na nuvem, continuar em outro aparelho e entrar no ranking. Sem conta o jogo funciona igual.</div>';
    var html = body + '<div class="sp"></div><button class="btn" style="width:100%" data-on="open">' + (user ? '☁️ Conta, ranking e amigos' : '☁️ Entrar ou criar conta') + '</button><div class="mu" style="font-size:12px;margin-top:8px"><a href="' + PRIV + '" target="_blank" rel="noopener">Política de privacidade</a></div>';
    try { return panel('Conta online', '☁️', html); } catch (e) { return ''; }
  }
  function paint() {   // atualiza cartão e status sem redesenhar a tela
    var c = byId('gon-card'); if (c) { var d = document.createElement('div'); d.innerHTML = typeof EI === 'function' ? EI(card()) : card(); var n = d.querySelector('#gon-card'); if (n) c.replaceWith(n); }
    var s = byId('gon-st'); if (s) s.textContent = statusTxt();
  }
  function loginModal(mode, msg) {
    mode = mode || 'in';
    var tabs = '<div class="subs" style="padding:0 0 10px"><div class="chip ' + (mode === 'in' ? 'on' : '') + '" data-on="lmode" data-m="in">Entrar</div><div class="chip ' + (mode === 'up' ? 'on' : '') + '" data-on="lmode" data-m="up">Criar conta</div></div>';
    modal('<h3>☁️ Modo online</h3>' + tabs
      + '<div class="lab" style="margin-top:0">E-mail</div><input type="email" id="gon-em" autocomplete="email" maxlength="120">'
      + '<div class="lab">Senha</div><input type="password" id="gon-pw" autocomplete="' + (mode === 'up' ? 'new-password' : 'current-password') + '" maxlength="72">'
      + (mode === 'up' ? '<div class="lab">Apelido no ranking</div><input type="text" id="gon-nk" maxlength="20" autocomplete="off" placeholder="3 a 20 letras ou números">' : '')
      + '<div class="gerr" id="gon-err">' + esc(msg || '') + '</div>'
      + '<button class="btn gold" style="width:100%" data-on="' + (mode === 'up' ? 'signup' : 'signin') + '">' + (mode === 'up' ? 'Criar conta' : 'Entrar') + '</button>'
      + '<div class="gsep">ou</div><button class="btn ghost" style="width:100%" data-on="google">Entrar com Google</button>'
      + (mode === 'in' ? '<div style="text-align:center;margin-top:10px"><span class="glink" data-on="forgot">Esqueci minha senha</span></div>' : '')
      + '<div class="mu" style="font-size:11px;margin-top:12px">Ao criar a conta você concorda com a <a href="' + PRIV + '" target="_blank" rel="noopener">política de privacidade</a>. Guardamos e-mail, apelido, saves e estatísticas do jogo. Você pode apagar a conta quando quiser.</div>');
  }
  function err(t) { var e = byId('gon-err'); if (e) { e.className = 'gerr'; e.textContent = t; } }
  function okMsg(t) { var e = byId('gon-err'); if (e) { e.className = 'gok'; e.textContent = t; } }
  function validNick(n) { return /^[A-Za-z0-9_À-ÿ .-]{3,20}$/.test(n) && n.trim().length >= 3; }
  function nickModal(first) {
    modal('<h3>' + (first ? 'Escolha seu apelido' : 'Trocar apelido') + '</h3><div class="mu" style="font-size:13px">É o nome que aparece no ranking e para os amigos (não use seu nome completo).</div><div class="lab">Apelido</div><input type="text" id="gon-nk" maxlength="20" autocomplete="off" value="' + esc(prof ? prof.nick : '') + '"><div class="gerr" id="gon-err"></div><button class="btn gold" style="width:100%" data-on="nicksave">Salvar</button>');
  }
  function nickSave(n) {
    n = String(n || '').trim();
    if (!validNick(n)) return Promise.reject(new Error('Use de 3 a 20 letras, números, espaço, ponto, hífen ou _.'));
    var q = prof ? sb.from('profiles').update({ nick: n }).eq('id', user.id) : sb.from('profiles').insert({ id: user.id, nick: n });
    return q.select('id,nick').then(function (r) {
      if (r.error) throw (r.error.code === '23505' ? new Error('Esse apelido já está em uso. Escolha outro.') : r.error);
      prof = r.data && r.data[0] || { id: user.id, nick: n }; rankSent = ''; paint(); return prof;
    });
  }
  function newPassModal() {
    modal('<h3>Nova senha</h3><div class="lab">Digite a nova senha</div><input type="password" id="gon-pw" autocomplete="new-password" maxlength="72"><div class="gerr" id="gon-err"></div><button class="btn gold" style="width:100%" data-on="newpass">Salvar senha</button>');
  }
  function account() {   // janela principal quando conectado
    var tabs = [['conta', 'Conta'], ['rank', 'Ranking'], ['amigos', 'Amigos']];
    modal('<h3>☁️ ' + esc(prof ? prof.nick : 'Modo online') + '</h3><div class="subs" style="padding:0 0 10px">' + tabs.map(function (t) { return '<div class="chip ' + (view === t[0] ? 'on' : '') + '" data-on="tab" data-v="' + t[0] + '">' + t[1] + '</div>'; }).join('') + '</div><div id="gon-body"></div>');
    if (view === 'rank') rankView(); else if (view === 'amigos') friendsView(); else accountView();
  }
  function accountView() {
    var el = byId('gon-body'); if (!el) return;
    var M = metaGet(), rows = keys().concat([PFK]).filter(function (k) { return lsGet(k) || M.k[k]; }).map(function (k) {
      var L = lsGet(k), b = M.k[k], s = L && k !== PFK ? summary(L) : {}, st = !L ? 'só na nuvem' : b && b.h === hash(L) ? '✓ na nuvem' : 'aguardando envio';
      return '<div class="gsv"><div class="g"><b>' + esc(label(k)) + '</b><div class="mu" style="font-size:12px">' + (s.club ? esc(s.club) + ' • ' + esc(s.year) : k === PFK ? 'Estatísticas do Meu Perfil' : '') + '</div></div><span class="mu" style="font-size:12px">' + st + '</span></div>';
    }).join('');
    el.innerHTML = '<div class="mu" style="font-size:13px">' + esc(user.email || '') + '</div><div class="mu" id="gon-st" style="font-size:12px;margin:4px 0 8px">' + esc(statusTxt()) + '</div>'
      + (rows || '<div class="mu">Nenhum save ainda.</div>')
      + '<div class="sp"></div><div class="grid2"><button class="btn" data-on="syncnow">🔄 Sincronizar</button><button class="btn ghost" data-on="nick">✏️ Apelido</button></div>'
      + '<div class="sp"></div><div class="grid2"><button class="btn ghost" data-on="logout">Sair da conta</button><button class="btn red" data-on="delacc">Excluir conta</button></div>'
      + '<div class="mu" style="font-size:11px;margin-top:10px">Os saves continuam neste aparelho mesmo se você sair. <a href="' + PRIV + '" target="_blank" rel="noopener">Política de privacidade</a></div>';
  }
  function open() {
    addCss();
    if (!CONF) return;
    if (navigator.onLine === false && !sb) { toast('Sem conexão com a internet. O jogo continua funcionando offline.'); return; }
    lib().then(function () {
      if (!user) return loginModal('in');
      if (!profLoaded) return loadProf().then(function () { prof ? account() : nickModal(true); });
      prof ? account() : nickModal(true);
    }, function (e) { toast(esc(errMsg(e))); });
  }
  function google() {
    lib().then(function () {
      return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: IS_APP ? APP_CB : SITE, skipBrowserRedirect: true } });
    }).then(function (r) {
      if (r.error) throw r.error;
      location.href = r.data.url;   // no APK o link abre no navegador do celular e volta pelo br.gestaofc.app://auth
    }).catch(function (e) { err(errMsg(e)); });
  }
  // volta do login com Google no APK (MainActivity chama com a parte depois do "?")
  function appReturn(q) {
    var p = {}; String(q || '').replace(/^[?#]/, '').split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) p[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); });
    lib().then(function () {
      if (p.error) throw new Error(p.error_description || p.error);
      if (!p.code) return;
      return sb.auth.exchangeCodeForSession(p.code).then(function (r) { if (r.error) throw r.error; shut(); });
    }).catch(function (e) { loginModal('in', errMsg(e)); });
  }

  // ---------- cliques ----------
  var H = {
    open: open,
    lmode: function (d) { loginModal(d.m); },
    tab: function (d) { view = d.v; account(); },
    google: google,
    signin: function () {
      var em = (byId('gon-em') || {}).value || '', pw = (byId('gon-pw') || {}).value || '';
      if (!em || !pw) return err('Preencha e-mail e senha.');
      err(''); sb.auth.signInWithPassword({ email: em.trim(), password: pw }).then(function (r) { if (r.error) throw r.error; shut(); }).catch(function (e) { err(errMsg(e)); });
    },
    signup: function () {
      var em = ((byId('gon-em') || {}).value || '').trim(), pw = (byId('gon-pw') || {}).value || '', nk = ((byId('gon-nk') || {}).value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return err('Digite um e-mail válido.');
      if (pw.length < 6) return err('A senha precisa ter pelo menos 6 caracteres.');
      if (!validNick(nk)) return err('Apelido: de 3 a 20 letras, números, espaço, ponto, hífen ou _.');
      err('');
      sb.from('profiles').select('id').ilike('nick', nk.replace(/[%_\\]/g, '\\$&')).limit(1).then(function (r) {
        if (r.data && r.data.length) throw new Error('Esse apelido já está em uso. Escolha outro.');
        signingUp = true;
        return sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: SITE } });
      }).then(function (r) {
        if (r.error) throw r.error;
        setTimeout(function () { signingUp = false; }, 3000);
        if (!r.data.session) { okMsg('Conta criada! Confirme pelo link enviado para ' + em + ' e depois entre.'); return; }
        user = r.data.session.user;
        return nickSave(nk).then(function () { signingUp = false; shut(); sync(); toast('☁️ Conta criada! Seus saves agora vão para a nuvem.'); });
      }).catch(function (e) { signingUp = false; err(errMsg(e)); });
    },
    forgot: function () {
      var em = ((byId('gon-em') || {}).value || '').trim();
      if (!em) return err('Digite seu e-mail acima e toque de novo em "Esqueci minha senha".');
      sb.auth.resetPasswordForEmail(em, { redirectTo: SITE }).then(function (r) { if (r.error) throw r.error; okMsg('Se houver conta, enviamos um link para ' + em + '. Abra o link e escolha a nova senha.'); }).catch(function (e) { err(errMsg(e)); });
    },
    newpass: function () {
      var pw = (byId('gon-pw') || {}).value || ''; if (pw.length < 6) return err('A senha precisa ter pelo menos 6 caracteres.');
      sb.auth.updateUser({ password: pw }).then(function (r) { if (r.error) throw r.error; shut(); toast('Senha alterada!'); }).catch(function (e) { err(errMsg(e)); });
    },
    nick: function () { nickModal(false); },
    nicksave: function () {
      var first = !prof;
      nickSave((byId('gon-nk') || {}).value).then(function () { if (first) { shut(); sync(); toast('☁️ Pronto! Seus saves agora vão para a nuvem.'); } else account(); }).catch(function (e) { err(errMsg(e)); });
    },
    syncnow: function () { sync().then(function () { if (byId('gon-body') && view === 'conta') accountView(); }); },
    logout: function () {
      modal('<h3>Sair da conta?</h3><div class="mu">Os saves continuam neste aparelho. Eles só voltam a ir para a nuvem quando você entrar de novo.</div><div class="sp"></div><button class="btn red" style="width:100%" data-on="logout2">Sair</button>');
    },
    logout2: function () {
      var done = function () { user = null; prof = null; profLoaded = false; conflicts = []; lsSet(METAK, null); shut(); paint(); refreshStart(); };
      sync().then(function () { return sb.auth.signOut(); }).then(done, done);
    },
    delacc: function () {
      modal('<h3>Excluir conta?</h3><div class="mu" style="font-size:13px">Apaga para sempre sua conta, os saves da nuvem, o ranking e a lista de amigos. Os saves <b>deste aparelho</b> continuam aqui. Para confirmar, digite <b>EXCLUIR</b>.</div><div class="sp"></div><input type="text" id="gon-dc" autocomplete="off" maxlength="10"><div class="gerr" id="gon-err"></div><button class="btn red" style="width:100%" data-on="delacc2">Excluir minha conta</button>');
    },
    delacc2: function () {
      if (((byId('gon-dc') || {}).value || '').trim().toUpperCase() !== 'EXCLUIR') return err('Digite EXCLUIR para confirmar.');
      sb.rpc('delete_my_account').then(function (r) {
        if (r.error) throw r.error;
        return sb.auth.signOut({ scope: 'local' }).catch(function () { });
      }).then(function () {
        user = null; prof = null; profLoaded = false; conflicts = []; lsSet(METAK, null); shut(); paint(); refreshStart();
        toast('Conta excluída. Os saves deste aparelho continuam aqui.');
      }).catch(function (e) { err(errMsg(e)); });
    },
    cfl: function () { conflictPick(true); },
    cfc: function () { conflictPick(false); },
    fadd: friendAdd,
    fdel: function (d) { sb.from('friends').delete().eq('user_id', user.id).eq('friend_id', d.id).then(function () { friendsView(); }); }
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-on]'); if (!t || !H[t.dataset.on]) return;
    if (t.dataset.on !== 'open' && t.dataset.on !== 'lmode' && !sb) return;
    H[t.dataset.on](t.dataset, e);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target || !e.target.closest || !e.target.closest('.gon')) return;
    var b = e.target.closest('.gon').querySelector('.btn.gold'); if (b) b.click();
  });

  // ---------- quando sincronizar ----------
  function tick() {
    if (!sb || !user || !prof || busy) return;
    var idle = Date.now() - last;
    if ((!G0() && idle > 60e3) || (dirty() && idle > 90e3) || idle > 5 * 60e3) sync();
    else if (conflicts.length && !G0() && !modalOpen()) conflictModal();
  }
  function boot() {
    if (!CONF) return;
    addCss();
    if (!byId('gon-card') && !G0()) refreshStart();   // a tela inicial foi desenhada antes deste arquivo carregar
    var hasSess = !!lsGet(AUTHK), back = /[?&](code|error)=|access_token=|type=recovery/.test(location.search + location.hash);
    if (!hasSess && !back) return;   // nunca entrou: nem carrega a biblioteca (zero custo para quem joga offline)
    lib().then(function () { if (user) afterLogin(); }, function () { });
  }
  setInterval(tick, 20e3);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && sb && user && prof && !busy && dirty()) sync(); });
  window.addEventListener('online', function () { if (sb && user && prof) sync(); });

  window.GFCOn = { card: card, panel: panelHtml, open: open, sync: function () { return sync(true); }, appReturn: appReturn, configured: CONF,
    _t: { keys: keys, hash: hash, label: label, pfMerge: pfMerge, myStats: myStats, metaGet: metaGet } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

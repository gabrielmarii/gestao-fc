/* Gestão FC — registro do modo offline, aviso de instalação e de atualização. */
(function () {
  'use strict';
  var LS = null; try { LS = window.localStorage; } catch (e) { }
  var NAG = 'gfc_pwa_nag', DAY = 864e5;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var deferred = null, bar = null;

  var css = '.gfc-pwa{position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));z-index:40;width:calc(100% - 24px);max-width:536px;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 14px;background:var(--s2,#162018);border:1px solid var(--bd2,#2C3F36);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.5);color:var(--tx,#EAF2ED);font:13px/1.35 var(--ui,Inter,system-ui,sans-serif);animation:gfcin .25s ease-out}' +
    '@keyframes gfcin{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}' +
    '.gfc-pwa img{width:40px;height:40px;border-radius:10px;flex:none}' +
    '.gfc-pwa .t{flex:1;min-width:0}.gfc-pwa b{display:block;font-size:14px}.gfc-pwa span{color:var(--tx2,#9BB0A5);display:block}' +
    '.gfc-pwa button{font:inherit;cursor:pointer;border:0;border-radius:10px}' +
    '.gfc-pwa .go{background:var(--ac,#2DD36F);color:#04130A;font-weight:700;padding:9px 14px;white-space:nowrap}' +
    '.gfc-pwa .x{background:transparent;color:var(--tx2,#9BB0A5);width:32px;height:32px;font-size:20px;line-height:1;padding:0;flex:none}' +
    '.gfc-pwa svg{width:15px;height:15px;vertical-align:-3px;margin:0 1px}';
  function addCss() { if (document.getElementById('gfc-pwa-css')) return; var s = document.createElement('style'); s.id = 'gfc-pwa-css'; s.textContent = css; document.head.appendChild(s); }

  function snoozed() { try { var t = +LS.getItem(NAG); return t && Date.now() - t < 14 * DAY; } catch (e) { return false; } }
  function snooze() { try { LS.setItem(NAG, String(Date.now())); } catch (e) { } }
  function hide() { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; }

  function show(title, text, btnLabel, onGo, remember) {
    hide(); addCss();
    bar = document.createElement('div'); bar.className = 'gfc-pwa'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<img src="icon-192.png" alt=""><div class="t"><b></b><span></span></div>' + (btnLabel ? '<button class="go" type="button"></button>' : '') + '<button class="x" type="button" aria-label="Fechar">&times;</button>';
    bar.querySelector('b').textContent = title;
    var sp = bar.querySelector('span'); if (text.nodeType) sp.appendChild(text); else sp.textContent = text;
    if (btnLabel) { var g = bar.querySelector('.go'); g.textContent = btnLabel; g.onclick = function () { onGo && onGo(); }; }
    bar.querySelector('.x').onclick = function () { if (remember) snooze(); hide(); };
    document.body.appendChild(bar);
  }

  /* ---- instalação ---- */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (standalone || snoozed()) return;
    setTimeout(function () {
      if (!deferred) return;
      show('Instalar o Gestão FC', 'Tela cheia, ícone na tela inicial e jogo offline.', 'Instalar', function () {
        var d = deferred; deferred = null; hide();
        d.prompt(); d.userChoice.then(function (r) { if (r.outcome !== 'accepted') snooze(); }, function () { });
      }, true);
    }, 6000);
  });
  window.addEventListener('appinstalled', function () { deferred = null; hide(); snooze(); });

  if (isIOS && !standalone && !snoozed()) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        var w = document.createElement('span');
        w.innerHTML = 'Toque em <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg> <b style="display:inline;font-size:inherit">Compartilhar</b> e depois em <b style="display:inline;font-size:inherit">Adicionar à Tela de Início</b>.';
        show('Instale no iPhone', w, null, null, true);
      }, 8000);
    });
  }

  /* ---- offline + atualização ---- */
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;

  var reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (reloading || !hadController) return; reloading = true; location.reload(); });
  var hadController = !!navigator.serviceWorker.controller;

  function offerUpdate(worker) {
    show('Nova versão disponível', 'Seu jogo salvo continua intacto.', 'Atualizar', function () { worker.postMessage('skip'); hide(); }, false);
  }
  function watch(reg) {
    if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
    reg.addEventListener('updatefound', function () {
      var nw = reg.installing; if (!nw) return;
      nw.addEventListener('statechange', function () {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(nw);
      });
    });
  }

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      watch(reg);
      var last = Date.now();
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && Date.now() - last > 36e5) { last = Date.now(); reg.update().catch(function () { }); }
      });
    }).catch(function () { });
    /* pede ao navegador para não apagar os saves quando faltar espaço */
    if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () { }); }
  });
})();

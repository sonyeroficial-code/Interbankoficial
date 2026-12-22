(function () {
    'use strict';
    if (!/Android/i.test(navigator.userAgent || '')) return;

    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }

    var WHITE = '#FFFFFF';
    var GREEN = '#05BF4F';
    var DARK_GREEN = '#00A651';

    // Solo cambia el color de la barra de Android.
    // NO cambia fondos, CSS, componentes, imágenes ni voucher.
    var COLORS = {
      'app-home': GREEN,
      'app-plin': GREEN,
      'app-micuenta': GREEN,
      'app-add-banco': GREEN,
      'app-editar-cuentas': GREEN,
      'app-gestionar-email': GREEN,
      'app-operaciones': GREEN,
      'app-registrar': GREEN,
      'app-qrcontacto': GREEN,

      'app-login-user': DARK_GREEN,
      'app-registrar-user': DARK_GREEN,
      'app-cambiarpassword': DARK_GREEN,
      'app-recuperar-password': DARK_GREEN,

      'app-qrcode': '#000000',
      'app-multiple': '#003366',
      'app-contactos': '#EEF2FF',

      // Estas pantallas son claras en el archivo original.
      'app-constancia': WHITE,
      'app-transferencias': WHITE,
      'app-cuenta': WHITE,
      'app-opciones': WHITE,
      'app-favoritos': WHITE,
      'app-montofavoritos': WHITE,
      'app-editable': WHITE,
      'app-transf-editado': WHITE,
      'app-ibk-login': GREEN
    };

    var lastColor = '';

    function setColor(color) {
      if (!color || (color === lastColor && meta.getAttribute("content") === color)) return;
      lastColor = color;
      meta.setAttribute('content', color);
    }

    function getActiveColor() {
      // La precarga interna original de Interbank es verde.
      var preload = document.querySelector('.preCarga');
      if (preload) {
        var ps = window.getComputedStyle(preload);
        if (ps.display !== 'none' && ps.visibility !== 'hidden') return GREEN;
      }

      var root = document.querySelector('app-root');
      if (!root) return WHITE;

      var keys = Object.keys(COLORS);
      for (var i = 0; i < keys.length; i++) {
        if (root.querySelector(keys[i])) return COLORS[keys[i]];
      }
      return WHITE;
    }

    var pending = false;
    function refresh() {
      pending = false;
      // En Android, una sola barra verde en todas las rutas; el contenido mantiene sus colores.
      setColor(GREEN);
    }

    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(refresh);
    }

    function start() {
      refresh();
      var root = document.querySelector('app-root');
      if (root) {
        new MutationObserver(schedule).observe(root, {
          childList: true,
          subtree: true
        });
      }
      // Evita que otra pantalla vuelva a poner blanca la barra de Android.
      new MutationObserver(schedule).observe(meta, {
        attributes: true,
        attributeFilter: ['content']
      });
      window.addEventListener('popstate', schedule, true);
      window.addEventListener('hashchange', schedule, true);
      window.addEventListener('pageshow', schedule, true);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) schedule();
      }, true);

      setTimeout(schedule, 150);
      setTimeout(schedule, 500);
      setTimeout(schedule, 1200);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
      start();
    }
  })();

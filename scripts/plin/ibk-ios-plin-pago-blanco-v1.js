(function(){
  'use strict';

  var ua = navigator.userAgent || '';
  var isiOS = /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!isiOS) return;

  var html = document.documentElement;
  var guardados = new Map();
  var pagoAnterior = false;
  var barraAnterior = false;
  var metaGuardada = null;
  var overlaySuperior = null;

  function activarOverlaySuperior(){
    if(!document.body) return;
    if(!overlaySuperior){
      overlaySuperior = document.createElement('div');
      overlaySuperior.className = 'ibk-ios-plin-top-white-overlay';
      overlaySuperior.setAttribute('aria-hidden', 'true');
    }
    if(!overlaySuperior.isConnected) document.body.appendChild(overlaySuperior);
  }

  function quitarOverlaySuperior(){
    if(overlaySuperior && overlaySuperior.isConnected) overlaySuperior.remove();
  }

  function obtenerMeta(nombre){
    return document.querySelector('meta[name="' + nombre + '"]');
  }

  function activarBarraBlanca(){
    if(!metaGuardada){
      var theme = obtenerMeta('theme-color');
      var status = obtenerMeta('apple-mobile-web-app-status-bar-style');
      metaGuardada = {
        theme: theme ? {elemento:theme, contenido:theme.getAttribute('content')} : null,
        status: status ? {elemento:status, contenido:status.getAttribute('content')} : null
      };
    }
    var themeMeta = obtenerMeta('theme-color');
    if(!themeMeta){
      themeMeta = document.createElement('meta');
      themeMeta.name = 'theme-color';
      document.head.appendChild(themeMeta);
    }
    themeMeta.setAttribute('content', '#ffffff');

    var statusMeta = obtenerMeta('apple-mobile-web-app-status-bar-style');
    if(!statusMeta){
      statusMeta = document.createElement('meta');
      statusMeta.name = 'apple-mobile-web-app-status-bar-style';
      document.head.appendChild(statusMeta);
    }
    // Opaque white status bar con iconos negros, igual en las dos vistas.
    statusMeta.setAttribute('content', 'default');
  }

  function restaurarBarra(){
    if(!metaGuardada) return;
    var themeActual = obtenerMeta('theme-color');
    if(metaGuardada.theme){
      metaGuardada.theme.elemento.setAttribute('content', metaGuardada.theme.contenido || '');
    }else if(themeActual){
      themeActual.remove();
    }
    var statusActual = obtenerMeta('apple-mobile-web-app-status-bar-style');
    if(metaGuardada.status){
      metaGuardada.status.elemento.setAttribute('content', metaGuardada.status.contenido || '');
    }else if(statusActual){
      statusActual.remove();
    }
    metaGuardada = null;
  }

  function pagoActivo(){
    // No usamos getBoundingClientRect aquí: al abrir el teclado iOS puede
    // reducir temporalmente el rect y dejar el fondo de Home expuesto.
    return !!document.querySelector('app-plin .bienvenida-box.plin-pago-activo');
  }

  function plinActivo(){
    return !!document.querySelector(
      'app-plin .bienvenida-box.plin-pago-activo, ' +
      'app-plin .bienvenida-box.plin-contactos-activo'
    );
  }

  function elementosDeFondo(){
    var elementos = [html, document.body,
      document.querySelector('app-root'),
      document.querySelector('app-plin'),
      document.querySelector('app-plin .bienvenida-box.plin-pago-activo')
    ];
    var pago = elementos[elementos.length - 1];
    if(pago) elementos.push(pago.querySelector('.plin-pago-paso'));
    return elementos.filter(function(elemento, indice, lista){
      return elemento && lista.indexOf(elemento) === indice;
    });
  }

  function elementosDeFondoSuperior(){
    return [html, document.body,
      document.querySelector('app-root'),
      document.querySelector('app-plin')
    ].filter(function(elemento, indice, lista){
      return elemento && lista.indexOf(elemento) === indice;
    });
  }

  function forzarBlanco(elemento){
    if(!elemento) return;
    if(!guardados.has(elemento)){
      guardados.set(elemento, {
        valor: elemento.style.getPropertyValue('background-color'),
        prioridad: elemento.style.getPropertyPriority('background-color')
      });
    }
    elemento.style.setProperty('background-color', '#fff', 'important');
  }

  function restaurar(){
    guardados.forEach(function(original, elemento){
      if(original.valor){
        elemento.style.setProperty('background-color', original.valor, original.prioridad);
      }else{
        elemento.style.removeProperty('background-color');
      }
    });
    guardados.clear();
  }

  function sincronizar(){
    var pago = pagoActivo();
    var activo = plinActivo();
    if(activo){
      activarBarraBlanca();
      html.classList.add('ibk-ios-plin-top-white');
      activarOverlaySuperior();
      // Evita que el fondo verde heredado de Home vuelva a cubrir la barra
      // superior mientras cualquiera de las dos vistas de Plin está activa.
      elementosDeFondoSuperior().forEach(forzarBlanco);
    }else if(barraAnterior){
      html.classList.remove('ibk-ios-plin-top-white');
    }

    if(pago){
      html.classList.add('ibk-ios-plin-pago-bg');
      html.classList.add('ibk-ios-plin-pago-scroll');
      elementosDeFondo().forEach(forzarBlanco);
    }

    if(!activo && (pagoAnterior || barraAnterior)){
      html.classList.remove('ibk-ios-plin-pago-bg');
      html.classList.remove('ibk-ios-plin-pago-scroll');
      quitarOverlaySuperior();
      restaurar();
      restaurarBarra();
    }
    pagoAnterior = pago;
    barraAnterior = activo;
  }

  var pendiente = false;
  function programar(){
    if(pendiente) return;
    pendiente = true;
    requestAnimationFrame(function(){
      pendiente = false;
      sincronizar();
    });
  }

  new MutationObserver(programar).observe(html, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'hidden', 'aria-hidden']
  });
  window.addEventListener('pageshow', programar);
  window.addEventListener('resize', programar, {passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', programar, {passive:true});
  }
  programar();
  setTimeout(programar, 250);
  setTimeout(programar, 900);
  setTimeout(programar, 1800);
})();

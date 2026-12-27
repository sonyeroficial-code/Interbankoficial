(function(){
  'use strict';

  var ua = navigator.userAgent || '';
  var isiOS = /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!isiOS) return;

  var root = document.documentElement;
  var ultimoColor = '';
  var pendiente = false;

  function esTransparente(color){
    if(!color || color === 'transparent') return true;
    return /^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/i.test(color);
  }

  function visible(elemento){
    if(!elemento) return false;
    var estilo = window.getComputedStyle(elemento);
    var rect = elemento.getBoundingClientRect();
    return estilo.display !== 'none' && estilo.visibility !== 'hidden' &&
      estilo.opacity !== '0' && rect.width > 0 && rect.height > 0;
  }

  function hostDeRuta(nodo){
    var appRoot = document.querySelector('app-root');
    var actual = nodo;
    var host = null;
    while(actual && actual !== document && actual !== appRoot){
      if(actual.tagName && /^APP-/.test(actual.tagName) && actual.tagName !== 'APP-ROOT'){
        host = actual;
      }
      actual = actual.parentElement;
    }
    return visible(host) ? host : null;
  }

  function rutaActiva(){
    var ancho = Math.max(root.clientWidth, window.innerWidth || 0);
    var alto = Math.max(root.clientHeight, window.innerHeight || 0);
    var puntos = [
      [ancho * 0.5, alto * 0.50],
      [ancho * 0.5, alto * 0.34],
      [ancho * 0.5, alto * 0.72],
      [ancho * 0.25, alto * 0.50],
      [ancho * 0.75, alto * 0.50]
    ];

    for(var i = 0; i < puntos.length; i++){
      var elementos = document.elementsFromPoint ?
        document.elementsFromPoint(puntos[i][0], puntos[i][1]) :
        [document.elementFromPoint(puntos[i][0], puntos[i][1])];
      for(var j = 0; j < elementos.length; j++){
        var host = hostDeRuta(elementos[j]);
        if(host) return host;
      }
    }
    return null;
  }

  function colorDentro(nodo, host){
    var actual = nodo;
    while(actual && actual !== document){
      if(actual === root || actual === document.body || actual.tagName === 'APP-ROOT') break;
      var estilo = window.getComputedStyle(actual);
      var color = estilo.backgroundColor;
      if(!esTransparente(color)) return color;
      if(actual === host) break;
      actual = actual.parentElement;
    }
    return '';
  }

  function splashVisible(){
    var splash = document.getElementById('splash');
    return visible(splash);
  }

  function colorDeRuta(host){
    if(!host) return '';
    var ancho = Math.max(root.clientWidth, window.innerWidth || 0);
    var alto = Math.max(root.clientHeight, window.innerHeight || 0);
    var rect = host.getBoundingClientRect();
    var puntosY = [62, 76, 92, 110, 135, 165, 200];
    var puntosX = [ancho * 0.5, ancho * 0.22, ancho * 0.78];

    for(var y = 0; y < puntosY.length; y++){
      var py = Math.max(rect.top + 1, Math.min(puntosY[y], alto - 1));
      if(py >= rect.bottom) continue;
      for(var x = 0; x < puntosX.length; x++){
        var nodo = document.elementFromPoint(puntosX[x], py);
        if(!nodo || (nodo !== host && !host.contains(nodo))) continue;
        var color = colorDentro(nodo, host);
        if(color) return color;
      }
    }

    var colorHost = window.getComputedStyle(host).backgroundColor;
    return esTransparente(colorHost) ? '' : colorHost;
  }

  function detectarColor(){
    if(splashVisible()) return '#05BF4F';
    if(document.querySelector('app-login-user .auth-screen, app-registrar-user .auth-screen')) return '#00A651';

    var plin = document.querySelector('app-plin');
    if(visible(plin)){
      var pago = plin.querySelector('.bienvenida-box.plin-pago-activo');
      // Al abrir el teclado iOS puede reducir temporalmente el rect del pago.
      // La clase activa es la fuente confiable para mantener el fondo blanco.
      if(pago) return '#FFFFFF';
      var contactos = plin.querySelector('.bienvenida-box.plin-contactos-activo');
      if(visible(contactos)){
        var pantalla = contactos.querySelector('.plin-contactos-pantalla');
        var verde = pantalla ? window.getComputedStyle(pantalla)
          .getPropertyValue('--plin-ref-verde').trim() : '';
        return verde || '#00C84F';
      }
    }

    return colorDeRuta(rutaActiva());
  }

  function aplicar(){
    pendiente = false;
    var color = detectarColor();
    if(!color || color === ultimoColor) return;
    ultimoColor = color;
    root.style.setProperty('background-color', color, 'important');
    if(document.body){
      document.body.style.setProperty('background-color', color, 'important');
    }
  }

  function programar(){
    if(pendiente) return;
    pendiente = true;
    requestAnimationFrame(function(){
      requestAnimationFrame(aplicar);
    });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', programar, {once:true});
  }else{
    programar();
  }

  var observer = new MutationObserver(programar);
  observer.observe(document.documentElement,{
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:['class','hidden','aria-hidden','style']
  });

  window.addEventListener('pageshow', programar);
  window.addEventListener('resize', programar);
  window.addEventListener('focus', programar);
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', programar);
  }
  setTimeout(programar, 300);
  setTimeout(programar, 800);
  setTimeout(programar, 1600);
  setTimeout(programar, 3000);
})();

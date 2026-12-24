(function(){
  'use strict';

  var ua = navigator.userAgent || '';
  var isiOS = /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!isiOS) return;

  var root = document.documentElement;
  var pendiente = false;

  function visible(elemento){
    if(!elemento) return false;
    var estilo = window.getComputedStyle(elemento);
    var rect = elemento.getBoundingClientRect();
    return estilo.display !== 'none' && estilo.visibility !== 'hidden' &&
      estilo.opacity !== '0' && rect.width > 0 && rect.height > 0;
  }

  function colorPlin(){
    if(root.classList.contains('ibk-ios-plin-top-white')) return '#FFFFFF';

    var plin = document.querySelector('app-plin');
    if(!visible(plin)) return '';

    var pago = plin.querySelector('.bienvenida-box.plin-pago-activo');
    // No depender de la altura visible: iOS la cambia al mostrar el teclado.
    if(pago) return '#FFFFFF';

    var contactos = plin.querySelector('.bienvenida-box.plin-contactos-activo');
    if(visible(contactos)){
      var pantalla = contactos.querySelector('.plin-contactos-pantalla');
      var verde = pantalla ? window.getComputedStyle(pantalla)
        .getPropertyValue('--plin-ref-verde').trim() : '';
      return verde || '#00C84F';
    }
    return '';
  }

  function normalizar(color){
    var valor = String(color || '').trim().toLowerCase();
    var match = /^#([0-9a-f]{6})$/i.exec(valor);
    if(match){
      var hex = match[1];
      return 'rgb(' + parseInt(hex.slice(0,2),16) + ',' +
        parseInt(hex.slice(2,4),16) + ',' + parseInt(hex.slice(4,6),16) + ')';
    }
    return valor.replace(/\s+/g,'');
  }

  function aplicar(){
    pendiente = false;
    var color = colorPlin();
    if(!color) return;
    var actualRoot = normalizar(window.getComputedStyle(root).backgroundColor);
    var actualBody = document.body ?
      normalizar(window.getComputedStyle(document.body).backgroundColor) : '';
    var esperado = normalizar(color);
    if(actualRoot !== esperado){
      root.style.setProperty('background-color', color, 'important');
    }
    if(document.body && actualBody !== esperado){
      document.body.style.setProperty('background-color', color, 'important');
    }
  }

  function programar(){
    if(pendiente) return;
    pendiente = true;
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        requestAnimationFrame(aplicar);
      });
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
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', programar);
  }
  setTimeout(programar, 350);
  setTimeout(programar, 900);
  setTimeout(programar, 1800);
})();

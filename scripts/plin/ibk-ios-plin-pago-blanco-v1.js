(function(){
  'use strict';

  var ua = navigator.userAgent || '';
  var isiOS = /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!isiOS) return;

  var html = document.documentElement;
  var guardados = new Map();
  var activoAnterior = false;

  function pagoActivo(){
    // No usamos getBoundingClientRect aquí: al abrir el teclado iOS puede
    // reducir temporalmente el rect y dejar el fondo de Home expuesto.
    return !!document.querySelector('app-plin .bienvenida-box.plin-pago-activo');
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

  function prepararDesplazamiento(pago){
    var paso = pago && pago.querySelector('.plin-pago-paso');
    if(!paso || paso.querySelector('.ibk-ios-plin-pago-scroll-spacer')) return;
    var espacio = document.createElement('div');
    espacio.className = 'ibk-ios-plin-pago-scroll-spacer';
    espacio.dataset.plinAdded = '1';
    espacio.setAttribute('aria-hidden', 'true');
    paso.appendChild(espacio);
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
    var activo = pagoActivo();
    if(activo){
      html.classList.add('ibk-ios-plin-pago-bg');
      html.classList.add('ibk-ios-plin-pago-scroll');
      var pago = document.querySelector('app-plin .bienvenida-box.plin-pago-activo');
      prepararDesplazamiento(pago);
      elementosDeFondo().forEach(forzarBlanco);
    }else if(activoAnterior){
      html.classList.remove('ibk-ios-plin-pago-bg');
      html.classList.remove('ibk-ios-plin-pago-scroll');
      restaurar();
    }
    activoAnterior = activo;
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

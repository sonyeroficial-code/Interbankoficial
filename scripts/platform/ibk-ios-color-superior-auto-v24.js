(function(){
  'use strict';

  var ua = navigator.userAgent || '';
  var isiOS = /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!isiOS) return;

  var root = document.documentElement;
  var meta = document.querySelector('meta[name="theme-color"]');
  var ultimoColor = '';
  var pendiente = false;

  function esTransparente(color){
    if(!color || color === 'transparent') return true;
    return /^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/i.test(color);
  }

  function colorDelNodo(nodo){
    var actual = nodo;
    while(actual && actual !== document){
      if(actual !== root && actual !== document.body && actual.tagName !== 'APP-ROOT'){
        var estilo = window.getComputedStyle(actual);
        var color = estilo.backgroundColor;
        if(!esTransparente(color)) return color;
      }
      actual = actual.parentElement;
    }
    return '';
  }

  function splashVisible(){
    var splash = document.getElementById('splash');
    if(!splash) return false;
    var estilo = window.getComputedStyle(splash);
    return estilo.display !== 'none' && estilo.visibility !== 'hidden' &&
      estilo.opacity !== '0';
  }

  function detectarColor(){
    if(splashVisible()) return '#05BF4F';

    var ancho = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    var alto = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
    var puntosY = [
      Math.min(76, alto * 0.085),
      Math.min(94, alto * 0.105),
      Math.min(118, alto * 0.13)
    ];
    var puntosX = [ancho * 0.5, ancho * 0.22, ancho * 0.78];

    for(var y = 0; y < puntosY.length; y++){
      for(var x = 0; x < puntosX.length; x++){
        var nodo = document.elementFromPoint(puntosX[x], puntosY[y]);
        var color = colorDelNodo(nodo);
        if(color) return color;
      }
    }
    return '';
  }

  function aplicarColor(){
    pendiente = false;
    var color = detectarColor();
    if(!color || color === ultimoColor) return;
    ultimoColor = color;
    root.style.setProperty('background-color', color, 'important');
    if(document.body){
      document.body.style.setProperty('background-color', color, 'important');
    }
    if(meta && meta.getAttribute('content') !== color){
      meta.setAttribute('content', color);
    }
    root.classList.remove('ibk-ios-preboot');
  }

  function programar(){
    if(pendiente) return;
    pendiente = true;
    requestAnimationFrame(function(){
      requestAnimationFrame(aplicarColor);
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
  setTimeout(programar, 350);
  setTimeout(programar, 900);
  setTimeout(programar, 1800);
  setTimeout(programar, 3500);
})();

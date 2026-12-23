(function(){
  'use strict';

  var ua = navigator.userAgent || '';
  var isiOS = /iPad|iPhone|iPod/i.test(ua) ||
              (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!isiOS) return;

  var meta = document.querySelector('meta[name="theme-color"]');
  if(!meta){
    meta = document.createElement('meta');
    meta.setAttribute('name','theme-color');
    document.head.appendChild(meta);
  }

  function homeVisible(){
    var home = document.querySelector('app-home');
    if(!home) return false;
    var cs = window.getComputedStyle(home);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && !!home.querySelector('.homeV142');
  }

  function syncHomeStatusBar(){
    var active = homeVisible();
    document.documentElement.classList.toggle('ibk-ios-home-v3', active);

    /* Mantener verde la barra solo en las vistas que tienen cabecera verde.
       Evitar reescribir el meta con el mismo valor: hay un observador de atributos. */
    var tieneLogin = !!document.querySelector('app-ibk-login');
    var tieneLoginUsuario = !!document.querySelector('app-login-user');
    var tieneCrearCuenta = !!document.querySelector('app-registrar-user');
    var tieneRecuperar = !!document.querySelector('app-recuperar-password');
    var tieneCambiarClave = !!document.querySelector('app-cambiarpassword');
    var tieneOpciones = !!document.querySelector('app-opciones');
    var tieneOperaciones = !!document.querySelector('app-operaciones');
    var authDarkGreen = tieneLoginUsuario || tieneCrearCuenta ||
      tieneRecuperar || tieneCambiarClave;
    var greenRouteReady = active || tieneLogin || authDarkGreen ||
      tieneOpciones || tieneOperaciones;
    var preboot = document.documentElement.classList.contains('ibk-ios-preboot');
    document.documentElement.classList.toggle('ibk-ios-auth-green-v16',authDarkGreen);
    document.documentElement.classList.toggle('ibk-ios-auth-status-green-v17',authDarkGreen);
    var color = authDarkGreen ? '#00A653' :
      ((preboot || active || tieneLogin || tieneOpciones || tieneOperaciones) ? '#05BF4F' : '#FFFFFF');
    if(meta.getAttribute('content') !== color){
      meta.setAttribute('content', color);
    }
    if(greenRouteReady){
      document.documentElement.classList.remove('ibk-ios-preboot');
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', syncHomeStatusBar, {once:true});
  }else{
    syncHomeStatusBar();
  }

  var observer = new MutationObserver(function(){
    requestAnimationFrame(syncHomeStatusBar);
  });
  observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true});

  window.addEventListener('pageshow', syncHomeStatusBar);
})();

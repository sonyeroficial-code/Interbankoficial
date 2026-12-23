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

  function syncStatusBar(){
    var active = homeVisible();
    document.documentElement.classList.toggle('ibk-ios-home-v3', active);

    var tieneLogin = !!document.querySelector('app-ibk-login');
    var tieneLoginUsuario = !!document.querySelector('app-login-user');
    var tieneCrearCuenta = !!document.querySelector('app-registrar-user');
    var tieneRecuperar = !!document.querySelector('app-recuperar-password');
    var tieneCambiarClave = !!document.querySelector('app-cambiarpassword');
    var tieneOpciones = !!document.querySelector('app-opciones');
    var tieneOperaciones = !!document.querySelector('app-operaciones');

    /* La base estable sigue incluyendo todas las pantallas de acceso. */
    var authGreen = tieneLogin || tieneLoginUsuario || tieneCrearCuenta ||
      tieneRecuperar || tieneCambiarClave;

    /* Excepción independiente: únicamente el login principal de Interbank. */
    var mainLoginGreen = tieneLogin && !tieneLoginUsuario && !tieneCrearCuenta &&
      !tieneRecuperar && !tieneCambiarClave;
    var preboot = document.documentElement.classList.contains('ibk-ios-preboot');

    document.documentElement.classList.toggle('ibk-ios-auth-green-v16',authGreen);
    document.documentElement.classList.toggle('ibk-ios-auth-status-green-v17',authGreen);
    document.documentElement.classList.toggle('ibk-ios-main-login-green-v21',mainLoginGreen);

    var color = mainLoginGreen ? '#05BF4F' :
      (authGreen ? '#00A653' :
      ((preboot || active || tieneOpciones || tieneOperaciones) ? '#05BF4F' : '#FFFFFF'));
    if(meta.getAttribute('content') !== color){
      meta.setAttribute('content', color);
    }

    if(active || authGreen || tieneOpciones || tieneOperaciones){
      document.documentElement.classList.remove('ibk-ios-preboot');
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', syncStatusBar, {once:true});
  }else{
    syncStatusBar();
  }

  var observer = new MutationObserver(function(){
    requestAnimationFrame(syncStatusBar);
  });
  observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true});

  window.addEventListener('pageshow', syncStatusBar);
})();

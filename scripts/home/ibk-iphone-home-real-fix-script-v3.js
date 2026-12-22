(function(){
  'use strict';

  var ua = navigator.userAgent || '';
  var isiOS = /iPad|iPhone|iPod/i.test(ua) ||
              (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!isiOS) return;

  var GREEN = '#05BF4F';
  var WHITE = '#FFFFFF';

  document.documentElement.classList.add('ibk-ios-status-v13');

  function ensureStatusLayer(){
    var layer=document.getElementById('ibkIosStatusLayerV13');
    if(layer) return layer;
    layer=document.createElement('div');
    layer.id='ibkIosStatusLayerV13';
    layer.setAttribute('aria-hidden','true');
    if(document.body.firstChild){
      document.body.insertBefore(layer,document.body.firstChild);
    }else{
      document.body.appendChild(layer);
    }
    return layer;
  }

  function measureStatusArea(){
    if(!document.body) return;
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
    document.body.appendChild(probe);
    var measured=Math.max(0,Math.round(probe.getBoundingClientRect().height||0));
    probe.remove();
    document.documentElement.style.setProperty('--ibk-ios-status-height',measured+'px');
  }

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
    var tieneOpciones = !!document.querySelector('app-opciones');
    var tieneOperaciones = !!document.querySelector('app-operaciones');
    var splash=document.getElementById('splash');
    var splashVisible=!!(splash && splash.parentNode && !splash.classList.contains('hide'));
    var color = (splashVisible || active || tieneLogin || tieneOpciones || tieneOperaciones) ? GREEN : WHITE;
    var layer=ensureStatusLayer();
    if(layer.style.getPropertyValue('--ibk-ios-status-color') !== color){
      layer.style.setProperty('--ibk-ios-status-color',color);
    }
    if(meta.getAttribute('content') !== color){
      meta.setAttribute('content', color);
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', syncHomeStatusBar, {once:true});
  }else{
    measureStatusArea();
    syncHomeStatusBar();
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',measureStatusArea,{once:true});
  }

  var observer = new MutationObserver(function(){
    requestAnimationFrame(syncHomeStatusBar);
  });
  observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true});

  window.addEventListener('pageshow', syncHomeStatusBar);
  window.addEventListener('pageshow', measureStatusArea);
  window.addEventListener('orientationchange',function(){setTimeout(measureStatusArea,120);});
})();

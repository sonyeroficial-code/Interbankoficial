/* iOS: estabilizar "Configura tu cuenta" al abrir/cerrar teclado.
   Esta rutina no modifica valores ni envía datos de los campos. */
(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/i.test(ua)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!isiOS) return;

  var html=document.documentElement;
  var selector='app-registrar .reg-root';
  var active=null;
  var baseHeight=0;
  var wasKeyboardOpen=false;
  var frame=0;
  var safeTop=0;
  var resetTimer=0;

  function metrics(){
    var vv=window.visualViewport;
    return {
      height:Math.round(vv&&vv.height||window.innerHeight||0),
      offset:Math.round(vv&&vv.offsetTop||0),
      inner:Math.round(window.innerHeight||0)
    };
  }

  function inputFocused(){
    var el=document.activeElement;
    return !!(el&&el.matches&&el.matches('input,textarea,select')&&
      el.closest&&el.closest('app-registrar'));
  }

  function measureSafeArea(){
    if(!document.body)return 48;
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
    document.body.appendChild(probe);
    var v=Math.round(probe.getBoundingClientRect().height)||0;
    probe.remove();
    return Math.max(48,v);
  }

  function resetScroll(){
    if(!active || !active.isConnected)return;
    if(active.scrollTop!==0)active.scrollTop=0;
    if(document.scrollingElement&&document.scrollingElement.scrollTop)document.scrollingElement.scrollTop=0;
    if(document.body&&document.body.scrollTop)document.body.scrollTop=0;
    if(window.scrollX||window.scrollY){
      try{window.scrollTo(0,0);}catch(e){}
    }
  }

  function queueReset(){
    clearTimeout(resetTimer);
    resetScroll();
    resetTimer=setTimeout(function(){resetScroll();},180);
  }

  function apply(){
    frame=0;
    var node=document.querySelector(selector);
    if(!node){
      if(active){
        clearTimeout(resetTimer);
        html.classList.remove('ibk-ios-config-green-active-v1');
        html.style.removeProperty('--ibk-ios-config-screen-height');
        html.style.removeProperty('--ibk-ios-config-top');
        active=null;
        baseHeight=0;
        safeTop=0;
        wasKeyboardOpen=false;
      }
      return;
    }

    var m=metrics();
    if(!m.height)return;
    var routeChanged=node!==active;
    if(routeChanged){
      active=node;
      // Solo medir ANTES de abrir el teclado. No usar alturas reducidas por él.
      baseHeight=Math.max(m.inner,m.height+m.offset);
      safeTop=measureSafeArea();
      wasKeyboardOpen=false;
      html.style.setProperty('--ibk-ios-config-screen-height',baseHeight+'px');
      html.style.setProperty('--ibk-ios-config-top',safeTop+'px');
      html.classList.add('ibk-ios-config-green-active-v1');
      queueReset();
    }

    var focused=inputFocused();
    var keyboardOpen=m.height<baseHeight-120 && (focused||wasKeyboardOpen);
    if(keyboardOpen){
      wasKeyboardOpen=true;
      // El scroll permitido es el INTERNO del formulario; no mover la cabecera.
      if(focused){
        var field=document.activeElement;
        var rect=field.getBoundingClientRect();
        var visibleBottom=m.offset+m.height-24;
        if(rect.bottom>visibleBottom){
          active.scrollTop+=Math.ceil(rect.bottom-visibleBottom+12);
        }
      }
    }else if(wasKeyboardOpen && m.height>=baseHeight-85){
      wasKeyboardOpen=false;
      // Restaurar tanto el scroll interno como el que WebKit deja en la página.
      queueReset();
    }
  }

  function schedule(){
    if(!frame)frame=requestAnimationFrame(apply);
  }
  function delayed(){
    schedule();
    setTimeout(schedule,90);
    setTimeout(schedule,260);
    setTimeout(schedule,520);
  }
  function onOrientation(){
    // El giro real sí permite medir de nuevo; no confundirlo con el teclado.
    active=null;
    baseHeight=0;
    setTimeout(delayed,160);
  }
  document.addEventListener('focusin',function(e){
    if(e.target.closest&&e.target.closest('app-registrar'))delayed();
  },true);
  document.addEventListener('focusout',function(e){
    if(e.target.closest&&e.target.closest('app-registrar'))delayed();
  },true);
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',delayed,{passive:true});
  window.addEventListener('orientationchange',onOrientation,{passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',schedule,{passive:true});
    window.visualViewport.addEventListener('scroll',schedule,{passive:true});
  }
  function start(){
    var root=document.querySelector('app-root')||document.body;
    // SOLO cambios de nodos: observar style/class aquí causaba un bucle de pintura.
    new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
    delayed();
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',start,{once:true});
  }else start();
})();

/*
 * SOLO iPhone/iPad, SOLO login, creación de cuenta y restablecimiento de contraseña.
 * En iOS el teclado puede reducir visualViewport y dejar el alto 100dvh
 * o el desplazamiento del documento sin restaurar. Conservamos la altura
 * inicial, movemos únicamente el contenido del formulario al editar y
 * restauramos su posición cuando el teclado desaparece.
 * No se leen ni guardan valores de los campos.
 */
(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var ios=/iPad|iPhone|iPod/i.test(ua)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!ios)return;

  var html=document.documentElement;
  var selector='app-login-user .auth-screen, app-registrar-user .auth-screen, app-cambiarpassword .auth-screen';
  var screen=null,base=0,fullHeight=0,raf=0,keyboardOpen=false;

  function metrics(){
    var vv=window.visualViewport;
    return {
      height:Math.round((vv&&vv.height)||window.innerHeight||0),
      offset:Math.round((vv&&vv.offsetTop)||0),
      inner:Math.round(window.innerHeight||0)
    };
  }
  function focusedInput(){
    var el=document.activeElement;
    return el&&el.matches&&el.matches('input,textarea,select')&&
      el.closest&&el.closest('app-login-user,app-registrar-user,app-cambiarpassword')?el:null;
  }
  function resetScroll(node){
    if(node&&node.scrollTop)node.scrollTop=0;
    if(document.scrollingElement&&document.scrollingElement.scrollTop){
      document.scrollingElement.scrollTop=0;
    }
    if(document.body&&document.body.scrollTop)document.body.scrollTop=0;
    if(window.scrollX||window.scrollY){
      try{window.scrollTo(0,0);}catch(e){}
    }
  }
  function apply(){
    raf=0;
    var current=document.querySelector(selector);
    if(!current){
      if(screen)resetScroll(screen);
      screen=null;
      base=0;
      keyboardOpen=false;
      html.classList.remove('ibk-ios-auth-keyboard-stable','ibk-ios-auth-keyboard-open');
      html.style.removeProperty('--ibk-ios-auth-height');
      html.style.removeProperty('--ibk-ios-auth-keyboard-overlap');
      return;
    }
    var changed=current!==screen;
    if(changed){
      screen=current;
      base=0;
      keyboardOpen=false;
    }
    var m=metrics();
    if(!m.height)return;
    var focused=focusedInput();

    // Nunca volver a medir el alto desde la ventana ENCOGIDA por el teclado.
    if(!base){
      base=Math.max(fullHeight,m.inner,m.height+m.offset);
    }
    if(!focused && m.height>=base-85){
      // Adaptar solo cambios reales de orientación o barra del navegador.
      base=Math.max(m.inner,m.height+m.offset);
      fullHeight=base;
    }else{
      fullHeight=Math.max(fullHeight,base);
    }
    html.classList.add('ibk-ios-auth-keyboard-stable');
    html.style.setProperty('--ibk-ios-auth-height',base+'px');

    // Durante la animación de cierre iOS deja el viewport corto unos ms.
    // Conservar el espacio hasta que recupere su altura evita saltos.
    var open=m.height<base-130&&(!!focused||keyboardOpen);
    if(open){
      keyboardOpen=true;
      html.classList.add('ibk-ios-auth-keyboard-open');
      html.style.setProperty('--ibk-ios-auth-keyboard-overlap',
        Math.max(0,base-m.height-m.offset+40)+'px');
      if(focused){
        var rect=focused.getBoundingClientRect();
        var top=m.offset+16;
        var bottom=m.offset+m.height-24;
        // Permite escribir sin desplazar la cabecera completa.
        if(rect.bottom>bottom){
          screen.scrollTop+=Math.ceil(rect.bottom-bottom);
        }else if(rect.top<top){
          screen.scrollTop-=Math.ceil(top-rect.top);
        }
      }
    }else{
      html.classList.remove('ibk-ios-auth-keyboard-open');
      html.style.removeProperty('--ibk-ios-auth-keyboard-overlap');
      // Al cerrar el teclado, quitar el desplazamiento residual de WebKit.
      if(keyboardOpen && m.height>=base-85){
        keyboardOpen=false;
        resetScroll(screen);
      }else if(changed && !focused){
        resetScroll(screen);
      }
    }
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(apply);}
  function delayed(){
    schedule();
    setTimeout(schedule,90);
    setTimeout(schedule,280);
    setTimeout(schedule,520);
  }
  document.addEventListener('focusin',function(e){
    if(e.target.closest&&e.target.closest('app-login-user,app-registrar-user,app-cambiarpassword'))delayed();
  },true);
  document.addEventListener('focusout',function(e){
    if(e.target.closest&&e.target.closest('app-login-user,app-registrar-user,app-cambiarpassword'))delayed();
  },true);
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',delayed,{passive:true});
  window.addEventListener('orientationchange',function(){
    fullHeight=0;
    base=0;
    delayed();
  },{passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',schedule,{passive:true});
    window.visualViewport.addEventListener('scroll',schedule,{passive:true});
  }
  var observer=new MutationObserver(schedule);
  function start(){
    observer.observe(document.querySelector('app-root')||document.body,
      {childList:true,subtree:true});
    delayed();
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',start,{once:true});
  }else start();
})();

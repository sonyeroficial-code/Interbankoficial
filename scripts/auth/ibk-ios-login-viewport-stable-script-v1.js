(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  if(!(/iPad|iPhone|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)))return;
  var html=document.documentElement;
  html.classList.add('ibk-ios');
  var stableHeight=0,keyboardShift=0,pending=0,activeRoot=null;
  var pendingRechecks=[];
  function root(){return document.querySelector('app-ibk-login .bienvenida-box');}
  function passwordFocused(){
    var el=document.activeElement;
    return !!(el&&el.matches&&el.matches('app-ibk-login input.clave,app-ibk-login input[type="password"],app-ibk-login input[type="text"].clave'));
  }
  function viewport(){
    var vv=window.visualViewport;
    return {height:Math.round((vv&&vv.height)||window.innerHeight||0),top:Math.round((vv&&vv.offsetTop)||0)};
  }
  function setShift(value){
    keyboardShift=Math.max(0,Math.round(value)||0);
    html.style.setProperty('--ibk-login-keyboard-shift',keyboardShift+'px');
  }
  function update(){
    pending=0;
    var el=root();
    if(!el){activeRoot=null;setShift(0);return;}
    if(el!==activeRoot){activeRoot=el;stableHeight=0;setShift(0);}
    var v=viewport(),focus=passwordFocused();
    var viewportHeight=v.height;
    if(!viewportHeight)return;
    /* Una vez abierto el teclado, conservar la altura tomada con él cerrado. */
    var keyboardVisible=focus && stableHeight>0 && viewportHeight < stableHeight-110;
    if(!keyboardVisible && !focus && (stableHeight===0 || viewportHeight>=stableHeight-85)){
      stableHeight=viewportHeight;
    }else if(!stableHeight){
      stableHeight=Math.max(viewportHeight,Math.round(window.innerHeight)||viewportHeight);
    }
    html.style.setProperty('--ibk-login-screen-height',stableHeight+'px');
    html.style.setProperty('--ibk-login-vh',(stableHeight/100)+'px');
    if(!keyboardVisible){
      setShift(0);
      return;
    }
    /* Desplazar solamente la vista de login lo indispensable para que
       contraseña e Ingresar no queden debajo del teclado de Safari. */
    var submit=el.querySelector('.btnIngresar');
    var field=el.querySelector('input.clave');
    var anchor=submit||field;
    if(!anchor)return;
    var viewportBottom=v.top+viewportHeight;
    var anchorBottom=anchor.getBoundingClientRect().bottom;
    var delta=Math.max(0,anchorBottom-(viewportBottom-16));
    var next=Math.min(Math.max(0,stableHeight*0.44),keyboardShift+delta);
    setShift(next);
  }
  function schedule(){if(!pending)pending=requestAnimationFrame(update);}
  function recheck(){
    schedule();
    [90,250,480].forEach(function(delay){pendingRechecks.push(setTimeout(schedule,delay));});
  }
  function onFocusOut(){
    /* iOS puede dejar el viewport desplazado tras ocultar el teclado. */
    recheck();
    [140,360].forEach(function(delay){setTimeout(function(){
      if(!passwordFocused()&&root()){
        setShift(0);
        try{window.scrollTo(0,0);}catch(e){}
        schedule();
      }
    },delay);});
  }
  document.addEventListener('focusin',function(e){if(e.target.closest&&e.target.closest('app-ibk-login'))recheck();},true);
  document.addEventListener('focusout',function(e){if(e.target.closest&&e.target.closest('app-ibk-login'))onFocusOut();},true);
  window.addEventListener('resize',schedule,{passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',schedule,{passive:true});
    window.visualViewport.addEventListener('scroll',schedule,{passive:true});
  }
  window.addEventListener('pageshow',recheck,{passive:true});
  window.addEventListener('load',recheck,{passive:true});
  window.addEventListener('orientationchange',function(){stableHeight=0;setShift(0);recheck();},{passive:true});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)recheck();});
  var observer=new MutationObserver(function(){
    var current=root();
    if(current!==activeRoot)schedule();
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',recheck,{once:true});else recheck();
})();

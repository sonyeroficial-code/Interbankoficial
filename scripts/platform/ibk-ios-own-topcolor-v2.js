/* Ajuste preciso para el área blanca sobre dos cabeceras iPhone.
   Detecta las cabeceras Angular reales (app-multiple y app-add-banco)
   y extiende sus propios colores únicamente hasta donde comienzan. */
(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var ios=/iPhone|iPad|iPod/i.test(ua)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!ios)return;

  var html=document.documentElement;
  var previous='';
  var pending=false;
  function visible(el){
    if(!el || !el.isConnected)return false;
    var s=window.getComputedStyle(el);
    if(s.display==='none'||s.visibility==='hidden')return false;
    var r=el.getBoundingClientRect();
    return r.height>20 && r.width>50;
  }
  function getActive(){
    // La segunda pantalla no es app-multiple; es app-add-banco.
    var cci=document.querySelector('app-add-banco .ab-header');
    if(visible(cci))return {name:'cci',header:cci};
    var options=document.querySelector('app-multiple .options-header');
    if(visible(options))return {name:'opciones',header:options};
    return null;
  }
  function putVar(name,value){
    if(html.style.getPropertyValue(name)!==value)html.style.setProperty(name,value);
  }
  function sync(){
    pending=false;
    var active=getActive();
    if(!active){
      if(previous){
        html.removeAttribute('data-ibk-ios-top-v2');
        ['--ibk-ios-top-v2-gap','--ibk-ios-top-v2-solid','--ibk-ios-top-v2-image'].forEach(function(n){html.style.removeProperty(n);});
        previous='';
      }
      return;
    }
    var h=active.header;
    var cs=getComputedStyle(h);
    var bounds=h.getBoundingClientRect();
    // En la PWA el hueco puede ser mayor que env(safe-area-inset-top).
    // Medir la distancia real evita que sólo cambien los primeros 8-50 px.
    var gap=Math.max(0,Math.min(200,Math.ceil(bounds.top)+2));
    var bgImage=cs.backgroundImage && cs.backgroundImage!=='none'?cs.backgroundImage:'none';
    var color=cs.backgroundColor;
    if(!color||color==='transparent'||color==='rgba(0, 0, 0, 0)'){
      color=active.name==='opciones'?'#003366':'#05bf4f';
    }
    // El fondo de Opciones es un degradado azul/verde; CCI es verde.
    if(previous!==active.name){
      html.setAttribute('data-ibk-ios-top-v2',active.name);
      previous=active.name;
    }
    putVar('--ibk-ios-top-v2-gap',gap+'px');
    putVar('--ibk-ios-top-v2-solid',color);
    putVar('--ibk-ios-top-v2-image',bgImage);
  }
  function schedule(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(sync);
  }
  function start(){
    schedule();
    var root=document.querySelector('app-root')||document.body;
    if(root)new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
    window.addEventListener('popstate',schedule,{passive:true});
    window.addEventListener('hashchange',schedule,{passive:true});
    window.addEventListener('pageshow',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('orientationchange',schedule,{passive:true});
    if(window.visualViewport){
      window.visualViewport.addEventListener('resize',schedule,{passive:true});
      window.visualViewport.addEventListener('scroll',schedule,{passive:true});
    }
    setTimeout(schedule,250);
    setTimeout(schedule,900);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();

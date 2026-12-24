!function(){
  'use strict';

  var splash=document.getElementById('splash');
  if(!splash)return;

  var finished=false;
  var observer=null;

  function closeSplash(){
    if(finished)return;
    finished=true;

    if(observer){
      try{observer.disconnect()}catch(_){ }
    }

    try{
      splash.classList.add('hide');
      splash.setAttribute('aria-hidden','true');
      splash.style.setProperty('opacity','0','important');
      splash.style.setProperty('visibility','hidden','important');
      splash.style.setProperty('pointer-events','none','important');
    }catch(_){ }

    setTimeout(function(){
      if(splash&&splash.parentNode)splash.parentNode.removeChild(splash);
    },350);
  }

  function appReady(){
    try{
      var root=document.querySelector('app-root');
      if(root&&root.children.length)closeSplash();
    }catch(_){ }
  }

  try{
    var root=document.querySelector('app-root');
    if(window.MutationObserver&&root){
      observer=new MutationObserver(appReady);
      observer.observe(root,{childList:true,subtree:true});
    }
  }catch(_){ }

  document.addEventListener('DOMContentLoaded',function(){
    setTimeout(appReady,50);
  },{once:true});

  window.addEventListener('load',function(){
    setTimeout(closeSplash,300);
  },{once:true});

  window.addEventListener('error',function(){
    setTimeout(closeSplash,250);
  },true);

  window.addEventListener('unhandledrejection',function(){
    setTimeout(closeSplash,250);
  },true);

  // Nunca dejar la aplicación bloqueada en el splash por un recurso fallido.
  setTimeout(closeSplash,2500);
}();

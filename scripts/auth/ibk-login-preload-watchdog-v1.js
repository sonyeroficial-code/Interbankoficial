(function(){
  'use strict';
  var released=false;
  var releaseAt=Date.now()+2400;
  function releasePreload(){
    if(released) return;
    var login=document.querySelector('app-ibk-login');
    if(!login) return;
    var preload=login.querySelector('.preCarga');
    if(!preload) return;
    preload.style.setProperty('display','none','important');
    preload.setAttribute('aria-hidden','true');
    released=true;
  }
  setTimeout(releasePreload,2400);
  setTimeout(releasePreload,3400);
  setTimeout(releasePreload,5000);
  new MutationObserver(function(){
    if(!released && document.querySelector('app-ibk-login')){
      setTimeout(releasePreload,Math.max(0,releaseAt-Date.now()));
    }
  }).observe(document.documentElement,{childList:true,subtree:true});
})();

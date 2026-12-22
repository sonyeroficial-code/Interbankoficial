(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/i.test(ua) ||
            (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  if(!isiOS) return;

  document.documentElement.classList.add('ibk-ios-home-v4');

  /* Medimos el safe-area real. Si el WebView/PWA reporta 0, usamos 48px. */
  function updateTopInset(){
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
    document.body.appendChild(probe);
    var measured=probe.getBoundingClientRect().height||0;
    probe.remove();
    var top=Math.max(48, Math.round(measured));
    document.documentElement.style.setProperty('--ibk-home-ios-top', top+'px');
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',updateTopInset,{once:true});
  }else{
    updateTopInset();
  }
  window.addEventListener('orientationchange',function(){setTimeout(updateTopInset,120)});
  window.addEventListener('pageshow',updateTopInset);
})();

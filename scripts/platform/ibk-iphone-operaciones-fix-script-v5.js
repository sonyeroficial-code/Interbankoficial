(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/i.test(ua) ||
            (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  if(!isiOS) return;

  document.documentElement.classList.add('ibk-ios-ops-v5');

  function updateOpsInset(){
    if(!document.body) return;
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
    document.body.appendChild(probe);
    var measured=probe.getBoundingClientRect().height||0;
    probe.remove();
    /* En algunos PWA/WebView iOS el env() devuelve 0 aunque la barra se superponga. */
    var top=Math.max(48,Math.round(measured));
    document.documentElement.style.setProperty('--ibk-ops-ios-top',top+'px');
  }

  function syncTheme(){
    var ops=document.querySelector('app-operaciones');
    if(!ops) return;
    var cs=getComputedStyle(ops);
    var visible=cs.display!=='none' && cs.visibility!=='hidden';
    if(visible){
      var meta=document.querySelector('meta[name="theme-color"]');
      if(meta) meta.setAttribute('content','#05BF4F');
    }
  }

  function run(){ updateOpsInset(); syncTheme(); }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',run,{once:true});
  }else run();
  window.addEventListener('pageshow',run);
  window.addEventListener('orientationchange',function(){setTimeout(run,120)});
  new MutationObserver(function(){requestAnimationFrame(syncTheme)}).observe(document.documentElement,{childList:true,subtree:true});
})();

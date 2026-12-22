(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/i.test(ua) ||
            (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  if(!isiOS) return;

  document.documentElement.classList.add('ibk-ios-edit-v6');

  function updateEditInset(){
    if(!document.body) return;
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
    document.body.appendChild(probe);
    var measured=probe.getBoundingClientRect().height||0;
    probe.remove();
    /* Fallback para PWA/WebView iOS que reporta env() = 0. */
    var top=Math.max(48,Math.round(measured));
    document.documentElement.style.setProperty('--ibk-edit-ios-top',top+'px');
  }

  function editableVisible(){
    var el=document.querySelector('app-editable');
    if(!el) return false;
    var cs=getComputedStyle(el);
    return cs.display!=='none' && cs.visibility!=='hidden';
  }

  function syncTheme(){
    if(!editableVisible()) return;
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute('content','#FFFFFF');
  }

  function run(){ updateEditInset(); syncTheme(); }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',run,{once:true});
  }else run();

  window.addEventListener('pageshow',run);
  window.addEventListener('orientationchange',function(){setTimeout(run,120)});
  new MutationObserver(function(){requestAnimationFrame(syncTheme)}).observe(document.documentElement,{childList:true,subtree:true});
})();

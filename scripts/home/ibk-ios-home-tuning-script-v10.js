(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!isiOS) return;
  function updateHomeTop(){
    if(!document.body) return;
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
    document.body.appendChild(probe);
    var measured=Math.round(probe.getBoundingClientRect().height||0);
    probe.remove();
    var tuned=measured ? Math.max(20, Math.min(30, measured - 18)) : 26;
    document.documentElement.style.setProperty('--ibk-home-ios-top', tuned + 'px');
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute('content','#05BF4F');
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded', updateHomeTop, {once:true});
  } else updateHomeTop();
  window.addEventListener('pageshow', updateHomeTop, {passive:true});
  window.addEventListener('orientationchange', function(){setTimeout(updateHomeTop,120);}, {passive:true});
})();

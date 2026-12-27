(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!isiOS) return;

  var html=document.documentElement;

  function visible(el){
    if(!el) return false;
    var cs=getComputedStyle(el);
    return cs.display!=='none' && cs.visibility!=='hidden';
  }

  function updateInset(){
    if(!document.body) return;
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
    document.body.appendChild(probe);
    var measured=probe.getBoundingClientRect().height||0;
    probe.remove();
    var top=Math.max(48,Math.round(measured));
    html.style.setProperty('--ibk-ios-config-top', top+'px');
  }

  function sync(){
    updateInset();
    var page=document.querySelector('app-registrar');
    if(page && visible(page)){
      html.classList.add('ibk-ios-config-green-active-v1');
    }else{
      html.classList.remove('ibk-ios-config-green-active-v1');
    }
  }

  function run(){ requestAnimationFrame(sync); }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',run,{once:true});
  }else{
    run();
  }

  window.addEventListener('pageshow',run,{passive:true});
  window.addEventListener('resize',run,{passive:true});
  window.addEventListener('orientationchange',function(){setTimeout(run,120);},{passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',run,{passive:true});
  }

  new MutationObserver(function(){ requestAnimationFrame(sync); }).observe(document.documentElement,{
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:['class','style','hidden','aria-hidden']
  });
})();

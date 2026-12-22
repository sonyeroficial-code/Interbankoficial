(function(){
  var resizeObs=null;
  var observedFooter=null;
  var raf=0;

  function measureCuentaFooter(){
    raf=0;
    var app=document.querySelector('app-cuenta');
    if(!app) return;
    var scroller=app.querySelector('.cuenta-scroll');
    var footer=app.querySelector('app-footer .footer') || document.querySelector('app-footer .footer');
    if(!scroller || !footer) return;

    var rect=footer.getBoundingClientRect();
    var h=Math.max(0, Math.ceil(rect.height));
    if(h){
      app.style.setProperty('--ibk-footer-real-h', h+'px');
      scroller.style.setProperty('scroll-padding-bottom', (h+10)+'px', 'important');
    }

    if(window.ResizeObserver && footer!==observedFooter){
      try{ if(resizeObs) resizeObs.disconnect(); }catch(e){}
      resizeObs=new ResizeObserver(schedule);
      resizeObs.observe(footer);
      observedFooter=footer;
    }
  }

  function schedule(){
    if(raf) return;
    raf=requestAnimationFrame(measureCuentaFooter);
  }

  var mo=new MutationObserver(schedule);
  mo.observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('orientationchange',schedule,{passive:true});
  window.addEventListener('pageshow',schedule,{passive:true});
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) schedule(); },true);

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',function(){schedule();setTimeout(schedule,100);setTimeout(schedule,500);},{once:true});
  }else{
    schedule();setTimeout(schedule,100);setTimeout(schedule,500);
  }
})();

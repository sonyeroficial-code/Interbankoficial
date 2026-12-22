(function(){
  var isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(
    navigator.platform==='MacIntel' && navigator.maxTouchPoints>1
  );
  if(!isIOS) return;
  function getSafeTop(){
    var vv=window.visualViewport;
    var top=vv && typeof vv.offsetTop==='number' ? Math.round(vv.offsetTop) : 0;
    if(!top || top < 18) top = 46;
    return top;
  }
  function apply(){
    document.documentElement.style.setProperty('--ibk-ios-safe-top-fix', getSafeTop()+'px');
  }
  apply();
  window.addEventListener('resize', apply, {passive:true});
  window.addEventListener('orientationchange', apply, {passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', apply, {passive:true});
    window.visualViewport.addEventListener('scroll', apply, {passive:true});
  }
})();

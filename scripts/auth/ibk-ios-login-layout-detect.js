(function(){
  try{
    var ua=navigator.userAgent||'';
    var isIOS=/iPad|iPhone|iPod/.test(ua) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    if(isIOS) document.documentElement.classList.add('ibk-ios');
  }catch(e){}
})();

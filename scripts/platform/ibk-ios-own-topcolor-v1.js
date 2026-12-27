(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!isiOS) return;

  var html=document.documentElement;
  var selectors=[
    'app-opciones .ibk-opciones-cabecera',
    'app-opciones .opciones-header',
    'app-multiple .options-header'
  ];

  function isVisible(el){
    if(!el) return false;
    var cs=getComputedStyle(el);
    if(cs.display==='none' || cs.visibility==='hidden' || parseFloat(cs.opacity||'1')===0) return false;
    var r=el.getBoundingClientRect();
    return r.width>10 && r.height>10;
  }

  function pickHeader(){
    for(var i=0;i<selectors.length;i++){
      var nodes=document.querySelectorAll(selectors[i]);
      for(var j=0;j<nodes.length;j++){
        if(isVisible(nodes[j])) return nodes[j];
      }
    }
    return null;
  }

  function readBackground(el){
    var cs=getComputedStyle(el);
    var image=cs.backgroundImage;
    if(image && image!=='none') return image;
    var color=cs.backgroundColor;
    return color && color!=='rgba(0, 0, 0, 0)' ? color : '#05BF4F';
  }

  function sync(){
    var header=pickHeader();
    if(!header){
      html.classList.remove('ibk-ios-own-topcolor-v1');
      html.style.removeProperty('--ibk-ios-own-top-bg');
      return;
    }
    html.style.setProperty('--ibk-ios-own-top-bg', readBackground(header));
    html.classList.add('ibk-ios-own-topcolor-v1');
  }

  var raf=0;
  function requestSync(){
    if(raf) cancelAnimationFrame(raf);
    raf=requestAnimationFrame(function(){ raf=0; sync(); });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded', requestSync, {once:true});
  } else {
    requestSync();
  }

  window.addEventListener('load', requestSync, {passive:true});
  window.addEventListener('pageshow', requestSync, {passive:true});
  window.addEventListener('resize', requestSync, {passive:true});
  window.addEventListener('orientationchange', function(){ setTimeout(requestSync, 120); }, {passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', requestSync, {passive:true});
    window.visualViewport.addEventListener('scroll', requestSync, {passive:true});
  }

  var mo=new MutationObserver(requestSync);
  mo.observe(document.documentElement, {subtree:true, childList:true, attributes:true, attributeFilter:['class','style','hidden','aria-hidden']});
})();

(function(){
  function esVerdeInterbank(color){
    var c = String(color || '').replace(/\s+/g,'');
    return c.includes('rgb(5,191,79)') || c.includes('rgba(5,191,79') || c.includes('rgb(0,181,91)') || c.includes('rgba(0,181,91');
  }
  function marcarMonto(root){
    root = root || document;
    var scope = root.querySelector ? root : document;
    var app = scope.querySelector('app-constancia, .ibk-share-constancia-root, .ibk-share-only-constancia, .constancia-share-root') || scope;
    if(!app || !app.querySelectorAll) return;
    var nodes = app.querySelectorAll('span, div');
    nodes.forEach(function(el){
      var txt = (el.textContent || '').trim();
      if(!txt) return;
      var cs = window.getComputedStyle ? getComputedStyle(el) : null;
      if(!cs) return;
      var fs = parseFloat(cs.fontSize || '0') || 0;
      var isAmount = /^\d[\d.,]+$/.test(txt);
      var isCurrency = /^S\/?$/.test(txt.replace(/\s+/g,'')) || /^\$$/.test(txt.replace(/\s+/g,''));
      if((isAmount || isCurrency) && fs >= 26 && esVerdeInterbank(cs.color)){
        el.classList.add('ibk-monto-pesito');
        el.style.fontFamily = 'Geometria-Medium, Geometria, Roboto, sans-serif';
        el.style.fontWeight = '500';
        el.style.letterSpacing = '0';
      }
    });
  }
  function run(){
    try{ marcarMonto(document); }catch(e){}
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', run, {once:true});
  } else {
    run();
  }
  var obs = new MutationObserver(function(){ run(); });
  obs.observe(document.documentElement || document.body, {childList:true, subtree:true});
  window.__ibkAjustarMontoConstanciaPesito__ = run;
})();

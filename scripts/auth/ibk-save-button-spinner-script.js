(function(){
  'use strict';
  var restoreTimer=null;
  function normalize(v){return String(v||'').replace(/\s+/g,' ').trim().toLowerCase();}
  function findButton(){
    var buttons=document.querySelectorAll('button.mic-btn-primary, button');
    for(var i=0;i<buttons.length;i++){
      if(normalize(buttons[i].textContent)==='guardar y volver') return buttons[i];
    }
    return null;
  }
  function restore(btn){
    if(!btn) return;
    if(btn.__ibkOriginalHTML!==undefined) btn.innerHTML=btn.__ibkOriginalHTML;
    btn.classList.remove('ibk-saving');
    btn.disabled=false;
  }
  window.__IBK_SAVE_BUTTON_START=function(){
    var btn=findButton();
    if(!btn) return;
    clearTimeout(restoreTimer);
    if(btn.__ibkOriginalHTML===undefined) btn.__ibkOriginalHTML=btn.innerHTML;
    btn.classList.add('ibk-saving');
    btn.disabled=true;
    btn.innerHTML='<span class="ibk-btn-spinner" aria-hidden="true"></span><span class="ibk-btn-saving-text">Guardando...</span>';
    restoreTimer=setTimeout(function(){
      if(document.body.contains(btn)) restore(btn);
    },2500);
  };
})();

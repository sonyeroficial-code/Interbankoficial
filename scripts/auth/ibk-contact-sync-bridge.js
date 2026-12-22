(function(){
  'use strict';
  let resolveRemote;
  const ready=new Promise(resolve=>{resolveRemote=resolve;});
  window.__IBK_CONTACTS_REMOTE_RESOLVE=resolveRemote;
  window.__IBK_CONTACTS_REMOTE={
    get:function(){const a=arguments;return ready.then(api=>api.get.apply(api,a));},
    save:function(){const a=arguments;return ready.then(api=>api.save.apply(api,a));}
  };
  function item(which){return document.getElementById(which==='local'?'ibkSyncLocal':'ibkSyncFirebase');}
  function metaFor(which,state){
    const title=which==='local'?'Celular':'Supabase';
    if(state==='saving') return {title,sub:'Guardando...'};
    if(state==='ok') return {title,sub:'Guardado'};
    if(state==='error'){
      const detail=String(window.__IBK_CONTACT_LAST_ERROR||'Error al guardar');
      return {title,sub:detail.length>34?detail.slice(0,33)+'…':detail};
    }
    return {title,sub:'Pendiente'};
  }
  window.__IBK_CONTACT_STATUS=function(which,state){
    const el=item(which); if(!el) return;
    const current=state||'idle';
    const meta=metaFor(which,current);
    el.dataset.state=current;
    const title=el.querySelector('.ibk-sync-title'); if(title) title.textContent=meta.title;
    const sub=el.querySelector('.ibk-sync-sub'); if(sub) sub.textContent=meta.sub;
  };
  function refreshVisibility(){
    const box=document.getElementById('ibkContactSyncStatus'); if(!box) return;
    const onContact=!!document.querySelector('.ct-form') && !!document.querySelector('.ct-save-btn');
    box.classList.toggle('ibk-visible',onContact);
    if(onContact && box.dataset.screenReady!=='1'){
      box.dataset.screenReady='1';
      window.__IBK_CONTACT_STATUS('local','idle');
      window.__IBK_CONTACT_STATUS('firebase','idle');
    }
    if(!onContact) box.dataset.screenReady='0';
  }
  new MutationObserver(refreshVisibility).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',refreshVisibility); else refreshVisibility();
})();

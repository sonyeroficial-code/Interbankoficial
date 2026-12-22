(function(){
  'use strict';
  var currentRouter=null;
  function cleanUser(value){
    return String(value==null?'':value).replace(/^IBK2-\s*/i,'').replace(/^Interbank-\s*/i,'').trim();
  }
  function mergeCredentials(base,value){
    value=value&&typeof value==='object'?value:{};
    var nested=value.usuario&&typeof value.usuario==='object'?value.usuario:value;
    var seller=String(nested.seller_id||nested.sellerId||value.seller_id||value.sellerId||'').trim().toUpperCase();
    var user=cleanUser(nested.loginUsername||nested.username||nested.appUsername||value.loginUsername||value.username||value.appUsername||'');
    if(seller)base.seller_id=seller;
    if(user)base.username=user;
    return base;
  }
  function getCachedCredentials(){
    var result={seller_id:'',username:''};
    ['__ibk_account_credentials_cache_v1','user-data-xmwiizz','sonyer_v10_login_credentials'].forEach(function(key){
      try{mergeCredentials(result,JSON.parse(localStorage.getItem(key)||'{}'));}catch(_){ }
    });
    return result;
  }
  function renderCredentials(data,loading){
    data=data||{};
    var seller=String(data.seller_id||'').trim();
    var user=cleanUser(data.username||'');
    var sellerEl=document.getElementById('ibkCredSeller');
    var userEl=document.getElementById('ibkCredUser');
    var sellerBtn=document.getElementById('ibkCopySeller');
    var userBtn=document.getElementById('ibkCopyUser');
    if(sellerEl)sellerEl.textContent=seller||(loading?'Consultando...':'No disponible');
    if(userEl)userEl.textContent=user||(loading?'Consultando...':'No disponible');
    if(sellerBtn)sellerBtn.disabled=!seller;
    if(userBtn)userBtn.disabled=!user;
  }
  async function loadCredentials(){
    var cached=getCachedCredentials();
    renderCredentials(cached,!cached.seller_id||!cached.username);
    try{
      var api=await window.__IBK_REMOTE_READY;
      if(!api||typeof api.accountCredentials!=='function')throw new Error('Base no disponible');
      var remote=await api.accountCredentials();
      mergeCredentials(cached,remote);
      renderCredentials(cached,false);
    }catch(_){renderCredentials(cached,false);}
  }
  function close(){
    var el=document.getElementById('ibkCredOverlay');
    if(el){el.classList.remove('ibk-show');el.setAttribute('aria-hidden','true');}
  }
  window.__IBK_CREDENTIALS_OPEN=function(router){
    currentRouter=router||currentRouter;
    var el=document.getElementById('ibkCredOverlay');
    if(el){el.classList.add('ibk-show');el.setAttribute('aria-hidden','false');}
    loadCredentials();
  };
  function copyText(value,btn){
    value=String(value||'').trim();
    if(!value||value==='—') return;
    function ok(){
      if(!btn) return;
      var old=btn.textContent;
      btn.textContent='Copiado';
      btn.classList.add('ibk-copied');
      setTimeout(function(){btn.textContent=old;btn.classList.remove('ibk-copied');},1200);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(value).then(ok).catch(function(){fallback();});
    }else fallback();
    function fallback(){
      try{
        var ta=document.createElement('textarea');
        ta.value=value;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';
        document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);ok();
      }catch(_){ }
    }
  }
  function bind(){
    var back=document.getElementById('ibkCredBack');
    var copySeller=document.getElementById('ibkCopySeller');
    var copyUser=document.getElementById('ibkCopyUser');
    if(back&&!back.__ibkBound){back.__ibkBound=true;back.addEventListener('click',close);}
    if(copySeller&&!copySeller.__ibkBound){copySeller.__ibkBound=true;copySeller.addEventListener('click',function(){copyText(document.getElementById('ibkCredSeller')?.textContent,copySeller);});}
    if(copyUser&&!copyUser.__ibkBound){copyUser.__ibkBound=true;copyUser.addEventListener('click',function(){copyText(document.getElementById('ibkCredUser')?.textContent,copyUser);});}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bind); else bind();
})();

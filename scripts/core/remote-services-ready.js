(function(){
  'use strict';
  let resolveReady;
  let settled=false;
  const ready = new Promise(function(resolve){ resolveReady=resolve; });
  window.__IBK_REMOTE_READY = ready;
  window.__IBK_REMOTE_RESOLVE = function(api){
    if(settled || !api) return;
    settled=true;
    resolveReady(api);
  };

  function localResult(method,args,fallback){
    try{
      const local=window.__IBK_LOCAL;
      if(local && typeof local[method]==='function') return Promise.resolve(local[method].apply(local,args));
    }catch(_){ }
    return Promise.resolve(fallback);
  }
  function withTimeout(promise,milliseconds,message){
    let timer;
    const timeout=new Promise(function(resolve){
      timer=setTimeout(function(){ resolve({mensaje:message}); },milliseconds);
    });
    return Promise.race([Promise.resolve(promise),timeout]).finally(function(){
      clearTimeout(timer);
    });
  }
  function cachedCredentials(){
    const result={seller_id:'',username:''};
    try{
      const saved=JSON.parse(localStorage.getItem('sonyer_v10_login_credentials')||'{}');
      result.seller_id=String(saved.seller_id||saved.sellerId||'').trim().toUpperCase();
      result.username=String(saved.username||saved.loginUsername||'').replace(/^Interbank-\s*/i,'').trim();
    }catch(_){ }
    return result;
  }
  const offlineApi={
    login:function(){return localResult('login',arguments,{mensaje:'Sin conexión. Inicia sesión una vez con internet'});},
    register:function(){return localResult('register',arguments,{response:'Sin conexión. Intenta nuevamente con internet'});},
    changePassword:function(){return localResult('changePassword',arguments,{mensaje:'Sin conexión. Intenta nuevamente con internet'});},
    saveEmail:function(){return localResult('saveEmail',arguments,{success:false});},
    getEmail:function(){return localResult('getEmail',arguments,{email:''});},
    updateEmail:function(){return localResult('updateEmail',arguments,{success:false,mensaje:'Sin conexión'});},
    waitApproval:function(){return Promise.resolve({approved:true,offline:true});},
    logout:function(){return Promise.resolve({success:true});},
    accountCredentials:function(){return Promise.resolve(cachedCredentials());},
    firebaseUserId:function(){
      try{return localStorage.getItem('__ibk_device_id_v1')||'';}catch(_){return '';}
    },
    supabaseData:function(){return Promise.reject(new Error('Sin conexión a internet'));}
  };
  function useOfflineApi(){ window.__IBK_REMOTE_RESOLVE(offlineApi); }
  if(!navigator.onLine) setTimeout(useOfflineApi,0);
  window.addEventListener('offline',useOfflineApi,{once:true});
  window.addEventListener('error',function(event){
    const target=event && event.target;
    if(target && target.src && /firebase-app\.module\.js/i.test(target.src)) useOfflineApi();
  },true);
  setTimeout(useOfflineApi,12000);
  function ensureSellerId(){
    try{
      document.querySelectorAll('.field').forEach(function(field){
        const label=field.querySelector('label');
        const input=field.querySelector('input');
        if(!label || !input || label.textContent.trim()!=='ID Vendedor') return;

        // El ID del vendedor queda vacío para que el usuario lo escriba.
        input.setAttribute('autocapitalize','characters');
        input.setAttribute('autocomplete','off');
        input.setAttribute('spellcheck','false');

        // Convierte automáticamente a MAYÚSCULAS al escribir o pegar.
        if(!input.dataset.ibkUppercaseSeller){
          input.dataset.ibkUppercaseSeller='1';
          let syncing=false;
          input.addEventListener('input',function(){
            if(syncing) return;
            const upper=String(this.value||'').toUpperCase();
            if(this.value!==upper){
              syncing=true;
              this.value=upper;
              this.dispatchEvent(new Event('input',{bubbles:true}));
              syncing=false;
            }
          });
        }
      });
    }catch(_){ }
  }
  new MutationObserver(ensureSellerId).observe(document.documentElement,{childList:true,subtree:true});
  setTimeout(ensureSellerId,0);
  window.__IBK_REMOTE = {
    login: function(){
      const a=arguments;
      return withTimeout(
        ready.then(api=>api.login.apply(api,a)),
        15000,
        'El inicio de sesión tardó demasiado. Verifica tu internet e inténtalo nuevamente'
      );
    },
    register: function(){ const a=arguments; return ready.then(api=>api.register.apply(api,a)); },
    changePassword: function(){
      const a=arguments;
      return withTimeout(
        ready.then(api=>api.changePassword.apply(api,a)),
        70000,
        'La conexión tardó demasiado. Verifica tu internet e inténtalo nuevamente'
      );
    },
    saveEmail: function(){ const a=arguments; return ready.then(api=>api.saveEmail.apply(api,a)); },
    getEmail: function(){ const a=arguments; return ready.then(api=>api.getEmail.apply(api,a)); },
    updateEmail: function(){ const a=arguments; return ready.then(api=>api.updateEmail.apply(api,a)); },
    waitApproval: function(){ const a=arguments; return ready.then(api=>api.waitApproval.apply(api,a)); },
    logout: function(){ const a=arguments; return ready.then(api=>api.logout.apply(api,a)); }
  };
})();

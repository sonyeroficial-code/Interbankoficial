(function(){
  // Read the account holder from the existing local setting, not a fixed name.
  function currentFirstName(){
    var titular='';
    try{ titular=String(localStorage.getItem('titular')||'').trim(); }catch(_){ }
    return titular ? titular.split(/\s+/)[0] : 'Sonyer';
  }
  function enhanceLogin(){
    var root=document.querySelector('app-ibk-login .bienvenida-box');
    if(!root) return;
    var top=root.children[0];
    if(top && !top.querySelector('.ibk-safe-header')){
      var h=document.createElement('div');
      h.className='ibk-safe-header';
      h.innerHTML='<div class="ibk-safe-menu"><i></i><i></i><i></i></div><div class="ibk-safe-brand"><img src="assets/login/interbank-login.svg" alt="Interbank"></div><button type="button" class="ibk-safe-lock" tabindex="-1"><img src="assets/login/candado-i-icon.svg" alt=""><span>Bloquear</span></button>';
      top.appendChild(h);
      var hello=top.querySelector('.bienvenida');
      if(hello) hello.textContent='Hola,';
    }

    if(top && !top.querySelector('.ibk-login-qr-card')){
      var qr=document.createElement('div');
      qr.className='ibk-login-qr-card';
      qr.innerHTML='<img src="assets/login/login-qr.svg" alt="Código QR">';
      top.appendChild(qr);
    }

    if(top && !top.querySelector('.bienvenida-name')){
      var greeting=top.querySelector('.finFl');
      if(greeting){
        var fallback=document.createElement('span');
        fallback.className='bienvenida-name ibk-login-name-fallback';
        fallback.textContent=currentFirstName();
        greeting.appendChild(fallback);
      }
    }

    if(top){
      var nameNode=top.querySelector('.bienvenida-name');
      var firstName=currentFirstName();
      if(nameNode && nameNode.textContent!==firstName) nameNode.textContent=firstName;
    }

    /* El banner se crea por separado para respetar la precarga original. */
    if(top){
      var preload=root.querySelector('.preCarga');
      var preloadVisible=false;
      if(preload){
        var ps=window.getComputedStyle(preload);
        preloadVisible=ps.display!=='none' && ps.visibility!=='hidden' && ps.opacity!=='0';
      }
      var b=top.querySelector('.ibk-safe-banner');
      if(preloadVisible){
        if(b) b.classList.add('ibk-banner-wait');
      }else{
        if(!b){
          b=document.createElement('div');
          b.className='ibk-safe-banner';
          b.innerHTML='<img class="ibk-safe-banner-icon" src="assets/home/WhatsAppplin.svg" alt=""><span class="ibk-safe-banner-text">¡Plinea por WhatsApp sin abrir tu APP!</span><span class="ibk-safe-banner-arrow" aria-hidden="true">→</span>';
          top.appendChild(b);
        }
        b.classList.remove('ibk-banner-wait');
      }
    }
    var input=root.querySelector('input.clave');
    if(input && !input.closest('.ibk-safe-password')){
      var wrap=document.createElement('div');wrap.className='ibk-safe-password';
      input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
      var eye=document.createElement('button');eye.type='button';eye.className='ibk-safe-eye';eye.innerHTML='<img src="assets/ojo-abierto-icon.svg" alt="">';
      eye.addEventListener('click',function(){var show=input.type==='password';input.type=show?'text':'password';eye.innerHTML=show?'<img src="assets/ojo-cerrado-icon.svg" alt="">':'<img src="assets/ojo-abierto-icon.svg" alt="">';});
      wrap.appendChild(eye);
    }
    var sheet=root.children[1];
    if(sheet && !sheet.querySelector('.ibk-safe-version')){var v=document.createElement('div');v.className='ibk-safe-version';v.textContent='v23.2';sheet.appendChild(v);}
  }
  var mo=new MutationObserver(enhanceLogin);mo.observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhanceLogin,{once:true});else enhanceLogin();
  window.addEventListener('pageshow',enhanceLogin);
})();

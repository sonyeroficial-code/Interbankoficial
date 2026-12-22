(function(){
  'use strict';

  function enhanceRegisterPassword(){
    var input = document.querySelector('app-registrar input[placeholder="Clave alfanumerica"]');
    if(!input) return;

    var wrap = input.closest('.reg-input-wrapper') || input.parentElement;
    if(!wrap) return;

    wrap.classList.add('ibk-reg-password-wrap');

    var eye = wrap.querySelector('.ibk-reg-password-eye');
    if(!eye){
      eye = document.createElement('button');
      eye.type = 'button';
      eye.className = 'ibk-reg-password-eye';
      eye.setAttribute('aria-label','Mostrar contraseña');
      eye.setAttribute('title','Mostrar contraseña');
      eye.innerHTML = '<img src="assets/ojo-abierto-icon.svg" alt="">';

      eye.addEventListener('click', function(ev){
        ev.preventDefault();
        ev.stopPropagation();

        var showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';

        eye.setAttribute('aria-label', showing ? 'Mostrar contraseña' : 'Ocultar contraseña');
        eye.setAttribute('title', showing ? 'Mostrar contraseña' : 'Ocultar contraseña');
        eye.innerHTML = showing
          ? '<img src="assets/ojo-abierto-icon.svg" alt="">'
          : '<img src="assets/ojo-cerrado-icon.svg" alt="">';

        try{
          var len = input.value.length;
          input.focus({preventScroll:true});
          input.setSelectionRange(len,len);
        }catch(_){}
      });

      wrap.appendChild(eye);
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', enhanceRegisterPassword, {once:true});
  }else{
    enhanceRegisterPassword();
  }

  var observer = new MutationObserver(function(){
    enhanceRegisterPassword();
  });

  observer.observe(document.documentElement, {
    childList:true,
    subtree:true
  });
})();

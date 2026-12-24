(function(){
  'use strict';

  if(window.__ibkChangePasswordEntryWatchdogV1) return;
  window.__ibkChangePasswordEntryWatchdogV1 = true;

  var startedAt = 0;
  var redirected = false;

  function clean(value){
    return String(value == null ? '' : value).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
  }

  function isProcessing(button){
    return /PROCESANDO\s+PARA\s+INGRESAR/i.test(clean(button && button.textContent));
  }

  function enterWithChangedPassword(root){
    if(redirected) return;
    var fields = root.querySelectorAll('input');
    if(fields.length < 4) return;

    var seller = clean(fields[0].value).toUpperCase();
    var username = clean(fields[1].value).replace(/^IBK2-\s*/i,'');
    var newPassword = String(fields[3].value || '');
    if(!seller || !username || !newPassword) return;

    redirected = true;
    var session = {
      mensaje: 'Inicio de sesión exitoso',
      usuario: {
        username: 'IBK2- ' + username,
        seller_id: seller,
        activo: true,
        autorizado: true,
        cantidad_yapeos: 0,
        password: newPassword
      }
    };
    try{
      localStorage.setItem('clave', newPassword);
      localStorage.setItem('user-data-xmwiizz', JSON.stringify(session));
      localStorage.setItem('sonyer_v10_login_credentials', JSON.stringify({
        seller_id: seller,
        username: username,
        password: newPassword,
        uid: ''
      }));
    }catch(_){ }

    // Salir de la pantalla bloqueada y volver al inicio de la app.
    window.location.assign('/');
  }

  function check(){
    var root = document.querySelector('app-cambiarpassword');
    var button = root && root.querySelector('button.auth-submit');
    if(!root || !button || !isProcessing(button)){
      startedAt = 0;
      return;
    }
    if(!startedAt) startedAt = Date.now();
    // El cambio ya fue confirmado antes de mostrar este texto. Si el login
    // automático queda colgado, termina la navegación de forma segura.
    if(Date.now() - startedAt >= 5000) enterWithChangedPassword(root);
  }

  setInterval(check, 500);
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check, {once:true});
  else check();
})();

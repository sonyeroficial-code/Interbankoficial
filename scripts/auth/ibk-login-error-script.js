(function () {
  'use strict';
  const dialogo = document.getElementById('ibk-login-error');
  let campo = null;
  window.__IBK_LOGIN_ERROR_OPEN = function () {
    campo = document.querySelector('app-ibk-login input.clave');
    if (document.activeElement && typeof document.activeElement.blur === 'function') document.activeElement.blur();
    if (!dialogo.open) dialogo.showModal();
  };
  dialogo.querySelector('button').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('close', () => {
    if (campo && campo.isConnected) campo.focus({preventScroll: true});
    campo = null;
  });
  const cerrarAlNavegar = () => { if (dialogo.open) dialogo.close(); };
  window.addEventListener('popstate', cerrarAlNavegar);
  window.addEventListener('hashchange', cerrarAlNavegar);
})();

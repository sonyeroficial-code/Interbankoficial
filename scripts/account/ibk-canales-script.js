(function () {
  'use strict';
  const dialogo = document.getElementById('ibk-canales');
  window.__IBK_TERMS_OPEN = function () {
    if (!dialogo.open) dialogo.showModal();
  };
  dialogo.querySelector('button').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', (evento) => {
    if (evento.target !== dialogo) return;
    const caja = dialogo.getBoundingClientRect();
    if (evento.clientX < caja.left || evento.clientX > caja.right || evento.clientY < caja.top || evento.clientY > caja.bottom) dialogo.close();
  });
})();

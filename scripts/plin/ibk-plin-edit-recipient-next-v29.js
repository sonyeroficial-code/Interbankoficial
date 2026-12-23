(function(){
  'use strict';
  if(window.__ibkPlinEditRecipientNextV29) return;
  window.__ibkPlinEditRecipientNextV29 = true;

  function clean(v){
    return String(v == null ? '' : v).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
  }

  function visible(el){
    if(!el) return false;
    try{
      var cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getClientRects().length > 0;
    }catch(e){ return true; }
  }

  function getPago(){
    var plin = document.querySelector('app-plin');
    if(!plin) return null;
    var pago = plin.querySelector('.bienvenida-box.plin-pago-activo .plin-pago-paso') ||
               plin.querySelector('.plin-pago-paso');
    return visible(pago) ? pago : null;
  }

  function getNameInput(pago){
    if(!pago) return null;
    return pago.querySelector('.plin-receptor-original input#nombre') ||
           pago.querySelector('.plin-receptor-original input[name="nombre"]') ||
           pago.querySelector('.plin-receptor-original input') ||
           pago.querySelector('input#nombre');
  }

  function getNextButton(pago){
    if(!pago) return null;
    return pago.querySelector('.plin-boton-original') ||
           Array.prototype.find.call(pago.querySelectorAll('button'), function(b){
             return /siguiente|continuar|pagar|transferir|enviar|confirmar/i.test(clean(b.textContent));
           });
  }

  function setNativeValue(el, value){
    if(!el) return;
    try{
      var desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if(desc && desc.set) desc.set.call(el, value); else el.value = value;
    }catch(e){ try{ el.value = value; }catch(_){} }
  }

  function syncRecipient(input){
    if(!input) return '';
    var name = clean(input.value);
    if(!name) return '';

    // Mantener el nombre editado en los puentes que usan los flujos QR/Plin/constancia.
    try{ window.__bridgeRecipientName = name; }catch(e){}
    try{ window.__nombreDestinoActualCompleto = name; }catch(e){}
    try{ window.__ibkPlinEditedRecipient = name; }catch(e){}
    try{
      if(window.__lastRecipient && typeof window.__lastRecipient === 'object'){
        window.__lastRecipient.nombre = name;
        window.__lastRecipient.name = name;
      }
    }catch(e){}

    // Angular escucha input/change; volver a escribir con el setter nativo evita que
    // el valor visual quede separado del modelo cuando el nombre vino del scanner.
    var current = input.value;
    setNativeValue(input, current);
    try{ input.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
    try{ input.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
    return name;
  }

  function makeEditable(input){
    if(!input) return;
    try{ input.removeAttribute('readonly'); }catch(e){}
    try{ input.removeAttribute('disabled'); }catch(e){}
    try{ input.readOnly = false; input.disabled = false; }catch(e){}
    try{ input.setAttribute('autocomplete','off'); }catch(e){}
    try{ input.setAttribute('autocapitalize','words'); }catch(e){}
    try{ input.style.setProperty('pointer-events','auto','important'); }catch(e){}
    try{ input.style.setProperty('user-select','text','important'); }catch(e){}
    try{ input.style.setProperty('-webkit-user-select','text','important'); }catch(e){}
    try{ input.style.setProperty('cursor','text','important'); }catch(e){}
  }

  function commit(pago){
    var input = getNameInput(pago);
    if(!input) return '';
    var name = syncRecipient(input);
    try{ input.blur(); }catch(e){}
    try{
      var ae = document.activeElement;
      if(ae && ae !== document.body && typeof ae.blur === 'function') ae.blur();
    }catch(e){}
    return name;
  }

  function bind(pago){
    if(!pago) return;
    var input = getNameInput(pago);
    var btn = getNextButton(pago);
    if(!input || !btn) return;

    makeEditable(input);

    if(input.dataset.ibkPlinEditRecipientV29 !== '1'){
      input.dataset.ibkPlinEditRecipientV29 = '1';
      input.addEventListener('input', function(){
        try{ window.__ibkPlinEditedRecipient = clean(input.value); }catch(e){}
      }, true);
      input.addEventListener('change', function(){ syncRecipient(input); }, true);
      input.addEventListener('blur', function(){ syncRecipient(input); }, true);
      input.addEventListener('focus', function(){
        try{ input.select(); }catch(e){}
      }, false);
    }

    if(btn.dataset.ibkPlinNextV29 !== '1'){
      btn.dataset.ibkPlinNextV29 = '1';
      var touchStartedWhileEditing = false;

      // En Android/iPhone, si el teclado esta abierto el primer toque puede gastarse
      // solamente en cerrar el teclado. En ese caso cerramos, sincronizamos y lanzamos
      // UNA vez el click original del boton para que Angular siga a la constancia.
      btn.addEventListener('touchstart', function(ev){
        var ae = document.activeElement;
        touchStartedWhileEditing = !!(ae && ae === input);
        if(touchStartedWhileEditing){
          ev.preventDefault();
          commit(pago);
          setTimeout(function(){
            try{ btn.click(); }catch(e){}
          }, 80);
        }
      }, {capture:true, passive:false});

      btn.addEventListener('pointerdown', function(ev){
        if(ev.pointerType === 'touch') return;
        commit(pago);
      }, true);

      btn.addEventListener('mousedown', function(){ commit(pago); }, true);
      btn.addEventListener('click', function(){
        touchStartedWhileEditing = false;
        commit(pago);
      }, true);
    }
  }

  function install(){
    var pago = getPago();
    if(pago) bind(pago);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
  else install();
  window.addEventListener('load', install, {once:true});
  [100,250,500,900,1500,2500,4000,6500,9000].forEach(function(ms){ setTimeout(install,ms); });
  try{
    var mo = new MutationObserver(function(){ install(); });
    mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','readonly','disabled']});
  }catch(e){}
})();

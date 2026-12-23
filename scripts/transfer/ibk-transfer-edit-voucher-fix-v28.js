(function(){
  'use strict';
  if (window.__ibkTransferEditVoucherFixV28) return;
  window.__ibkTransferEditVoucherFixV28 = true;

  function clean(v){
    return String(v == null ? '' : v).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
  }

  function root(){
    return document.querySelector('app-transferencias');
  }

  function editableName(r){
    if(!r) return null;
    return r.querySelector('.mt-3 > span:nth-of-type(1)');
  }

  function isAction(el, r){
    if(!el || !r) return false;
    var b = el.closest && el.closest('button, [role="button"], input[type="button"], input[type="submit"], .btn, [class*="button"]');
    if(!b || !r.contains(b)) return false;
    if(b === editableName(r) || b.contains(editableName(r))) return false;
    var t = clean((b.textContent || b.value || '')).toLowerCase();
    if(/atr[aá]s|volver|cancelar|editar/.test(t)) return false;
    return /continuar|pagar|transferir|enviar|confirmar|yapear|plin|siguiente/.test(t) ||
           b.matches('button[type="submit"], input[type="submit"]');
  }

  function nativeSetValue(el, value){
    if(!el) return;
    try{
      var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if(desc && desc.set) desc.set.call(el, value); else el.value = value;
    }catch(e){ try{ el.value = value; }catch(_){} }
    try{ el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:null})); }
    catch(e){ try{ el.dispatchEvent(new Event('input',{bubbles:true})); }catch(_){} }
    try{ el.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
  }

  function syncName(r, name){
    name = clean(name);
    if(!name) return;
    window.__ibkTransferEditedName = name;
    try{ window.__bridgeRecipientName = name; }catch(e){}
    try{ window.__nombreDestinoActualCompleto = name; }catch(e){}
    try{
      if(window.__lastRecipient && typeof window.__lastRecipient === 'object'){
        window.__lastRecipient.nombre = name;
        window.__lastRecipient.name = name;
      }
    }catch(e){}

    var candidates = r.querySelectorAll('input, textarea');
    Array.prototype.forEach.call(candidates, function(inp){
      var key = clean((inp.id||'')+' '+(inp.name||'')+' '+(inp.getAttribute('formcontrolname')||'')+' '+(inp.getAttribute('aria-label')||'')+' '+(inp.placeholder||'')).toLowerCase();
      if(/nombre|name|titular|beneficiario|destinatario|receptor/.test(key)) nativeSetValue(inp, name);
    });
  }

  function finishEdit(r){
    var n = editableName(r);
    if(!n) return;
    var value = clean(n.textContent);
    if(value) syncName(r, value);
    if(n.getAttribute('contenteditable') === 'true'){
      try{ n.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
      try{ n.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
      try{ n.blur(); }catch(e){}
      n.removeAttribute('contenteditable');
      n.classList.remove('demo-inline-editing');
    }
  }

  function bind(r){
    if(!r || r.dataset.ibkEditVoucherFixV28 === '1') return;
    r.dataset.ibkEditVoucherFixV28 = '1';

    r.addEventListener('input', function(ev){
      var n = editableName(r);
      if(!n) return;
      if(ev.target === n || n.contains(ev.target)) syncName(r, n.textContent);
    }, true);

    r.addEventListener('blur', function(ev){
      var n = editableName(r);
      if(n && (ev.target === n || n.contains(ev.target))) syncName(r, n.textContent);
    }, true);

    // En iPhone el primer toque al boton puede quedarse solo cerrando el teclado.
    // Cerramos la edicion desde pointer/touch down SIN cancelar el click original.
    function beforeAction(ev){
      if(!isAction(ev.target, r)) return;
      finishEdit(r);
      try{
        var ae = document.activeElement;
        if(ae && ae !== document.body && typeof ae.blur === 'function') ae.blur();
      }catch(e){}
    }
    r.addEventListener('pointerdown', beforeAction, true);
    r.addEventListener('touchstart', beforeAction, {capture:true, passive:true});
    r.addEventListener('mousedown', beforeAction, true);
    r.addEventListener('click', beforeAction, true);
  }

  function install(){
    var r = root();
    if(r) bind(r);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
  else install();
  window.addEventListener('load', install, {once:true});
  [100,300,700,1200,2200,4000,7000].forEach(function(ms){ setTimeout(install,ms); });
  try{
    var mo = new MutationObserver(install);
    mo.observe(document.documentElement,{childList:true,subtree:true});
    setTimeout(function(){ try{mo.disconnect();}catch(e){} },30000);
  }catch(e){}
})();

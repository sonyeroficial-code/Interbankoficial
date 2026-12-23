(function(){
  'use strict';

  if(window.__ibkPlinScanEditFlowV30) return;
  window.__ibkPlinScanEditFlowV30 = true;

  var replaying = false;
  var scheduled = false;

  function clean(value){
    return String(value == null ? '' : value)
      .replace(/\u00a0/g,' ')
      .replace(/\s+/g,' ')
      .trim();
  }

  function visible(el){
    if(!el) return false;
    try{
      var style = getComputedStyle(el);
      return style.display !== 'none' &&
             style.visibility !== 'hidden' &&
             el.getClientRects().length > 0;
    }catch(_){
      return true;
    }
  }

  function nativeValue(input, value){
    if(!input) return;
    try{
      var proto = Object.getPrototypeOf(input);
      var desc = proto && Object.getOwnPropertyDescriptor(proto, 'value');
      if(!desc || !desc.set){
        desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      }
      if(desc && desc.set) desc.set.call(input, value);
      else input.value = value;
    }catch(_){
      try{ input.value = value; }catch(__){}
    }
  }

  function dispatchModel(input){
    if(!input) return;
    var value = input.value;
    nativeValue(input, value);
    try{ input.dispatchEvent(new Event('input', {bubbles:true})); }catch(_){}
    try{ input.dispatchEvent(new Event('change', {bubbles:true})); }catch(_){}
  }

  function getContext(){
    var app = document.querySelector('app-plin');
    if(!app || !visible(app)) return null;

    var name = app.querySelector('.mt-3 input#nombre') ||
               app.querySelector('input#nombre');
    if(!name || !visible(name)) return null;

    var step = name.closest('.mt-3') || name.parentElement;
    if(!step) return null;

    var amount = step.querySelector('input[type="number"]') ||
                 step.querySelector('input.ncuenta');

    var next = step.querySelector('button.siguiente') ||
               Array.prototype.find.call(step.querySelectorAll('button'), function(btn){
                 return /siguiente|plinear|continuar|confirmar/i.test(clean(btn.textContent));
               });

    if(!next) return null;

    return {app:app, step:step, name:name, amount:amount, next:next};
  }

  function keepRecipientEditable(ctx){
    var input = ctx && ctx.name;
    if(!input) return;

    try{ input.removeAttribute('readonly'); }catch(_){}
    try{ input.removeAttribute('disabled'); }catch(_){}
    try{
      input.readOnly = false;
      input.disabled = false;
      input.setAttribute('autocomplete','off');
      input.setAttribute('autocapitalize','words');
      input.setAttribute('spellcheck','false');
      input.setAttribute('aria-label','Editar destinatario');
      input.style.setProperty('pointer-events','auto','important');
      input.style.setProperty('user-select','text','important');
      input.style.setProperty('-webkit-user-select','text','important');
      input.style.setProperty('touch-action','manipulation','important');
      input.style.setProperty('cursor','text','important');
    }catch(_){}

    if(input.dataset.ibkPlinRecipientV30 === '1') return;
    input.dataset.ibkPlinRecipientV30 = '1';

    var sync = function(){ syncRecipient(ctx); };
    input.addEventListener('input', sync, true);
    input.addEventListener('change', sync, true);
    input.addEventListener('blur', sync, true);
    input.addEventListener('compositionend', sync, true);

    input.addEventListener('focus', function(){
      try{
        var end = String(input.value || '').length;
        input.setSelectionRange(end, end);
      }catch(_){}
    }, false);
  }

  function syncRecipient(ctx){
    if(!ctx || !ctx.name) return '';
    var name = clean(ctx.name.value);
    if(!name) return '';

    dispatchModel(ctx.name);

    try{ window.__bridgeRecipientName = name; }catch(_){}
    try{ window.__nombreDestinoActualCompleto = name; }catch(_){}
    try{ window.__ibkPlinEditedRecipient = name; }catch(_){}
    try{
      if(window.__lastRecipient && typeof window.__lastRecipient === 'object'){
        window.__lastRecipient.nombre = name;
        window.__lastRecipient.name = name;
      }
    }catch(_){}

    return name;
  }

  function closeKeyboard(ctx){
    syncRecipient(ctx);
    try{ ctx.name.blur(); }catch(_){}
    try{
      var active = document.activeElement;
      if(active && active !== document.body && typeof active.blur === 'function') active.blur();
    }catch(_){}
  }

  function routeSignature(){
    try{return location.pathname + location.search + location.hash;}catch(_){return '';}
  }

  function replayOriginalClick(ctx, before){
    if(!ctx || !ctx.next || ctx.next.disabled) return;
    setTimeout(function(){
      if(routeSignature() !== before) return;
      if(replaying) return;
      replaying = true;
      try{ ctx.next.click(); }catch(_){}
      setTimeout(function(){ replaying = false; }, 0);
    }, 70);
  }

  function bindNext(ctx){
    var btn = ctx && ctx.next;
    if(!btn || btn.dataset.ibkPlinNextV30 === '1') return;
    btn.dataset.ibkPlinNextV30 = '1';

    // El fallo real ocurre cuando el teclado esta abierto: el viewport cambia
    // entre touchstart y click, y el navegador puede cancelar el click Angular.
    // Ejecutamos el click nativo nosotros solo en ese caso.
    btn.addEventListener('touchstart', function(ev){
      if(replaying) return;
      var active = document.activeElement;
      var editingRecipient = active === ctx.name;
      var editingInsideStep = !!(active && ctx.step.contains(active) &&
        /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName || ''));
      if(!editingRecipient && !editingInsideStep) return;

      var before = routeSignature();
      ev.preventDefault();
      try{ ev.stopPropagation(); }catch(_){}
      closeKeyboard(ctx);
      replayOriginalClick(ctx, before);
    }, {capture:true, passive:false});

    btn.addEventListener('pointerdown', function(ev){
      if(replaying || ev.pointerType === 'touch') return;
      closeKeyboard(ctx);
    }, true);

    btn.addEventListener('mousedown', function(){
      if(!replaying) closeKeyboard(ctx);
    }, true);

    btn.addEventListener('click', function(){
      if(!replaying) syncRecipient(ctx);
    }, true);
  }

  function findDestinationControl(ctx){
    if(!ctx || !ctx.step) return null;
    var controls = Array.prototype.slice.call(ctx.step.querySelectorAll('.elegircta'));
    if(!controls.length) return null;

    var exact = controls.find(function(el){
      var t = clean(el.textContent).toLowerCase();
      return /plin|yape|bcp|interbank|bbva|scotiabank|falabella|pichincha|destino|cambiar|seleccionar/.test(t);
    });
    return exact || controls[0];
  }

  function bindDestination(ctx){
    var control = findDestinationControl(ctx);
    if(!control || control.dataset.ibkPlinDestinationV30 === '1') return;
    control.dataset.ibkPlinDestinationV30 = '1';
    try{ control.style.setProperty('pointer-events','auto','important'); }catch(_){}

    control.addEventListener('touchstart', function(ev){
      if(replaying) return;
      var active = document.activeElement;
      if(active !== ctx.name) return;

      ev.preventDefault();
      try{ ev.stopPropagation(); }catch(_){}
      closeKeyboard(ctx);
      setTimeout(function(){
        replaying = true;
        try{ control.click(); }catch(_){}
        setTimeout(function(){ replaying = false; }, 0);
      }, 60);
    }, {capture:true, passive:false});
  }

  function install(){
    scheduled = false;
    var ctx = getContext();
    if(!ctx) return;
    keepRecipientEditable(ctx);
    bindNext(ctx);
    bindDestination(ctx);
  }

  function schedule(){
    if(scheduled) return;
    scheduled = true;
    requestAnimationFrame(install);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', schedule, {once:true});
  }else{
    schedule();
  }
  window.addEventListener('load', schedule, {once:true});
  [120,300,650,1100,1800,3000,5000,8000,12000].forEach(function(ms){ setTimeout(schedule,ms); });

  try{
    var observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, {
      childList:true,
      subtree:true,
      attributes:true,
      attributeFilter:['class','disabled','readonly']
    });
  }catch(_){}
})();

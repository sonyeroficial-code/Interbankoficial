(function(){
  'use strict';

  if(window.__ibkQrRecipientSyncV1) return;
  window.__ibkQrRecipientSyncV1 = true;

  var STORAGE_KEY = 'ibk-qr-recipient-name';
  var DESTINATION_KEY = 'ibk-qr-destination';
  var qrScreenActive = false;
  var memoryDestination = 'Yape';

  function clean(value){
    return String(value == null ? '' : value).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
  }

  function nativeValue(input, value){
    if(!input) return;
    try{
      var proto = Object.getPrototypeOf(input);
      var desc = proto && Object.getOwnPropertyDescriptor(proto, 'value');
      if(!desc || !desc.set) desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if(desc && desc.set) desc.set.call(input, value);
      else input.value = value;
    }catch(_){
      try{ input.value = value; }catch(__){}
    }
  }

  function saveName(value){
    var name = clean(value);
    if(!name || /^qr\s+(detectado|escaneado)$/i.test(name)) return;
    try{ sessionStorage.setItem(STORAGE_KEY, name); }catch(_){ }
    try{ window.__ibkQrRecipientName = name; }catch(_){ }
  }

  function getSavedName(){
    try{ return clean(sessionStorage.getItem(STORAGE_KEY)); }catch(_){ return ''; }
  }

  function getDestination(){
    try{
      var saved = clean(sessionStorage.getItem(DESTINATION_KEY));
      if(saved) return saved;
    }catch(_){ }
    try{
      var local = clean(localStorage.getItem(DESTINATION_KEY));
      if(local) return local;
    }catch(_){ }
    try{
      return clean(window.__ibkQrDestination) || memoryDestination || 'Yape';
    }catch(_){ return memoryDestination || 'Yape'; }
  }

  function rewriteQrRoute(url){
    try{
      if(!url || !qrScreenActive) return url;
      var next = new URL(String(url), location.href);
      if(!/\/constancia\/?$/i.test(next.pathname || '')) return url;
      next.searchParams.set('destino', getDestination());
      return next.pathname + next.search + next.hash;
    }catch(_){
      return url;
    }
  }

  function installQrRouteBridge(){
    if(window.__ibkQrRouteBridgeV1) return;
    window.__ibkQrRouteBridgeV1 = true;
    try{
      var push = history.pushState.bind(history);
      var replace = history.replaceState.bind(history);
      history.pushState = function(state, title, url){
        return push(state, title, rewriteQrRoute(url));
      };
      history.replaceState = function(state, title, url){
        return replace(state, title, rewriteQrRoute(url));
      };
    }catch(_){ }
  }

  function setDestination(value, label){
    var selected = clean(value) || 'Yape';
    memoryDestination = selected;
    try{ sessionStorage.setItem(DESTINATION_KEY, selected); }catch(_){ }
    try{ localStorage.setItem(DESTINATION_KEY, selected); }catch(_){ }
    try{ window.__ibkQrDestination = selected; }catch(_){ }
    // Evita un ciclo infinito con MutationObserver cuando se elige Plin.
    // Cambiar textContent, aun al mismo valor, crea una mutacion nueva.
    if(label && clean(label.textContent) !== selected) label.textContent = selected;
  }

  function startQrScreen(){
    if(qrScreenActive) return;
    qrScreenActive = true;
    // Un QR nuevo siempre comienza en Yape. Las siguientes repintadas de
    // Angular conservan la opción que el usuario haya elegido.
    setDestination('Yape');
  }

  function stopQrScreen(){
    qrScreenActive = false;
  }

  function closePicker(){
    var old = document.querySelector('.ibk-qr-destination-picker');
    if(old) old.remove();
  }

  function openPicker(label){
    closePicker();
    var sheet = document.createElement('div');
    sheet.className = 'ibk-qr-destination-picker';
    sheet.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.42);display:flex;align-items:flex-end;justify-content:center;padding:0 4vw 3vh;box-sizing:border-box;pointer-events:auto;';
    var box = document.createElement('div');
    box.style.cssText = 'position:relative;z-index:2147483001;width:100%;max-width:430px;background:#fff;border-radius:20px;padding:18px;box-sizing:border-box;box-shadow:0 8px 30px rgba(0,0,0,.25);pointer-events:auto;';
    var title = document.createElement('strong');
    title.textContent = 'Selecciona el destino';
    title.style.cssText = 'display:block;text-align:center;color:#222;font-size:18px;margin-bottom:12px;';
    box.appendChild(title);
    ['Yape','Plin','BBVA','Bim'].forEach(function(option){
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = option;
      button.dataset.ibkQrDestination = option;
      button.style.cssText = 'position:relative;z-index:2147483002;display:block;width:100%;border:0;border-radius:12px;background:#f3f5f4;color:#222;font-size:17px;font-weight:600;padding:14px 12px;margin-top:8px;pointer-events:auto;touch-action:manipulation;';
      var choose = function(event){
        if(event){ event.preventDefault(); event.stopPropagation(); }
        setDestination(option, label);
        closePicker();
      };
      button.addEventListener('pointerup', choose, {capture:true, passive:false});
      button.addEventListener('touchend', choose, {capture:true, passive:false});
      button.addEventListener('click', choose, {capture:true});
      box.appendChild(button);
    });
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancelar';
    cancel.style.cssText = 'position:relative;z-index:2147483002;display:block;width:100%;border:0;background:transparent;color:#05bf4f;font-size:16px;font-weight:700;padding:14px 12px 4px;pointer-events:auto;touch-action:manipulation;';
    cancel.addEventListener('pointerup', function(event){ event.preventDefault(); event.stopPropagation(); closePicker(); }, {capture:true, passive:false});
    cancel.addEventListener('touchend', function(event){ event.preventDefault(); event.stopPropagation(); closePicker(); }, {capture:true, passive:false});
    cancel.addEventListener('click', function(event){ event.preventDefault(); event.stopPropagation(); closePicker(); }, {capture:true});
    box.appendChild(cancel);
    sheet.appendChild(box);
    sheet.addEventListener('pointerup', function(event){
      var target = event.target && event.target.closest ? event.target.closest('[data-ibk-qr-destination]') : null;
      if(target){
        event.preventDefault();
        setDestination(target.dataset.ibkQrDestination, label);
        closePicker();
      }
    }, {capture:true, passive:false});
    sheet.addEventListener('touchend', function(event){
      var target = event.target && event.target.closest ? event.target.closest('[data-ibk-qr-destination]') : null;
      if(target){
        event.preventDefault();
        setDestination(target.dataset.ibkQrDestination, label);
        closePicker();
      }
    }, {capture:true, passive:false});
    sheet.addEventListener('click', function(event){ if(event.target === sheet) closePicker(); });
    document.body.appendChild(sheet);
  }

  function bindDestination(app){
    var label = Array.from(app.querySelectorAll('span')).find(function(node){
      return /^plin$/i.test(clean(node.textContent));
    });
    if(!label) return;
    setDestination(getDestination(), label);
    label.setAttribute('role','button');
    label.setAttribute('tabindex','0');
    label.setAttribute('aria-label','Editar destino');
    label.style.setProperty('cursor','pointer','important');
    label.style.setProperty('text-decoration','underline','important');
    if(label.dataset.ibkQrDestinationPickerV1 === '1') return;
    label.dataset.ibkQrDestinationPickerV1 = '1';
    label.addEventListener('click', function(event){
      event.preventDefault();
      event.stopPropagation();
      openPicker(label);
    });
    label.addEventListener('keydown', function(event){
      if(event.key === 'Enter' || event.key === ' '){
        event.preventDefault();
        openPicker(label);
      }
    });
  }

  function dispatchModel(input){
    if(!input) return;
    var value = input.value || '';
    nativeValue(input, value);
    try{ input.dispatchEvent(new Event('input', {bubbles:true})); }catch(_){ }
    try{ input.dispatchEvent(new Event('change', {bubbles:true})); }catch(_){ }
    saveName(value);
  }

  function bindQrScreen(){
    var app = document.querySelector('app-qrcode');
    if(!app) return;
    installQrRouteBridge();
    var input = app.querySelector('input#nombre');
    var next = app.querySelector('button.siguiente');
    if(!input || !next) return;

    try{
      input.removeAttribute('readonly');
      input.removeAttribute('disabled');
      input.readOnly = false;
      input.disabled = false;
      input.style.setProperty('pointer-events','auto','important');
      input.style.setProperty('user-select','text','important');
    }catch(_){ }
    bindDestination(app);

    if(input.dataset.ibkQrRecipientSyncV1 !== '1'){
      try{ sessionStorage.removeItem(STORAGE_KEY); }catch(_){ }
      input.dataset.ibkQrRecipientSyncV1 = '1';
      ['input','change','blur','compositionend'].forEach(function(type){
        input.addEventListener(type, function(){ saveName(input.value); }, true);
      });
    }
    saveName(input.value);

    if(next.dataset.ibkQrRecipientSyncV1 !== '1'){
      next.dataset.ibkQrRecipientSyncV1 = '1';
      var captureName = function(){
        // Angular must receive the final visible value before its click handler
        // reads the bound `nombre` property for the constancia route.
        dispatchModel(input);
      };
      next.addEventListener('pointerdown', captureName, true);
      next.addEventListener('touchstart', captureName, true);
      next.addEventListener('mousedown', captureName, true);
      next.addEventListener('click', captureName, true);
    }
  }

  function repairReceipt(){
    var name = getSavedName();
    var receipt = document.querySelector('app-constancia');
    if(!receipt) return;

    var isQr = /pagaste\s+a\s+trav[eé]s\s+de\s+qr/i.test(receipt.textContent || '');
    // Un nombre de un QR previo no debe modificar las constancias de
    // Plin normal, Yape por celular u otras operaciones por numero.
    // La constancia de esos flujos obtiene su propio nombre de Angular.
    if(!isQr) return;
    var qrDestination = 'QR - ' + getDestination();

    receipt.querySelectorAll('.contenedor > div').forEach(function(row){
      var spans = row.querySelectorAll('span');
      if(isQr && spans.length > 1 && /^comercio:?$/i.test(clean(spans[0].textContent))){
        spans[0].textContent = 'Enviado a:';
        spans[1].textContent = qrDestination;
        for(var i=2;i<spans.length;i++) spans[i].remove();
        return;
      }
      if(name && spans.length > 1 && /^comercio:?$/i.test(clean(spans[0].textContent))){
        if(clean(spans[1].textContent) !== name) spans[1].textContent = name;
      }
      if(name && spans.length > 1 && /^enviado a:?$/i.test(clean(spans[0].textContent)) &&
         /^(destinatario|qr\s+(detectado|escaneado))$/i.test(clean(spans[1].textContent))){
        spans[1].textContent = name;
      }
    });

    receipt.querySelectorAll('span').forEach(function(node){
      if(name && /^(destinatario|qr\s+(detectado|escaneado))$/i.test(clean(node.textContent))){
        node.textContent = name;
      }
    });

    if(name) receipt.querySelectorAll('.plin-demo-person').forEach(function(node){
      if(clean(node.textContent) !== 'a ' + name) node.textContent = 'a ' + name;
    });
  }

  function schedule(){
    var qrApp = document.querySelector('app-qrcode');
    if(qrApp){
      startQrScreen();
      bindQrScreen();
    }else if(qrScreenActive){
      stopQrScreen();
    }
    repairReceipt();
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule, {once:true});
  else schedule();
  window.addEventListener('load', schedule, {once:true});
  window.addEventListener('popstate', function(){ setTimeout(schedule, 0); });
  [80,250,600,1000,1800,3000].forEach(function(ms){ setTimeout(schedule, ms); });

  try{
    new MutationObserver(schedule).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
  }catch(_){ }
})();

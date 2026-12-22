(function(){
  'use strict';
  var sequence=0;
  function root(){return document.querySelector('app-qrcontacto');}
  function status(text,state){
    var page=root();if(!page)return;
    var card=page.querySelectorAll('.qr-card')[1];if(!card)return;
    var node=card.querySelector('.ibk-qr-v10-status');
    if(!node){node=document.createElement('div');node.className='ibk-qr-v10-status';node.setAttribute('role','status');node.setAttribute('aria-live','polite');card.insertBefore(node,card.querySelector('.qr-field'));}
    node.textContent=text||'';node.dataset.state=state||'';node.hidden=!text;
  }
  function record(payload){
    var queue=[payload],seen=new Set();
    while(queue.length){
      var value=queue.shift();
      if(!value||typeof value!=='object'||seen.has(value))continue;
      seen.add(value);
      if(Array.isArray(value)){value.forEach(function(item){queue.push(item);});continue;}
      var name=String(value.name||value.nombre||value.titular||value.destinationName||value.receiverName||'').trim();
      if(name)return {name:name,phone:String(value.phone||value.number||value.numero||'').replace(/\D/g,'').slice(-9),app:String(value.app||value.destino||value.walletName||'Yape').trim()||'Yape'};
      ['qr','contact','data','result','row','rows','item','items','record','records','datos'].forEach(function(key){if(value[key])queue.push(value[key]);});
    }
    return null;
  }
  function inputValue(input,value){
    if(!input||!value)return;
    input.value=value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function selectValue(select,value){
    if(!select||!value)return;
    var wanted=String(value).trim().toLowerCase();
    var option=Array.from(select.options).find(function(item){
      return String(item.value||item.textContent||'').trim().toLowerCase()===wanted;
    });
    if(!option)return;
    select.value=option.value;
    select.dispatchEvent(new Event('change',{bubbles:true}));
  }
  async function autocomplete(qr){
    qr=String(qr||'').replace(/[\u0000-\u001f\u007f]/g,'').trim();
    if(!qr||!root())return;
    var current=++sequence;
    status('Buscando QR en la base V10…','loading');
    try{
      if(!window.__IBK_QR_SUPABASE||typeof window.__IBK_QR_SUPABASE.lookup!=='function')throw new Error('Base V10 no disponible');
      var found=record(await window.__IBK_QR_SUPABASE.lookup(qr));
      if(current!==sequence||!root())return;
      if(!found){status('QR nuevo: completa los datos para guardarlo en la base V10.','new');return;}
      var page=root();
      inputValue(page.querySelector('input[placeholder="Nombre del contacto"]'),found.name);
      if(/^9\d{8}$/.test(found.phone))inputValue(page.querySelector('input[placeholder="987654321"]'),found.phone);
      selectValue(page.querySelector('select.qr-select'),found.app);
      status('Datos autocompletados desde la base V10 ✓','found');
    }catch(error){
      if(current===sequence)status('No se pudo consultar la base V10: '+String(error&&error.message||'revisa la conexión.'),'pending');
    }
  }
  window.addEventListener('ibk:qr-detected',function(event){autocomplete(event&&event.detail&&event.detail.qr);});
  window.addEventListener('sonyer:qr-save-stage',function(event){
    var detail=event&&event.detail||{};
    if(detail.stage==='supabase-saving')status('Guardando QR en la base V10…','loading');
    if(detail.stage==='supabase-saved')status('QR guardado en la base V10 ✓','found');
    if(detail.stage==='supabase-pending')status('No se guardó en la base V10: '+String(detail.error||'revisa la conexión.'),'pending');
  });
})();

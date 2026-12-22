(function(){
  'use strict';
  function normalizePhone(v){
    let phone=String(v==null?'':v).replace(/\D/g,'');
    if(phone.length===11 && phone.startsWith('51')) phone=phone.slice(2);
    return /^9\d{8}$/.test(phone) ? phone : '';
  }
  function access(action,payload){
    return window.__IBK_REMOTE_READY.then(api=>api.supabaseData(action,payload));
  }
  const contactApi={
    async get(value){
      const phone=normalizePhone(value);
      if(!phone)return null;
      const data=await access('lookup',{phone:phone});
      const found=data && data.contact;
      if(!found || !String(found.name||'').trim())return null;
      return {nombre:String(found.name).trim(),numero:phone,
        app:String(found.destino||'Plin').trim()||'Plin',source:'supabase'};
    },
    async save(contact){
      const phone=normalizePhone(contact && contact.phone);
      const name=String(contact && contact.name || '').trim();
      const destino=String(contact && contact.destino || 'Plin').trim()||'Plin';
      if(!phone || !name)throw new Error('Contacto inválido');
      try{
        const result=await access('save-contact',{
          phone:phone,number:phone,name:name,nombre:name,destino:destino,app:destino
        });
        window.__IBK_CONTACT_LAST_ERROR='';
        return result;
      }catch(error){
        window.__IBK_CONTACT_LAST_ERROR=String(error&&error.message||error||'Supabase no respondió');
        throw error;
      }
    }
  };
  window.__IBK_CONTACTS_REMOTE_RESOLVE(contactApi);

  // Mismo formato de QR, campos y acciones que usa la base de la V10.
  function normalizeQrValue(value){
    let normalized=String(value==null?'':value);
    try{normalized=normalized.normalize('NFKC');}catch(_){ }
    return normalized.replace(/[\u0000-\u001f\u007f\u200b-\u200d\u2060\ufeff]/g,'').trim();
  }
  function qrMatchKey(value){
    let normalized=normalizeQrValue(value);
    if(!normalized)return '';
    try{const decoded=decodeURIComponent(normalized);if(decoded&&decoded!==normalized)normalized=normalizeQrValue(decoded);}catch(_){ }
    return normalized.replace(/\s+/g,'');
  }
  function qrValuesMatch(left,right){
    left=qrMatchKey(left);right=qrMatchKey(right);
    return !!left&&!!right&&left===right;
  }
  function localQrs(){
    try{const list=JSON.parse(localStorage.getItem('qr_contactos')||'[]');return Array.isArray(list)?list:[];}catch(_){return [];}
  }
  function normalizedQr(doc){
    if(!doc||typeof doc!=='object')return null;
    const qr=normalizeQrValue(doc.qr||doc.codigo||doc.qr_data||doc.value);
    const name=String(doc.name||doc.nombre||doc.titular||doc.receiverName||'').trim();
    const phone=normalizePhone(doc.phone||doc.number||doc.numero||doc.phoneNumber);
    const app=String(doc.app||doc.destino||doc.walletName||doc.entidad||'QR').trim()||'QR';
    return qr&&name?{qr:qr,phone:phone,name:name,app:app}:null;
  }
  function findQrLocal(qr){
    const found=localQrs().find(item=>item&&(
      qrValuesMatch(item.qr,qr)||(item.qr_key&&item.qr_key===qrMatchKey(qr))||
      qrValuesMatch(item.codigo||item.qr_data||item.value,qr)
    ));
    return normalizedQr(found);
  }
  function remoteQr(payload,qr){
    const queue=[payload],seen=new Set();
    while(queue.length){
      const value=queue.shift();
      if(!value||typeof value!=='object'||seen.has(value))continue;
      seen.add(value);
      if(Array.isArray(value)){value.forEach(item=>queue.push(item));continue;}
      const found=normalizedQr(Object.assign({},value,{qr:qr}));
      if(found)return found;
      ['qr','contact','data','result','row','rows','item','items','record','records','datos']
        .forEach(key=>{if(value[key])queue.push(value[key]);});
    }
    return null;
  }
  let qrInternalWrite=false;
  function cacheQr(found){
    const list=localQrs();
    const index=list.findIndex(item=>item&&qrValuesMatch(item.qr,found.qr));
    const stored={qr:found.qr,qr_key:qrMatchKey(found.qr),number:found.phone||'NA',phone:found.phone||'',name:found.name,nombre:found.name,app:found.app,destino:found.app};
    if(index>=0)list[index]=Object.assign({},list[index],stored);else list.push(stored);
    qrInternalWrite=true;
    try{localStorage.setItem('qr_contactos',JSON.stringify(list));}finally{qrInternalWrite=false;}
  }
  function qrStage(stage,detail){
    try{window.dispatchEvent(new CustomEvent('sonyer:qr-save-stage',{detail:Object.assign({stage:stage},detail||{})}));}catch(_){ }
  }
  window.__IBK_QR_SUPABASE={
    async lookup(value){
      const qr=normalizeQrValue(value);
      if(!qr)return null;
      const local=findQrLocal(qr);
      if(local)return local;
      const api=await window.__IBK_REMOTE_READY;
      const result=await api.supabaseData('lookup-qr',{qr:qr});
      const found=remoteQr(result,qr);
      if(found)cacheQr(found);
      return found;
    },
    async save(doc){
      const qr=normalizedQr(doc);
      if(!qr)throw new Error('QR inválido');
      const api=await window.__IBK_REMOTE_READY;
      return api.supabaseData('save-qr',{
        qr:qr.qr,
        qr_key:qrMatchKey(qr.qr),
        phone:qr.phone||'',
        number:qr.phone||'NA',
        name:qr.name,
        nombre:qr.name,
        app:qr.app,
        destino:qr.app
      });
    }
  };
  const nativeSetItem=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){
    let previous=[];
    const watch=!qrInternalWrite && this===localStorage && key==='qr_contactos';
    if(watch){try{previous=JSON.parse(this.getItem(key)||'[]');if(!Array.isArray(previous))previous=[];}catch(_){previous=[];}}
    const result=nativeSetItem.apply(this,arguments);
    if(watch){
      try{
        const current=JSON.parse(value||'[]');
        if(Array.isArray(current)){
          const changes=current.filter(item=>item&&item.qr&&
            !previous.some(old=>old&&qrValuesMatch(old.qr,item.qr)&&
              String(old.name||old.nombre||'')===String(item.name||item.nombre||'')&&
              String(old.app||old.destino||'')===String(item.app||item.destino||'')&&
              String(old.number||old.phone||'')===String(item.number||item.phone||'')));
          if(changes.length===1){
            qrStage('supabase-saving',{qr:changes[0]});
            window.__IBK_QR_SUPABASE.save(changes[0]).then(result=>{
              window.__IBK_QR_LAST_ERROR='';
              qrStage('supabase-saved',{qr:changes[0],result:result});
            }).catch(error=>{
              window.__IBK_QR_LAST_ERROR=String(error&&error.message||error||'No se pudo conectar');
              qrStage('supabase-pending',{qr:changes[0],error:window.__IBK_QR_LAST_ERROR});
            });
          }
        }
      }catch(_){}
    }
    return result;
  };
})();

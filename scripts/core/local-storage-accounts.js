(function(){
  'use strict';
  const ACCOUNT_KEY='__ibk_local_accounts_v1';
  const nativeClear=Storage.prototype.clear;

  function load(){
    try { const v=JSON.parse(localStorage.getItem(ACCOUNT_KEY)||'[]'); return Array.isArray(v)?v:[]; }
    catch(_){ return []; }
  }
  function save(v){ localStorage.setItem(ACCOUNT_KEY,JSON.stringify(v)); }
  function normUser(v){ return String(v||'').trim(); }
  function normId(v){
    const value=String(v==null?'':v).trim();
    if(!/^\d{5,20}$/.test(value))return value;
    try{
      const aliases=JSON.parse(localStorage.getItem('__ibk_seller_telegram_aliases_v1')||'{}');
      return String(aliases[value]||value).trim();
    }catch(_){return value;}
  }
  function unverifiedNumericId(v){
    const value=String(v==null?'':v).trim();
    return /^\d{5,20}$/.test(value)&&normId(value)===value;
  }
  function find(id,user){ const a=load(); return a.find(x=>normId(x.seller_id)===normId(id)&&normUser(x.username)===normUser(user)); }

  // Preserve locally-created accounts when the original app clears its session.
  Storage.prototype.clear=function(){
    let accounts=null,deviceId=null;
    try{ accounts=this.getItem(ACCOUNT_KEY); deviceId=this.getItem('__ibk_device_id_v1'); }catch(_){ }
    nativeClear.call(this);
    if(accounts!=null){ try{ this.setItem(ACCOUNT_KEY,accounts); }catch(_){ } }
    if(deviceId!=null){ try{ this.setItem('__ibk_device_id_v1',deviceId); }catch(_){ } }
  };

  window.__IBK_LOCAL={
    register(id,username,password,ip){
      if(unverifiedNumericId(id))return {response:'Conéctate a internet para verificar el ID de Telegram del vendedor'};
      id=normId(id); username=normUser(username); password=String(password||'');
      if(!id||!username||!password) return {response:'Completa todos los datos'};
      const all=load();
      if(all.some(x=>normId(x.seller_id)===id&&normUser(x.username)===username))
        return {response:'El usuario ya existe'};
      all.push({seller_id:id,username,password,email:'',created_at:Date.now()});
      save(all);
      return {response:'User registrado correctamente'};
    },
    login(id,username,password){
      id=normId(id); username=normUser(username); password=String(password||'');
      const acc=find(id,username);
      if(!acc||acc.password!==password)
        return {mensaje:'Usuario o contraseña incorrectos'};
      // The first Interbank-style password screen reads this local key.
      try{ localStorage.setItem('clave',password); }catch(_){ }
      try{ localStorage.setItem('sonyer_v10_login_credentials',JSON.stringify({seller_id:id,username:username,password:password,uid:''})); }catch(_){ }
      return {
        mensaje:'Inicio de sesión exitoso',
        usuario:{
          username:acc.username,
          seller_id:acc.seller_id,
          activo:true,
          autorizado:true,
          cantidad_yapeos:0
        }
      };
    },
    changePassword(id,username,password,newPassword){
      id=normId(id); username=normUser(username); password=String(password||''); newPassword=String(newPassword||'');
      const all=load(); const pos=all.findIndex(x=>normId(x.seller_id)===id&&normUser(x.username)===username);
      if(pos<0||all[pos].password!==password) return {mensaje:'Datos incorrectos'};
      if(!newPassword) return {mensaje:'Nueva contraseña inválida'};
      all[pos].password=newPassword; save(all);
      try{ localStorage.setItem('clave',newPassword); }catch(_){ }
      return {mensaje:'Cambio exitoso'};
    },
    saveEmail(id,username,email){
      const all=load(); const pos=all.findIndex(x=>normId(x.seller_id)===normId(id)&&normUser(x.username)===normUser(username));
      if(pos>=0){ all[pos].email=String(email||''); save(all); }
      return {success:pos>=0};
    },
    getEmail(id,username,password){
      const acc=find(id,username);
      return acc&&acc.password===String(password||'') ? {email:acc.email||''} : {email:''};
    },
    updateEmail(id,username,password,email){
      const all=load(); const pos=all.findIndex(x=>normId(x.seller_id)===normId(id)&&normUser(x.username)===normUser(username));
      if(pos<0||all[pos].password!==String(password||'')) return {success:false,mensaje:'Contraseña incorrecta'};
      all[pos].email=String(email||''); save(all); return {success:true};
    }
  };

  // Local build: prevent app data/credentials from being sent to remote APIs.
  try{
    const isFirebaseAllowed=function(u){
      try{
        const h=new URL(String(u),location.href).hostname.toLowerCase();
        return h==="zsbtgznbqsbkqbpfnume.supabase.co"||h==='sonyer-ventas-bot.sonyer-oficial.workers.dev'||h==='googleapis.com'||h.endsWith('.googleapis.com')||
               h==='firebaseapp.com'||h.endsWith('.firebaseapp.com')||
               h==='gstatic.com'||h.endsWith('.gstatic.com');
      }catch(_){ return false; }
    };
    const nativeFetch=window.fetch && window.fetch.bind(window);
    if(nativeFetch) window.fetch=function(input,init){
      let u=''; try{u=new URL(typeof input==='string'?input:input.url,location.href).href}catch(_){u=String(input||'')}
      if(/^https?:/i.test(u)&&!isFirebaseAllowed(u)) return Promise.reject(new Error('Conexión externa deshabilitada en modo local'));
      return nativeFetch(input,init);
    };
    const xo=XMLHttpRequest.prototype.open, xs=XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open=function(method,url){
      let u=''; try{u=new URL(String(url),location.href).href}catch(_){u=String(url||'')}
      this.__ibkBlocked=/^https?:/i.test(u)&&!isFirebaseAllowed(u);
      if(this.__ibkBlocked){ this.__ibkBlockedUrl=u; return; }
      return xo.apply(this,arguments);
    };
    XMLHttpRequest.prototype.send=function(){
      if(this.__ibkBlocked){
        const self=this; setTimeout(function(){ try{self.dispatchEvent(new ProgressEvent('error'));}catch(_){ } },0); return;
      }
      return xs.apply(this,arguments);
    };
  }catch(_){ }
})();

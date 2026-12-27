import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  deleteUser,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence
} from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCfjKjr5rqM8qzpUpgqKfWMx3QsiPMHUeY',
  authDomain: 'login-48d79.firebaseapp.com',
  projectId: 'login-48d79',
  storageBucket: 'login-48d79.firebasestorage.app',
  messagingSenderId: '1081911677152',
  appId: '1:1081911677152:web:dfe5416b6fe656f8994085',
  measurementId: 'G-KG2RDVTX9E'
};

const fbApp = initializeApp(firebaseConfig);
const auth = getAuth(fbApp);
// Conserva la autenticación de Firebase al cerrar y volver a abrir la app.
// Si el WebView no admite la persistencia de Firebase, la sesión local de la
// aplicación continúa siendo válida y no se borra durante el arranque.
const authPersistenceReady = setPersistence(auth,browserLocalPersistence).catch(()=>null);
const db = getFirestore(fbApp);
const APP_NAME = 'Interbank';
const APP_SOURCE = 'interbank';

function cleanSeller(v){ return String(v ?? '').trim().toUpperCase(); }
// El campo del vendedor acepta el usuario registrado (p. ej. SONYER) o el
// ID numerico de Telegram vinculado por el administrador del bot.
// Siempre convertimos el ID al usuario CANONICO antes de crear/autenticar
// cuentas para no producir clientes duplicados en Firestore.
const TELEGRAM_SELLER_ID_RE=/^\d{5,20}$/;
const SELLER_ALIAS_CACHE_KEY='__ibk_seller_telegram_aliases_v1';
function knownTelegramSeller(telegramId){
  try{
    const mappings=JSON.parse(localStorage.getItem(SELLER_ALIAS_CACHE_KEY)||'{}');
    const value=cleanSeller(mappings[telegramId]);
    return /^[A-Z0-9._-]{1,64}$/.test(value)?value:'';
  }catch(_){return '';}
}
function rememberTelegramSeller(telegramId,canonical){
  try{
    const mappings=JSON.parse(localStorage.getItem(SELLER_ALIAS_CACHE_KEY)||'{}');
    const safe=mappings&&typeof mappings==='object'&&!Array.isArray(mappings)?mappings:{};
    safe[telegramId]=cleanSeller(canonical);
    localStorage.setItem(SELLER_ALIAS_CACHE_KEY,JSON.stringify(safe));
  }catch(_){ }
}
async function resolveSellerReference(value){
  const input=cleanSeller(value);
  if(!TELEGRAM_SELLER_ID_RE.test(input))return input;
  // Una verificacion de Firestore que queda pendiente sin internet no debe
  // bloquear indefinidamente el registro, login o cambio de contraseña.
  // Solo se acepta un ID si la vinculacion fue confirmada en Firebase.
  if(typeof navigator!=='undefined' && navigator.onLine===false){
    return knownTelegramSeller(input);
  }
  // El Worker confirma la vinculacion sin que un usuario no autenticado
  // necesite permiso para listar vendedores. Un error temporal de red puede
  // ocurrir en el primer intento (arranque del Worker): reintentar una vez
  // internamente antes de mostrar un ID como inválido.
  const lookupUrl='https://sonyer-ventas-bot.sonyer-oficial.workers.dev/seller-resolve?id='+encodeURIComponent(input);
  for(let attempt=0;attempt<2;attempt++){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),attempt===0?5500:3500);
    let retry=false;
    try{
      const response=await fetch(lookupUrl,{signal:controller.signal,cache:'no-store'});
      if(response.ok){
        const data=await response.json();
        const alias=cleanSeller(data&&data.sellerId);
        if(/^[A-Z0-9._-]{1,64}$/.test(alias)){
          rememberTelegramSeller(input,alias);
          return alias;
        }
      }
      // Respuesta definitiva: no confundir un ID inexistente o no aprobado
      // con un error transitorio. En cualquier caso se prueba Firestore abajo.
      retry=response.status===429||response.status>=500;
    }catch(_){ retry=true; }
    finally{ clearTimeout(timer); }
    if(!retry)break;
  }
  const byAccount=async()=>{
    const result=await getDocs(query(collection(db,'sellers'),where('telegramId','==',input)));
    const matches=result.docs.filter(item=>{
      const data=item.data()||{};
      return String(data.telegramId||'')===input && data.telegramVerified===true && data.active===true;
    });
    if(matches.length!==1)throw new Error('Vendedor sin vinculacion unica');
    return cleanSeller(matches[0].id);
  };
  const byRegistration=async()=>{
    const regSnap=await getDoc(doc(db,'telegram_sellers',input));
    const reg=regSnap.exists()?regSnap.data()||{}:null;
    if(!reg || reg.approved!==true || String(reg.telegramId||'')!==input){
      throw new Error('ID de Telegram no aprobado');
    }
    const canonical=cleanSeller(reg.sellerId||reg.username);
    if(!canonical || !/^[A-Z0-9._-]{1,64}$/.test(canonical)){
      throw new Error('Usuario vinculado no valido');
    }
    const snap=await getDoc(doc(db,'sellers',canonical));
    const data=snap.exists()?snap.data()||{}:null;
    if(!data || data.active!==true || data.telegramVerified!==true ||
       String(data.telegramId||'')!==input){
      throw new Error('Vinculacion no confirmada');
    }
    return canonical;
  };
  let timer;
  try{
    // Consultas alternativas en paralelo: si Firestore prohíbe listar sellers,
    // el documento telegram_sellers/{id} puede seguir siendo accesible.
    // Limite total para no dejar la pantalla con spinner permanente.
    const alias=await Promise.race([
      Promise.any([byAccount(),byRegistration()]).catch(() => ''),
      new Promise(resolve=>{timer=setTimeout(()=>resolve(''),5000);})
    ]);
    if(alias){ rememberTelegramSeller(input,alias); return alias; }
  }catch(_){ }
  finally{if(timer)clearTimeout(timer);}
  // No inventar vendedores ni vincular IDs no confirmados.
  return '';
}
function cleanLoginUser(v){ return String(v ?? '').trim(); }
function rawUser(v){ return cleanLoginUser(v).replace(/^IBK2-\s*/i,'').replace(/^Interbank-\s*/i,'').trim(); }
function appUsername(v){ return APP_NAME + '-' + rawUser(v); }
function fnv1a(str){
  let h=0x811c9dc5;
  for(let i=0;i<str.length;i++){
    h ^= str.charCodeAt(i);
    h = Math.imul(h,0x01000193);
  }
  return (h>>>0).toString(16).padStart(8,'0');
}
function slug(v){
  return String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9._-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,36) || 'user';
}
function internalEmail(seller, username){
  const s=cleanSeller(seller), r=rawUser(username);
  const h=fnv1a(APP_SOURCE+'|'+s+'|'+r.toLowerCase());
  return `${APP_SOURCE}.${slug(s)}.${slug(r)}.${h}@users.login-48d79.test`;
}
function getDeviceId(){
  const key='__ibk_device_id_v1';
  let id='';
  try{id=localStorage.getItem(key)||'';}catch(_){ }
  if(!id){
    try{id=crypto.randomUUID();}catch(_){id='dev-'+Date.now()+'-'+Math.random().toString(36).slice(2);}
    try{localStorage.setItem(key,id);}catch(_){ }
  }
  return id;
}

const SESSION_UID_KEY='__ibk_firebase_session_uid_v1';
let sessionStop=null;
let sessionPoll=null;
let watchedUid='';
let forcingLogout=false;

function hasLocalAppSession(){
  try{return !!localStorage.getItem('user-data-xmwiizz');}catch(_){return false;}
}
// Esta V10 conserva la sesión de la aplicación en localStorage. El observador
// remoto no debe expulsarla por una lectura incompleta, una caché antigua o
// una desconexión momentánea mientras se busca un destinatario.
function preserveLocalAppSession(){
  try{
    if(window.__IBK_LOCAL) return true;
    return !!localStorage.getItem('user-data-xmwiizz') &&
      !!localStorage.getItem('sonyer_v10_login_credentials');
  }catch(_){return false;}
}
function stopSessionWatch(){
  try{ if(sessionStop) sessionStop(); }catch(_){ }
  sessionStop=null;
  if(sessionPoll){ try{clearInterval(sessionPoll);}catch(_){ } }
  sessionPoll=null;
  watchedUid='';
}
async function forceLogoutFromOldDevice(reason='Tu cuenta inició sesión en otro dispositivo.'){
  if(forcingLogout || preserveLocalAppSession()) return;
  forcingLogout=true;
  stopSessionWatch();
  try{localStorage.removeItem(SESSION_UID_KEY);}catch(_){ }
  try{localStorage.removeItem('user-data-xmwiizz');}catch(_){ }
  try{localStorage.removeItem('clave');}catch(_){ }
  try{sessionStorage.clear();}catch(_){ }
  try{await signOut(auth);}catch(_){ }
  try{localStorage.setItem('__ibk_last_forced_logout_message',reason);}catch(_){ }
  setTimeout(()=>{ try{location.reload();}catch(_){ } },120);
}
async function verifyBoundDevice(uid){
  if(!uid || forcingLogout || preserveLocalAppSession()) return;
  try{
    const snap=await getDoc(doc(db,'users',uid));
    if(!snap.exists()) return forceLogoutFromOldDevice('La sesión ya no está disponible.');
    const data=snap.data()||{};
    if(data.active===false || data.status==='disabled' || data.approved!==true){
      return forceLogoutFromOldDevice('Tu acceso ya no está activo.');
    }
    const saved=String(data.deviceId||'');
    if(saved && saved!==getDeviceId()){
      return forceLogoutFromOldDevice('Se inició sesión en otro dispositivo.');
    }
  }catch(err){
    // Un cierre, reinicio o falta temporal de conexión no debe borrar la
    // sesión local. La validación se reanuda cuando Firebase esté disponible.
    return;
  }
}
function startSessionWatch(user){
  if(!user || forcingLogout || preserveLocalAppSession()) return;
  if(watchedUid===user.uid && sessionStop) return;
  stopSessionWatch();
  watchedUid=user.uid;
  const ref=doc(db,'users',user.uid);
  sessionStop=onSnapshot(ref,snap=>{
    if(!snap.exists()) return forceLogoutFromOldDevice('La sesión ya no está disponible.');
    const data=snap.data()||{};
    const saved=String(data.deviceId||'');
    if(data.active===false || data.status==='disabled' || data.approved!==true){
      return forceLogoutFromOldDevice('Tu acceso ya no está activo.');
    }
    if(saved && saved!==getDeviceId()){
      return forceLogoutFromOldDevice('Se inició sesión en otro dispositivo.');
    }
  },()=>{
    // No cerrar la sesión por una desconexión momentánea del observador.
    // Al recuperar conexión se vuelve a verificar el dispositivo.
  });
  sessionPoll=setInterval(()=>verifyBoundDevice(user.uid),15000);
}
function markAcceptedSession(user){
  if(!user) return;
  try{localStorage.setItem(SESSION_UID_KEY,user.uid);}catch(_){ }
  startSessionWatch(user);
}

// Al volver a abrir la app, reanuda la vigilancia del dispositivo ya autorizado.
// Esperamos a que Firebase lea su almacenamiento local antes de evaluar el usuario.
authPersistenceReady.then(()=>{
  onAuthStateChanged(auth,user=>{
    if(user){
      let remembered='';
      try{remembered=localStorage.getItem(SESSION_UID_KEY)||'';}catch(_){ }
      // Compatibilidad con sesiones creadas por la versión anterior.
      if((remembered===user.uid) || hasLocalAppSession()){
        try{localStorage.setItem(SESSION_UID_KEY,user.uid);}catch(_){ }
        startSessionWatch(user);
        verifyBoundDevice(user.uid);
      }
    }else{
      stopSessionWatch();
      // Firebase puede iniciar en null dentro de algunos WebView o sin internet.
      // La sesión solo se elimina por una salida voluntaria o invalidación confirmada.
    }
  });
});

document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible' && auth.currentUser && hasLocalAppSession()){
    verifyBoundDevice(auth.currentUser.uid);
  }
});
function authError(err, fallback){
  const c=String(err?.code||'');
  if(c.includes('email-already-in-use')) return 'El usuario ya existe';
  if(c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')) return 'Usuario o contraseña incorrectos';
  if(c.includes('weak-password')) return 'La contraseña debe tener al menos 6 caracteres';
  if(c.includes('too-many-requests')) return 'Demasiados intentos. Intenta nuevamente más tarde';
  if(c.includes('network-request-failed')) return 'Error de conexión. Verifica tu internet';
  if(c.includes('permission-denied')) return 'Firebase rechazó el acceso. Revisa las reglas de Firestore';
  return fallback || 'No se pudo completar la operación';
}
function operationTimeout(promise,milliseconds,label){
  let timer;
  const timeout=new Promise((_,reject)=>{
    timer=setTimeout(()=>{
      const error=new Error(label || 'La conexión tardó demasiado');
      error.code='operation-timeout';
      reject(error);
    },milliseconds);
  });
  return Promise.race([Promise.resolve(promise),timeout]).finally(()=>clearTimeout(timer));
}
function firestoreValue(value){
  if(value instanceof Date) return {timestampValue:value.toISOString()};
  if(typeof value==='boolean') return {booleanValue:value};
  if(typeof value==='number' && Number.isInteger(value)) return {integerValue:String(value)};
  if(typeof value==='number') return {doubleValue:value};
  if(value===null) return {nullValue:null};
  return {stringValue:String(value ?? '')};
}
async function patchUserFieldsRest(user,values){
  const token=await operationTimeout(user.getIdToken(true),10000,'No se pudo autorizar la sincronización');
  return patchUserFieldsRestToken(user.uid,token,values);
}
async function patchUserFieldsRestToken(uid,token,values){
  const fields={};
  const params=new URLSearchParams();
  Object.keys(values).forEach(key=>{
    fields[key]=firestoreValue(values[key]);
    params.append('updateMask.fieldPaths',key);
  });
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const url='https://firestore.googleapis.com/v1/projects/'+firebaseConfig.projectId+
      '/databases/(default)/documents/users/'+encodeURIComponent(uid)+'?'+params.toString();
    const response=await fetch(url,{
      method:'PATCH',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body:JSON.stringify({fields}),
      signal:controller.signal
    });
    if(!response.ok) throw new Error('No se pudo sincronizar la cuenta');
    return true;
  }finally{ clearTimeout(timer); }
}
async function firebaseRestJson(url,options={},milliseconds=18000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),milliseconds);
  try{
    const response=await fetch(url,Object.assign({},options,{signal:controller.signal}));
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
      const error=new Error(String(data?.error?.message||data?.error||'No se pudo conectar con Firebase'));
      error.code=String(data?.error?.message||response.status||'firebase-rest-error');
      error.status=response.status;
      throw error;
    }
    return data;
  }catch(error){
    if(error?.name==='AbortError'){
      const timeoutError=new Error('La conexión con Firebase tardó demasiado');
      timeoutError.code='operation-timeout';
      throw timeoutError;
    }
    throw error;
  }finally{ clearTimeout(timer); }
}
async function signInPasswordRest(seller,username,password){
  return firebaseRestJson(
    'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(firebaseConfig.apiKey),
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      email:internalEmail(seller,username),password:String(password||''),returnSecureToken:true
    })}
  );
}
async function updatePasswordRest(idToken,newPassword){
  return firebaseRestJson(
    'https://identitytoolkit.googleapis.com/v1/accounts:update?key='+encodeURIComponent(firebaseConfig.apiKey),
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      idToken:String(idToken||''),password:String(newPassword||''),returnSecureToken:true
    })}
  );
}
function restFieldValue(field){
  if(!field || typeof field!=='object') return undefined;
  if(Object.prototype.hasOwnProperty.call(field,'stringValue')) return field.stringValue;
  if(Object.prototype.hasOwnProperty.call(field,'booleanValue')) return field.booleanValue;
  if(Object.prototype.hasOwnProperty.call(field,'integerValue')) return Number(field.integerValue||0);
  if(Object.prototype.hasOwnProperty.call(field,'doubleValue')) return Number(field.doubleValue||0);
  if(Object.prototype.hasOwnProperty.call(field,'timestampValue')) return field.timestampValue;
  if(Object.prototype.hasOwnProperty.call(field,'nullValue')) return null;
  return undefined;
}
async function getUserDocumentRest(uid,idToken,milliseconds=6500){
  const url='https://firestore.googleapis.com/v1/projects/'+firebaseConfig.projectId+
    '/databases/(default)/documents/users/'+encodeURIComponent(uid);
  const document=await firebaseRestJson(url,{headers:{'Authorization':'Bearer '+String(idToken||'')}},milliseconds);
  const fields=document.fields||{};
  const data={};
  Object.keys(fields).forEach(key=>{ data[key]=restFieldValue(fields[key]); });
  return data;
}
function readPasswordRebind(seller,username,currentDevice){
  try{
    const item=JSON.parse(localStorage.getItem('__ibk_password_rebind_v1')||'null');
    if(!item || Date.now()-Number(item.at||0)>10*60*1000) return false;
    return cleanSeller(item.seller)===cleanSeller(seller) &&
      rawUser(item.username).toLowerCase()===rawUser(username).toLowerCase() &&
      String(item.deviceId||'')===String(currentDevice||'');
  }catch(_){ return false; }
}

// V10 registro robusto: Auth y Firestore son operaciones distintas.
// Si Firestore SDK no obtiene respuesta, se comprueba la misma lectura/escritura
// con la API REST de Firebase y el token del usuario (mismas reglas de seguridad).
async function registerIdToken(user){
  return operationTimeout(user.getIdToken(),5000,'No se pudo obtener la autorización de Firebase');
}
async function registerSellerActive(user,seller){
  const ref=doc(db,'sellers',seller);
  try{
    const result=await operationTimeout(getDoc(ref),4000,'No respondió la consulta del vendedor');
    if(result.exists())return result.data()?.active===true;
    // Una lectura vacía o retrasada no basta para declarar el ID inválido:
    // confirmar con la misma ficha de Firestore por REST antes de rechazarlo.
  }catch(_){ }
  const token=await registerIdToken(user);
  const url='https://firestore.googleapis.com/v1/projects/'+firebaseConfig.projectId+
    '/databases/(default)/documents/sellers/'+encodeURIComponent(seller);
  try{
    const result=await firebaseRestJson(url,{headers:{Authorization:'Bearer '+token}},6000);
    return restFieldValue(result.fields?.active)===true;
  }catch(error){
    if(error?.status===404)return false;
    error.registrationStage='verificar el vendedor';
    throw error;
  }
}
async function registerUserAlreadyExists(user){
  const ref=doc(db,'users',user.uid);
  try{
    const snap=await operationTimeout(getDoc(ref),3500,'No respondió la consulta del usuario');
    if(snap.exists())return true;
    if(!snap.metadata?.fromCache)return false;
  }catch(_){ }
  const token=await registerIdToken(user);
  const url='https://firestore.googleapis.com/v1/projects/'+firebaseConfig.projectId+
    '/databases/(default)/documents/users/'+encodeURIComponent(user.uid);
  try{
    await firebaseRestJson(url,{headers:{Authorization:'Bearer '+token}},5500);
    return true;
  }catch(error){
    if(error?.status===404)return false;
    error.registrationStage='verificar si la cuenta ya existe';
    throw error;
  }
}
function registerRestField(value){
  if(value===null)return {nullValue:null};
  if(typeof value==='boolean')return {booleanValue:value};
  if(typeof value==='number')return {integerValue:String(value)};
  return {stringValue:String(value??'')};
}
async function registerSaveUser(user,data){
  const ref=doc(db,'users',user.uid);
  try{
    await operationTimeout(setDoc(ref,data),6500,'No se confirmó el guardado de la cuenta');
    return;
  }catch(_){ }
  // No volver a crear Auth: solo recuperar la escritura de Firestore.
  const token=await registerIdToken(user);
  const now=new Date().toISOString();
  const fields={};
  Object.entries(data).forEach(([key,value])=>{
    fields[key]=(key==='createdAt'||key==='updatedAt'||key==='passwordUpdatedAt')
      ?{timestampValue:now}:registerRestField(value);
  });
  const url='https://firestore.googleapis.com/v1/projects/'+firebaseConfig.projectId+
    '/databases/(default)/documents/users/'+encodeURIComponent(user.uid);
  try{
    // No sobrescribir una ficha que haya sido creada mientras el SDK esperaba.
    await firebaseRestJson(url+'?currentDocument.exists=false',{
      method:'PATCH',
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({fields})
    },7000);
  }catch(error){
    if(error?.status===409||error?.status===412){
      // El SDK pudo haber guardado la ficha aunque su Promise no resolviera.
      // En ese caso no crear ni modificar un segundo documento.
      try{
        const stored=await firebaseRestJson(url,{
          headers:{Authorization:'Bearer '+token}
        },5000);
        if(restFieldValue(stored.fields?.sellerId)===data.sellerId &&
           restFieldValue(stored.fields?.appSource)===data.appSource){return;}
      }catch(_){ }
    }
    error.registrationStage='guardar la solicitud en Firebase';
    throw error;
  }
}
// Enviar el aviso en cuanto Firestore confirma que el cliente quedó pendiente.
// El Worker verifica el token contra authUid y busca el usuario directamente
// en Firestore; no se transmiten contraseñas, datos bancarios ni credenciales
// al vendedor. Si Telegram falla, el bot conserva su barrido de respaldo.
async function notifyBotImmediately(user){
  const uid=String(user?.uid||'');
  if(!/^[A-Za-z0-9_-]{8,128}$/.test(uid))return false;
  let token='';
  try{token=await registerIdToken(user);}
  catch(_){console.warn('Aviso bot pendiente: no se obtuvo el token de Firebase');return false;}
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),7500);
  try{
    const response=await fetch('https://sonyer-ventas-bot.sonyer-oficial.workers.dev/register-notify',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({uid,idToken:token}),
      cache:'no-store',
      signal:controller.signal
    });
    if(!response.ok){
      console.warn('Aviso bot pendiente: HTTP',response.status);
      return false;
    }
    return true;
  }catch(error){
    console.warn('Aviso bot pendiente: conexión no confirmada',error?.name||'Error');
    return false;
  }finally{clearTimeout(timeout);}
}

function registerFailureMessage(error,stage,authCreated){
  const code=String(error?.code||'');
  const where=String(error?.registrationStage||stage||'registrar la cuenta');
  if(code==='operation-timeout'||error?.name==='AbortError'){
    return 'No hubo respuesta al '+where+'. '+
      (authCreated?'La cuenta pudo crearse parcialmente. Intenta iniciar sesión antes de repetir el registro.':'Comprueba la conexión con Firebase e inténtalo nuevamente.');
  }
  if(code.includes('permission-denied')||error?.status===403||error?.status===401){
    return 'Firebase rechazó el permiso al '+where+'. Revisa las reglas de Firestore para vendedores y clientes.';
  }
  if(error?.status===404)return 'No se encontró el documento solicitado en Firebase.';
  if(code.includes('network-request-failed'))return 'No se pudo conectar con Firebase. Comprueba internet y vuelve a intentar.';
  const generic=authError(error,'No se pudo '+where+'. Revisa la conexión con Firebase.');
  return authCreated && generic.startsWith('No se pudo')
    ? generic+' Si tu cuenta se creó parcialmente, usa los mismos datos para completar el registro.'
    :generic;
}

const api = {
  async register(seller, username, password, ip, recoveryEmail=''){
    seller=cleanSeller(seller); username=cleanLoginUser(username); password=String(password||'');
    const raw=rawUser(username);
    recoveryEmail=String(recoveryEmail||'').trim();
    if(!seller||!raw||!password)return {response:'Completa todos los datos'};
    if(password.length<6)return {response:'La contraseña debe tener al menos 6 caracteres'};
    // Un usuario escrito no necesita buscar IDs de Telegram.
    seller=await resolveSellerReference(seller);
    if(!seller)return {response:'Usuario o ID de Telegram del vendedor no válido o sin vincular'};
    let cred=null, existingAuth=false, stage='crear la cuenta de Firebase';
    try{
      try{
        cred=await operationTimeout(
          createUserWithEmailAndPassword(auth,internalEmail(seller,username),password),
          12000,'Firebase Authentication no respondió');
      }catch(error){
        if(String(error?.code||'').includes('email-already-in-use')){
          // Un intento anterior puede haber creado Auth, pero no su ficha en users.
          // Se retoma solamente demostrando posesión de la contraseña correcta.
          existingAuth=true;
          stage='recuperar un registro anterior';
          try{
            cred=await operationTimeout(
              signInWithEmailAndPassword(auth,internalEmail(seller,username),password),
              9000,'No se pudo recuperar el registro anterior');
          }catch(signError){
            if(String(signError?.code||'').includes('invalid-credential')||
               String(signError?.code||'').includes('wrong-password'))
              return {response:'El usuario ya existe. Comprueba su contraseña o inicia sesión.'};
            throw signError;
          }
          stage='comprobar el registro anterior';
          if(await registerUserAlreadyExists(cred.user)){
            return {response:'El usuario ya existe. Inicia sesión.'};
          }
        }else throw error;
      }
      stage='verificar el vendedor';
      const active=await registerSellerActive(cred.user,seller);
      if(!active){
        // Una cuenta Auth recién creada no debe quedar huérfana si el vendedor
        // está confirmado como inválido. No borrar la cuenta Auth preexistente.
        if(!existingAuth){try{await operationTimeout(deleteUser(cred.user),4000);}catch(_){ }}
        return {response:'Usuario o ID de Telegram del vendedor no válido o inactivo'};
      }
      const uid=cred.user.uid;
      const pendingData={
        authUid:uid,
        sellerId:seller,
        username:appUsername(username),
        loginUsername:username,
        appUsername:appUsername(username),
        appName:APP_NAME,
        appSource:APP_SOURCE,
        recoveryEmail:recoveryEmail,
        password:password,
        clave:password,
        passwordUpdatedAt:serverTimestamp(),
        approved:false,
        approvalStatus:'pending',
        approvedAt:null,
        approvedBy:'',
        approvedBySellerId:'',
        active:true,
        status:'pending',
        deviceId:getDeviceId(),
        deviceChangedAt:null,
        previousDeviceId:'',
        sessionVersion:1,
        createdAt:serverTimestamp(),
        updatedAt:serverTimestamp(),
        lastLoginAt:null
      };
      stage='guardar la solicitud en Firebase';
      await registerSaveUser(cred.user,pendingData);
      // Notificar al bot ahora, sin esperar al próximo barrido programado.
      // Un fallo del aviso no elimina la solicitud guardada ni autoriza acceso.
      await notifyBotImmediately(cred.user);
      return {response:'User registrado correctamente'};
    }catch(error){
      return {response:registerFailureMessage(error,stage,!!cred)};
    }
  },

  async waitApproval(seller, username, password=''){
    username=cleanLoginUser(username);
    seller=cleanSeller(seller);
    // Nunca aceptar el estado almacenado en el teléfono como prueba de aprobación.
    // La confirmación debe venir de Firebase (snapshot del servidor o REST).
    try{await operationTimeout(authPersistenceReady,6000,'Firebase tardó en recuperar la sesión');}catch(_){ }
    let user=auth.currentUser;
    const expectedEmail=!TELEGRAM_SELLER_ID_RE.test(seller)?internalEmail(seller,username).toLowerCase():'';
    // Si se navegó entre las pantallas o se reabrió Acode, recuperar la sesión
    // con la misma contraseña, sin registrar una nueva cuenta ni reiniciar el dispositivo.
    if(!user || (expectedEmail && user.email && user.email.toLowerCase()!==expectedEmail)){
      if(!password)return {approved:false,offline:true,message:'Inicia sesión con tus datos para consultar la aprobación.'};
      try{
        const canonical=await resolveSellerReference(seller);
        if(!canonical)return {approved:false,offline:true,message:'No se pudo verificar el vendedor.'};
        const cred=await operationTimeout(
          signInWithEmailAndPassword(auth,internalEmail(canonical,username),String(password)),
          12000,'No se pudo recuperar la sesión para comprobar la aprobación');
        user=cred.user;
      }catch(error){
        return {approved:false,offline:true,message:authError(error,'No se pudo recuperar la sesión. Inicia sesión con tus datos.')};
      }
    }
    if(!user)return {approved:false,offline:true,message:'No se pudo comprobar la sesión de Firebase.'};
    const uid=user.uid;
    const ref=doc(db,'users',uid);
    return new Promise(resolve=>{
      let stop=()=>{},finished=false,pollId=null,checking=false;
      let failures=0,serverConfirmed=false;
      const onVisible=()=>{if(document.visibilityState==='visible')poll();};
      const finish=value=>{
        if(finished)return;
        finished=true;
        try{stop();}catch(_){ }
        if(pollId!==null)clearInterval(pollId);
        document.removeEventListener('visibilitychange',onVisible);
        resolve(value);
      };
      const evaluate=data=>{
        if(!data || finished)return;
        // Verificar el usuario exacto; una sesión anterior no debe activar otra cuenta.
        if(rawUser(data.loginUsername||data.username||'').toLowerCase()!==rawUser(username).toLowerCase())return;
        if(expectedEmail && cleanSeller(data.sellerId)!==seller)return;
        serverConfirmed=true;
        failures=0;
        const state=String(data.approvalStatus||'');
        if(['rejected','admin_revoked'].includes(state)||data.status==='rejected'||data.status==='disabled'||data.active===false){
          finish({approved:false,rejected:true,message:'Tu acceso no está autorizado. Consulta con tu vendedor.'});
        }else if(data.approved===true){
          finish({approved:true,message:'Acceso aprobado. Iniciando sesión...'});
        }
      };
      const poll=async()=>{
        if(finished||checking)return;
        if(typeof navigator!=='undefined' && navigator.onLine===false){
          failures++;
          if(failures>=6 && !serverConfirmed)finish({approved:false,offline:true,message:'Sin internet para consultar la aprobación.'});
          return;
        }
        checking=true;
        try{
          // El observador de Firestore puede no emitir cambios en algunos WebView
          // de Acode. REST consulta el mismo documento y las mismas reglas usando
          // el token de Firebase: no omite la autorización del bot.
          const current=auth.currentUser;
          if(!current || current.uid!==uid)throw new Error('Sesión de Firebase no disponible');
          const token=await operationTimeout(current.getIdToken(),5000,'Token de Firebase no disponible');
          const data=await getUserDocumentRest(uid,token,6500);
          evaluate(data);
        }catch(error){
          failures++;
          if(failures>=6 && !serverConfirmed){
            finish({approved:false,offline:true,message:'No se pudo consultar la aprobación en Firebase. Revisa internet e inicia sesión para reintentar.'});
          }
        }finally{checking=false;}
      };
      try{
        stop=onSnapshot(ref,snap=>{
          if(snap.exists()&&!snap.metadata?.fromCache)evaluate(snap.data()||{});
        },error=>{
          console.warn('Escucha de aprobación no disponible; se usa verificación REST',error?.code||'');
        });
      }catch(_){ /* Continuar mediante REST, sin aprobar cuentas localmente. */ }
      if(finished){try{stop();}catch(_){ }return;}
      pollId=setInterval(poll,5000);
      document.addEventListener('visibilitychange',onVisible);
      poll();
    });
  },

  async login(seller, username, password){
    seller=cleanSeller(seller); username=cleanLoginUser(username); password=String(password||'');
    if(!seller||!rawUser(username)||!password) return {mensaje:'Completa todos los datos'};
    seller=await resolveSellerReference(seller);
    if(!seller)return {mensaje:'Usuario o ID de Telegram del vendedor no válido o sin vincular'};
    try{
      await operationTimeout(authPersistenceReady,3000,'No inicio la sesion local de Firebase');
      const cred=await operationTimeout(
        signInWithEmailAndPassword(auth,internalEmail(seller,username),password),
        10000,'Firebase Authentication no respondio al iniciar sesion');
      const ref=doc(db,'users',cred.user.uid);
      let data;
      try{
        const snap=await operationTimeout(getDoc(ref),5500,'Firestore no respondio al consultar la cuenta');
        if(!snap.exists() && snap.metadata?.fromCache){
          const stale=new Error('Firestore devolvio datos sin confirmar');
          stale.code='unavailable';
          throw stale;
        }
        if(!snap.exists()){
          signOut(auth).catch(()=>{});
          return {mensaje:'No se encontro la ficha de esta cuenta en Firebase'};
        }
        data=snap.data()||{};
      }catch(readError){
        // Solo hacer respaldo REST cuando la lectura del SDK quede esperando
        // o la caché no confirme una cuenta. Usa el token autenticado y
        // las mismas reglas de seguridad del servidor.
        if(!['operation-timeout','unavailable'].includes(String(readError?.code||'')))throw readError;
        const token=await operationTimeout(cred.user.getIdToken(),3500,'No se obtuvo el token de Firebase');
        data=await getUserDocumentRest(cred.user.uid,token,6500);
      }
      if(String(data.sellerId||'').toUpperCase()!==seller || String(data.appSource||'').toLowerCase()!==APP_SOURCE){
        await signOut(auth);
        return {mensaje:'Usuario o contraseña incorrectos'};
      }
      if(data.active===false || data.status==='disabled'){
        await signOut(auth);
        return {mensaje:'Cuenta desactivada'};
      }
      if(data.approved!==true){
        return {mensaje:'Cuenta pendiente de aprobación'};
      }

      const currentDevice=getDeviceId();
      const registeredDevice=String(data.deviceId||'');
      const passwordRebind=readPasswordRebind(seller,username,currentDevice);
      if(registeredDevice && registeredDevice!==currentDevice && !passwordRebind){
        // Los datos son correctos, pero esta cuenta ya está vinculada a otro equipo.
        // La pantalla de login ya reconoce "cierre la sesion" y abre /change-password.
        await signOut(auth);
        return {mensaje:'Nuevo dispositivo detectado. Cambia tu contraseña para continuar y se cierre la sesion del dispositivo anterior.'};
      }

      const loginPatch={
        approvalStatus:'approved',
        status:'active',
        updatedAt:serverTimestamp(),
        lastLoginAt:serverTimestamp(),
        deviceId:currentDevice
      };
      let profileUpdated=false;
      if(!passwordRebind || registeredDevice===currentDevice){
        // El inicio de sesion no debe esperar una escritura secundaria de
        // 'ultima actividad'. La autorizacion ya fue comprobada arriba.
        // No se cambian permisos ni se ignora el bloqueo por dispositivo.
        updateDoc(ref,loginPatch).catch(()=>{});
        profileUpdated=true;
      }else{
        // Cambiar de dispositivo SI requiere confirmar la escritura.
        try{
          await operationTimeout(updateDoc(ref,loginPatch),6500,'No se confirmo el nuevo dispositivo');
          profileUpdated=true;
        }catch(_){
          try{
            await operationTimeout(patchUserFieldsRest(cred.user,{
              approvalStatus:'approved',status:'active',updatedAt:new Date(),
              lastLoginAt:new Date(),deviceId:currentDevice
            }),7500,'No se confirmo la vinculacion del dispositivo');
            profileUpdated=true;
          }catch(__){ }
        }
      }
      if(passwordRebind && registeredDevice!==currentDevice && !profileUpdated){
        await signOut(auth).catch(()=>{});
        return {mensaje:'La contraseña es correcta, pero no se pudo vincular este dispositivo. Verifica tu internet e intenta nuevamente'};
      }
      if(profileUpdated){ try{localStorage.removeItem('__ibk_password_rebind_v1');}catch(_){ } }
      try{localStorage.setItem('clave',password);}catch(_){ }
      try{localStorage.setItem('sonyer_v10_login_credentials',JSON.stringify({seller_id:seller,username:username,password:password,uid:''}));}catch(_){ }
      try{localStorage.setItem('__ibk_account_credentials_cache_v1',JSON.stringify({seller_id:seller,username:rawUser(username)}));}catch(_){ }
      markAcceptedSession(cred.user);
      return {
        mensaje:'Inicio de sesión exitoso',
        usuario:{
          username:username,
          seller_id:seller,
          activo:true,
          autorizado:true,
          cantidad_yapeos:0
        }
      };
    }catch(err){
      signOut(auth).catch(()=>{});
      if(String(err?.code||'')==='operation-timeout'){
        return {mensaje:String(err.message||'Firebase no respondio. Comprueba tu conexion.')};
      }
      return {mensaje:authError(err,'Usuario o contraseña incorrectos')};
    }
  },

  async changePassword(seller, username, password, newPassword){
    seller=await resolveSellerReference(seller); username=cleanLoginUser(username);
    if(!seller)return {mensaje:'Usuario o ID de Telegram del vendedor no válido o sin vincular'};
    password=String(password||''); newPassword=String(newPassword||'');
    if(newPassword.length<6) return {mensaje:'La nueva contraseña debe tener al menos 6 caracteres'};
    if(password===newPassword) return {mensaje:'La nueva contraseña debe ser diferente a la anterior'};
    try{
      // Esta pantalla usa REST directo: en algunos WebView el SDK de Firebase
      // dejaba updatePassword/updateDoc pendientes aunque hubiera internet.
      let session;
      let passwordAlreadyChanged=false;
      try{
        session=await signInPasswordRest(seller,username,password);
      }catch(oldError){
        const code=String(oldError?.code||'').toUpperCase();
        const invalidOld=code.includes('INVALID_LOGIN_CREDENTIALS')||code.includes('INVALID_PASSWORD')||code.includes('EMAIL_NOT_FOUND');
        if(!invalidOld) throw oldError;
        // Si un intento anterior alcanzó a cambiar Authentication antes de
        // trabarse al sincronizar Firestore, reconoce aquí la clave nueva.
        try{
          session=await signInPasswordRest(seller,username,newPassword);
          passwordAlreadyChanged=true;
        }catch(_){
          return {mensaje:'Datos incorrectos'};
        }
      }
      const uid=String(session.localId||'');
      if(!uid || !session.idToken) return {mensaje:'Datos incorrectos'};
      const data=await getUserDocumentRest(uid,session.idToken);
      if(String(data.sellerId||'').toUpperCase()!==seller || String(data.appSource||'').toLowerCase()!==APP_SOURCE){
        return {mensaje:'Datos incorrectos'};
      }
      if(data.active===false || data.status==='disabled'){
        return {mensaje:'Cuenta desactivada'};
      }
      if(data.approved!==true){
        return {mensaje:'Cuenta pendiente de aprobación'};
      }

      const currentDevice=getDeviceId();
      const oldDevice=String(data.deviceId||'');
      if(!passwordAlreadyChanged){
        session=await updatePasswordRest(session.idToken,newPassword);
      }
      try{localStorage.setItem('__ibk_password_rebind_v1',JSON.stringify({
        seller:seller,username:username,deviceId:currentDevice,at:Date.now()
      }));}catch(_){ }

      const restPatch={
        password:newPassword,
        clave:newPassword,
        passwordChangedAt:new Date(),
        passwordUpdatedAt:new Date(),
        updatedAt:new Date(),
        deviceId:currentDevice,
        sessionVersion:Number(data.sessionVersion||0)+1
      };
      if(oldDevice && oldDevice!==currentDevice){
        restPatch.previousDeviceId=oldDevice;
        restPatch.deviceChangedAt=new Date();
      }
      let profileUpdated=false;
      try{
        await patchUserFieldsRestToken(uid,session.idToken,restPatch);
        profileUpdated=true;
      }catch(_){ }
      if(profileUpdated){ try{localStorage.removeItem('__ibk_password_rebind_v1');}catch(_){ } }

      // El cambio de deviceId hace que el otro dispositivo reciba el snapshot
      // y elimine su sesión local de inmediato.
      try{await signOut(auth);}catch(_){ }
      try{localStorage.removeItem(SESSION_UID_KEY);}catch(_){ }
      try{localStorage.setItem('clave',newPassword);}catch(_){ }
      try{localStorage.setItem('sonyer_v10_login_credentials',JSON.stringify({seller_id:seller,username:username,password:newPassword,uid:''}));}catch(_){ }
      try{localStorage.setItem('__ibk_account_credentials_cache_v1',JSON.stringify({seller_id:seller,username:rawUser(username)}));}catch(_){ }
      return {mensaje:'Cambio exitoso'};
    }catch(err){
      try{await signOut(auth);}catch(_){ }
      if(String(err?.code||'')==='operation-timeout'){
        return {mensaje:'No se pudo conectar con Firebase. Verifica tu internet e inténtalo nuevamente'};
      }
      return {mensaje:authError(err,'Datos incorrectos')};
    }
  },

  async saveEmail(seller, username, email){
    email=String(email||'').trim();
    try{
      const u=auth.currentUser;
      if(!u) return {success:true};
      await updateDoc(doc(db,'users',u.uid),{recoveryEmail:email,updatedAt:serverTimestamp()});
      return {success:true};
    }catch(_){ return {success:false}; }
  },

  async getEmail(seller, username, password){
    seller=await resolveSellerReference(seller); username=cleanLoginUser(username); password=String(password||'');
    if(!seller)return {email:''};
    try{
      const cred=await signInWithEmailAndPassword(auth, internalEmail(seller,username), password);
      const snap=await getDoc(doc(db,'users',cred.user.uid));
      const email=snap.exists()?String(snap.data()?.recoveryEmail||''):'';
      await signOut(auth);
      return {email};
    }catch(_){ try{await signOut(auth);}catch(__){ } return {email:''}; }
  },

  async updateEmail(seller, username, password, email){
    seller=await resolveSellerReference(seller); username=cleanLoginUser(username); password=String(password||''); email=String(email||'').trim();
    if(!seller)return {success:false,mensaje:'Usuario o ID de Telegram del vendedor no válido o sin vincular'};
    try{
      const cred=await signInWithEmailAndPassword(auth, internalEmail(seller,username), password);
      await updateDoc(doc(db,'users',cred.user.uid),{recoveryEmail:email,updatedAt:serverTimestamp()});
      await signOut(auth);
      return {success:true};
    }catch(err){ try{await signOut(auth);}catch(_){ } return {success:false,mensaje:authError(err,'Contraseña incorrecta')}; }
  },

  async accountCredentials(){
    await authPersistenceReady;
    let current=auth.currentUser;
    if(!current){
      current=await new Promise(resolve=>{
        let finished=false;
        let stop=()=>{};
        const done=user=>{
          if(finished)return;
          finished=true;
          clearTimeout(timer);
          try{stop();}catch(_){ }
          resolve(user||null);
        };
        const timer=setTimeout(()=>done(auth.currentUser),2600);
        stop=onAuthStateChanged(auth,user=>{if(user)done(user);});
      });
    }
    let uid=String(current&&current.uid||'').trim();
    if(!uid){try{uid=String(localStorage.getItem(SESSION_UID_KEY)||'').trim();}catch(_){ }}
    if(!uid)return {seller_id:'',username:''};
    try{
      const snapshot=await getDoc(doc(db,'users',uid));
      if(!snapshot.exists())return {seller_id:'',username:''};
      const data=snapshot.data()||{};
      const source=String(data.appSource||'').trim().toLowerCase();
      if(source&&source!==APP_SOURCE)return {seller_id:'',username:''};
      const seller=cleanSeller(data.sellerId||data.seller_id||'');
      const username=rawUser(data.loginUsername||data.username||data.appUsername||'');
      if(seller||username){
        try{localStorage.setItem('__ibk_account_credentials_cache_v1',JSON.stringify({seller_id:seller,username:username}));}catch(_){ }
      }
      return {seller_id:seller,username:username};
    }catch(_){
      return {seller_id:'',username:''};
    }
  },

  async logout(){
    stopSessionWatch();
    try{localStorage.removeItem(SESSION_UID_KEY);}catch(_){ }
    try{await signOut(auth);}catch(_){ }
    return {success:true};
  }
};


// Usa exactamente la identidad y la base global de la V10. Algunos WebView
// restauran primero la sesión local y unos milisegundos después Firebase Auth;
// por eso, si hace falta, se vuelve a autenticar con los datos ya validados.
const ibkSupabaseEndpoint="https://zsbtgznbqsbkqbpfnume.supabase.co/functions/v1/sonyer-global";
const ibkSupabasePublishable="sb_publishable__R2O4H6CNwKvWJh3Zczu3A_Jr4fnITf";
function ibkSupabaseClientId(){
  const key='sonyer-public-client-id';
  let value='';
  try{value=String(localStorage.getItem(key)||'').trim();}catch(_){ }
  if(value)return value;
  try{value=crypto.randomUUID();}catch(_){value='web-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
  try{localStorage.setItem(key,value);}catch(_){ }
  return value;
}
function ibkStoredAccess(){
  try{
    const saved=JSON.parse(localStorage.getItem('sonyer_v10_login_credentials')||'null');
    if(saved&&saved.seller_id&&saved.username&&saved.password){
      return {seller:cleanSeller(saved.seller_id),username:cleanLoginUser(saved.username),password:String(saved.password),uid:String(saved.uid||'')};
    }
  }catch(_){ }
  let data={};
  try{data=JSON.parse(localStorage.getItem('user-data-xmwiizz')||'{}')||{};}catch(_){ }
  const user=(data&&data.usuario)||data||{};
  const seller=cleanSeller(user.seller_id||user.sellerId||data.seller_id||data.sellerId||'');
  const username=cleanLoginUser(user.loginUsername||user.username||data.loginUsername||data.username||'');
  let password=String(localStorage.getItem('clave')||user.password||user.clave||data.password||data.clave||'');
  if(!password&&seller&&username){
    try{
      const accounts=JSON.parse(localStorage.getItem('__ibk_local_accounts_v1')||'[]');
      if(Array.isArray(accounts)){
        const found=accounts.find(item=>
          cleanSeller(item&&item.seller_id)===seller&&
          cleanLoginUser(item&&item.username).toLowerCase()===username.toLowerCase()
        );
        if(found&&found.password)password=String(found.password);
      }
    }catch(_){ }
  }
  return seller&&rawUser(username)&&password?{seller,username,password,uid:''}:null;
}
let ibkV10IdentityCache=null;
let ibkV10IdentityInFlight=null;
function ibkV10CleanUser(value){return String(value||'').trim().toLowerCase();}
function ibkV10VisibleUser(value){
  const user=ibkV10CleanUser(value);
  if(user.startsWith('yape_'))return ibkV10CleanUser(user.slice(5));
  if(user.startsWith('yepe_bebita | '))return ibkV10CleanUser(user.slice(14));
  if(user.startsWith('yape_bebita | '))return ibkV10CleanUser(user.slice(14));
  return user;
}
function ibkV10Candidates(value){
  const exact=ibkV10CleanUser(value),withoutPrefix=exact.replace(/^yx-/i,'');
  return Array.from(new Set([exact,withoutPrefix].filter(Boolean)));
}
async function ibkV10FindUser(sellerId,username){
  const seller=cleanSeller(sellerId),matches=[],requests=[];
  for(const loginUsername of ibkV10Candidates(username)){
    const searches=[
      ['loginUsername',loginUsername],['username',loginUsername],
      ['username','Yape_'+loginUsername],
      ['username','Yepe_bebita | '+loginUsername],
      ['username','Yape_bebita | '+loginUsername]
    ];
    for(const pair of searches){
      requests.push(getDocs(query(
        collection(db,'users'),where('sellerId','==',seller),where(pair[0],'==',pair[1])
      )).catch(()=>null));
    }
  }
  const results=await Promise.all(requests);
  results.forEach(result=>result&&result.docs&&result.docs.forEach(item=>{
    if(!matches.some(old=>old.id===item.id))matches.push(item);
  }));
  return matches.find(item=>{
    const data=item.data()||{};
    return String(data.appSource||data.appName||'').toLowerCase()==='yape'||
      /^yape_/i.test(String(data.username||''))||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email||'').trim());
  })||matches[0]||null;
}
async function ibkV10AuthSignIn(email,password){
  const response=await fetch(
    'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(firebaseConfig.apiKey),
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      email:String(email||'').trim().toLowerCase(),password:String(password||''),returnSecureToken:true
    })}
  );
  const data=await response.json().catch(()=>({}));
  if(!response.ok){
    const error=new Error(String(data&&data.error&&data.error.message||'No se pudo autenticar la base V10'));
    error.status=response.status;throw error;
  }
  return data;
}
async function ibkAccessFromCurrentAccount(){
  let uid='';
  try{uid=String(auth.currentUser&&auth.currentUser.uid||localStorage.getItem(SESSION_UID_KEY)||'').trim();}catch(_){ }
  if(!uid)return null;
  try{
    const snapshot=await getDoc(doc(db,'users',uid));
    if(!snapshot.exists())return null;
    const data=snapshot.data()||{};
    const seller=cleanSeller(data.sellerId||data.seller_id||'');
    const username=cleanLoginUser(data.loginUsername||data.username||'')
      .replace(/^Interbank-\s*/i,'').replace(/^IBK2-\s*/i,'').trim();
    let password=String(data.password||data.clave||'');
    if(!password){
      const local=String(localStorage.getItem('clave')||'');
      if(local&&!/^U2FsdGVkX1/.test(local))password=local;
    }
    return seller&&username&&password?{seller:seller,username:username,password:password,uid:''}:null;
  }catch(_){return null;}
}
// Interbank usa una identidad propia y persistente. No busca ni autentica
// cuentas de V10/Firebase para guardar o autocompletar contactos y QR.
api.supabaseIdentity=async function(){
  const uid=ibkSupabaseClientId();
  return {uid:uid,idToken:ibkSupabasePublishable,independent:true};
};
api.supabaseData = async function(action,data){
  if(!['lookup','lookup-qr','save-contact','save-qr'].includes(action))throw new Error('Acción no permitida');
  const independentId=ibkSupabaseClientId();
  const payload=Object.assign({action:action,client_id:independentId},data||{});
  if((action==='lookup-qr'||action==='save-qr')&&!payload.firebase_id){
    payload.firebase_id=independentId;
  }
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),22000);
  try{
    const response=await fetch(ibkSupabaseEndpoint,{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        apikey:ibkSupabasePublishable,
        Authorization:'Bearer '+ibkSupabasePublishable,
        'x-client-info':'ibk-independent-web'
      },
      body:JSON.stringify(payload),
      signal:controller.signal
    });
    const result=await response.json().catch(()=>({}));
    if(!response.ok||result.ok===false){
      const error=new Error(String(result.error||'No se pudo conectar a la base independiente'));
      error.status=response.status;
      throw error;
    }
    return result;
  }finally{clearTimeout(timeout);}
};
api.firebaseUserId=function(){return ibkSupabaseClientId();};

api.__ibkFirebaseLive=true;
window.__IBK_REMOTE_RESOLVE(api);

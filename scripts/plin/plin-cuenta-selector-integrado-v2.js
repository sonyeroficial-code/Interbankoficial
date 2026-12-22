/* Presentación externa de selección de destino y cuenta (demo local).
   No reemplaza ni intercepta los métodos Angular que confirman el envío. */
(function(){
'use strict';
const cuentaClass='plin-cuenta-overlay';
const imageWallet='assets/plin/plin-selector-billetera.svg';
function numeroSaldo(valor){
  if(valor===null||valor===undefined||String(valor).trim()==='')return null;
  const t=String(valor).replace(/[^\d.,-]/g,'');
  const n=Number(t.includes('.')?t.replace(/,/g,''):t.replace(',','.'));
  return Number.isFinite(n)?n:null;
}
function formatear(valor,moneda){
  const n=numeroSaldo(valor);
  return n===null?'Saldo no disponible':`Saldo: ${moneda==='USD'?'$':'S/'} ${n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
}
function cuentasGuardadas(){
  try{
    const raw=JSON.parse(localStorage.getItem('mis_cuentas')||'null');
    if(Array.isArray(raw)&&raw.length)return raw;
  }catch(_){}
  let saldo=null;
  try{saldo=localStorage.getItem('saldo')}catch(_){}
  return [{nombre:'Cuenta Simple Soles',moneda:'PEN',saldo}];
}
function indiceActivo(n){
  let i=0;
  try{i=parseInt(localStorage.getItem('cuenta_activa')||'0',10)}catch(_){}
  return Number.isFinite(i)&&i>=0&&i<n?i:0;
}
function actualizarSaldoVisible(paso){
  const dato=paso.querySelector('[data-plin-saldo-valor]');
  const ojo=paso.querySelector('.plin-pago-saldo-ojo');
  if(!dato)return;
  const lista=cuentasGuardadas(),idx=indiceActivo(lista.length),cuenta=lista[idx];
  const visible=ojo?.getAttribute('aria-label')!=='Mostrar saldo';
  const n=numeroSaldo(cuenta?.saldo);
  dato.textContent=visible ? (n===null?'S/ —':(cuenta?.moneda==='USD'?'$ ':'S/ ')+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})) : 'S/ ••••••';
  paso.querySelector('.plin-pago-saldo-detalle')?.setAttribute('title',cuenta?.nombre||'Cuenta activa');
}
function dimensionar(overlay,paso){
  const raiz=paso.closest('.bienvenida-box');
  const base=parseFloat(raiz?.style.getPropertyValue('--plin-pago-base-vh')) ||
    Number(raiz?.dataset.plinPagoBaseHeight||0)/100 || window.innerHeight/100;
  const height=Math.round(window.visualViewport?.height||window.innerHeight);
  overlay.style.setProperty('--plin-cuenta-unit',base+'px');
  overlay.style.setProperty('--plin-cuenta-height',height+'px');
}
function rellenar(overlay){
  const lista=overlay.querySelector('.plin-cuenta-items');
  lista.replaceChildren();
  const cuentas=cuentasGuardadas(),activo=indiceActivo(cuentas.length);
  cuentas.forEach((cuenta,i)=>{
    const fila=document.createElement('button');fila.type='button';fila.className='plin-cuenta-row';
    fila.setAttribute('aria-label','Elegir '+(cuenta?.nombre||'cuenta '+(i+1)));
    const icono=document.createElement('span');icono.className='plin-cuenta-icon';
    const imagen=document.createElement('img');imagen.src=imageWallet;imagen.alt='';
    icono.appendChild(imagen);
    const textos=document.createElement('span');textos.className='plin-cuenta-name';
    const nombre=document.createElement('strong');nombre.textContent=String(cuenta?.nombre||'Cuenta '+(i+1));
    const saldo=document.createElement('small');saldo.textContent=formatear(cuenta?.saldo,cuenta?.moneda);
    textos.append(nombre,saldo);
    const marca=document.createElement('span');marca.className='plin-cuenta-mark'+(i===activo?' is-selected':'');
    marca.textContent='✓';marca.setAttribute('aria-hidden','true');
    fila.append(icono,textos,marca);
    fila.addEventListener('click',()=>{
      try{
        localStorage.setItem('cuenta_activa',String(i));
        if(cuenta?.saldo!==undefined && cuenta?.saldo!==null) localStorage.setItem('saldo',String(cuenta.saldo));
      }catch(_){}
      const paso=document.querySelector('app-plin .plin-pago-paso');
      if(paso)actualizarSaldoVisible(paso);
      overlay.classList.remove('is-open');
    });
    lista.appendChild(fila);
  });
}
function montar(paso){
  if(paso.dataset.plinCuentasReady==='1')return;
  const app=paso.closest('app-plin');
  const saldo=paso.querySelector('.plin-pago-saldo');
  if(!app||!saldo)return;
  paso.dataset.plinCuentasReady='1';
  const overlay=document.createElement('div');overlay.className=cuentaClass;
  overlay.innerHTML='<button type="button" class="plin-cuenta-backdrop" aria-label="Cerrar selección"></button>'+
    '<section class="plin-cuenta-sheet" role="dialog" aria-modal="true" aria-label="Selecciona tu cuenta">'+
    '<h2>Selecciona tu cuenta</h2><div class="plin-cuenta-items"></div></section>';
  app.appendChild(overlay);
  const cerrar=()=>overlay.classList.remove('is-open');
  overlay.querySelector('.plin-cuenta-backdrop').addEventListener('click',cerrar);
  const abrir=()=>{dimensionar(overlay,paso);rellenar(overlay);overlay.classList.add('is-open');};
  ['.plin-pago-saldo-icono','.plin-pago-saldo-detalle'].forEach(selector=>{
    const elemento=saldo.querySelector(selector);
    if(!elemento)return;
    elemento.setAttribute('role','button');elemento.tabIndex=0;
    elemento.setAttribute('aria-label','Seleccionar cuenta de origen');
    elemento.addEventListener('click',abrir);
    elemento.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();abrir();}});
  });
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();cerrar();}});
  window.addEventListener('resize',()=>{if(overlay.classList.contains('is-open'))dimensionar(overlay,paso)},{passive:true});
  window.visualViewport?.addEventListener('resize',()=>{if(overlay.classList.contains('is-open'))dimensionar(overlay,paso)},{passive:true});
  actualizarSaldoVisible(paso);
}
let programado=false;
function revisar(){
  programado=false;
  const app=document.querySelector('app-plin');
  if(!app)return;
  const paso=app.querySelector('.plin-pago-paso');
  if(paso)montar(paso);
  const selector=app.querySelector(':scope > .flex > .alerta');
  if(selector){
    selector.querySelectorAll('.elegircta').forEach(fila=>{
      const texto=String(fila.querySelector('span')?.textContent||'').trim().toUpperCase();
      if(["PLIN", "YAPE", "BCP", "BANCO FALABELLA", "INTERBANK", "BBVA", "SCOTIABANK", "BANBIF", "BANCO DE LA NACIÓN", "BANCO PICHINCHA", "CAJA AREQUIPA", "CAJA HUANCAYO"].includes(texto) && fila.dataset.plinDestino!==texto){fila.dataset.plinDestino=texto;}
    });
  }
}
function programar(){if(!programado){programado=true;requestAnimationFrame(revisar);}}
new MutationObserver(programar).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',programar,{once:true});else programar();
})();

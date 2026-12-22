(function(){
  'use strict';
  // Las filas y sus clics son de Angular. El filtro solo oculta filas en el DOM,
  // sin reemplazarlas ni alterar su selección.
  function montar(selector){
    if(selector.dataset.plinFiltroNativo==='1')return;
    const buscador=selector.querySelector('input.ncuenta');
    if(!buscador)return;
    selector.dataset.plinFiltroNativo='1';
    buscador.addEventListener('input',()=>{
      const query=buscador.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('es-PE');
      selector.querySelectorAll('.elegircta').forEach(fila=>{
        fila.hidden=!fila.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-PE').includes(query);
      });
    });
  }
  let agendado=false;
  function revisar(){
    agendado=false;
    const app=document.querySelector('app-plin');
    const root=app?.querySelector(':scope > .bienvenida-box.plin-pago-activo');
    const caja=app?.querySelector(':scope > .flex:has(> .alerta)');
    if(!root || !caja)return;
    const selector=caja.querySelector(':scope > .alerta');
    if(!selector)return;
    montar(selector);
    // Escala EXACTA del formulario Plin, ya estabilizada antes del teclado.
    const base=parseFloat(root.style.getPropertyValue('--plin-pago-base-vh')) ||
      (Number(root.dataset.plinPagoBaseHeight || 0) || window.innerHeight)/100;
    const vv=window.visualViewport;
    const visible=Math.round(vv ? vv.height : window.innerHeight);
    const set=(k,v)=>{if(caja.style.getPropertyValue(k)!==v)caja.style.setProperty(k,v);};
    set('--plin-selector-unit',base+'px');
    set('--plin-selector-height',visible+'px');
  }
  const observer=new MutationObserver(()=>{
    if(!agendado){agendado=true;requestAnimationFrame(revisar);}
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('resize',()=>requestAnimationFrame(revisar),{passive:true});
  window.addEventListener('orientationchange',()=>requestAnimationFrame(revisar),{passive:true});
  window.visualViewport?.addEventListener('resize',()=>requestAnimationFrame(revisar),{passive:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',revisar,{once:true});
  else revisar();
})();

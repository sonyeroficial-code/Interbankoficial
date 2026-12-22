(function(){
  'use strict';
  // Muestras efímeras para esta vista: no se leen ni se guardan pagos anteriores.
  // Se generan una vez por apertura de la página, sin alterar contactos reales.
  const DEMO_CONTACTOS = (() => {
    const nombres = ['Alessandra', 'Andrés', 'Brenda', 'Camila', 'Carlos', 'Cecilia',
      'Daniel', 'Daniela', 'Diego', 'Elena', 'Esteban', 'Fabiana', 'Fernando',
      'Gabriela', 'Gianella', 'Isabel', 'Javier', 'Jimena', 'Jorge', 'Karen',
      'Lucía', 'Luis', 'Mariana', 'Mateo', 'Melissa', 'Natalia', 'Óscar',
      'Paola', 'Renato', 'Rosa', 'Sofía', 'Valeria'];
    const apellidos = ['Aguilar', 'Alarcón', 'Campos', 'Castillo', 'Córdova', 'Díaz',
      'Espinoza', 'Flores', 'García', 'Gómez', 'Herrera', 'Huamán', 'López',
      'Mendoza', 'Morales', 'Navarro', 'Ortega', 'Paredes', 'Quispe', 'Ramírez',
      'Ramos', 'Rojas', 'Salazar', 'Sánchez', 'Torres', 'Vargas'];
    const mezclar = arr => {
      const copia = arr.slice();
      for (let i=copia.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [copia[i],copia[j]]=[copia[j],copia[i]];
      }
      return copia;
    };
    const usados = new Set();
    const primeros = mezclar(nombres);
    return primeros.slice(0, 12).map((nombre, indice) => {
      let numero;
      do { numero='9'+String(Math.floor(Math.random()*1e8)).padStart(8,'0'); }
      while (usados.has(numero));
      usados.add(numero);
      return [nombre+' '+apellidos[Math.floor(Math.random()*apellidos.length)],numero];
    }).sort((a,b)=>a[0].localeCompare(b[0],'es',{sensitivity:'base'}));
  })();
  const normalizar = t => String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const iconBack='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 4-8 8 8 8"/></svg>';
  const iconHelp='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.4 9.1a2.7 2.7 0 0 1 5.3.7c0 1.9-2.7 2.1-2.7 3.9"/><path d="M12 17.6h.01"/></svg>';
  const iconSettings='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 2-.5 2.2a8 8 0 0 0-1.9 1.1L5.4 4.5 3.3 8.1l1.6 1.6a7.6 7.6 0 0 0 0 2.6l-1.6 1.6 2.1 3.6 2.2-.8a8 8 0 0 0 1.9 1.1L10 20h4l.5-2.2c.7-.2 1.3-.6 1.9-1.1l2.2.8 2.1-3.6-1.6-1.6a7.6 7.6 0 0 0 0-2.6l1.6-1.6-2.1-3.6-2.2.8a8 8 0 0 0-1.9-1.1L14 2z" transform="translate(0 1)"/><circle cx="12" cy="12" r="3.1"/></svg>';
  const iconQr='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 2h8v8H2zm2 2v4h4V4zm10-2h8v8h-8zm2 2v4h4V4zM2 14h8v8H2zm2 2v4h4v-4zM14 14h3v3h-3zM19 14h3v3h-3zM14 19h3v3h-3zM19 19h3v3h-3z"/></svg>';
  const iconEye='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3.1"/></svg>';
  const iconEyeSlash='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3.1"/><path d="m3 3 18 18"/></svg>';
  const iconChevron='<svg class="plin-ref-flecha" viewBox="0 0 12 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m2 2 7 7.5L2 17"/></svg>';
  const mk=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el};
  let programado=false;
  function fuentes(){
    // No tomar .contacto-lista-item ni localStorage: los primeros pueden
    // corresponder a destinatarios recientes de pagos, no a la agenda.
    return DEMO_CONTACTOS.map(([nombre,numero])=>({nombre,numero,original:null,demo:true}));
  }
  function formato(n){return String(n).replace(/(\d{3})(?=\d)/g,'$1 ').trim();}
  function actualizarFilas(raiz){
    const lista=raiz.querySelector('.plin-ref-lista');
    if(!lista)return;
    const contactos=fuentes(raiz);
    const sig=JSON.stringify(contactos.map(c=>[c.nombre,c.numero,c.demo,Boolean(c.original)]));
    if(lista.dataset.firma!==sig){
      lista.dataset.firma=sig;
      lista.replaceChildren();
      for(const c of contactos){
        const b=mk('button','plin-ref-item');b.type='button';
        b.setAttribute('aria-label',c.nombre+', '+formato(c.numero)+(c.demo?', contacto de ejemplo':''));
        const info=mk('span','plin-ref-contacto-texto');
        info.append(mk('span','plin-ref-nombre',c.nombre),mk('span','plin-ref-numero',formato(c.numero)));
        b.append(info);b.insertAdjacentHTML('beforeend',iconChevron);
        b.dataset.nombre=normalizar(c.nombre);b.dataset.numero=c.numero;
        b.addEventListener('click',()=>{
          if(c.original?.isConnected){c.original.click();return;}
          // Pasar nombre y teléfono de la selección DEMO solo a esta navegación.
          // No inyectar contactos falsos en `localStorage.contactos`.
          seleccionDemo={nombre:c.nombre,numero:c.numero};
          const input=raiz.querySelector('.plin-contactos-buscador input');
          if(!input)return;
          input.value=c.numero;
          input.dispatchEvent(new Event('input',{bubbles:true}));
          // La fila de nuevo número usa el mismo validador original para continuar.
          const nuevo=raiz.querySelector('.plin-contactos-nuevo-fila');
          if(nuevo) nuevo.click();
        });
        lista.append(b);
      }
    }
    const buscar=normalizar(raiz.querySelector('.plin-contactos-buscador input')?.value||'');
    const digitos=buscar.replace(/\D/g,'');
    let visibles=0;
    lista.querySelectorAll('.plin-ref-item').forEach(f=>{
      const ok=!buscar||f.dataset.nombre.includes(buscar)||(digitos&&f.dataset.numero.includes(digitos));
      f.hidden=!ok;if(ok)visibles++;
    });
    let vacio=lista.querySelector('.plin-ref-sin-contactos');
    if(!visibles){
      if(!vacio){vacio=mk('div','plin-ref-sin-contactos');lista.append(vacio);}
      vacio.textContent='No se encontraron contactos';
    } else vacio?.remove();
  }
  // El inicio de esta app muestra `mis_cuentas[cuenta_activa].saldo`.
  // Evitar formatear valores inexistentes: el componente original tiene
  // un fallback de 1,200.00 que NO es un saldo consultado.
  function obtenerSaldoActual(){
    try {
      const cuentasRaw=localStorage.getItem('mis_cuentas');
      if(cuentasRaw){
        const cuentas=JSON.parse(cuentasRaw);
        if(Array.isArray(cuentas)&&cuentas.length){
          let indice=Number.parseInt(localStorage.getItem('cuenta_activa')||'0',10);
          if(!Number.isInteger(indice)||indice<0||indice>=cuentas.length)indice=0;
          const cuenta=cuentas[indice];
          if(cuenta && cuenta.moneda==='USD')return '—'; // Nunca presentar dólares como soles.
          if(cuenta && cuenta.saldo!==null && cuenta.saldo!==undefined && String(cuenta.saldo).trim()!==''){
            return formatearSaldo(cuenta.saldo);
          }
          return '—';
        }
      }
      const saldo=localStorage.getItem('saldo');
      return saldo!==null && String(saldo).trim()!=='' ? formatearSaldo(saldo) : '—';
    }catch(_){return '—';}
  }
  function formatearSaldo(raw){
    const texto=String(raw).trim().replace(/^S\s*\/\s*/i,'').replace(/\s/g,'');
    let limpio=texto;
    // Formatos admitidos: 1000, 1,000.00, 1.000,00, 1000,50.
    if(limpio.includes(',')&&limpio.includes('.')){
      limpio=limpio.lastIndexOf(',')>limpio.lastIndexOf('.')
        ?limpio.replace(/\./g,'').replace(',','.') :limpio.replace(/,/g,'');
    }else if(/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(limpio)){
      limpio=limpio.replace(/\./g,'').replace(',','.');
    }else if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(limpio)){
      limpio=limpio.replace(/,/g,'');
    }else if(limpio.includes(','))limpio=limpio.replace(',','.');
    if(!/^-?\d+(?:\.\d+)?$/.test(limpio))return '—';
    const monto=Number(limpio);
    return Number.isFinite(monto)?'S/ '+monto.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
  }
  function actualizarSaldo(raiz){
    const tarjeta=raiz.querySelector('.plin-ref-saldo');
    const valor=tarjeta?.querySelector('.plin-ref-saldo-valor');
    const ojo=tarjeta?.querySelector('.plin-ref-saldo-ojo');
    if(!tarjeta||!valor||!ojo)return;
    const oculto=tarjeta.dataset.saldoOculto==='1';
    const saldo=obtenerSaldoActual();
    const texto=oculto?'••••':saldo;
    if(valor.textContent!==texto)valor.textContent=texto;
    const icono=oculto?iconEye:iconEyeSlash;
    if(ojo.dataset.oculto!==String(oculto)){
      ojo.dataset.oculto=String(oculto);
      ojo.innerHTML=icono;
      ojo.setAttribute('aria-label',oculto?'Mostrar saldo':'Ocultar saldo');
    }
  }
  let seleccionDemo=null;
  function pasarNombreDemo(){
    if(!seleccionDemo)return;
    // Solo después de que el controlador original abrió el paso de monto.
    const pantalla=document.querySelector('app-plin');
    const nombre=pantalla?.querySelector('.mt-3 input#nombre');
    if(!nombre)return;
    const numero=pantalla.querySelector('.plin-receptor-original .dato')?.textContent||'';
    if(numero && !numero.replace(/\D/g,'').includes(seleccionDemo.numero)){
      seleccionDemo=null;return;
    }
    // Nunca pisar el nombre ya verificado o escrito por el usuario.
    if(nombre.value.trim()){
      seleccionDemo=null;return;
    }
    if(document.activeElement===nombre)return;
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;
    if(setter)setter.call(nombre,seleccionDemo.nombre);
    else nombre.value=seleccionDemo.nombre;
    nombre.dispatchEvent(new Event('input',{bubbles:true}));
    seleccionDemo=null; // Solo memoria temporal; NO guardar en agenda o pagos.
  }
  function instalar(raiz){
    if(raiz.dataset.plinRefV2==='1')return;
    const header=raiz.querySelector('.plin-contactos-cabecera');
    const buscador=raiz.querySelector('.plin-contactos-buscador');
    if(!header||!buscador)return;
    raiz.dataset.plinRefV2='1';
    const back=header.querySelector('button');
    if(back){back.classList.add('plin-ref-volver');back.setAttribute('aria-label','Volver');back.innerHTML=iconBack;}
    const title=header.querySelector('strong');if(title)title.textContent='Plinear';
    const help=mk('button','plin-ref-ayuda');help.type='button';help.setAttribute('aria-label','Ayuda');help.innerHTML=iconHelp;
    help.addEventListener('click',()=>alert('Busca un celular o selecciona un contacto para continuar. Los contactos de ejemplo no realizan envíos reales.'));
    const settings=mk('button','plin-ref-ajustes');settings.type='button';settings.setAttribute('aria-label','Administrar contactos');settings.innerHTML=iconSettings;
    settings.addEventListener('click',()=>{
      const nativo=[...raiz.querySelectorAll('.contacto')].find(el=>normalizar(el.textContent).replace(/\s/g,'').includes('agregarcontacto'));
      if(nativo)nativo.click();
      else alert('Para administrar tus contactos, abre la sección Contactos de la aplicación.');
    });
    header.append(help,settings);
    buscador.querySelector('input')?.setAttribute('placeholder','Busca celular o contacto');
    const qr=mk('button','plin-ref-qr');qr.type='button';qr.setAttribute('aria-label','Escanear QR');qr.innerHTML=iconQr;
    qr.addEventListener('click',()=>{
      const original=raiz.querySelector('img[src*="qr-p-icon"]')?.parentElement;
      if(original)original.click();
      else alert('El escáner QR no está disponible en esta pantalla.');
    });
    const card=mk('section','plin-ref-saldo');card.setAttribute('aria-label','Saldo disponible');
    const detalle=mk('div','plin-ref-saldo-contenido');
    detalle.append(mk('strong','plin-ref-saldo-valor','S/ —'),mk('span','plin-ref-saldo-label','Saldo disponible'));
    const eye=mk('button','plin-ref-saldo-ojo');eye.type='button';eye.innerHTML=iconEyeSlash;
    eye.setAttribute('aria-label','Ocultar saldo');
    eye.addEventListener('click',()=>{
      card.dataset.saldoOculto=card.dataset.saldoOculto==='1'?'0':'1';
      actualizarSaldo(raiz);
    });
    card.append(detalle,eye);
    const heading=mk('h2','plin-ref-contactos-titulo','Tus contactos');
    const list=mk('div','plin-ref-lista');list.setAttribute('role','list');
    raiz.append(qr,card,heading,list);
    actualizarFilas(raiz);actualizarSaldo(raiz);
  }
  function comprobar(){
    const raiz=document.querySelector('.plin-contactos-pantalla');
    const theme=document.querySelector('meta[name="theme-color"]');
    if(theme){
      const color=/Android/i.test(navigator.userAgent||'')?'#05BF4F':(raiz?'#00c84f':'#FFFFFF');
      if(theme.content!==color)theme.content=color;
    }
    if(!raiz){pasarNombreDemo();return;}
    instalar(raiz);
    actualizarFilas(raiz);
    actualizarSaldo(raiz);
    pasarNombreDemo();
  }
  function programar(){
    if(programado)return;programado=true;
    requestAnimationFrame(()=>{programado=false;comprobar();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',programar,{once:true});
  else programar();
  new MutationObserver(programar).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  document.addEventListener('input',e=>{
    if(!e.target?.matches?.('.plin-contactos-buscador input'))return;
    if(seleccionDemo && e.target.value!==seleccionDemo.numero)seleccionDemo=null;
    programar();
  },true);
  // Refrescar el saldo al volver a esta pestaña o cambiar de cuenta.
  window.addEventListener('storage',programar);
  window.addEventListener('pageshow',programar);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)programar();});
})();

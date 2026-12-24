(function(){
  let queued=false;
  const ua=navigator.userAgent||'';
  const isiOS=/iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);

  function mantenerCampoVisible(root,height){
    const campo=document.activeElement;
    if(!campo || !root.contains(campo) || !campo.matches?.('input,textarea,select')) return;
    const limiteSuperior=12;
    const limiteInferior=Math.max(limiteSuperior,height-16);
    const rect=campo.getBoundingClientRect();
    let siguiente=root.scrollTop;
    if(rect.bottom>limiteInferior) siguiente+=rect.bottom-limiteInferior;
    else if(rect.top<limiteSuperior) siguiente-=limiteSuperior-rect.top;
    const maximo=Math.max(0,root.scrollHeight-root.clientHeight);
    siguiente=Math.max(0,Math.min(maximo,siguiente));
    if(Math.abs(root.scrollTop-siguiente)>1) root.scrollTop=siguiente;
  }

  function update(){
    queued=false;
    const viewport=window.visualViewport;
    const height=Math.round(viewport ? viewport.height : window.innerHeight);
    const top=Math.round(viewport ? viewport.offsetTop : 0);
    const permitirScrollPagoIOS=isiOS &&
      document.documentElement.classList.contains('ibk-ios-plin-pago-scroll');
    document.querySelectorAll('.bienvenida-box.plin-pago-activo, .bienvenida-box.plin-contactos-activo').forEach(root=>{
      const set=(key,value)=>{if(root.style.getPropertyValue(key)!==value)root.style.setProperty(key,value);};
      if(root.classList.contains('plin-contactos-activo')){
        // Conservar el tamaño tomado ANTES de abrir el teclado: ni los vh
        // dinámicos ni los desplazamientos de Chrome alteran los controles.
        const input=root.querySelector('.plin-contactos-buscador input');
        const focus=input && document.activeElement===input;
        const base=root.style.getPropertyValue('--plin-contactos-base-vh');
        const width=Math.round(viewport ? viewport.width : window.innerWidth);
        const priorWidth=Number(root.dataset.plinBaseWidth||0);
        if(!base || (!focus && priorWidth && Math.abs(priorWidth-width)>40)){
          set('--plin-contactos-base-vh',(Math.round(window.innerHeight)/100)+'px');
          root.dataset.plinBaseWidth=String(width);
        }
        // El teclado modifica el alto disponible, pero el desplazamiento
        // vertical del navegador NO debe mover el encabezado ni la búsqueda.
        set('--plin-visible-top','0px');
        const prev=parseInt(root.style.getPropertyValue('--plin-visible-height'),10);
        if(!Number.isFinite(prev) || Math.abs(height-prev)>=8){
          set('--plin-visible-height',height+'px');
        }
        return;
      }
      // Guarda una altura de diseño estable, obtenida antes de abrir el teclado.
      // Cuando aparece el teclado mostramos una región desplazable de esa misma
      // pantalla, en lugar de comprimir o superponer sus bloques.
      const pagoFocus = root.querySelector('.plin-receptor-original input#nombre:focus, input#nombre:focus, .plin-monto-original input:focus, .plin-pago-mensaje:focus');
      const pagoWidth = Math.round(viewport ? viewport.width : window.innerWidth);
      const pagoPriorWidth = Number(root.dataset.plinPagoBaseWidth || 0);
      const pagoBase = root.style.getPropertyValue('--plin-pago-base-vh');
      const orientacionCambio = !pagoFocus && pagoPriorWidth && Math.abs(pagoPriorWidth - pagoWidth) > 40;
      if(!pagoBase || orientacionCambio){
        const alturaBase = Math.max(Math.round(window.innerHeight), height);
        set('--plin-pago-base-vh',(alturaBase/100)+'px');
        set('--plin-pago-base-height',alturaBase+'px');
        root.dataset.plinPagoBaseWidth = String(pagoWidth);
        root.dataset.plinPagoBaseHeight = String(alturaBase);
      }
      const alturaOriginal = Number(root.dataset.plinPagoBaseHeight || window.innerHeight);
      const tecladoVisible = !!pagoFocus && alturaOriginal - height > 100;
      set('--plin-visible-height',height+'px');
      set('--plin-visible-top',tecladoVisible ? '0px' : top+'px');
      root.classList.toggle('plin-pago-teclado-abierto',tecladoVisible);
      // No activar el modo compacto por una apertura del teclado.
      root.classList.toggle('plin-viewport-compact', !tecladoVisible && height<500 && alturaOriginal-height<70);
      if(tecladoVisible){
        // En iPhone no enviar toda la pantalla al final: al tocar el monto
        // eso escondía el encabezado y dejaba visible solo la parte inferior.
        // Se desplaza únicamente lo necesario para mantener el campo activo
        // encima del teclado. Android conserva el comportamiento anterior.
        if(isiOS) mantenerCampoVisible(root,height);
        else {
          const maximo = Math.max(0, root.scrollHeight-root.clientHeight);
          if(Math.abs(root.scrollTop-maximo)>1) root.scrollTop=maximo;
        }
      }else if(root.scrollTop>0 && !permitirScrollPagoIOS){
        // En iPhone Plin tiene un espacio inferior real para deslizar hasta
        // el saldo. No devolverlo a cero en cada evento de viewport: eso
        // producía el rebote/calambre al intentar desplazarlo.
        root.scrollTop=0;
      }
    });
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
  function scheduleScroll(){
    // Chrome dispara scroll incluso al reacomodar el teclado o al intentar
    // arrastrar una página fija. «Enviar a» no debe seguir esos eventos.
    if(document.querySelector('.bienvenida-box.plin-pago-activo')) schedule();
  }
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('orientationchange',schedule,{passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',schedule,{passive:true});
    window.visualViewport.addEventListener('scroll',scheduleScroll,{passive:true});
  }
  new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  schedule();
})();

/* Rediseño exclusivo de pasoActual === 2 del Plin local.
   Los campos Angular originales conservan sus eventos, validación y rutas. */
(function () {
  'use strict';
  const prefijo = 'plin-pago-';
  const metodoRecibo = 'ibk-plin-metodo-recibo-demo';
  let busquedaProgramada = false;

  function crear(clase, html) {
    const elemento = document.createElement('div');
    elemento.className = clase;
    elemento.dataset.plinAdded = '1';
    elemento.innerHTML = html;
    return elemento;
  }

  function guardarFavorito(nombre, detalle, destino) {
    const numero = String(detalle || '').replace(/\D/g, '').slice(0, 9);
    if (numero.length !== 9) return;
    try {
      const guardados = JSON.parse(localStorage.getItem('favoritos') || '[]');
      const favoritos = Array.isArray(guardados) ? guardados : [];
      if (favoritos.some((item) => String(item.numero || '').replace(/\D/g, '') === numero)) return;
      favoritos.push({
        alias: String(nombre || 'Contacto').trim() || 'Contacto',
        tipo: 3,
        destino: destino || 'Plin',
        nombre: String(nombre || '').trim(),
        numero
      });
      localStorage.setItem('favoritos', JSON.stringify(favoritos));
    } catch (_) {
      // Nunca bloquear el botón original si el almacenamiento está deshabilitado.
    }
  }

  function ponerSaldo(caja, visible) {
    const etiqueta = caja.querySelector('[data-plin-saldo-valor]');
    if (!etiqueta) return;
    let texto = 'S/ —';
    try {
      const crudo = localStorage.getItem('saldo');
      if (crudo !== null && String(crudo).trim()) {
        const limpio = String(crudo).replace(/[^\d,.-]/g, '');
        const normalizado = limpio.includes('.') ? limpio.replace(/,/g, '') : limpio.replace(',', '.');
        const numero = Number(normalizado);
        if (Number.isFinite(numero)) texto = 'S/ ' + numero.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
      }
    } catch (_) {}
    etiqueta.textContent = visible ? texto : 'S/ ••••••';
  }

  function instalar(paso, nombreInput, montoInput) {
    if (paso.dataset.plinPayMounted === '1') return;

    // Estos nodos pertenecen a Angular. No reemplazamos inputs ni botones.
    const hijos = Array.from(paso.children);
    const receptor = hijos[0];
    const tituloMonto = hijos[1];
    const cajaMonto = montoInput.parentElement;
    const avisoMaximo = hijos[3];
    const tituloDestino = hijos[4];
    const destinoControl = hijos[5];
    const botonNativo = hijos.find((h) => h.matches && h.matches('button.siguiente'));
    if (!receptor || !destinoControl || !botonNativo || !cajaMonto || !receptor.contains(nombreInput)) return;

    paso.dataset.plinPayMounted = '1';
    paso.classList.add(prefijo + 'paso');
    const pantalla = paso.closest('.bienvenida-box');
    pantalla?.classList.add(prefijo + 'activo');
    paso.previousElementSibling?.classList.add('plin-progreso-original');
    receptor.classList.add('plin-receptor-original');
    if (!receptor.querySelector('.plin-receptor-avatar')) {
      const avatar = document.createElement('span');
      avatar.className = 'plin-receptor-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = '<img src="assets/plin/contacto-persona.svg" alt="">';
      receptor.insertBefore(avatar, receptor.firstChild);
    }
    tituloMonto?.classList.add('plin-titulo-original');
    cajaMonto.classList.add('plin-monto-original');
    avisoMaximo?.classList.add('plin-maximo-original');
    tituloDestino?.classList.add('plin-destino-titulo-original');
    destinoControl.classList.add('plin-destino-original');
    destinoControl.setAttribute('role', 'button');
    destinoControl.setAttribute('tabindex', '0');
    destinoControl.setAttribute('aria-label', 'Seleccionar banco de destino');
    // No sustituir la acción Angular destinos(): este controlador solo quita
    // el foco del campo para que el selector nativo quede visible.
    destinoControl.addEventListener('click', () => {
      const activo = document.activeElement;
      if (activo && activo !== destinoControl &&
          activo.matches?.('input,textarea')) activo.blur();
    });
    destinoControl.addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter' || evento.key === ' ') {
        evento.preventDefault();
        destinoControl.click();
      }
    });
    botonNativo.classList.add('plin-boton-original');
    botonNativo.textContent = 'Plinear';
    montoInput.placeholder = '0';
    const centrarMonto = () => {
      const longitud = Math.max(1, Math.min(11, String(montoInput.value || montoInput.placeholder || '0').length));
      montoInput.style.setProperty('--plin-ancho-monto', (longitud + .3) + 'ch');
    };
    montoInput.addEventListener('input', centrarMonto);
    centrarMonto();

    for (const hijo of hijos.slice(6)) {
      if (hijo === botonNativo) continue;
      if (hijo.tagName === 'SPAN') hijo.classList.add('plin-ayuda-original');
      else hijo.classList.add('plin-destino-extra-original');
    }

    const cabecera = crear('plin-pago-cabecera',
      '<button type="button" class="plin-pago-atras" aria-label="Volver">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>' +
      '</button><span data-plin-titulo>Paga con Plin</span>');
    cabecera.querySelector('button').addEventListener('click', () => window.history.back());
    paso.appendChild(cabecera);

    const tarjetas = crear('plin-pago-tarjetas',
      '<button type="button" aria-pressed="true">Cuenta afiliada</button>' +
      '<button type="button" aria-pressed="false">Tarjeta de crédito</button>');
    const pestañas = tarjetas.querySelectorAll('button');
    paso.dataset.plinCardType = 'account';
    pestañas.forEach((pestaña, indice) => {
      pestaña.addEventListener('click', () => {
        pestañas.forEach((opcion, j) => opcion.setAttribute('aria-pressed', String(j === indice)));
        paso.dataset.plinCardType = indice === 1 ? 'credit' : 'account';
      });
    });
    paso.appendChild(tarjetas);

    // La pantalla de confirmación es una ruta diferente. Guardamos solo el
    // método visual elegido para darle el diseño correcto a su constancia.
    botonNativo.addEventListener('click', () => {
      try {
        const importe = Number(montoInput.value);
        if (!Number.isFinite(importe) || importe <= 0) return;
        if (paso.dataset.plinCardType !== 'credit') {
          sessionStorage.removeItem(metodoRecibo);
          return;
        }
        const numero = String(receptor.querySelector('.dato')?.textContent || '').replace(/\D/g, '').slice(0, 9);
        sessionStorage.setItem(metodoRecibo, JSON.stringify({
          tipo: 'credit', monto: importe, numero, registrado: Date.now()
        }));
      } catch (_) {}
    }, {capture: true});

    const nota = document.createElement('textarea');
    nota.dataset.plinAdded = '1';
    nota.className = 'plin-pago-mensaje';
    nota.rows = 1;
    nota.maxLength = 140;
    nota.placeholder = 'Agrega un mensaje (opcional)';
    nota.setAttribute('aria-label', 'Mensaje opcional');
    nota.addEventListener('input', () => { window.__IBK_PLIN_PAYMENT_NOTE = nota.value; });
    window.__IBK_PLIN_PAYMENT_NOTE = '';
    paso.appendChild(nota);

    const favorito = crear('plin-pago-favorito',
      '<div><strong>Guardar como favorito</strong><small data-plin-nombre-fav></small></div>' +
      '<button type="button" role="switch" aria-checked="false" aria-label="Guardar como favorito" class="plin-pago-switch"><span></span></button>');
    const interruptor = favorito.querySelector('.plin-pago-switch');
    interruptor.addEventListener('click', () => {
      interruptor.setAttribute('aria-checked', String(interruptor.getAttribute('aria-checked') !== 'true'));
    });
    paso.appendChild(favorito);

    const saldo = crear('plin-pago-saldo',
      '<span class="plin-pago-saldo-icono" aria-hidden="true"><img src="assets/plin/ibk-v6-chanchito-rosado.svg" alt=""></span>' +
      '<div class="plin-pago-saldo-detalle"><span>Saldo disponible</span><strong data-plin-saldo-valor>—</strong></div>' +
      '<button type="button" class="plin-pago-saldo-ojo" aria-label="Ocultar saldo"><img src="assets/plin/ibk-v6-ojo-cerrado.svg" alt=""></button>');
    let visible = true;
    ponerSaldo(saldo, visible);
    saldo.querySelector('button').addEventListener('click', (evento) => {
      visible = !visible;
      ponerSaldo(saldo, visible);
      evento.currentTarget.setAttribute('aria-label', visible ? 'Ocultar saldo' : 'Mostrar saldo');
      evento.currentTarget.querySelector('img').src = visible
        ? 'assets/plin/ibk-v6-ojo-cerrado.svg'
        : 'assets/plin/ibk-v6-ojo-abierto.svg';
    });
    paso.appendChild(saldo);

    const actualizarIconoSaldo = () => {
      const imagen = saldo.querySelector('.plin-pago-saldo-icono img');
      if (!imagen) return;
      imagen.src = paso.dataset.plinCardType === 'credit'
        ? 'assets/plin/ibk-v6-tarjeta-verde.svg'
        : 'assets/plin/ibk-v6-chanchito-rosado.svg';
    };
    tarjetas.querySelectorAll('button').forEach((pestaña) => {
      pestaña.addEventListener('click', actualizarIconoSaldo);
    });

    const actualizarTextos = () => {
      const titulo = cabecera.querySelector('[data-plin-titulo]');
      if (titulo && titulo.textContent !== 'Paga con Plin') titulo.textContent = 'Paga con Plin';
      const nombre = favorito.querySelector('[data-plin-nombre-fav]');
      if (nombre && nombre.textContent !== nombreInput.value) nombre.textContent = nombreInput.value;
    };
    nombreInput.addEventListener('input', actualizarTextos);
    actualizarTextos();
    paso.__plinRefreshTextos = actualizarTextos;

    botonNativo.addEventListener('click', () => {
      window.__IBK_PLIN_PAYMENT_NOTE = nota.value;
      if (interruptor.getAttribute('aria-checked') === 'true') {
        const detalle = receptor.querySelector('.dato')?.textContent || '';
        const destino = destinoControl.querySelector('span')?.textContent?.trim() || 'Plin';
        guardarFavorito(nombreInput.value, detalle, destino);
      }
    });
  }

  function comprobar() {
    const campoNombre = document.querySelector('.bienvenida-box .mt-3 input#nombre');
    const paso = campoNombre?.closest('.mt-3');
    const campoMonto = paso?.querySelector('input[type=number]');
    if (!paso || !campoMonto) return;
    if (paso.dataset.plinPayMounted === '1') {
      // Angular puede agregar otro destino o una ayuda tras el primer render.
      const boton = paso.querySelector('button.siguiente');
      for (const hijo of Array.from(paso.children)) {
        if (hijo.dataset.plinAdded || hijo === boton || hijo.classList.contains('plin-receptor-original') ||
            hijo.classList.contains('plin-monto-original') || hijo.classList.contains('plin-destino-original') ||
            hijo.classList.contains('plin-titulo-original') || hijo.classList.contains('plin-maximo-original') ||
            hijo.classList.contains('plin-destino-titulo-original')) continue;
        hijo.classList.add(hijo.tagName === 'SPAN' ? 'plin-ayuda-original' : 'plin-destino-extra-original');
      }
      paso.__plinRefreshTextos?.();
    } else instalar(paso, campoNombre, campoMonto);
  }

  function programar() {
    if (busquedaProgramada) return;
    busquedaProgramada = true;
    requestAnimationFrame(() => {
      busquedaProgramada = false;
      comprobar();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', programar, {once: true});
  else programar();
  new MutationObserver(programar).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
})();

/* Vista «Enviar a»: muestra los contactos ya guardados por el componente Plin.
   Se conservan los elementos Angular y sus clics originales para elegir un contacto. */
(function () {
  'use strict';
  let pendiente = false;

  function normalizar(valor) {
    return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-PE');
  }

  function normalizarNumero(valor) {
    let digitos = String(valor || '').replace(/\D/g, '');
    // A veces iOS devuelve el número con el prefijo de Perú después de
    // volver a abrir la búsqueda. La vista siempre trabaja con 9 dígitos.
    if (digitos.length > 9 && digitos.startsWith('51')) digitos = digitos.slice(2);
    return digitos.slice(0, 9);
  }

  function sincronizarNumero(inputNativo, nuevoValor) {
    if (inputNativo.value === nuevoValor) return;
    inputNativo.value = nuevoValor;
    inputNativo.dispatchEvent(new Event('input', {bubbles: true}));
  }

  function actualizarLista(raiz) {
    const lista = raiz.querySelector('.plin-contactos-lista');
    if (!lista) return;
    const buscador = raiz.querySelector('.plin-contactos-buscador input');
    if (!buscador) return;

    const busqueda = normalizar(buscador.value.trim());
    const digitosBuscados = busqueda.replace(/\D/g, '');
    const filas = Array.from(lista.querySelectorAll('.contacto-lista-item'));
    const visibles = filas.filter((fila) => {
      const nombre = normalizar(fila.querySelector('span')?.textContent || '');
      const numero = normalizar(fila.querySelectorAll('span')[1]?.textContent || '');
      return !busqueda || nombre.includes(busqueda) ||
        (digitosBuscados.length > 0 && numero.replace(/\D/g, '').includes(digitosBuscados));
    });

    const ordenadas = visibles.slice().sort((a, b) =>
      normalizar(a.querySelector('span')?.textContent).localeCompare(
        normalizar(b.querySelector('span')?.textContent), 'es', {sensitivity: 'base'}));
    const grupos = new Map();
    ordenadas.forEach((fila, indice) => {
      const nombre = normalizar(fila.querySelector('span')?.textContent).trim();
      const inicial = nombre.charAt(0).toUpperCase() || '#';
      if (!grupos.has(inicial)) grupos.set(inicial, indice * 2);
      fila.style.order = String(indice * 2 + 1);
    });

    for (const fila of filas) {
      fila.hidden = !visibles.includes(fila);
    }
    const letrasAnteriores = Array.from(lista.querySelectorAll('.plin-contactos-letra'));
    for (const letra of letrasAnteriores) {
      const posicion = grupos.get(letra.dataset.letra);
      letra.hidden = posicion === undefined;
      if (posicion !== undefined) letra.style.order = String(posicion);
    }
    for (const [inicial, posicion] of grupos) {
      if (letrasAnteriores.some((letra) => letra.dataset.letra === inicial)) continue;
      const letra = document.createElement('div');
      letra.className = 'plin-contactos-letra';
      letra.dataset.letra = inicial;
      letra.textContent = inicial;
      letra.style.order = String(posicion);
      lista.appendChild(letra);
    }

    let vacio = lista.querySelector('.plin-contactos-vacio');
    if (!vacio) {
      vacio = document.createElement('div');
      vacio.className = 'plin-contactos-vacio';
      vacio.textContent = 'No hay contactos para mostrar';
      vacio.style.order = '999999';
      lista.appendChild(vacio);
    }
    vacio.hidden = visibles.length > 0;
  }

  function prepararLista(raiz) {
    const listaHost = Array.from(raiz.children).find((hijo) => hijo.classList.contains('tus-contactos-lista'));
    const listaNativa = listaHost?.querySelector('.tus-contactos-lista');
    if (!listaHost || !listaNativa) return;
    listaHost.classList.add('plin-contactos-lista-host');
    listaNativa.classList.add('plin-contactos-lista');
    actualizarLista(raiz);
  }

  function quitarBotonBuscarNativo(raiz) {
    const boton = Array.from(raiz.children).find((elemento) =>
      elemento.matches?.('button.aceptar.tobo'));
    if (boton) {
      raiz.__plinContinuarNativo = boton;
      boton.remove();
    }
    return raiz.__plinContinuarNativo || null;
  }

  function montar() {
    const campoNativo = document.querySelector('input[placeholder="Ingresar celular o buscar contacto"]');
    const raiz = campoNativo?.closest('.fade-in');
    if (!raiz) {
      document.querySelectorAll('.bienvenida-box.plin-contactos-activo').forEach((elemento) =>
        elemento.classList.remove('plin-contactos-activo'));
      return;
    }
    quitarBotonBuscarNativo(raiz);
    if (raiz.dataset.plinContactosMontado === '1') {
      prepararLista(raiz);
      // Angular puede conservar la búsqueda anterior al volver a esta ruta.
      // Recalcular aquí evita que el mismo número quede mostrando la lista.
      raiz.__plinReevaluarNumero?.();
      return;
    }
    const pantalla = raiz.closest('.bienvenida-box');
    if (!pantalla) return;
    const cabeceraOriginal = raiz.firstElementChild;
    const atrasNativo = cabeceraOriginal?.querySelector('img');

    raiz.dataset.plinContactosMontado = '1';
    raiz.classList.add('plin-contactos-pantalla');
    pantalla.classList.add('plin-contactos-activo');

    const cabecera = document.createElement('header');
    cabecera.className = 'plin-contactos-cabecera';
    cabecera.innerHTML = '<strong>Enviar a</strong><button type="button" aria-label="Cerrar búsqueda">×</button>';
    cabecera.querySelector('button').addEventListener('click', () => atrasNativo?.click());
    raiz.appendChild(cabecera);

    const barra = document.createElement('label');
    barra.className = 'plin-contactos-buscador';
    barra.innerHTML = '<span class="plin-contactos-lupa"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg></span>' +
      '<button type="button" class="plin-contactos-numero-volver" aria-label="Volver a contactos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 4-8 8 8 8"/></svg></button>' +
      '<input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="9" autocomplete="off" aria-label="Ingresar celular" placeholder="Ingresa número de celular">' +
      '<button type="button" class="plin-contactos-numero-limpiar" aria-label="Borrar número">×</button>';
    const campoVisible = barra.querySelector('input');
    const numeroValor = () => normalizarNumero(campoVisible.value);
    const numeroCoincideConContactos = (numero) => {
      // La lista nativa también contiene destinatarios recientes. Si se usa
      // para validar, el número recién buscado puede quedar registrado como
      // "contacto" y al repetirlo nunca aparece la vista de número nuevo.
      // La lista de referencia es la única fuente de contactos guardados.
      const referencia = Array.from(raiz.querySelectorAll('.plin-ref-item[data-numero]'))
        .map((fila) => String(fila.dataset.numero || '').replace(/\D/g, ''));
      if (!numero || !referencia.length) return false;
      // Con 9 dígitos se debe comparar el número completo. startsWith() aquí
      // era la causa de que una búsqueda repetida pudiera quedarse en la lista.
      if (numero.length === 9) return referencia.some((guardado) => guardado === numero);
      return referencia.some((guardado) => guardado.startsWith(numero));
    };
    const actualizarNuevoNumero = () => {
      const numero = numeroValor();
      const esBusquedaNumerica = numero.length > 0 && numero.length <= 9 &&
        /^[+\d\s-]+$/.test(campoVisible.value.trim());
      const listo = esBusquedaNumerica && !numeroCoincideConContactos(numero);
      raiz.classList.toggle('plin-contactos-numero-listo', listo);
      const valor = raiz.querySelector('.plin-contactos-nuevo-valor');
      if (valor) valor.textContent = numero.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
      return listo;
    };
    raiz.__plinReevaluarNumero = () => {
      const valorAntes = campoVisible.value;
      const listo = actualizarNuevoNumero();
      // Si el componente original acaba de reconstruir sus filas, vuelve a
      // aplicar la decisión en el siguiente ciclo sin cambiar lo que escribió
      // el usuario.
      requestAnimationFrame(() => {
        if (campoVisible.value === valorAntes) actualizarNuevoNumero();
      });
      return listo;
    };
    const limpiarNumero = () => {
      campoVisible.value = '';
      sincronizarNumero(campoNativo, '');
      actualizarNuevoNumero();
      actualizarLista(raiz);
      campoVisible.focus({preventScroll:true});
    };
    barra.querySelector('.plin-contactos-numero-volver').addEventListener('click', (evento) => {
      evento.preventDefault();
      limpiarNumero();
    });
    barra.querySelector('.plin-contactos-numero-limpiar').addEventListener('click', (evento) => {
      evento.preventDefault();
      limpiarNumero();
    });
    campoVisible.addEventListener('beforeinput', (evento) => {
      if (evento.inputType === 'insertText' && evento.data && /\D/.test(evento.data)) {
        evento.preventDefault();
      }
    });
    campoVisible.addEventListener('paste', (evento) => {
      let digitos = String(evento.clipboardData?.getData('text') || '').replace(/\D/g, '');
      if (digitos.length > 9 && digitos.startsWith('51')) digitos = digitos.slice(2);
      campoVisible.value = digitos.slice(0, 9);
      evento.preventDefault();
      campoVisible.dispatchEvent(new Event('input', {bubbles:true}));
    });
    campoVisible.value = campoNativo.value || '';
    campoVisible.addEventListener('focus', () => {
      // Al repetir exactamente el número, el navegador puede enfocar el
      // campo sin emitir input. El foco también debe revalidar la pantalla.
      raiz.__plinReevaluarNumero?.();
      actualizarLista(raiz);
    });
    campoVisible.addEventListener('input', () => {
      let digitos = String(campoVisible.value || '').replace(/\D/g, '');
      if (digitos.length > 9 && digitos.startsWith('51')) digitos = digitos.slice(2);
      digitos = digitos.slice(0, 9);
      if (campoVisible.value !== digitos) campoVisible.value = digitos;
      // Conservar la lista mientras se filtra por nombre o teléfono parcial.
      // Cambiar inmediatamente a la vista de número nuevo cuando los dígitos
      // ya no coincidan con el inicio de ningún contacto.
      sincronizarNumero(campoNativo, '');
      raiz.__plinReevaluarNumero?.();
      actualizarLista(raiz);
    });
    const filaContinuarNativa = () => {
      const bloque = Array.from(raiz.children).find((elemento) => {
        if (elemento === nuevoNumero) return false;
        return String(elemento.textContent || '').trim().startsWith('Nuevo numero de celular');
      });
      return bloque?.querySelector(':scope > div') || null;
    };
    const activarContinuacionNativa = (intento = 0) => {
      const filaNativa = filaContinuarNativa();
      if (filaNativa) {
        filaNativa.click();
        return;
      }
      if (intento < 12) {
        requestAnimationFrame(() => activarContinuacionNativa(intento + 1));
        return;
      }
      // Respaldo del mismo componente: se usa solamente si Angular tarda en
      // reconstruir su fila nativa. No se crea una navegación paralela.
      raiz.__plinContinuarNativo?.click();
    };
    const continuarNumero = () => {
      const numero = numeroValor();
      if (!/^\d{9}$/.test(numero)) return;
      if (raiz.dataset.plinContinuando === '1') return;
      raiz.dataset.plinContinuando = '1';
      sincronizarNumero(campoNativo, numero);
      // Angular primero debe recibir el valor y crear su fila original de
      // continuación. Dos ciclos visuales bastan y el usuario toca una sola vez.
      requestAnimationFrame(() => requestAnimationFrame(() => activarContinuacionNativa()));
      setTimeout(() => { delete raiz.dataset.plinContinuando; }, 8000);
    };
    campoVisible.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Enter' || !actualizarNuevoNumero()) return;
      evento.preventDefault();
      continuarNumero();
    });
    raiz.appendChild(barra);

    const nuevoNumero = document.createElement('section');
    nuevoNumero.className = 'plin-contactos-nuevo-numero';
    nuevoNumero.innerHTML = '<h2>Plinear a nuevo número de celular</h2>' +
      '<button type="button" class="plin-contactos-nuevo-fila"><span><strong class="plin-contactos-nuevo-valor"></strong><small>No necesitas guardarlo en tus contactos.</small></span><svg viewBox="0 0 12 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m2 2 7 7.5L2 17"/></svg></button>';
    nuevoNumero.querySelector('.plin-contactos-nuevo-fila').addEventListener('click', continuarNumero);
    raiz.appendChild(nuevoNumero);
    actualizarNuevoNumero();

    prepararLista(raiz);
  }

  function comprobar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      montar();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comprobar, {once: true});
  else comprobar();
  new MutationObserver(comprobar).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
})();

/* Diseño de «Más opciones» inspirado en la referencia móvil.
   Los accesos reutilizan los elementos Angular originales y sus eventos. */
(function () {
  'use strict';
  let pendiente = false;

  const normalizar = (valor) => String(valor || '').toLocaleLowerCase('es-PE').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  function icono(ruta, alternativa) {
    const img = document.createElement('img');
    img.src = 'assets/' + ruta;
    img.alt = alternativa || '';
    img.loading = 'lazy';
    return img;
  }

  function flecha() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'm9 5 7 7-7 7');
    svg.appendChild(path);
    return svg;
  }

  function botonAcceso(titulo, rutaIcono, elementoOriginal) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'ibk-opciones-acceso';
    const cuadro = document.createElement('span');
    cuadro.className = 'ibk-opciones-acceso-cuadro';
    cuadro.appendChild(icono(rutaIcono));
    boton.appendChild(cuadro);
    const texto = document.createElement('span');
    texto.textContent = titulo;
    boton.appendChild(texto);
    if (elementoOriginal) boton.addEventListener('click', () => elementoOriginal.click());
    else { boton.disabled = true; boton.title = 'No disponible en esta versión'; }
    return boton;
  }

  function fila(titulo, rutaIcono, elementoOriginal, subtitulo) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'ibk-opciones-fila';
    boton.appendChild(icono(rutaIcono));
    const textos = document.createElement('span');
    textos.className = 'ibk-opciones-fila-textos';
    const etiqueta = document.createElement('strong');
    etiqueta.textContent = titulo;
    textos.appendChild(etiqueta);
    if (subtitulo) {
      const ayuda = document.createElement('small');
      ayuda.textContent = subtitulo;
      textos.appendChild(ayuda);
    }
    boton.appendChild(textos);
    boton.appendChild(flecha());
    if (elementoOriginal) boton.addEventListener('click', () => elementoOriginal.click());
    else {
      boton.disabled = true;
      boton.title = 'No disponible en esta versión';
    }
    return boton;
  }

  function bloque(titulo, filas) {
    const seccion = document.createElement('section');
    seccion.className = 'ibk-opciones-bloque';
    const encabezado = document.createElement('h2');
    encabezado.textContent = titulo;
    seccion.appendChild(encabezado);
    filas.forEach((elemento) => seccion.appendChild(elemento));
    return seccion;
  }

  function instalar() {
    const raiz = document.querySelector('app-opciones .opciones-page');
    if (!raiz || raiz.dataset.ibkOpcionesMontado === '1') return;
    const originales = Array.from(raiz.querySelectorAll('.menu-section .menu-item'));
    const directos = Array.from(raiz.querySelectorAll('.directos-grid .directo-item'));
    const botonSalir = raiz.querySelector('.logout-btn');
    const footer = raiz.querySelector('app-footer .footer');
    if (originales.length < 7 || directos.length < 3 || !botonSalir || !footer) return;

    const menu = (texto) => originales.find((el) => normalizar(el.querySelector('.menu-title')?.textContent) === normalizar(texto));
    const directo = (texto) => directos.find((el) => normalizar(el.querySelector('span')?.textContent) === normalizar(texto));
    const linksFooter = footer.querySelectorAll(':scope > div');

    const shell = document.createElement('div');
    shell.className = 'ibk-opciones-v9';
    const header = document.createElement('header');
    header.className = 'ibk-opciones-cabecera';
    const volver = document.createElement('button');
    volver.className = 'ibk-opciones-volver';
    volver.type = 'button';
    volver.setAttribute('aria-label', 'Volver al inicio');
    volver.textContent = '‹';
    volver.addEventListener('click', () => linksFooter[0]?.click());
    header.appendChild(volver);
    const titulo = document.createElement('h1');
    titulo.textContent = 'Más opciones';
    header.appendChild(titulo);
    shell.appendChild(header);

    const contenido = document.createElement('main');
    contenido.className = 'ibk-opciones-contenido';
    const accesos = document.createElement('div');
    accesos.className = 'ibk-opciones-accesos';
    accesos.appendChild(botonAcceso('Editar mis datos', 'mi-perfil-icon.svg', menu('Mi perfil')));
    accesos.appendChild(botonAcceso('Bloquear tarjeta', 'bloquear-mi-tarjeta-icon.svg', directo('Bloquear mi tarjeta')));
    accesos.appendChild(botonAcceso('Me voy de viaje', 'me-voy-de-viaje-icon.svg', directo('Me voy de viaje')));
    accesos.appendChild(botonAcceso('Chatear con Avi', 'avi-chat-icon.svg', directo('Chatear con Avi')));
    contenido.appendChild(accesos);

    contenido.appendChild(bloque('Configuración', [
      fila('Seguridad', 'mis-seguros-icon.svg', menu('Seguridad'), 'Nuevas funcionalidades'),
      fila('Mis tarjetas', 'configurar-mis-tarjetas-icon.svg', menu('Configurar mis tarjetas')),
      fila('Operaciones', 'operaciones-icon.svg', linksFooter[1]),
      fila('Plin', 'configurar-plin-icon.svg', menu('Configurar Plin'))
    ]));

    contenido.appendChild(bloque('Preferencias', [
      fila('Notificaciones', 'notificaciones-cuenta-icon.svg', null),
      fila('Configurar mi App', 'configurar-mi-app-icon.svg', menu('Configurar mi App')),
      fila('Mi QR', 'mi-qr-icon.svg', raiz.querySelector('.qr-btn'))
    ]));

    contenido.appendChild(bloque('Ayuda', [
      fila('Centro de ayuda', 'centro-de-ayuda-icon.svg', menu('Centro de ayuda')),
      fila('Libro de Reclamaciones', 'centro-de-ayuda-icon.svg', null),
      fila('Ubicar cajero más cercano', 'ubicar-un-cajero-icon.svg', menu('Ubicar cajero mas cercano'))
    ]));

    const version = document.createElement('small');
    version.className = 'ibk-opciones-version';
    version.textContent = raiz.querySelector('.version-text')?.textContent || '';
    contenido.appendChild(version);

    const salir = document.createElement('button');
    salir.type = 'button';
    salir.className = 'ibk-opciones-salir';
    salir.appendChild(icono('cerrar-sesion-icon.svg'));
    const textoSalir = document.createElement('span');
    textoSalir.textContent = 'Cerrar sesión';
    salir.appendChild(textoSalir);
    salir.addEventListener('click', () => botonSalir.click());
    contenido.appendChild(salir);
    shell.appendChild(contenido);

    raiz.dataset.ibkOpcionesMontado = '1';
    raiz.classList.add('ibk-opciones-activo');
    raiz.appendChild(shell);
  }

  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      instalar();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', programar, {once: true});
  else programar();
  new MutationObserver(programar).observe(document.documentElement, {childList: true, subtree: true});
})();

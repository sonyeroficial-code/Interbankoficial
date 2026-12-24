/* Presentación visual de prueba, independiente del código Angular original. */
(function () {
  'use strict';

  const HOSTS = 'app-constancia, app-transf-editado';
  const LOGO = './assets/plin/plin-logo-externo.svg';
  const SHARE_LOGO_SRC = './assets/shared/interbank-logo.svg';
  // Precarga opcional: si no existe, el PNG sigue generándose sin demora.
  try {
    window.__plinExportLogoV6 = new Image();
    window.__plinExportLogoV6.src = SHARE_LOGO_SRC;
  } catch (_) {}
  const PAYMENT_METHOD_KEY = 'ibk-plin-metodo-recibo-demo';

  function make(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function text(node) {
    return (node && node.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function getSections(receipt) {
    const sections = {};
    const rows = receipt.querySelectorAll('.contenedor > div');
    rows.forEach(function (row) {
      const spans = Array.from(row.querySelectorAll('span')).map(text).filter(Boolean);
      if (!spans.length) return;
      const key = spans[0].replace(/:$/, '').toLocaleLowerCase('es');
      sections[key] = spans.slice(1);
    });
    return sections;
  }

  function getAccount() {
    try {
      const accounts = JSON.parse(localStorage.getItem('mis_cuentas') || '[]');
      const index = Number(localStorage.getItem('cuenta_activa') || 0);
      const active = Array.isArray(accounts) ? (accounts[index] || accounts[0]) : null;
      return String(active && (active.nombre || active.name) || localStorage.getItem('cargo') || '').trim();
    } catch (_) {
      return '';
    }
  }

  function getQrDestination() {
    try {
      const fromUrl = new URLSearchParams(location.search).get('destino');
      const fromMemory = window.__ibkQrDestination;
      const fromSession = sessionStorage.getItem('ibk-qr-destination');
      const fromLocal = localStorage.getItem('ibk-qr-destination');
      return String(fromUrl || fromMemory || fromSession || fromLocal || 'Yape').trim() || 'Yape';
    } catch (_) {
      try { return String(window.__ibkQrDestination || 'Yape').trim() || 'Yape'; }
      catch (__) { return 'Yape'; }
    }
  }

  function metodoDePrueba(data) {
    try {
      const contexto = JSON.parse(sessionStorage.getItem(PAYMENT_METHOD_KEY) || 'null');
      if (!contexto || contexto.tipo !== 'credit') return null;
      if (!Number.isFinite(contexto.registrado) || Date.now() - contexto.registrado > 10 * 60 * 1000) return null;
      const montoVista = Number(String(data.amount || '').replace(/,/g, '').replace(/[^\d.-]/g, ''));
      if (!Number.isFinite(montoVista) || Math.abs(montoVista - contexto.monto) > 0.01) return null;
      return contexto;
    } catch (_) { return null; }
  }

  function celularFormateado(numero) {
    const digitos = String(numero || '').replace(/\D/g, '').slice(-9);
    if (digitos.length !== 9) return '';
    return digitos.slice(0, 3) + ' ' + digitos.slice(3, 6) + ' ' + digitos.slice(6);
  }

  function extract(receipt) {
    const spans = Array.from(receipt.querySelectorAll('.monto span')).map(text);
    const sections = getSections(receipt);
    const recipient = sections['enviado a'] || [];
    const date = sections['fecha y hora'] || [];
    const operation = sections['código de operación'] || [];
    const destination = sections.destino || [];
    const data = {
      currency: spans[0] || 'S/',
      amount: spans.slice(1).join(' ') || '—',
      recipient: recipient[0] || 'Destinatario',
      recipientNumber: recipient.slice(1).join(' '),
      date: date.join(' · ') || 'Fecha no indicada',
      destination: destination.join(' '),
      account: getAccount(),
      operation: operation.join(' ') || '—',
      isQr: /pagaste\s+a\s+trav[eé]s\s+de\s+qr/i.test(receipt.textContent || ''),
      qrDestination: getQrDestination()
    };
    data.metodoTarjeta = metodoDePrueba(data);
    return data;
  }

  function svgIcon(paths) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    paths.forEach(function (d) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  }

  function notify(shell, message) {
    const previous = shell.querySelector('.plin-demo-toast');
    if (previous) previous.remove();
    const toast = make('div', 'plin-demo-toast', message);
    toast.setAttribute('role', 'status');
    shell.appendChild(toast);
    window.setTimeout(function () { toast.remove(); }, 2700);
  }

  async function copyText(value, shell) {
    try {
      await navigator.clipboard.writeText(value);
      notify(shell, 'Copiado');
    } catch (_) {
      notify(shell, 'No se pudo copiar automáticamente');
    }
  }

  function addRow(container, label, value, operation) {
    const row = make('div', 'plin-demo-row');
    row.appendChild(make('span', 'plin-demo-row-label', label));
    if (operation) {
      const group = make('div', 'plin-demo-code-group');
      group.appendChild(make('span', 'plin-demo-row-value', value));
      const copy = make('button', 'plin-demo-copy');
      copy.type = 'button';
      copy.title = 'Copiar código de muestra';
      copy.setAttribute('aria-label', 'Copiar código de muestra');
      copy.appendChild(svgIcon([
        'M8 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
        'M4 16H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h11',
        'M10 9h6 M10 13h6 M10 17h4'
      ]));
      copy.addEventListener('click', function () { copyText(value, container.closest('.plin-demo-receipt')); });
      group.appendChild(copy);
      row.appendChild(group);
    } else {
      row.appendChild(make('span', 'plin-demo-row-value', value || '—'));
    }
    container.appendChild(row);
  }

  function createPngFile(shell, data) {
    // Solo modifica la imagen que exporta Compartir. El comprobante en
    // pantalla, los datos originales y los clics Angular no se alteran.
    // Imagen de referencia: fondo verde, logo proporcionado por el usuario,
    // tarjeta blanca redondeada y dos filas. Identificación DEMO permanente.
    const canvas = document.createElement('canvas');
    const W = 1000, H = 1010;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo crear la imagen');
    const font = (size, bold) => `${bold ? '700' : '400'} ${size}px Arial, Roboto, sans-serif`;
    function text(value, x, y, size, color, bold = false, align = 'left') {
      ctx.fillStyle = color;
      ctx.font = font(size, bold);
      ctx.textAlign = align;
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(value == null ? '' : value), x, y);
    }
    function wrap(value, maxWidth, size, bold = false) {
      ctx.font = font(size, bold);
      const result = [];
      for (const para of String(value || '—').split('\n')) {
        let line = '';
        for (const word of para.split(/\s+/).filter(Boolean)) {
          const test = line ? line + ' ' + word : word;
          if (line && ctx.measureText(test).width > maxWidth) {
            result.push(line); line = word;
          } else line = test;
        }
        result.push(line || '—');
      }
      return result;
    }
    function roundedRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x+r, y);ctx.lineTo(x+w-r,y);
      ctx.quadraticCurveTo(x+w,y,x+w,y+r);
      ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
      ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
      ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);
      ctx.closePath();
    }

    const labelColor = '#969b9f', ink = '#2f3137', green = '#06bf58';

    ctx.fillStyle = '#00c853'; ctx.fillRect(0,0,W,H);
    // No esperar ninguna carga de imagen; el clic conserva su activación.
    // Las imágenes externas nunca deben bloquear la generación del PNG.
    const img = window.__plinExportLogoV6;
    if (img && img.complete && img.naturalWidth) {
      const targetW = 460, targetH = targetW * img.naturalHeight / img.naturalWidth;
      ctx.drawImage(img, (W-targetW)/2, 61, targetW, targetH);
    } else text('Interbank', W/2, 160, 60, '#fff', true, 'center');

    roundedRect(44, 220, 912, 640, 70);
    ctx.fillStyle = '#fff'; ctx.fill();
    text('Plineo exitoso', 118, 334, 45, green, true);

    // En el PNG compartido, ocultar decimales cero sin alterar el monto real.
    const amountOriginal = String(data.amount || '0').trim();
    const amount = amountOriginal.replace(/([.,]\d*?[1-9])0+$/, '$1').replace(/[.,]0+$/, '');
    // Un poco más grande la barra de S/, manteniendo el importe alineado.
    const divisa = String(data.currency || 'S/').trim();
    if (divisa === 'S/') {
      text('S', 118, 437, 47, green, false);
      text('/', 154, 443, 64, green, false);
    } else text(divisa, 118, 440, 48, green, false);
    let amountSize = 95;
    ctx.font = font(amountSize, true);
    while (amountSize > 48 && ctx.measureText(amount).width > 600) {
      amountSize -= 2; ctx.font = font(amountSize, true);
    }
    text(amount, 184, 445, amountSize, green, true);
    const dateLines = wrap(data.date || 'Fecha no indicada', 740, 30);
    dateLines.slice(0,2).forEach((line,i)=>text(line,118,518+i*37,30,ink));

    const phone = celularFormateado(data.metodoTarjeta && data.metodoTarjeta.numero)
      || celularFormateado(data.recipientNumber)
      || String(data.recipientNumber || '').trim();
    const destination = String(data.destination || '').trim();
    const second = data.isQr ? 'QR - ' + (data.qrDestination || 'Yape') : [phone, destination].filter(Boolean).join(' - ');
    const name = String(data.isQr ? 'QR - ' + (data.qrDestination || 'Yape') : (data.recipient || 'Destinatario'));
    const personLines = wrap(name, 500, 31, false);
    const secondaryLines = second ? wrap(second, 500, 29, false) : [];

    text('Enviado a', 118, 640, 31, labelColor);
    personLines.slice(0,2).forEach((line,i) => text(line, 874, 614+i*37, 33, '#101318', false, 'right'));
    secondaryLines.slice(0,2).forEach((line,i) => text(line, 874, 651+i*35, 31, '#101318', false, 'right'));
    ctx.strokeStyle='#e7e8e8'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(118,706); ctx.lineTo(874,706); ctx.stroke();
    text('Código de operación',118,782,31,labelColor);
    text(data.operation || '—',874,782,31,'#101318',true,'right');

    // Marca discreta pero visible de demostración.
    text('',500,838,20,'#7f8785',false,'center');

    // Generación sincrónica: evita perder el gesto del usuario requerido por
    // Web Share en Android/iOS, sin necesidad de desactivar el botón al montar.
    const pngUrl = canvas.toDataURL('image/png');
    if (!pngUrl.startsWith('data:image/png;base64,')) throw new Error('PNG inválido');
    const binary = atob(pngUrl.slice(pngUrl.indexOf(',') + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const code = String(data.operation || 'muestra').replace(/[^a-zA-Z0-9_-]/g, '').slice(0,40) || 'muestra';
    return new File([bytes], 'demo-plin-' + code + '.png', {type:'image/png'});
  }

  function downloadPng(file, shell) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url; link.download = file.name;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    notify(shell, 'PNG descargado');
  }

  function build(host, data, originalButton) {
    const shell = make('section', 'plin-demo-receipt');
    shell.setAttribute('aria-label', 'Vista demostrativa de Plin');
    shell.dataset.signature = JSON.stringify(data);

    const hero = make('div', 'plin-demo-hero');
    const img = make('img', 'plin-demo-brand');
    img.src = LOGO;
    img.alt = 'Logotipo Plin';
    img.decoding = 'async';
    // El archivo original remite a assets externos. Si faltan, nunca mostrar
    // un ícono roto ni el texto alternativo del navegador.
    img.addEventListener('error', function () {
      const fallback = make('div', 'plin-demo-brand-fallback', 'Plin');
      fallback.setAttribute('aria-label', 'Plin');
      img.replaceWith(fallback);
    }, {once:true});
    hero.appendChild(img);
    shell.appendChild(hero);

    const sheet = make('div', 'plin-demo-sheet');
    // Título sin texto añadido. La identificación se mantiene en el PNG compartido.
    const title = make('h1', 'plin-demo-title', 'Plineo exitoso');
    sheet.appendChild(title);

    const amount = make('div', 'plin-demo-amount');
    const displayAmount = String(data.amount || '0').trim()
      .replace(/([.,]\d*?[1-9])0+$/, '$1')
      .replace(/[.,]0+$/, '');
    if (displayAmount.length > 8) amount.classList.add('plin-demo-amount-long');
    amount.appendChild(make('span', 'plin-demo-currency', data.currency));
    amount.appendChild(make('strong', 'plin-demo-number', displayAmount));
    sheet.appendChild(amount);
    sheet.appendChild(make('p', 'plin-demo-person', 'a ' + data.recipient));
    sheet.appendChild(make('p', 'plin-demo-date', data.date));

    const details = make('div', 'plin-demo-details');
    if (data.metodoTarjeta) {
      details.classList.add('plin-demo-details-credit');
      const telefono = celularFormateado(data.metodoTarjeta.numero) || data.recipientNumber;
      addRow(details, 'Enviado a', [telefono, data.destination || 'Plin'].filter(Boolean).join(' - ') || data.recipient);
      addRow(details, 'Detalle de pago\ncon tarjeta', 'Pago único\nSin intereses');
      // La tarjeta no está conectada a un procesador real: no inventar
      // los últimos dígitos de una tarjeta que el usuario no proporcionó.
      addRow(details, 'Tarjeta de cargo', 'Tarjeta\n•••• •••• •••• ••••');
    } else {
      addRow(details, 'Enviado a', data.isQr ? 'QR - ' + (data.qrDestination || 'Yape') : ([data.recipientNumber, data.destination].filter(Boolean).join(' - ') || data.recipient));
      addRow(details, 'Cuenta de Cargo', data.account || 'No indicada');
    }
    addRow(details, 'Código de operación', data.operation, true);
    sheet.appendChild(details);

    const actions = make('div', 'plin-demo-actions');
    const share = make('button', 'plin-demo-action plin-demo-share', 'Compartir');
    share.type = 'button';
    // Se respeta el icono PNG original de la aplicación; no se agrega SVG.
    // Si el recurso externo no existe, ocultarlo en lugar de mostrar icono roto.
    const shareIcon = make('img', 'plin-demo-share-icon');
    shareIcon.src = './assets/plin/compartir-externo.svg';
    shareIcon.alt = '';
    shareIcon.setAttribute('aria-hidden', 'true');
    shareIcon.addEventListener('error', function () { shareIcon.remove(); }, {once:true});
    share.appendChild(shareIcon);
    let sharing = false;

    // Un clic real genera el PNG inmediatamente; no usa precargas asíncronas,
    // no deja el botón deshabilitado ni requiere un segundo toque.
    share.addEventListener('click', function () {
      if (sharing) return;
      let file;
      try {
        file = createPngFile(shell, data);
      } catch (error) {
        notify(shell, 'No se pudo generar el PNG. Reintenta.');
        return;
      }
      // Compartir exclusivamente la imagen PNG, sin titulo ni texto adjunto.
      // La propia imagen conserva su rotulo visible de demostracion.
      const payload = { files: [file] };
      let sharePromise = null;
      try {
        const fileSupported = !navigator.canShare || navigator.canShare({files: [file]});
        if (typeof navigator.share === 'function' && fileSupported) {
          // Debe llamarse aquí mismo, antes de cualquier await o Promise.
          sharePromise = navigator.share(payload);
        }
      } catch (_) { /* Fallback PNG si el navegador no permite compartir. */ }
      if (sharePromise && typeof sharePromise.then === 'function') {
        sharing = true; // Evita duplicados, pero nunca cambia el color del botón.
        sharePromise.catch(function (error) {
          if (error && error.name === 'AbortError') return;
          try { downloadPng(file, shell); }
          catch (_) { notify(shell, 'No se pudo compartir ni descargar el PNG.'); }
        }).finally(function () { sharing = false; });
      } else {
        try { downloadPng(file, shell); }
        catch (_) { notify(shell, 'No se pudo descargar el PNG.'); }
      }
    });
    actions.appendChild(share);
    const back = make('button', 'plin-demo-action', 'Volver a Plin');
    back.type = 'button';
    back.addEventListener('click', function () {
      try { sessionStorage.removeItem(PAYMENT_METHOD_KEY); } catch (_) {}
      if (originalButton.isConnected) originalButton.click();
    });
    actions.appendChild(back);
    sheet.appendChild(actions);
    shell.appendChild(sheet);
    const adaptiveContainer = host.querySelector('.bienvenida-box') || host;
    adaptiveContainer.classList.add('plin-demo-active');
    adaptiveContainer.appendChild(shell);
    return shell;
  }

  function sync() {
    document.querySelectorAll(HOSTS).forEach(function (host) {
      const receipt = host.querySelector('.mt-4');
      const existing = host.querySelector('.plin-demo-receipt');
      const button = receipt && receipt.querySelector('.v-plin');
      if (!receipt || !button || !receipt.querySelector('.monto')) {
        if (existing) existing.remove();
        const adaptiveContainer = host.querySelector('.plin-demo-active');
        if (adaptiveContainer) adaptiveContainer.classList.remove('plin-demo-active');
        return;
      }
      const data = extract(receipt);
      const signature = JSON.stringify(data);
      if (existing && existing.dataset.signature === signature) return;
      if (existing) existing.remove();
      build(host, data, button);
    });
  }

  function boot() {
    let pending = false;
    const schedule = function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; sync(); });
    };
    sync();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener('pageshow', schedule);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();

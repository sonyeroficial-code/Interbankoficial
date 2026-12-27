const CACHE_NAME = 'interbank-pwa-offline-total-106-ios-topcolor-real-v2';
const INDEX_URL = './index.html';
const INSTALL_URL = './instalar.html';

const CRITICAL_SHELL = [
  "./",
  "./index.html",
  "./instalar.html",
  "./manifest.webmanifest",
  "./instalacion-acceso.js",
  "./styles/index.css",
  "./styles/ibk-register-pending-loader-v1.css",
  "./styles/install.css",
  "./styles/ibk-iphone-operaciones-subir-v1.css",
  "./styles/ibk-iphone-plin-pago-blanco-v1.css",
  "./styles/ibk-iphone-micuenta-scroll-v1.css",
  "./styles/ibk-ios-auth-keyboard-stable-v1.css",
  "./styles/ibk-ios-footer-compact-v3.css",
  "./styles/ibk-ios-plin-favoritos-whatsapp-v1.css",
  "./styles/ibk-ios-own-topcolor-v2.css",
  "./scripts/install.js",
  "./scripts/core/local-storage-accounts.js",
  "./scripts/auth/ibk-search-session-guard-v1.js",
  "./scripts/auth/ibk-register-username-no-spaces-v1.js",
  "./scripts/core/remote-services-ready.js",
  "./scripts/core/firebase-loader.js",
  "./scripts/core/angular-app.module.js",
  "./scripts/core/zone-runtime.module.js",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/shared/interbank-logo.svg"
];

const OFFLINE_FILES = [
  "./assets/animations/check.json",
  "./assets/atras.svg",
  "./assets/avi-chat-icon.svg",
  "./assets/bloquear-mi-tarjeta-icon.svg",
  "./assets/celular-p-icon.svg",
  "./assets/celular-w-icon.svg",
  "./assets/centro-de-ayuda-icon.svg",
  "./assets/cerrar-sesion-icon.svg",
  "./assets/configurar-mi-app-icon.svg",
  "./assets/configurar-mi-app-w-icon.svg",
  "./assets/configurar-mis-tarjetas-icon.svg",
  "./assets/configurar-plin-icon.svg",
  "./assets/consultar-mi-solicitud-icon.svg",
  "./assets/fonts/Geometria-Bold.woff",
  "./assets/fonts/Geometria-Light.woff",
  "./assets/fonts/Geometria-Medium.woff",
  "./assets/fonts/Geometria.woff",
  "./assets/fonts/Montserrat-Bold.ttf",
  "./assets/fonts/Montserrat-Medium.ttf",
  "./assets/fonts/Montserrat-Regular.ttf",
  "./assets/fonts/Montserrat-SemiBold.ttf",
  "./assets/home/Plin-home.svg",
  "./assets/home/WhatsAppplin.svg",
  "./assets/home/avion-home.svg",
  "./assets/home/beneficios-icon.svg",
  "./assets/home/campana-icon.svg",
  "./assets/home/cerdito-ahorro-icon.svg",
  "./assets/home/estrella-home.svg",
  "./assets/home/finanzas.svg",
  "./assets/home/guardar-fav.svg",
  "./assets/home/home-productos-alcancia.svg",
  "./assets/home/home-productos-calendario.svg",
  "./assets/home/home-productos-google-pay.svg",
  "./assets/home/home-productos-inversiones.svg",
  "./assets/home/home-productos-tarjeta-ojo.svg",
  "./assets/home/home-productos-visa.svg",
  "./assets/home/inicio-d-icon.svg",
  "./assets/home/inicio-icon.svg",
  "./assets/home/navigationbar.svg",
  "./assets/home/novedad-home.svg",
  "./assets/home/operaciones-d-icon.svg",
  "./assets/home/para-ti-d-icon.svg",
  "./assets/home/pig-icon.svg",
  "./assets/home/tarjeta-home.svg",
  "./assets/home/tarjeta-mis-inversiones.svg",
  "./assets/iconicsnew/atras-cuenta.svg",
  "./assets/iconicsnew/cuenta-datos.svg",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/lapiz-in.svg",
  "./assets/login/banner-dolares-tipo-cambio.svg",
  "./assets/login/banner-plinea-whatsapp-inferior.svg",
  "./assets/login/banner-plinea-whatsapp.svg",
  "./assets/login/candado-i-icon.svg",
  "./assets/login/cuadro-login-icon.svg",
  "./assets/login/cuadro-login2-icon.svg",
  "./assets/login/huella-w-icon.svg",
  "./assets/login/huella.svg",
  "./assets/login/icono-error.svg",
  "./assets/login/interbank-login.svg",
  "./assets/login/login-qr.svg",
  "./assets/mas-opciones-icon.svg",
  "./assets/me-voy-de-viaje-icon.svg",
  "./assets/menu-icon.svg",
  "./assets/mi-perfil-icon.svg",
  "./assets/mi-qr-icon.svg",
  "./assets/mis-seguros-icon.svg",
  "./assets/notificaciones-cuenta-icon.svg",
  "./assets/ojo-abierto-icon.svg",
  "./assets/ojo-abierto-w-icon.svg",
  "./assets/ojo-cerrado-icon.svg",
  "./assets/ojo-cerrado-w-icon.svg",
  "./assets/operaciones-icon.svg",
  "./assets/pagar-celular-icon.svg",
  "./assets/plin/LogoYapeCuadrado.svg",
  "./assets/plin/Lupa-icon.svg",
  "./assets/plin/bcp-logoazul.svg",
  "./assets/plin/bloquear-tarjeta-icon.svg",
  "./assets/plin/borderinter.svg",
  "./assets/plin/compartir-externo.svg",
  "./assets/plin/contacto-persona.svg",
  "./assets/plin/entidades-icon.svg",
  "./assets/plin/ibk-v6-chanchito-rosado.svg",
  "./assets/plin/ibk-v6-ojo-abierto.svg",
  "./assets/plin/ibk-v6-ojo-cerrado.svg",
  "./assets/plin/ibk-v6-tarjeta-verde.svg",
  "./assets/plin/logoplin.svg",
  "./assets/plin/more-contact.svg",
  "./assets/plin/otroDestino.svg",
  "./assets/plin/plin-contact.svg",
  "./assets/plin/plin-logo-externo.svg",
  "./assets/plin/plin-selector-billetera.svg",
  "./assets/plin/plin-selector-cartera.svg",
  "./assets/plin/plin-selector-plin.svg",
  "./assets/plin/promos-plin.svg",
  "./assets/plin/selector-soles-slider.svg",
  "./assets/qr/mostrar-qr-icon.svg",
  "./assets/qr/qr-p-icon.svg",
  "./assets/qr/qr-w-icon.svg",
  "./assets/qr/qrinter-icon.svg",
  "./assets/qr/subir-qr-icon.svg",
  "./assets/retiro-sin-tarjeta-icon.svg",
  "./assets/servicios-icon.svg",
  "./assets/servicios-p-icon.svg",
  "./assets/shared/cerrar-w-icon.svg",
  "./assets/shared/compartir-icon.svg",
  "./assets/shared/equis-g-icon.svg",
  "./assets/shared/flecha-atras.svg",
  "./assets/shared/flecha-g-atras.svg",
  "./assets/shared/flecha-icon.svg",
  "./assets/shared/interbank-logo.svg",
  "./assets/transferencias-icon.svg",
  "./assets/transporte-p-icon.svg",
  "./assets/ubicar-un-cajero-icon.svg",
  "./index.html",
  "./instalacion-acceso.js",
  "./instalar.html",
  "./manifest.webmanifest",
  "./scripts/account/android-micuenta-scroll-fix-script-v163.js",
  "./scripts/account/cuenta-movimientos-footer-measure-script-v162.js",
  "./scripts/account/ibk-canales-script.js",
  "./scripts/account/ibk-ios-safe-opciones-v7-script.js",
  "./scripts/auth/ibk-contact-sync-bridge.js",
  "./scripts/auth/ibk-contact-sync-supabase.js",
  "./scripts/auth/ibk-credentials-v8-script.js",
  "./scripts/auth/ibk-fingerprint-option-script-v1.js",
  "./scripts/auth/ibk-ios-login-layout-detect.js",
  "./scripts/auth/ibk-ios-login-viewport-stable-script-v1.js",
  "./scripts/auth/ibk-login-error-script.js",
  "./scripts/auth/ibk-login-preload-watchdog-v1.js",
  "./scripts/auth/ibk-login-safe-v13-script.js",
  "./scripts/auth/ibk-search-session-guard-v1.js",
  "./scripts/auth/ibk-register-password-eye-v13-script.js",
  "./scripts/auth/ibk-save-button-spinner-script.js",
  "./scripts/core/angular-app.module.js",
  "./scripts/core/firebase-app.module.js",
  "./scripts/core/firebase-loader.js",
  "./scripts/core/local-storage-accounts.js",
  "./scripts/core/remote-services-ready.js",
  "./scripts/core/splash-screen.js",
  "./scripts/core/zone-runtime.module.js",
  "./scripts/home/home-v142-same-responsive-script.js",
  "./scripts/home/ibk-ios-home-tuning-script-v10.js",
  "./scripts/home/ibk-iphone-home-fix-script-v4.js",
  "./scripts/home/ibk-iphone-colores-independientes-v21.js",
  "./scripts/home/ibk-iphone-home-real-fix-script-v3.js",
  "./scripts/install.js",
  "./scripts/platform/android-status-bar-safe-v3.js",
  "./scripts/platform/ibk-ios-own-topcolor-v2.js",
  "./scripts/platform/ibk-ios-route-entry-scroll-fix-v11.js",
  "./scripts/platform/ibk-ios-fondo-activo-v26.js",
  "./scripts/platform/ibk-ios-auth-keyboard-stable-v1.js",
  "./scripts/platform/ibk-iphone-editable-fix-script-v6.js",
  "./scripts/platform/ibk-iphone-operaciones-fix-script-v5.js",
  "./scripts/plin/constancia-monto-color.js",
  "./scripts/plin/ibk-ios-plin-fondo-v27.js",
  "./scripts/plin/ibk-ios-plin-pago-blanco-v1.js",
  "./scripts/plin/ibk-plin-edit-recipient-next-v29.js",
  "./scripts/plin/ibk-plin-scan-edit-flow-v30.js",
  "./scripts/plin/demo-selector-swipe-close-script-v154.js",
  "./scripts/plin/plin-cuenta-selector-integrado-v2.js",
  "./scripts/plin/plin-pago-v9.js",
  "./scripts/plin/plin-referencia-v2-js.js",
  "./scripts/plin/ibk-ios-plin-favoritos-whatsapp-v1.js",
  "./scripts/plin/plin-selector-original-busqueda.js",
  "./scripts/plin/plin-v9-responsive.js",
  "./scripts/plin/plin-visible-viewport-script.js",
  "./scripts/qr/bank-qr-scan-sound.js",
  "./scripts/qr/ibk-qr-v10-autocomplete-script.js",
  "./scripts/transfer/ibk-transfer-edit-voucher-fix-v28.js",
  "./styles/index.css",
  "./styles/ibk-iphone-colores-nativos-v23.css",
  "./styles/ibk-iphone-fondo-nativo-v25.css",
  "./styles/ibk-iphone-sin-franja-global-v22.css",
  "./styles/install.css"
];

const EXTERNAL_FILES = [
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-solid-900.woff2'
];

async function cacheInBatches(cache, urls, batchSize = 12) {
  for (let index = 0; index < urls.length; index += batchSize) {
    const batch = urls.slice(index, index + batchSize);
    await Promise.allSettled(batch.map(url =>
      cache.add(new Request(url, { cache: 'reload' }))
    ));
  }
}

async function cached(request) {
  // Read only the current build: caches.match() globally could return a stale
  // asset from an older service worker even when a new one was installed.
  const current = await caches.open(CACHE_NAME);
  return (await current.match(request)) ||
    (await current.match(request, { ignoreSearch: true }));
}


async function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CRITICAL_SHELL.map(url =>
      new Request(url, { cache: 'reload' })
    ));
    const optional = OFFLINE_FILES.filter(url => !CRITICAL_SHELL.includes(url));
    await cacheInBatches(cache, optional);
    await cacheInBatches(cache, EXTERNAL_FILES, 2);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('interbank-pwa-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    if (self.registration.navigationPreload) {
      await self.registration.navigationPreload.enable().catch(() => {});
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;

  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const preload = await event.preloadResponse;
        const fresh = preload || await fetchWithTimeout(request, 3500);
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch (_) {
        const direct = await cached(request);
        if (direct) return direct;
        if (/\/instalar\.html$/i.test(url.pathname)) {
          const installer = await caches.match(INSTALL_URL);
          if (installer) return installer;
        }
        return (await caches.match(INDEX_URL)) ||
          (await caches.match('./')) ||
          new Response('Aplicación no disponible sin conexión', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
      }
    })());
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      // Always revalidate code and styles while online, retaining offline
      // fallback. Otherwise a cache-first JS response may persist indefinitely.
      const isCode = /\.(?:js|mjs|css|html)$/i.test(url.pathname);
      if (!isCode) {
        const hit = await cached(request);
        if (hit) return hit;
      }
      try {
        const fresh = await fetchWithTimeout(request, isCode ? 5000 : 8000);
        if (fresh && fresh.ok && fresh.status === 200) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch (_) {
        return (await cached(request)) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const hit = await cached(request);
    if (hit) return hit;
    try {
      const fresh = await fetchWithTimeout(request, 8000);
      if (fresh && fresh.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, fresh.clone()).catch(() => {});
      }
      return fresh;
    } catch (_) {
      return (await cached(request)) || Response.error();
    }
  })());
});


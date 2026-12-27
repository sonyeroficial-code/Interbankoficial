# Estructura del código

## Instalación y uso sin internet

- Android: abre el enlace con Chrome y pulsa **Instalar app**.
- iPhone: abre el enlace con Safari, pulsa **Compartir** y luego **Agregar a pantalla de inicio**.
- La primera apertura debe hacerse con internet para descargar la aplicación completa.
- Cuando la guía indique que está lista, las pantallas, scripts, fuentes, SVG y PNG locales podrán abrirse sin conexión.
- Las operaciones que consultan Firebase o Supabase necesitan internet; mientras no haya señal la app conserva y usa los datos guardados en el celular.

- `index.html`: estructura principal y enlaces a CSS/JavaScript externos.
- `instalar.html`: estructura de la guía de instalación.
- `styles/index.css`: estilos de la aplicación.
- `styles/install.css`: estilos de la guía de instalación.
- `scripts/core/`: inicio, almacenamiento, Firebase y núcleo Angular.
- `scripts/auth/`: acceso, registro y credenciales.
- `scripts/home/`: pantalla principal y ajustes del Home.
- `scripts/account/`: cuenta, movimientos y opciones.
- `scripts/plin/`: contactos, pagos, comprobantes y selectores Plin.
- `scripts/qr/`: lectura y autocompletado QR.
- `scripts/platform/`: correcciones específicas de Android y iPhone.
- `scripts/install.js`: comportamiento de la guía de instalación.
- `assets/`: SVG, PNG, fuentes y animaciones ordenados por pantalla.

El código CSS y JavaScript ya no está incrustado dentro de los HTML. El orden de
carga original se conserva mediante las etiquetas `link` y `script` externas.

## Verificar cache (compilacion 20261224-CACHE63)

Abra `ver-version.html` en la misma publicacion para ver la version y limpiar solo cache / service worker de esta app. No borra localStorage ni contrasenas. `sw.js` ahora usa cache 63 y prefiere red para JS/CSS.


## Ajuste agregado
- Corrección exclusiva para iPhone en la pantalla "Configura tu cuenta".
- La zona superior/notch ahora usa el mismo verde del encabezado.
- Android y otras pantallas no se modifican.

(function () {
    'use strict';
    var device = window.IBKInstallAccess.detect();
    document.body.classList.add(device.android ? 'platform-android' : (device.ios ? 'platform-ios' : 'platform-desktop'));
    if (device.standalone) {
      location.replace(new URL('./index.html' + location.search + location.hash, location.href).href);
      return;
    }
    document.getElementById(device.mobile ? 'mobileInstall' : 'desktopGuide').hidden = false;
    document.getElementById('iosGuide').hidden = !device.ios;
    document.getElementById('androidGuide').hidden = !device.android;
    var offlineReady = document.getElementById('offlineReady');
    var readinessTimeout = new Promise(function (resolve) {
      setTimeout(function () { resolve(null); }, 25000);
    });
    Promise.race([window.IBKInstallAccess.serviceWorkerReady, readinessTimeout]).then(function (registration) {
      offlineReady.textContent = registration
        ? 'Lista para instalar y abrir con internet o sin internet.'
        : 'Ábrela con internet una vez antes de usarla sin conexión.';
    });

    if (device.ios) {
      var safari = /Safari/i.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
      document.getElementById('iosBrowserNote').hidden = safari;
      var step = 1;
      var steps = [
        ['1. Toca Compartir', 'En Safari, pulsa el botón Compartir de la barra inferior.'],
        ['2. Agrega a pantalla de inicio', 'Desliza las opciones y elige «Agregar a pantalla de inicio».'],
        ['3. Confirma la instalación', 'Toca «Agregar» y abre la aplicación desde su nuevo ícono.']
      ];
      function renderStep() {
        document.getElementById('stepTitle').textContent = steps[step - 1][0];
        document.getElementById('stepDescription').textContent = steps[step - 1][1];
        document.querySelectorAll('[data-step]').forEach(function (button) {
          if (Number(button.dataset.step) === step) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
        for (var i = 1; i <= 3; i++) document.getElementById('stepArt' + i).hidden = i !== step;
        document.getElementById('nextStep').textContent = step === 3 ? 'Volver al primer paso' : 'Siguiente paso →';
      }
      document.querySelectorAll('[data-step]').forEach(function (button) {
        button.addEventListener('click', function () { step = Number(button.dataset.step); renderStep(); });
      });
      document.getElementById('nextStep').addEventListener('click', function () { step = step === 3 ? 1 : step + 1; renderStep(); });
    }

    var promptEvent = null;
    var androidButton = document.getElementById('installAndroid');
    var androidStatus = document.getElementById('androidStatus');
    var androidStep = 1;
    var androidSteps = [
      'En tu navegador Chrome toca los <strong>tres puntos.</strong>',
      'En el menú busca y toca <strong>Instalar app.</strong>',
      'Confirma la instalación y abre Interbank desde su <strong>nuevo ícono.</strong>'
    ];
    function status(message) { androidStatus.hidden = false; androidStatus.textContent = message; }
    function renderAndroidStep() {
      document.getElementById('androidStepText').innerHTML = androidSteps[androidStep - 1];
      document.querySelectorAll('[data-android-step]').forEach(function (button) {
        if (Number(button.dataset.androidStep) === androidStep) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
      for (var i = 1; i <= 3; i++) document.getElementById('androidArt' + i).hidden = i !== androidStep;
      androidButton.hidden = androidStep !== 3;
      androidStatus.hidden = true;
    }
    if (device.android) {
      document.getElementById('androidHost').textContent = location.host || 'tu-enlace.app';
      document.querySelectorAll('[data-android-step]').forEach(function (button) {
        button.addEventListener('click', function () {
          androidStep = Number(button.dataset.androidStep);
          renderAndroidStep();
        });
      });
      document.getElementById('copyAndroidLink').addEventListener('click', async function () {
        var text = new URL('./index.html', location.href).href;
        var label = document.getElementById('copyAndroidText');
        try {
          await navigator.clipboard.writeText(text);
          label.textContent = 'Enlace copiado';
        } catch (_) {
          var area = document.createElement('textarea');
          area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
          document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove();
          label.textContent = 'Enlace copiado';
        }
        setTimeout(function () { label.textContent = 'Copiar enlace'; }, 1800);
      });
      renderAndroidStep();
    }
    window.addEventListener('beforeinstallprompt', function (event) {
      if (!device.android) return;
      event.preventDefault();
      promptEvent = event;
    });
    window.addEventListener('appinstalled', function () { promptEvent = null; status('App instalada. Ábrela desde tu pantalla de inicio.'); });
    androidButton.addEventListener('click', async function () {
      if (!promptEvent) {
        status('Si no aparece la instalación, abre el menú ⋮ de Chrome y selecciona «Instalar app» o «Agregar a pantalla de inicio».');
        return;
      }
      androidButton.disabled = true;
      try {
        var event = promptEvent;
        promptEvent = null;
        await event.prompt();
        var choice = await event.userChoice;
        status(choice.outcome === 'accepted' ? 'Instalación solicitada. Abre la app desde su ícono.' : 'Puedes instalarla después desde el menú ⋮ de Chrome.');
      } catch (_) { status('No se pudo abrir la instalación. Prueba desde el menú ⋮ de Chrome.'); }
      finally { androidButton.disabled = false; }
    });
  }());

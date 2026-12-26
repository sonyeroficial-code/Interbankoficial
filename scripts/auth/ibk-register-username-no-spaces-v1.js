/* VERDE V10: el campo Usuario de crear cuenta e iniciar sesion no admite espacios.
   No modifica el ID del vendedor, el correo ni la contrasena. */
(function () {
  'use strict';

  function isAccountUsername(input) {
    if (!(input instanceof HTMLInputElement)) return false;
    if (!input.closest('app-registrar-user, app-login-user')) return false;
    var field = input.closest('.field');
    var label = field && field.querySelector('label');
    return !!(label && label.textContent.trim() === 'Usuario');
  }

  function stripWhitespace(input) {
    var original = input.value;
    var cleaned = original.replace(/\s+/g, '');
    if (cleaned === original) return false;

    var start = null;
    var end = null;
    try {
      start = input.selectionStart;
      end = input.selectionEnd;
    } catch (_) { /* Some input types do not support selection. */ }

    input.value = cleaned;
    if (start !== null && end !== null) {
      try {
        input.setSelectionRange(
          original.slice(0, start).replace(/\s+/g, '').length,
          original.slice(0, end).replace(/\s+/g, '').length
        );
      } catch (_) { /* Keep valid input even if cursor restoration fails. */ }
    }
    return true;
  }

  // Prevent whitespace insertion on registration and login usernames.
  document.addEventListener('beforeinput', function (event) {
    if (!isAccountUsername(event.target)) return;
    if (event.cancelable && event.inputType === 'insertText' &&
        typeof event.data === 'string' && /^\s+$/.test(event.data)) {
      event.preventDefault();
    }
  }, true);

  // Capture phase: Angular's own input handler will receive the cleaned value.
  // This also handles paste, mobile keyboards, autofill and composition commits.
  document.addEventListener('input', function (event) {
    if (isAccountUsername(event.target)) stripWhitespace(event.target);
  }, true);

  // Extra protection for values restored by the browser on focus/change.
  ['focusin', 'change'].forEach(function (name) {
    document.addEventListener(name, function (event) {
      var input = event.target;
      if (isAccountUsername(input) && stripWhitespace(input)) {
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, true);
  });

  // Validate once more before submitting either authentication form.
  document.addEventListener('click', function (event) {
    var target = event.target;
    var button = target && target.closest && target.closest('app-registrar-user button.auth-submit, app-login-user button.auth-submit');
    if (!button) return;
    var panel = button.closest('app-registrar-user, app-login-user');
    var fields = panel && panel.querySelectorAll('.field');
    if (!fields) return;
    fields.forEach(function (field) {
      var input = field.querySelector('input');
      var label = field.querySelector('label');
      if (input && label && label.textContent.trim() === 'Usuario' && stripWhitespace(input)) {
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  }, true);
})();

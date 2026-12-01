(function () {
  'use strict';

  var installApp = document.getElementById('install-app');
  var installButton = document.getElementById('install-app-button');
  var installClose = document.getElementById('install-app-close');
  var installHint = document.getElementById('install-app-hint');
  var installPrompt = null;
  var storageKey = 'iggusti-install-dismissed';

  function isDismissed() {
    try {
      var time = Number(window.localStorage.getItem(storageKey));
      if (!time) {
        return false;
      }
      var dismissed = new Date(time);
      if (isNaN(dismissed.getTime())) {
        return false;
      }
      var nextMonth = new Date(dismissed.getFullYear(), dismissed.getMonth() + 1, 1);
      return Date.now() < nextMonth.getTime();
    } catch (error) {
      return false;
    }
  }

  function rememberDismissal() {
    try {
      window.localStorage.setItem(storageKey, String(Date.now()));
    } catch (error) {}
  }

  function showInstall() {
    if (installApp && !isDismissed()) {
      installApp.classList.add('is-visible');
    }
  }

  function hideInstall() {
    if (installApp) {
      installApp.classList.remove('is-visible');
    }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    installPrompt = event;
    showInstall();
  });

  window.addEventListener('appinstalled', function () {
    installPrompt = null;
    hideInstall();
    try {
      window.localStorage.removeItem(storageKey);
    } catch (error) {}
  });

  if (installButton) {
    installButton.addEventListener('click', function () {
      if (!installPrompt) {
        return;
      }
      installPrompt.prompt();
      installPrompt.userChoice.then(function (choice) {
        if (choice && choice.outcome === 'accepted') {
          hideInstall();
        }
        installPrompt = null;
      });
    });
  }

  if (installClose) {
    installClose.addEventListener('click', function () {
      hideInstall();
      rememberDismissal();
    });
  }

  var standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  var isIOS =
    /iPad|iPhone|iPod/.test(window.navigator.userAgent) ||
    (window.navigator.platform === 'MacIntel' &&
      window.navigator.maxTouchPoints > 1);

  if (installApp && !standalone && isIOS) {
    if (installHint) {
      installHint.textContent = 'Tap Share, then “Add to Home Screen”.';
    }
    if (installButton) {
      installButton.classList.add('d-none');
    }
    showInstall();
  }

  var script =
    document.currentScript ||
    document.querySelector('script[src*="pwa.js"]');
  var base = script
    ? new URL('../../', script.src)
    : new URL('./', window.location.href);

  if ('serviceWorker' in window.navigator) {
    window.addEventListener('load', function () {
      window.navigator.serviceWorker
        .register(new URL('sw.js', base).href, { scope: base.pathname })
        .catch(function () {});
    });
  }
})();

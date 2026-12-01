(function () {
  'use strict';

  var STORAGE = 'iggusti-reader';
  var DEFAULTS = { active: false, theme: 'light', font: 'serif', size: 18 };
  var THEMES = ['light', 'sepia', 'dark'];
  var FONTS = ['serif', 'sans'];
  var settings = loadSettings();
  var toolbar = null;
  var toggle = null;
  var sizeLabel = null;
  var themeButton = null;
  var fontButton = null;

  function loadSettings() {
    try {
      var stored = JSON.parse(window.localStorage.getItem(STORAGE) || '{}');
      return {
        active: stored.active === true,
        theme: THEMES.indexOf(stored.theme) > -1 ? stored.theme : DEFAULTS.theme,
        font: FONTS.indexOf(stored.font) > -1 ? stored.font : DEFAULTS.font,
        size: clampSize(Number(stored.size) || DEFAULTS.size)
      };
    } catch (error) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings() {
    try {
      window.localStorage.setItem(STORAGE, JSON.stringify(settings));
    } catch (error) {}
  }

  function clampSize(value) {
    return Math.min(24, Math.max(14, value));
  }

  function apply() {
    var root = document.documentElement;
    root.classList.toggle('reader-active', settings.active);
    root.setAttribute('data-reader-theme', settings.theme);
    root.setAttribute('data-reader-font', settings.font);
    root.style.setProperty('--reader-size', settings.size + 'px');

    if (toolbar) {
      toolbar.hidden = !settings.active;
    }
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(settings.active));
    }
    if (sizeLabel) {
      sizeLabel.textContent = settings.size + 'px';
    }
    if (themeButton) {
      themeButton.textContent = 'Theme: ' + settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1);
    }
    if (fontButton) {
      fontButton.textContent = 'Font: ' + (settings.font === 'serif' ? 'Serif' : 'Sans');
    }
  }

  function setActive(value) {
    settings.active = value;
    saveSettings();
    apply();
  }

  function change(action) {
    if (action === 'close') {
      setActive(false);
      return;
    }
    if (action === 'print') {
      window.print();
      return;
    }
    if (action === 'size-up' || action === 'size-down') {
      settings.size = clampSize(settings.size + (action === 'size-up' ? 2 : -2));
    } else if (action === 'theme') {
      settings.theme = THEMES[(THEMES.indexOf(settings.theme) + 1) % THEMES.length];
    } else if (action === 'font') {
      settings.font = FONTS[(FONTS.indexOf(settings.font) + 1) % FONTS.length];
    } else {
      return;
    }
    saveSettings();
    apply();
  }

  function createUI() {
    toolbar = document.createElement('div');
    toolbar.className = 'reader-toolbar';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Reader view controls');
    toolbar.innerHTML =
      '<span class="reader-toolbar-title">Reader view (F9)</span>' +
      '<div class="reader-controls">' +
      '<button type="button" data-action="close" aria-label="Exit reader view">Done</button>' +
      '<button type="button" data-action="size-down" aria-label="Decrease text size">A−</button>' +
      '<span id="reader-size" aria-live="polite">18px</span>' +
      '<button type="button" data-action="size-up" aria-label="Increase text size">A+</button>' +
      '<button type="button" data-action="theme">Theme: Light</button>' +
      '<button type="button" data-action="font">Font: Serif</button>' +
      '<button type="button" data-action="print">Print</button>' +
      '</div>';
    document.body.appendChild(toolbar);

    toggle = document.createElement('button');
    toggle.className = 'reader-toggle';
    toggle.type = 'button';
    toggle.title = 'Reader view (F9)';
    toggle.setAttribute('aria-label', 'Toggle reader view (F9)');
    toggle.setAttribute('aria-pressed', 'false');
    toggle.innerHTML = '<i class="fa-solid fa-book-open" aria-hidden="true"></i><span>Reader</span>';
    document.body.appendChild(toggle);

    sizeLabel = document.getElementById('reader-size');
    themeButton = toolbar.querySelector('[data-action="theme"]');
    fontButton = toolbar.querySelector('[data-action="font"]');

    toolbar.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (button) {
        change(button.getAttribute('data-action'));
      }
    });

    toggle.addEventListener('click', function () {
      setActive(!settings.active);
    });
  }

  function isTyping(target) {
    if (!target || !target.tagName) {
      return false;
    }
    return (
      target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(target.tagName) > -1
    );
  }

  document.addEventListener('keydown', function (event) {
    if (isTyping(event.target)) {
      return;
    }
    if (event.key === 'F9' || event.key === 'f9') {
      event.preventDefault();
      setActive(!settings.active);
      return;
    }
    if (event.key === 'Escape' && settings.active) {
      event.preventDefault();
      setActive(false);
      return;
    }
    if (!settings.active || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    var key = event.key.toLowerCase();
    if (key === '+' || key === '=') {
      change('size-up');
    } else if (key === '-' || key === '_') {
      change('size-down');
    } else if (key === 't') {
      change('theme');
    } else if (key === 'f') {
      change('font');
    } else if (key === 'p') {
      change('print');
    } else {
      return;
    }
    event.preventDefault();
  });

  createUI();
  apply();

  if (new URLSearchParams(window.location.search).has('reader')) {
    setActive(true);
  }
})();

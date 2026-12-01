(function () {
  'use strict';

  var article = document.getElementById('reader-content');
  var status = document.getElementById('reader-status');
  var sizeLabel = document.getElementById('reader-size');
  var themeButton = document.querySelector('[data-action="theme"]');
  var fontButton = document.querySelector('[data-action="font"]');
  var toolbar = document.querySelector('.reader-toolbar');
  var STORAGE = 'iggusti-reader-settings';
  var DEFAULTS = { size: 18, theme: 'light', font: 'serif', width: 720 };
  var THEMES = ['light', 'sepia', 'dark'];
  var FONTS = ['serif', 'sans'];
  var BLOCK_SELECTOR = 'h2,h3,h4,h5,h6,p,li,blockquote,dt,dd,a[href],.h4,.h5,.h6,.progress-badge,.category,.job-time';
  var settings = loadSettings();

  function loadSettings() {
    try {
      var stored = JSON.parse(window.localStorage.getItem(STORAGE) || '{}');
      return {
        size: clampSize(Number(stored.size) || DEFAULTS.size),
        theme: THEMES.indexOf(stored.theme) > -1 ? stored.theme : DEFAULTS.theme,
        font: FONTS.indexOf(stored.font) > -1 ? stored.font : DEFAULTS.font,
        width: DEFAULTS.width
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

  function applySettings() {
    document.documentElement.setAttribute('data-reader-theme', settings.theme);
    document.documentElement.setAttribute('data-reader-font', settings.font);
    document.documentElement.style.setProperty('--reader-size', settings.size + 'px');
    document.documentElement.style.setProperty('--reader-width', settings.width + 'px');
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

  function stripUnwanted(root) {
    var unwanted = root.querySelectorAll(
      'script,style,img,svg,i,button,form,nav,iframe,video,audio,.btn,.progress,.progress-bar,.progress-value,.sr-only,[aria-hidden="true"]'
    );
    Array.prototype.forEach.call(unwanted, function (element) {
      element.remove();
    });
  }

  function safeHref(value) {
    if (/^(https?:|mailto:|\.\.?\/|#)/i.test(value || '')) {
      return value;
    }
    return null;
  }

  function sanitize(node) {
    if (!node) {
      return '';
    }
    var clone = node.cloneNode(true);
    stripUnwanted(clone);
    Array.prototype.forEach.call(clone.querySelectorAll('*'), function (element) {
      var href = element.getAttribute('href');
      Array.prototype.forEach.call(element.attributes, function (attribute) {
        element.removeAttribute(attribute.name);
      });
      if (element.tagName === 'A' && safeHref(href)) {
        element.setAttribute('href', href);
        if (/^https?:/i.test(href)) {
          element.setAttribute('target', '_blank');
          element.setAttribute('rel', 'noopener noreferrer');
        }
      }
      if (element.tagName === 'TIME' && element.id === 'age') {
        element.textContent = computeAge();
      }
    });
    return clone.innerHTML.replace(/\s+/g, ' ').trim();
  }

  function text(node) {
    if (!node) {
      return '';
    }
    var clone = node.cloneNode(true);
    stripUnwanted(clone);
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function htmlText(value) {
    var holder = document.createElement('div');
    holder.innerHTML = value;
    return holder.textContent.replace(/\s+/g, ' ').trim();
  }

  function computeAge() {
    var birth = new Date(1997, 9, 22);
    var today = new Date();
    var age = today.getFullYear() - birth.getFullYear();
    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
    ) {
      age--;
    }
    return String(age);
  }

  function addHeading(value, tag) {
    var element = document.createElement(tag);
    element.innerHTML = value;
    article.appendChild(element);
    return element;
  }

  function addParagraph(value) {
    var element = document.createElement('p');
    element.innerHTML = value;
    article.appendChild(element);
    return element;
  }

  function addSectionTitle(section) {
    var heading = section.querySelector('h2');
    if (heading) {
      addHeading(sanitize(heading), 'h2');
    }
    return heading;
  }

  function renderBlocks(section, firstHeading) {
    var candidates = Array.prototype.slice.call(section.querySelectorAll(BLOCK_SELECTOR));
    var currentList = null;

    candidates.forEach(function (node) {
      if (node === firstHeading || node.closest('.progress-container')) {
        return;
      }
      if (
        node.closest('.nav-align-center') ||
        node.closest('form') ||
        node.closest('.install-app') ||
        node.closest('.btn') ||
        node.closest('.versions-toggle')
      ) {
        return;
      }

      var ancestor = node.parentElement;
      while (ancestor && ancestor !== section) {
        if (ancestor.matches(BLOCK_SELECTOR)) {
          return;
        }
        ancestor = ancestor.parentElement;
      }

      var value;

      if (node.tagName === 'A') {
        var href = safeHref(node.getAttribute('href'));
        if (!href || href.charAt(0) === '#' || !text(node) || node.closest('#about')) {
          return;
        }
        var external = /^https?:/i.test(href);
        value =
          '<a href="' + escapeHtml(href) + '"' +
          (external ? ' target="_blank" rel="noopener noreferrer"' : '') +
          '>' + escapeHtml(text(node)) + '</a>';
      } else {
        value = sanitize(node);
      }

      if (!htmlText(value)) {
        return;
      }

      if (node.tagName === 'LI') {
        if (!currentList || currentList.parentNode !== article) {
          currentList = document.createElement('ul');
          article.appendChild(currentList);
        }
        var item = document.createElement('li');
        item.innerHTML = value;
        currentList.appendChild(item);
        return;
      }

      currentList = null;
      if (/^H[2-6]$/.test(node.tagName)) {
        addHeading(value, node.tagName === 'H2' ? 'h3' : 'h4');
      } else if (node.matches('.h4,.h5,.h6')) {
        addHeading(value, 'h4');
      } else {
        addParagraph(value);
      }
    });
  }

  function renderAbout(section) {
    var firstHeading = addSectionTitle(section);
    renderBlocks(section, firstHeading);

    Array.prototype.forEach.call(section.querySelectorAll('.row'), function (row) {
      var labelNode = row.querySelector('strong');
      if (!labelNode || labelNode.closest('.row') !== row) {
        return;
      }
      var label = text(labelNode).replace(/:$/, '');
      var value = text(labelNode.nextElementSibling);
      if (label.toLowerCase() === 'age' && !value) {
        value = computeAge();
      }
      if (label && value) {
        addParagraph('<strong>' + escapeHtml(label) + ':</strong> ' + escapeHtml(value));
      }
    });
  }

  function renderSkills(section) {
    addSectionTitle(section);

    Array.prototype.forEach.call(section.querySelectorAll('.progress-container'), function (row) {
      var label = text(row.querySelector('.progress-badge'));
      var value = text(row.querySelector('.progress-value'));
      if (label) {
        addParagraph(escapeHtml(label) + (value ? ' — ' + escapeHtml(value) : ''));
      }
    });
  }

  function renderContact(documentRoot, section) {
    var firstHeading = addSectionTitle(section);
    var about = documentRoot.getElementById('about');
    var info = {};

    if (about) {
      Array.prototype.forEach.call(about.querySelectorAll('.row'), function (row) {
        var labelNode = row.querySelector('strong');
        if (!labelNode || labelNode.closest('.row') !== row) {
          return;
        }
        info[text(labelNode).replace(/:$/, '').toLowerCase()] = text(labelNode.nextElementSibling);
      });
    }

    if (firstHeading) {
      renderBlocks(section, firstHeading);
    }
    if (info.email) {
      addParagraph('Email: <a href="mailto:' + escapeHtml(info.email) + '">' + escapeHtml(info.email) + '</a>');
    }
    if (info.address) {
      addParagraph('Address: ' + escapeHtml(info.address));
    }
    if (info.phone) {
      addParagraph('Phone: ' + escapeHtml(info.phone));
    }
  }

  function render() {
    fetch('./index.html')
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Request failed');
        }
        return response.text();
      })
      .then(function (html) {
        var documentRoot = new DOMParser().parseFromString(html, 'text/html');
        article.innerHTML = '';

        var name = documentRoot.querySelector('h1.title');
        if (name) {
          addHeading(sanitize(name), 'h1');
        }
        var tagline = documentRoot.querySelector('.page-header .category');
        if (tagline) {
          addParagraph('<em>' + escapeHtml(text(tagline)) + '</em>');
        }

        ['about', 'skill', 'experience', 'education', 'portfolio', 'journal', 'hki', 'reference', 'contact'].forEach(function (id) {
          var section = documentRoot.getElementById(id);
          if (!section) {
            return;
          }
          if (id === 'about') {
            renderAbout(section);
          } else if (id === 'skill') {
            renderSkills(section);
          } else if (id === 'contact') {
            renderContact(documentRoot, section);
          } else {
            renderBlocks(section, addSectionTitle(section));
          }
        });

        article.removeAttribute('aria-busy');
        status.textContent = '';
        status.hidden = true;
      })
      .catch(function () {
        status.textContent = 'Could not load the CV. ';
        var link = document.createElement('a');
        link.href = './';
        link.textContent = 'Open the regular view instead.';
        status.appendChild(link);
        article.removeAttribute('aria-busy');
      });
  }

  function change(action) {
    if (action === 'size-up' || action === 'size-down') {
      settings.size = clampSize(settings.size + (action === 'size-up' ? 2 : -2));
    } else if (action === 'theme') {
      settings.theme = THEMES[(THEMES.indexOf(settings.theme) + 1) % THEMES.length];
    } else if (action === 'font') {
      settings.font = FONTS[(FONTS.indexOf(settings.font) + 1) % FONTS.length];
    } else if (action === 'print') {
      window.print();
      return;
    } else {
      return;
    }
    saveSettings();
    applySettings();
  }

  if (toolbar) {
    toolbar.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (button) {
        change(button.getAttribute('data-action'));
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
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

  applySettings();
  render();
})();

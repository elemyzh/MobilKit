/*!
 * MobilKit v1.0.0
 * Framework táctil para apps web con HTML, CSS y JavaScript nativo. Sin dependencias.
 * Tema oscuro por defecto · 8 temas manuales (sin detección automática del sistema)
 * Licencia: MIT
 */
(function (window, document) {
  'use strict';

  const VERSION = '1.0.0';
  const D = document;
  const W = window;

  const $ = (selector, root = D) => root.querySelector(selector);
  const $$ = (selector, root = D) => Array.from(root.querySelectorAll(selector));
  const isElement = value => value instanceof Element;

  /* ======================================================================
     Temas (selección manual; nunca se consulta prefers-color-scheme)
     ====================================================================== */
  const THEME_COLORS = {
    dark: '#070a14',
    light: '#eef1f9',
    midnight: '#07081f',
    aurora: '#04101a',
    sunset: '#140710',
    ocean: '#03111c',
    forest: '#04120b',
    neon: '#0b0418'
  };
  const THEME_ALIASES = { oscuro: 'dark', claro: 'light' };
  const THEME_NAMES = Object.keys(THEME_COLORS);
  const STORAGE_KEY = 'mk-theme';
  const LAST_DARK_KEY = 'mk-theme-last-dark';

  const normalizeTheme = name => {
    const key = String(name == null ? '' : name).trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(THEME_COLORS, key)) return key;
    if (Object.prototype.hasOwnProperty.call(THEME_ALIASES, key)) return THEME_ALIASES[key];
    return 'dark';
  };
  const isKnownTheme = name => {
    const key = String(name == null ? '' : name).trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(THEME_COLORS, key) ||
      Object.prototype.hasOwnProperty.call(THEME_ALIASES, key);
  };

  /* ======================================================================
     Estado y utilidades de eventos
     ====================================================================== */
  const state = {
    pages: new Map(),
    activePage: null,
    stack: [],
    panel: null,
    dialog: null,
    backdrop: null,
    lastDark: 'dark',
    initialized: false,
    pageSeq: 0
  };

  const emit = (name, detail) => {
    D.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
  };

  const splitEvents = names => String(names).trim().split(/\s+/).filter(Boolean);

  const on = (names, handler) => {
    splitEvents(names).forEach(name => D.addEventListener(name, handler));
    return () => off(names, handler);
  };

  const off = (names, handler) => {
    splitEvents(names).forEach(name => D.removeEventListener(name, handler));
  };

  /* ======================================================================
     Utilidades de tema
     ====================================================================== */
  const canPersist = () => D.documentElement.getAttribute('data-mk-persist') !== 'false';

  const readStoredTheme = () => {
    try { return W.localStorage.getItem(STORAGE_KEY); } catch (error) { return null; }
  };

  const storeTheme = theme => {
    if (!canPersist()) return;
    try { W.localStorage.setItem(STORAGE_KEY, theme); } catch (error) { /* sin almacenamiento */ }
  };

  const readStoredLastDark = () => {
    try { return W.localStorage.getItem(LAST_DARK_KEY); } catch (error) { return null; }
  };

  const storeLastDark = theme => {
    if (!canPersist()) return;
    try { W.localStorage.setItem(LAST_DARK_KEY, theme); } catch (error) { /* sin almacenamiento */ }
  };

  const getTheme = () => normalizeTheme(D.documentElement.getAttribute('data-mk-theme'));

  const applyTheme = (name, options = {}) => {
    const theme = normalizeTheme(name);
    const root = D.documentElement;
    if (theme !== 'light') {
      state.lastDark = theme;
      // Se recuerda el último tema oscuro para que el botón de alternar lo recupere tras recargar en claro
      if (options.persist === true) storeLastDark(theme);
    }
    root.setAttribute('data-mk-theme', theme);
    if (options.persist === true) storeTheme(theme);

    const meta = D.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[theme]);

    const toggleIcon = theme === 'light' ? 'moon' : 'sun';
    $$('[data-mk-theme-toggle], [data-role="toggle-theme"]').forEach(button => {
      if (button.hasAttribute('data-icon')) button.setAttribute('data-icon', toggleIcon);
    });

    $$('[data-mk-theme-set]').forEach(button => {
      button.classList.toggle('mk-active', normalizeTheme(button.getAttribute('data-mk-theme-set')) === theme);
    });

    emit('mk:themechange', { theme, mode: theme === 'light' ? 'light' : 'dark' });
  };

  const setTheme = name => {
    applyTheme(name, { persist: true });
    return getTheme();
  };

  const toggleTheme = () => {
    const current = getTheme();
    return setTheme(current === 'light' ? state.lastDark : 'light');
  };

  /* ======================================================================
     Páginas y navegación
     ====================================================================== */
  const TRANSITIONS = {
    none: { in: '', out: '' },
    slide: { in: 'mk-slide-in-right', out: 'mk-slide-out-left' },
    slideback: { in: 'mk-slide-in-left', out: 'mk-slide-out-right' },
    fade: { in: 'mk-fade-in', out: '' },
    pop: { in: 'mk-pop-in', out: '' },
    flip: { in: 'mk-flip-in', out: '' }
  };

  // Token por página para invalidar limpiezas de animaciones de salida antiguas
  const leaveSeq = new WeakMap();
  const nextLeaveToken = page => {
    const token = (leaveSeq.get(page) || 0) + 1;
    leaveSeq.set(page, token);
    return token;
  };

  const isPage = element => element && element.nodeType === 1 && element.classList.contains('mk-page');

  const registerPage = page => {
    if (!isPage(page)) return null;
    if (!page.id) page.id = 'mk-page-' + (++state.pageSeq);
    state.pages.set(page.id, page);
    return page;
  };

  const findPage = reference => {
    if (!reference) return null;
    if (isElement(reference)) return isPage(reference) ? registerPage(reference) : null;
    const id = String(reference).trim().replace(/^#\/?/, '');
    if (!id) return null;
    const page = D.getElementById(id);
    return isPage(page) ? page : null;
  };

  const firstPage = () => {
    const first = state.pages.values().next();
    return first.done ? null : first.value;
  };

  const contentOf = page => $('.mk-content', page);

  const safeHistory = (method, id) => {
    try {
      W.history[method]({ mk: true, id }, '', '#' + id);
    } catch (error) { /* file:// u otros entornos sin History API */ }
  };

  const syncTabbar = page => {
    if (!page) return;
    $$('.mk-tab').forEach(tab => {
      const href = tab.getAttribute('href') || '';
      const id = href.includes('#') ? href.slice(href.indexOf('#') + 1) : '';
      tab.classList.toggle('mk-active', id === page.id);
      if (id === page.id) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
  };

  const showPage = (page, options = {}) => {
    if (!isPage(page)) return;
    registerPage(page);
    const previous = state.activePage;
    if (previous === page) return;

    closePanel();
    closeDialog();

    const requested = options.transition || page.getAttribute('data-mk-transition') || 'slide';
    const transitionName = options.reverse ? 'slideback' : requested;
    const transition = TRANSITIONS[transitionName] || TRANSITIONS.none;

    if (previous) {
      previous.classList.remove('mk-active');
      previous.classList.add('mk-leaving');
      previous.style.zIndex = '1';

      const outClass = transition.out;
      if (outClass) previous.classList.add(outClass);

      const leaveToken = nextLeaveToken(previous);
      let done = false;
      const onOutEnd = event => {
        if (event.target === previous) cleanup();
      };
      const cleanup = () => {
        if (done) return;
        done = true;
        // Si la página ya volvió a activarse (o salió de nuevo), esta limpieza quedó obsoleta
        if (leaveSeq.get(previous) !== leaveToken) return;
        previous.classList.remove('mk-leaving');
        if (outClass) previous.classList.remove(outClass);
        previous.style.zIndex = '';
        previous.removeEventListener('animationend', onOutEnd);
      };
      if (outClass) previous.addEventListener('animationend', onOutEnd);
      W.setTimeout(cleanup, outClass ? 650 : 420);
    }

    // Si la página volvió a activarse mientras aún se limpiaba una salida anterior, se reinicia su estado
    nextLeaveToken(page);
    page.classList.remove('mk-leaving', 'mk-slide-out-left', 'mk-slide-out-right');
    page.style.zIndex = '2';
    page.classList.add('mk-active');

    if (transition.in) {
      const inClass = transition.in;
      page.classList.add(inClass);
      let done = false;
      const onInEnd = event => {
        if (event.target === page) cleanup();
      };
      const cleanup = () => {
        if (done) return;
        done = true;
        page.classList.remove(inClass);
        page.removeEventListener('animationend', onInEnd);
      };
      page.addEventListener('animationend', onInEnd);
      W.setTimeout(cleanup, 650);
    }

    const content = contentOf(page);
    if (content) content.scrollTop = 0;

    state.activePage = page;
    syncTabbar(page);
    emit('mk:pagechange', { from: previous, to: page, transition: transitionName });

    if (options.updateHistory !== false) {
      state.stack.push(page.id);
      if (W.location.hash !== '#' + page.id) safeHistory('pushState', page.id);
      else safeHistory('replaceState', page.id);
    }
  };

  const go = (target, options) => {
    const page = findPage(target);
    if (page) {
      showPage(page, options);
    } else if (typeof target === 'string' && target) {
      W.location.hash = target.startsWith('#') ? target : '#' + target;
    }
  };

  const loadPage = (url, transition) =>
    fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.text();
      })
      .then(html => {
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        const incoming = parsed.querySelector('.mk-page');
        if (!incoming) {
          W.location.href = url;
          return;
        }
        const existing = incoming.id ? findPage(incoming.id) : null;
        if (existing) {
          showPage(existing, { transition: transition || 'slide' });
          return;
        }
        const page = D.importNode(incoming, true);
        registerPage(page);
        D.body.appendChild(page);
        initRanges(page);
        showPage(page, { transition: transition || 'slide' });
        emit('mk:pageload', { page, url });
      })
      .catch(() => { W.location.href = url; });

  const onPopState = () => {
    const target = findPage(W.location.hash) || findPage(state.stack[0]) || firstPage();
    if (!target || target === state.activePage) return;
    const index = state.stack.lastIndexOf(target.id);
    state.stack = index >= 0 ? state.stack.slice(0, index + 1) : [target.id];
    showPage(target, { transition: 'slideback', updateHistory: false });
  };

  /* ======================================================================
     Paneles y diálogos
     ====================================================================== */
  const resolveTarget = (value, expectedClass) => {
    if (isElement(value)) {
      return !expectedClass || value.classList.contains(expectedClass) ? value : null;
    }
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return null;
    let element = null;
    if (raw.startsWith('#')) {
      element = D.getElementById(raw.slice(1));
    } else if (/^[.\[]/.test(raw)) {
      try { element = $(raw); } catch (error) { element = null; }
    } else {
      element = D.getElementById(raw);
      if (!element) {
        try { element = $(raw); } catch (error) { element = null; }
      }
    }
    if (!element) return null;
    if (expectedClass && !element.classList.contains(expectedClass)) return null;
    return element;
  };

  const ensureBackdrop = () => {
    if (state.backdrop) return state.backdrop;
    const backdrop = D.createElement('div');
    backdrop.className = 'mk-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    D.body.appendChild(backdrop);
    state.backdrop = backdrop;
    return backdrop;
  };

  const openPanel = reference => {
    const panel = resolveTarget(reference, 'mk-panel');
    if (!panel || state.panel === panel) return;
    if (state.panel) closePanel();
    if (state.dialog) closeDialog();
    panel.classList.add('mk-open');
    panel.setAttribute('aria-hidden', 'false');
    ensureBackdrop().classList.add('mk-open');
    state.panel = panel;
    emit('mk:panelopen', { panel });
  };

  const closePanel = () => {
    const panel = state.panel;
    if (!panel) return;
    panel.classList.remove('mk-open');
    panel.setAttribute('aria-hidden', 'true');
    if (state.backdrop) state.backdrop.classList.remove('mk-open');
    state.panel = null;
    emit('mk:panelclose', { panel });
  };

  const openDialog = reference => {
    const dialog = resolveTarget(reference, 'mk-dialog');
    if (!dialog) return;
    if (state.panel) closePanel();
    if (state.dialog && state.dialog !== dialog) closeDialog();
    dialog.classList.add('mk-open');
    dialog.setAttribute('aria-hidden', 'false');
    state.dialog = dialog;
    emit('mk:dialogopen', { dialog });
  };

  const closeDialog = () => {
    const dialog = state.dialog;
    if (!dialog) return;
    dialog.classList.remove('mk-open');
    dialog.setAttribute('aria-hidden', 'true');
    state.dialog = null;
    emit('mk:dialogclose', { dialog });
  };

  /* ======================================================================
     Toasts
     ====================================================================== */
  const toast = (message, options = {}) => {
    let region = $('.mk-toast-region');
    if (!region) {
      region = D.createElement('div');
      region.className = 'mk-toast-region';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      D.body.appendChild(region);
    }
    const element = D.createElement('div');
    element.className = 'mk-toast';
    if (options.type) element.classList.add('mk-toast-' + options.type);
    element.textContent = String(message == null ? '' : message);
    region.appendChild(element);

    let removed = false;
    const dismiss = () => {
      if (removed) return;
      removed = true;
      element.classList.add('mk-leaving');
      const finish = () => element.remove();
      element.addEventListener('animationend', finish, { once: true });
      W.setTimeout(finish, 500);
    };
    element.addEventListener('click', dismiss);

    const duration = typeof options.duration === 'number' ? options.duration : 2600;
    if (duration > 0) W.setTimeout(dismiss, Math.max(600, duration));
    return element;
  };

  /* ======================================================================
     Formularios, rangos y colapsables
     ====================================================================== */
  const initForms = () => {
    D.addEventListener('submit', event => {
      const form = event.target;
      if (!form || form.tagName !== 'FORM') return;

      // Solo se gestionan los formularios MobilKit; el resto (islas, librerías externas)
      // conserva el envío nativo del navegador.
      if (form.closest('[data-mk-island]')) return;
      const managed = form.classList.contains('mk-form') ||
        form.hasAttribute('data-mk-form') ||
        form.getAttribute('data-mk-ajax') === 'true';
      if (!managed) return;

      const data = new FormData(form);
      const submitEvent = new CustomEvent('mk:formsubmit', {
        detail: { form, data },
        bubbles: true,
        cancelable: true
      });
      form.dispatchEvent(submitEvent);

      if (submitEvent.defaultPrevented) {
        event.preventDefault();
        return;
      }

      if (form.getAttribute('data-mk-native') === 'true' && form.getAttribute('data-mk-ajax') !== 'true') {
        return; // envío nativo del navegador
      }

      event.preventDefault();

      if (form.getAttribute('data-mk-ajax') !== 'true') return;

      const method = (form.getAttribute('method') || 'GET').toUpperCase();
      const action = form.getAttribute('action') || W.location.href;
      const options = { method, headers: { 'X-Requested-With': 'XMLHttpRequest' } };
      let url = action;

      if (method === 'GET') {
        const query = new URLSearchParams(data).toString();
        if (query) url += (url.includes('?') ? '&' : '?') + query;
      } else {
        options.body = data;
      }

      fetch(url, options)
        .then(response => {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.text();
        })
        .then(text => {
          emit('mk:formsuccess', { form, data, response: text });
        })
        .catch(error => {
          emit('mk:formerror', { form, data, error });
        });
    });
  };

  const updateRange = input => {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const value = Number(input.value);
    const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--mk-range-pct', Math.max(0, Math.min(100, percent)).toFixed(1) + '%');
    const output = input.nextElementSibling;
    if (output && output.tagName === 'OUTPUT') output.textContent = input.value;
  };

  const initRanges = root => {
    $$('.mk-range', root || D).forEach(updateRange);
  };

  const initMisc = () => {
    D.addEventListener('input', event => {
      const target = event.target;
      if (target && target.classList && target.classList.contains('mk-range')) updateRange(target);
    });

    // details/summary nativo: emite mk:collapsible
    D.addEventListener('toggle', event => {
      const target = event.target;
      if (target && target.classList && target.classList.contains('mk-collapse')) {
        emit('mk:collapsible', { el: target, open: target.open });
      }
    }, true);
  };

  /* ======================================================================
     Clics globales (navegación, paneles, diálogos, tema)
     ====================================================================== */
  const ACTIONABLE = 'a, button, [data-mk-panel], [data-mk-dialog], [data-mk-back], ' +
    '[data-mk-theme-toggle], [data-mk-theme-set], [data-mk-close-panel], [data-mk-close-dialog], ' +
    '[data-role="toggle-theme"]';

  const isExternalLink = anchor => {
    if (anchor.hasAttribute('download')) return true;
    if (anchor.getAttribute('rel') === 'external') return true;
    if (anchor.getAttribute('target') && anchor.getAttribute('target') !== '_self') return true;
    if (anchor.getAttribute('data-mk-ajax') === 'false') return true;
    const href = anchor.getAttribute('href') || '';
    return /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
  };

  const handleClick = event => {
    const target = event.target;
    if (!target || !target.closest) return;

    // Zona de escape: MobilKit no interfiere con lo que haya dentro de una isla
    if (target.closest('[data-mk-island]')) return;

    // Clic en el fondo atenuado de un panel o en el overlay de un diálogo
    if (state.panel && target.classList.contains('mk-backdrop')) {
      closePanel();
      return;
    }
    if (state.dialog && target.classList.contains('mk-dialog')) {
      closeDialog();
      return;
    }

    const element = target.closest(ACTIONABLE);
    if (!element) return;

    if (element.matches('[data-mk-theme-toggle], [data-role="toggle-theme"]')) {
      event.preventDefault();
      toggleTheme();
      return;
    }

    if (element.matches('[data-mk-theme-set]')) {
      event.preventDefault();
      setTheme(element.getAttribute('data-mk-theme-set'));
      return;
    }

    if (element.matches('[data-mk-close-panel]')) {
      event.preventDefault();
      closePanel();
      return;
    }

    if (element.matches('[data-mk-close-dialog]')) {
      event.preventDefault();
      closeDialog();
      return;
    }

    if (element.matches('[data-mk-dialog]')) {
      event.preventDefault();
      openDialog(element.getAttribute('data-mk-dialog') || element.getAttribute('href'));
      return;
    }

    if (element.matches('[data-mk-panel]')) {
      event.preventDefault();
      openPanel(element.getAttribute('data-mk-panel') || element.getAttribute('href'));
      return;
    }

    if (element.matches('[data-mk-back]')) {
      event.preventDefault();
      if (state.stack.length > 1) {
        W.history.back();
      } else {
        const fallback = findPage(element.getAttribute('href')) || firstPage();
        if (fallback) showPage(fallback, { transition: 'slideback' });
      }
      return;
    }

    const anchor = element.closest('a');
    if (!anchor || isExternalLink(anchor)) return;

    const href = anchor.getAttribute('href') || '';
    if (!href || href === '#') return;

    const page = href.includes('#') ? findPage(href.slice(href.indexOf('#'))) : null;
    if (page) {
      event.preventDefault();
      const transition = anchor.getAttribute('data-mk-transition') || undefined;
      const reverse = anchor.getAttribute('data-mk-direction') === 'reverse';
      showPage(page, { transition, reverse });
      return;
    }

    if (anchor.getAttribute('data-mk-ajax') === 'true') {
      event.preventDefault();
      loadPage(href, anchor.getAttribute('data-mk-transition') || undefined);
    }
  };

  const handleKeydown = event => {
    if (event.key !== 'Escape' && event.key !== 'Esc') return;
    if (state.dialog) {
      closeDialog();
    } else if (state.panel) {
      closePanel();
    }
  };

  /* ======================================================================
     Onda al pulsar (ripple)
     ====================================================================== */
  const RIPPLE_TARGETS = '.mk-btn, .mk-fab, .mk-tab, .mk-list-item, .mk-chip';

  const handlePointerDown = event => {
    if (event.button !== undefined && event.button !== 0) return;
    if (D.documentElement.getAttribute('data-mk-ripple') === 'false') return;
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-mk-island]')) return;
    const host = target.closest(RIPPLE_TARGETS);
    if (!host || host.disabled || host.getAttribute('data-mk-ripple') === 'false') return;

    const rect = host.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.8;
    const ripple = D.createElement('span');
    ripple.className = 'mk-ripple';
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
    host.appendChild(ripple);

    let removed = false;
    const remove = () => {
      if (removed) return;
      removed = true;
      ripple.remove();
    };
    ripple.addEventListener('animationend', remove, { once: true });
    W.setTimeout(remove, 900);
  };

  /* ======================================================================
     Gestos y overscroll (comportamiento tipo app)
     ====================================================================== */
  // Zonas donde se respetan los gestos nativos (pinch-zoom, etc.):
  // data-mk-island o data-mk-gestures="native" (también en <html> para desactivarlo todo)
  const isNativeGestureZone = target => !!(
    target && target.closest && target.closest('[data-mk-island], [data-mk-gestures="native"]')
  );

  const initGestures = () => {
    const blockPinch = event => {
      if (event.defaultPrevented) return;
      if (!event.touches || event.touches.length <= 1) return;
      if (isNativeGestureZone(event.target)) return;
      event.preventDefault();
    };

    D.addEventListener('touchstart', blockPinch, { passive: false });
    D.addEventListener('touchmove', blockPinch, { passive: false });

    const blockNativeGesture = event => {
      if (isNativeGestureZone(event.target)) return;
      event.preventDefault();
    };
    D.addEventListener('gesturestart', blockNativeGesture, { passive: false });
    D.addEventListener('gesturechange', blockNativeGesture, { passive: false });

    D.addEventListener('wheel', event => {
      const target = event.target;
      if (!target || !target.closest) return;
      if (target.closest('[data-mk-island]')) return;

      const scroller = target.closest('.mk-content, .mk-panel');
      if (!scroller) return; // fuera de un área MobilKit: no se interfiere

      // Si hay un contenedor desplazable interno (por ejemplo, de otra librería), se respeta
      let node = target;
      while (node && node !== scroller) {
        if (node.nodeType === 1) {
          const overflowY = W.getComputedStyle(node).overflowY;
          if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1) return;
        }
        node = node.parentElement;
      }

      const atTop = scroller.scrollTop <= 0;
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      if ((atTop && event.deltaY < 0) || (atBottom && event.deltaY > 0)) event.preventDefault();
    }, { passive: false });

    W.addEventListener('scroll', () => {
      if (W.scrollY !== 0) W.scrollTo(0, 0);
    }, { passive: true });
  };

  /* ======================================================================
     Observador de contenido dinámico
     ====================================================================== */
  const observeDynamicContent = () => {
    if (typeof W.MutationObserver !== 'function') return;
    const observer = new W.MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (!node || node.nodeType !== 1) return;
          if (isPage(node)) registerPage(node);
          $$('.mk-page', node).forEach(registerPage);
          if (node.classList.contains('mk-range')) updateRange(node);
          $$('.mk-range', node).forEach(updateRange);
        });
      });
    });
    observer.observe(D.body, { childList: true, subtree: true });
  };

  /* ======================================================================
     Arranque
     ====================================================================== */
  const boot = () => {
    if (state.initialized) return;
    state.initialized = true;

    try {
      if ('scrollRestoration' in W.history) W.history.scrollRestoration = 'manual';
    } catch (error) { /* sin soporte */ }

    // Registrar páginas existentes
    $$('.mk-page').forEach(registerPage);

    // Tema inicial: preferencia guardada (si está permitido) > atributo HTML > dark
    const attrTheme = D.documentElement.getAttribute('data-mk-theme');
    const storedTheme = canPersist() ? readStoredTheme() : null;
    const initialTheme = isKnownTheme(storedTheme) ? normalizeTheme(storedTheme) : normalizeTheme(attrTheme);
    const attrNormalized = normalizeTheme(attrTheme);
    state.lastDark = attrNormalized !== 'light' ? attrNormalized : 'dark';
    if (canPersist()) {
      const storedLastDark = readStoredLastDark();
      if (isKnownTheme(storedLastDark) && normalizeTheme(storedLastDark) !== 'light') {
        state.lastDark = normalizeTheme(storedLastDark);
      }
    }
    applyTheme(initialTheme, { persist: false });

    // Accesibilidad inicial de capas
    $$('.mk-panel, .mk-dialog').forEach(layer => {
      layer.setAttribute('aria-hidden', layer.classList.contains('mk-open') ? 'false' : 'true');
    });

    initForms();
    initMisc();
    initRanges();
    initGestures();

    D.addEventListener('click', handleClick);
    D.addEventListener('keydown', handleKeydown);

    const reduceMotion = typeof W.matchMedia === 'function' &&
      W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) D.addEventListener('pointerdown', handlePointerDown);

    W.addEventListener('popstate', onPopState);
    observeDynamicContent();

    // Página inicial
    const initial = findPage(W.location.hash) || firstPage();
    if (initial) {
      state.stack = [initial.id];
      showPage(initial, { transition: 'none', updateHistory: false });
      if (W.location.hash !== '#' + initial.id) safeHistory('replaceState', initial.id);
    }

    emit('mk:ready', { version: VERSION });
  };

  /* ======================================================================
     API pública
     ====================================================================== */
  const MK = {
    version: VERSION,
    themes: THEME_NAMES.slice(),

    // Navegación
    showPage: (target, options) => {
      const page = findPage(target);
      if (page) showPage(page, options);
    },
    go,
    loadPage,

    // Capas
    openPanel,
    closePanel,
    openDialog,
    closeDialog,

    // Tema
    setTheme,
    toggleTheme,
    getTheme,

    // Utilidades
    toast,
    on,
    off,
    emit,
    // Ejecuta fn cuando el framework ya arrancó (o de inmediato si ya estaba listo)
    ready: fn => {
      if (typeof fn !== 'function') return;
      if (state.initialized) fn(MK);
      else D.addEventListener('mk:ready', () => fn(MK), { once: true });
    },
    refresh: () => {
      $$('.mk-page').forEach(registerPage);
      initRanges();
    }
  };

  W.MobilKit = MK;

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window, document);

(() => {
  'use strict';

  const WA_PLACEHOLDER = '6281234567890';
  const WA_E164_RE = /^[1-9]\d{6,14}$/;

  const GALLERIES = Object.freeze({
    m8: Object.freeze(['assets/images/m8.webp', 'assets/images/m8-fan.webp', 'assets/images/m8-n.webp'].filter(Boolean)),
  });

  const state = {
    indices: { m8: 0, edge: 0 },
    colors: { m8: 'colorBlack', edge: 'colorBlack' },
    lastFocused: null,
    drawerTrigger: null,
    whatsappNumber: '',
  };

  function tr(key, params) {
    return window.VanyaI18n?.t ? window.VanyaI18n.t(key, params) : key;
  }

  function safeEncode(str) {
    const raw = str == null ? '' : String(str);
    const cleaned = typeof raw.toWellFormed === 'function' ? raw.toWellFormed() : raw;
    try {
      return encodeURIComponent(cleaned);
    } catch {
      return encodeURIComponent(cleaned.replace(/[\uD800-\uDFFF]/g, '\uFFFD'));
    }
  }

  function getConfig() {
    const cfg = window.__VANYA_CONFIG__;
    if (!cfg || typeof cfg !== 'object') {
      return { whatsappNumber: '', storeLinks: { ncom: '', nhnp: '', shinghao: '' } };
    }
    return {
      whatsappNumber: typeof cfg.whatsappNumber === 'string' ? cfg.whatsappNumber.trim() : '',
      storeLinks: {
        ncom: typeof cfg.storeLinks?.ncom === 'string' ? cfg.storeLinks.ncom.trim() : '',
        nhnp: typeof cfg.storeLinks?.nhnp === 'string' ? cfg.storeLinks.nhnp.trim() : '',
        shinghao: typeof cfg.storeLinks?.shinghao === 'string' ? cfg.storeLinks.shinghao.trim() : '',
      },
    };
  }

  function isValidWa(num) {
    return typeof num === 'string' && num !== WA_PLACEHOLDER && WA_E164_RE.test(num);
  }

  function safeHttpsUrl(raw) {
    if (!raw) return '';
    try {
      const u = new URL(raw);
      return u.protocol === 'https:' ? u.href : '';
    } catch {
      return '';
    }
  }

  function applyConfig() {
    const cfg = getConfig();
    const warning = document.getElementById('order-config-warning');
    const submitBtn = document.getElementById('order-submit-btn');

    if (isValidWa(cfg.whatsappNumber)) {
      state.whatsappNumber = cfg.whatsappNumber;
      if (warning) warning.hidden = true;
      if (submitBtn) submitBtn.disabled = false;
    } else {
      state.whatsappNumber = '';
      if (warning) {
        warning.textContent = tr('modal.configMissingWarning');
        warning.hidden = false;
      }
      if (submitBtn) submitBtn.disabled = true;
    }

    for (const key of ['ncom', 'nhnp', 'shinghao']) {
      const href = safeHttpsUrl(cfg.storeLinks[key]);
      for (const el of document.querySelectorAll(`[data-store-link="${key}"]`)) {
        if (href) {
          el.setAttribute('href', href);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
          el.removeAttribute('aria-disabled');
        } else {
          el.removeAttribute('href');
          el.setAttribute('aria-disabled', 'true');
          el.setAttribute('title', tr('stores.unavailable'));
        }
      }
    }
  }

  function renderGallery(gallery) {
    const images = gallery === 'edge' ? GALLERIES.edge : GALLERIES.m8;
    const idx = ((state.indices[gallery] % Math.max(images.length, 1)) + Math.max(images.length, 1)) % Math.max(images.length, 1);
    state.indices[gallery] = idx;

    const imgIds = gallery === 'edge' ? ['edge-carousel-img-main'] : ['m8-carousel-img-main', 'm8-carousel-img-spec'];
    const dotIds = gallery === 'edge' ? ['edge-dots-main'] : ['m8-dots-main', 'm8-dots-spec'];

    for (const id of imgIds) {
      const img = document.getElementById(id);
      if (!img) continue;
      if (images.length === 0) {
        img.removeAttribute('src');
        img.alt = tr('products.emptyGallery');
      } else {
        img.src = images[idx];
        img.alt = tr(`products.${gallery}.imgAlt`);
      }
    }

    const showControls = images.length > 1;
    for (const btn of document.querySelectorAll(`[data-action="slide-product"][data-gallery="${gallery}"]`)) {
      btn.hidden = !showControls;
    }

    for (const id of dotIds) {
      const container = document.getElementById(id);
      if (!container) continue;
      container.textContent = '';
      container.hidden = !showControls;
      if (!showControls) continue;
      images.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = i === idx ? 'carousel__dot is-active' : 'carousel__dot';
        dot.dataset.action = 'slide-product';
        dot.dataset.gallery = gallery;
        dot.dataset.index = String(i);
        dot.setAttribute('aria-label', tr('products.slideDot', { index: i + 1 }));
        container.appendChild(dot);
      });
    }
  }

  function setDrawer(open, trigger) {
    const drawer = document.getElementById('mobile-drawer');
    if (!drawer) return;
    drawer.hidden = !open;
    for (const btn of document.querySelectorAll('[data-action="toggle-drawer"][aria-expanded]')) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (open) {
      state.drawerTrigger = trigger || document.activeElement;
      const first = drawer.querySelector('button, a');
      if (first instanceof HTMLElement) first.focus();
    } else if (state.drawerTrigger instanceof HTMLElement) {
      state.drawerTrigger.focus();
      state.drawerTrigger = null;
    }
  }

  function openDialog(id, trigger) {
    const dialog = document.getElementById(id);
    if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
    state.lastFocused = trigger instanceof HTMLElement ? trigger : document.activeElement;
    dialog.showModal();
  }

  function closeDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog instanceof HTMLDialogElement && dialog.open) dialog.close();
  }

  function initDialogs() {
    for (const id of ['modal-order', 'modal-info']) {
      const dialog = document.getElementById(id);
      if (!(dialog instanceof HTMLDialogElement)) continue;
      dialog.addEventListener('close', () => {
        if (state.lastFocused instanceof HTMLElement && document.contains(state.lastFocused)) {
          state.lastFocused.focus();
        }
        state.lastFocused = null;
      });
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
    }
  }

  function handleActionClick(event) {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    switch (action) {
      case 'toggle-drawer': {
        const drawer = document.getElementById('mobile-drawer');
        if (drawer) setDrawer(drawer.hidden, el);
        break;
      }
      case 'select-flow': {
        const flow = el.dataset.flow;
        for (const tab of document.querySelectorAll('[data-action="select-flow"]')) {
          const active = tab.dataset.flow === flow;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
        }
        for (const panel of document.querySelectorAll('[data-flow-panel]')) {
          panel.hidden = panel.getAttribute('data-flow-panel') !== flow;
        }
        break;
      }
      case 'slide-product': {
        const gallery = el.dataset.gallery === 'edge' ? 'edge' : 'm8';
        if (el.dataset.index !== undefined) {
          state.indices[gallery] = Number.parseInt(el.dataset.index, 10) || 0;
        } else if (el.dataset.dir === 'prev') {
          state.indices[gallery] -= 1;
        } else {
          state.indices[gallery] += 1;
        }
        renderGallery(gallery);
        break;
      }
      case 'pick-color': {
        const gallery = el.dataset.gallery === 'edge' ? 'edge' : 'm8';
        const color = el.dataset.color || '';
        state.colors[gallery] = color;
        for (const chip of document.querySelectorAll(`[data-action="pick-color"][data-gallery="${gallery}"]`)) {
          const active = chip.dataset.color === color;
          chip.classList.toggle('is-selected', active);
          chip.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        break;
      }
      case 'open-order-modal': {
        const productInput = document.getElementById('order-product');
        if (productInput instanceof HTMLInputElement && el.dataset.product) {
          productInput.value = el.dataset.product;
        }
        applyConfig();
        openDialog('modal-order', el);
        break;
      }
      case 'open-modal': {
        const target = el.dataset.target;
        if (target === 'modal-order' || target === 'modal-info') openDialog(target, el);
        break;
      }
      case 'close-modal': {
        const target = el.dataset.target;
        if (target) closeDialog(target);
        break;
      }
      case 'switch-locale': {
        const loc = el.dataset.locale;
        if (loc && window.VanyaI18n) window.VanyaI18n.setLocale(loc);
        break;
      }
      default:
        break;
    }
  }

  function handleOrderSubmit(event) {
    if (event.target?.id !== 'order-form') return;
    event.preventDefault();
    const form = event.target;

    if (!state.whatsappNumber) {
      applyConfig();
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = (document.getElementById('order-name')?.value || '').trim();
    const product = (document.getElementById('order-product')?.value || '').trim();
    const note = (document.getElementById('order-note')?.value || '').trim() || tr('modal.waDefaultNote');

    const msg = tr('modal.waGreeting', { name, product, note });
    const url = `https://wa.me/${state.whatsappNumber}?text=${safeEncode(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    closeDialog('modal-order');
  }

  document.addEventListener('click', handleActionClick);
  document.addEventListener('submit', handleOrderSubmit);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const drawer = document.getElementById('mobile-drawer');
      if (drawer && !drawer.hidden) setDrawer(false);
    }
  });
  document.addEventListener('vanya:locale-change', () => {
    applyConfig();
    renderGallery('m8');
    
  });

  window.addEventListener('DOMContentLoaded', async () => {
    initDialogs();
    if (window.VanyaI18n) await window.VanyaI18n.init();
    applyConfig();
    renderGallery('m8');
    
  });
})();

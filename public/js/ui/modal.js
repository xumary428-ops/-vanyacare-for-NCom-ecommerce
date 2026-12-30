/**
 * Accessible WhatsApp order modal using native <dialog>.
 */
import { CONFIG } from '../config.js';
import { buildWhatsAppUrl, isValidWaNumber } from '../utils/url.js';
import { t } from '../i18n/i18n.js';

export function initOrderModal() {
  const dialog = document.getElementById('modal-order');
  const form = document.getElementById('order-form');
  const nameInput = document.getElementById('order-name');
  const productInput = document.getElementById('order-product');
  const noteInput = document.getElementById('order-note');
  const warningEl = document.getElementById('order-config-warning');
  const errorEl = document.getElementById('order-error');
  const submitBtn = document.getElementById('order-submit');

  if (!dialog || !form) {
    return { open: () => {}, refreshState: () => {} };
  }

  let lastTrigger = null;

  const setError = (msg) => {
    if (!errorEl) return;
    if (msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    } else {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  };

  const refreshState = () => {
    const waReady = isValidWaNumber(CONFIG?.whatsappNumber);
    if (warningEl) warningEl.hidden = waReady;
    if (submitBtn) submitBtn.disabled = !waReady;
  };

  const open = (productName = '') => {
    lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (productInput) productInput.value = productName || t('products.m8.name');
    setError('');
    refreshState();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    nameInput?.focus();
  };

  const close = () => {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  };

  dialog.addEventListener('close', () => {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  for (const closeBtn of dialog.querySelectorAll('[data-action="close-modal"]')) {
    closeBtn.addEventListener('click', close);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    setError('');

    const waNumber = CONFIG?.whatsappNumber || '';
    if (!isValidWaNumber(waNumber)) {
      setError(t('errors.invalidWhatsappConfig'));
      return;
    }

    const name = nameInput?.value.trim() || '';
    if (!name) {
      setError(t('errors.nameRequired'));
      nameInput?.focus();
      return;
    }
    if (name.length < 2) {
      setError(t('errors.nameTooShort'));
      nameInput?.focus();
      return;
    }

    const product = productInput?.value.trim() || t('products.m8.name');
    const note = noteInput?.value.trim() || t('modal.waDefaultNote');
    const message = t('modal.waGreeting', { name, product, note });
    const url = buildWhatsAppUrl(waNumber, message);
    if (!url) {
      setError(t('errors.invalidWhatsappConfig'));
      return;
    }

    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) {
      setError(t('errors.popupBlocked'));
      return;
    }
    close();
  });

  refreshState();
  return { open, close, refreshState };
}

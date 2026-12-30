/**
 * Header & mobile drawer controller with focus management.
 */
import { setLocale } from '../i18n/i18n.js';

export function initHeader() {
  const drawer = document.getElementById('mobile-drawer');
  const openBtn = document.querySelector('[data-action="open-menu"]');
  const closeBtn = document.querySelector('[data-action="close-menu"]');

  const openDrawer = () => {
    if (!drawer) return;
    drawer.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    openBtn?.setAttribute('aria-expanded', 'true');
    (closeBtn || drawer.querySelector('a, button'))?.focus();
  };

  const closeDrawer = ({ restoreFocus = false } = {}) => {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    drawer.setAttribute('aria-hidden', 'true');
    openBtn?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) openBtn?.focus();
  };

  openBtn?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', () => closeDrawer({ restoreFocus: true }));

  drawer?.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('a[href], [data-action="open-order-modal"]')) {
      closeDrawer({ restoreFocus: false });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer && !drawer.hidden) {
      closeDrawer({ restoreFocus: true });
    }
  });

  for (const btn of document.querySelectorAll('[data-action="switch-locale"]')) {
    btn.addEventListener('click', () => {
      const targetLocale = btn.dataset.locale;
      if (targetLocale) {
        setLocale(targetLocale).catch(() => {});
      }
    });
  }
}

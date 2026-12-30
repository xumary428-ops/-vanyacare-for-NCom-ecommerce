/**
 * Official stores directory renderer.
 * Uses honest non-interactive status pills for stores without configured HTTPS URLs.
 */
import { SHOPEE_STORE, STORES } from '../data/catalog.js';
import { CONFIG } from '../config.js';
import { clear, el } from '../utils/dom.js';
import { safeHttpsUrl } from '../utils/url.js';
import { t } from '../i18n/i18n.js';

export function renderStores() {
  const grid = document.getElementById('stores-grid');
  if (!grid) return;
  clear(grid);

  for (const store of STORES) {
    const rawConfigured = CONFIG?.storeLinks?.[store.key] || '';
    const fallbackUrl = store.key === 'ncom' ? SHOPEE_STORE.canonicalUrl : '';
    const validUrl = safeHttpsUrl(rawConfigured) || safeHttpsUrl(fallbackUrl);

    const actionEl = validUrl
      ? el('a', {
          class: 'btn-primary',
          href: validUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          text: t('stores.visitCta'),
        })
      : el('p', {
          class: 'store-status-pill',
          role: 'status',
          text: t('stores.pending'),
        });

    const card = el('article', { class: 'product-card', 'data-store-key': store.key }, [
      el('div', { class: 'product-card__body' }, [
        el('h3', { class: 'product-card__title', text: t(store.nameKey) }),
        el('p', { class: 'product-card__desc', text: t(store.descKey) }),
        el('div', { class: 'product-card__actions mt-auto' }, [actionEl]),
      ]),
    ]);

    grid.appendChild(card);
  }
}

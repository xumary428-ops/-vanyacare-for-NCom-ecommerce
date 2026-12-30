/**
 * VanyaCare for NCom E-Commerce — Application Entrypoint (v1.2.1)
 */
import { initI18n } from './i18n/i18n.js';
import { initHeader } from './ui/header.js';
import { initTabs } from './ui/tabs.js';
import { initCarousels } from './ui/carousel.js';
import { renderLocalProducts, renderShopeeProducts } from './ui/catalog.js';
import { renderStores } from './ui/stores.js';
import { initOrderModal } from './ui/modal.js';

function scrollToM8Detail() {
  const detail = document.getElementById('detail-m8-spec');
  if (detail) {
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    detail.setAttribute('tabindex', '-1');
    detail.focus({ preventScroll: true });
  }
}

async function bootstrap() {
  await initI18n();
  initHeader();
  initTabs();

  const orderModal = initOrderModal();

  const renderAll = () => {
    renderLocalProducts({
      onOrder: (productName) => orderModal.open(productName),
      onDetail: scrollToM8Detail,
    });
    renderShopeeProducts();
    renderStores();
    initCarousels();
    orderModal.refreshState();
  };

  renderAll();

  for (const trigger of document.querySelectorAll('[data-action="open-order-modal"]')) {
    trigger.addEventListener('click', () => {
      orderModal.open(trigger.dataset.product || '');
    });
  }

  document.addEventListener('vanya:locale-change', () => {
    renderAll();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    bootstrap().catch((err) => {
      console.error('[VanyaCare] Bootstrap error:', err);
    });
  });
} else {
  bootstrap().catch((err) => {
    console.error('[VanyaCare] Bootstrap error:', err);
  });
}

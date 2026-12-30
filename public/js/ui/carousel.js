/**
 * Accessible Vanya M8 image carousel with live announcements & dot controls.
 */
import { M8_GALLERY } from '../data/catalog.js';
import { announce, clear, el } from '../utils/dom.js';
import { t } from '../i18n/i18n.js';

export function mountCarousel(root) {
  if (!root || !M8_GALLERY.length) return null;

  const img = root.querySelector('.carousel__img');
  const prevBtn = root.querySelector('.carousel__btn--prev');
  const nextBtn = root.querySelector('.carousel__btn--next');
  const dotsWrap = root.querySelector('.carousel__dots');
  if (!img) return null;

  let index = 0;
  const total = M8_GALLERY.length;

  const syncDots = () => {
    if (!dotsWrap) return;
    clear(dotsWrap);
    for (let i = 0; i < total; i += 1) {
      const isCurrent = i === index;
      const dot = el('button', {
        type: 'button',
        class: `carousel__dot${isCurrent ? ' is-active' : ''}`,
        'aria-label': t('products.slideDot', { index: i + 1 }),
        'aria-current': isCurrent ? 'true' : null,
        onClick: () => goTo(i, { shouldAnnounce: true }),
      });
      dotsWrap.appendChild(dot);
    }
  };

  const goTo = (nextIndex, { shouldAnnounce = false } = {}) => {
    index = ((nextIndex % total) + total) % total;
    img.src = M8_GALLERY[index];
    img.alt = `${t('products.m8.imgAlt')} (${index + 1}/${total})`;
    syncDots();
    if (shouldAnnounce) {
      announce(
        t('a11y.slideChanged', {
          index: index + 1,
          total,
          product: t('products.m8.name'),
        })
      );
    }
  };

  prevBtn?.addEventListener('click', () => goTo(index - 1, { shouldAnnounce: true }));
  nextBtn?.addEventListener('click', () => goTo(index + 1, { shouldAnnounce: true }));

  goTo(0, { shouldAnnounce: false });
  return { refresh: () => goTo(index, { shouldAnnounce: false }) };
}

export function initCarousels() {
  const controllers = [];
  for (const root of document.querySelectorAll('[data-carousel="m8"]')) {
    const ctrl = mountCarousel(root);
    if (ctrl) controllers.push(ctrl);
  }
  return controllers;
}

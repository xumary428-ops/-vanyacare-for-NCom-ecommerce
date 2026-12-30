/**
 * Catalog renderer for local products (including M8 spec banner) and verified Shopee listings.
 * Strictly zero innerHTML; zero fabricated prices, ratings, or sold counts.
 */
import { LOCAL_PRODUCTS, SHOPEE_PRODUCTS, SHOPEE_STORE } from '../data/catalog.js';
import { CONFIG } from '../config.js';
import { clear, el } from '../utils/dom.js';
import { formatDate, formatPriceIdr } from '../utils/format.js';
import { safeHttpsUrl } from '../utils/url.js';
import { getLocale, t } from '../i18n/i18n.js';

let selectedM8ColorKey = 'products.m8.colorBlack';

function buildM8Card(product, { onOrder, onDetail }) {
  const name = t(`${product.i18nKey}.name`);
  const img = el('img', {
    class: 'carousel__img',
    src: product.imageUrl,
    alt: t(`${product.i18nKey}.imgAlt`),
    width: product.width,
    height: product.height,
    loading: 'eager',
    decoding: 'async',
  });

  const media = el('div', { class: 'product-card__media' }, [
    img,
    el('button', {
      type: 'button',
      class: 'carousel__btn carousel__btn--prev',
      'aria-label': t('products.prevSlide'),
      text: '‹',
    }),
    el('button', {
      type: 'button',
      class: 'carousel__btn carousel__btn--next',
      'aria-label': t('products.nextSlide'),
      text: '›',
    }),
  ]);

  const dots = el('div', { class: 'carousel__dots' });

  const mediaWrap = el(
    'div',
    {
      class: 'carousel-shell',
      'data-carousel': 'm8',
      role: 'region',
      'aria-roledescription': 'carousel',
      'aria-label': t('a11y.productCarouselM8'),
    },
    [media, dots]
  );

  const colorButtons = [
    'products.m8.colorCream',
    'products.m8.colorBlack',
    'products.m8.colorWhite',
  ];

  const colorPicker = el('div', { class: 'color-picker', role: 'group', 'aria-label': t('products.m8.colorLabel') }, [
    el('span', { class: 'text-muted', text: `${t('products.m8.colorLabel')}:` }),
    ...colorButtons.map((key) => {
      const isSelected = key === selectedM8ColorKey;
      return el('button', {
        type: 'button',
        class: `color-chip${isSelected ? ' is-selected' : ''}`,
        'aria-pressed': isSelected ? 'true' : 'false',
        text: t(key),
        onClick: (event) => {
          selectedM8ColorKey = key;
          for (const chip of colorPicker.querySelectorAll('.color-chip')) {
            const active = chip === event.currentTarget;
            chip.classList.toggle('is-selected', active);
            chip.setAttribute('aria-pressed', active ? 'true' : 'false');
          }
        },
      });
    }),
  ]);

  const priceText = formatPriceIdr(product.priceIdr, getLocale(), t('products.m8.priceLabel'));

  const body = el('div', { class: 'product-card__body' }, [
    el('p', { class: 'product-card__meta' }, [
      el('span', { class: 'product-card__badge', text: t('products.m8.badge') }),
    ]),
    el('h3', { class: 'product-card__title', text: name }),
    el('p', { class: 'product-card__desc', text: t('products.m8.summary') }),
    colorPicker,
    el('p', { class: 'product-card__color-note', text: t('products.m8.colorNote') }),
    el('p', { class: 'product-card__price', text: priceText }),
    el('div', { class: 'product-card__actions' }, [
      el('button', {
        type: 'button',
        class: 'btn-primary',
        text: t('products.m8.orderCta'),
        onClick: () => onOrder(`${name} (${t(selectedM8ColorKey)})`),
      }),
      el('button', {
        type: 'button',
        class: 'btn-secondary',
        text: t('products.m8.detailCta'),
        onClick: () => onDetail(),
      }),
    ]),
  ]);

  return el('article', { class: 'product-card', 'data-product-id': product.id }, [mediaWrap, body]);
}

function buildStandardCard(product, { onOrder }) {
  const name = t(`${product.i18nKey}.name`);
  const desc = t(`${product.i18nKey}.desc`);
  const ctaKey = product.id === 'mypocket' ? 'products.items.mypocket.cta' : 'products.m8.orderCta';
  const priceText = formatPriceIdr(product.priceIdr, getLocale(), t('products.m8.priceLabel'));

  const media = el('div', { class: 'product-card__media' }, [
    el('img', {
      src: product.imageUrl,
      alt: t(`${product.i18nKey}.imgAlt`),
      width: product.width,
      height: product.height,
      loading: 'lazy',
      decoding: 'async',
    }),
  ]);

  const bodyChildren = [
    el('h3', { class: 'product-card__title', text: name }),
    el('p', { class: 'product-card__desc', text: desc }),
  ];

  if (product.channel === 'offline_confirm') {
    bodyChildren.push(
      el('p', {
        class: 'product-card__channel-note',
        text: t('products.items.mypocket.channelNote'),
      })
    );
  }

  bodyChildren.push(
    el('p', { class: 'product-card__price', text: priceText }),
    el('div', { class: 'product-card__actions' }, [
      el('button', {
        type: 'button',
        class: 'btn-primary',
        text: t(ctaKey),
        onClick: () => onOrder(name),
      }),
    ])
  );

  return el('article', { class: 'product-card', 'data-product-id': product.id }, [
    media,
    el('div', { class: 'product-card__body' }, bodyChildren),
  ]);
}

export function renderLocalProducts({ onOrder, onDetail }) {
  const grid = document.getElementById('local-product-grid');
  if (!grid) return;
  clear(grid);
  for (const product of LOCAL_PRODUCTS) {
    const card =
      product.id === 'm8'
        ? buildM8Card(product, { onOrder, onDetail })
        : buildStandardCard(product, { onOrder });
    grid.appendChild(card);
  }
}

export function renderShopeeProducts() {
  const metaEl = document.getElementById('shopee-meta');
  const grid = document.getElementById('shopee-product-grid');
  const shopCtaWrap = document.getElementById('shopee-store-cta');
  if (!grid) return;

  const locale = getLocale();
  const verifiedDate = formatDate(SHOPEE_STORE.lastVerifiedAt, locale);

  if (metaEl) {
    metaEl.textContent = t('products.shopee.metaSummary', {
      count: SHOPEE_PRODUCTS.length,
      shopId: SHOPEE_STORE.shopId,
      date: verifiedDate,
    });
  }

  clear(grid);
  for (const item of SHOPEE_PRODUCTS) {
    const safeUrl = safeHttpsUrl(item.sourceUrl);
    const priceLabel = formatPriceIdr(item.priceIdr, locale, t('products.shopee.priceFallback'));

    const footerChildren = [el('p', { class: 'shopee-card__status', text: priceLabel })];
    if (safeUrl) {
      footerChildren.push(
        el('a', {
          class: 'btn-secondary',
          href: safeUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          text: t('products.shopee.visitItemCta'),
        })
      );
    }

    const card = el('article', { class: 'shopee-card', 'data-shopee-item-id': item.itemId }, [
      el('div', { class: 'shopee-card__meta' }, [
        el('span', { class: 'shopee-card__tag', text: item.tag }),
        el('span', { class: 'shopee-card__verified', text: t('products.shopee.verifiedLabel') }),
      ]),
      el('h3', { class: 'shopee-card__title', text: item.title }),
      el('p', {
        class: 'shopee-card__id',
        text: `${t('products.shopee.itemIdLabel')}: ${item.itemId}`,
      }),
      el('div', { class: 'shopee-card__footer' }, footerChildren),
    ]);
    grid.appendChild(card);
  }

  if (shopCtaWrap) {
    clear(shopCtaWrap);
    const storeUrl = safeHttpsUrl(CONFIG?.storeLinks?.ncom) || safeHttpsUrl(SHOPEE_STORE.canonicalUrl);
    if (storeUrl) {
      shopCtaWrap.appendChild(
        el('a', {
          class: 'btn-primary',
          href: storeUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          text: t('products.shopee.visitShopCta'),
        })
      );
    }
  }
}

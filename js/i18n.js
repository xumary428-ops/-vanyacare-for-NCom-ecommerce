(() => {
  'use strict';

  const SUPPORTED_LOCALES = Object.freeze(['id-ID', 'en-US']);
  const DEFAULT_LOCALE = 'id-ID';
  const STORAGE_KEY = 'vanya_locale';
  const QUERY_PARAM = 'lang';
  const LOCALES_BASE = './locales';
  const INTERP_RE = /\{([a-zA-Z0-9_.-]+)\}/g;

  const cache = new Map();
  let currentLocale = DEFAULT_LOCALE;
  let initialized = false;

  function normalizeLocale(raw) {
    if (typeof raw !== 'string') return null;
    const cleaned = raw.trim().replace('_', '-');
    if (!cleaned) return null;
    const exact = SUPPORTED_LOCALES.find((l) => l.toLowerCase() === cleaned.toLowerCase());
    if (exact) return exact;
    const prefix = cleaned.split('-')[0].toLowerCase();
    return SUPPORTED_LOCALES.find((l) => l.split('-')[0].toLowerCase() === prefix) || null;
  }

  function detectLocale() {
    try {
      const q = normalizeLocale(new URLSearchParams(window.location.search).get(QUERY_PARAM));
      if (q) return q;
    } catch {}
    try {
      const stored = normalizeLocale(window.localStorage.getItem(STORAGE_KEY));
      if (stored) return stored;
    } catch {}
    const fromCfg = normalizeLocale(window.__VANYA_CONFIG__?.defaultLocale);
    if (fromCfg) return fromCfg;
    try {
      const nav = normalizeLocale(window.navigator.language);
      if (nav) return nav;
    } catch {}
    return DEFAULT_LOCALE;
  }

  async function fetchLocale(locale) {
    if (cache.has(locale)) return cache.get(locale);
    const res = await fetch(`${LOCALES_BASE}/${encodeURIComponent(locale)}.json`, {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error(`Invalid locale JSON: ${locale}`);
    }
    cache.set(locale, data);
    return data;
  }

  async function loadWithFallback(target) {
    const loc = normalizeLocale(target) || DEFAULT_LOCALE;
    try {
      await fetchLocale(loc);
      return loc;
    } catch {
      if (loc !== DEFAULT_LOCALE) {
        try {
          await fetchLocale(DEFAULT_LOCALE);
        } catch {}
      }
      if (!cache.has(DEFAULT_LOCALE)) cache.set(DEFAULT_LOCALE, Object.create(null));
      return DEFAULT_LOCALE;
    }
  }

  function lookup(dict, key) {
    if (!dict || typeof key !== 'string' || !key) return undefined;
    const parts = key.split('.');
    let node = dict;
    for (const part of parts) {
      if (!node || typeof node !== 'object' || !Object.prototype.hasOwnProperty.call(node, part)) {
        return undefined;
      }
      node = node[part];
    }
    return typeof node === 'string' ? node : undefined;
  }

  function t(key, params) {
    let val = lookup(cache.get(currentLocale), key);
    if (val === undefined && currentLocale !== DEFAULT_LOCALE) {
      val = lookup(cache.get(DEFAULT_LOCALE), key);
    }
    if (val === undefined) return typeof key === 'string' ? key : '';
    if (!params || typeof params !== 'object') return val;
    return val.replace(INTERP_RE, (m, token) =>
      Object.prototype.hasOwnProperty.call(params, token) ? String(params[token] ?? '') : m
    );
  }

  function applyAttr(root, attr, targetAttr) {
    const nodes = root.querySelectorAll ? [...root.querySelectorAll(`[${attr}]`)] : [];
    for (const el of nodes) {
      const key = el.getAttribute(attr);
      if (!key) continue;
      const value = t(key);
      if (targetAttr === 'textContent') el.textContent = value;
      else el.setAttribute(targetAttr, value);
    }
  }

  function applyTranslations(root = document) {
    applyAttr(root, 'data-i18n', 'textContent');
    applyAttr(root, 'data-i18n-alt', 'alt');
    applyAttr(root, 'data-i18n-aria-label', 'aria-label');
    applyAttr(root, 'data-i18n-placeholder', 'placeholder');
    applyAttr(root, 'data-i18n-title', 'title');

    if (root === document) {
      document.documentElement.lang = currentLocale;
      const titleText = t('meta.title');
      if (titleText && titleText !== 'meta.title') document.title = titleText;
    }

    const buttons = root.querySelectorAll('[data-action="switch-locale"]');
    for (const btn of buttons) {
      const loc = normalizeLocale(btn.dataset.locale);
      btn.setAttribute('aria-pressed', loc === currentLocale ? 'true' : 'false');
    }
  }

  function formatDate(date, options) {
    const parsed = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(parsed.getTime())) return '';
    return new Intl.DateTimeFormat(currentLocale, options || { year: 'numeric', month: 'long', day: 'numeric' }).format(parsed);
  }

  function formatCurrency(amount, currency) {
    const n = Number(amount);
    if (!Number.isFinite(n)) return '';
    const curr = currency || (currentLocale === 'en-US' ? 'USD' : 'IDR');
    const opts = { style: 'currency', currency: curr };
    if (curr === 'IDR') {
      opts.minimumFractionDigits = 0;
      opts.maximumFractionDigits = 0;
    }
    return new Intl.NumberFormat(currentLocale, opts).format(n);
  }

  async function setLocale(locale) {
    currentLocale = await loadWithFallback(locale);
    try { window.localStorage.setItem(STORAGE_KEY, currentLocale); } catch {}
    applyTranslations(document);
    document.dispatchEvent(new CustomEvent('vanya:locale-change', { detail: { locale: currentLocale } }));
    return currentLocale;
  }

  async function init() {
    if (initialized) {
      applyTranslations(document);
      return currentLocale;
    }
    const target = detectLocale();
    if (target !== DEFAULT_LOCALE) {
      try { await fetchLocale(DEFAULT_LOCALE); } catch {}
    }
    currentLocale = await loadWithFallback(target);
    initialized = true;
    applyTranslations(document);
    document.dispatchEvent(new CustomEvent('vanya:locale-change', { detail: { locale: currentLocale } }));
    return currentLocale;
  }

  window.VanyaI18n = Object.freeze({
    init,
    setLocale,
    t,
    applyTranslations,
    getLocale: () => currentLocale,
    formatDate,
    formatCurrency,
  });
})();

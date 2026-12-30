/**
 * VanyaCare for NCom — Localization Engine (v1.2.1)
 * Native ES module using module-relative URL resolution.
 */
import { CONFIG } from '../config.js';
import { announce } from '../utils/dom.js';

const SUPPORTED_LOCALES = Object.freeze(['id-ID', 'en-US']);
const FALLBACK_LOCALE = 'id-ID';
const STORAGE_KEY = 'vanya_locale';
const QUERY_PARAM = 'lang';
const INTERP_RE = /\{([a-zA-Z0-9_.-]+)\}/g;

const cache = new Map();
let currentLocale = FALLBACK_LOCALE;
let initialized = false;

function normalizeLocale(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/_/g, '-');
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
  const fromCfg = normalizeLocale(CONFIG?.defaultLocale);
  if (fromCfg) return fromCfg;
  try {
    const nav = normalizeLocale(window.navigator.language);
    if (nav) return nav;
  } catch {}
  return FALLBACK_LOCALE;
}

async function fetchLocale(locale) {
  if (cache.has(locale)) return cache.get(locale);
  const url = new URL(`../../locales/${encodeURIComponent(locale)}.json`, import.meta.url);
  const res = await fetch(url, {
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
  const loc = normalizeLocale(target) || FALLBACK_LOCALE;
  try {
    await fetchLocale(loc);
    return loc;
  } catch {
    if (loc !== FALLBACK_LOCALE) {
      try { await fetchLocale(FALLBACK_LOCALE); } catch {}
    }
    if (!cache.has(FALLBACK_LOCALE)) cache.set(FALLBACK_LOCALE, Object.create(null));
    return FALLBACK_LOCALE;
  }
}

function lookup(dict, key) {
  if (!dict || typeof key !== 'string' || !key) return undefined;
  let node = dict;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object' || !Object.prototype.hasOwnProperty.call(node, part)) {
      return undefined;
    }
    node = node[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export function t(key, params) {
  let val = lookup(cache.get(currentLocale), key);
  if (val === undefined && currentLocale !== FALLBACK_LOCALE) {
    val = lookup(cache.get(FALLBACK_LOCALE), key);
  }
  if (val === undefined) return typeof key === 'string' ? key : '';
  if (!params || typeof params !== 'object') return val;
  return val.replace(INTERP_RE, (match, token) =>
    Object.prototype.hasOwnProperty.call(params, token) ? String(params[token] ?? '') : match
  );
}

export function getLocale() {
  return currentLocale;
}

function applyAttr(root, attr, targetAttr) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  for (const el of root.querySelectorAll(`[${attr}]`)) {
    const key = el.getAttribute(attr);
    if (!key) continue;
    const value = t(key);
    if (value === key) continue;
    if (targetAttr === 'textContent') el.textContent = value;
    else el.setAttribute(targetAttr, value);
  }
}

export function applyTranslations(root = document) {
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

  for (const btn of root.querySelectorAll('[data-action="switch-locale"]')) {
    const loc = normalizeLocale(btn.dataset.locale);
    btn.setAttribute('aria-pressed', loc === currentLocale ? 'true' : 'false');
  }
}

export async function setLocale(locale) {
  currentLocale = await loadWithFallback(locale);
  try { window.localStorage.setItem(STORAGE_KEY, currentLocale); } catch {}
  applyTranslations(document);
  announce(t('a11y.localeSwitched'));
  document.dispatchEvent(new CustomEvent('vanya:locale-change', { detail: { locale: currentLocale } }));
  return currentLocale;
}

export async function initI18n() {
  if (initialized) {
    applyTranslations(document);
    return currentLocale;
  }
  const target = detectLocale();
  if (target !== FALLBACK_LOCALE) {
    try { await fetchLocale(FALLBACK_LOCALE); } catch {}
  }
  currentLocale = await loadWithFallback(target);
  initialized = true;
  applyTranslations(document);
  return currentLocale;
}

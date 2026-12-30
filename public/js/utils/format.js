/**
 * Null-safe formatting helpers.
 * Never coerces null/undefined/invalid values to 0 or "Rp 0".
 */

const DEFAULT_LOCALE = 'id-ID';

function normalizeLocale(locale) {
  return typeof locale === 'string' && locale.trim() ? locale.trim() : DEFAULT_LOCALE;
}

export function formatPriceIdr(value, locale = DEFAULT_LOCALE, fallbackText = '') {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return fallbackText;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) return fallbackText;
  return new Intl.NumberFormat(normalizeLocale(locale), {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(iso, locale = DEFAULT_LOCALE, options) {
  if (iso === null || iso === undefined || iso === '') return '';
  const date = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(
    normalizeLocale(locale),
    options ?? { year: 'numeric', month: 'short', day: 'numeric' }
  ).format(date);
}

export function formatCount(value, locale = DEFAULT_LOCALE, fallbackText = '') {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return fallbackText;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) return fallbackText;
  return new Intl.NumberFormat(normalizeLocale(locale)).format(num);
}

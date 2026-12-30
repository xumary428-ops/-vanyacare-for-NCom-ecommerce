/**
 * URL and WhatsApp link safety utilities.
 */

export const WA_PLACEHOLDER = '6281234567890';
const WA_NUMBER_PATTERN = /^[1-9]\d{6,14}$/;

export function safeHttpsUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
}

export function safeEncode(str) {
  if (str === null || str === undefined) return '';
  const raw = String(str);
  const cleaned = typeof raw.toWellFormed === 'function' ? raw.toWellFormed() : raw;
  try {
    return encodeURIComponent(cleaned);
  } catch {
    return encodeURIComponent(cleaned.replace(/[\uD800-\uDFFF]/g, '\uFFFD'));
  }
}

export function isValidWaNumber(num) {
  if (typeof num !== 'string' && typeof num !== 'number') return false;
  const trimmed = String(num).trim();
  return Boolean(trimmed && trimmed !== WA_PLACEHOLDER && WA_NUMBER_PATTERN.test(trimmed));
}

export function buildWhatsAppUrl(waNumber, message = '') {
  if (!isValidWaNumber(waNumber)) return null;
  const baseUrl = `https://wa.me/${String(waNumber).trim()}`;
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';
  return safeHttpsUrl(trimmedMessage ? `${baseUrl}?text=${safeEncode(trimmedMessage)}` : baseUrl);
}

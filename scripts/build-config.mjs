import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const OUTPUT_PATH = path.join(ROOT_DIR, 'config.js');

const PLACEHOLDER_WA = '6281234567890';
const WA_RE = /^[1-9]\d{6,14}$/;
const SUPPORTED_LOCALES = new Set(['id-ID', 'en-US']);

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function validateHttpsUrl(raw, keyName) {
  const val = (raw || '').trim();
  if (!val) return '';
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== 'https:') {
      console.warn(`[build-config] ${keyName} diabaikan karena harus diawali https://`);
      return '';
    }
    return parsed.href;
  } catch {
    console.warn(`[build-config] ${keyName} diabaikan karena format URL tidak valid.`);
    return '';
  }
}

loadDotEnv(ENV_PATH);

const rawWa = (process.env.WHATSAPP_NUMBER || '').trim();
let whatsappNumber = '';
if (!rawWa) {
  console.warn('[build-config] WHATSAPP_NUMBER belum diisi. Tombol pesan WA akan dinonaktifkan (fail-safe).');
} else if (rawWa === PLACEHOLDER_WA || !WA_RE.test(rawWa)) {
  console.warn('[build-config] WHATSAPP_NUMBER tidak valid atau masih placeholder. Gunakan format E.164 tanpa tanda +.');
} else {
  whatsappNumber = rawWa;
}

const rawLocale = (process.env.DEFAULT_LOCALE || 'id-ID').trim();
const defaultLocale = SUPPORTED_LOCALES.has(rawLocale) ? rawLocale : 'id-ID';
if (!SUPPORTED_LOCALES.has(rawLocale)) {
  console.warn(`[build-config] DEFAULT_LOCALE "${rawLocale}" tidak didukung; fallback ke "id-ID".`);
}

const deploymentEnv = (process.env.DEPLOYMENT_ENV || 'production').trim() || 'production';

const config = {
  whatsappNumber,
  defaultLocale,
  deploymentEnv,
  storeLinks: {
    ncom: validateHttpsUrl(process.env.STORE_SHOPEE_NCOM_URL, 'STORE_SHOPEE_NCOM_URL'),
    nhnp: validateHttpsUrl(process.env.STORE_SHOPEE_NHNP_URL, 'STORE_SHOPEE_NHNP_URL'),
    shinghao: validateHttpsUrl(process.env.STORE_SHOPEE_SHINGHAO_URL, 'STORE_SHOPEE_SHINGHAO_URL'),
  },
};

const banner = '// GENERATED FILE — DO NOT EDIT OR COMMIT.\n// Dibuat oleh scripts/build-config.mjs dari Environment Variables (Twelve-Factor Factor III).\n';
const content = `${banner}window.__VANYA_CONFIG__ = Object.freeze(${JSON.stringify(config, null, 2)});\n`;

fs.writeFileSync(OUTPUT_PATH, content, 'utf8');
console.log(`[build-config] config.js berhasil dibuat (env=${deploymentEnv}, locale=${defaultLocale}, waConfigured=${Boolean(whatsappNumber)}).`);

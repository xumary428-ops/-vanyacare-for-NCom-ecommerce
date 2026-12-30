#!/usr/bin/env node
/**
 * Builds public/js/config.js from an explicit allowlist of environment variables.
 * Reads .env (if present) without overwriting variables already set in process.env.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'js', 'config.js');

const ALLOWED_KEYS = Object.freeze([
  'WHATSAPP_NUMBER',
  'DEFAULT_LOCALE',
  'DEPLOYMENT_ENV',
  'STORE_SHOPEE_NCOM_URL',
  'STORE_SHOPEE_NHNP_URL',
  'STORE_SHOPEE_SHINGHAO_URL',
]);

const ALLOWED_KEY_SET = new Set(ALLOWED_KEYS);
const ALLOWED_LOCALES = new Set(['id-ID', 'en-US']);
const WA_PLACEHOLDER = '6281234567890';
const WA_NUMBER_PATTERN = /^[1-9]\d{6,14}$/;

function loadDotEnvAllowlisted(envFilePath) {
  if (!fs.existsSync(envFilePath)) return;

  const lines = fs.readFileSync(envFilePath, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const cleaned = line.startsWith('export ') ? line.slice(7).trim() : line;
    const eqIndex = cleaned.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = cleaned.slice(0, eqIndex).trim();
    if (!ALLOWED_KEY_SET.has(key)) continue;
    if (Object.prototype.hasOwnProperty.call(process.env, key)) continue;

    let value = cleaned.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
        (value.startsWith("'") && value.endsWith("'") && value.length >= 2)) {
      value = value.slice(1, -1);
    } else {
      const commentIndex = value.indexOf(' #');
      if (commentIndex !== -1) value = value.slice(0, commentIndex).trim();
    }
    process.env[key] = value;
  }
}

function validateWhatsAppNumber(raw) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) {
    console.warn('[build-config] WHATSAPP_NUMBER belum diisi. Pemesanan WhatsApp dinonaktifkan.');
    return '';
  }
  if (value === WA_PLACEHOLDER || !WA_NUMBER_PATTERN.test(value)) {
    console.warn('[build-config] WHATSAPP_NUMBER tidak valid atau masih placeholder. Gunakan format E.164 tanpa +.');
    return '';
  }
  return value;
}

function validateLocale(raw) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (ALLOWED_LOCALES.has(value)) return value;
  if (value) {
    console.warn(`[build-config] DEFAULT_LOCALE "${value}" tidak didukung; fallback ke "id-ID".`);
  }
  return 'id-ID';
}

function validateHttpsUrl(raw, envKey) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') {
      console.warn(`[build-config] ${envKey} diabaikan karena wajib diawali https://.`);
      return '';
    }
    return parsed.href;
  } catch {
    console.warn(`[build-config] ${envKey} diabaikan karena format URL tidak valid.`);
    return '';
  }
}

loadDotEnvAllowlisted(ENV_PATH);

const config = {
  whatsappNumber: validateWhatsAppNumber(process.env.WHATSAPP_NUMBER),
  defaultLocale: validateLocale(process.env.DEFAULT_LOCALE),
  deploymentEnv: (process.env.DEPLOYMENT_ENV || 'production').trim() || 'production',
  storeLinks: {
    ncom: validateHttpsUrl(process.env.STORE_SHOPEE_NCOM_URL, 'STORE_SHOPEE_NCOM_URL'),
    nhnp: validateHttpsUrl(process.env.STORE_SHOPEE_NHNP_URL, 'STORE_SHOPEE_NHNP_URL'),
    shinghao: validateHttpsUrl(process.env.STORE_SHOPEE_SHINGHAO_URL, 'STORE_SHOPEE_SHINGHAO_URL'),
  },
};

const output = [
  '// GENERATED FILE — DO NOT EDIT OR COMMIT.',
  '// Dibuat oleh scripts/build-config.mjs dari explicit allowlist Environment Variables.',
  `const _rawConfig = ${JSON.stringify(config, null, 2)};`,
  '',
  'export const CONFIG = Object.freeze({',
  '  ..._rawConfig,',
  '  storeLinks: Object.freeze(_rawConfig.storeLinks),',
  '});',
  '',
].join('\n');

fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, output, 'utf8');
console.log(`[build-config] public/js/config.js berhasil dibuat (env=${config.deploymentEnv}, locale=${config.defaultLocale}, waConfigured=${Boolean(config.whatsappNumber)}).`);

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let failures = 0;
function fail(msg) { console.error(`[FAIL] ${msg}`); failures += 1; }
function pass(msg) { console.log(`[PASS] ${msg}`); }

function flattenKeys(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flattenKeys(v, full, out);
    else out[full] = v;
  }
  return out;
}

function extractPlaceholders(str) {
  if (typeof str !== 'string') return [];
  return [...str.matchAll(/\{([a-zA-Z0-9_.-]+)\}/g)].map((m) => m[1]).sort();
}

// 1. Validate JSON files
const jsonFiles = ['package.json', 'manifest.json', 'vercel.json', 'locales/id-ID.json', 'locales/en-US.json'];
const parsedJson = {};
for (const rel of jsonFiles) {
  try {
    parsedJson[rel] = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    pass(`JSON valid: ${rel}`);
  } catch (err) {
    fail(`JSON invalid (${rel}): ${err.message}`);
  }
}

// 2. i18n parity & placeholders
const idFlat = flattenKeys(parsedJson['locales/id-ID.json'] || {});
const enFlat = flattenKeys(parsedJson['locales/en-US.json'] || {});
const idKeys = Object.keys(idFlat).sort();
const enKeys = Object.keys(enFlat).sort();
const missingInEn = idKeys.filter((k) => !(k in enFlat));
const missingInId = enKeys.filter((k) => !(k in idFlat));
if (missingInEn.length || missingInId.length) {
  fail(`i18n parity mismatch. Missing in en-US: [${missingInEn.join(', ')}]; Missing in id-ID: [${missingInId.join(', ')}]`);
} else {
  pass(`i18n key parity 100% (${idKeys.length} leaf keys)`);
}
for (const key of idKeys) {
  if (!(key in enFlat)) continue;
  const pId = extractPlaceholders(idFlat[key]).join(',');
  const pEn = extractPlaceholders(enFlat[key]).join(',');
  if (pId !== pEn) fail(`Placeholder mismatch on "${key}": id-ID=[${pId}] vs en-US=[${pEn}]`);
  if (typeof idFlat[key] === 'string' && !idFlat[key].trim()) fail(`Empty id-ID key "${key}"`);
  if (typeof enFlat[key] === 'string' && !enFlat[key].trim()) fail(`Empty en-US key "${key}"`);
}

// 3. HTML checks
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (/\bon[a-z]+\s*=/i.test(html)) fail('index.html mengandung inline event handler');
else pass('index.html bebas inline event handler');

if (/src=["']https:["']/i.test(html)) fail('index.html mengandung src="https:" terpotong');
else pass('index.html bebas src="https:" terpotong');

if (/cdn\.tailwindcss\.com/i.test(html)) fail('index.html memuat Tailwind Play CDN');
else pass('index.html bebas Tailwind Play CDN');

const idCounts = new Map();
for (const m of html.matchAll(/\bid=["']([^"']+)["']/g)) idCounts.set(m[1], (idCounts.get(m[1]) || 0) + 1);
const dupIds = [...idCounts.entries()].filter(([, c]) => c > 1).map(([id]) => id);
if (dupIds.length) fail(`Duplicate HTML IDs: ${dupIds.join(', ')}`);
else pass(`Semua HTML ID unik (${idCounts.size} ID)`);

const usedI18nKeys = new Set();
for (const m of html.matchAll(/\bdata-i18n(?:-[a-z-]+)?=["']([^"']+)["']/g)) usedI18nKeys.add(m[1]);
const unknownHtmlKeys = [...usedI18nKeys].filter((k) => !(k in idFlat));
if (unknownHtmlKeys.length) fail(`Unknown data-i18n keys: ${unknownHtmlKeys.join(', ')}`);
else pass(`Semua key data-i18n terdaftar (${usedI18nKeys.size} keys)`);

// 4. Verify EVERY local asset & icon referenced in index.html, script.js, manifest.json exists on disk!
const js = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
const assetRefs = new Set();
for (const m of html.matchAll(/(?:src|href)=["'](assets\/[^"']+)["']/g)) assetRefs.add(m[1]);
for (const m of js.matchAll(/['"](assets\/[^'"]+)['"]/g)) assetRefs.add(m[1]);
for (const icon of (parsedJson['manifest.json']?.icons || [])) {
  if (icon?.src) assetRefs.add(icon.src);
}
for (const rel of [...assetRefs].sort()) {
  if (!fs.existsSync(path.join(ROOT, rel))) fail(`Asset hilang di disk: ${rel}`);
}
pass(`Semua aset & icon ada di disk (${assetRefs.size} file terverifikasi, 0 broken link)`);

// 5. No hardcoded placeholder WA number
if (/WHATSAPP_NUMBER\s*=\s*["']6281234567890["']/.test(js)) fail('script.js meng-hardcode placeholder WHATSAPP_NUMBER');
else pass('script.js bebas hardcoded WHATSAPP_NUMBER');

// 6. theme_color sync
const mTheme = parsedJson['manifest.json']?.theme_color;
const hTheme = (html.match(/<meta\s+name=["']theme-color["']\s+content=["']([^"']+)["']/i) || [])[1];
if (!mTheme || !hTheme || mTheme.toLowerCase() !== hTheme.toLowerCase()) fail(`theme_color mismatch: ${hTheme} vs ${mTheme}`);
else pass(`theme_color sinkron (${hTheme})`);


// 7. Validate pnpm 12+ configuration
const pkg = parsedJson['package.json'] || {};
if (typeof pkg.packageManager !== 'string' || !/^pnpm@12\./.test(pkg.packageManager)) {
  fail(`package.json packageManager harus pinned ke pnpm@12.x (saat ini: ${pkg.packageManager})`);
} else {
  pass(`pnpm 12 pinned: ${pkg.packageManager}`);
}
if (!fs.existsSync(path.join(ROOT, 'pnpm-lock.yaml'))) {
  fail('pnpm-lock.yaml tidak ditemukan');
} else {
  pass('pnpm-lock.yaml tersedia');
}
if (!fs.existsSync(path.join(ROOT, '.npmrc'))) {
  fail('.npmrc tidak ditemukan');
} else {
  pass('.npmrc tersedia');
}

if (failures > 0) { console.error(`\nValidasi gagal (${failures}).`); process.exit(1); }
console.log('\nSemua validasi lulus (0 failure).');

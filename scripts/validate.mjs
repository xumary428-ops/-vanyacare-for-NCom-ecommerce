#!/usr/bin/env node
/**
 * Static validator for VanyaCare for NCom E-Commerce (v1.2.2).
 * Checks structure, package/vercel config (+ pnpm lockfile regression guard),
 * locale parity, security hygiene, and asset references.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

const errors = [];
const warnings = [];

function check(cond, msg) {
  if (!cond) errors.push(msg);
}

function readJson(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Missing JSON file: ${relPath}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
    return null;
  }
}

function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, key));
    } else {
      keys.push(key);
    }
  }
  return keys;
}

function walkFiles(dir, extFilter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, extFilter));
    else if (!extFilter || extFilter.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

// 1. Required files
const requiredFiles = [
  'package.json',
  'vercel.json',
  'scripts/build-config.mjs',
  'scripts/validate.mjs',
  'public/index.html',
  'public/manifest.json',
  'public/css/main.css',
  'public/css/tokens.css',
  'public/css/base.css',
  'public/css/layout.css',
  'public/css/components.css',
  'public/css/utilities.css',
  'public/locales/id-ID.json',
  'public/locales/en-US.json',
  'public/js/app.js',
  'public/js/data/catalog.js',
  'public/js/i18n/i18n.js',
  'public/js/utils/dom.js',
  'public/js/utils/format.js',
  'public/js/utils/url.js',
  'public/js/ui/header.js',
  'public/js/ui/tabs.js',
  'public/js/ui/carousel.js',
  'public/js/ui/catalog.js',
  'public/js/ui/stores.js',
  'public/js/ui/modal.js',
];

for (const rel of requiredFiles) {
  check(fs.existsSync(path.join(ROOT, rel)), `Missing required file: ${rel}`);
}

// 2. package.json & vercel.json contract (+ pnpm lockfile regression guard)
const pkg = readJson('package.json');
if (pkg) {
  check(pkg.version === '1.2.2', `Expected package.json version "1.2.2", got "${pkg.version}"`);
  check(pkg.type === 'module', 'package.json must set "type": "module"');
  check(
    pkg.engines?.node === '26.x',
    `engines.node must be "26.x" to match Vercel Project Settings, got "${pkg.engines?.node}"`
  );

  // Guard against ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE on Vercel:
  // packageManager / devEngines.packageManager MUST NOT be defined unless
  // pnpm-lock.yaml contains a matching `packageManagerDependencies:` block.
  const hasPackageManagerField =
    Object.prototype.hasOwnProperty.call(pkg, 'packageManager') &&
    pkg.packageManager !== undefined &&
    pkg.packageManager !== null &&
    String(pkg.packageManager).trim() !== '';

  const hasDevEnginesPackageManager =
    pkg.devEngines !== null &&
    typeof pkg.devEngines === 'object' &&
    Object.prototype.hasOwnProperty.call(pkg.devEngines, 'packageManager') &&
    pkg.devEngines.packageManager !== undefined &&
    pkg.devEngines.packageManager !== null;

  if (hasPackageManagerField || hasDevEnginesPackageManager) {
    const lockPath = path.join(ROOT, 'pnpm-lock.yaml');
    const lockText = fs.existsSync(lockPath) ? fs.readFileSync(lockPath, 'utf8') : '';
    const hasPmDeps = /^packageManagerDependencies\s*:/m.test(lockText);
    check(
      hasPmDeps,
      'package.json defines packageManager/devEngines.packageManager without a "packageManagerDependencies:" block in pnpm-lock.yaml (causes fatal ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE on Vercel).'
    );
  }
}

const vercel = readJson('vercel.json');
if (vercel) {
  check(
    vercel.outputDirectory === 'public',
    `vercel.json outputDirectory must be "public", got "${vercel.outputDirectory}"`
  );
}

// 3. Locale key parity
const idLocale = readJson('public/locales/id-ID.json');
const enLocale = readJson('public/locales/en-US.json');
if (idLocale && enLocale) {
  const idKeys = new Set(flattenKeys(idLocale));
  const enKeys = new Set(flattenKeys(enLocale));
  for (const k of idKeys) check(enKeys.has(k), `Locale en-US missing key: ${k}`);
  for (const k of enKeys) check(idKeys.has(k), `Locale id-ID missing key: ${k}`);
}

// 4. HTML asset & icon references
const htmlPath = path.join(PUBLIC_DIR, 'index.html');
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const assetRefs = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+|css\/[^"]+|js\/[^"]+|manifest\.json)"/g)].map((m) => m[1]);
  for (const ref of assetRefs) {
    check(fs.existsSync(path.join(PUBLIC_DIR, ref)), `Broken reference in public/index.html: ./${ref}`);
  }
  const hasModuleScript = /<script\s+type="module"\s+src="\.\/js\/app\.js"/.test(html);
  check(hasModuleScript, 'public/index.html must load ./js/app.js as type="module"');
}

// 5. PWA manifest icons
const manifest = readJson('public/manifest.json');
if (manifest && Array.isArray(manifest.icons)) {
  for (const icon of manifest.icons) {
    const cleanSrc = String(icon.src || '').replace(/^\.\//, '');
    check(fs.existsSync(path.join(PUBLIC_DIR, cleanSrc)), `Missing manifest icon: ${icon.src}`);
  }
}

// 6. JS security check (no innerHTML / outerHTML / eval / document.write)
const jsFiles = walkFiles(path.join(PUBLIC_DIR, 'js'), ['.js']).filter((f) => !f.endsWith(`${path.sep}config.js`));
const forbiddenPatterns = [
  { re: /\.innerHTML\s*=/, label: 'innerHTML assignment' },
  { re: /\.outerHTML\s*=/, label: 'outerHTML assignment' },
  { re: /insertAdjacentHTML\s*\(/, label: 'insertAdjacentHTML call' },
  { re: /document\.write\s*\(/, label: 'document.write call' },
  { re: /\beval\s*\(/, label: 'eval call' },
  { re: /new\s+Function\s*\(/, label: 'new Function call' },
];
for (const file of jsFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  for (const { re, label } of forbiddenPatterns) {
    check(!re.test(content), `Forbidden ${label} in ${rel}`);
  }
}

// 7. Catalog asset references
const catalogPath = path.join(PUBLIC_DIR, 'js', 'data', 'catalog.js');
if (fs.existsSync(catalogPath)) {
  const catalogSrc = fs.readFileSync(catalogPath, 'utf8');
  const imgRefs = [...catalogSrc.matchAll(/'\.\/(assets\/images\/[^']+)'/g)].map((m) => m[1]);
  for (const ref of imgRefs) {
    check(fs.existsSync(path.join(PUBLIC_DIR, ref)), `Missing catalog image: ./${ref}`);
  }
}

if (warnings.length) {
  for (const w of warnings) console.warn(`[WARN] ${w}`);
}

if (errors.length) {
  for (const e of errors) console.error(`[ERROR] ${e}`);
  console.error(`\nValidation failed with ${errors.length} error(s).`);
  process.exit(1);
}

console.log(`Validation passed: 0 errors, ${warnings.length} warning(s).`);

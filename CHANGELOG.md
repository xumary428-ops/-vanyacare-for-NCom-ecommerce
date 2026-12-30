# Changelog

Semua perubahan penting pada **`-vanyacare-for-NCom-ecommerce`** dicatat di file ini mengikuti format [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan [Semantic Versioning](https://semver.org/lang/id/).

## [1.2.0] - 2026-12-30

### Diubah
- Migrasi package manager ke **`pnpm@12.31.0`** (`packageManager`, `engines.pnpm >=12.0.0`, `devEngines.packageManager`, `.npmrc`, dan `pnpm-lock.yaml` `lockfileVersion: '9.0'`).
- Pembaruan `vercel.json` ke `installCommand: "pnpm install --frozen-lockfile"` dan `buildCommand: "pnpm run build"`.
- Pembaruan seluruh dokumentasi `docs/` dan entrypoint AI agent (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`) ke perintah `pnpm run`.

## [1.1.0] - 2026-12-30

### Ditambahkan
- Optimasi 11 gambar asli repo ke WebP (total ukuran turun 93,5%: `10,81 MB → 0,70 MB`) di `assets/images/`.
- Pembuatan 5 ikon PWA nyata (`icon-192.png`, `icon-512.png`, `icon-192-maskable.png`, `icon-512-maskable.png`, `apple-touch-icon.png`) di `assets/icons/`.
- Peningkatan rasio kontras warna ke standar **WCAG 2.2 AA** (`#C2006A`, rasio ≥ `6,00:1`).

## [1.0.0] - 2026-12-30

### Ditambahkan
- Konfigurasi **Twelve-Factor App (Factor III)**: `.env.example`, `.gitignore`, dan generator `scripts/build-config.mjs` yang membangun `config.js` dari Environment Variables tanpa hardcode di kode sumber.
- Sistem **i18n BCP 47** (`js/i18n.js`, `locales/id-ID.json`, `locales/en-US.json`) dengan paritas key 100%, switcher bahasa `ID | EN`, dan dukungan interpolasi `{name}`, `{product}`, `{note}`.
- Validator otomatis `scripts/validate.mjs` (`npm run check`) untuk JSON, paritas i18n, placeholder, ID duplikat, inline event handler, dan sinkronisasi `theme_color`.
- Konfigurasi `vercel.json` (`cleanUrls: true`, security headers, `Cache-Control` terpisah HTML vs aset).
- Dokumentasi pemula lengkap di `docs/01` hingga `docs/06` serta sistem aturan AI agent lazy-loading (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.agents/rules/`, `.claude/README.md`).

### Diubah
- Seluruh 47 inline `onclick` diganti menjadi *event delegation* tunggal di `script.js` berbasis `data-action`.
- Modal diganti ke elemen native HTML `<dialog>` dengan *focus return* dan klik backdrop.
- Styling dipindahkan dari Tailwind CSS Play CDN ke CSS statis `style.css`.
- `<title>` dibersihkan dari sisa kata `"here"`, dan `theme_color` diseragamkan ke `#E6007E`.

### Diperbaiki
- Pemisahan ID duplikat (`detail-m8-preview`/`detail-m8-spec`, `m8-carousel-img-main`/`m8-carousel-img-spec`, `m8-dots-main`/`m8-dots-spec`).
- Penghapusan `src="https:"` terpotong dan filter defensif `.filter(Boolean)` pada galeri produk.
- Guard validasi `WHATSAPP_NUMBER` agar menolak nomor placeholder atau kosong secara fail-safe.

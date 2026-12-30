# Changelog

## [1.2.2] - 2026-12-30

### Diperbaiki
- **`package.json` — Konflik Versi Node.js di Vercel**: Menyelaraskan `"version"` ke `"1.2.2"` dan `"engines": { "node": "26.x" }` agar sesuai dengan Vercel Project Settings (`"26.x"`), sehingga peringatan *override* ke Node.js `22.x` tidak lagi muncul.
- **`package.json` — `ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE`**: Menghapus field `packageManager` dan `devEngines.packageManager` dari `package.json` agar pnpm 12 tidak gagal memperbarui `packageManagerDependencies` pada proyek statis *zero-dependency* ini.
- **`vercel.json` — Build Zero-Dependency**: Melewati langkah install paket yang tidak diperlukan (`installCommand`) dan menjalankan `node scripts/build-config.mjs` langsung pada `buildCommand` agar bebas error lockfile lintas versi pnpm.

### Ditambahkan
- **`scripts/validate.mjs` — *Regression Guard***: Menambahkan pengaman yang menolak `packageManager`/`devEngines.packageManager` tanpa blok `packageManagerDependencies:` di `pnpm-lock.yaml`, serta memastikan `"engines.node": "26.x"`.

### Tidak Berubah
- Arsitektur statis `public/`, CSS Cascade Layers, native ES Modules, dan 6 listing terverifikasi Shopee (`1276562335`) tetap utuh tanpa perubahan.

## [1.2.1] - 2026-12-30

### Changed
- Restrukturisasi folder ke standar produksi `public/` (`outputDirectory: "public"` di `vercel.json`) dengan CSS Cascade Layers (`@layer tokens, base, layout, components, utilities`) dan native ES Modules tanpa bundler.
- Memperbaiki dua warning build Vercel: menyematkan `"engines": { "node": "22.x", "pnpm": ">=12.16.1" }` serta menyelaraskan `"packageManager": "pnpm@12.16.1"` dan `"devEngines.packageManager.version": ">=12.16.1"`.
- Memindahkan badge `Unggulan` Vanya M8 ke area metadata di atas judul agar tidak menutupi teks pada gambar produk.
- Memperbarui salinan `My Pocket Neo Powerbank 20.000 mAh` (catatan khusus pembelian offline) dan observasi warna `Vanya M8` (krem, hitam, putih) dengan jujur, serta menghapus istilah teknis developer dari UI pelanggan.
- Mengganti tombol toko yang dinonaktifkan (`NHNP Office`, `SHINGHAO Home Made`) menjadi pil status non-interaktif yang jujur.

### Added
- Integrasi 6 listing terindeks resmi dari toko Shopee ID `1276562335` (`https://id.shp.ee/8QNxEkfy`) tanpa harga, rating, atau jumlah terjual rekaan (`null`).
- Menambahkan header `Content-Security-Policy` dan `Cache-Control` per path pada `vercel.json`.
- Menambahkan dokumentasi `docs/07-sinkronisasi-produk-shopee.md`.

### Security
- Memastikan seluruh renderer DOM bebas `innerHTML`/`outerHTML`/`insertAdjacentHTML` dan hanya menggunakan `textContent` serta validasi `https://`.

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

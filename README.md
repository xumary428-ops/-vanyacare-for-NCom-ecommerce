# VANYA Care for NCom E-Commerce (`v1.2.0`)

Situs web statis layanan pelanggan & katalog pre-order **VANYA Care** (mendukung Shopee NCom, NHNP Office, SHINGHAO Home Made, serta produk *Vanya M8* dan *Smartwatch EDGE 18*). Versi `1.2.0` merapikan struktur aset, menghilangkan duplikasi ID & 47 inline `onclick`, menerapkan konfigurasi **Twelve-Factor App**, **i18n (`id-ID` | `en-US`)**, modal native **`<dialog>`**, konfigurasi **Vercel & PWA**, serta dokumentasi lengkap untuk pemula.

## Struktur Folder

```text
-vanyacare-for-NCom-ecommerce/
├── index.html                  # Markup semantik, ARIA carousel, modal <dialog>
├── style.css                   # CSS statis responsif (tanpa Tailwind Play CDN)
├── script.js                   # Event delegation, config guard, galeri, wa.me aman
├── js/i18n.js                  # Engine i18n BCP 47 (id-ID & en-US)
├── locales/                    # Kamus terjemahan JSON (paritas key 100%)
├── assets/images/              # Tempat seluruh aset gambar kebab-case
├── scripts/build-config.mjs    # Generator config.js dari Environment Variables
├── scripts/validate.mjs        # Validator JSON, i18n parity, HTML ID, & inline JS
├── docs/                       # Panduan lengkap ramah pemula (01–06)
├── .agents/rules/              # Aturan modular on-demand untuk AI agent
├── .claude/README.md           # Pointer lazy-load ke .agents/rules/
├── .github/copilot-instructions.md
├── AGENTS.md / CLAUDE.md / GEMINI.md
├── .env.example                # Template Environment Variables (aman di-commit)
├── manifest.json               # Konfigurasi PWA (theme_color #E6007E)
├── vercel.json                 # cleanUrls, security headers, Cache-Control
├── package.json                # Skrip build, dev, dan check (zero dependencies)
└── CHANGELOG.md                # Riwayat perubahan (Keep a Changelog + SemVer)
```

## Cara Cepat Menjalankan Lokal

1. Salin template environment:
   ```bash
   cp .env.example .env
   ```
2. Isi variabel di `.env` (minimal `WHATSAPP_NUMBER`, contoh format E.164 tanpa `+`: `628xxxxxxxxxx`).
3. Bangun `config.js` dari `.env` dan jalankan validasi:
   ```bash
   pnpm run build
   pnpm run check
   ```
4. Jalankan server lokal (buka `http://localhost:8000`):
   ```bash
   pnpm run dev
   ```

## Dokumentasi Lengkap (`docs/`)

| No | Dokumen | Ringkasan |
| :-: | :--- | :--- |
| 01 | [Pengenalan & Struktur Proyek](docs/01-pengenalan-dan-struktur.md) | Penjelasan tiap file/folder untuk pemula & alasan `config.js` tidak di-commit |
| 02 | [Twelve-Factor & Environment Variables](docs/02-twelve-factor-dan-env.md) | Penerapan jujur Twelve-Factor, cara pakai `.env`, daftar variabel & keamanan |
| 03 | [Panduan i18n (Multibahasa)](docs/03-panduan-i18n.md) | Ubah teks, tambah bahasa baru, interpolasi `{name}`/`{product}`/`{note}` |
| 04 | [Panduan Deploy Vercel](docs/04-panduan-deploy-vercel.md) | Deploy GitHub → Vercel, Env Vars, perbaikan *Deployment Protection* |
| 05 | [Katalog Aset & PWA](docs/05-katalog-aset-dan-pwa.md) | Daftar rename 11 gambar, 4 aset hilang wajib di-upload, checklist PWA & CWV |
| 06 | [Troubleshooting & Rollback](docs/06-troubleshooting-dan-rollback.md) | Solusi masalah umum & rollback aman (Vercel Instant Rollback & `git revert`) |

## Catatan untuk AI Agent

Gunakan pola **lazy loading**: baca entrypoint tipis **`AGENTS.md`**, **`CLAUDE.md`**, atau **`GEMINI.md`**, lalu muat hanya file aturan di `.agents/rules/` yang relevan dengan tugas aktif.

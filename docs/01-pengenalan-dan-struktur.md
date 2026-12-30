# 01. Pengenalan dan Struktur Proyek

Panduan ini menjelaskan fungsi setiap file dan folder di **`-vanyacare-for-NCom-ecommerce` v1.2.0** dengan bahasa sederhana untuk pemula.

## Peta File Root

| File | Fungsi |
| :--- | :--- |
| `index.html` | Kerangka utama halaman web (header, hero, tab layanan, kartu produk, toko resmi, modal `<dialog>`). |
| `style.css` | Gaya tampilan, warna, tipografi, dan tata letak responsif HP hingga desktop. |
| `script.js` | Interaktivitas halaman: *event delegation*, tab, carousel, kontrol `<dialog>`, pembaca config, tautan `wa.me` aman. |
| `.env.example` | Contoh daftar variabel environment tanpa data asli (aman di-commit ke Git). |
| `.env` | Nilai lokal milik Anda (salinan dari `.env.example`). **Tidak di-commit ke Git.** |
| `config.js` | Hasil generate otomatis dari `.env` via `pnpm run build`. **Tidak di-commit ke Git.** |
| `manifest.json` | Pengaturan dasar PWA (nama aplikasi, warna tema `#E6007E`, ikon). |
| `vercel.json` | Konfigurasi build, `cleanUrls`, header keamanan, dan `Cache-Control` untuk Vercel. |
| `package.json` | Daftar perintah `pnpm run build`, `pnpm run dev`, dan `pnpm run check` tanpa dependensi eksternal. |

## Peta Folder

| Folder | Fungsi |
| :--- | :--- |
| `js/` | Menyimpan `i18n.js` (mesin multibahasa BCP 47). |
| `locales/` | Kamus teks JSON (`id-ID.json` dan `en-US.json`). |
| `assets/images/` | Tempat menyimpan semua gambar dengan penamaan lowercase `kebab-case`. |
| `scripts/` | Skrip Node.js tanpa dependensi (`build-config.mjs` dan `validate.mjs`). |
| `docs/` | Dokumentasi lengkap 01–06. |
| `.agents/rules/` | Aturan modular *on-demand* untuk AI agent. |
| `.claude/` | Pointer *lazy loading* ke `.agents/rules/` tanpa duplikasi isi. |

## Kenapa `config.js` Tidak Di-commit ke Git?

1. Mencegah nomor WhatsApp produksi dan URL dinamis tersimpan permanen di riwayat Git.
2. Memungkinkan satu kode yang sama memakai nomor uji coba di lokal dan nomor resmi di produksi.
3. Mencegah konflik Git antar pengembang.
4. Mengikuti prinsip *Twelve-Factor App*: `config.js` adalah artefak hasil build, bukan kode sumber.

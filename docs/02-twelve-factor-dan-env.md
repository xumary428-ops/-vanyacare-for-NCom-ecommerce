# 02. Twelve-Factor App dan Variabel Environment

Dokumen ini menjelaskan secara jujur penerapan prinsip **Twelve-Factor App** pada proyek web statis **`-vanyacare-for-NCom-ecommerce` v1.2.0**.

## Penerapan pada Web Statis

| Faktor | Status | Penjelasan |
| :--- | :--- | :--- |
| **I. Codebase** | Penuh | Satu repositori Git dipakai untuk lokal, preview, dan produksi. |
| **II. Dependencies** | Penuh | Dideklarasikan eksplisit di `package.json` (zero external dependencies). |
| **III. Config** | Adaptasi statis | Konfigurasi dipisahkan ke `.env` / Vercel Env Vars lalu di-build menjadi `config.js`. **Penting:** karena berjalan di browser, nilai di `config.js` tetap terlihat publik — **jangan pernah** menaruh API key/secret backend di sini. |
| **V. Build, Release, Run** | Penuh (ringan) | Build (`pnpm run build`) menghasilkan `config.js`, Release menggabungkan kode + config, Run menyajikan file statis. |
| **VI. Processes** | Alami | Web statis bersifat *stateless*. |
| **X. Dev/Prod Parity** | Sebagian besar | Skrip build dan kontrak variabel sama di lokal dan Vercel. |
| **XI. Logs** | Disesuaikan | Diagnostic log muncul di Console browser dan build/HTTP log dikelola Vercel. |

## Cara Membuat `.env` Lokal

1. Salin template: `cp .env.example .env` (Windows PowerShell: `Copy-Item .env.example .env`).
2. Isi variabel yang diperlukan di `.env`.
3. Jalankan `pnpm run build` agar `config.js` terbentuk.
4. Verifikasi dengan `git status` bahwa `.env` dan `config.js` **tidak** muncul untuk di-commit.

## Daftar Variabel Environment

| Variabel | Wajib? | Format Contoh | Fungsi |
| :--- | :---: | :--- | :--- |
| `WHATSAPP_NUMBER` | Ya (untuk fitur order WA) | `628xxxxxxxxxx` | Nomor WhatsApp format E.164 tanpa `+`, spasi, atau strip. |
| `DEFAULT_LOCALE` | Opsional | `id-ID` | Bahasa default (`id-ID` atau `en-US`). |
| `DEPLOYMENT_ENV` | Opsional | `production` | Penanda environment (`development`, `preview`, `production`). |
| `STORE_SHOPEE_NCOM_URL` | Opsional | `https://shopee.co.id/...` | Tautan toko Shopee NCom (`https://`). |
| `STORE_SHOPEE_NHNP_URL` | Opsional | `https://shopee.co.id/...` | Tautan toko Shopee NHNP Office (`https://`). |
| `STORE_SHOPEE_SHINGHAO_URL` | Opsional | `https://shopee.co.id/...` | Tautan toko Shopee SHINGHAO Home Made (`https://`). |

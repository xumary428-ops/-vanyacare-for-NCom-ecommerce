# 04. Panduan Deploy ke Vercel

## Langkah Deploy dari GitHub ke Vercel

1. Login ke [Vercel Dashboard](https://vercel.com/dashboard) dengan akun GitHub.
2. Klik **Add New... → Project**, pilih repositori **`-vanyacare-for-NCom-ecommerce`**, lalu klik **Import**.
3. Pastikan konfigurasi build otomatis terbaca dari `vercel.json`:
   - **Framework Preset:** Other
   - **Install Command:** `pnpm install --frozen-lockfile`
   - **Build Command:** `pnpm run build`
   - **Output Directory:** `.`
4. Buka bagian **Environment Variables** dan isi seluruh variabel:
   - `WHATSAPP_NUMBER` (format E.164 tanpa `+`, mis. `628xxxxxxxxxx`)
   - `DEFAULT_LOCALE` (`id-ID` atau `en-US`)
   - `DEPLOYMENT_ENV` (`production` untuk Production, `preview` untuk Preview, `development` untuk Development)
   - `STORE_SHOPEE_NCOM_URL`
   - `STORE_SHOPEE_NHNP_URL`
   - `STORE_SHOPEE_SHINGHAO_URL`
5. Klik **Deploy** dan tunggu status **Ready**.

## Cara Mengubah Env Vars & Redeploy

Mengubah Environment Variables di *Project Settings → Environment Variables* **tidak langsung** mengubah situs yang sedang tayang karena `config.js` dihasilkan saat build. Setelah mengubah env var:
1. Buka tab **Deployments**.
2. Klik ikon **⋮** pada deployment Production paling atas → pilih **Redeploy**.
3. Pastikan log build menampilkan `[build-config] config.js berhasil dibuat`.

## Perbaikan Deployment Protection (Agar Situs Bisa Diakses Publik)

Temuan nyata pada `vanyacare-for-ncom-ecommerce-c-56de.vercel.app`: URL produksi sebelumnya langsung mengarahkan ke halaman login Vercel.

Cara memperbaikinya:
1. Buka **Settings → Deployment Protection** di Vercel Dashboard.
2. Pada **Vercel Authentication**, ubah cakupan dari **All Deployments** menjadi **Standard Protection** (preview tetap privat, produksi terbuka untuk publik).
3. Klik **Save**, lalu uji URL produksi di jendela **Incognito / Private Window**.

## Ringkasan `vercel.json`

- `cleanUrls: true` — menghilangkan ekstensi `.html` pada URL.
- **Security Headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`.
- **`Cache-Control` terpisah:** HTML & `config.js` memakai `max-age=0, must-revalidate` agar pembaruan langsung tampil; `locales/` memakai `max-age=300`; `/assets/(.*)` memakai `max-age=3600` (tanpa `immutable` karena aset tidak memakai content hash).

## Konfigurasi pnpm 12 di Vercel (`Corepack`)

Proyek ini mengunci **`pnpm@12.31.0`** pada field `packageManager` di `package.json` serta menyertakan `pnpm-lock.yaml` (`lockfileVersion: '9.0'`). Agar Vercel menggunakan **pnpm 12.31.0** (bukan pnpm versi lama):
1. Tambahkan Environment Variable di *Project Settings → Environment Variables*:
   - `ENABLE_EXPERIMENTAL_COREPACK` = `1` (centang Production, Preview, Development).
2. `vercel.json` sudah mengatur `installCommand: "pnpm install --frozen-lockfile"` (sesuai aturan pnpm 12 yang menghapus argumen `--frozen-lockfile false`; gunakan `--no-frozen-lockfile` jika suatu saat perlu memperbarui lockfile).
3. Di komputer lokal, install atau update pnpm 12 dengan:
   ```bash
   curl -fsSL https://get.pnpm.io/install.sh | sh -
   # atau jika sudah memakai pnpm v11.10+:
   pnpm self-update
   ```

# 06. Troubleshooting dan Rollback Aman

## Masalah Umum & Solusi

| Gejala | Penyebab Umum | Solusi |
| :--- | :--- | :--- |
| **Gambar 404 di Vercel** | Case-sensitivity Linux, spasi/typo, atau file belum di-upload ke `assets/images/` | Cek tab *Network → Img*, cocokan nama file lowercase `kebab-case` dengan `docs/05-katalog-aset-dan-pwa.md`. |
| **Tombol WA tidak aktif / warning kuning** | `WHATSAPP_NUMBER` kosong, masih placeholder `6281234567890`, atau lupa `pnpm run build`/redeploy | Isi `WHATSAPP_NUMBER` valid (format E.164 tanpa `+`), lalu jalankan `pnpm run build` (lokal) atau **Redeploy** (Vercel). |
| **Muncul key i18n mentah (mis. `hero.title`)** | Key hilang di `locales/*.json` atau `fetch` JSON gagal | Jalankan `pnpm run check` dan buka lewat HTTP server (`pnpm run dev`), bukan membuka `index.html` langsung via `file://`. |
| **Perubahan `.env` tidak berefek** | `config.js` belum dibangun ulang | Jalankan `pnpm run build` (lokal) atau **Redeploy** di Vercel, lalu *hard refresh* browser. |
| **Link WA terblokir di HP** | Popup blocker / pembatasan *in-app browser* | Pastikan `window.open` dipanggil langsung di event klik/submit pengguna; uji juga di Chrome/Safari langsung. |
| **Redirect ke login Vercel** | *Deployment Protection* diset ke **All Deployments** | Ubah ke **Standard Protection** di *Settings → Deployment Protection*. |

## Prosedur Rollback Aman

### 1. Vercel Instant Rollback (Cepat / Darurat)
- Dashboard: **Deployments → ⋮ pada deployment stabil sebelumnya → Instant Rollback**.
- CLI: `vercel rollback <url-deployment-sebelumnya>`.
- **3 Catatan Penting Resmi Vercel:**
  1. Pada plan **Hobby**, rollback hanya tersedia untuk **1 deployment produksi sebelumnya**.
  2. Setelah rollback, **auto-assignment domain produksi dimatikan** sehingga push baru ke `main` tidak otomatis tayang sampai di-*undo* lewat **Manage** atau `vercel promote <id/url>`.
  3. Environment variables lama ikut terpakai pada build yang di-rollback.

### 2. Rollback Permanen di Git
```bash
git revert <commit-hash>
git push origin main
```
`git revert` aman digunakan karena tidak menulis ulang riwayat commit publik.

### Build Vercel Gagal: `ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE` & Peringatan Node.js `26.x`

**Gejala**
Saat *deploy* `v1.2.1` di Vercel, log build menampilkan:

```text
Warning: Due to "engines": { "node": "22.x" } in your package.json file, the Node.js Version defined in your Project Settings ("26.x") will not apply, Node.js Version "22.x" will be used instead.
Error: ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE: Cannot update packageManagerDependencies with "frozen-lockfile" because the lockfile is not up to date
```

**Penyebab**
- `package.json` menetapkan `"engines": { "node": "22.x" }` sehingga menimpa Vercel Project Settings (`"26.x"`).
- `package.json` menyematkan `packageManager` / `devEngines.packageManager` pada pnpm 12, sementara `pnpm-lock.yaml` tidak memiliki bagian `packageManagerDependencies` pada proyek *zero-dependency* ini.

**Solusi (sudah diterapkan sejak `v1.2.2`)**
1. Set `"engines": { "node": "26.x" }` di `package.json`.
2. Hapus `packageManager` dan `devEngines.packageManager` dari `package.json`.
3. Pada `vercel.json`, lewati `installCommand` dan jalankan `buildCommand`: `node scripts/build-config.mjs`.
4. Jalankan `node scripts/validate.mjs` sebelum *commit* dan *push*.

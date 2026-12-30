# 05. Katalog Aset dan Checklist PWA

Server produksi Vercel berjalan di Linux yang bersifat *case-sensitive*. Seluruh file gambar wajib disimpan di **`assets/images/`** dengan format **lowercase `kebab-case`** (tanpa spasi, tanpa huruf kapital, tanpa typo).

## Pemetaan 11 Gambar Lama → Nama Baru

### A. Gambar Aktif (6 File)
| Nama Lama | Nama Baru | Status |
| :--- | :--- | :--- |
| `bumi bg.png` | `assets/images/bumi-bg.png` | Aktif (Hero LCP) |
| `earphone.png` | `assets/images/earphone.png` | Aktif |
| `kotak makan mbg.png` | `assets/images/kotak-makan-mbg.png` | Aktif |
| `m8 fan.png` | `assets/images/m8-fan.png` | Aktif |
| `m8.png` | `assets/images/m8.png` | Aktif |
| `minyak goreng.jpg` | `assets/images/minyak-goreng.jpg` | Aktif |

### B. Gambar Tak Terpakai / Kandidat Arsip atau Hapus (5 File)
| Nama Lama | Nama Baru (Jika Disimpan) | Catatan |
| :--- | :--- | :--- |
| `backgroundd.jpg` | `assets/images/background.jpg` | Typo ganda `dd` |
| `logo care.png` | `assets/images/logo-care.png` | Dipakai untuk logo header & kandidat ikon PWA |
| `m8 n.png` | `assets/images/m8-n.png` | Hapus spasi |
| `my pocket.png` | `assets/images/my-pocket.png` | Hapus spasi |
| `pounch bag.png` | `assets/images/pouch-bag.png` | Typo `pounch` → `pouch` |

## 4 Gambar Hilang yang Wajib Di-upload User

Paket ZIP v1.0.0 ini tidak menyertakan file biner gambar asli dari repo lama. Silakan salin ke-6/11 gambar Anda ke `assets/images/` sesuai tabel di atas, dan tambahkan 4 file berikut yang sebelumnya hilang:
- [ ] `assets/images/produk-m8.png`
- [ ] `assets/images/edge18.png`
- [ ] `assets/images/gulaku.png`
- [ ] `assets/images/logo-footer.png`

## Checklist Icon PWA & Core Web Vitals

- **PWA Icons:** Jika menargetkan instalasi *Add to Home Screen* penuh, buat file PNG `192x192` dan `512x512` terpisah untuk `purpose: "any"` dan `purpose: "maskable"` (logo berada dalam lingkaran *safe zone* 80% dengan latar penuh).
- **CWV Hero:** Pakai `fetchpriority="high"` dan **tanpa** `loading="lazy"` maupun `decoding="async"`.
- **CWV Below-the-Fold:** Pakai `loading="lazy"` + `decoding="async"` serta `width`/`height` eksplisit untuk mencegah *CLS*.

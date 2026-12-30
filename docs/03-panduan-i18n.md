# 03. Panduan i18n (Multibahasa)

**VANYA Care v1.2.0** menggunakan standar tag bahasa **BCP 47**:
- `id-ID` (Bahasa Indonesia — default)
- `en-US` (English)

## Urutan Deteksi Bahasa

1. Parameter URL `?lang=en-US` atau `?lang=id-ID`
2. Pilihan tersimpan pengguna di `localStorage` (`vanya_locale`)
3. `DEFAULT_LOCALE` dari `config.js` (`.env`)
4. Bahasa browser (`navigator.language`)
5. Fallback default: `id-ID`

## Cara Mengubah Teks

1. Buka `locales/id-ID.json` dan/atau `locales/en-US.json`.
2. Ubah teks di sebelah kanan titik dua (`:`), **jangan** ubah nama key di sebelah kiri.
3. Jalankan `pnpm run check` untuk memastikan JSON valid dan paritas key tetap 100%.

## Aturan Interpolasi

Beberapa kalimat memakai placeholder dinamis seperti:
- `{name}` — nama pelanggan
- `{product}` — nama produk
- `{note}` — catatan tambahan

Jangan menerjemahkan nama placeholder di dalam `{...}` dan jaga huruf besar/kecilnya.

## Cara Menambah Bahasa Baru (contoh: `ms-MY`)

1. Salin `locales/id-ID.json` menjadi `locales/ms-MY.json`.
2. Terjemahkan seluruh nilainya dengan menjaga nama key dan `{placeholder}` tetap sama.
3. Tambahkan `'ms-MY'` ke `SUPPORTED_LOCALES` di `js/i18n.js` dan `scripts/build-config.mjs`.
4. Tambahkan tombol switcher baru di `index.html` (`data-action="switch-locale" data-locale="ms-MY"`).
5. Jalankan `pnpm run check` dan uji di browser lokal.

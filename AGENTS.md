# AGENTS.md — `-vanyacare-for-NCom-ecommerce` (v1.2.0)

Storefront statis Twelve-Factor (`config.js` dari `.env`), i18n BCP 47 (`id-ID`/`en-US`), aset `assets/images/` kebab-case, modal native `<dialog>`, dan tautan aman `wa.me`. Gunakan **lazy loading**: jangan muat semua aturan sekaligus—baca hanya file di `.agents/rules/` yang relevan dengan tugas aktif.

## Perintah Verifikasi

```bash
pnpm run build   # Bangun config.js dari .env
pnpm run check   # Validasi JSON, i18n parity, ID unik, zero inline handler
```

## Routing Aturan (On-Demand)

| Jika mengerjakan... | Baca terlebih dahulu |
| :--- | :--- |
| Struktur folder, `assets/images/`, event delegation | `.agents/rules/architecture.md` |
| `.env`, `config.js`, variabel runtime & build | `.agents/rules/twelve-factor.md` |
| Kamus `id-ID`/`en-US`, paritas key, interpolasi | `.agents/rules/i18n.md` |
| `<dialog>`, ARIA/keyboard, CWV hero vs below-fold | `.agents/rules/a11y-cwv.md` |
| Tautan `wa.me`, XSS/DOM safety, secret hygiene | `.agents/rules/security.md` |

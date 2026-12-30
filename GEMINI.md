# GEMINI.md — `-vanyacare-for-NCom-ecommerce` (v1.2.0)

Terapkan **lazy loading** instruksi: hanya baca dokumen di `.agents/rules/` yang diperlukan oleh area perubahan saat ini.

```bash
pnpm run build
pnpm run check
```

| Jika mengerjakan... | Baca |
| :--- | :--- |
| Arsitektur, `assets/images/`, event delegation | `.agents/rules/architecture.md` |
| `.env`, `config.js`, Twelve-Factor | `.agents/rules/twelve-factor.md` |
| i18n `id-ID`/`en-US` & paritas key | `.agents/rules/i18n.md` |
| `<dialog>`, ARIA, CWV | `.agents/rules/a11y-cwv.md` |
| `wa.me` aman, DOM safety, secret | `.agents/rules/security.md` |

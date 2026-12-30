# CLAUDE.md — `-vanyacare-for-NCom-ecommerce` (v1.2.0)

Proyek ini memakai **on-demand / lazy loading** agar hemat konteks. Lihat `.claude/README.md` untuk panduan folder `.claude/`, dan muat hanya file di `.agents/rules/` yang sesuai dengan tugas Anda.

```bash
pnpm run build
pnpm run check
```

| Jika mengerjakan... | Baca |
| :--- | :--- |
| Struktur, `assets/images/`, zero inline `onclick` | `.agents/rules/architecture.md` |
| `.env`, `config.js`, Twelve-Factor | `.agents/rules/twelve-factor.md` |
| Teks UI & paritas `id-ID`/`en-US` | `.agents/rules/i18n.md` |
| `<dialog>`, a11y, CWV | `.agents/rules/a11y-cwv.md` |
| `wa.me` aman, XSS, secret | `.agents/rules/security.md` |

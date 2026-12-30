# Rule: Security & Safe `wa.me` Links

- Tautan WhatsApp wajib menggunakan `https://wa.me/<digits>?text=<encoded>` dari `config.js`.
- Validasi nomor dengan regex E.164 tanpa `+` (`/^[1-9]\d{6,14}$/`) dan tolak placeholder `"6281234567890"`.
- Gunakan `safeEncode()` (`toWellFormed` dengan fallback + `encodeURIComponent`) dan `noopener,noreferrer`.
- Utamakan `textContent` daripada `innerHTML` dan validasi URL toko berprotokol `https:`.

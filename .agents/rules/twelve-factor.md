# Rule: Twelve-Factor Configuration

- Dilarang meng-hardcode `WHATSAPP_NUMBER` atau URL toko produksi di `index.html` atau `script.js`.
- Semua konfigurasi publik dihasilkan ke `config.js` melalui `node scripts/build-config.mjs` dari `.env` / Vercel Env Vars.
- `.env` dan `config.js` wajib berada di `.gitignore`.
- Jangan pernah menaruh API key/secret backend ke dalam `config.js` karena file tersebut dibaca publik oleh browser.

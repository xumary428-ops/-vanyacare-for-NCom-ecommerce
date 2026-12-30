# Rule: Architecture & Asset Conventions

- **Zero inline event handlers** (`onclick`, `onsubmit`, `javascript:`). Gunakan event delegation berbasis `data-action` di `script.js`.
- Seluruh gambar berada di `assets/images/` dengan format **lowercase `kebab-case`** (`[a-z0-9-]+`).
- Setiap `id` HTML wajib unik di seluruh dokumen.
- Modal wajib memakai elemen native `<dialog>` (bukan `<div>` overlay).

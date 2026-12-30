# Rule: Accessibility & Core Web Vitals

- Modal wajib memakai `<dialog>` + `.showModal()` dengan `aria-labelledby`, klik backdrop, dan *focus return*.
- Hero LCP image wajib `fetchpriority="high"` **tanpa** `loading="lazy"` dan **tanpa** `decoding="async"`.
- Gambar di bawah fold wajib `loading="lazy"` + `decoding="async"`.
- Semua `<img>` wajib `width`/`height` eksplisit dan `alt` yang benar (`alt=""` tanpa spasi untuk dekoratif).

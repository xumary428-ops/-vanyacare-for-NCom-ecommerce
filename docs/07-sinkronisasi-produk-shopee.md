# Panduan Sinkronisasi Produk Shopee Resmi

Halaman ini menjelaskan cara menjaga data etalase Shopee di `public/js/data/catalog.js` tetap akurat, jujur, dan mematuhi kebijakan Shopee.

## Sumber Resmi Toko
- Tautan pendek: `https://id.shp.ee/8QNxEkfy`
- Toko ID: `1276562335`
- URL kanonis: `https://shopee.co.id/shop/1276562335`

## Prinsip Kejujuran Data
1. Jangan pernah melakukan scraping otomatis terhadap halaman Shopee yang dilindungi login atau anti-bot (sesuai kebijakan [Shopee Seller Edu #11738](https://seller.shopee.co.id/edu/article/11738/Crawling-dan-atau-scraping) dan [#11740](https://seller.shopee.co.id/edu/article/11740/Kebijakan-Persaingan-Tidak-Sehat)).
2. Biarkan `priceIdr`, `rating`, `soldCount`, dan `imageUrl` bernilai `null` sampai angka tersebut benar-benar diverifikasi dari **Shopee Seller Centre** pemilik toko atau API resmi.
3. Setiap kali memperbarui `SHOPEE_PRODUCTS`, perbarui juga nilai `lastVerifiedAt` dengan timestamp ISO 8601 terbaru.

## Cara Memperbarui Listing
1. Buka `public/js/data/catalog.js`.
2. Edit array `SHOPEE_PRODUCTS` dengan `itemId`, `title`, `sourceUrl` (`https://`), dan `tag` yang sesuai.
3. Jalankan `pnpm run check` untuk memastikan semua validasi lulus dengan `0` error.
4. Commit dan push ke GitHub agar Vercel melakukan deploy ulang otomatis.

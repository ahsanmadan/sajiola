# Draft Order Interactions

## Approved scope

- Keep all interactions in page-local React state; do not call a backend or persist an order.
- Rename the picker action to **+ Menu** and populate it with five current Nike T-shirt listings, including locally stored product images.
- The picker shows loading/search controls, then selectable results. A search with no matches shows **Menu tidak ditemukan**.
- Selecting menus or custom items updates the draft preview and payment summary in memory only.
- Reproduce the inspected local-only states for custom items, notes, customer search/create, tags, discount, shipping, and tax. Currency remains IDR; Pasar remains an indicator.
- Keep **Simpan draf** and **Batal** removed.

## Nike catalog source

Public Nike Indonesia catalog pages and images inspected on 2026-12-24:

- Nike Sportswear Men's T-Shirt, Rp 489.000, SKU JA4254-100
- Nike Sportswear T-Shirt, Rp 499.000, SKU IH1158-100
- Jordan Men's T-Shirt, Rp 399.000, SKU IF3069-010
- Jordan Men's T-Shirt, Rp 399.000, SKU IF3071-010
- Nike Sportswear Men's Loose T-Shirt, Rp 589.000, SKU JA0077-133

Images are for this local UI prototype only. No Nike product or order data is submitted or saved.

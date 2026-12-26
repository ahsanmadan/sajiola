# Menu dan Porsi

## Approved scope

- Expand **Menu dan Porsi** into three direct sidebar links: **Menu**, **Kategori**, and **Inventaris**.
- Keep the Shopify reference's navigation hierarchy and list/form rhythm while retaining Sajiola's labels, palette, and catering-specific content.
- Add and edit menu records with a name, description, category, service type, price, portion details, availability, and optional local image preview.
- Reuse the menu catalog in the manual draft-order picker.
- Track available portions by kitchen location. Start with **Dapur utama** and share locations added in Pengaturan during the current browser session.
- Do not add purchase orders, stock transfers, or gift cards until their ingredient and multi-location workflows are defined.

## State and persistence

- Store catalog, categories, and location names in browser local storage so this prototype survives refreshes and the draft-order picker can reuse the same records.
- This is browser-local prototype data only; it is not backed up, synced across devices, or stored on a server.
- Local availability and portion counts are prototype values, not authoritative stock or shared-capacity policy. Menu/package eligibility per date remains governed by the SRS and is not defined here.
- Validate restored local data before using it. Keep user-entered descriptions as text; do not render raw HTML.
- Keep menu images client-local and bounded in size; do not upload them.

## Interaction contract

- The Menu list supports search and active/inactive views. Create and edit return to the list with a status message.
- Categories can be added and are selectable from the menu form.
- Inventory shows portions for the selected kitchen; editing a count affects only that menu and location.
- The draft-order picker shows active catalog items only and offers a route to manage the catalog when it is empty.
- Mobile pages expose the same three destinations through a compact route-backed navigation row.

## Addendum — Shopify Products-inspired Menu dan Porsi (25 Dec 2026)

### Approved adaptation

- The parent **Menu dan Porsi** link opens `/dashboard/menu` as the main catalog. Remove the redundant **Menu** child entry; keep **Kategori** and **Inventaris** as child routes.
- Reuse the Products page hierarchy exactly: heading/actions, unboxed inline metric strip, one pill-shaped view/search/column toolbar, and an edge-to-edge table. Header actions collapse into overflow menus at narrower widths. Do not add summary cards, a framed table card, or a separate row-action column.
- Keep the inline period picker (**Hari ini**, **7 hari terakhir**, **30 hari terakhir**) and status view menu (**Semua**, **Aktif**, **Draf**, **Diarsipkan**). Draft maps to unavailable prototype records; archived remains empty until an archive state exists.
- Sajiola table fields: photo, menu name, status, available portions for the selected location, category, service, one portion label, and price per portion. The menu name itself opens edit.
- **Lihat sebagai** opens a read-only local preview; it is not a public storefront or backend integration.
- Add/edit remains a full-page flow. Fields are the existing Sajiola model: photo, name, plain-text description, category, one portion label, whole-rupiah price, service, and availability. Inventory quantities stay in the separate Inventaris route.
- Import/export uses local CSV with validation and preview before applying; imported menus begin with zero portions at each known location. No automatic overwrite of existing menu records.
- Sales-derived metrics must stay empty/“Belum ada data” until real sales data exists. Do not invent vendor, tax, shipping, HS, SKU/barcode, or SEO rules from Shopify.

### Data boundary

- Catalog, imported records, saved menu data, and preview remain browser-local under the existing `sajiola-menu-catalog-v1` storage contract.
- Per-location portions remain prototype values, not shared-capacity policy. SRS, backend, purchase, transfer, and public catalog requirements are unchanged.

# UX Contract

## Menu dan Porsi

### Navigation

- **Menu dan Porsi** opens the main catalog at `/dashboard/menu`; it is not a redirect to a separate **Menu** child.
- **Kategori**, **Koleksi**, and **Inventaris** remain direct child routes and the parent stays active on all Menu dan Porsi routes.
- On narrow screens, the main catalog, **Kategori**, **Koleksi**, and **Inventaris** remain available through compact route-backed navigation.

### Menu catalog

- `/dashboard/menu` is the main **Menu** catalog. The list follows the Shopify Products page structure: heading/actions, an unboxed inline metric strip, one pill-shaped view/search/column toolbar, then an edge-to-edge table without an outer card or action column. Header actions show all buttons on wide layouts, use an overflow menu at medium widths, and collapse secondary actions plus an icon-only **+ Menu** action on narrow layouts.
- The metric period selector offers **Hari ini**, **7 hari terakhir**, and **30 hari terakhir**. The **Semua** view menu contains **Semua**, **Aktif**, **Draf**, and **Diarsipkan**. Selecting **Draf** filters unavailable menu records; **Diarsipkan** is empty because the prototype has no archive state.
- The table maps only Sajiola fields: photo, menu, status, portions available at the selected location, category, service, portion label, and price per portion. Selecting a menu name or row opens `/dashboard/menu/[id]`.
- Sales-dependent metric values stay empty/“Tidak ada data” until Sajiola has actual sales data; do not replace them with menu-count or stock-total cards.
- **Tambah menu** opens `/dashboard/menu/baru`. **Lihat sebagai** switches the list to a read-only customer view: a top bar picks the service and kitchen, and the table shows per menu whether it appears, why not, and its price. Escape or the close button leaves it.
- Required fields are menu name, price in whole rupiah, and portion label. Description and photo are optional.
- Menu service is **Langganan**, **Acara**, or **Keduanya**. Availability controls whether the record appears in the draft-order picker.
- Menu selection uses native row checkboxes and a tri-state header checkbox. The header selects only the currently displayed results; selection and its exact count persist across search, filters, and sorting. Selected rows highlight, and **Tampilkan semua yang dipilih** limits the table to selected menus. The selection toolbar previews bulk edit, status, archive/unpublish, delete, sales-channel, catalog, tag, and collection actions. Those bulk actions currently show a backend-not-connected toast and do not mutate data; CSV export can still export selected menus.
- A successful create or edit returns to the Menu list and announces the result.
- CSV export includes the supported Sajiola menu fields; local image data and per-location inventory are not exported. CSV import validates and previews the file before confirmation, appends menu rows, and starts their per-location portions at zero.
- Shopify-only tax, vendor, shipping, HS, SKU/barcode, and SEO fields are not part of this Sajiola form.

### Categories and inventory

- `/dashboard/menu/kategori` follows the Shopify-style catalog layout: heading and add action, pill-shaped saved-view/search/options toolbar, and an edge-to-edge table of categories and menu counts. The toolbar selector chooses **Semua** or a saved view; usage filtering lives in **Opsi tampilan**. **Tambah kategori** expands inline into a pill-shaped name input with a trailing add action; a successful add shows the standard save toast. Saved views capture the usage filter, search, sort, and count-column visibility. **Atur ulang tampilan** restores the active view; **Simpan** updates a saved view or saves the current settings as a new one. Selected categories highlight; the selection toolbar previews bulk edit and delete without channel actions. These bulk actions do not mutate data yet.
- `/dashboard/menu/inventaris` shows available portions by selected kitchen location. Saving a count changes only that menu/location pair.
- New locations created under Pengaturan become available to inventory and start with zero portions for existing menus.

### Collections

- `/dashboard/menu/koleksi` follows the inspected Shopify collection list: a heading/add action, pill search and display options, and a table for image, title, menu count, conditions, and sales-channel count. Selection, selected-only display, sorting, and bulk edit/delete previews are available; bulk actions do not mutate data.
- `/dashboard/menu/koleksi/baru` and `/dashboard/menu/koleksi/[id]` use the Shopify-style collection editor layout: image, title, sales-channel/template previews, rich-text description, menu membership and conditions, and a search-engine listing preview.
- In the collection editor, **Item koleksi** sits above one bordered results surface with its view/filter/sort toolbar; do not wrap empty states or product tiles in another card. The right-side **Produk** source uses an unboxed rail, pill controls, and a dashed add control.
- The item toolbar switches grid/list, filters menu statuses, changes grid columns, sorts relevance/name, clears status filters, and changes page size. **Tidak dicantumkan** maps to Sajiola's existing **Tidak terdaftar** status; **Ditangguhkan** is a visual filter option with no matching Sajiola state.
- Collection records are stored in `sajiola-menu-catalog-v1` with the existing menu catalog. Existing collection-name strings migrate to basic collection records; menu form collection names remain compatible.
- Saving a collection locally updates its title and manually selected menu memberships. Conditions can match menu name, status, category, or service. Sales-channel and theme controls are local previews only; they do not publish or call Shopify.
- Collection images accept local PNG, JPG, or WebP files capped at 400 KB. No file is uploaded.

## Customers

- `/dashboard/pelanggan` lists only customer records saved for this Sajiola store. `/dashboard/pelanggan/baru` creates a local profile and `/dashboard/pelanggan/[id]` edits it.
- The customer form follows Shopify's full new-customer layout: overview/contact and marketing-consent fields, primary address, tax preference, private note, and tags. Indonesia is the default language, address country, and `+62` phone code.
- Marketing consent starts unchecked, can only be recorded when the matching contact method exists, and does not send messages. Customer tax preference is profile-only and does not change draft-order tax calculations.
- Profiles created in Sajiola are **Manual** and are available in the draft-order customer picker. **Online** profiles must come from a real Sajiola checkout integration; do not infer or fabricate them.
- Customer data and contact fields created in the draft-order picker use the same local catalog. The current draft remains a preview and is not persisted.
- Do not imply cross-store tracking or browsing activity, and do not show order counts or spend without real Sajiola sales data.

## Agentik

- `/dashboard/agentik` shows a readiness headline, three setup cards (facts, active menu, store policy), a source list, and a floating assistant bar that expands on focus and collapses with its button or Escape. No channel list is shown until a real connector is implemented and verified.
- `/dashboard/agentik/basis-pengetahuan` manages facts in five categories (Tentang usaha, Menu dan bahan, Pengiriman, Pesanan acara, Kebijakan) with search, per-category activate/deactivate, and facts added and edited in inline cards (no dialog), staged in one top save bar (Buang or Simpan), including activate toggles. New facts start inactive. Facts saved before categories existed are read as Tentang usaha.
- The assistant is read-only. It can answer and recommend from active public menu fields and facts explicitly marked active for AI; it must not read or receive customer identity, addresses, private notes, order history, payment data, or API keys.
- AI chat history is transient. Public catalog fields and active facts are sent to Token Harbor only when the owner submits a question. Do not send customer/order data.
- Facts are stored locally under `sajiola-agentic-facts-v1`. Activating a fact means it can be included in the next AI request; it does not publish to ChatGPT, Copilot, Shop, or another external channel.
- The Token Harbor route reads `TOKENHARBOR_API_KEY` server-side and is development-only until Sajiola has authentication and tenant-scoped persistent data. No AI tool can create or change menu, price, order, quota, subscription, or schedule records in this phase.
- Menu creation, description writing, external channel connectors, and owner-approved write actions are future work and require a separate approval.

### Data and recovery

- The prototype stores menu records, categories, locations, collection names, and collection records in `localStorage` under `sajiola-menu-catalog-v1`.
- Customer records are stored in `localStorage` under `sajiola-customers-v1`; this includes personal contact/address data and is browser-local, unencrypted, and not suitable for production customer data.
- Agentik facts are stored in `localStorage` under `sajiola-agentic-facts-v1`; only facts marked active for AI are included in a Token Harbor request.
- Saved category views are stored locally under `sajiola-menu-category-views-v1`; they are not shared across browser profiles or devices.
- Data is local to one browser profile; it is not sent to a server or synchronized across devices.
- Local availability and per-location portion counts are prototype values, not authoritative stock or shared-capacity policy. Menu-per-date/package eligibility remains governed by the SRS and is not defined here.
- Restored values are validated before use. Invalid or unavailable browser storage is reported, and new edits remain session-only rather than overwriting unreadable data.
- A menu has up to 5 local-only photos (PNG, JPG, or WebP, at most 10 MB each), shrunk in the browser before saving. Add by file picker or drag and drop. The first photo is the main one. Each photo can be previewed, named, given alt text, set as main, or removed. Nothing is uploaded.
- Search, filters, sorting, and selected columns are transient until saved as a category view; selected kitchen location remains transient. The current prototype has no server pagination or multi-user conflict behavior.
- Category and location pickers use the shared authored `DashboardSelect` backed by the existing accessible Select primitive.

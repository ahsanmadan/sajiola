# UX Contract

## Menu dan Porsi

### Navigation

- **Menu dan Porsi** opens the main catalog at `/dashboard/menu`; it is not a redirect to a separate **Menu** child.
- **Kategori** and **Inventaris** remain direct child routes and the parent stays active on all Menu dan Porsi routes.
- On narrow screens, the main catalog, **Kategori**, and **Inventaris** remain available through compact route-backed navigation.

### Menu catalog

- `/dashboard/menu` is the main **Menu** catalog. The list follows the Shopify Products page structure: heading/actions, an unboxed inline metric strip, one pill-shaped view/search/column toolbar, then an edge-to-edge table without an outer card or action column. Header actions show all buttons on wide layouts, use an overflow menu at medium widths, and collapse secondary actions plus an icon-only **+ Menu** action on narrow layouts.
- The metric period selector offers **Hari ini**, **7 hari terakhir**, and **30 hari terakhir**. The **Semua** view menu contains **Semua**, **Aktif**, **Draf**, and **Diarsipkan**. Selecting **Draf** filters unavailable menu records; **Diarsipkan** is empty because the prototype has no archive state.
- The table maps only Sajiola fields: photo, menu, status, portions available at the selected location, category, service, portion label, and price per portion. Selecting a menu name or row opens `/dashboard/menu/[id]`.
- Sales-dependent metric values stay empty/“Tidak ada data” until Sajiola has actual sales data; do not replace them with menu-count or stock-total cards.
- **Tambah menu** opens `/dashboard/menu/baru`. **Lihat sebagai** opens a read-only local preview.
- Required fields are menu name, price in whole rupiah, and portion label. Description and photo are optional.
- Menu service is **Langganan**, **Acara**, or **Keduanya**. Availability controls whether the record appears in the draft-order picker.
- Menu selection uses native row checkboxes and a tri-state header checkbox. The header selects only the currently displayed results; selection and its exact count persist across search, filters, and sorting. **Tampilkan yang dipilih** shows selected menus across filters, while **Batalkan pilihan** clears selection and returns to the normal filtered list. Selection is view-only: there are no bulk status-changing actions; the existing CSV export can still export selected menus.
- A successful create or edit returns to the Menu list and announces the result.
- CSV export includes the supported Sajiola menu fields; local image data and per-location inventory are not exported. CSV import validates and previews the file before confirmation, appends menu rows, and starts their per-location portions at zero.
- Shopify-only tax, vendor, shipping, HS, SKU/barcode, and SEO fields are not part of this Sajiola form.

### Categories and inventory

- `/dashboard/menu/kategori` creates categories and shows how many menu records use each category.
- `/dashboard/menu/inventaris` shows available portions by selected kitchen location. Saving a count changes only that menu/location pair.
- New locations created under Pengaturan become available to inventory and start with zero portions for existing menus.

### Data and recovery

- The prototype stores menu records, categories, and location names in `localStorage` under `sajiola-menu-catalog-v1`.
- Data is local to one browser profile; it is not sent to a server or synchronized across devices.
- Local availability and per-location portion counts are prototype values, not authoritative stock or shared-capacity policy. Menu-per-date/package eligibility remains governed by the SRS and is not defined here.
- Restored values are validated before use. Invalid or unavailable browser storage is reported, and new edits remain session-only rather than overwriting unreadable data.
- Menu photos are local-only PNG, JPG, or WebP files capped at 400 KB. They are not uploaded.
- Search, filters, sorting, selected columns, and selected kitchen location are transient view state. The current prototype has no server pagination or multi-user conflict behavior.
- Category and location pickers use the shared authored `DashboardSelect` backed by the existing accessible Select primitive.

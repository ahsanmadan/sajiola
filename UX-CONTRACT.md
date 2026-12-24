# UX Contract

## Menu dan Porsi

### Navigation

- **Menu dan Porsi** is an expandable dashboard section with three direct routes: **Menu**, **Kategori**, and **Inventaris**.
- On narrow screens, the same routes appear in a compact navigation row.
- The parent navigation remains active on all three routes and on menu create/edit routes.

### Menu catalog

- `/dashboard/menu` lists menu records and supports local search plus **Semua**, **Aktif**, and **Nonaktif** views.
- **Tambah menu** opens `/dashboard/menu/baru`. Selecting a menu opens `/dashboard/menu/[id]` for editing.
- Required fields are menu name, price in whole rupiah, and portion label. Description and photo are optional.
- Menu service is **Langganan**, **Acara**, or **Keduanya**. Availability controls whether the record appears in the draft-order picker.
- A successful create or edit returns to the Menu list and announces the result.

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
- Menu search and status filters are transient. The current prototype has no server pagination or multi-user conflict behavior.
- Category and location pickers use the shared authored `DashboardSelect` backed by the existing accessible Select primitive.

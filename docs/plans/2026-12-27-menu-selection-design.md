# Menu Catalog Selection — Approved Design

## Behavior

- Use a native checkbox per menu and a tri-state header checkbox.
- Header selection applies to the currently displayed rows, not every menu outside the current filters.
- Keep selected menu IDs and the exact count when search, status, service, category, or sorting changes.
- The **Tampilkan yang dipilih** switch shows all selected menus across those filters.
- **Batalkan pilihan** clears the selection and returns to the normal filtered list. Deselecting the last menu while showing selected items also returns to the normal list.
- Selection does not change menu data. Existing CSV export continues to export selected menus when any are selected.

## Out of scope

- Bulk status changes, archive, delete, or other data mutations.
- Pagination, URL persistence, and cross-device selection.
- Shopify changes.

## Verification

- Automated tests, build, and type-check are not run, per user direction.

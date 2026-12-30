# Menu Collections — Approved Design

## Scope

- Add **Koleksi** to Menu dan Porsi navigation on desktop and narrow screens.
- Add a Shopify-style collection list at `/dashboard/menu/koleksi`.
- Add create and edit flows at `/dashboard/menu/koleksi/baru` and `/dashboard/menu/koleksi/[id]`.
- Match the inspected Shopify collection list and create screen as closely as the Sajiola shell allows.
- Reuse the existing TinyMCE menu description editor for collection descriptions.
- Keep the item list to one bordered surface and the product-source rail unboxed; avoid nested cards.

## Behavior

- Persist collection records in browser storage, with validation and a recoverable session-only state if storage is unavailable.
- Keep collection names available to the existing Menu form collection picker.
- Support collection title, image, rich-text description, manual menu membership, product-source/condition controls, channel/theme previews, and search listing fields.
- Shopify channel and theme controls are local previews only. Do not call Shopify or a backend.
- Collection list supports search, selection, selected-only display, sorting, and the inspected table fields.
- Bulk edit/delete are previews only and do not mutate collection data.

## Out of scope

- Shopify data changes, backend/API integration, real sales-channel publishing, and server synchronization.
- Full Shopify product-condition language or public storefront rendering.
- Automated tests, build, or type-check unless requested.

## Verification

- Verify list/create/edit navigation and local persistence in the running app with BrowserMCP.
- Do not modify Shopify data or commit changes.

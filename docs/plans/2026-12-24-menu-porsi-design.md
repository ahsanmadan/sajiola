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

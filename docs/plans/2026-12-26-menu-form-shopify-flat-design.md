# Menu Form — Shopify-like Flat Layout

## Approved design

- Remove outer card borders, rounded corners, and backgrounds from the Media, Description, and Price sections.
- Keep the dashed media upload area, the outlined name/price inputs, and one border around the rich-text editor.
- Separate main-form sections with spacing and subtle horizontal dividers.
- Keep the current right-side fields only: availability, category, service, and portion label. Render them as compact, cardless rows with labels on the left and controls on the right.
- In edit mode, end the breadcrumb with the current menu name (`Menu / <menu name>`); keep `Tambah menu` for the create route.
- At wide widths, center a bounded main column beside the right metadata rail; stack the rail below the form at narrower widths.
- Reuse the `draft/baru` header layout: `px-5 py-8 sm:px-4 sm:pt-3 sm:pb-8`, a 28px row, 28px back button, and the same tooltip/hover treatment. Keep only back + breadcrumb in that row; center the form grid below it.
- Use a 32px circular secondary-style back control with a 16px chevron-left icon.
- Show the Sajiola bowl mark beside the `Menu` breadcrumb label.
- Use the draft breadcrumb's 15px labels and 22px Sajiola bowl icon.
- Save-button placement is pending the user's next direction; do not add it back to this header.
- Style selector controls to follow the inspected Shopify treatment: 13px text with 20px line height, 28px height, pill shape, `#f2f2f2` resting background, `#ebebeb` hover background, and a 150ms background/shadow transition.
- Preserve existing Sajiola option lists and localStorage behavior. Do not add Shopify-only fields such as vendor, theme template, collections, tags, or product taxonomy.

## Reference observations

- The Shopify right rail uses compact rows and thin dividers rather than a card around each field.
- Its category control opens a picker; hover changes the control background. This design matches the visual treatment while retaining Sajiola's existing category/service dropdown behavior and data model.

## Out of scope

- No backend or Shopify data changes.
- No new menu fields, taxonomy, or status behavior.
- No automated tests or type-checks, per user direction.

# Customer Directory — Approved Design

## Structure

- Add a customer list at `/dashboard/pelanggan`, matching the approved Menu list pattern from `design-dashboard.md`.
- Add Shopify-style full-page create/edit routes at `/dashboard/pelanggan/baru` and `/dashboard/pelanggan/[id]`.
- Reuse `DashboardPageHeading`, `DashboardSelect`, the Sajiola `Dialog` wrapper, existing form/button styles, and rounded Hugeicons.
- Extract shared customer fields so the customer page and Draft order customer picker use the same fields and behavior.
- The list shows only real stored records: customer name, email, phone, primary address, and source. Do not fabricate order count, spend, or browsing activity.

## Customer data and behavior

- Store validated customer records under `sajiola-customers-v1` in one customer catalog/provider used by both the customer page and `/dashboard/pesanan/draf/baru`.
- Records added in Sajiola are `Manual`; a record may be `Online` only when a real checkout integration provides it. Do not fabricate online customers or import cross-store data.
- Manual customers created from the Draft order picker are saved to the same catalog and then selected in the current draft.
- A customer record is scoped to this Sajiola store. The UI must state that it is not a list of other shops or people who only browsed.
- The current prototype has no real checkout, order history, or customer totals. Do not invent those metrics or send marketing messages.

## Shopify new-customer form surface

- Match the inspected page’s sections: customer overview, primary address, tax details, private note, and tags.
- Overview fields: first name, last name, language (Indonesia default), email, phone with Indonesia `+62` default, and email/SMS/WhatsApp marketing-consent controls. Consent starts unchecked and is only stored as an explicit local preference; it never triggers sending.
- Address dialog fields: first/last name, company, address, apartment/suite, city, province, postal code, country, and phone.
- Tax setting options are the inspected values: **Pungut pajak**, **Pungut pajak kecuali jika ada pengecualian**, and **Jangan pungut pajak**. This is stored as a local customer preference and does not change order tax calculations.
- Customer name is required; preserve contact/address fields as editable inputs and validate email/phone only when supplied.
- Email/SMS/WhatsApp consent fields default to unchecked and are enabled only when the corresponding contact method is present. They record consent only; they never send messages.

## Persistence and privacy

- Customer data is personal information stored in browser `localStorage` for this prototype; it is not encrypted, sent to a server, or synced across devices. Show a clear local-only notice; do not use real customer data for production.
- No Shopify data is read into Sajiola or modified. Online profiles remain unavailable until a real checkout source is implemented.
- Do not store credentials, full payment data, or tax identifiers.

## Verification

- Check list/create/edit routes, local persistence, marketing-consent default states, address dialog, and Draft order picker integration with BrowserMCP.
- Do not run build, type-check, automated tests, or commit unless requested.

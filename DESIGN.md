# Sajiola Landing Page — Design Context

**Status:** Initial implementation direction; brand decisions remain provisional.

## Audience and job

Public marketing page for Indonesian catering business owners and operators. Explain the planned Subscription and Event Catering services. Do not imply that the product or integrations are publicly available.

## Visual direction

- Clear, spacious sans-serif typography with Shopify POS as a reference for readability and hierarchy, not a source to copy.
- Use a white page canvas to match the user's Shopify POS reference; retain leaf-green as the accent and quiet neutral contrast for placeholders and dividers.
- Layout is editorial and left-aligned. Use product media only when approved, accurate assets exist.
- Empty asset slots are neutral grey boxes that preserve their planned aspect ratio and visibly say **“Aset belum tersedia”** with a short description of the intended asset.
- Supplied brand assets: `sajiola-wordmark-hijau-muda.png` and `sajiola-inisial-hijau-muda.png` for dark surfaces, `sajiola-wordmark-hijau-tua.png` and `sajiola-inisial-hijau-tua.png` for light surfaces, plus white variants for contrast needs. All are transparent PNGs under `apps/web/public/assets/`.
- Do not substitute stock photos, customer logos, testimonials, or invented product screenshots.

## Type and layout

- Use the system sans-serif stack to avoid a remote font dependency in this scaffold.
- Display headings use tight tracking and fluid sizing; body copy stays readable and short.
- Content is constrained to a centered maximum width. Multi-column sections collapse to a single column on small screens.
- Header navigation sits beside the wordmark, uses 18px links on desktop, and keeps the primary action aligned right; compact link sizing and spacing on mobile keep all links visible.
- Use one consistent rounded geometry for media surfaces and pill-shaped actions.

## Interaction and accessibility

- Anchor navigation and native disclosure elements; no hover-only content.
- Motion is limited to interaction feedback and smooth anchor navigation; respect `prefers-reduced-motion`.
- Keep visible keyboard focus, skip navigation, semantic headings, descriptive image labels, and WCAG AA contrast.
- Keep the page in the approved light theme regardless of the operating system color preference; verify narrow mobile layouts.

## Content guardrails

- The product is in development and not available for public use.
- Xendit Sandbox uses virtual funds; notification provider and ledger are simulations.
- No unsupported price, testimonials, customer logos, metrics, or launch commitments.

# Dashboard Consistency Pass — Approved Scope

## Approved references

- `/dashboard/pesanan/draf/baru`
- `/dashboard/menu/kategori`
- `/dashboard/menu`
- `/dashboard/menu/baru`

Use `design-dashboard.md` for visual and component-reuse rules. Keep `UX-CONTRACT.md` for behavior, route, and data semantics.

## Scope

- Align `/dashboard/menu/koleksi`, `/dashboard/menu/koleksi/baru`, `/dashboard/menu/inventaris`, and `/dashboard/pesanan` to the closest approved page pattern.
- Reuse existing `DashboardPageHeading`, `DashboardSelect`, Animate UI primitives, dialog wrapper, rich-text editor, and dashboard shell where applicable.
- Align page padding, header action sizing, search/filter toolbar, table headers/rows, form header, SaveBar, fields, and motion states.
- Also fix the specifically reported Category filter combobox: animate the popup, keep it inside the viewport/above its trigger when needed, and give options breathing room. Keep its options and filter behavior unchanged.
- Preserve current routes, form values, filters, disabled/preview actions, local persistence, and business behavior. This is a visual/component consistency pass only.

## Do not change

- No backend or Shopify integration.
- No behavior changes to disabled Pesanan filters or preview-only collection actions.
- No unrelated changes to the four approved source pages. The only approved-reference edit is the user-reported Category combobox popup placement/spacing.
- No new dependencies, build, type-check, automated tests, or commit.

## Verification

- Verify the four target routes and the reported Category combobox placement in the running local app with BrowserMCP.
- Leave existing local data unchanged.

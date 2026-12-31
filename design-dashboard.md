# Dashboard Design System

**Mandatory for dashboard UI work.** Match the approved pages below; do not use other dashboard pages as visual references unless the user approves them.

## Source of truth

Approved visual references and their implementations:

| Approved page | Source |
| --- | --- |
| `/dashboard/pesanan/draf/baru` | `apps/web/app/dashboard/pesanan/draf/baru/draft-order-form.tsx` |
| `/dashboard/menu/kategori` | `apps/web/app/dashboard/menu/menu-categories.tsx` |
| `/dashboard/menu` | `apps/web/app/dashboard/menu/menu-list.tsx` |
| `/dashboard/menu/baru` | `apps/web/app/dashboard/menu/menu-form.tsx` |
| `/dashboard/agentik` | `apps/web/app/dashboard/agentik/agentic-dashboard.tsx`, `assistant-bar.tsx` |
| `/dashboard/agentik/basis-pengetahuan` | `apps/web/app/dashboard/agentik/basis-pengetahuan/knowledge-base.tsx` |

Use `apps/web/app/globals.css` and the shared components below for tokens and behavior. `UX-CONTRACT.md` remains the source for product behavior, route rules, and local-data semantics; this file defines visual and component-reuse rules only.

## Required reuse

Before creating a UI primitive, search these implementations and reuse the closest existing one. Do not add a second component or another UI library for the same job.

| Need | Use | Import / reference |
| --- | --- | --- |
| Dashboard page title | `DashboardPageHeading` | Shared file: `apps/web/app/dashboard/components/dashboard-page-heading.tsx`; menu pages use `../components/dashboard-page-heading`, draft form uses `../../../components/dashboard-page-heading` |
| Empty list (no data yet) | `DaftarKosong` | `apps/web/app/dashboard/components/daftar-kosong.tsx` |
| Static single-value select | `DashboardSelect` | `../components/dashboard-select`; wrapper at `apps/web/app/dashboard/components/dashboard-select.tsx` |
| Searchable or multi-select combobox | Animate UI Base UI `Combobox` | `@animate-ui/react/primitives/base-ui/combobox`; examples in `menu-categories.tsx` and `menu-form.tsx` |
| One or two short fields | `IsianDiTempat` | `components/isian-di-tempat.tsx`; opens directly below its trigger |
| Long form or details | `PanelSamping` | `components/panel-samping.tsx`; right-side panel, full screen on phones |
| Choosing menus | `PilihMenu` + `useLayarPenuh` | `menu/pilih-menu/pilih-menu.tsx`; full screen, modes `jumlah`, `banyak`, `satu` |
| Permanent delete confirmation | `KonfirmasiDiTempat` | `components/bagian-formulir.tsx`; replaces the row or toolbar content |
| Quantity | `PengaturJumlah` | `components/bagian-formulir.tsx`; minus, typed number, plus |
| Rupiah amount | `IsianRupiah` | `components/bagian-formulir.tsx`; thousands separators while typing |
| Date and time | `PilihTanggal`, `PilihJam` | `components/pilih-tanggal.tsx`, `components/pilih-jam.tsx` |
| On/off switch | `Sakelar` | `pengaturan/components/potongan.tsx` |
| Text field class | `gayaIsian`, `gayaTeksPanjang` | `pengaturan/components/potongan.tsx` |
| Button and floating menu classes | `gayaTombolUtama`, `gayaTombolLain`, `gayaTombolHapus`, `gayaMelayang` | `components/bagian-formulir.tsx` |
| Rich-text description | `MenuDescriptionEditor` | Dynamic import from `./menu-description-editor`; styles in `menu-description-editor.css` |
| Page/shared-element transition | `PageTransition`, `PageTransitionShared` | `@/components/animate-ui/components/page-transition` |
| Toast host | Existing dashboard `Toaster` | Mounted once by `apps/web/app/dashboard/layout.tsx`; do not add another page-level toaster |
| Menu child navigation | `MenuNavigation` | `./menu-navigation` |
| Menu/category/location state | `useMenuCatalog` | `apps/web/app/dashboard/menu/menu-catalog.tsx`; use the existing provider/context instead of making a second local store |
| Icons | `HugeiconsIcon` + `@hugeicons/core-free-icons` | Match the icon imports and 14–20px sizing in the approved source |

The existing `DashboardShell` (`apps/web/app/dashboard/components/dashboard-shell.tsx`) already owns the dark sidebar, white rounded main surface, sidebar state, `MenuCatalogProvider`, and `CustomerCatalogProvider`. Dashboard pages render inside it; never recreate the shell or mount a second catalog provider.

### Selects and overlays

- Use `DashboardSelect` for ordinary single-value choices. It wraps the authored Animate UI Select (`apps/web/components/animate-ui/select.tsx`).
- Its actual variants are:
  - default: 32px high, 40px on phones, 10px radius. Do not pass `height`;
  - `appearance="menu-metadata"`: 28px high, pill-shaped, transparent until hover/open;
  - `appearance="inline-measurement"`: borderless, square, transparent.
- For searchable, custom-rendered, or multi-value selection, use the Animate UI Base UI `Combobox` pattern from the approved files. Do not replace it with a native select or a different combobox library.
- Floating menus and combobox popups must animate and stay within the viewport. If there is not enough space below the trigger, open above it; do not let the popup clip or cover the trigger. Preserve the reference offset (4px for the shared Select/Combobox positioners).
- In the Category **Opsi tampilan** popover, its sort and usage-filter combobox menus appear below the trigger (`side="bottom"`) with a 4px gap. Flip above when there is insufficient space below, and keep the popup above its parent overlay.
- Every dashboard popover or floating action menu uses an existing Animate UI primitive (`Popover`, `DropdownMenu`, `Combobox`, or `DashboardSelect`); do not use raw `<details>` or hand-positioned panels. Popovers dismiss on outside pointer/focus and Escape; controlled popovers use `open`/`onOpenChange`, and actions that complete a task close their popover explicitly.
- Keep one-line popup actions compact: 28px high (`h-7`), 12px text (`text-xs leading-4`), and `px-2.5` horizontal padding. Use `p-1.5`/`p-2.5`/`p-3` panel padding; reserve taller rows for controls that need a larger touch target, not simple menu actions.
- Do not open a centered modal. Pick the surface by content:
  - one or two fields (note, discount, shipping, tags, reason): `IsianDiTempat`, right below the trigger. The trigger gets `aria-expanded`, and a second click closes it;
  - long forms and details (new customer, address, order details, CSV import, bulk edit): `PanelSamping`;
  - choosing menus: `PilihMenu`. The browser Back button closes only the picker, and the page keeps its values.
- `PanelSamping` takes `buka`, `onTutup`, `judul`, `children`, optional `footer`, optional `lebar` (760px instead of 440px). Pass `buka={condition}` instead of mounting it conditionally, so the closing motion runs.
- "Batal" discards the change. Keep a draft value while a field is open.
- Deleting data that can be restored happens at once, with an "Urungkan" toast. Permanent deletion asks first with `KonfirmasiDiTempat`. Actions that are still previews must say so.
- All floating menus use `gayaMelayang`: 16px radius, line border, one shadow. Their rows use a 12px radius and are at least 40px high on phones.
- `AnimatePopover` and `AnimateDropdownMenu` are already used in the approved menu form. Prefer those established primitives over hand-built overlays when the same interaction is needed.

`DashboardSelect` currently uses a 4px positioner offset and does not expose `alignItemWithTrigger`. The wrapper underneath defaults that option to `true`, which uses a special overlap alignment and can ignore side/alignment placement until it falls back. Keep the shared default unchanged, but set `alignItemWithTrigger={false}` for controls that need normal collision-aware placement so the popup can flip above the trigger near the viewport edge. Extend `DashboardSelect` to pass this existing option through; do not add a second select implementation.

Examples from the approved source:

```tsx
import { DashboardSelect } from "../components/dashboard-select";
import { Combobox } from "@animate-ui/react/primitives/base-ui/combobox";
import { PanelSamping } from "../components/panel-samping";

<DashboardSelect
  appearance="menu-metadata"
  height={28}
  id="menu-field-service"
  label="Layanan menu"
  onChange={handleChange}
  options={options}
  value={value}
/>

<PanelSamping buka={open} onTutup={close} judul="Alamat" footer={footer}>
  {children}
</PanelSamping>
```

### Components that are not shared yet

- The approved pages do **not** expose a shared Breadcrumb, Table, or unsaved-changes SaveBar component.
- Reuse their exact class recipes and interaction patterns rather than inventing a new visual variant. Do not claim a local pattern is a shared component.
- The inline category combobox helper is page-local; use it as a reference, or use `DashboardSelect` / Animate UI `Combobox` as appropriate. Do not add another library.

## Visual tokens and type

Global tokens are defined in `apps/web/app/globals.css`:

| Token | Actual value |
| --- | --- |
| `bg-page` | `#ffffff` |
| `text-ink` | `#17231b` |
| `text-muted` | `#5d685f` |
| `border-line` | `#d8ded8` |
| `accent` | `#35684a` |
| `accent-strong` | `#234d35` |
| `accent-soft` | `#dce9de` |

Approved screens also use Shopify-inspired neutrals locally (`#101010`, `#202223`, `#4a4a4a`, `#f2f2f2`, `#e5e5e5`). Keep those scoped to the matching component; do not create a new global palette.

- `DashboardPageHeading` is the shared h1: `text-base`, `leading-[1.2]`, semibold, `tracking-[-0.025em]`.
- Most dense table and form labels use 13px; ordinary body text uses 14px (`text-sm`); helper/error text uses 12px (`text-xs`).
- The menu name field is intentionally large: 24px (`text-2xl`) with a 32px line-height.
- A compact 28px button (`h-7`) uses 12px text (`text-xs`) with `leading-4`; use 14px icons for icon+label actions and 14–16px for icon-only actions. A 32px button (`h-8`) normally uses 14px text. The unsaved SaveBar is an observed exception: its text/buttons use 13px.
- Give controls the padding already used by the approved recipes: compact text actions use `px-2.5` or `px-3`; icon-only controls are at least `size-7` with a 14–16px icon. Do not squeeze a label against the button edge.
- Use rounded-outline Hugeicons from `@hugeicons/core-free-icons` through `HugeiconsIcon`, usually `strokeWidth={1.5}`. Use 20px for page-heading marks and 14–16px for controls. Do not substitute emoji or text glyphs for an available icon.
- Use `text-ink`, `text-muted`, `border-line`, and `accent` before introducing literal colors. Preserve page-local literal values when reproducing an approved control.

## Sizing, spacing, and surfaces

### Page consistency rules

`/dashboard/menu/baru` is the reference. Beranda and the store editor (`/dashboard/toko-online/atur`) are exempt.

- **List page heading:** the h1 starts 24px from the top of the window on desktop. Use `px-5 py-4 sm:px-6 sm:pb-5` with a `flex min-h-7 items-center` header, so the h1 lines up with the 28px buttons and stays put when there are none, or `bilahAtas` from `toko-online/gaya.ts` for the sticky Toko online bars. Pengaturan pages use their own frame, with the h1 at 44px; its sub-pages put a back button above the h1.
- **Header buttons:** 28px (`h-7`).
- **Fields and selects:** 32px, 40px on phones, 10px radius, everywhere including panels. Search boxes and the 24px name field keep their own size.
- **Create and edit pages:** breadcrumb only, no large title. The last breadcrumb item is the page h1.
- **Empty list:** `DaftarKosong` with a 226px image, 16px semibold title, one 13px sentence, one 28px button. A search or filter without results stays plain text without an add button.
- **Wording:** buttons that create data say "Tambah ...", never "Tambahkan ...". Create buttons in a page header carry a 14px plus icon. Sentences may still use "Tambahkan".
- **Phone:** text inputs use at least 16px type (`max-md:text-base`) so iOS does not zoom. Do not shrink touch targets that are already larger than the desktop size.

These are observed variants, not a new universal component scale:

| Element | Approved implementation |
| --- | --- |
| Compact list/header action | 28px high (`h-7`), pill-shaped; e.g. `menu-list.tsx` header actions |
| Menu/category add action | 28px high, black pill; `menu-categories.tsx` add control |
| Form and panel actions | 32px high (`h-8`), 40px on phones, rounded-full; `gayaTombolUtama`, `gayaTombolLain` |
| Small icon action | Usually 28px (`size-7`); some form header actions are 32px (`size-8`) |
| `DashboardSelect` | 32px default; 28px for `menu-metadata` |
| Form field and select | 32px (`h-8`), 40px on phones, 10px radius |
| Icon | Usually 14–16px for controls; 18–20px for page/title marks |

Use the page’s existing container geometry:

- Menu list/category list: `px-5 py-4 sm:px-6 sm:pb-5`; category and menu tables scroll horizontally and remain edge-to-edge, not wrapped in a large outer card.
- Menu form: centered `max-w-[1320px]`; wide layout uses `820px` main content + `300px` metadata rail with `gap-12`.
- Draft order form: centered `max-w-[70.5rem]`; main form is `lg:w-[47.5rem]`; right detail rail is `17.5rem`.
- The mobile Menu navigation is `mt-5`, `h-8` links, a 1px bottom border, and is hidden from `md` upward (`menu-navigation.tsx`).

Surfaces are page-specific. The draft order uses the Shopify container-radius CSS fallback (`1.25rem`) for cards; the menu form uses 20px media/price/editor surfaces and a 24px option-group surface. Do not add a card around a section that is an edge-to-edge table in the approved reference. Do not put a second card inside a card; use spacing, dividers, or controls within the existing surface.

## Buttons and fields

Use `gayaTombolUtama`, `gayaTombolLain`, and `gayaTombolHapus` from `components/bagian-formulir.tsx` for form and panel actions: 32px high, 40px on phones, 13px text. List and page header actions stay 28px.

- Keep visible labels associated with fields. When validation fails, use `aria-invalid`, connect the message with `aria-describedby`, and focus the first invalid field, as `menu-form.tsx` does.
- Disabled buttons use `disabled:cursor-not-allowed` and visibly muted styles; do not communicate disabled state by color alone.
- Keep keyboard focus visible. Approved controls generally use a 2px `focus-visible` outline/ring with the accent color and an offset.
- Use native semantic buttons, links, inputs, labels, and tables. Do not make a clickable `<div>` where a button/link is appropriate.

### Compact inline-entry fields

- For small value-entry fields such as tags, use one bordered control surface. Keep saved values and one `+ Tambah ...` action chip inside it; do not split the action into a header icon, a separate input row, another submit button, and an empty-state message.
- Activating the chip reveals the input inside the same surface. Enter or the same chip commits the value; Escape cancels. Show validation beside the field, and keep only necessary per-value removal controls with saved values.
- The customer Tag field in `customer-form.tsx` is the reference: one compact control, one add action, and no separate “Belum ada” line.

## Motion and interaction states

The dashboard root already applies `PageTransition effect="slide"` (`apps/web/app/dashboard/layout.tsx`). The implementation in `page-transition.tsx` uses 180ms enter / 100ms exit for slide and falls back to fade when reduced motion is requested. Its fade effect is 300ms in / 150ms out; `PageTransitionShared` uses 450ms with the resize easing. Use shared elements only when the transition is part of an approved flow.

Observed local motion:

- Global button baseline in `globals.css`: 150ms `cubic-bezier(0.25, 0.1, 0.25, 1)` for color/background/border/shadow/opacity/scale; active scale is `0.97`.
- Select and dropdown trigger transitions are reduced to 100ms by `data-slot`.
- `menu-categories.tsx` action recipe: motion-safe 150ms ease-out; hover scale `1.015`, active scale `0.98`; disabled scale remains 1.
- Category/menu selection toolbar: opacity + 4px vertical movement, 160ms ease-out; view actions use 180ms ease-out.
- The category add pill uses `PageTransition effect="fade"` and `PageTransitionShared name="category-add-control"` so its closed/input states morph together.
- Back and action tooltips in `menu-form.tsx` fade in over 75ms and 100ms respectively.
- Menu upload area: background 150ms and scale/decorative movement 350ms. Its dashed outline animation is 650ms and only runs when reduced motion is not requested.
- Unsaved SaveBar: opacity/vertical movement 150ms; its invalid-navigation shake is 280ms and is disabled for reduced motion.
- Respect `prefers-reduced-motion`; preserve the existing `motion-safe:` / `motion-reduce:` classes and Animate UI behavior.

Do not add decorative motion. Use the existing interaction pattern for hover, active, focus, disabled, open, selected, loading, and error states.

## Approved page patterns

### Menu list and category list

- Use `DashboardPageHeading`, then `MenuNavigation`.
- Header actions are compact 28px pills; responsive actions collapse into the existing overflow menu pattern in `menu-list.tsx`.
- List toolbar is one pill-shaped row with the view/filter control, search field, and display options. Keep the table edge-to-edge below it.
- Tables are real `<table>` elements with captions, `scope`, sort state (`aria-sort`), and accessible checkboxes. The menu table is at least 1040px wide; the category table at least 520px and both scroll horizontally.
- Selection uses a native checkbox styled as a 16px custom checkbox, a true indeterminate header, selected-row background, and the existing animated selection toolbar. Bulk actions that are not implemented show the existing preview/toast; do not mutate data.

### Menu create/edit and the SaveBar (Image 1)

- `MenuForm` owns this pattern in `menu-form.tsx`; the SaveBar is not a global shared component.
- It appears only while `dirty` (`!sameFields(fields, savedFields)`), is sticky at `top-2`, centered, `z-50`, and visually a black pill with the message plus **Buang** and **Simpan**.
- Keep the SaveBar separate from the page header. **Buang** restores the saved/current record; **Simpan** submits the form and shows a success/warning toast.
- If a user tries to navigate away while dirty, the current pattern shakes the SaveBar rather than navigating (`navigasiKe` + `.menu-savebar-shake`).

Use this exact shell/classes from `menu-form.tsx` rather than making a second save-bar style:

```tsx
<div className="pointer-events-none sticky top-2 z-50 h-0">
  <div aria-hidden={!dirty} aria-live={dirty ? "polite" : undefined}
    className={`absolute top-0 left-1/2 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${dirty ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}
    inert={!dirty} role={dirty ? "status" : undefined}>
    <div className={`flex w-max max-w-full items-center gap-1.5 rounded-full bg-[#101010] p-1 pl-3 text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)] ${saveBarShakeKey ? "menu-savebar-shake" : ""}`} key={saveBarShakeKey}>
      <span className="min-w-0 truncate text-[13px] font-medium">Perubahan yang belum disimpan</span>
      <button className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#303030] px-3 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-[#3a3a3a] disabled:cursor-wait disabled:opacity-70" disabled={saving} onClick={buangPerubahan} type="button">Buang</button>
      <button aria-busy={saving} aria-label={saving ? "Menyimpan" : "Simpan"} className="inline-flex h-7 min-w-[64px] shrink-0 items-center justify-center rounded-full bg-white px-3 text-[13px] font-medium text-[#101010] transition-colors duration-100 hover:bg-[#e5e5e5] disabled:cursor-wait" disabled={saving} form="menu-form" type="submit">Simpan</button>
    </div>
  </div>
</div>
```

### Laporan (charts)

- One bordered panel holds the four metric buttons and one chart. The pressed metric drives the chart; the sliding 2px `#2f7d4f` bar marks it. A `Tabel` toggle shows the same numbers as a table.
- Charts are own SVG (`laporan/grafik.tsx`), no chart library. Current period is a 2px `#2f7d4f` line with a light area, the previous period is a flat `#e3e8e4` area behind it, and an unfinished last point is dotted. One y axis, hairline grid, 11px muted labels.
- The plot is one tab stop (`role="slider"`): arrow keys move the crosshair. Tooltips are `#101010` with white text.
- Two series use `#2f7d4f` and `#d9822b`, always with a legend and a visible total. `#b42318` is for failure only.
- Ranked lists use a `#e3efe6` proportion bar behind each row. Values stay in ink, right-aligned, tabular.
- Payment does not exist, so amounts are "nilai pesanan", never income. Sample data (`?contoh=1`) lives in memory only and always shows the `Data contoh` banner.

### Notifikasi (inbox)

- Rows come from `_usaha/notifikasi.ts`; only read ids are stored. Order: read toggle, 36px round type icon, title and one line of detail, action pill, time.
- Unread is a green dot plus a semibold title. The whole row is one link; the dot is a separate button. Handled items show a check and never count as unread.
- The sidebar badge counts unread items and stops at `9+`. After a change in the same tab, call `kabarkanPerubahan()`.

### Agentik

- Centered `max-w-[1090px]` grid: main column plus a 280px rail that lists sources. The readiness headline is 26px; setup cards are one bordered carousel, at least 244px tall, with a transparent PNG from `public/assets/agentik/` bleeding past the top, right, and bottom edges.
- The assistant is a sticky bottom bar (`assistant-bar.tsx`), max 640px wide, that expands into the conversation. Below 768px it is a button that opens a bottom drawer.
- Use Animate UI Base UI primitives through `agentik-ui.tsx`: `DetailPanel` (popover on desktop, drawer on mobile) and `Picker` (combobox). Switch also comes from Animate UI.
- Below 640px the card art becomes a top banner, and the card responds to horizontal touch swipes.
- Knowledge base lives on its own route with category sections and add-suggestion chips.
- Do not list external channels until a real connector exists. Token Harbor is the model provider, not a channel connector.
- The assistant is read-only. Send only active menus and activated public facts; never customer or order data.

### Form breadcrumb/header (Image 2)

`MenuForm` is the reference for the Menu create/edit header; `DraftOrderForm` has the matching back + breadcrumb treatment for draft orders.

- Menu form uses a sticky white header (`top-0`, `z-40`) inside its sticky container. The row is `h-8`, with a 28px circular back control, breadcrumb, and right-side action/navigation controls.
- Breadcrumb text is 14px; the menu breadcrumb mark is 16px. Page-heading icons are 20px in the approved list pages.
- The Menu form’s back action must pass through `navigasiKe` so unsaved changes are not lost. The Draft order breadcrumb uses `Link` and its `nav-back` transition type.
- No shared Breadcrumb component exists yet: follow these source implementations instead of adding a parallel breadcrumb library.

Canonical menu-header structure:

```tsx
<div aria-hidden="true" className="h-px -mb-px" />
<div className="sticky top-0 z-40 bg-white pt-8 sm:pt-3">
  <header className="flex h-8 items-center gap-2">
    <button aria-label="Kembali ke Menu" className="group/back relative grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03),0_5px_20px_rgba(0,0,0,0.03),0_8px_60px_rgba(0,0,0,0.03)] transition-[background-color,box-shadow] duration-0 ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none" onClick={kembali} type="button">
      {/* ArrowLeft01Icon is 20px */}
    </button>
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
      <Link className="inline-flex h-7 items-center gap-1 rounded-full px-1 text-sm leading-5 text-[#4a4a4a] no-underline transition-colors duration-100 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none" href="/dashboard/menu">
        {/* 16px RiceBowl01Icon + Menu */}
      </Link>
      <span aria-hidden="true">/</span>
      <span className="truncate text-sm leading-5 font-medium text-ink">Tambah menu</span>
    </nav>
  </header>
</div>
```

## Toasts

- The dashboard mounts one `Toaster` at `apps/web/app/dashboard/layout.tsx`; page code imports `toast` from `sonner`.
- Successful local save pattern in `menu-form.tsx` and `menu-categories.tsx`: `toast.success("Perubahan disimpan", { position: "top-center", duration: 2800, ... })`, with the 20px green check badge and dark pill style from those files.
- Storage problems use `toast.warning(storageWarning, { position: "top-center" })`. Unimplemented actions use a short top-center warning; never claim an unimplemented action succeeded.

## Agent checklist

1. Confirm the page is one of the four approved routes or ask which approved reference applies.
2. Search the component map above before authoring any control. Reuse an existing component/import first.
3. Copy the matching page’s exact structure and class recipe; do not mix styles from unapproved dashboard routes.
4. Preserve the existing behavior contract in `UX-CONTRACT.md`; keep this document focused on visuals and reusable implementation.
5. Verify hover/focus/active/disabled/loading/error and reduced-motion states, plus narrow layout. Do not add dependencies or duplicate components without a concrete gap and user approval.

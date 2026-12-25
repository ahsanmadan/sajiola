# Beranda Dashboard

## Approved scope

- Match Shopify's welcome, composer, and onboarding-card layout while keeping Sajiola copy and visual identity.
- Keep all new UI state in memory only; do not add backend calls, persistence, or destination pages.
- Link **Buat pesanan** to the existing draft-order route; show **Segera hadir** where no destination exists.
- Add a local dismiss action for onboarding cards.

## Reference evidence

At a 1862×943 CSS viewport, the Shopify reference uses a centered two-line welcome heading, a 620×104 composer, and 300×344 onboarding cards in a three-column grid with 16px gaps. Each card's media is 286×140; its dismiss control appears on hover.

## Sajiola adaptation

- Use the existing Sajiola welcome copy and 14 ChatGPT-generated transparent PNG cutouts in `apps/web/public/assets/beranda-cutouts/`, arranged as 4 menu, 3 subscription, 3 event, 2 customer, and 2 report objects. The objects are specific to Sajiola's Indonesian catering workflow, with no baked-in text or background.
- Keep the 286×140 media surface at `rgb(245, 246, 247)` in CSS; the separate cutouts provide the food and service objects. Their independent hover transforms and small opacity transition add depth without softening the art or animating the card copy. Transitions last 1.1s and stop under reduced-motion preferences.
- The card art is decorative (`alt=""`); the visible card title and description carry its meaning.
- Keep the Sajiola navigation and shared tokens; this is a dashboard-specific layout, not a global design-system change.
- The composer stays local-only. Its recent panel is an empty state; attachment and voice controls remain unavailable until supported.
- Dismissed cards return on refresh because no state is persisted.

## Approved visual revision

- Keep the existing 300×344 card grid, card copy, and 286×140 media surface. Rework only the art composition so objects read as distinct cutouts with more negative space instead of one crowded scene.
- Regenerate all 14 one-object PNGs in ChatGPT with a shared Sajiola product-render direction: tactile realistic materials, crisp silhouette, soft warm studio light, restrained contact shadow, transparent background, and no extra scene, text, or branding.
- Keep the 4/3/3/2/2 per-card object counts. Arrange one clear focal object with smaller supporting objects, separated enough that their silhouettes remain legible.
- Keep hover motion individual and subtle; do not blur the new crisp assets, and retain reduced-motion support. Verify PNG alpha and the composition in BrowserMCP before delivery.

## Sidekick UI prototype (approved)

- Keep the compact composer and add a right-hand Sidekick panel inside the Beranda work area. BrowserMCP showed the reference panel at about 356px wide at a 1862px CSS viewport; opening it shrinks/reflows the page rather than covering it, while the dashboard sidebar stays fixed.
- Use a 4px gutter in the dashboard shell's dark color between the white page and the white panel so the panel reads as a separate surface. Round the page edge facing the gutter and all panel corners; retain a small shell-colored margin beneath both surfaces.
- While Sidekick is open, keep the outer dashboard frame fixed and scroll only the Beranda content surface; its scrollbar sits between the page and Sidekick, not on the panel's outer edge.
- Match the measured Shopify scroll container with a slightly slimmer 9px WebKit width: auto scrollbar mode, gray thumb with transparent 2px border and full radius, transparent track, and native arrow controls.
- Unmount the panel after its close transition so hidden panel content cannot extend the page's scroll width.
- Animate the content-width change and panel arrival over 250–400ms with a soft ease-out. The panel's expand state fills the work area after the sidebar; its collapse and close controls restore the page. Hide the compact composer while the panel is open.
- Use a header with Terbaru, expand/collapse, and close controls; center the Sajiola empty-state mascot and prompt; dock the composer at the bottom. Keep hover, active, focus, Escape, and focus-restoration behavior.
- The Terbaru view provides back and new-chat controls but stays session-local; do not load or persist provider conversations.
- Rotate Sajiola-specific empty-field prompts every 3 seconds using the reference's 500ms opacity/blur cross-fade; stop rotating once the user types. Keep the mascot 28px wide in the compact composer.
- Keep prompts and conversation state in memory only. Do not send prompt or file contents to a provider and do not persist conversation history.
- The **+** menu mirrors the reference's File, upload, Target, Sebut, and app-mode controls. File selection only previews local filenames; it does not read or upload contents. Target and Sebut stay unavailable without Sajiola data sources. The app-mode switch is a local UI state only and never creates an app.
- Keep AI submission, dictation, and voice mode visibly unavailable until the user configures a provider.
- The user will choose and configure the AI provider later. Do not add provider-specific SDKs or API routes in this pass.

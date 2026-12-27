# Sajiola Agentik AI — Approved Phase Plan

## Direction

Follow the Shopify **Agentic Storefronts** setup pattern, with a separate read-only assistant in Sajiola. Shopify Sidekick is a different product: it assists the store admin, while Agentic Storefronts exposes eligible catalog and knowledge to external shopping agents.

## BrowserMCP findings

- Shopify Agentic Storefronts shows a catalog source, a knowledge base, and channel status for ChatGPT, Microsoft Copilot, Shop, and other channels.
- The inspected Shopify store showed those channels inactive and Shopify Catalog ineligible. Its setup suggestions included adding a product, completing policies, and publishing knowledge facts.
- Sidekick described read, analysis, content generation, and preparing some edits for owner review. It also said it had no verified tools for subscription calendars, quota, Pause, or Resume in this store.
- A hypothetical five-day lunch package request produced text and assumptions only. No Shopify record, setting, channel, or product was changed.
- Token Harbor's current public docs show OpenAI Chat Completions compatibility at `/v1/chat/completions` and streaming support. Its public model catalog currently lists free models; model availability and tool support must be verified at runtime. No key was used in these checks.

## Phase 1 — local, read-only prototype

1. Add `/dashboard/agentik` and an **Agentik** sidebar link, following the inspected Shopify layout:
   - readiness/checklist area;
   - catalog and knowledge-base source status;
   - channel rows that remain **Belum terhubung** until real connectors exist;
   - clear empty, loading, and provider-error states.
2. Add a compact read-only assistant panel powered by Vercel AI SDK and Token Harbor through `/api/agentik/chat`.
3. Add a local knowledge base for owner-curated public facts, with draft/published status. Owner edits are separate from AI actions and remain in this browser prototype.
4. The assistant may answer and recommend from active public catalog/package fields and published facts. It must not read or receive customer identity, addresses, private notes, order history, payment data, or API keys.
5. No AI tool calls or automatic record changes in this phase. Menu creation, descriptions, subscription changes, and other write actions are explicitly deferred to a later phase.
6. Use `deepseek-v4.1-flash:free` as the initial model default, configurable via `TOKENHARBOR_MODEL`. The public catalog also showed `mimo-v2.6-flash:free`. Do not assume tool-calling support from OpenAI-compatible chat support alone.

## Data flow and security

- Client sends only the current user message and an allowlisted, size-limited public context.
- A same-origin Next.js Route Handler calls Token Harbor using the AI SDK's OpenAI-compatible provider from the server only.
- Read the existing secret from `TOKENHARBOR_API_KEY`; never place its value in source, browser code, localStorage, logs, or this plan.
- The current dashboard catalog is localStorage-only. `apps/api` currently exposes only `/health` and has no auth, tenant context, or persistent catalog. The same-origin web provider route is **development-only** in this phase; production access requires authenticated server-side tenant data and rate limits.
- The approved provider payload is limited to the user prompt, public catalog/package fields, and explicitly published facts. No customer or order data.
- Chat history is transient; do not persist model requests or responses in localStorage.
- Do not run Token Harbor's remote PowerShell installer via `iex`. Review the provider's official docs/script first if an installation step proves necessary.

## Future phase — explicit approval required

- Add agentic tools for creating/editing menus and descriptions only after authenticated server persistence exists.
- Every write action must first produce a preview and require the owner to confirm; never auto-publish or change orders, prices, quotas, schedules, or payments.
- Add real external ChatGPT/Copilot/Shop connectors only after their official APIs, eligibility, data mapping, and authorization model are verified. Token Harbor model access alone does not activate those channels.

## Verification plan

- Use BrowserMCP to verify empty, ready, unavailable, request-validation, and provider-error states.
- The web package has no automated test script. Add mock-provider tests when a test runner is introduced; do not test by writing to a live store.
- A live provider request is not part of the default test run. It requires the server-side secret to be configured and must use the approved public-only payload.
- Do not deploy, publish, or commit unless explicitly requested.

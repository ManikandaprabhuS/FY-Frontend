# UI consistency implementation — Batch 1

Date: 2026-11-28. Review boundary: shared foundations and customer core only. Account/orders and admin adoption are intentionally deferred until approval. No backend, routes, stores, pricing, authentication, request contracts, media timing, or dependencies changed.

## Foundations

`src/styles/design-tokens.css` is the central token source. It defines neutral black/white surfaces/actions; readable muted text; success, warning, error and info pairs used only for meaning; Inter/system font stack; display/H1–H4/body/small/caption scale; 4/8px spacing; control/card/dialog/pill radii; shadows; focus outlines; content/prose widths; 44px controls; z-index layers; 375/768/1024/1440 breakpoints; 16/20/24 icons with 1.8 stroke; and reduced-motion-friendly transition durations. Legacy aliases remain for pages not yet migrated.

`src/components/ui/system` provides Button (primary/secondary/ghost/danger, sizes, loading), Input, Select, Textarea, Field, Toggle, Card, Icon, Tabs, EmptyState, ErrorState with optional retry, and an accessible wrapper around the existing Modal. Existing Badge/StatusBadge, Table, Pagination, Skeleton and toast helpers are re-exported, not duplicated. These existing implementations will be visually consolidated in their relevant review batch; this is not a claim that every page already uses the new system.

## Adopted views

Home, catalogue/collections (Classic, Metal, Wooden, Premium), FrameYaad Arts, product details, empty cart and empty checkout now share scoped typography, neutral controls/cards, focus styles and readable text. Shared customer footer decorative orange was removed. Collection titles retain single-line ellipsis. The catalogue filter sheet gains keyboard focus containment and return focus. Checkout address controls preserve their original fields, validation and handlers. Product error retry uses its existing product fetch only on explicit user request.

Home now has one persistent H1 on its collection heading; the animated decorative brand keeps its appearance without being a transient H1. Catalogue filter section headings have a consistent hierarchy. Banner readability uses a white text halo only, without restoring an image fade or panel. No hero playback or banner timing was changed.

## Measured verification

Screenshots: [before](ui-batch1-assets/before) and [after](ui-batch1-assets/after), ten views at each of 375, 768, 1024 and 1440px (80 captures). Shared-control fixtures have four additional screenshots. Machine-readable evidence: [comparison](ui-batch1-assets/comparison.json).

| View | Before/after API requests at 1440px | Exact method/path/query/body parity |
|---|---:|---|
| Home | 4 / 4 | Pass |
| Collections | 3 / 3 | Pass |
| Classic | 2 / 2 | Pass |
| Metal | 4 / 4 | Pass |
| Wooden | 4 / 4 | Pass |
| Premium | 2 / 2 | Pass |
| Arts | 2 / 2 | Pass |
| Product | 7 / 7 | Pass |
| Cart | 1 / 1 | Pass |
| Checkout | 8 / 8 | Pass |

All forty after captures have no page-level horizontal overflow or browser page errors. Axe scans at 375 and 1440px report zero violations across these ten captured states, compared with one or two violated rules per baseline view. This does not prove all dynamic states or image combinations are accessible.

Browser interaction checks passed for native controls, toggle, keyboard tabs, explicit retry, nested dialogs, background inertness, body scroll lock, Escape, focus return, and the real catalogue filter focus trap. Five new foundation tests pass. Full suite: 359 tests, 334 pass, the same 25 pre-existing failures as baseline (329/354 passed); no new failures. TypeScript/production build passes. Build SEO generation warns that the configured catalogue API is unavailable; regenerate SEO with that API reachable before deployment. Focused new-code lint passes; the existing Modal has a pre-existing onClose dependency warning.

## Scope and limitations

Requests used a loopback read-only harness against dedicated dev data. Writes were blocked; cart was an empty fixture to avoid its existing read-side upsert. No orders, employee/customer records, emails or stock were changed, so no dummy cleanup was needed. Populated checkout, actual purchase submission, real iPhone, arbitrary banner imagery and all error transitions are not certified by these screenshots. Legal placeholder links were not changed. Earlier unrelated working-tree changes remain outside this batch.

Review the four viewport sets and the image-text halo before approving Batch 2 (account/orders). This batch does not apply admin or account-page visual changes.

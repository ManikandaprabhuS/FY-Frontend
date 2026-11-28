# FrameYaad UI consistency audit

Date: **2026-11-28**. Scope: customer storefront and admin dashboard. Brand rule: **black/white and neutral grays; chromatic color only for meaningful status or product imagery**. This is an audit, not an implementation plan already applied.

## Executive finding

**Partly one app, but not consistently one design system.** The rendered site generally shares Inter, recognizable branding, Lucide icons and several useful common components. The largest differences are decorative purple/pastel admin treatments, very small typography, independently styled controls/cards, and uneven dialog accessibility. There are also measured tablet overflow defects. A shared font alone does not resolve these differences.

**No application source, backend behavior, database records, dependencies or configuration were changed for this audit.** Only this document and audit artifacts were added under `docs/`. Audit runner/harness files live outside the application repository. No production deployment, valid form submission, moderation, refund, file deletion or email send was performed.

### Summary scorecard

These are strict **design-consistency rubric scores**, not Lighthouse scores. Each area has five two-point checks; a check receives two points only when the named requirement is demonstrated, otherwise zero. NV means not verified, not an invented pass. Scores are conservative snapshots of this build/data, not a WCAG conformance certification.

| Area | Score / 10 | Result | Five checks and rationale |
| --- | ---: | --- | --- |
| Visual consistency | 4 | FAIL | Shared branding/shell conventions and neutral foundation pass; uniform page headers, card treatment and action styling fail |
| Typography | 2 | FAIL | Shared computed font family passes; single documented scale, mobile body >=16px, page-title H1 semantics and uninterrupted heading hierarchy fail |
| Color / contrast | 4 | FAIL | Black/white core contrast and text-labelled status components pass; decorative-color restriction, all text contrast and robust image-text contrast do not pass |
| Spacing / layout | 4 | FAIL | Existing spacing tokens and recurring responsive container patterns pass; single content grid, 4/8px spacing discipline and consistent card padding fail |
| Components | 4 | FAIL | Shared status/toast helpers and reusable modal/table foundations pass; uniform controls, pagination and state contracts fail |
| Iconography | 6 | FAIL | One imported icon library, predominately outline UI glyphs and generally paired icon/text placement pass; restricted sizes/strokes and no emoji fail |
| Responsive | 6 | FAIL | Most mobile stacking, common table/card adaptation and inspected mobile dialog fitting pass; universal overflow-free layout fails; actual iPhone safe-area/200% browser zoom not verified |
| Accessibility | 2 | FAIL | Text accompanies inspected business statuses; zero axe violations, universal accessible names/labels, universal modal keyboard behavior and universal 44px targets fail |
| UI states | 4 | FAIL | Reusable loading and empty-state patterns exist; uniform retry, feedback styling and verified action-state coverage do not pass |
| **Overall** | **4.0** | **Needs consolidation** | 36 / 90 rubric points; do not confuse this with an automated accessibility percentage |

## Method, evidence and limits

- Inspected **281 `.ts/.tsx/.css` files** under `src` using `rg` and a reproducible source-expression scan. Inventory: [source-inventory.json](ui-consistency-audit-assets/source-inventory.json).
- Captured **77 distinct page/popup/tab views at 375, 768, 1024 and 1440 CSS pixels: 308 screenshots**. The complete view manifest below links all four sizes. These are Edge/Chromium screenshots, not real-iPhone or WebKit results.
- Ran **154 axe-core scans**, at 375 and 1440 for each captured view, using WCAG 2 A/AA, 2.1 AA, 2.2 AA and best-practice tags. Intermediate widths have screenshot/layout measurements, not separate axe runs. Full selectors, HTML, failure summaries and contrast data: [measurements.json](ui-consistency-audit-assets/measurements.json), [extra-measurements.json](ui-consistency-audit-assets/extra-measurements.json), [customer bell](ui-consistency-audit-assets/extra-customer-bell.json), [refund settled recheck](ui-consistency-audit-assets/extra-refund-request-popup.json).
- Tooling was obtained with `npx --yes @axe-core/cli --version` and `npx --yes lighthouse --version`; versions reported were CLI 4.14.1 and Lighthouse 13.6.0. The installed CLI's axe-core browser bundle performed the scans; its exact engine version is in each raw scan. No audit package was added to the application's package manifest.
- Used the unchanged local frontend and a loopback-only read-only harness over the **dedicated dev database**. Existing dev records supplied products, orders, customer, employee, review and appointment content. The harness rejects non-GET/HEAD/OPTIONS requests, disables Realtime connections and does not start workers. It supplies controlled local audit identities rather than logging in to a real customer account. Token/role security is **not** being certified by this UI audit.
- **Cart GET is explicitly an empty fixture**, because the normal cart getter can upsert a cart. Therefore Cart/Checkout empty-state screenshots are not evidence for a populated checkout, coupon, upload, address-create or successful purchase flow. No fake products were inserted.
- Some captures include real first-load skeletons; their recorded `skeletons` count identifies that phase. Shared shell/footer elements repeat across views: node counts below are **observations, not unique defects**. Full-page screenshots can show a fixed mobile dock at its captured viewport position; this alone is not proof of an overlap bug.
- Definition-list/ARIA/contrast failures are actual axe results. The 44px target and mobile 16px body rules are additional project requirements. WCAG 2.2 AA target minimum is 24px with exceptions, not universally 44px. Inactive controls are exempt from WCAG contrast requirements; their readability is still a usability consideration. Decorative separators do not automatically need 3:1 if they are not essential to identifying a control.
- A 720 CSS-pixel reflow approximation was captured for Home/Orders with no horizontal overflow. **Actual browser zoom at 200%, OS font scaling, screen-reader use and real-iPhone safe areas remain NV.** Reduced-motion Home had zero playing videos in the measured probe; that is not a pass for all animations.
- Initial Lighthouse attempts failed due to Windows output-path quoting and harness scheduling; they were discarded and rerun successfully. A runner shutdown emitted a disposed-response error after saving results; zero page JavaScript exceptions were recorded in the primary screenshot run. Tool errors are not presented as app bugs.
- The Vite development output also emitted Recharts width(-1)/height(-1) container warnings during the audit. These are not thrown page exceptions and were not counted in the axe totals. Review Overview chart sizing during resize/loading as a P2 follow-up; no claim of a warning-free console is made.

### Lighthouse accessibility scores

| Page | Score / 100 | Final displayed URL verified | Raw result |
| --- | ---: | --- | --- |
| Home | 97 | `/` | [JSON](ui-consistency-audit-assets/lighthouse-home.json) |
| Contact | 96 | `/contact` | [JSON](ui-consistency-audit-assets/lighthouse-contact.json) |
| Admin login | 97 | `/fyadminlogin` | [JSON](ui-consistency-audit-assets/lighthouse-login.json) |
| Admin Orders | 89 | `/admin/orders` | [JSON](ui-consistency-audit-assets/lighthouse-orders.json) |

These are local accessibility-only runs. They are not performance scores, site-wide averages or proof that focus traps, brand restrictions, all image backgrounds or every responsive state pass.

## Top 15 problems, in impact order

Severity: **P1** = blocks access/legibility or a core brand requirement; **P2** = material consistency/usability issue. No P0 data-loss claim is made.

| # | Severity | Location / evidence | Problem | Concrete fix, not applied |
| ---: | --- | --- | --- | --- |
| 1 | P1 | `Modal.tsx:26-48`; review view/reject/delete, offer History, variant and Add colour dialogs; keyboard results in raw manifests | Focus can leave these dialogs; Escape does not close them. Focus handling is opt-in | Make the shared dialog behavior mandatory; one trap/restore/close implementation and nested-dialog tests |
| 2 | P1 | Shared admin shell, customer notifications, admin Profile/Settings; axe `button-name`, `label`, `select-name` | Icon controls and some form fields lack accessible names; visible adjacent text is not always programmatically associated | Name icon buttons and bind `label/htmlFor/id`; standard Field component |
| 3 | P1 | [Home 375](ui-consistency-audit-assets/home-375.png), collection pages; axe contrast details | Muted gray text fails AA; e.g. #777 on white is 4.478:1, not 4.5 | Darken the muted/placeholder tokens; check all actual surfaces without rounding up |
| 4 | P1 | [Home offer](ui-consistency-audit-assets/home-375.png), [image sampling](ui-consistency-audit-assets/image-contrast.json) | Dark offer copy can coincide with dark image regions; subtle shadow does not establish a guaranteed contrast floor | Define a separately approved contrast-safe art-direction contract or accessible copy treatment; test the actual image and future uploads |
| 5 | P1 | [Contact 1024](ui-consistency-audit-assets/contact-1024.png), [Refund Requests 768](ui-consistency-audit-assets/admin-refund-requests-768.png) | Page-level horizontal overflow: Contact 1315px at 1024px; Refund Requests 840px at 768px | Correct min-width/flex shrink constraints; constrain scrolling to the media/table card |
| 6 | P1 | [Employees 1440](ui-consistency-audit-assets/admin-employees-1440.png), [Create Employee 375](ui-consistency-audit-assets/create-employee-375.png); `employees.css:1-3` | Purple primary action, lavender icon/avatar surfaces and tinted borders are decorative, not status meaning | Replace decorative chromatic values with neutral tokens; retain semantic statuses and imagery |
| 7 | P1 | Admin forms/tables, banner subtext, customer detail; measured mobile body/labels include 9–15px | Dense typography is difficult to read on phones; mobile labels/body violate the requested >=16px rule | Set body/field labels to 16/24, use explicit caption role only for nonessential metadata |
| 8 | P1 | `Footer.tsx:43,190`; route inventory | Privacy Policy, Terms & Conditions and Refund Policy link to `#`; corresponding legal pages are absent | Link real, owner-approved legal pages when supplied; do not invent legal content |
| 9 | P1 | Employees/Reviews actions; 36px buttons; modal close button around 32px | Touch targets differ widely and many fail the requested 44px target | Standard 44x44 IconButton with controlled inner glyph size and spacing |
| 10 | P1 | `AppointmentDetailsView.tsx:25-30`; axe `definition-list`/`dlitem`; product swatches `aria-prohibited-attr` | Nested wrappers break description-list relationships; generic spans receive prohibited aria-label attributes | Use valid dt/dd grouping; expose swatch names as visible text or correctly named semantic elements |
| 11 | P2 | `AdminLayout.tsx:181`; Checkout/Customer Order/Admin Login screenshots | Sidebar brand is an H1 while main titles are inconsistently H1/H2; other pages have no H1 | Make shell brand non-heading; provide one main page H1; use H2 for cards and H3 for subgroups |
| 12 | P2 | Employees vs Refund Requests vs customer forms; computed control inventory | Native controls/cards are restyled independently; buttons have 12 observed radius strings and 40 padding strings | Shared Button/Field/Card primitives with explicit variants, not page CSS overrides |
| 13 | P2 | `EmployeesPage.tsx:147,170`; shared ConfirmDialog elsewhere | Employee actions use browser-native confirm while other actions use branded dialogs | Use one accessible confirm presentation without changing handlers/protections |
| 14 | P2 | Notifications list error `NotificationsPage.tsx:119`; Employees list `:214`; Settings placeholders | List errors do not consistently expose a retry; Settings has under-construction tabs mixed with apparently functional controls | Standardize ErrorState/Retry and distinguish unavailable configuration from working controls |
| 15 | P2 | 737 off-scale CSS spacing declarations; `CustomersPage.tsx:149,197,232,292`; icon source inventory | Non-token gaps/padding, 19 explicit icon sizes, 11 stroke overrides and emoji create visual drift | Adopt a 4px spacing scale, 16/20/24 glyph sizes, common stroke, and replace emoji UI icons |

## 1. Visual consistency

| Result | Location | Evidence / screenshot | Severity | Proposed fix |
| --- | --- | --- | --- | --- |
| PASS | Storefront and admin text foundation | Rendered font lists resolve to Inter; `storefront.css:10-14` aliases display/body to sans | — | Preserve this successful foundation |
| FAIL | Employees and appointment details | Purple primary buttons and tinted sections vs neutral customer controls; [Employees](ui-consistency-audit-assets/admin-employees-1440.png), [Appointment](ui-consistency-audit-assets/appointment-detail-1440.png) | P1 | Neutral ActionButton and HeaderIconTile |
| FAIL | New refund UI vs older polished admin tables | Heavy black card outlines and larger copy vs subtle pale employee/review tables; [Refunds](ui-consistency-audit-assets/admin-refund-requests-1440.png), [Reviews](ui-consistency-audit-assets/admin-reviews-1440.png) | P2 | One border, elevation, padding and title specification |
| FAIL | Header/card title conventions | Mixture of eyebrow headers, bordered header cards, icon tiles and plain text; screenshots across manifest | P2 | PageHeader variants only for page/detail, with consistent semantics and spacing |
| FAIL | Page card/action treatment | 12 button radius strings; page-local CSS overrides shared modal/table styles | P2 | Composition through shared variants rather than selector-specific restyles |

Different customer/admin navigation is appropriate to their tasks. The issue is inconsistent underlying type, controls, feedback and color semantics, not the existence of a sidebar versus a storefront navbar.

## 2. Typography

| Result | Location | Measured evidence | Severity | Proposed fix |
| --- | --- | --- | --- | --- |
| PASS | Shared family | Two computed family strings were seen, both Inter with fallback-list duplication in one. `index.css` still declares historical Hanken/Caslon tokens, but storefront overrides them | — | Remove obsolete declarations only in a later implementation; do not claim multiple visible fonts from unused tokens |
| FAIL | Mobile body/labels | Observed sizes below 16px: 9, 9.1875, 10, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15px. 1,234 repeated body/label observations across mobile views | P1 | Body/field labels 16px minimum; explicit small metadata role |
| FAIL | Checkout, customer order detail, admin login | Zero H1s in their baseline captures; [Checkout](ui-consistency-audit-assets/checkout-375.png), [Order](ui-consistency-audit-assets/customer-order-375.png), [Login](ui-consistency-audit-assets/admin-login-375.png) | P2 | One meaningful main H1, not just a visually large div/H2 |
| FAIL | Admin shell + content | Several documents contain two H1s; some one-H1 documents use only the sidebar brand as H1 | P2 | Non-heading logo/brand, main H1, card H2 |
| FAIL | Modal/card heading order | Axe `heading-order`; generic modal title H3 plus skipped card headings | P2 | Title level configurable by structure, not font size |
| NV globally | Long-form line length | Wrap rules exist, but no universal <=75ch prose constraint is established. Bounding width alone is not a character-count test | P2 | Apply `max-inline-size:75ch` to prose, not to tables/form grids |

Raw computed sizes, line heights and font stacks for each element are retained in the scan manifests. Font-size differences in logotypes or imagery are not treated as body-text failures.

## 3. Color and contrast

The complete distinct color-expression inventory and measured computed values are in [palette.json](ui-consistency-audit-assets/palette.json): **993 source color expressions/Tailwind color references and 147 computed color strings**. These are not 993 visually distinct colors: duplicates by notation, semantic states, product swatches and inactive/unused styles are included. Every recorded value has source locations or screen/property examples. This is exhaustive for the scanned source forms and captured DOM properties, **not every pixel of product imagery or every unvisited dynamic state**.

| Pair / token | Measured ratio | Result / interpretation |
| --- | ---: | --- |
| #000000 / #ffffff (`primary` / `on-primary`) | 21.000:1 | PASS normal text |
| #111111 / #ffffff (`ink`) | 18.883:1 | PASS |
| #111111 / #f7f7f7 | 17.626:1 | PASS |
| #4a4a4a / #ffffff (`on-surface-variant`) | 8.862:1 | PASS |
| #777777 / #ffffff (`mute`) | 4.478:1 | FAIL normal text; do not round to 4.5 |
| #777777 / #f7f7f7 | 4.180:1 | FAIL normal text |
| #626777 / #ffffff (page-local muted gray) | 5.636:1 | PASS contrast, but duplicates the token system |
| #999999 / #ffffff | 2.849:1 | FAIL for active normal text; inactive-control exception applies where actually disabled |
| #c7c7c7 / #ffffff (`outline-variant`) | 1.690:1 | Below requested 3:1 meaningful control boundary target; not automatically a WCAG failure for redundant decorative borders |
| #e5e5e5 / #ffffff (`rule`) | 1.260:1 | Decorative rule only; not a reliable essential control indicator |
| #332477 / #ffffff (employee primary) | 12.654:1 | PASS contrast, **FAIL brand restriction** for a non-status action |

| Result | Location | Evidence | Severity | Proposed fix |
| --- | --- | --- | --- | --- |
| FAIL | Home subtitle / collections | Axe measured #777 on white 4.47:1; a collection title sample #757575 on #f1f0ee 4.04:1 | P1 | Stronger muted text on each actual surface |
| FAIL | Decorative admin tiles, gradients, avatars and primary actions | `employees.css:1-3`, `reviews.css:5-8`, appointment detail CSS; screenshots | P1 | Neutral tints only for decoration; reserve chromatic tints for actual status |
| PASS in inspected business badges | Order/refund/appointment statuses | Text accompanies colored status pills | — | Keep status names and icon/text alternatives |
| FAIL / contrast risk | Current offer image at 375px | Text-box underlying pixels span 1.000–17.917:1 for heading and 1.169–17.818:1 for subtitle; medians 12.769 and 12.225. [Sampling method/results](ui-consistency-audit-assets/image-contrast.json) | P1 | A high median does not protect glyphs over dark image areas; establish a contrast-safe content rule |
| NV all backgrounds | Hero video / future uploaded banners / populated Arts imagery | No finite sample certifies all frames or future uploads. Arts was inspected in its current data state | P1 follow-up | Frame-by-frame/representative upload contrast acceptance after an approved design solution |

Image sampling temporarily hid only the measured text in the browser and sampled the underlying screenshot. It excludes text-shadow and samples the text bounding rectangle, not an exact glyph mask: it demonstrates risk, not a formal per-glyph WCAG verdict. The soft shadow was measured as rgba(255,255,255,0.6), 0 1px 8px. No uploaded image or application code was changed.

Additional real-control probe at 375px: [control-contrast.json](ui-consistency-audit-assets/control-contrast.json). Modern OKLab colors were normalized through the browser's canvas color engine rather than incorrectly parsed as RGB. These measurements supplement the primary computed-property palette, which does not include pseudo-elements.

| Control sample | Measured colors / ratio | Result |
| --- | --- | --- |
| Employee search placeholder | OKLab foreground with 0.5 alpha, composited over rgb(250,249,253): approximately 3.366:1 | FAIL normal active placeholder text |
| Create Employee placeholders | rgb(148,139,159) on white: 3.254:1 | FAIL normal placeholder text |
| Create Employee input border | rgb(217,212,228) on white: 1.449:1 | Below this project's essential-boundary target; consider the redundant label/text exception before calling a WCAG non-text failure |
| Disabled Employee Previous | Raw text rgb(150,145,161), background rgb(248,247,251): 2.869:1; element opacity 0.55 | Disabled WCAG exception. Raw ratio excludes group opacity; final painted contrast is not certified by this calculation |

Icon foreground/background samples are also retained in that probe. This is sampled non-text evidence, not a claim that every icon, focus ring, gradient or image-backed control has been contrast-certified.

## 4. Spacing and layout

| Result | Location | Evidence | Severity | Proposed fix |
| --- | --- | --- | --- | --- |
| PASS | Foundation | `index.css:30-39` defines 8/16/24/32 and 1440px container tokens | — | Use these consistently |
| FAIL | Page-specific layout CSS | 737 CSS margin/padding/gap declarations include px values not divisible by four; see `summary.json.spacing` | P2 | Move spacing to named tokens; explicit documented optical exceptions only |
| FAIL | Loaders/reviews/employees | Examples: loader gap14, gap10, margin-bottom6; reviews gap14/padding18 14; employees gap15/padding15 | P2 | 12/16/24 gaps and 16/24 card padding; do not classify 1px borders as spacing violations |
| FAIL | Content widths/gutters | Theme max1440 vs employee/review max1600, notification max-w-4xl and independent storefront margins | P2 | PageContainer plus a deliberate `prose` width variant |
| FAIL | Tablet card/table containment | Refund Requests at 768/1024 and Newsletter at 768 overflow the document | P1 | `min-width:0`, bounded wrapper, internal table scroller |

The full pixel-value scan found 211 distinct numeric px values. That number includes typography, borders, dimensions and breakpoints; it is **not** presented as 211 spacing violations.

## 5. Component inventory and states

Counts are source opening-tag occurrences across scanned source, not counts of canonical component variants. A local `Card`, chart Tooltip or icon named Button is not automatically a design-system primitive. The rendered style inventory supplies the stronger evidence for visual variation.

| Component | Inventory | Result / differences | Evidence / severity | Concrete fix |
| --- | --- | --- | --- | --- |
| Button / IconButton | 322 native button occurrences; no general shared Button in `components/ui` | FAIL: raw rendered button boxes have 44 height values, 12 radius strings and 40 padding strings. Raw boxes include backdrops/large clickable containers, so 44 is not a count of sensible button-size variants | 36px employee/review actions, ~32px modal close vs 44/48px CTAs; P1/P2 | Primary/secondary/ghost/danger variants; one 44px icon hitbox |
| Input | 113 native inputs | FAIL: independent rounded borders, text sizes, padding and label semantics | Profile labels and 12px employee inputs; P1 | Shared Field + Input; separate read-only/disabled contract |
| Select | 31 native selects | FAIL: inconsistent heights, chevrons, labels and surface colors | Settings `select-name`; P1 | Shared labelled Select, preserving native keyboard behavior |
| Textarea | 14 occurrences | FAIL: independent min-height, font and error treatment | Refund, appointment and product forms; P2 | One Textarea with field/error/optional counter slots |
| Checkbox / Toggle | Native/custom instances within forms and filters | FAIL: different hitboxes; some color-only selected marks risk being unclear | Product forms, cleanup, offers; source + screenshots; P2 | Label-wrapped 44px area; text state and visible check/thumb |
| Card | Six `<Card>` hits are the local AppointmentDetails helper, not a universal primitive; many div/section cards | FAIL: black outlines vs lavender borders; radius/shadow/padding drift | Refund vs Employee/Review screenshots; P2 | Shared SurfaceCard and SectionHeader |
| Badge / StatusBadge | 17 Badge and 26 StatusBadge calls | PARTIAL: useful reuse and text labels; inconsistent neutral/info/success rendering and sizes | `Badge.tsx:14-19`, `StatusBadge.tsx`; P2 | One semantic StatusBadge plus nonsemantic neutral Tag |
| Modal / Popup | 15 Modal + 8 ConfirmDialog callsites, plus custom drawers/quick view/crop | FAIL: accessible behavior optional, different rendering portals, native browser confirms elsewhere | `Modal.tsx`, `ConfirmDialog.tsx`; P1 | Mandatory accessible Dialog base; alert-dialog variant |
| Toast | Shared toast helper / ToastCard / FormStatus | PARTIAL: helper reuse good; inline errors and toast retry differ by screen | `utils/toast.ts`, `ToastCard.tsx`; P2 | One feedback contract for success/error/progress with action/retry |
| Table | 14 native table occurrences, some through DataTable | PARTIAL: mobile cards broadly work; local CSS controls density/min-width/actions | Refund and Newsletter overflow; P1/P2 | Shared DataTable density/empty/error/scroll contract |
| Tabs | Multiple page-local pill/tab implementations | FAIL: same-looking controls differ in semantics and keyboard support | Shop, account, appointments, settings, cleanup; P2 | Explicit navigation tabs vs in-page tabs, roving focus where appropriate |
| Pagination | 7 PaginationControls callsites plus local Employee/Orders/Wishlist patterns | FAIL: active purple vs black, text vs numbered indicators, inconsistent heights | Page screenshots; P2 | One Pagination with labelled previous/next/current |
| Dropdown | Admin account/bell/search; custom storefront panels | FAIL/PARTIAL: account menu has semantics, some triggers lack names and share no target-size contract | Shared admin shell + account/bell captures; P1 | Named MenuButton, consistent trigger state/focus handling |
| Tooltip | One Tooltip opening-tag hit is a chart Tooltip; many native title attributes | FAIL against a unified accessible tooltip contract | `RevenueChart.tsx:29`, list action `title` usage; P2 | Tooltip for supplemental keyboard/touch-accessible help; never replace accessible names |

Combined native Input/Select/Textarea boxes produced 20 raw height values and nine radius strings; hidden file inputs and textareas are included. Use the per-element data to distinguish deliberate form roles from accidental differences rather than flattening every control to the same shape.

## 6. Iconography

| Result | Location | Evidence | Severity | Concrete fix |
| --- | --- | --- | --- | --- |
| PASS | Imported UI icon library | Only `lucide-react` found among scanned icon-library imports | — | Keep Lucide; custom brand/illustration artwork is a separate category |
| FAIL | Explicit JSX icon sizing | 19 distinct size values: 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 28, 30, 40, 44, 48 | P2 | 16 inline, 20 control, 24 section; documented illustration exceptions |
| FAIL | Stroke consistency | Explicit overrides include 1.25, 1.4, 1.5, 1.6, 1.7, 1.8, 2, 2.2, 2.4, 3, 3.2; default strokes also remain | P2 | Icon wrapper, default stroke 1.75 or 2, documented logo exceptions |
| FAIL | Customer admin list | `CustomersPage.tsx:149,197,232,292` uses sprout/frame emoji as UI icons | P2 | Matching Lucide glyph and real text label |
| PARTIAL | Outline vs filled | Outline glyph family generally coherent; rating stars intentionally use filled/empty states; emojis are not | P2 | Permit filled rating/selected indicators only as semantic variants |

These are source counts, not a claim that every size appears on the current data. See the source locations in the inventories and screenshots for actual rendered examples.

## 7. Responsive layout

| Result | Location / viewport | Measured evidence | Severity | Concrete fix |
| --- | --- | --- | --- | --- |
| PASS in sampled states | Customer Home/catalogue, most admin pages | Four-width screenshots; no document overflow in their measured states | — | Preserve current image aspect-ratio and stacking work |
| FAIL | Contact and alias at 1024px | Document scrollWidth 1315px; [screenshot](ui-consistency-audit-assets/contact-1024.png) | P1 | Bound media/container width and grid min-content sizing |
| FAIL | Refund Requests at 768 / 1024px | scrollWidth 840 / 1096px, respectively | P1 | Constrain page width; local table horizontal scrolling only |
| FAIL | Newsletter at 768px | scrollWidth 840px | P1 | Same table/container containment fix |
| FAIL, minor | Appointments and Settings at 375px | scrollWidth 376px; only 1px overflow, not equivalent to the large tablet overflow | P2 | Inspect box sizing, fractional sizing and outer margins |
| PASS in captured forms | Create/Update Employee and inspected details | Cards/fields fit the mobile sheet; screenshots at all four widths | — | Standardize their successful layout, not page-specific styling |
| PARTIAL | Mobile drawer / account panels | Drawer was opened at 375; it changes/closes at desktop widths. A closed desktop screenshot is not evidence that the mobile drawer failed | P2 | Keep breakpoint dismissal, add settled focus/return-focus tests |
| NV | Real iPhone safe area / landscape | Source uses env(safe-area-inset-bottom) and dock reservation; no actual device run | — | Real Safari and Chrome iOS follow-up |
| LIMITED PASS | 200% reflow approximation | Home and Orders at 720x500 CSS px had no overflow; [Home](ui-consistency-audit-assets/zoom-home.png), [Orders](ui-consistency-audit-assets/zoom-orders.png) | — | Still test actual 200% browser zoom and OS text scaling |

## 8. Accessibility

### Automated failures

Counts below include repeated shell/footer nodes and two scanned widths; they are not unique issues. Axe best-practice failures are shown alongside WCAG rule failures and should not all be described as AA violations.

| Rule | Impact reported by axe | Failing node observations | Failing scans |
| --- | --- | ---: | ---: |
| color-contrast | serious | 656 | 80 |
| button-name | critical | 152 | 48 |
| label | critical | 12 | 4 |
| select-name | critical | 14 | 8 |
| aria-prohibited-attr | serious | 48 | 4 |
| definition-list | serious | 6 | 2 |
| dlitem | serious | 40 | 2 |
| listitem | serious | 4 | 1 |
| scrollable-region-focusable | serious | 10 | 6 |
| page-has-heading-one | moderate / best practice | 22 | 22 |
| heading-order | moderate / best practice | 30 | 30 |
| landmark-unique | moderate / best practice | 18 | 13 |
| landmark-one-main | moderate / best practice | 2 | 2 |
| region | moderate / best practice | 8 | 2 |
| landmark-no-duplicate-banner | moderate / best practice | 3 | 3 |
| landmark-no-duplicate-contentinfo | moderate / best practice | 1 | 1 |
| aria-allowed-role | minor | 2 | 2 |
| empty-table-header | minor | 2 | 2 |
| target-size | serious | 1 | 1 |

Raw rules also include `incomplete` checks needing manual review, especially image contrast. A zero count for a rule is not proof that all equivalent patterns pass.

| Result | Location | Evidence | Severity | Concrete fix |
| --- | --- | --- | --- | --- |
| FAIL | Shared admin shell | Unnamed menu/bell button selectors, repeated across admin scans | P1 | Meaningful aria-label and aria-expanded/controls on each relevant trigger |
| FAIL | Admin Profile and Settings | Labels visually adjacent but not bound to inputs/selects; axe exact target/HTML in manifests | P1 | Field wrapper with stable IDs and label/error linkage |
| FAIL | Product swatches | `aria-label` on generic span without permitted role | P1 | Visible color text plus decorative swatch, or correctly named meaningful image element |
| FAIL | Appointment detail dl | dt/dd nested below extra wrapper levels; source `AppointmentDetailsView.tsx` | P1 | Valid grouped dt/dd structure |
| FAIL | Focus/keyboard in legacy modals | See keyboard table below | P1 | Mandatory trap, Escape, return focus and background inertness |
| FAIL project target rule | Mobile controls | 1,310 raw <44px target candidates across repeated mobile captures. Includes inline links/visually clipped inputs; do not equate this count to WCAG failures | P1 | Validate practical controls; fix the confirmed 36px actions/32px close targets first |
| LIMITED PASS | Focus styles and reduced motion | Storefront focus-visible rules present; Home reduced-motion probe had zero playing videos | — | Complete keyboard path/reduced-motion audits per action, not source-presence-only approval |
| NV | Screen reader, high contrast mode, actual 200% zoom | Not executed | — | NVDA/VoiceOver and OS/browser acceptance pass |

### Keyboard probes on opened dialogs

30 Tab steps in the primary run / 25 in follow-ups, starting at the first focusable element, then Escape. These are bounded probes, not exhaustive keyboard-path proofs. The refund Escape check was repeated with a 350ms navigation-settlement wait and passed; the first immediate assertion is retained in raw data but superseded.

| Dialog | Focus stayed inside | Escape closed | Evidence |
| --- | --- | --- | --- |
| Create Employee | PASS | PASS | `measurements.json` attempts; create-employee screenshots |
| Update Employee | PASS | PASS | update-employee screenshots |
| Order Details | PASS | PASS | order-popup screenshots |
| Product Details | PASS | PASS | product-popup screenshots |
| Customer notifications | PASS | PASS | extra-customer-bell.json |
| Customer Write a review | PASS | PASS | extra-measurements.json |
| Refund request details | PASS | PASS, settled recheck | extra-refund-request-popup.json |
| Review details | FAIL | FAIL | review-popup screenshots; `accessibleFocus` omitted |
| Reject review | FAIL | FAIL | reject-review screenshots |
| Delete review | FAIL | FAIL | delete-review screenshots |
| Offer History | FAIL | FAIL | offer-history screenshots |
| Add/Edit Variant | FAIL | FAIL | variant-popup screenshots |
| Add colour | FAIL | FAIL | colour-popup screenshots |
| Employee delete/activate/deactivate | Native browser confirm; not a DOM dialog | Safely dismissed, not approved | Source `window.confirm`; employee-delete screenshot is the unchanged trigger page, **not a captured native confirm** |
| Reschedule appointment | NV | NV | Existing dev appointment was Cancelled, so this action was not available; no record was changed to manufacture coverage |

## 9. UI state consistency

All mutation outcomes are **source-reviewed, not end-to-end executed**, because this is audit-only. A success toast's presence in source is not proof of successful delivery/payment/moderation. Full per-page source-signal inventory is in `summary.json.states`; it is a search aid, not a false declaration that delegated components lack a state.

| Page/action family | Loading | Empty | Error/retry | Success / disabled | Finding / fix |
| --- | --- | --- | --- | --- | --- |
| Home/media/banner | Poster, skeleton and loader patterns | Conditional sections | Asset fallback varies | Hero controls / reduced motion source | PARTIAL: standardize media fallback without changing timing; all frames/autoplay outcomes NV |
| Collections / Arts | Product skeleton grid | No matches, no collection; Arts Coming soon path | Explicit Try again in `CustomerProductsPage.tsx:432-433` | Filter controls disabled as appropriate | PASS pattern in inspected source; populated Arts imagery remains NV with current data |
| Product / quick view / crop | Page/media placeholders | Missing images / unavailable variant | Fetch and upload feedback delegated | Cart/upload success NV | PARTIAL: old quick-view/crop states not all reachable in current data |
| Cart / Checkout | Commerce state / auth loading | **Empty cart fixture captured** | Populated checkout errors NV | Place-order success and busy NV | Coverage gap; do not treat empty checkout as full checkout acceptance |
| Profile/account/auth | Auth loader and form loading | Context-specific | Validation/server feedback and recovery screens | Signup/login/password success NV | PARTIAL: good shared form primitives, but small helper text and auth-shell semantics differ |
| Customer Orders / Details | Skeleton/history loading | History empty path | API errors vary | Cancellation/refund/review writes not executed | FAIL semantic skeleton list roles and missing order-detail H1; retain status text |
| Notifications (page/bell) | Shared data, page skeleton vs panel skeleton | Empty notification message | Bell offers Retry; admin page error paragraph at `NotificationsPage.tsx:119` has no direct list retry | Mark-read writes not executed | FAIL consistency: provide one recoverable read-error contract |
| Admin Overview / lists | Mix of card skeleton, FrameSpinner and pulse blocks | Table empty states | Hooks/toast retry differ from local inline errors | Export/moderation/status writes NV | PARTIAL: unify async read-state presentation, preserve current data hooks |
| Employees list / Create / Update | Row skeleton and form guard | No employees state | List error at `EmployeesPage.tsx:214` lacks direct retry, while save error has toast retry at `:139` | Busy/disabled source exists; native confirms | FAIL state consistency; a save retry is not a list-fetch retry |
| Offers / banner settings | Pulse block / History text loader | No history state | Explicit Retry loading offers | Validation preview/disabled save and confirmation source | PARTIAL: good guard patterns, visually and keyboard-wise inconsistent History dialog |
| Appointments / Details | Dedicated skeleton/cards | Illustrated empty path | Retry/back/error patterns | Action guards; current Cancelled state captured | PARTIAL: Reschedule popup/action validation NV in this audit |
| Refund Requests / evidence | DataTable loading / skeleton details | Empty list/no evidence | Inline retry plus toasts | Action/cleanup guards; no mutations executed | PARTIAL: clear manual deletion copy; tablet overflow and independent styling remain |
| Photo Cleanup / storage widget | Loading/unavailable states | No photos/files | Retry and unavailable text | Delete confirmations/source guards, no deletion performed | PARTIAL: caption sizes/confirm behavior vary across tabs |
| Newsletter | List loader/empty/error source | Current data captured | Retry source | Subscription/export/removal success NV | FAIL tablet document overflow; standardize read-state card |
| Settings | Media upload states differ from static general form | Several tabs explicitly under construction | Some labelled controls missing accessible names | Actual saves/removes NV | FAIL: unavailable tabs should not look like completed configuration features |
| 404 / invalid callback / expired auth | Error/invalid route views captured | N/A | Return/retry choices vary | No real auth email/link tested | PARTIAL: unify error-page hierarchy and recovery actions |

### Action coverage boundaries

No valid create/edit/delete, mark-read, refund, stock/status change, order submission, email, upload or download that changes state was performed. Therefore per-action **server failure, optimistic rollback, real success, double submit and post-success navigation remain NV**. These need a separately approved functional test pass; this document does not pretend a UI screenshot proves them. Initial/empty/read-only errors, loading patterns, visible disabled controls and modal keyboard paths are the audited states.

## Route and popup coverage

The screenshot manifest at the end lists every successfully captured view and its real route/anchor. Routes come from `src/routes/index.tsx`, account views from `CustomerAccountDashboard.tsx`, and admin menus from `AdminLayout.tsx:70-84`. Source inspection also covered the states below, even when current data or read-only constraints prevented a screenshot.

### Redirects, aliases and absent destinations

| Destination | Inventory finding | Evidence / result |
| --- | --- | --- |
| `/` | Home | Four-width capture |
| `/products`, `?collection=classic/metal/wooden/premium` | Shop/collection tabs; not four standalone path routes | All five views captured |
| `/product/:slug` | Public product detail; current detail lookup accepts the inspected product identifier | Product screenshot |
| `/frameyaad-arts` | Reuses the shop page with artsOnly | Four-width capture; empty/populated coverage limited to current dev data |
| `/cart`, `/checkout` | Cart and protected checkout | Empty fixture only, clearly not a populated checkout test |
| `/profile` | Customer auth when signed out, account when signed in | Both captured; registration is a mode on this page, not a standalone `/signup` route |
| `/profile#orders`, `#wishlist`, `#details`, `#address`, `#password` | Account sections | Captured separately |
| `/orders`, `/orders/:id`, `/notifications` | Protected customer history/details/notification routes | Captured |
| Wishlist | Drawer and account `#wishlist`; no standalone wishlist route | Both reachable presentations captured |
| `/book-appointment` | Customer appointment form | Captured, no booking submitted |
| `/contact`, `/contact-us` | Same Contact component, two aliases | Both captured; 1024px overflow reproduced |
| `/studio` | Storyboard/studio page | Captured |
| `/fyadminlogin`, `/fyadminlogin/forgot-password` | Staff auth/recovery | Captured |
| `/forgot-password`, `/auth/callback` | Customer recovery and confirmation callback | Captured; callback without valid tokens, not a successful verification |
| `/login` | Redirects to `/fyadminlogin` | Source verified; redirect target captured |
| `/admin` | Redirects to `/admin/overview` | Source verified; target captured |
| Admin menus | Overview, Products, Orders, Refund Requests, Customers, Wishlists, Reviews, Offers, Photo Cleanup, Newsletter, Appointments, Notifications, Employees, Profile, Settings | All 15 menu pages captured |
| Admin details/forms | `/admin/products/new`, `/admin/products/:id`, `/admin/customers/:id`, `/admin/appointments/:id` | Captured; Add Product Step 1 and existing Edit form, not all wizard submission states |
| Unknown customer/admin route | Separate route error / admin NotFound presentations | Both captured |
| Privacy Policy / Terms & Conditions / Refund Policy | **No matching routes; footer links are `href="#"`** | FAIL destination coverage; no legal text invented |

### Popup, drawer, panel and confirmation inventory

This inventory includes dynamic variants and native browser confirms; it is not limited to filenames containing Modal. `source-inventory.json.popups` lists 35 source search hits including wrappers/query selectors, so it must not be mistaken for exactly 35 distinct dialogs.

| Surface / variants | Location | Coverage / result |
| --- | --- | --- |
| Customer navigation drawer | CustomerMenuDrawer | Captured at mobile widths; desktop dismissal is expected |
| Customer wishlist drawer | CustomerWishlistDrawer | Captured |
| Customer notification panel | CustomerNotificationBell | Captured from Contact, where trigger is rendered; focus/Escape passed |
| Customer auth login/register/celebration | CustomerAuth / Profile | Login and register captured; celebration success overlay NV without successful auth |
| Customer product Quick View | ProductQuickView / BestSellersSection | Source reviewed; no reachable trigger in current Home data; NV screenshot/keyboard |
| Catalogue Filter frames panel | CustomerProductsPage:487 | Source reviewed; not opened in the screenshot pass; NV panel keyboard behavior |
| Product review read-more dialog | ProductReviews:173 | Source reviewed; not opened with selected product data; NV |
| Customer Write a review form | ReviewForm / customer order page | Captured; focus/Escape passed; no review submitted |
| Customer photo crop/preview | ImageCropModal | Source reviewed; upload/crop entry not exercised; NV |
| Customer Cancel order | CancelOrder:20 | Source reviewed; confirmation not opened/executed in this pass |
| Customer Request Refund/Return form | CustomerRefundSection:52 | Source reviewed; opening creates a draft (POST), so intentionally not invoked in the read-only audit |
| Refund request details and nested evidence image view | RefundRequestDetails:30 | Request details captured; files already deleted in current dev request, so image/lightbox/video states NV |
| Refund request update / withdrawal confirmation | RefundRequestDetails:43 | Source reviewed; not invoked or confirmed |
| Admin bell popup / account menu / mobile global search | AdminLayout / GlobalAdminSearch | Captured; names/targets need consolidation |
| Create / Update Employee | EmployeesPage:288 | Both captured; focus/Escape passed; no save |
| Employee delete / activate / deactivate | EmployeesPage:147,170 | Native browser confirm, source verified; delete prompt safely dismissed. No native-popup screenshot claim |
| Read-only Product Details | ProductReadOnlyModal | Captured; focus/Escape passed |
| Add / Edit Variant | ProductDetailsPage:568,899 | Add Variant dialog captured from Edit; same base covers edit. Save not invoked; focus/Escape failed |
| Add colour | ProductColorPicker:41 | Captured; no color created; focus/Escape failed |
| Delete product | ProductsPage:428 | Source reviewed; confirmation not opened/confirmed |
| Add Product five-step flow | ProductDetailsPage | Basic Info captured. Materials/Variants/Images/Review states source reviewed, not fully traversed; required image upload would violate this read-only run |
| Order Details / status confirmation / cancel order | OrdersPage:462-474 | Cancelled Order Details captured; status/cancel confirmation source reviewed, not invoked |
| Cancelled-order Refund Completed confirmation | RefundControls:22 | Source reviewed; not invoked |
| Appointment confirm/reschedule/cancel/complete | AppointmentDetailsView:32 | All dynamic variants inventoried. Current dev appointment is Cancelled; actions unavailable; popup NV rather than changing its status |
| Review details / reject / delete | ReviewsPage:104-106 | Captured; focus/Escape failed; no moderation/delete |
| Offer History | OffersPage:64 | Captured; focus/Escape failed |
| Offer deactivate / high-discount confirmation | OffersPage:51 | Source reviewed; not invoked/confirmed |
| Customer photo permanent delete confirmation | PhotoCleanupPage:56 | Source reviewed; no eligible selection/deletion exercised |
| Refund evidence delete confirmation | RefundRequestsPage:36 | Source reviewed; all current files already deleted, so delete button cannot open it; NV rather than adding media |
| Homepage video / Contact media / banner-image remove | HeroVideoSettings:51, ContactMediaSettings:42, BannerImageUpload:37 | Native confirms, source reviewed; no removal |
| Settings panels | General, Homepage, Storyboard, Contact, Notifications, Security, Billing, Domains | All panels captured; latter placeholder tabs remain under construction |
| Toasts, tooltips, inline errors and success overlays | Shared toast, native title, chart Tooltip, auth/product completion UI | Source inventoried; not all hover, timed or mutation-driven states captured |

### Coverage gaps that must not be read as passes

Actual 200% browser zoom; real iPhone safe area/orientation; screen readers; all dynamic image/video backgrounds; full five-step Add Product image/Review states; populated checkout and uploads; crop/quick-view/filter/review-read panels; unavailable Reschedule variants; success/rollback/double-submit for every async action. These require a follow-up evidence pass, not guesses. The captured view matrix is broad but does not certify all possible state combinations.

## Proposed token and component plan — not implemented

The goal is to preserve the current restrained storefront and neutral admin foundation, not introduce a new brand. Customer/admin shells may differ structurally; they should consume the same foundations.

### Design tokens

| Family | Proposed name/value | Rule |
| --- | --- | --- |
| Brand/action | `color.action=#000000`, `color.onAction=#ffffff`, `color.ink=#111111` | Black primary actions and neutral decorative icons |
| Surfaces | `canvas=#f7f7f7`, `surface=#ffffff`, `surfaceSubtle=#f1f1f1` | No chromatic decorative page gradients |
| Text | `textPrimary=#111111`, `textSecondary=#4a4a4a`, `textMuted=#595959`, `placeholder=#6b6b6b` | Validate on each intended surface; never lower opacity on essential text without rechecking |
| Borders | `borderDecorative=#e5e5e5`, `borderControl=#8a8a8a` | Decorative separators can be subtle; essential control boundary must remain identifiable |
| Focus | `focusColor=#111111`, `focusWidth=2px`, `focusOffset=3px`; inverse white ring on black | Keyboard-visible, not a decorative brand color |
| Success | `status.success.text=#166534`, `status.success.bg=#dcfce7` | Actual success/verified/completed meaning only; label required |
| Warning | `status.warning.text=#854d0e`, `status.warning.bg=#fef3c7` | Actual pending/warning meaning only |
| Error | `status.error.text=#b91c1c`, `status.error.bg=#fee2e2` | Actual error/cancel/destructive warning meaning only |
| Info | `status.info.text=#1d4ed8`, `status.info.bg=#dbeafe` | Actual informational/progress meaning only, not generic employee decoration |
| Typography family | `font.family=Inter, system-ui, sans-serif` | Keep current rendered family; remove obsolete competing declarations later |
| Display | `48/56px desktop`, `36/44px mobile`, weight 700/800 | Brand/hero role only |
| H1 / H2 | `32/40px` (mobile `28/36px`); `24/32px` | One main H1, H2 for sections |
| H3 / H4 | `20/28px`; `18/28px` | Real hierarchy, not chosen to get a font size |
| Body / small / caption | `16/24px`; `14/20px`; `12/16px` | Mobile body and field labels stay >=16px. Small/caption only nonessential metadata; never 9px table labels |
| Weights | `regular=400`, `medium=500`, `semibold=600`, `bold=700`, `display=800` | Eliminate arbitrary 750 and per-page weight drift |
| Spacing | `space.1=4`, `.2=8`, `.3=12`, `.4=16`, `.6=24`, `.8=32`, `.12=48`, `.16=64px` | Document rare optical exceptions; borders are not spacing |
| Container/grid | `contentMax=1440px`, `proseMax=75ch`; 4 / 8 / 12 columns | <768 / 768–1023 / >=1024; gutters16 / 16 / 24px |
| Page/card spacing | Page inset16 mobile,24 tablet,32 desktop; card padding16 or24; section gap24 or32 | Shared PageContainer/Card variants |
| Radius | `control=10px`, `card=16px`, `dialog=16px`, `pill=999px` | Avoid a separate 9/11/13/14/15px value for each page |
| Border/elevation | `border=1px`; `shadow.card=0 1px 3px rgb(0 0 0/.08)`; `shadow.dialog=0 20px 60px rgb(0 0 0/.24)` | One quiet card elevation and one modal elevation |
| Targets | `controlMinHeight=44px`, `iconButton=44x44px`, icon16/20/24px | Hitbox independent of glyph dimensions |
| Shell | Expanded admin sidebar256px, collapsed72px; topbar64px | Consolidate existing shell dimensions; preserve customer dock safe-area behavior |
| Motion | Control160ms, dialog240ms, existing banner transition400ms; reduced-motion0ms for nonessential transitions | This is a token proposal, not permission to change carousel timing/autoplay behavior |

All proposed semantic pairs must be checked again in actual components including hover, focus, disabled, alpha and inverse surfaces. Do not mechanically replace product swatch/image colors or remove useful status meaning to achieve monochrome.

### Component contracts

| Primitive | Required contract |
| --- | --- |
| `PageContainer`, `PageHeader`, `SectionHeader` | Width/gutter rules, one main H1, optional icon/actions, no page-local palette |
| `Button`, `IconButton` | primary/secondary/ghost/danger, loading, disabled, 44px hit area, accessible name, visible focus |
| `Field`, `Input`, `Select`, `Textarea` | Stable label/control IDs, optional/required text, help/error linkage, aria-invalid, consistent height/type/radius |
| `CheckboxField`, `SwitchField` | Labelled hit area, keyboard state, real checked/pressed semantics, no color-only signal |
| `SurfaceCard`, `StatCard` | Neutral decoration; icon/title/value slots; only semantic color for actual status |
| `StatusBadge`, `Tag`, `ColorSwatch` | Status labels; neutral nonstatus tags; accessible real color names without invalid generic aria-label |
| `Dialog`, `ConfirmDialog`, `Drawer` | Trap focus, Escape, backdrop behavior, initial/return focus, scroll lock, background inertness, nested layers; no opt-out for core accessibility |
| `AsyncBoundary`, `Skeleton`, `EmptyState`, `ErrorState` | Keep current data during background refresh; labelled loading; empty reason; retry for recoverable reads |
| `Toast`, `InlineNotice`, `FieldError` | Consistent semantic styling/live region, dismiss/retry behavior; no duplicated error feedback |
| `DataTable`, `RecordCard`, `Pagination` | Contained horizontal scroll or mobile cards; labelled sort/actions/current page; clear loading/error/empty states |
| `Tabs`, `MenuButton`, `Dropdown`, `Tooltip` | Correct navigation vs tab semantics, keyboard order, accessible triggers, touch-friendly help |
| `Icon` | Lucide wrapper with standard glyph sizes/stroke; emoji not used as UI icons |
| `MediaFrame` | Aspect ratio, loading/fallback, alt text, contrast-safe copy contract; no promise that arbitrary uploads pass |

### Suggested implementation order, requiring a separate change request

1. Accessibility blockers: dialog behavior, names/labels, semantic lists/description lists and the confirmed overflow defects.
2. Neutral token consolidation: remove decorative purple/pastel overrides; improve muted/placeholder contrast.
3. Shared field/button/card/table composition, then the density/type scale; preserve every data hook/handler/permission.
4. Standardize empty/loading/error/retry and unavailable Settings presentations without inventing features.
5. Re-run the same screenshot/axe/Lighthouse suite, add actual 200% zoom and VoiceOver/NVDA/iPhone checks, and cover the NV states with safe disposable data.

### Standards references

- [W3C Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): text thresholds and inactive-control exceptions.
- [W3C Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html): essential component/state indicators versus decorative or redundant boundaries.
- [W3C Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): AA 24px minimum with exceptions; this project's 44px requirement is stricter.

## Screenshot and per-view result manifest

P/F below covers **the measured subset**, not every rubric area: FAIL if an axe violation or document overflow was observed, otherwise PARTIAL PASS for those automated checks only. H1 is the rendered-document heading count at 375px, including mounted sidebar branding; a count of one does not prove that the main page has the correct title. Axe columns show failing rule counts at 375 / 1440, not individual node counts. All four screenshots were captured even when only the first or last width was axe-scanned. Native confirms and responsive drawer dismissal caveats above still apply.

| View / actual route | Measured result | H1 at 375 | Axe rules 375 / 1440 | Overflow widths | Screenshots |
| --- | --- | ---: | --- | --- | --- |
| account-address — `/profile#address` | FAIL | 0 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/account-address-375.png) / [768](ui-consistency-audit-assets/account-address-768.png) / [1024](ui-consistency-audit-assets/account-address-1024.png) / [1440](ui-consistency-audit-assets/account-address-1440.png) |
| account-details — `/profile#details` | FAIL | 0 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/account-details-375.png) / [768](ui-consistency-audit-assets/account-details-768.png) / [1024](ui-consistency-audit-assets/account-details-1024.png) / [1440](ui-consistency-audit-assets/account-details-1440.png) |
| account-orders — `/profile#orders` | FAIL | 0 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/account-orders-375.png) / [768](ui-consistency-audit-assets/account-orders-768.png) / [1024](ui-consistency-audit-assets/account-orders-1024.png) / [1440](ui-consistency-audit-assets/account-orders-1440.png) |
| account-password — `/profile#password` | FAIL | 0 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/account-password-375.png) / [768](ui-consistency-audit-assets/account-password-768.png) / [1024](ui-consistency-audit-assets/account-password-1024.png) / [1440](ui-consistency-audit-assets/account-password-1440.png) |
| account-wishlist — `/profile#wishlist` | FAIL | 0 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/account-wishlist-375.png) / [768](ui-consistency-audit-assets/account-wishlist-768.png) / [1024](ui-consistency-audit-assets/account-wishlist-1024.png) / [1440](ui-consistency-audit-assets/account-wishlist-1440.png) |
| add-product — `/admin/products/new` | FAIL | 1 | 3 / 3 | None measured | [375](ui-consistency-audit-assets/add-product-375.png) / [768](ui-consistency-audit-assets/add-product-768.png) / [1024](ui-consistency-audit-assets/add-product-1024.png) / [1440](ui-consistency-audit-assets/add-product-1440.png) |
| admin-account-menu — `/admin/overview` | FAIL | 1 | 3 / 1 | None measured | [375](ui-consistency-audit-assets/admin-account-menu-375.png) / [768](ui-consistency-audit-assets/admin-account-menu-768.png) / [1024](ui-consistency-audit-assets/admin-account-menu-1024.png) / [1440](ui-consistency-audit-assets/admin-account-menu-1440.png) |
| admin-appointments — `/admin/appointments` | FAIL | 2 | 2 / 1 | 375 -> 376 | [375](ui-consistency-audit-assets/admin-appointments-375.png) / [768](ui-consistency-audit-assets/admin-appointments-768.png) / [1024](ui-consistency-audit-assets/admin-appointments-1024.png) / [1440](ui-consistency-audit-assets/admin-appointments-1440.png) |
| admin-bell — `/admin/overview` | FAIL | 1 | 2 / 2 | None measured | [375](ui-consistency-audit-assets/admin-bell-375.png) / [768](ui-consistency-audit-assets/admin-bell-768.png) / [1024](ui-consistency-audit-assets/admin-bell-1024.png) / [1440](ui-consistency-audit-assets/admin-bell-1440.png) |
| admin-customers — `/admin/customers` | FAIL | 1 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/admin-customers-375.png) / [768](ui-consistency-audit-assets/admin-customers-768.png) / [1024](ui-consistency-audit-assets/admin-customers-1024.png) / [1440](ui-consistency-audit-assets/admin-customers-1440.png) |
| admin-employees — `/admin/employees` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/admin-employees-375.png) / [768](ui-consistency-audit-assets/admin-employees-768.png) / [1024](ui-consistency-audit-assets/admin-employees-1024.png) / [1440](ui-consistency-audit-assets/admin-employees-1440.png) |
| admin-forgot — `/fyadminlogin/forgot-password` | PARTIAL PASS | 1 | 0 / 0 | None measured | [375](ui-consistency-audit-assets/admin-forgot-375.png) / [768](ui-consistency-audit-assets/admin-forgot-768.png) / [1024](ui-consistency-audit-assets/admin-forgot-1024.png) / [1440](ui-consistency-audit-assets/admin-forgot-1440.png) |
| admin-login — `/fyadminlogin` | FAIL | 0 | 3 / 3 | None measured | [375](ui-consistency-audit-assets/admin-login-375.png) / [768](ui-consistency-audit-assets/admin-login-768.png) / [1024](ui-consistency-audit-assets/admin-login-1024.png) / [1440](ui-consistency-audit-assets/admin-login-1440.png) |
| admin-mobile-search — `/admin/overview` | FAIL | 1 | 2 / 2 | None measured | [375](ui-consistency-audit-assets/admin-mobile-search-375.png) / [768](ui-consistency-audit-assets/admin-mobile-search-768.png) / [1024](ui-consistency-audit-assets/admin-mobile-search-1024.png) / [1440](ui-consistency-audit-assets/admin-mobile-search-1440.png) |
| admin-newsletter — `/admin/newsletter` | FAIL | 2 | 1 / 0 | 768 -> 840 | [375](ui-consistency-audit-assets/admin-newsletter-375.png) / [768](ui-consistency-audit-assets/admin-newsletter-768.png) / [1024](ui-consistency-audit-assets/admin-newsletter-1024.png) / [1440](ui-consistency-audit-assets/admin-newsletter-1440.png) |
| admin-not-found — `/admin/audit-not-found` | PARTIAL PASS | 1 | 0 / 0 | None measured | [375](ui-consistency-audit-assets/admin-not-found-375.png) / [768](ui-consistency-audit-assets/admin-not-found-768.png) / [1024](ui-consistency-audit-assets/admin-not-found-1024.png) / [1440](ui-consistency-audit-assets/admin-not-found-1440.png) |
| admin-notifications — `/admin/notifications` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/admin-notifications-375.png) / [768](ui-consistency-audit-assets/admin-notifications-768.png) / [1024](ui-consistency-audit-assets/admin-notifications-1024.png) / [1440](ui-consistency-audit-assets/admin-notifications-1440.png) |
| admin-offers — `/admin/offers` | FAIL | 2 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/admin-offers-375.png) / [768](ui-consistency-audit-assets/admin-offers-768.png) / [1024](ui-consistency-audit-assets/admin-offers-1024.png) / [1440](ui-consistency-audit-assets/admin-offers-1440.png) |
| admin-orders — `/admin/orders` | FAIL | 1 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/admin-orders-375.png) / [768](ui-consistency-audit-assets/admin-orders-768.png) / [1024](ui-consistency-audit-assets/admin-orders-1024.png) / [1440](ui-consistency-audit-assets/admin-orders-1440.png) |
| admin-overview — `/admin/overview` | FAIL | 1 | 2 / 2 | None measured | [375](ui-consistency-audit-assets/admin-overview-375.png) / [768](ui-consistency-audit-assets/admin-overview-768.png) / [1024](ui-consistency-audit-assets/admin-overview-1024.png) / [1440](ui-consistency-audit-assets/admin-overview-1440.png) |
| admin-photo-cleanup — `/admin/photo-cleanup` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/admin-photo-cleanup-375.png) / [768](ui-consistency-audit-assets/admin-photo-cleanup-768.png) / [1024](ui-consistency-audit-assets/admin-photo-cleanup-1024.png) / [1440](ui-consistency-audit-assets/admin-photo-cleanup-1440.png) |
| admin-products — `/admin/products` | FAIL | 1 | 3 / 4 | None measured | [375](ui-consistency-audit-assets/admin-products-375.png) / [768](ui-consistency-audit-assets/admin-products-768.png) / [1024](ui-consistency-audit-assets/admin-products-1024.png) / [1440](ui-consistency-audit-assets/admin-products-1440.png) |
| admin-profile — `/admin/profile` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/admin-profile-375.png) / [768](ui-consistency-audit-assets/admin-profile-768.png) / [1024](ui-consistency-audit-assets/admin-profile-1024.png) / [1440](ui-consistency-audit-assets/admin-profile-1440.png) |
| admin-refund-requests — `/admin/refund-requests` | FAIL | 2 | 1 / 0 | 768 -> 840; 1024 -> 1096 | [375](ui-consistency-audit-assets/admin-refund-requests-375.png) / [768](ui-consistency-audit-assets/admin-refund-requests-768.png) / [1024](ui-consistency-audit-assets/admin-refund-requests-1024.png) / [1440](ui-consistency-audit-assets/admin-refund-requests-1440.png) |
| admin-reviews — `/admin/reviews` | FAIL | 2 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/admin-reviews-375.png) / [768](ui-consistency-audit-assets/admin-reviews-768.png) / [1024](ui-consistency-audit-assets/admin-reviews-1024.png) / [1440](ui-consistency-audit-assets/admin-reviews-1440.png) |
| admin-settings — `/admin/settings` | FAIL | 2 | 3 / 2 | 375 -> 376 | [375](ui-consistency-audit-assets/admin-settings-375.png) / [768](ui-consistency-audit-assets/admin-settings-768.png) / [1024](ui-consistency-audit-assets/admin-settings-1024.png) / [1440](ui-consistency-audit-assets/admin-settings-1440.png) |
| admin-wishlists — `/admin/wishlists` | FAIL | 2 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/admin-wishlists-375.png) / [768](ui-consistency-audit-assets/admin-wishlists-768.png) / [1024](ui-consistency-audit-assets/admin-wishlists-1024.png) / [1440](ui-consistency-audit-assets/admin-wishlists-1440.png) |
| appointment-detail — `/admin/appointments/564e57e5-3155-411e-9550-46df214283a2` | FAIL | 2 | 4 / 3 | None measured | [375](ui-consistency-audit-assets/appointment-detail-375.png) / [768](ui-consistency-audit-assets/appointment-detail-768.png) / [1024](ui-consistency-audit-assets/appointment-detail-1024.png) / [1440](ui-consistency-audit-assets/appointment-detail-1440.png) |
| arts — `/frameyaad-arts` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/arts-375.png) / [768](ui-consistency-audit-assets/arts-768.png) / [1024](ui-consistency-audit-assets/arts-1024.png) / [1440](ui-consistency-audit-assets/arts-1440.png) |
| auth-callback — `/auth/callback` | PARTIAL PASS | 1 | 0 / 0 | None measured | [375](ui-consistency-audit-assets/auth-callback-375.png) / [768](ui-consistency-audit-assets/auth-callback-768.png) / [1024](ui-consistency-audit-assets/auth-callback-1024.png) / [1440](ui-consistency-audit-assets/auth-callback-1440.png) |
| booking — `/book-appointment` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/booking-375.png) / [768](ui-consistency-audit-assets/booking-768.png) / [1024](ui-consistency-audit-assets/booking-1024.png) / [1440](ui-consistency-audit-assets/booking-1440.png) |
| cart — `/cart` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/cart-375.png) / [768](ui-consistency-audit-assets/cart-768.png) / [1024](ui-consistency-audit-assets/cart-1024.png) / [1440](ui-consistency-audit-assets/cart-1440.png) |
| checkout — `/checkout` | FAIL | 0 | 2 / 2 | None measured | [375](ui-consistency-audit-assets/checkout-375.png) / [768](ui-consistency-audit-assets/checkout-768.png) / [1024](ui-consistency-audit-assets/checkout-1024.png) / [1440](ui-consistency-audit-assets/checkout-1440.png) |
| classic — `/products?collection=classic` | FAIL | 1 | 1 / 2 | None measured | [375](ui-consistency-audit-assets/classic-375.png) / [768](ui-consistency-audit-assets/classic-768.png) / [1024](ui-consistency-audit-assets/classic-1024.png) / [1440](ui-consistency-audit-assets/classic-1440.png) |
| collections — `/products` | FAIL | 1 | 1 / 2 | None measured | [375](ui-consistency-audit-assets/collections-375.png) / [768](ui-consistency-audit-assets/collections-768.png) / [1024](ui-consistency-audit-assets/collections-1024.png) / [1440](ui-consistency-audit-assets/collections-1440.png) |
| colour-popup — `/admin/products/ab90cedb-3c49-4a5c-8236-035e25a3e65d` | FAIL | 1 | 4 / 4 | None measured | [375](ui-consistency-audit-assets/colour-popup-375.png) / [768](ui-consistency-audit-assets/colour-popup-768.png) / [1024](ui-consistency-audit-assets/colour-popup-1024.png) / [1440](ui-consistency-audit-assets/colour-popup-1440.png) |
| contact — `/contact` | FAIL | 1 | 1 / 1 | 1024 -> 1315 | [375](ui-consistency-audit-assets/contact-375.png) / [768](ui-consistency-audit-assets/contact-768.png) / [1024](ui-consistency-audit-assets/contact-1024.png) / [1440](ui-consistency-audit-assets/contact-1440.png) |
| contact-alias — `/contact-us` | FAIL | 1 | 1 / 1 | 1024 -> 1315 | [375](ui-consistency-audit-assets/contact-alias-375.png) / [768](ui-consistency-audit-assets/contact-alias-768.png) / [1024](ui-consistency-audit-assets/contact-alias-1024.png) / [1440](ui-consistency-audit-assets/contact-alias-1440.png) |
| create-employee — `/admin/employees` | FAIL | 1 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/create-employee-375.png) / [768](ui-consistency-audit-assets/create-employee-768.png) / [1024](ui-consistency-audit-assets/create-employee-1024.png) / [1440](ui-consistency-audit-assets/create-employee-1440.png) |
| customer-bell — `/contact` | FAIL | 1 | 1 / 1 | 1024 -> 1315 | [375](ui-consistency-audit-assets/customer-bell-375.png) / [768](ui-consistency-audit-assets/customer-bell-768.png) / [1024](ui-consistency-audit-assets/customer-bell-1024.png) / [1440](ui-consistency-audit-assets/customer-bell-1440.png) |
| customer-detail — `/admin/customers/d0269043-4d14-44a0-a802-3c23573f65d9` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/customer-detail-375.png) / [768](ui-consistency-audit-assets/customer-detail-768.png) / [1024](ui-consistency-audit-assets/customer-detail-1024.png) / [1440](ui-consistency-audit-assets/customer-detail-1440.png) |
| customer-forgot — `/forgot-password` | PARTIAL PASS | 1 | 0 / 0 | None measured | [375](ui-consistency-audit-assets/customer-forgot-375.png) / [768](ui-consistency-audit-assets/customer-forgot-768.png) / [1024](ui-consistency-audit-assets/customer-forgot-1024.png) / [1440](ui-consistency-audit-assets/customer-forgot-1440.png) |
| customer-login — `/profile` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/customer-login-375.png) / [768](ui-consistency-audit-assets/customer-login-768.png) / [1024](ui-consistency-audit-assets/customer-login-1024.png) / [1440](ui-consistency-audit-assets/customer-login-1440.png) |
| customer-notifications — `/notifications` | FAIL | 1 | 3 / 2 | None measured | [375](ui-consistency-audit-assets/customer-notifications-375.png) / [768](ui-consistency-audit-assets/customer-notifications-768.png) / [1024](ui-consistency-audit-assets/customer-notifications-1024.png) / [1440](ui-consistency-audit-assets/customer-notifications-1440.png) |
| customer-order — `/orders/595279b9-2bbc-4b81-bf1d-6dc00734ca26` | FAIL | 0 | 2 / 2 | None measured | [375](ui-consistency-audit-assets/customer-order-375.png) / [768](ui-consistency-audit-assets/customer-order-768.png) / [1024](ui-consistency-audit-assets/customer-order-1024.png) / [1440](ui-consistency-audit-assets/customer-order-1440.png) |
| customer-orders — `/orders` | FAIL | 1 | 3 / 1 | None measured | [375](ui-consistency-audit-assets/customer-orders-375.png) / [768](ui-consistency-audit-assets/customer-orders-768.png) / [1024](ui-consistency-audit-assets/customer-orders-1024.png) / [1440](ui-consistency-audit-assets/customer-orders-1440.png) |
| customer-review — `/orders/595279b9-2bbc-4b81-bf1d-6dc00734ca26` | FAIL | 0 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/customer-review-375.png) / [768](ui-consistency-audit-assets/customer-review-768.png) / [1024](ui-consistency-audit-assets/customer-review-1024.png) / [1440](ui-consistency-audit-assets/customer-review-1440.png) |
| delete-review — `/admin/reviews` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/delete-review-375.png) / [768](ui-consistency-audit-assets/delete-review-768.png) / [1024](ui-consistency-audit-assets/delete-review-1024.png) / [1440](ui-consistency-audit-assets/delete-review-1440.png) |
| edit-product — `/admin/products/ab90cedb-3c49-4a5c-8236-035e25a3e65d` | FAIL | 1 | 4 / 5 | None measured | [375](ui-consistency-audit-assets/edit-product-375.png) / [768](ui-consistency-audit-assets/edit-product-768.png) / [1024](ui-consistency-audit-assets/edit-product-1024.png) / [1440](ui-consistency-audit-assets/edit-product-1440.png) |
| employee-delete — `/admin/employees` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/employee-delete-375.png) / [768](ui-consistency-audit-assets/employee-delete-768.png) / [1024](ui-consistency-audit-assets/employee-delete-1024.png) / [1440](ui-consistency-audit-assets/employee-delete-1440.png) |
| home — `/` | FAIL | 1 | 1 / 2 | None measured | [375](ui-consistency-audit-assets/home-375.png) / [768](ui-consistency-audit-assets/home-768.png) / [1024](ui-consistency-audit-assets/home-1024.png) / [1440](ui-consistency-audit-assets/home-1440.png) |
| metal — `/products?collection=metal` | FAIL | 1 | 1 / 2 | None measured | [375](ui-consistency-audit-assets/metal-375.png) / [768](ui-consistency-audit-assets/metal-768.png) / [1024](ui-consistency-audit-assets/metal-1024.png) / [1440](ui-consistency-audit-assets/metal-1440.png) |
| mobile-drawer — `/` | FAIL | 1 | 5 / 2 | None measured | [375](ui-consistency-audit-assets/mobile-drawer-375.png) / [768](ui-consistency-audit-assets/mobile-drawer-768.png) / [1024](ui-consistency-audit-assets/mobile-drawer-1024.png) / [1440](ui-consistency-audit-assets/mobile-drawer-1440.png) |
| not-found — `/audit-not-found` | PARTIAL PASS | 1 | 0 / 0 | None measured | [375](ui-consistency-audit-assets/not-found-375.png) / [768](ui-consistency-audit-assets/not-found-768.png) / [1024](ui-consistency-audit-assets/not-found-1024.png) / [1440](ui-consistency-audit-assets/not-found-1440.png) |
| offer-history — `/admin/offers` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/offer-history-375.png) / [768](ui-consistency-audit-assets/offer-history-768.png) / [1024](ui-consistency-audit-assets/offer-history-1024.png) / [1440](ui-consistency-audit-assets/offer-history-1440.png) |
| order-popup — `/admin/orders?search=FY-2633&openOrder=9eb8fdb4-0369-418d-b11a-dd30a4e499ac` | FAIL | 1 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/order-popup-375.png) / [768](ui-consistency-audit-assets/order-popup-768.png) / [1024](ui-consistency-audit-assets/order-popup-1024.png) / [1440](ui-consistency-audit-assets/order-popup-1440.png) |
| premium — `/products?collection=premium` | FAIL | 1 | 1 / 2 | None measured | [375](ui-consistency-audit-assets/premium-375.png) / [768](ui-consistency-audit-assets/premium-768.png) / [1024](ui-consistency-audit-assets/premium-1024.png) / [1440](ui-consistency-audit-assets/premium-1440.png) |
| product — `/product/ab90cedb-3c49-4a5c-8236-035e25a3e65d` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/product-375.png) / [768](ui-consistency-audit-assets/product-768.png) / [1024](ui-consistency-audit-assets/product-1024.png) / [1440](ui-consistency-audit-assets/product-1440.png) |
| product-popup — `/admin/products` | FAIL | 2 | 4 / 4 | None measured | [375](ui-consistency-audit-assets/product-popup-375.png) / [768](ui-consistency-audit-assets/product-popup-768.png) / [1024](ui-consistency-audit-assets/product-popup-1024.png) / [1440](ui-consistency-audit-assets/product-popup-1440.png) |
| profile — `/profile` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/profile-375.png) / [768](ui-consistency-audit-assets/profile-768.png) / [1024](ui-consistency-audit-assets/profile-1024.png) / [1440](ui-consistency-audit-assets/profile-1440.png) |
| refund-evidence — `/admin/photo-cleanup` | FAIL | 2 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/refund-evidence-375.png) / [768](ui-consistency-audit-assets/refund-evidence-768.png) / [1024](ui-consistency-audit-assets/refund-evidence-1024.png) / [1440](ui-consistency-audit-assets/refund-evidence-1440.png) |
| refund-request-popup — `/admin/refund-requests` | FAIL | 2 | 3 / 2 | 768 -> 840; 1024 -> 1096 | [375](ui-consistency-audit-assets/refund-request-popup-375.png) / [768](ui-consistency-audit-assets/refund-request-popup-768.png) / [1024](ui-consistency-audit-assets/refund-request-popup-1024.png) / [1440](ui-consistency-audit-assets/refund-request-popup-1440.png) |
| reject-review — `/admin/reviews` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/reject-review-375.png) / [768](ui-consistency-audit-assets/reject-review-768.png) / [1024](ui-consistency-audit-assets/reject-review-1024.png) / [1440](ui-consistency-audit-assets/reject-review-1440.png) |
| review-popup — `/admin/reviews` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/review-popup-375.png) / [768](ui-consistency-audit-assets/review-popup-768.png) / [1024](ui-consistency-audit-assets/review-popup-1024.png) / [1440](ui-consistency-audit-assets/review-popup-1440.png) |
| settings-billing — `/admin/settings` | FAIL | 2 | 2 / 2 | None measured | [375](ui-consistency-audit-assets/settings-billing-375.png) / [768](ui-consistency-audit-assets/settings-billing-768.png) / [1024](ui-consistency-audit-assets/settings-billing-1024.png) / [1440](ui-consistency-audit-assets/settings-billing-1440.png) |
| settings-contact-details — `/admin/settings` | FAIL | 2 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/settings-contact-details-375.png) / [768](ui-consistency-audit-assets/settings-contact-details-768.png) / [1024](ui-consistency-audit-assets/settings-contact-details-1024.png) / [1440](ui-consistency-audit-assets/settings-contact-details-1440.png) |
| settings-domains — `/admin/settings` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/settings-domains-375.png) / [768](ui-consistency-audit-assets/settings-domains-768.png) / [1024](ui-consistency-audit-assets/settings-domains-1024.png) / [1440](ui-consistency-audit-assets/settings-domains-1440.png) |
| settings-homepage — `/admin/settings` | FAIL | 2 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/settings-homepage-375.png) / [768](ui-consistency-audit-assets/settings-homepage-768.png) / [1024](ui-consistency-audit-assets/settings-homepage-1024.png) / [1440](ui-consistency-audit-assets/settings-homepage-1440.png) |
| settings-notifications — `/admin/settings` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/settings-notifications-375.png) / [768](ui-consistency-audit-assets/settings-notifications-768.png) / [1024](ui-consistency-audit-assets/settings-notifications-1024.png) / [1440](ui-consistency-audit-assets/settings-notifications-1440.png) |
| settings-security — `/admin/settings` | FAIL | 2 | 2 / 1 | None measured | [375](ui-consistency-audit-assets/settings-security-375.png) / [768](ui-consistency-audit-assets/settings-security-768.png) / [1024](ui-consistency-audit-assets/settings-security-1024.png) / [1440](ui-consistency-audit-assets/settings-security-1440.png) |
| settings-storyboard-video — `/admin/settings` | FAIL | 2 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/settings-storyboard-video-375.png) / [768](ui-consistency-audit-assets/settings-storyboard-video-768.png) / [1024](ui-consistency-audit-assets/settings-storyboard-video-1024.png) / [1440](ui-consistency-audit-assets/settings-storyboard-video-1440.png) |
| signup-verified — `/profile` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/signup-verified-375.png) / [768](ui-consistency-audit-assets/signup-verified-768.png) / [1024](ui-consistency-audit-assets/signup-verified-1024.png) / [1440](ui-consistency-audit-assets/signup-verified-1440.png) |
| studio — `/studio` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/studio-375.png) / [768](ui-consistency-audit-assets/studio-768.png) / [1024](ui-consistency-audit-assets/studio-1024.png) / [1440](ui-consistency-audit-assets/studio-1440.png) |
| update-employee — `/admin/employees` | FAIL | 1 | 1 / 0 | None measured | [375](ui-consistency-audit-assets/update-employee-375.png) / [768](ui-consistency-audit-assets/update-employee-768.png) / [1024](ui-consistency-audit-assets/update-employee-1024.png) / [1440](ui-consistency-audit-assets/update-employee-1440.png) |
| variant-popup — `/admin/products/ab90cedb-3c49-4a5c-8236-035e25a3e65d` | FAIL | 1 | 4 / 4 | None measured | [375](ui-consistency-audit-assets/variant-popup-375.png) / [768](ui-consistency-audit-assets/variant-popup-768.png) / [1024](ui-consistency-audit-assets/variant-popup-1024.png) / [1440](ui-consistency-audit-assets/variant-popup-1440.png) |
| wishlist — `/` | FAIL | 1 | 1 / 1 | None measured | [375](ui-consistency-audit-assets/wishlist-375.png) / [768](ui-consistency-audit-assets/wishlist-768.png) / [1024](ui-consistency-audit-assets/wishlist-1024.png) / [1440](ui-consistency-audit-assets/wishlist-1440.png) |
| wooden — `/products?collection=wooden` | FAIL | 1 | 1 / 2 | None measured | [375](ui-consistency-audit-assets/wooden-375.png) / [768](ui-consistency-audit-assets/wooden-768.png) / [1024](ui-consistency-audit-assets/wooden-1024.png) / [1440](ui-consistency-audit-assets/wooden-1440.png) |

## Evidence index and reproduction notes

- [summary.json](ui-consistency-audit-assets/summary.json): combined/deduplicated metrics, per-rule examples, off-scale spacing declarations, page-state source signals, icon size/stroke counts and exact contrast calculations.
- [source-inventory.json](ui-consistency-audit-assets/source-inventory.json): every matched source color/pixel expression with locations, declared fonts, icon imports, native/shared tag counts and popup search sites.
- [palette.json](ui-consistency-audit-assets/palette.json): complete source/DOM color inventory; unmapped values require semantic review rather than an invented token mapping.
- [image-contrast.json](ui-consistency-audit-assets/image-contrast.json): current offer-image sample method and measured ratios.
- [control-contrast.json](ui-consistency-audit-assets/control-contrast.json): placeholder, disabled-control and icon samples, including modern color normalization and opacity caveats.
- [primary measurements](ui-consistency-audit-assets/measurements.json), [additional views](ui-consistency-audit-assets/extra-measurements.json), [customer bell](ui-consistency-audit-assets/extra-customer-bell.json), [settled refund recheck](ui-consistency-audit-assets/extra-refund-request-popup.json).
- Four successful Lighthouse JSON reports are linked above. Earlier `*-error.txt` artifacts are failed audit-tool attempts, not site findings.

The standalone audit scripts/harness and raw console logs are retained locally in `D:/FrameYaad/ui-audit-20261128` and `D:/FrameYaad/ui-audit-*.cjs/.ts`. They are not production app code or a new app dependency. The harness must remain loopback/read-only and must never be deployed. Screenshots contain dev names/emails and should be reviewed before publishing the documentation publicly.

Reproduce with the unchanged frontend, dedicated dev read-only API harness, Edge/Chromium and the same four CSS widths. Run axe-core on the settled page and its loading/error/dialog states; retain rule IDs, selectors and screenshots. Run Lighthouse with `--only-categories=accessibility` and verify the final displayed URL. Preserve state/identity separation and do not turn this audit into a mutation or production test. The token/component plan above is a proposal only.

## Complete computed-color appendix

147 distinct computed color strings were recorded in the captured text/control/background/border properties. Exact normalized root-token matches were found for 12; the other 135 are unmapped, scoped or composite expressions requiring semantic review—not automatically 135 off-brand colors. Root token values (73) and all 993 source expressions, including source locations and token-reference matches, are preserved in palette.json. This excludes raster/video pixels and unvisited states.

| Computed value | Exact root token match | Example screen/property |
| --- | --- | --- |
| `oklab(0 0 0 / 0.1)` | UNMAPPED / scoped / composite | customer-notifications-375: background |
| `oklab(0 0 0 / 0.15)` | UNMAPPED / scoped / composite | booking-375: border |
| `oklab(0 0 0 / 0.2)` | UNMAPPED / scoped / composite | booking-375: border |
| `oklab(0 0 0 / 0.45)` | UNMAPPED / scoped / composite | booking-375: color |
| `oklab(0 0 0 / 0.55)` | UNMAPPED / scoped / composite | booking-375: color |
| `oklab(0 0 0 / 0.6)` | UNMAPPED / scoped / composite | admin-overview-768: color |
| `oklab(0.177637 0.00000810623 0.00000356138 / 0.6)` | UNMAPPED / scoped / composite | arts-1024: color |
| `oklab(0.409117 0.000018701 0.00000822544 / 0.8)` | UNMAPPED / scoped / composite | admin-photo-cleanup-375: color |
| `oklab(0.999994 0.0000455677 0.0000200868 / 0.6)` | UNMAPPED / scoped / composite | home-375: color |
| `oklab(0.999994 0.0000455678 0.0000200868 / 0.08)` | UNMAPPED / scoped / composite | home-375: background |
| `oklab(0.999994 0.0000455678 0.0000200868 / 0.15)` | UNMAPPED / scoped / composite | home-375: border |
| `oklab(0.999994 0.0000455678 0.0000200868 / 0.35)` | UNMAPPED / scoped / composite | home-375: color |
| `oklab(0.999994 0.0000455678 0.0000200868 / 0.55)` | UNMAPPED / scoped / composite | home-375: color |
| `oklab(0.999994 0.0000455678 0.0000200868 / 0.75)` | UNMAPPED / scoped / composite | home-375: color |
| `oklch(0.446 0.03 256.802)` | UNMAPPED / scoped / composite | not-found-375: color |
| `oklch(0.505 0.213 27.518)` | UNMAPPED / scoped / composite | customer-orders-1440: color |
| `oklch(0.527 0.154 150.069)` | UNMAPPED / scoped / composite | admin-reviews-375: color |
| `oklch(0.872 0.01 258.338)` | UNMAPPED / scoped / composite | admin-offers-375: background |
| `oklch(0.885 0.062 18.334)` | UNMAPPED / scoped / composite | customer-orders-1440: border |
| `rgb(0, 0, 0)` | --color-primary, --color-black | home-375: color |
| `rgb(10, 10, 10)` | --color-on-background, --color-on-surface | customer-notifications-375: color |
| `rgb(101, 92, 109)` | UNMAPPED / scoped / composite | add-product-375: color |
| `rgb(107, 100, 112)` | UNMAPPED / scoped / composite | add-product-375: color |
| `rgb(107, 101, 112)` | UNMAPPED / scoped / composite | admin-products-375: color |
| `rgb(107, 114, 128)` | UNMAPPED / scoped / composite | customer-detail-375: color |
| `rgb(107, 98, 107)` | UNMAPPED / scoped / composite | admin-products-375: color |
| `rgb(109, 102, 123)` | UNMAPPED / scoped / composite | create-employee-375: color |
| `rgb(11, 11, 11)` | UNMAPPED / scoped / composite | home-375: background |
| `rgb(113, 119, 135)` | UNMAPPED / scoped / composite | admin-appointments-375: color |
| `rgb(117, 109, 131)` | UNMAPPED / scoped / composite | update-employee-375: color |
| `rgb(119, 119, 119)` | --color-mute | home-375: color |
| `rgb(138, 138, 138)` | UNMAPPED / scoped / composite | wishlist-375: color |
| `rgb(139, 146, 161)` | UNMAPPED / scoped / composite | admin-reviews-375: color |
| `rgb(142, 73, 19)` | UNMAPPED / scoped / composite | admin-products-375: color |
| `rgb(145, 152, 166)` | UNMAPPED / scoped / composite | admin-appointments-375: color |
| `rgb(150, 145, 161)` | UNMAPPED / scoped / composite | admin-employees-375: color |
| `rgb(16, 16, 16)` | UNMAPPED / scoped / composite | home-375: color |
| `rgb(17, 17, 17)` | --color-on-error-container, --color-on-secondary-container, --color-ink, --color-error | home-375: color |
| `rgb(17, 17, 17) rgb(17, 17, 17) rgb(237, 237, 237)` | UNMAPPED / scoped / composite | mobile-drawer-375: border |
| `rgb(17, 19, 24)` | UNMAPPED / scoped / composite | product-popup-375: background |
| `rgb(17, 24, 39)` | UNMAPPED / scoped / composite | home-375: color |
| `rgb(17, 24, 39) rgb(17, 24, 39) rgb(238, 238, 238)` | UNMAPPED / scoped / composite | order-popup-375: border |
| `rgb(189, 19, 41)` | UNMAPPED / scoped / composite | order-popup-375: color |
| `rgb(199, 199, 199)` | --color-outline-variant | customer-forgot-375: border |
| `rgb(20, 20, 20)` | UNMAPPED / scoped / composite | home-375: color |
| `rgb(201, 201, 201)` | UNMAPPED / scoped / composite | studio-375: border |
| `rgb(207, 207, 207)` | UNMAPPED / scoped / composite | account-details-375: border |
| `rgb(21, 25, 36)` | UNMAPPED / scoped / composite | admin-reviews-375: color |
| `rgb(211, 40, 67)` | UNMAPPED / scoped / composite | admin-employees-375: color |
| `rgb(213, 213, 213)` | UNMAPPED / scoped / composite | contact-375: border |
| `rgb(213, 213, 220)` | UNMAPPED / scoped / composite | product-popup-375: border |
| `rgb(216, 212, 223)` | UNMAPPED / scoped / composite | add-product-375: border |
| `rgb(216, 213, 220)` | UNMAPPED / scoped / composite | add-product-375: background |
| `rgb(217, 212, 228)` | UNMAPPED / scoped / composite | create-employee-375: border |
| `rgb(217, 217, 217)` | UNMAPPED / scoped / composite | customer-orders-375: border |
| `rgb(22, 163, 74)` | UNMAPPED / scoped / composite | admin-orders-375: background |
| `rgb(220, 214, 232)` | UNMAPPED / scoped / composite | create-employee-375: border |
| `rgb(220, 220, 225)` | UNMAPPED / scoped / composite | customer-detail-375: border |
| `rgb(220, 38, 38)` | UNMAPPED / scoped / composite | admin-orders-375: color |
| `rgb(222, 219, 227)` | UNMAPPED / scoped / composite | add-product-375: border |
| `rgb(222, 219, 228)` | UNMAPPED / scoped / composite | admin-orders-375: border |
| `rgb(222, 219, 229)` | UNMAPPED / scoped / composite | admin-orders-375: border |
| `rgb(222, 220, 231)` | UNMAPPED / scoped / composite | admin-employees-375: border |
| `rgb(222, 221, 226)` | UNMAPPED / scoped / composite | admin-customers-375: border |
| `rgb(222, 222, 231)` | UNMAPPED / scoped / composite | admin-reviews-375: border |
| `rgb(222, 223, 227)` | UNMAPPED / scoped / composite | admin-overview-375: border |
| `rgb(224, 220, 228)` | UNMAPPED / scoped / composite | admin-products-375: border |
| `rgb(224, 220, 231)` | UNMAPPED / scoped / composite | admin-orders-375: border |
| `rgb(224, 225, 232)` | UNMAPPED / scoped / composite | admin-reviews-375: border |
| `rgb(224, 230, 251)` | UNMAPPED / scoped / composite | add-product-375: border |
| `rgb(225, 219, 230)` | UNMAPPED / scoped / composite | edit-product-375: border |
| `rgb(225, 221, 229)` | UNMAPPED / scoped / composite | admin-products-375: border |
| `rgb(225, 223, 233)` | UNMAPPED / scoped / composite | admin-appointments-375: border |
| `rgb(225, 223, 234)` | UNMAPPED / scoped / composite | admin-employees-375: border |
| `rgb(225, 226, 230)` | UNMAPPED / scoped / composite | admin-overview-375: border |
| `rgb(229, 229, 229)` | --color-rule, --color-secondary-container, --color-error-container | profile-375: border |
| `rgb(234, 250, 239)` | UNMAPPED / scoped / composite | admin-reviews-375: background |
| `rgb(238, 237, 234)` | UNMAPPED / scoped / composite | home-375: background |
| `rgb(238, 242, 255)` | UNMAPPED / scoped / composite | add-product-375: background |
| `rgb(24, 33, 50)` | UNMAPPED / scoped / composite | admin-orders-375: color |
| `rgb(241, 238, 249)` | UNMAPPED / scoped / composite | employee-delete-1440: background |
| `rgb(241, 241, 241)` | --color-surface-container-low | mobile-drawer-375: background |
| `rgb(243, 242, 239)` | UNMAPPED / scoped / composite | product-375: background |
| `rgb(243, 243, 243)` | --color-mat | customer-login-375: background |
| `rgb(244, 242, 247)` | UNMAPPED / scoped / composite | update-employee-375: background |
| `rgb(246, 223, 201)` | UNMAPPED / scoped / composite | admin-products-375: border |
| `rgb(247, 247, 245)` | UNMAPPED / scoped / composite | studio-375: background |
| `rgb(247, 247, 247)` | --color-background, --color-surface | customer-notifications-375: background |
| `rgb(248, 247, 251)` | UNMAPPED / scoped / composite | admin-employees-375: background |
| `rgb(248, 248, 251)` | UNMAPPED / scoped / composite | admin-appointments-375: background |
| `rgb(249, 249, 252)` | UNMAPPED / scoped / composite | admin-reviews-375: background |
| `rgb(250, 249, 251)` | UNMAPPED / scoped / composite | admin-products-375: background |
| `rgb(250, 250, 248)` | UNMAPPED / scoped / composite | product-375: background |
| `rgb(250, 250, 250)` | UNMAPPED / scoped / composite | admin-customers-375: background |
| `rgb(251, 250, 247)` | UNMAPPED / scoped / composite | product-375: background |
| `rgb(252, 251, 253)` | UNMAPPED / scoped / composite | add-product-375: background |
| `rgb(254, 205, 211)` | UNMAPPED / scoped / composite | order-popup-375: border |
| `rgb(254, 226, 226)` | UNMAPPED / scoped / composite | admin-orders-375: background |
| `rgb(255, 227, 233)` | UNMAPPED / scoped / composite | admin-employees-768: border |
| `rgb(255, 240, 227)` | UNMAPPED / scoped / composite | admin-products-375: background |
| `rgb(255, 240, 241)` | UNMAPPED / scoped / composite | admin-reviews-375: background |
| `rgb(255, 241, 242)` | UNMAPPED / scoped / composite | order-popup-375: background |
| `rgb(255, 243, 245)` | UNMAPPED / scoped / composite | admin-employees-375: background |
| `rgb(255, 255, 255)` | --color-on-error, --color-white, --color-on-primary, --color-surface-container-lowest | home-375: color |
| `rgb(33, 27, 40)` | UNMAPPED / scoped / composite | add-product-375: color |
| `rgb(37, 33, 51)` | UNMAPPED / scoped / composite | create-employee-375: color |
| `rgb(42, 42, 42)` | UNMAPPED / scoped / composite | home-375: color |
| `rgb(48, 55, 70)` | UNMAPPED / scoped / composite | admin-reviews-375: color |
| `rgb(51, 36, 119)` | UNMAPPED / scoped / composite | admin-employees-375: background |
| `rgb(52, 60, 77)` | UNMAPPED / scoped / composite | admin-reviews-375: color |
| `rgb(55, 65, 81)` | UNMAPPED / scoped / composite | admin-products-375: color |
| `rgb(56, 65, 84)` | UNMAPPED / scoped / composite | admin-orders-375: color |
| `rgb(57, 48, 70)` | UNMAPPED / scoped / composite | create-employee-375: color |
| `rgb(61, 52, 87)` | UNMAPPED / scoped / composite | create-employee-375: color |
| `rgb(63, 72, 90)` | UNMAPPED / scoped / composite | admin-orders-375: color |
| `rgb(68, 68, 68)` | UNMAPPED / scoped / composite | customer-orders-1440: color |
| `rgb(69, 49, 139)` | UNMAPPED / scoped / composite | create-employee-375: background |
| `rgb(74, 74, 74)` | --color-on-surface-variant | arts-375: color |
| `rgb(75, 75, 75)` | --color-secondary | admin-overview-375: color |
| `rgb(75, 85, 99)` | UNMAPPED / scoped / composite | admin-overview-375: color |
| `rgb(81, 73, 88)` | UNMAPPED / scoped / composite | add-product-375: color |
| `rgb(81, 81, 93)` | UNMAPPED / scoped / composite | product-popup-375: color |
| `rgb(82, 93, 111)` | UNMAPPED / scoped / composite | admin-orders-375: color |
| `rgb(85, 85, 85)` | UNMAPPED / scoped / composite | cart-375: color |
| `rgb(88, 97, 116)` | UNMAPPED / scoped / composite | admin-orders-375: color |
| `rgb(91, 101, 119)` | UNMAPPED / scoped / composite | admin-orders-375: color |
| `rgb(91, 83, 97)` | UNMAPPED / scoped / composite | admin-products-375: color |
| `rgb(96, 103, 119)` | UNMAPPED / scoped / composite | admin-reviews-375: color |
| `rgb(98, 101, 117)` | UNMAPPED / scoped / composite | appointment-detail-375: color |
| `rgb(98, 103, 119)` | UNMAPPED / scoped / composite | admin-reviews-375: color |
| `rgb(98, 98, 110)` | UNMAPPED / scoped / composite | product-popup-768: color |
| `rgba(0, 0, 0, 0.45)` | UNMAPPED / scoped / composite | mobile-drawer-375: background |
| `rgba(0, 0, 0, 0)` | UNMAPPED / scoped / composite | home-375: background |
| `rgba(17, 17, 17, 0.22)` | UNMAPPED / scoped / composite | customer-review-375: border |
| `rgba(17, 17, 17, 0.25)` | UNMAPPED / scoped / composite | collections-1024: border |
| `rgba(17, 17, 17, 0.3)` | UNMAPPED / scoped / composite | product-375: border |
| `rgba(17, 17, 17, 0.5)` | UNMAPPED / scoped / composite | collections-375: color |
| `rgba(17, 17, 17, 0.6)` | UNMAPPED / scoped / composite | product-375: color |
| `rgba(17, 17, 17, 0.667)` | UNMAPPED / scoped / composite | contact-375: background |
| `rgba(17, 17, 17, 0.72)` | UNMAPPED / scoped / composite | product-375: color |
| `rgba(17, 17, 17, 0.75)` | UNMAPPED / scoped / composite | product-375: color |
| `rgba(17, 17, 17, 0.78)` | UNMAPPED / scoped / composite | collections-1024: color |
| `rgba(17, 17, 17, 0.8)` | UNMAPPED / scoped / composite | collections-375: border |
| `rgba(255, 255, 255, 0.333)` | UNMAPPED / scoped / composite | contact-375: border |
| `rgba(255, 255, 255, 0.7)` | UNMAPPED / scoped / composite | profile-1024: color |
| `rgba(255, 255, 255, 0.9)` | UNMAPPED / scoped / composite | product-375: background |
| `rgba(255, 255, 255, 0.92)` | UNMAPPED / scoped / composite | product-768: background |

End of audit. **No proposed fix in this document has been applied.**

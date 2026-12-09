# Public legal pages — implementation report

Date: 9 December 2026. Local/development work only; no deployment or migration.

Owner UI follow-up (9 December): legal links were subsequently removed from customer login/signup forms at the owner's request; footer links now use a compact horizontal/wrapping strip without the Legal heading. Other policy link placements remain. The original implementation record below describes the initial legal-page batch; the later README refinement entry records the override.

## Inspection and changes

No existing legal page components or routes were found. Footer Privacy/Terms/Refund links were placeholders (`#`); Shipping was absent. Existing React Router, CustomerLayout, fonts/tokens, metadata hook, Netlify SPA fallback and `scripts/build-seo.mjs` were reused. The existing backend `/config/business-facts` helper uses admin contact settings and a legacy string-array workshop format; it was inspected but not modified, in accordance with the no-backend-change guardrail.

Created `/terms-and-conditions`, `/privacy-policy`, `/shipping-policy`, `/refund-policy`; `/returns-and-refunds` redirects to `/refund-policy`. All are public and support trailing-slash refreshes. One `LegalPage` renders four independent data modules, one H1, accurate revised date, numbered sections, anchors, desktop sticky/mobile native-details TOC, skip link, contact/related links and back-to-top. Styles are neutral, readable and print-friendly. Native links and details support keyboard use; reduced-motion browser checks were used.

Legal links were added to the footer Legal column, customer login/signup, checkout placement controls, existing cancellation dialog (new tab without dismissing the dialog), Contact and mobile drawer. No submission/status/refund handler or API request contract was changed. Existing footer placeholder contact values were replaced by confirmed publishing facts.

## Public publishing configuration

`config/business-facts.json` is the single **frontend legal publishing** source for the four pages, footer contact information, generated canonical/sitemap/llms URLs and static legal output. It contains only owner-confirmed, public-safe information. It does not replace or write to the existing backend operational configuration; admin-managed Contact/email settings remain untouched and must be kept consistent by the owner. This is not a claim that every pre-existing application fact/configuration has been consolidated. The backend API's legacy workshop schema was not changed merely to publish these pages.

- Update `email`/`phone` for legal/footer support contacts.
- `workshops` contains only the complete Oddanchatram address. Add Tirupur only after its full name/address is confirmed.
- Empty `gstin`, `grievanceOfficer` and `jurisdiction` are not published. Fill confirmed values only. Jurisdiction is rendered in Terms if supplied; GSTIN in contact information; grievance officer in Privacy.
- Delivery estimates use `deliveryDaysMin`/`deliveryDaysMax` and are not guarantees.
- Current `payments`: `{ "cod": true, "online": false }`.
- After the real online payment integration is separately implemented and reviewed, set `{ "cod": true, "online": true }` to publish both sets of policy instructions. This changes **content only**; it does not enable Razorpay or payment processing.
- Edit content in `src/features/customer/legal/{terms-and-conditions,privacy-policy,shipping-policy,refund-policy}.mjs`. Update the legal date when substantively revising content.

## Owner clarifications reflected

Printing charges are manually discussed by the admin/customer after printing, with actual charges confirmed before settlement; the frame amount is not charged. No automatic print-charge feature was introduced. Return evidence is optional; the team can request photos through WhatsApp. Damage/defect/wrong-item concerns are reviewed, and a change of mind does not create automatic refund entitlement; admin approval determines a refund or replacement. After delivery, admins manually clean up photos; there is no promise of instant or scheduled deletion.

## Privacy verification

Read-only dev inspection confirmed `customer-photos` and `refund-evidence` are private. `storage.objects` has restrictive backend-only policies for both buckets. Source inspection confirmed role/ownership checks and short-lived signed download URLs; no customer file was opened. Production policies were not inspected and must be checked before publication.

`local-photos.ts` uses IndexedDB with a 24-hour TTL; expired entries are removed on subsequent store access, not by a background deletion guarantee. The policy reflects this distinction. SessionStorage authentication tokens, HTTP-only cookie handling, legacy localStorage migration, cart/wishlist persistence and checkout retry storage were inspected. The code search did not identify common analytics/pixel integrations, but the policy deliberately does **not** claim an absolute absence of third-party tracking. Network-wide/provider-side collection was not exhaustively audited. Supabase, Netlify, Resend and external resources are disclosed. DOB eligibility is based on supplied information, not document/guardian verification.

Online policy paragraphs are hidden now. Their future Razorpay wording requires review against the eventual real integration; no card-data/network audit of a nonexistent integration is claimed. Legal references mention applicable Indian legislation without claiming compliance certification or excluding statutory consumer rights. Official legislation/commencement resources were checked on MeitY; owner/legal review remains necessary.

## Verification executed

| Check | Result |
|---|---|
| Payment modes: COD / online / both / neither | Six legal tests pass; no conditional markers, no Razorpay text in COD mode |
| All four pages at 375 / 768 / 1440 | Twelve screenshots; no page-level horizontal overflow, one H1, no page errors |
| Scoped axe scans | Zero violations across twelve captured legal-page states |
| TOC, anchors, back-to-top, mobile expansion, print TOC hiding | Browser checks pass |
| Legacy redirect and direct static HTML | Pass; intended title/description/canonical are in generated HTML |
| Typecheck / production build / focused lint | Pass |
| Frontend full suite | 346/371 pass; same 25 failures as the recorded prior baseline, no new failure names |
| Existing mocked backend regressions | 76 pass across cart/order authorization, offers, stock, refunds, appointments and signup |

Screenshots/results are in `D:/FrameYaad/legal-review-20261209/`; the twelve PNGs use `<slug>-<width>.png`, and `results.json` records axe/page errors. Browser requests were intercepted; no checkout, cancellation, refund, signup or appointment mutations were executed against real records. No test emails or dummy orders were created. Full interactive link/action coverage and a real mobile screen reader remain manual; passing source/unit checks are not a claim of a full live purchase/refund end-to-end test.

SEO generation reuses the existing build script to produce the legal static directories, sitemap entries and `dist/llms.txt`. The SPA fallback remains unchanged; no robots rules or incompatible prerender dependency was added. Run `node --test tests/legal-pages.test.mjs` and `npm run build`. Inspect `dist/<slug>/index.html`, `dist/sitemap.xml`, `dist/llms.txt` before release.

## Files changed in this task

- New: `config/business-facts.json`, four content modules, `content.mjs`/`content.d.mts`, `LegalPage.tsx`, `LegalLinks.tsx`, `legal.css`, `tests/legal-pages.test.mjs`, this report.
- Updated: `src/routes/index.tsx`, metadata hook, Footer, CustomerAuth, CustomerMenuDrawer, CheckoutOffers, ContactUsPage, CancelOrder, `scripts/build-seo.mjs`, README.
- Backend source, database, payment integration, business action handlers and dependencies: unchanged by this task. Earlier unrelated working-tree changes were preserved.

## Remaining owner review

Missing: Tirupur full address, GSTIN, grievance officer, confirmed jurisdiction. Confirm manual printing-charge calculations, refund target of 5–7 working days, WhatsApp support process and replacement/refund discretion before publishing. Keep backend/admin-managed support facts synchronized with the publishing configuration. Confirm production Storage policies match dev. A legal professional should review the final policies; this implementation is not a legal-compliance certification.

# Progress on 21 December 2026

**PT-026 · All six built-in designs support guest section order, visibility and full invitation preview.** See [setup and editing](BUILT_IN_DESIGNS.md). The configured remote catalog has not been changed.

## Initial asset work

The first slice uses the existing Royal Lotus preview to exercise shared bundled-media resolution. No new catalog entry has shipped.

| Files | Result |
| --- | --- |
| docs/invitations/*.md | Current architecture, migration sequence, release criteria, proposed catalog, schema, sections, motion, assets and tests documented. |
| frontend/shared/src/templates/assets.ts | Resolves explicitly registered local media by ID and expected media kind. |
| frontend/web/src/components/features/templates/TemplateSection.tsx | Renders resolved decorative images with pointer events disabled. |
| frontend/web/src/components/features/templates/LotusEnvelope.tsx | Resolves film and portrait separately. Missing film references lead to details; a missing portrait leaves the text available. |
| frontend/web/tests/template-assets.test.mjs | Exercises existing Lotus references, absent and inherited IDs, invalid paths and media-kind mismatches. |
| graphify-out | Incremental source refresh completed. |

## Evidence

- New test failed before implementation with a missing resolver, then passed.
- Focused catalog and asset tests: 4 passed.
- Full web tests: 36 passed, 2 failed. Both locale home-page tests expect an h2 callout. SiteFooter renders h1 in the baseline commit.
- Web typecheck passed. Web lint completed with two warnings in the existing locale layout and AuthCard. Web production build passed with 86 generated pages.
- The implementation plan received an agent review covering dual guest routes, early publication dependencies, insert-only seeds, and the scheduling of gift QR and wishes. Human teammate review remains pending.

## Royal Lotus versioning pilot

| Modified files relative to project root | Completed work |
| --- | --- |
| frontend/web/src/mock-data/templates/royal-lotus.json and frontend/web/src/lib/templates/{catalog,resolve-design}.ts | Typed background and ink tokens, layered canvas, opening preset and exact revision lookup. |
| frontend/web/src/components/features/templates/{TemplateBrowser,TemplateSection,LotusEnvelope}.tsx and frontend/web/src/lib/invitations.ts | Version-aware preview, legacy thumbnail matching, safe section lookup and immediate details for reduced or unknown motion. |
| backend/src/modules/templates/{template.schema,templates.service}.ts | Optional designRevision. Restrict versioned options and draft creation to royal revision 1. |
| backend/src/database/seeds/run-seed.ts | Explicit seed enrolls only missing versions on nondeleted Royal Lotus records with original preview art. No invitation backfill. |
| backend/src/modules/invitations/design-revision.spec.ts and frontend/web/tests/template-catalog.test.mjs | Exact selection, invalid references, legacy snapshots, rendering fallbacks and pinning through the real services with mocked database models. |
| docs/invitations/{PROGRESS,TEMPLATE_SCHEMA}.md and graphify-out | Contract, evidence and incremental code graph refresh. |

The existing immutable templateSnapshot stores the server-selected designRevision separately from admin revision. Schema version belongs to the bundled file. Only the reference crosses the API. No external design payload, guest route change or new dependency was needed.

### Verification and known issues

- Tests initially reproduced five backend failures and the missing web resolver. All six focused tests per package now pass.
- Backend typecheck and build passed. All 51 Jest tests passed with --runInBand --testTimeout=30000. Two Bakong tests timed out at the default five seconds. Changed files pass ESLint. Full backend lint still reports unrelated formatting, unused guard and enum comparison errors.
- Web typecheck and production build passed (86 pages). ESLint reported the same two warnings. Full web suite had 38 passes and the same two failures at locales.test.mjs line 51.
- Seed was not run against a live database. Browser, visual, performance and human review remain pending. No PT task is marked done.

### Assets and next action

All referenced Lotus media exists. Confirm rights, Khmer typography and intro video cost before public use. The six new designs still need reviewed artwork and license records.

## Publication and guest access · PT-027 / PT-036

### Completed work and modified files

| Files | Result |
| --- | --- |
| backend/src/database/seeds/{run-seed,seed-templates}.ts | Extracted the template seed for isolated testing. Two runs preserved admin edits. |
| backend/src/modules/invitations/dto/{create,update}-invitation.dto.ts | Updates and transitions require a revision. Creation remains unchanged. |
| backend/src/modules/invitations/{invitation.schema,invitation-drafts.service,invitations.controller,invitations.module,published-invitations.controller}.ts | Owner and revision guards, unique slug, atomic snapshot, public projection and unpublication. |
| backend/src/modules/invitations/invitation-drafts.service.spec.ts and backend/test/invitations.e2e-spec.ts | Tested stale and concurrent writes, private edits, legacy counters, pinned republication, deletion and ownership. |
| frontend/web/src/lib/{invitations,published-invitation}.ts and frontend/web/tests/published-invitation.test.mjs | Updated host client and guest mapping. |
| frontend/web/src/components/features/host/{HostCreateInvitationView,HostInvitationsView,InvitationEditModal}.tsx | Private save, explicit republication, localized conflict guidance and guest link. |
| frontend/web/src/app/[locale]/{i,invite}/[slug]/page.tsx and frontend/web/src/components/features/{invitation/GuestInvitationView,templates/LotusEnvelope}.tsx | Both URL forms, bilingual guest view and pinned Lotus opening without preview names, film or portrait. |
| docs/invitations/{ARCHITECTURE,PROGRESS}.md and graphify-out | Updated architecture, evidence and incremental code graph. |

### Decisions and verification

- Store the publication inside the invitation so one conditional MongoDB write commits the checked revision. Private saves preserve the public copy. Unpublishing keeps the slug for republication. Legacy publications without snapshots require explicit republication. Deploy web and API together.
- Backend typecheck and build passed. Jest passed 51/51 with --runInBand --testTimeout=30000. Invitation integration tests passed 20/20 on disposable local MongoDB. Full backend lint still reports 52 errors outside changed files.
- Web typecheck and build passed with 86 pages. Lint has the same two warnings. Web tests passed 40/42 with the two existing footer failures at locales.test.mjs line 51.
- Production Next server smoke test with a simulated API confirmed the short redirect instruction, English and Khmer Lotus markup and no event data after a 404. Next streams redirect and missing-page states inside an HTTP 200 shell. The Nest endpoint itself returns 404. No production data changed.

### Remaining work and recommended next action

Check the host-to-guest flow in a browser, including QR scanning, keyboard opening, skip, reduced motion and long Khmer names. No additional assets are missing for this slice. Verify media rights before enabling guest video. Six foundational designs still need licensed art.

## Multi-day programme and venues · PT-033 / PT-029

### Completed work and files

| Files | Result |
| --- | --- |
| backend/src/modules/invitations/{dto/invitation-event.dto,invitation.schema,invitations.service,invitation-drafts.service}.ts | Validated activity subdocuments, date and time checks, zone requirement and explicit public projection. |
| backend/test/invitations.e2e-spec.ts | MongoDB coverage for malformed and duplicate items, size limits, ordering, private edits, removal and republication. |
| frontend/web/src/lib/{invitation-form,published-invitation}.ts and frontend/web/tests/invitation-form.test.mjs | Parse rows in host order, show per-row errors, keep guest data and determine the final local day. |
| frontend/web/src/components/features/host/{InvitationEventForm,HostCreateInvitationView,HostInvitationsView}.tsx | Add, edit, move and remove activities in both creation and editing. Review the programme and classify multi-day invitations through the last event date. |
| frontend/web/src/components/features/invitation/{Programme,GuestInvitationView}.tsx | Shared bilingual programme, copyable locations and encoded directions for distinct venues. |
| docs/invitations/{ARCHITECTURE,PROGRESS,TESTING}.md and graphify-out | Recorded contract and test procedures, refreshed the source graph. |

### Architecture and verification

The primary event remains the summary. Up to 50 additional activities share one time zone and retain UUIDs across reordering. Display order follows the host. Each activity uses a separate local date and same-day time range. New forms suggest Asia/Phnom_Penh. Unzoned legacy data remains readable. Programme edits use existing conditional saves and publication snapshots.

- Backend typecheck and build passed. All 51 unit tests passed with the 30-second timeout. All 21 invitation integration tests passed on disposable local MongoDB. Full lint reported the existing 52 errors outside the invitation changes.
- Web typecheck, build (86 pages) and 17 focused tests passed. Full web tests passed 43/45 with the known English and Khmer footer failures. Web lint reported the existing two warnings. Git whitespace checks passed.
- Production Next server with a simulated API rendered both locales in the supplied order with the zone and an encoded long address containing # and &. The 404 response omitted all three. This was a server-rendering check. Browser interaction, clipboard permissions, mobile layout, QR scanning and teammate review remain pending.

### Remaining work and next action

The programme requires no new media. The six cover illustrations were added in the subsequent design phase. PT-029 still needs interactive host map selection. Current directions use venue text. Decide how to handle clock changes before reminder scheduling.

Next verify programme controls in a browser and complete host map selection. Then implement token-scoped guest links, RSVP and host totals. Editor controls, catalog expansion, scheduled sections and release checks remain open. No PT task is marked done.

## Built-in designs and editing · PT-026, PT-030, PT-052–055

### Implemented

Royal Khmer, Eternal Bloom, Ivory Editorial, Confetti Pop, Dine With Us and Executive Summit each have a v1 definition, local SVG, bilingual content, CSS opening and optional starter programme. The legacy gallery remains available. All six new designs are code-defined.

| Modified or added files | Result |
| --- | --- |
| backend/src/modules/templates/{built-ins,templates.controller,templates.service}.ts and backend/src/database/seeds/seed-templates.ts | Admin-only import and seed insert missing draft records. Preserve edits, activation state and soft deletions. |
| backend/src/modules/invitations/{dto/appearance.dto,dto/update-invitation.dto,invitation.schema,invitation-drafts.service}.ts | Separate constrained appearance from event data. Pin the revision, return settings to the owner, and publish only validated fields. |
| backend/test/invitations.e2e-spec.ts | Role checks, activation, repeated import, rejected styles, draft editing, publication and retirement on disposable MongoDB. |
| frontend/web/src/lib/templates/builtins/{index,types,studio-transfer,<id>/v1}.ts and frontend/web/public/images/invitations/<id>/v1.svg | Version lookup, six definitions, art and single-use studio handoff. |
| frontend/web/src/components/features/templates/{DesignCard,DesignEditor,DesignStudio,TemplateBrowser}.tsx and DesignCard.module.css | Shared thumbnail, preview, opening, design controls, undo, redo and reduced motion. |
| frontend/web/src/app/[locale]/{studio/[designId],(public)/templates}/page.tsx | Studio and gallery entry point. |
| frontend/web/src/components/features/host/{HostCreateInvitationView,InvitationEditModal,InvitationEventForm,InvitationTemplateSelector}.tsx | Live design controls on creation and edit, review and optional programme suggestions. |
| frontend/web/src/lib/{invitation-form,invitations,published-invitation}.ts and src/components/features/invitation/GuestInvitationView.tsx | Form mapping, host writes, published opening and guest content. |
| frontend/web/tests/built-in-designs.test.mjs | Verified design files, bilingual data, settings mapping and handoff validation. |
| frontend/admin/src/components/templates/{TemplatesDirectory,TemplateForm}.tsx | Collection and individual previews at phone and desktop widths, draft import and management with protected artwork path in the form. |
| docs/invitations/{ARCHITECTURE,ASSET_MANIFEST,BUILT_IN_DESIGNS,PROGRESS,TEMPLATE_CATALOG}.md and graphify-out | Directory conventions, controls, release instructions, asset inventory and incremental graph refresh. |

### Verification and open issues

- The new import test first failed with a missing route. All 22 invitation integration tests then passed on disposable MongoDB. Backend unit tests passed 51/51 with a 30-second timeout. Backend typecheck and production build passed. Existing 52 lint errors remain outside changed files.
- Web and admin typechecks and builds passed (101 and 6 pages). Admin tests passed 4/4. Web passed 46/48 with the same two footer heading tests outstanding. Both frontend lint runs have two existing warnings each. Git whitespace check passed.
- Verified all 12 studio pages and all 12 guest renderings on the production Next server with simulated guest data, including custom values and exact artwork paths. All six SVGs parse as XML. Browser control was unavailable. Visual, keyboard, motion, authenticated browser and device checks remain open.
- No new third-party media needed for these covers. Photo galleries, editable uploads, detailed cultural illustration review and event-specific sections remain pending. Animated openings currently use CSS transitions on original vector covers. Admin controls manage catalog availability and metadata. Freeform layer editing and section rearrangement are still planned.

### Recommended next action

Review the six designs in Admin → Templates → Preview collection. Import missing drafts and activate reviewed entries in an active category after checking Khmer typography and phone layouts. Verify a signed-in host's complete edit and publish flow before release. Next expand the editor and guest sections, then the remaining catalog, map selection and token-scoped RSVP. Teammate review remains pending. No task is marked done.

## Section editing and preview · PT-026 / PT-011

### Completed work and modified files

| Files | Result |
| --- | --- |
| frontend/web/src/components/features/templates/{SectionEditor,DesignEditor,DesignStudio}.tsx | Reorder and hide sections, preserve undo/redo, preview the cover and guest content at two widths. Admin uses the same studio. |
| frontend/web/src/components/features/invitation/{GuestInvitationView,InvitationSections}.tsx | Render visible sections in order. Omit empty programmes and hide the header share control when sharing is hidden. |
| frontend/web/src/components/features/host/InvitationEventForm.tsx | Identify a private programme during review. |
| frontend/web/src/lib/invitation-form.ts and lib/templates/builtins/{types,studio-transfer}.ts | Serialize ordered visible IDs and validate studio handoffs. |
| backend/src/modules/invitations/{dto/appearance.dto,invitation.schema,invitation-drafts.service}.ts | Validate section IDs, require details and omit hidden activities from the atomic public snapshot. Draft activities remain editable. |
| frontend/web/tests/built-in-designs.test.mjs and backend/test/invitations.e2e-spec.ts | Exercise transfer, invalid settings, save, publish, restore and republish. |
| docs/invitations/{BUILT_IN_DESIGNS,SECTION_REGISTRY,PROGRESS}.md and graphify-out | Updated usage guide, contract, evidence and incremental graph. |

### Decisions and checks

The optional ordered list keeps older invitations compatible. Main event details remain required. Sharing visibility controls the interface only. Anyone with a published link can still open it. The host must unpublish to revoke access.

- Backend passed typecheck, build, 51 unit tests with the 30-second timeout and 22 invitation integration tests on disposable MongoDB. Full lint still reported 52 unrelated errors.
- Web typecheck and production build passed with 101 pages. Web lint reported two existing warnings. After starting the local web server, 47 of 49 web tests passed. Both existing locale failures still expect the footer callout to be an h2. Whitespace checks passed.
- Production server tests verified all 12 studio routes and checked default, reordered and details-only guest pages in both languages using simulated guest data. Browser access was unavailable. Keyboard, focus, touch and visual checks remain pending. No remote catalog changes or new media required.

### Next action

Check the full preview in the signed-in editor and embedded admin studio at phone and desktop widths. Verify keyboard focus on reorder and close, and confirm the hidden programme stays out of the published page. Continue with layer positioning and locking, then owner-validated image selection. Teammate review and the remaining catalog, map and RSVP work remain open.

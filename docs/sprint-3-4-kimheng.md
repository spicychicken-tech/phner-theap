# Sprint 3 and 4 implementation notes — 27 December 2026

Owner: SOK KIMHENG. Source: [approved task and acceptance table](../plan.md). These are implementation checks within existing assignments. The sprint dates, IDs, owners and review gates stay in the plan.

| Task | Initial check | Acceptance check |
| --- | --- | --- |
| Sprint 3 · PT-025 | Category list, create, rename, status, reorder and removal already exist. Marked complete in the plan. | Recheck the protected controller, bilingual input and service tests. |
| Sprint 3 · PT-029 | Hosts can paste a Maps link. Guests can open directions. The map picker is missing. | Pick a venue, confirm or cancel, save and reopen the same pin. Show guests a map and directions for the venue and individual activities. |
| Sprint 4 · PT-030 | Admin CRUD and revision checks exist. Hiding requires editing the entire form. An active record in a hidden category appears available in admin. | Verify both catalogues, validation, admin access and concurrent edits. Make publication controls and blocked categories clear. |

## Follow-up work for this pass

- [x] PT-029 · Reuse the existing validated map URL through creation, editing, programme, preview and guest views. Keep shared links and address-only invitations usable.
- [x] PT-030 · Add direct hide and publish actions, bilingual category filtering, clear empty states and phone-friendly controls. Keep deletion separate from hiding.
- [x] PT-025 / PT-030 · Verify that category visibility controls publication. Check stale updates against a temporary database.
- [x] Check both locales at desktop and phone widths, run package checks and record outstanding review work.

## Results and evidence

**PT-025.** The controller declared an admin role but did not run authentication or authorization guards. Applied the existing session, role and request origin guards to the admin controller only. Added validation for a missing category name. The public list still exposes only active categories. The integration suite checks 401 for anonymous access, 403 for host writes, 400 for an incomplete category, and admin create, edit, reorder, hide, restore and delete.

**PT-029.** Details → Place and each programme activity have a map picker. A confirmed pin uses the existing Google Maps URL field. A new selection starts in Phnom Penh. Existing coordinate links reopen on the saved point. Covers and cover thumbnails show no map. Open the invitation to see the venue map in the location section. Custom cards display it in event details below the canvas. A marker anchors the saved coordinates while guests zoom. Programme stops have expandable maps. Directions use the selected coordinates. A short link opens directly because it does not supply coordinates locally. Without a link, directions use the venue and address. The guest API now returns location fields for custom canvas invitations as well as built-ins. A hidden programme remains omitted.

The picker uses [Leaflet](https://leafletjs.com/) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Map images require network access. Review the [public tile service policy](https://operations.osmfoundation.org/policies/tiles/) before increasing traffic. A saved pin uses map tiles. When a link has no coordinates, the card labels the result as a venue search. Google Maps receives the venue and address for that search, so results may be approximate. Open the guest preview to check the venue. Use Pick on map to set an exact pin. The app does not request GPS access or include guest names in map queries.

**PT-030.** The admin catalogue shows bilingual preview cards, category and status filters, search, result counts and clear filters. Admins can publish or hide directly. A hidden category blocks publication and explains why. Quick actions use the existing revision-checked API. Metadata changes preserve the existing design. Built-ins with no canvas keep their original rendering. Custom cards retain their designer and preview their cover image. The API suite checks admin access, revision conflicts, gallery visibility, template creation, edits and soft deletion.

## Verification

PT-033 guest display check — English and Khmer previews hide the time zone beside the event time and under Programme. The host setting still controls the countdown and calendar link. The preview test checks the displayed text and the calendar time zone.

| Check | Result |
| --- | --- |
| Backend unit tests | 88 passed |
| Backend integration tests | 35 passed across five suites. Test databases were isolated. Fonts used a temporary single-node replica set. |
| Admin unit tests | 4 passed |
| Web tests | 82 passed, including the two previously failing invitation list checks. Anonymous HTML and the authenticated host selector are now tested separately. |
| Built web application | 22 locale and host browser checks passed, included in the 82 above |
| Type checks, production builds, lint | All three packages passed. The web and admin lint runs each reported two existing warnings in layouts, AuthCard and AdminHeader. |

Browser walkthroughs used synthetic sessions and intercepted saves. Tested admin create, edit, hide, publish, preview, delete and search in English and Khmer. Checked the venue picker on desktop and phone, including keyboard navigation, cancel, a simulated save and programme directions. A separate Chrome check loaded OpenStreetMap tiles and a Google Maps search for Phnom Penh. Checked cover controls at desktop and phone widths, including a 375 × 768 Khmer invitation. Tested the production guest route with a temporary API serving built-in and custom cards in English at 1440 and 768 px and Khmer at 375 px. Verified map-free covers, pin position after zoom, directions and expandable venue searches on the programme. The API tests use MongoDB and verify that the guest endpoint returns the saved pin and returns 404 after unpublishing.

## Review handoff

- Repeat the template and venue walkthrough with a teammate before signing off the sprint. Use a disposable template and invitation.
- Check the category alongside the template status when a design is absent from the host gallery.
- The plan's PT-029 and PT-030 checkboxes remain open pending teammate review. No production data changes, external task updates or release are part of this work.

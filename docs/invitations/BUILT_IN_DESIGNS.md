# Editing and managing built-in invitations

## Try a design

Open /en/studio/royal-khmer or /km/studio/royal-khmer in the web app. The six links switch between versioned designs. This page works without a database for preview. It never reads a host draft. Try different names, a message, colour, title size, position, artwork and motion. Undo and redo apply to design controls. Opening effects respect the device's reduced-motion preference.

## Make a design available

1. Deploy the API, web and admin changes together. Configure the admin NEXT_PUBLIC_WEB_URL for the web origin. Local development defaults to http://localhost:3000.
2. In Admin → Templates, open Preview collection. The preview uses the same web renderer as the gallery and guest opening. Import missing drafts requires an admin session. The explicit database seed also imports these records as drafts. Imports never change existing metadata or restore deleted records.
3. Resolve missing categories first. The six designs use wedding, birthday, general-event and corporate-event. Check artwork, Khmer typography and mobile rendering before activation.
4. Open Edit on each draft to set bilingual names, category, style, price and status. Choose an active category and set status to Active to make a template selectable. Draft status hides it from new selections. Soft deletion retires the entry. The bundled design and revision stay available to previously pinned invitations.

## Host workflow

Select an active design in the host creation form or use the studio's Use this design button. A studio handoff uses one tab-scoped record, accepted once for the same design revision for up to 15 minutes. No event text appears in the URL. The sample name and sample date are excluded. A preview alone does not create an invitation.

Edit the event name and date to update the cover. The private dashboard title is never the guest headline. Add a suggested programme if useful, then adjust activities, times and venues. Save a draft, reopen it from My invitations and publish when ready. Subsequent private edits stay private until the next publication.

## Guest page sections

In all six editors, move a section up or down with the arrows. Use the eye control to hide a section or restore it at the end of the page. Event details, including the main venue, are required. A hidden programme stays in the draft. Publishing excludes its activity rows from the public snapshot. Hiding Link & QR removes the sharing controls. It does not revoke the public URL. Unpublish to close access.

Select Preview full invitation to see the cover and page at phone or desktop width. Studio previews use example activities. Host previews use the current form values. A placeholder shows where the sharing panel will appear after publication. Undo, redo and reset include layout changes. Existing invitations without layout settings retain their original order.

## Repository layout

| Path | Responsibility |
| --- | --- |
| backend/src/modules/templates/built-ins.ts | Stable catalog identity, category, metadata, supported revision and insert-only import |
| frontend/web/src/lib/templates/builtins/types.ts | Editable appearance and required definition fields |
| frontend/web/src/lib/templates/builtins/<id>/v1.ts | Localized heading, sample event, palette, motion and suggested programme |
| frontend/web/src/lib/templates/builtins/index.ts | Registry and lookup by exact ID and revision |
| frontend/web/public/images/invitations/<id>/v1.svg | Original vector artwork for the matching revision |
| frontend/web/src/components/features/templates/DesignCard.tsx and DesignCard.module.css | Responsive cover and keyboard-operated opening |
| frontend/web/src/components/features/templates/DesignEditor.tsx and DesignStudio.tsx | Reusable host controls and public sample studio |
| frontend/admin/src/components/templates | Catalog controls and web preview links |

For new designs add the definition, artwork, registry entry, backend metadata and tests together. Keep existing revisions and assets immutable. A future revision needs a separate versioned definition, retained previous reader and an explicit enrollment change. Never use an admin revision counter as a design revision. Do not accept raw HTML, CSS, script, executable templates or arbitrary media from hosts.

## Current boundaries

Artwork and layouts are authored in code. Admin edits catalog metadata and availability. Host controls are constrained to reviewed settings. The six designs share the event, venue, programme and QR interface after the opening. Freeform layer movement, uploaded photography, additional section types, dedicated event-specific guest workflows and migration of older gallery designs are separate work.

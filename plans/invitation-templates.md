# Invitation templates for admin, host and guest

Design proposal for team review. The task IDs, owners, dependencies and dates in [plan.md](../plan.md) govern delivery.

## The first design to carry through the system

Use Royal Lotus as the first complete example. An admin opens its draft, adjusts a title position, previews Khmer and English with sample event details, and publishes. A host finds that same design in the gallery, opens it on a phone-sized preview, chooses **Use this template**, supplies event details, and edits a private invitation. If the admin later changes the cover, the host's saved invitation still opens with the original cover.

Today the public gallery reads 15 designs from [catalog.json](../frontend/web/src/mock-data/templates/catalog.json) through [TemplateBrowser.tsx](../frontend/web/src/components/features/templates/TemplateBrowser.tsx). Royal Lotus has a dedicated [preview](../frontend/web/src/components/features/templates/LotusEnvelope.tsx). The host creation service offers two different sample IDs in development and test, and an empty list in production. [Invitation drafts](../backend/src/modules/invitations/invitation.schema.ts) already store a string templateId, hostId, title, event and status. Connecting those three paths is the first integration milestone.

## Proposed folders and responsibilities

```text
backend/src/modules/templates/          Catalog schema, DTOs, admin writes, published reads
backend/src/modules/invitations/        Existing host drafts, design copies, published guest view
backend/src/modules/categories/         Existing category IDs and visibility
backend/src/database/seeds/templates/   Reviewed starter JSON and source/license records
frontend/shared/src/templates/         Document types, layout presets, read-only rendering
frontend/admin/src/app/(panel)/templates/       List, create and edit routes
frontend/admin/src/components/templates/       Catalog form and admin preview
frontend/web/src/components/features/           Existing gallery and Lotus preview entry points
frontend/web/src/components/features/editor/    Host canvas and allowed edit controls
frontend/web/src/app/[locale]/editor/[id]/      Planned invitation editor route
```

Keep the existing localized gallery and invitations/create/[templateId] URLs. Both Next.js apps consume the same rendering contract. NestJS owns validation, access control and persistence. Add a reusable layout preset only when a design needs a new composition or interaction. New colourways, copy and artwork for an existing preset should require only catalog data.

## What to store

| Store | Contents | Write and read rules |
| --- | --- | --- |
| MongoDB templates | Stable string key, draft catalog fields and design, last published snapshot with revision number, visibility, featured flag and edit counter | Admin saves a draft without changing the public copy. Publish atomically replaces the published fields and design together. A unique index on the stable key protects existing links. |
| MongoDB invitations | Existing host/event fields, source template key and revision, starting design for reset, editable design, and the snapshot last published to guests | Copy on creation. Subsequent host edits affect only this invitation. Publishing copies the current host design and guest-visible event fields together. Unpublishing closes guest access. |
| MongoDB assets and image storage | Asset ID, owner or catalog scope, processing state, storage key, dimensions, source and license. Image bytes live in file storage. | Use existing bundled artwork during the pilot. For uploaded media, integrate with PT-028's planned S3 processing and asset records. Keep processed assets referenced by saved invitations available after a catalog change. |
| Repository | Renderer, presets, schema versions, test fixtures and reviewed seed definitions | Seed by stable key. An ordinary deploy must preserve subsequent admin edits. |

Keep category, event type and style as separate stable references. A rename should leave filtering intact. Index published catalog filters and paginate list responses with thumbnails and summary fields. Fetch a full design only when someone previews or uses it.

## Proposed JSON format

Example design inside a Royal Lotus draft. All identifiers below are illustrative. Catalog metadata around it includes a stable key, localized display name, category, event type, styles, thumbnail asset ID and a content language tag of `km`, `en`. The interface locale and the invitation language are independent.

```json
{
  "schemaVersion": 1,
  "preset": "lotus-envelope",
  "canvas": { "width": 720, "height": 1080, "background": "#FAF2E9" },
  "sections": [
    {
      "id": "cover",
      "layers": [
        {
          "id": "floral-border", "type": "image", "assetId": "lotus-border",
          "frame": { "x": 0, "y": 0, "width": 720, "height": 1080 },
          "editable": []
        },
        {
          "id": "event-heading", "type": "text", "binding": "event.eventName",
          "sample": { "km": "ពិធីមង្គលការ", "en": "Wedding celebration" },
          "frame": { "x": 60, "y": 320, "width": 600, "height": 180 },
          "color": "#572536", "editable": ["text", "color", "position"]
        }
      ]
    }
  ]
}
```

Section order controls reading order. Layer order controls stacking. Frames use design coordinates and scale proportionally with the preview width. The preset supplies behaviour such as opening the Lotus envelope. Bindings come from a fixed list of guest-visible fields. For a text layer, render the host's explicit override first, then the bound event value. Sample copy belongs in catalog previews. Missing required values should block invitation publication with a field-level error. A bilingual design declares the placement of both languages so long Khmer names can wrap without covering the next layer.

## Admin workflow

1. Open **Templates** and filter by status, event, style or language. Show the cover, last edit and whether a published design has pending edits.
2. Select **New template**, choose a supported preset, supply names and classification, and select licensed artwork. Configure sections, text, colours, positions and the fields a host may edit. Save a private draft.
3. Preview that draft with fixture data at phone and desktop widths. Check Khmer shaping, bilingual line breaks, locked artwork, and the full envelope interaction. Publish only when referenced assets are ready and required metadata and fields validate.
4. Edit a published template by changing its draft. **Hide** removes it from discovery and new selections. **Delete** retires its catalog key. Reserve that key and retain assets used by invitations. **Feature** applies only to visible published entries. Use an expected edit counter so a stale browser cannot overwrite a teammate's edits.

## Host and guest workflow

1. Gallery cards, featured designs and host creation options read the same published catalog. Search localized names and filter by event, style and content language. A catalog preview uses sample data and creates no draft.
2. **Use this template** opens the existing localized creation route with its stable ID. Preserve that choice across sign-in. On save, NestJS rechecks visibility, host eligibility and the selected revision. If the revision changed since preview, offer the updated preview before creating the draft.
3. Open the invitation editor by invitation ID. Hosts can change permitted text, colours and canvas positions, preview their event details, undo or redo edits, save and reset to their own starting copy. A save includes the expected edit counter. The server checks ownership and locked fields and reports concurrent edits.
4. Guest links render only the published invitation snapshot. Saving another draft leaves the live invitation intact. Guest responses, guest lists and host account details stay outside the design document.

## API handoff for the pilot

Under the existing REST prefix, propose `GET /templates` for public summaries and `GET /templates/:id` for the published design and revision. Use protected `/admin/templates` routes for authoring and status changes. The server should validate supported presets, unique layer IDs, field bindings, asset access, colour values and bounded frame sizes before saving. Preview the Royal Lotus opening with reduced motion, skip and media failure as well as normal playback. Move its sample names and date into fixture data.

Carry the preview revision as a query parameter on the localized creation link and retain it in the sign-in return path. Extend the existing create DTO with an optional expected template revision during rollout. At final creation, fetch the eligible published snapshot by key and expected revision in one query and copy that exact result. Return a conflict and offer a fresh preview on mismatch. Older callers supplying only a key select the current eligible revision. Host-owned design saves and admin edits also filter on their respective edit counters before updating.

## Integration sequence and evidence

| Delivery slice | Integration point | Evidence before advancing |
| --- | --- | --- |
| Catalog pilot, PT-012 and PT-019 | Seed one Royal Lotus design with its gallery key. Add published list/detail reads and protected admin list/detail. Adapt the existing host creation-options response to keep its id, name and ceremony fields. | Gallery, admin detail and host creation all identify the same design. Production reads the seeded records. Unknown and hidden IDs fail new selections. |
| Preview and use, PT-011, PT-013, PT-016 and PT-021 | Render the pilot in the gallery, admin detail and host preview. Connect the existing localized use route and store a design copy on creation. | Test the same Khmer/English fixture in all three views, phone and desktop. A private draft survives a template change. Review existing Lotus artwork and interaction side by side. |
| Host editing, PT-026, PT-027 and PT-031 | Add the planned canvas controls, owner-scoped draft saves, reset and publication. Connect PT-028 when uploaded photos are ready. | Two hosts edit independently. Locked art stays fixed. Stale writes are rejected. Draft edits reach the guest page only after publish. |
| Admin management, PT-030 | Deliver create, edit, preview, publish, hide, feature and retire actions against the tested contract. | An admin completes the lifecycle through the UI. A host cannot administer the catalog. Hide and retirement preserve existing invitations. |
| Catalog rollout, PT-046 and PT-052 through PT-056 | Enter the approved ceremony and Minimalist designs using managed taxonomy. Connect filters and result counts. | Verify inventory against each PT task, searchable localized names, language tags, thumbnail and license records. Check Khmer and English preview parity for every preset. |

For migration, inventory the 15 gallery keys and the two host sample keys. Preserve each existing key or record an explicit mapping after visual review. A matching ceremony alone is insufficient. Keep an adapter for any old invitation with only templateId, and backfill only when its source design is known. For unresolved IDs, preserve the event data and show a recovery choice. Roll out one design before switching the entire gallery. Run backend service and authorization tests, web and admin type checks and builds, and the localized route suite against a running web build.

**First team decision:** approve the Royal Lotus document and the host-editable fields after reviewing one real cover in both languages. That decision lets the admin form, host editor and preview share a concrete contract before the team authors the rest of the catalog.

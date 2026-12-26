# Template contract

| Field group | Proposed contents | Validation at write time |
| --- | --- | --- |
| Identity | Stable template key, immutable design revision, schema version | Resolve an exact supported version. Check the admin edit counter independently. |
| Theme | Named color tokens, font roles with Khmer and Latin fallbacks, decorative icon IDs, spacing, radius and frame tokens | Restrict colors and token values to typed ranges. Select fonts by reviewed family or installed font ID. |
| Opening | Optional preset, input trigger, motion settings and asset IDs | Always supply a keyboard-accessible skip path. |
| Sections | Ordered stable IDs, kind, variant, enabled/required flags, default bilingual content, layers and animation IDs | Unique IDs, allowed variant per kind, required sections present, finite bounded dimensions and list sizes. |
| Assets | ID, media kind, source, dimensions and license | Resolve by scope and kind. Uploaded references require owner and processing checks. |
| Guest features | RSVP options, question IDs, deadlines, allowed answers and event-specific defaults | Nest verifies published status, token, capacity, deadline and permissions on every submission. |

Store InvitationContent and per-invitation design overrides separately. A timeline item has a stable ID, title, description, start, optional end, event timezone, icon, optional image/venue reference and order. Venue data includes name, address, optional coordinates, photo, parking and travel notes. Gallery records include asset ID, alt text and order. RSVP questions need stable keys, type, localized labels, allowed choices and required flags. Submitted answers reference the version of the question the guest saw.

Royal Lotus uses schemaVersion 1 and design revision 1. The catalog pair (id, designRevision) selects the bundled document by (id, revision). Catalog revision remains the admin edit counter. The document supplies background and ink tokens, a global envelope-open preset and two layered-canvas sections with pixel frames relative to 720 ? 1280. Keep this revision available when adding another. Old snapshots without a designRevision stay unversioned.

Only reviewed bundled definitions are supported. Nest filters unsupported references before creation and stores the selected metadata in the immutable templateSnapshot. No host or admin DTO accepts raw designs. External design validation and explicit invitation upgrades remain future work.

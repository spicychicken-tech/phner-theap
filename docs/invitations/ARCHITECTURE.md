# Rendering and publication boundaries

The existing gallery reads `GET /api/v1/templates`. Its detail endpoint and host creation options use the same active-category filter. Admin writes remain in the role-protected `admin/templates` controller. Host drafts remain in the invitations module. The [implementation plan](IMPLEMENTATION_PLAN.md) records the current and proposed stores.

For the new renderer, pass the same resolved design and content model to editor, preview and published views. Mode determines control visibility, whether sample content is available, and whether guest actions can submit. Keep controls outside decorative layers. Thumbnail rendering should omit interactions and motion.

## Publication and guest access

Host creation starts at revision zero. Save, publish and unpublish require the current integer revision in the request body. Missing legacy counters match zero. Each successful write increments the counter. A stale owner receives 409 and unavailable records return 404. Deploy host and API changes together.

Publish validates the stored event, checks the pinned design and atomically sets publishedSnapshot, status, publishedAt and a stable UUID under the same ownership and revision filter. Private saves leave the snapshot alone. Unpublish removes the snapshot and timestamp, retaining the unique sparse publicSlug for reuse. Existing published records without a snapshot require explicit republication. Never infer public content from editable fields.

GET /api/v1/invitations/:slug projects only the published event and design reference from nondeleted published records. Both the endpoint and Next guest fetch disable caching. The short localized /i route redirects to /invite. Existing sample URLs have a separate fixture reader. Guest names in the query string are display text only and grant no permissions.

The seed uses insert-only updates and a missing-field update for eligible Royal Lotus artwork. Unversioned records use the ordinary guest view. The pinned Lotus opening uses host event content and skips preview-only media. Revisit the supported design allowlist before enrolling more designs.

## Programme and venue data

PT-033 keeps the primary event as the invitation summary. An optional event.activities array holds up to 50 additional activities in display order. Each has a unique UUID v4, eventName, eventDate, startTime, optional endTime, venueName, optional address and province. IDs survive reordering. The editor submits the complete array with the parent event under the existing invitation revision check. Replacing the event without activities clears the programme. Only a successful publication changes the guest copy.

Dates and times are local wall times in event.timeZone. The zone is required for a nonempty programme. New forms suggest Asia/Phnom_Penh. Activities may span several dates, but each end time must follow its start on the same day. Guest details show the event zone without converting to the viewer's device time. The host list compares the last programme date with today's date in that zone. Unzoned legacy dates retain the previous UTC comparison. Scheduling reminders will require a policy for ambiguous or nonexistent local times during clock changes.

Venue names and addresses remain plain text. Guest directions use an encoded Google Maps destination. No geocoding, coordinate lookup, map credentials or new dependencies are involved.

## Code-defined designs

See [Built-in designs](BUILT_IN_DESIGNS.md) for directory conventions and rollout. The protected POST /api/v1/admin/templates/built-ins imports missing definitions as draft metadata. Public studio previews are static design examples independent of admin records. Activation and category availability still control host creation. The host stores an optional appearance separately from event data and the immutable template snapshot. Nest validates nested fields and projects only reviewed appearance keys into the published response. Admin retirement does not replace a pinned revision.

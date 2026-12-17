# PT-021 · Host invitation form

Select **Create free invitation** on the homepage or **Create Invitation** on Dashboard or My Invitations. Signed-out visitors return to creation after signing in or registering. **Explore templates** still leads to the PT-012 gallery.

1. **Template** — Select a template and continue.
2. **Event details** — Enter one event and its location. Use **Back** or **Change template** to revise the selection without clearing the form.
3. **Review** — The API checks the form before displaying the summary. **Edit details** returns to the form with its values intact. Confirming **Cancel** discards unsaved changes. Choose **Save draft** to create the initial private invitation and open **My Invitations → Drafts**. Reviewing alone creates no record.

## Routes and integration

- Open `/en/invitations/create` or `/km/invitations/create`. For a preselected template, append its URL-encoded ID as a path segment, for example `/km/invitations/create/tpl-emerald-ivory`. This keeps the ID in the existing sign-in return path and language links.
- PT-012 can link **Use Template** to that route. Replace the sample choices in `InvitationsService.creationOptions()` with the eligible templates from PT-012 when available. Each choice supplies an ID, localized name and localized ceremony. Development and test use two samples. Production returns an empty list until the integration is connected.
- PT-028 can add a photos step between details and review in `InvitationStepper` and `HostCreateInvitationView`. Keep file handling in the uploads module. The current event form accepts no files.
- PT-021 creates the first private draft. PT-027 owns subsequent saves, publishing and unpublishing. Use the generated invitation ID for those actions and check ownership on every write. PT-026 owns the editor and PT-011 owns the rendered invitation preview.

## Host API

All endpoints require an active host session. The server never accepts host identity, status, design data or guest information from the form.

| Method and route | Result |
| --- | --- |
| `GET /api/v1/host/invitations/creation-options` | Available choices for this form |
| `POST /api/v1/host/invitations/validate` | HTTP 200 with `{ valid: true, data }` containing the checked form values, or HTTP 400 for invalid input |
| `POST /api/v1/host/invitations` | Rechecks the same request, creates an invitation in MongoDB with the signed-in host's ObjectId and returns HTTP 201 with `{ id, status: "draft" }` |
| `GET /api/v1/host/invitations` | Lists the current host's non-deleted single-event drafts, newest first |

Example request for the development templates

```json
{
  "templateId": "tpl-rose-confetti",
  "title": "Dara’s Birthday",
  "event": {
    "eventName": "Birthday dinner",
    "eventDate": "2027-02-14",
    "startTime": "17:00",
    "venueName": "Garden Hall"
  }
}
```

Optional event fields are `endTime`, `address` and `province`. Times use a 24-hour clock. End time must be later on the same day.

## Verification · 2026-12-16

- Backend service and HTTP tests passed with 20 cases. Run `npm test -- --runInBand invitations` and `npm run test:e2e -- --runInBand invitations` in `backend`. The HTTP tests use an isolated local MongoDB database on port 27017 and verify that review does not insert an invitation, saving does, and a different host cannot see it.
- All 23 web tests passed with the local site running, including English and Khmer homepage link checks. Both applications passed type checking and production builds.
- Chromium checks passed against the running site. The signed-out redirect used the local development API. Authenticated checks used the NestJS modules with an isolated MongoDB test database. Checks covered sign-up, login, all three entry points, template changes with retained form values, inline validation, review and edit, cancel confirmation, a Khmer mobile flow at 375 px, and a missing template ID.
- Chrome saved one draft from the English desktop flow and one from the Khmer mobile flow. Both requests returned HTTP 201. The English draft remained visible after refresh, and its stored title, template, address and private status matched the reviewed form. The temporary database was removed after testing.
- Real PT-012 integration and teammate review are pending. Keep the task open until both are verified.

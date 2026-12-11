# Font management API

The NestJS font module uses the existing Mongoose connection. MongoDB stores installed selections in `fonts`, one reference per typography role in `font_assignments`, and one default reference in `font_settings`. The unique indexes on font family and assignment role prevent duplicates. The assignment font index supports reference checks before deletion or deactivation.

The default returned as `isDefault` is derived from `font_settings.defaultFontId`. Changes to defaults, assignments, deactivation, and deletion acquire the same document write inside a transaction, which lets MongoDB retry conflicting changes as a unit. Keep those operations on a replica set or sharded cluster. Standalone MongoDB returns `503` for these transactional operations. Existing fonts retain their IDs and settings. API responses derive weights from stored variants for older records.

The Google catalog is cached in process memory for each sort. An expired cache can serve the previous result during refresh. A failed refresh backs off for 30 seconds. A process that has never loaded the catalog returns `503` when Google is unavailable. The public configuration uses installed fonts from MongoDB.

## Configuration

Set these values in the root `.env` and start the backend from `backend`.

| Variable | Purpose |
| --- | --- |
| `GOOGLE_FONTS_API_KEY` | Backend Google Fonts Developer API key. |
| `GOOGLE_FONTS_API_URL` | Defaults to `https://www.googleapis.com/webfonts/v1/webfonts`. HTTPS on `www.googleapis.com` is required. |
| `GOOGLE_FONTS_CACHE_TTL` | Positive cache lifetime in seconds. Defaults to `86400`. |
| `MONGODB_URI` | Existing MongoDB URI. The supplied Compose configuration initializes a local single-node replica set and keeps the existing MongoDB volume. |
| `JWT_SECRET` | Signing secret of at least 32 bytes, shared with the trusted admin token issuer. Configure a long random secret exclusively on the backend and issuer. |

Admin calls use an `Authorization: Bearer <token>` header. The verifier accepts HS256 tokens with `iss=phner-theap`, `aud=phner-theap-admin`, a nonempty `sub`, an unexpired `exp`, and `role=admin`. Use a short token lifetime. The module verifies tokens issued by a trusted server and exposes no token-issuance endpoint. With the secret or token missing, admin routes return `401`. A verified token with a different role receives `403`.

## Routes

Routes below use the `/api/v1/fonts` base path. The active configuration route is public. All other routes require an admin token.

| Method and path | Behavior |
| --- | --- |
| `GET /browse` | Search by family substring, filter by `category` and `subset`, and paginate with `page` and `limit`. Set `sort` to `alpha`, `popularity`, `date`, `style`, or `trending`. |
| `GET /browse/:family` | Return variants, weights, subsets, version, last modified date, and Google font file metadata for a family. URL-encode spaces in the family name. |
| `GET /catalog` | Existing browse route with `pagination`, `isAdded`, and `isActive` fields. |
| `POST /catalog/refresh?sort=alpha` | Refresh the selected catalog sort and return its item count. |
| `POST /` | Install the selected configuration for a Google font family. Omitted selection fields default to available options. |
| `GET /` | List installed fonts. Supports `search`, `category`, `subset`, `status=active\|hidden\|all`, `page`, and `limit`. |
| `GET /:id` | Return one installed font. |
| `PATCH /:id` | Update selected weights, variants, subsets, display name, or sort order. |
| `PATCH /:id/status` | Set availability using `{"isActive": true}` or `{"isActive": false}`. |
| `PATCH /:id/default` | Set an active installed font as the only default. |
| `DELETE /:id` | Delete an unreferenced installed font and return `204`. |
| `GET /assignments` | List typography roles and installed font IDs. |
| `PUT /assignments` | Replace all assignments atomically. An empty array clears them. |
| `GET /active` | Return active selections, the default family, and role-to-family assignments. |

Invalid input or unsupported font selections return `400`. Missing fonts return `404`. Duplicate installs and changes that would invalidate an assignment or default return `409`.

## Examples

```http
GET /api/v1/fonts/browse?search=Roboto&subset=latin&sort=popularity&page=1&limit=20
Authorization: Bearer <admin-token>
```

```json
{
  "data": [
    {
      "family": "Roboto",
      "category": "sans-serif",
      "variants": ["regular", "500", "700"],
      "weights": [400, 500, 700],
      "subsets": ["latin"]
    }
  ],
  "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}
}
```

```http
POST /api/v1/fonts
Authorization: Bearer <admin-token>
Content-Type: application/json

{"family":"Roboto","weights":[400,500,700],"variants":["regular","italic"],"subsets":["latin"]}
```

Use the installed font ID from the response for the default and assignment requests.

```http
PATCH /api/v1/fonts/65a000000000000000000001/default
Authorization: Bearer <admin-token>
```

```http
PUT /api/v1/fonts/assignments
Authorization: Bearer <admin-token>
Content-Type: application/json

{"assignments":[{"role":"heading","fontId":"65a000000000000000000001"}]}
```

```http
GET /api/v1/fonts/active
```

```json
{
  "defaultFont": "Roboto",
  "fonts": [
    {
      "family": "Roboto",
      "category": "sans-serif",
      "weights": [400, 500, 700],
      "variants": ["regular", "italic"],
      "subsets": ["latin"],
      "isDefault": true
    }
  ],
  "assignments": [{"role": "heading", "family": "Roboto"}]
}
```

## Run and verify

From the repository root, use `docker compose up -d mongodb` and wait until MongoDB reports healthy. From `backend`, run `npm ci` and `npm run dev`. Swagger is available at `/api/docs`. Start with the public active endpoint, then use a signed admin token to browse, install, assign, and set a default.

Run the checks from `backend`.

```powershell
npm run lint
npm run typecheck
npm test -- --runInBand
$env:FONT_TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/?replicaSet=rs0'
npm run test:e2e -- --runInBand
npm run build
```

The fonts integration suite creates and drops a random test database on the supplied replica set. Use a development or test replica set. The suite mocks Google and skips its database-backed tests when `FONT_TEST_MONGODB_URI` is absent.

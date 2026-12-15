# Phner Theap: Lambda plan

## 1. Goal

Find the events in Phner Theap that a Lambda function should handle, and design the first one in enough detail to build it.

## 2. Overall architecture

![Proposed system architecture](images/architecture.png)

The NestJS backend handles requests where a user waits for the answer. Lambda handles work triggered by uploads and schedules. This is the proposed design; only the image function is detailed in this plan.

## 3. Events in our app

| # | Event | Source | What should happen | Use Lambda? |
|---|---|---|---|---|
| E1 | A host uploads an image | S3 object created | Check size and type, resize, remove GPS data, update `assets` | **Yes, first** |
| E2 | An email job becomes due (`emailJobs.scheduledAt`) | Schedule, every few minutes | Send queued emails and retry failures | Yes |
| E3 | A subscription period ends | Daily schedule | Mark `subscriptions` as expired and queue a notice | Yes |
| E4 | The payment provider confirms a payment | HTTP webhook | Verify it, mark the order paid, set the receipt number | Possibly, after the provider is chosen |
| E5 | A guest sends an RSVP | API request | Save the reply and queue a notice to the host | No: the backend must answer the guest directly |
| E6 | An admin edits a category, plan or template | API request | Save the change | No: ordinary CRUD |
| E7 | A host uploads a video | S3 object created | Start a MediaConvert job to transcode it | Yes, later |

We chose E1 first because it runs apart from the user's request, needs no payment or email provider, and is easy to test.

## 4. First function: `process-invitation-image`

![Image processing flow](images/image-flow.png)

**Trigger:** `s3:ObjectCreated:*` on the prefix `uploads/images/`. Output goes to `processed/`, so the function cannot trigger itself.

**Upload steps**

1. The backend creates the `assets` record (with `ownerId` and `storageKey`), then returns a presigned upload URL.
2. The browser uploads straight to S3.
3. S3 invokes the function.

**What the function does**

1. Finds the asset by `storageKey`.
2. Rejects files over 5 MB, or that are not JPEG, PNG or WebP: deletes the file and sets `status` to `removed`.
3. Writes two WebP copies: display (longest side 1600 px) and thumbnail (400 px).
4. Updates `storageKey`, `url`, `mimeType`, `width`, `height` and `sizeBytes`, and keeps the upload's key in `originalKey`.

**Settings**

| Item | Value |
|---|---|
| Runtime | Python 3.13 |
| Memory / timeout | 512 MB / 30 s (starting values, to be measured) |
| Libraries | Pillow, pymongo (layer or deployment package) |
| Environment variables | `MONGODB_URI`, `PUBLIC_BASE_URL`, `MAX_BYTES` |
| Permissions | Get and delete on `uploads/images/*`, put on `processed/*`, CloudWatch Logs |

**Errors:** bad files are rejected and not retried. Other errors are retried by Lambda's asynchronous invocation; add a dead-letter queue for events that still fail.

Code: [`lambda_function.py`](../../lambda/process-invitation-image/lambda_function.py)

## 5. Test plan

| Test | Expected result |
|---|---|
| Upload a 3000 × 2000 JPEG | Display copy 1600 × 1067, thumbnail 400 × 267 |
| Upload a rotated phone photo with GPS data | Upright output with no GPS data |
| Upload a 6 MB image | File deleted, asset `removed` |
| Rename a text file to `.jpg` and upload it | File deleted, asset `removed` |
| Deliver the same event twice | Second run changes nothing |

## 6. Assumptions and open questions

- `assets.kind` needs a `video` value for E7.
- We assume files are stored in Amazon S3.
- `assets.originalKey` is a new field and must be added to the database design.
- The 5 MB limit is a placeholder in our design. Should the function read it from `settings`?
- How long should original uploads be kept?

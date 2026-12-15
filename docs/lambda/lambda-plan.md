# Lambda Plan

**Team:** Team 5 (Spicy Chicken)<br>
**Project name:** Phner Theap<br>
**Team repository URL:** [spicychicken-tech/phner-theap](https://github.com/spicychicken-tech/phner-theap)<br>
**Lab session date:** 15 December 2026<br>
**Members present:** PHE RITHIKA, SAN MEYHIENG, SAR VICHADA, SOENG PRAKBORMEY, SOK KIMHENG<br>
**Report written by:** SOK KIMHENG and SOENG PRAKBORMEY

## 1. Our app and where Lambda fits

Phner Theap lets hosts design invitations in Khmer or English, share them by link or QR code, and track guest replies. When a host uploads a photo, Lambda can prepare a display image and a thumbnail while the host continues editing. The NestJS API still authorizes uploads and handles requests that need an immediate answer, such as saving an RSVP.

![Proposed system architecture](images/architecture.png)

## 2. Event inventory

Tag each lab resource in AWS account `450751884989` with `Project = team5`.

| # | When ___ happens (the event) | Event source (service and event type) | Function name | Then ___ (what the function does) | Result goes to | Now / Later |
|---|---|---|---|---|---|---|
| E1 | A host uploads an image (PT-028) | S3 `s3:ObjectCreated:*` under `uploads/images/` | `process-invitation-image` | Check size and type, resize the image, remove GPS data and update the asset. | S3 `processed/` and MongoDB `assets` | Now |
| E2 | An email job becomes due (`emailJobs.scheduledAt`) | Schedule, every few minutes | `send-queued-emails` | Send queued emails and retry failures. | Recipient inboxes and `emailJobs` | Later |
| E3 | A subscription period ends | Daily schedule | `expire-subscriptions` | Mark the subscription as expired and queue a notice. | `subscriptions` and `emailJobs` | Later |
| E4 | The payment provider confirms a payment | HTTP webhook | `verify-payment` | Verify the confirmation, mark the order paid and set the receipt number. | Order record | Later, if the chosen provider supports this workflow |
| E5 | A guest sends an RSVP | API request | NestJS API | Save the reply and queue a notice to the host. | RSVP record and `emailJobs` | Backend only, since the guest needs an immediate answer |
| E6 | An admin edits a category, plan or template | API request | NestJS API | Save the change. | Updated category, plan or template | Backend only, since this is a standard update |
| E7 | A host uploads a video | S3 object creation | `start-video-transcoding` | Start a MediaConvert job to transcode the video. | AWS Elemental MediaConvert | Later |

We chose E1 first because it runs independently of the host's request, needs no payment or email provider and is easy to test. Function names for E2, E3, E4 and E7 are proposals.

## 3. The first function we will build

| Item | Our answer |
|---|---|
| Function name | `process-invitation-image` |
| User story it serves | As a host, I want to add a photo to my invitation so guests can see it quickly on their phones (PT-028). |
| Trigger | Bucket: `team5-uploads-450751884989` · Event type: `s3:ObjectCreated:*` · Prefix filter: `uploads/images/` · Suffix filter: none |
| What it reads from the event | For each entry in `event["Records"]`, read `s3.bucket.name`, `s3.object.key` and `s3.object.size` in bytes. Decode the key with `unquote_plus`. |
| What it does, step by step | 1. Find the asset by `storageKey`. Skip a completed upload if its key matches `originalKey`.<br>2. Reject files over 5 MiB or files that cannot be decoded as JPEG, PNG or WebP.<br>3. Apply the camera orientation and create WebP copies without EXIF metadata. Limit the longest sides to 1,600 px and 400 px without enlarging smaller images.<br>4. Save both copies and update the asset with the display image details. |
| What it writes, and where | Write `processed/<ownerId>/<assetId>-display.webp` and `processed/<ownerId>/<assetId>-thumb.webp` in the same bucket. In MongoDB `assets`, retain the upload key as `originalKey` and update `storageKey`, `url`, `mimeType`, `width`, `height` and `sizeBytes`. |
| Runtime | Python 3.13 with Pillow and PyMongo. Handler: `lambda_function.lambda_handler`. |
| Execution role | `LabRole` for the lab. The function needs to read and delete uploads, write processed images and send logs to CloudWatch. |
| Memory and timeout | Start with 512 MB and 30 seconds to allow for decoding, resizing, two S3 writes and a MongoDB update. Measure peak memory and duration with a high-resolution photo near the size limit. |
| What it writes to CloudWatch Logs | Proposed success line in `/aws/lambda/process-invitation-image`: `Processed uploads/images/test.jpg -> display=1600x1067 thumb=400x267`. The draft currently logs rejections only. |
| What happens if it fails | For invalid input, log the reason, delete the upload and mark the asset `removed`. Let unexpected S3 or MongoDB errors propagate so Lambda can retry. Fixed output keys let a retry overwrite partial results. Add a dead-letter queue for events that exhaust their retries. |

The [current Python draft](process-invitation-images/lambda_function.py) uses `MONGODB_URI`, `PUBLIC_BASE_URL` and an optional `MAX_BYTES` limit. Package Pillow and PyMongo with the handler or include them in a Lambda layer.

### Loop check

**Does it write into the bucket that triggers it?** Yes.

**What stops its own output from starting it again?** The S3 trigger watches only object creation events under `uploads/images/`. Both WebP files go under `processed/`, and deleting a rejected upload does not create an object.

## 4. Event flow

NestJS verifies the host's access, creates an asset record with `ownerId` and a unique `storageKey` and returns a presigned PUT URL. The host's browser uploads the photo directly to S3, which invokes the function shown below.

![Event flow for the first function. The host uploads a photo to S3. Lambda saves two WebP files under processed/ and updates the MongoDB asset.](images/image-flow.png)

## 5. Test plan

For each upload under `uploads/images/`, first create a matching test asset. Use a new key for each test except the replay.

| # | What we do | What we expect to see |
|---|---|---|
| 1 | Upload a 3000 × 2000 JPEG as `uploads/images/test.jpg`. | S3 contains a 1600 × 1067 display image and a 400 × 267 thumbnail. The asset points to the display image. Once success logging is added, CloudWatch shows the line in section 3. |
| 2 | Upload `processed/test.jpg` directly. | No invocation for this key and no additional copies. |
| 3 | Upload a text file renamed `fake.jpg`. | CloudWatch shows `Rejected uploads/images/fake.jpg: not a valid image`. The upload is deleted, the asset is marked `removed` and no WebP files appear. |
| 4 | Upload a 6 MiB JPEG with the default limit. | The log says `too large`, the upload is deleted and the asset is marked `removed`. |
| 5 | Upload a phone photo with EXIF rotation and GPS coordinates. | Both copies appear upright and neither contains GPS metadata. |
| 6 | Replay the successful event from test 1. | The handler finds `originalKey` and skips processing. The two objects and the asset record remain unchanged. |

A Python draft exists, but we have no verified AWS run or screenshots to include as evidence.

## 7. Who did what

| Member | Proposed part of the work today |
|---|---|
| PHE RITHIKA | Write the app overview and explain why the team chose image processing first. |
| SAN MEYHIENG | Organize the seven events by source, expected result and priority. |
| SAR VICHADA | Write the test steps and expected results for each upload scenario. |
| SOENG PRAKBORMEY | Format the report and check that both diagrams and the code link open correctly. |
| SOK KIMHENG | Design the Lambda architecture and event flow, implement image processing and MongoDB updates, and handle retries, duplicate events and trigger loops. |

## 8. Questions

### Why use Lambda for photo processing instead of the EC2 web server?

The host can keep editing as soon as the photo reaches S3. Running the resize in Lambda keeps the CPU and memory needed to decode large photos available on EC2 for serving invitations and saving guest replies.

### Why did we mark queued email delivery (E2) as Later?

Uploading a file produces an S3 event, but reaching a reminder's scheduled time does not. We need a schedule to check due jobs, an email provider and a way to prevent a retry from sending the same reminder twice.

### What happens if fifty users upload a file in the same minute?

Lambda can process several uploads concurrently, subject to the account's concurrency limits. Each upload has its own asset ID, so the functions write to separate keys. On EC2, we would need to queue the uploads and limit how many images workers decode at once to keep the site responsive.

### Assumptions and open questions

- We assume files are stored in Amazon S3.
- E7 requires a `video` value for `assets.kind`.
- The database design needs a new `assets.originalKey` field.
- The 5 MiB upload limit is provisional. Should the function read it from `settings`?
- How long should we keep original uploads?

## Before the leader sends

- [ ] Confirm the team number, account ID, resource names, tags and handler path follow the naming rules.
- [x] Include at least four events from at least two user stories.
- [x] Complete section 3, including the loop check.
- [ ] Check that every picture appears in the course website's Workspace tab.
- [ ] Have another member review the `lambda-plan` pull request and merge it into `main`.
- [ ] Delete Lab 6 resources and delete or correctly name any prototype function and bucket.

After the merge, the team leader selects **Team → Milestones → Lambda plan → Send**. The course website records the repository's latest commit.

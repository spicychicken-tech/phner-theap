# PT-038 · Host cart and manual QR payment

Open `/en/invitations` or `/km/invitations` as a host. Add a saved invitation to the cart to open checkout for that item. The My invitations and Orders pages link existing purchases to checkout, pending QR instructions, or a paid receipt. After admin confirmation, use Refresh status and View receipt.

Checkout and receipt use the order ID in `?order=...`. The receipt page requests the signed-in host's order and checks the returned ID and paid status before enabling the download. A missing or pending order cannot display a sample as proof of payment. The standalone receipt route without an ID remains a labeled sample.

## Setup

Set `PAYMENT_QR_URL` in the backend environment to a trusted HTTPS image URL for the merchant's USD QR and restart NestJS. Check the merchant account and price before accepting transfers. Pending orders retain the QR URL used when checkout began. An absent or invalid URL returns HTTP 503 at checkout and leaves the cart unchanged.

The PT-027 invitation writer is pending. The read adapter in `OrdersService.invitations` expects the MongoDB collection `invitations` with ObjectId fields `_id` and `hostId` and an optional string `title`. It excludes deleted records. No example invitation is inserted into the application database.

Each invitation has one Studio purchase per host. The server sets the initial price to 2900 USD cents using the design's example. Replace this price with the plan catalog when PT-047 is available. The cart supports several invitations with separate payments.

## REST API

Use the session cookie or bearer token. All paths below are relative to `/api/v1`. Send JSON for writes. Cookie-authenticated changes require an Origin that exactly matches a configured CORS_ORIGINS entry. Use bearer authentication for API clients without a browser origin.

| Method and path | Purpose |
| --- | --- |
| GET /cart/invitations | List owned invitation IDs and titles |
| POST /cart | Add an invitation with `{"invitationId":"<24 hex digits>"}`. Repeated adds return the existing cart item |
| GET /cart | List cart items |
| DELETE /cart/:id | Remove a cart item by its order ID, returning 204 |
| POST /payments | Start or retrieve a payment with `{"id":"<cart item ID>"}`. A pending response includes the merchant QR URL |
| GET /orders | List pending and paid orders |
| GET /orders/:id | Read a host's own order status |
| GET /admin/orders/:id | Inspect a pending or paid order as an admin |
| POST /admin/orders/:id/confirm | Record an independently verified transfer as an admin |

## Reconciliation

The host scans the QR and includes the order ID in the transfer note. An administrator checks the settled payment in the merchant account against the order ID, amount, currency and bank transaction reference. Only then submit the confirmation body, for example `{"transactionRef":"BANK-123456","amountCents":2900,"currency":"USD"}`. The API records the admin and timestamp, rejects amount mismatches and prevents reuse of a reference. It has no automatic bank integration. Hosts can refresh Orders to see the result.

## Verification

From `backend`, run `npm run test:e2e -- --runInBand orders.e2e-spec` with MongoDB running locally on port 27017. The suite creates and removes its own randomly named database. It exercises real auth guards, validation, concurrent cart additions, owner isolation, unavailable QR configuration and payment confirmation without transferring money.

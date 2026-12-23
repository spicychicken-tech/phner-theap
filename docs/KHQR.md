# PT-038 · Personal KHQR checkout

## Run a school demo

1. Start the project's usual MongoDB service. Keep your existing sign-in and Google Fonts configuration in `backend/.env`. For a fresh checkout, copy `backend/.env.example` to `backend/.env` and configure those settings first.
2. Set `NODE_ENV=development`, `PAYMENT_MODE=sandbox` and leave `PAYMENT_DATABASE_URL=` blank. No token or bank details are needed. The demo uses local embedded PostgreSQL (PGlite) under `backend/.payment-postgres/`. Run a single backend process.
3. From the repository root, open two PowerShell terminals. Run the first block in one and the second in the other. Skip `npm.cmd ci` if the dependencies are already installed.

```powershell
Set-Location backend
npm.cmd ci
npm.cmd run dev
```

```powershell
Set-Location frontend/web
npm.cmd ci
npm.cmd run dev
```

4. Sign in as a host and open [Orders](http://localhost:3000/en/orders). Choose a starter template and select **Add to cart → Checkout → Pay by QR → Simulate payment**. Expect **DEMO · Paid · Premium unlocked**. This QR contains plain demo text. No bank app or money is involved.
5. Reopen Orders to see the result. Each host can try six designs. Demo orders use MongoDB's separate `sandbox_orders` collection. The production server refuses sandbox mode.

## Test a real USD 0.10 transfer in development

After configuring the recipient and token below, set `NODE_ENV=development`, `PAYMENT_MODE=bakong` and `BAKONG_TEST_INVITATION=true` in `backend/.env`. Restart NestJS, sign in as a host and open [Orders](http://localhost:3000/en/orders). Choose a template and select **Add to cart**. In Your orders, choose **Checkout → Pay by QR** for that template. Use **View payment** to reopen a pending order. Verify the recipient and **USD 0.10** in the payer's banking app before approving. This moves real money. If verification fails, check the transfer before attempting anything else.

The starter catalog uses existing cover images and a stable invitation ID per host and design. These are temporary designs for testing checkout while the editor is under development. Each template has an independent order in `live_test_orders` and its own premium status. Set `BAKONG_TEST_INVITATION=false` and restart NestJS to return to normal orders. Production ignores the flag.

## Configure live USD checkout

1. Confirm ABA permits the intended use of your personal account and that your Bakong token has access to transaction lookup. A token alone does not establish either. The [NBC SDK guide](https://bakong.nbc.gov.kh/download/KHQR/integration/KHQR%20SDK%20Document.pdf) documents individual QR generation. The [Bakong Open API guide](https://bakong.nbc.gov.kh/download/KHQR/integration/Bakong%20Open%20API%20Document.pdf) describes checking transactions by MD5.
2. Open your own **static USD** KHQR in ABA Mobile. Use a trusted local QR reader that can copy the raw text. It should look like a long string starting with `000201`. Keep it private. Never upload a banking screenshot to a public decoder.
3. Edit the existing entries in **backend/.env**. Paste the token without the word Bearer. Paste the entire QR text on one line. The example below shows placeholders only. Check for overrides in backend/.env.local or your process environment.

```dotenv
PAYMENT_MODE=bakong
BAKONG_TOKEN=PASTE_YOUR_ACCESS_TOKEN_HERE
ABA_STATIC_KHQR=PASTE_THE_ORIGINAL_USD_KHQR_TEXT_HERE
PAYMENT_DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

Use a restricted PostgreSQL user able to create and update the payment table in your database. Use your provider's secure connection settings. A server URL is required in production. Development can use the embedded database with an empty URL. Never put the token in a NEXT_PUBLIC variable, frontend file, screenshot, commit or chat.

If you already know the exact SDK fields, leave `ABA_STATIC_KHQR` empty and set `BAKONG_ACCOUNT_ID`, `BAKONG_NAME` and `BAKONG_CITY`. Preserve `BAKONG_ACCOUNT_INFORMATION` and `BAKONG_ACQUIRING_BANK` when present in the original. Never guess the ID from a phone number or bank account number.

4. Restart NestJS after changing settings. Live checkout requires an existing MongoDB invitation belonging to the signed-in host. This branch has no invitation creation module yet. The order service looks for `invitations.hostId` as an ObjectId, a title and a non-deleted document. The demo invitation is deliberately unavailable in live mode.
5. Open My invitations, add the saved invitation and select **Pay by QR**. The existing server price is **USD 29.00**. Scan with a supported payer app and verify the exact recipient and amount before authorizing anything. Cancel if either is wrong. A live transfer moves real money.
6. Keep checkout open. The browser requests verification about every eight seconds while visible. The QR expires after 15 minutes. Select **Regenerate QR** after expiry. The server verifies the expired code before renewing it on the same order. A confirmed transfer completes the order. If verification fails, no replacement is issued. If you already paid, do not pay again. Ask the administrator to reconcile any missing transfer. There is no background poller when the page is closed.

## How confirmation works

NestJS uses `new BakongKHQR().generateIndividual(new IndividualInfo(...))` with the server price, order ID and expiry. It renders the QR locally. Reusing the original static QR for all orders would reuse the same MD5. The dynamic QR gets its own lookup key.

The backend sends `POST https://api-bakong.nbc.gov.kh/v1/check_transaction_by_md5` with a bearer token and the stored MD5. It requires a successful result, matching receiving account, exact USD amount and a unique full transaction hash. A missing transfer stays pending. Errors or mismatches never grant premium.

Payment records are in PostgreSQL. Existing users, invitations and orders stay in MongoDB. A verified payment is committed to PostgreSQL first. A repeat check can finish the MongoDB update following an interruption. Review the latest records in a PostgreSQL client with

```sql
SELECT order_id, invitation_id, mode, amount_cents, currency, status, paid_at
FROM invitation_payments ORDER BY created_at DESC LIMIT 10;
```

The host-only `GET /api/v1/invitations/:id/premium` checks ownership and the paid order. Future editor and export handlers should call `OrdersService.premium(hostId, invitationId)` and enforce the result on the server. A payment covers one invitation.

## Manual fallback

Set `PAYMENT_MODE=manual` and keep `ABA_STATIC_KHQR` set, or use `PAYMENT_QR_URL` for a trusted HTTPS image of the static USD QR. Restart NestJS. New orders display the static QR. The buyer must enter the exact total and include the order ID in the transfer note. Existing pending orders keep their original QR.

An admin must independently match the incoming credit in ABA Mobile against the order ID, amount and currency. Never rely on a screenshot. Use the same full bank transaction hash for all checks to prevent double credit. In [local Swagger](http://localhost:4000/api/docs), authorize with the **application admin access token**, inspect `GET /api/v1/admin/orders/{id}`, then use `POST /api/v1/admin/orders/{id}/confirm` with the actual reference and amount.

```json
{"transactionRef":"REPLACE_WITH_ACTUAL_BANK_HASH","amountCents":2900,"currency":"USD"}
```

The buyer can then refresh Orders. The Bakong token never belongs in Swagger.

## Checks

From backend run `npm.cmd test -- --runInBand` and `npm.cmd run test:e2e -- --runInBand orders` with local MongoDB running. From frontend/web run `node --test tests/orders.test.mjs`. The integration tests use real SDK generation and embedded PostgreSQL with mocked Bakong HTTP responses. No real transfer is made.

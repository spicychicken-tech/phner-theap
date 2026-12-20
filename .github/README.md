# GitHub automation (PT-003)

## Included files

| File                       | Purpose                                                             |
| -------------------------- | ------------------------------------------------------------------- |
| `workflows/ci.yml`         | Node 22 lint, types, unit tests, builds, API E2E, and locale checks |
| `workflows/pr-checks.yml`  | Matching approved task ID in branch and PR title                    |
| `PULL_REQUEST_TEMPLATE.md` | Summary, validation, risks, review, and completion evidence         |
| `ISSUE_TEMPLATE/`          | Approved tasks, bugs, and scope/architecture change proposals       |
| `dependabot.yml`           | Weekly npm and Actions update PRs, without automatic merging        |
| `CONTRIBUTING.md`          | Project contribution and review workflow                            |
| `SECURITY.md`              | Private vulnerability reporting guidance                            |

## CI behavior

CI runs for pull requests to `main`, pushes to `main`, and manual dispatches. All apps
are checked on every run so changes in shared configuration cannot silently skip a
required check. New commits cancel older runs for the same PR or branch.

Each app installs from its own lockfile with `npm ci`. Frontends generate route types
before type checking. The backend collects coverage without introducing a new threshold.
Coverage is retained for seven days when its test step runs.

The independent integration job starts only the existing Compose MongoDB service,
waits for its replica set, and runs every backend E2E suite. `FONT_TEST_MONGODB_URI`
is explicitly set so Fonts tests run. External payment/font calls in the E2E tests
are mocked. CI supplies synthetic credentials; repository secrets are unnecessary.

Integration then builds the API and web app, seeds its disposable database, starts
both apps, waits for HTTP readiness, and runs the locale tests against that build.
Failed application logs are retained for seven days. The job cleans up MongoDB volumes.
No deployment, production database access, publishing, or automatic merging is configured.

Backend lint currently reports errors in existing source files. CI deliberately reports
those failures and does not bypass them. Fix them before requiring a green CI merge.

## Local checks

Run these from each app directory after `npm ci`:

| App     | Commands                                                                                                                                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend | `npm run lint`, `npm run typecheck`, `npm run test:cov -- --runInBand`, `npm run build`                                                                                                                                                     |
| Admin   | `npm exec --no -- next typegen`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`                                                                                                                                           |
| Web     | `npm exec --no -- next typegen`, `npm run lint`, `npm run typecheck`, `node --experimental-strip-types --test tests/invitation-form.test.mjs tests/orders.test.mjs tests/qr-code.test.mjs tests/template-catalog.test.mjs`, `npm run build` |

For API E2E tests, start the local MongoDB replica set with
`docker compose up --detach --wait mongodb`. Set `FONT_TEST_MONGODB_URI` to a local,
dedicated test MongoDB replica set URI and run `npm run test:e2e -- --runInBand` from
`backend`. Tests create and drop their own databases; never use a shared or production server.

For locale tests, run the seeded API and the web production build, then run
`npm run test:locales` from `frontend/web`. `LOCALE_TEST_URL` chooses the web origin;
`NEXT_PUBLIC_API_URL` must match the API used to build the frontend.

## Maintainer setup on GitHub

These files configure workflows and templates after they are pushed. Repository settings
still need to be configured by a maintainer:

1. Allow GitHub Actions, with default workflow token permissions set to read-only.
2. After CI has run once, add a ruleset or branch protection rule for `main` requiring:
   - A pull request and at least one teammate approval.
   - Dismissal of stale approvals and resolution of review conversations.
   - Successful checks: `Quality (backend)`, `Quality (web)`, `Quality (admin)`,
     `API and locale integration`, and `PR task and branch`.
   - Block force pushes and branch deletion; restrict bypasses to the team's approved policy.
3. Enable Dependabot alerts, dependency graph, and private vulnerability reporting where available.
4. Assign a real teammate as reviewer on each PR. No CODEOWNERS entries are invented here.

Dependabot's own PRs are exempt from human branch/title naming checks. Human branches
must use `feature/PT-XXX-short-description`; their PR title must contain the same
approved ID. The PR check reads the event JSON as data and never evaluates its text as shell code.

References: [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax),
[issue forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms),
[Dependabot options](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference).

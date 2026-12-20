# Contributing to Phner Theap

Read `AGENTS.md`, `plan.md`, `docs/PRODUCT_SCOPE.md`, `docs/PROJECT_STRUCTURE.md`, and
`docs/TEAM_CHARTER.md` before implementation. Use an existing PT-001 to PT-056 task ID.
Scope, architecture, owners, and dates remain governed by the approved project documents.

1. Read the task acceptance criteria and dependencies in `plan.md`. A GitHub issue is optional.
2. Create `feature/PT-XXX-short-description` from the current `main`.
3. Implement the smallest complete change and relevant tests. Preserve Khmer and English.
4. Run the affected app's lint, type checks, tests, and build using Node.js 22.
5. Use commits such as `feat(PT-025): validate category updates`.
6. Open a PR to `main` and complete the PR template with a reference to the plan task.
7. Obtain a teammate's review and passing required checks before merging.
8. Record completion evidence before marking the plan task done. Never push directly to `main` without approval.

Install with `npm ci` separately in `backend`, `frontend/web`, and `frontend/admin`.
There is no root npm workspace. See [the automation guide](README.md) for exact checks.

Keep business logic and authorization in NestJS. Never commit `.env` files, real
credentials, or guest data. Dependency updates require review; automation does not merge them.
Use the scope-change issue form and record approval before implementing a scope change.

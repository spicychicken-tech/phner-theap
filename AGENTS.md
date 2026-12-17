# Phner Theap — AI Engineering Instructions

## Project

- Team: Spicy Chicken
- Final delivery: 2027-01-22
- Goal: Complete the approved digital invitation platform.

## Technology Stack

- Node.js 22
- Frontend: Next.js and TypeScript
- Backend: NestJS REST API
- Database: MongoDB and Mongoose
- Infrastructure: Docker Compose
- Version control: GitHub

## Sources of Truth

Read these files before implementation:

- plan.md
- docs/PRODUCT_SCOPE.md
- docs/PROJECT_STRUCTURE.md
- docs/TEAM_CHARTER.md

Do not change approved scope, task IDs, deadlines,
or architecture without explicit approval.

## Development Workflow

1. Identify the assigned PT task ID.
2. Inspect existing implementation and dependencies.
3. Use ECC to prepare a focused implementation plan.
4. Write or update relevant tests.
5. Implement the smallest complete solution.
6. Run lint, type checks, tests and build.
7. Review security and code quality.
8. Report changes, evidence and remaining issues.

## Architecture

- frontend/web: Host and Guest application.
- frontend/admin: Admin application.
- backend: Business logic and REST API.
- Keep business logic in the backend.
- Reuse existing components and conventions.
- Do not introduce unnecessary dependencies.

## Security

- Validate all external input.
- Enforce authorization on the server.
- Never commit secrets or real credentials.
- Protect guest personal information.
- Verify payment status on the server.
- Never bypass authentication or tests.

## Git Workflow

- Branch: feature/PT-XXX-short-description
- Commit: feat(PT-XXX): short description
- Include task ID in pull requests.
- Never push directly to main without approval.
- Never mark a task done without evidence.

## Definition of Done

- Acceptance criteria are satisfied.
- Relevant tests pass.
- Code is reviewed by a teammate.
- Documentation is updated when necessary.
- No unresolved critical security issues.
- Proof of completion is recorded.

## Delivery Priorities

- Approved functionality before enhancements.
- Working software before unnecessary refactoring.
- Security and reliability before visual polish.
- Preserve Khmer and English support.

## Graphify Synchronization

- Keep generated files in the ignored `graphify-out/`
  directory. Never stage or commit them.
- Consult the existing Graphify graph before exploring
  the codebase. If no local graph exists, use the source
  files directly and follow the refresh steps below.
- Verify graph information against current source files.
- After successful implementation and testing, refresh
  the graph if relevant source files have changed.
- Prefer incremental updates when supported.
- Avoid unnecessary full graph rebuilds.
- Use the installed Graphify version's documented commands.
- Do not modify the graph during preview-only mode.

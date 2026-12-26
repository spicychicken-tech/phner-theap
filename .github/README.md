# Continuous integration (PT-003)

Only CI is configured in this directory. There are no dependency update bots,
PR naming checks, PR templates, or issue forms.

`workflows/ci.yml` runs on branch pushes and manual dispatches. New pushes cancel
older CI runs on the same branch. Opening or editing a PR does not start another run.

## Checks

- Node.js 22, using `.nvmrc`.
- Separate `npm ci` installs for backend, web, and admin using their lockfiles.
- Lint, TypeScript checks, unit tests, and builds for all three apps.
- Backend unit test coverage, retained for seven days.
- API E2E tests, including Fonts, against a disposable MongoDB replica set.
- Locale tests against the seeded API and the built web app.
- Application logs on integration failure, retained for seven days.

CI uses synthetic configuration and needs no production credentials or repository
secrets. It does not create PRs, merge changes, or deploy the application.
Existing lint or test failures remain failures; they are not bypassed.

## Removing the previous automation on GitHub

The configuration changes take effect after they are pushed. The removal of
`dependabot.yml` must reach the default branch to stop configured version-update PRs.
Existing Dependabot PRs and branches are separate GitHub objects and may still need
to be closed or deleted.

If GitHub's **Dependabot security updates** setting is enabled, disable that setting
to stop its automatic security-update PRs as well. Dependabot alerts can stay enabled.
Remove the old `PR task and branch` required check if it was added to branch protection.

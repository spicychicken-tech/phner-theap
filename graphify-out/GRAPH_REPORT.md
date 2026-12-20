# Graph Report - phner-theap  (2026-12-20)

## Corpus Check
- 263 files · ~204,982 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 2080 nodes · 4672 edges · 120 communities (90 shown, 30 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 109 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1f610511`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MVP Scope (draft)
- google-fonts.service.ts
- devDependencies
- M14 Admin pages (MVP requirement)
- Admin Package Dependencies
- Web Package Dependencies
- NestJS REST API
- Backend TypeScript Configuration
- AdminCategoriesController
- Admin TypeScript Configuration
- Web TypeScript Configuration
- Host and Guest ERD
- categories.service.ts
- Backend Package Scripts
- FontsService
- localizePath
- Backend Jest Configuration
- admin/src/lib/api-client.ts
- web/src/lib/auth.ts
- Nest CLI Configuration
- Frontend ESLint Configuration
- @nestjs/mongoose
- bakong.spec.ts
- TemplatesService
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- mongodb
- M03 Templates (MVP requirement)
- web/src/lib/auth.ts
- fonts.service.ts
- backend/eslint.config.mjs
- Roles
- admin-overview.ts
- pr-checks.yml
- UpdateCategoryDto
- class-validator
- FontAdminGuard
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- @nestjs/common
- AuthenticatedUser
- backend/package.json
- VerifyResetCodeDto
- HostCreateInvitationView.tsx
- check-pr.test.mjs
- HostPurchases.tsx
- getMessages
- HostInvitationsView.tsx
- CreateInvitationDto
- layout/index.ts
- lambda_function.py
- AuthService
- AuthController
- catalog.ts
- qr-code.ts
- seed-admin.ts
- CreateCategoryDto
- AuthenticatedUser
- invitations.module.ts
- UpdateHostProfileDto
- UpdateHostProfileDto
- TypographyService
- QueryCategoriesDto
- RegisterDto
- updates
- admin/src/lib/auth.ts
- TemplatesDirectory.tsx
- generateQrMatrix
- ConfirmTransfer
- orders.module.ts
- attributes
- BakongKHQR
- PT-038 · Personal KHQR checkout
- app.module.ts
- khqrData
- metadata
- invite/[slug]/page.tsx
- TemplateDto
- body
- config.ts
- body
- env
- TemplateBrowser.tsx
- src/index.ts
- ci.yml
- CategoryFormModal.tsx
- AdminOverview.tsx
- Bakong
- with
- ResetPasswordDto
- GitHub automation (PT-003)
- steps
- quality
- createFunctionGrid
- LoginDto
- PT-038 · Host cart and manual QR payment
- contact_links
- PULL_REQUEST_TEMPLATE.md
- integration
- include
- on
- ReorderCategoriesDto
- @types/node@^24.0.0
- @types/nodemailer@^8.0.2
- overrides
- eslint@^9.18.0
- @types/pg@^8.23.1
- source-map-support@^0.5.21
- ts-node@^10.9.2
- tsconfig-paths@^4.2.0
- @types/express@^5.0.0
- @types/qrcode@^1.5.6
- @types/supertest@^7.0.0
- SECURITY.md

## God Nodes (most connected - your core abstractions)
1. `localizePath()` - 54 edges
2. `@nestjs/common` - 54 edges
3. `getMessages()` - 34 edges
4. `@nestjs/mongoose` - 34 edges
5. `AuthenticatedUser` - 32 edges
6. `Roles()` - 31 edges
7. `getRouteLocale()` - 29 edges
8. `class-validator` - 29 edges
9. `mongoose` - 28 edges
10. `Locale` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Shared Frontend Package` --conceptually_related_to--> `BilingualTextDto`  [INFERRED]
  docs/PROJECT_STRUCTURE.md → backend/src/common/dto/bilingual-text.dto.ts
- `Shared Frontend Package` --references--> `ApiHealthResponse`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts
- `Shared Frontend Package` --references--> `BilingualText`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts
- `Shared MongoDB Database` --references--> `DatabaseModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/database/database.module.ts
- `Backend Health Endpoint` --references--> `HealthController`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/modules/health/health.controller.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (120 total, 30 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.22
Nodes (8): FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont, GoogleFontsResponse

### Community 2 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, jest@^30.0.0, @nestjs/cli@^11.0.0, @nestjs/schematics@^11.0.0, @nestjs/testing@^11.0.1, prettier@^3.4.2 (+11 more)

### Community 3 - "M14 Admin pages (MVP requirement)"
Cohesion: 0.24
Nodes (15): M02 Accounts (MVP requirement), M14 Admin pages (MVP requirement), Planned Auth Module, Planned Categories Module, Planned Users Module, PT-008 Admin: Categories (planned), PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned), PT-017 Admin: Sign in (planned) (+7 more)

### Community 4 - "Admin Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 5 - "Web Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 6 - "NestJS REST API"
Cohesion: 0.20
Nodes (18): Admin Next.js Frontend, Plum and Champagne UI System, Planned Full-Screen Editor, Engineering Architecture, Planned Event Types Module, Planned Favorites Module, Frontend and Backend Separation, Backend Health Endpoint (+10 more)

### Community 7 - "Backend TypeScript Configuration"
Cohesion: 0.08
Nodes (24): exclude, extends, compilerOptions, allowSyntheticDefaultImports, baseUrl, declaration, emitDecoratorMetadata, esModuleInterop (+16 more)

### Community 8 - "AdminCategoriesController"
Cohesion: 0.12
Nodes (4): AdminCategoriesController, CategoriesController, buildIdOrSlugFilter(), CategoriesService

### Community 9 - "Admin TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Web TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Host and Guest ERD"
Cohesion: 0.17
Nodes (17): Host and Guest Database Design, Host and Guest Database Design Spreadsheet, PostgreSQL Design Notation, ceremony_types, email_logs, Host and Guest ERD, guest_groups, guest_messages (+9 more)

### Community 12 - "categories.service.ts"
Cohesion: 0.10
Nodes (17): BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument, CategorySchema, DEFAULT_CATEGORIES (+9 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.21
Nodes (7): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight()

### Community 15 - "localizePath"
Cohesion: 0.08
Nodes (39): metadata, HostDashboardPage(), HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut(), CreateInvitationLink(), HostSessionContext (+31 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.15
Nodes (24): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+16 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.12
Nodes (31): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit(), validate(), LoginPage() (+23 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "@nestjs/mongoose"
Cohesion: 0.11
Nodes (20): NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage, UserRole (+12 more)

### Community 22 - "bakong.spec.ts"
Cohesion: 0.16
Nodes (12): bakong-khqr@^1.0.20, AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, PaymentCode, PaymentMode, config (+4 more)

### Community 23 - "TemplatesService"
Cohesion: 0.09
Nodes (3): AdminTemplatesController, TemplatesController, TemplatesService

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (20): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned), PT-024 Admin: Khmer content (planned) (+12 more)

### Community 25 - "dependencies"
Cohesion: 0.08
Nodes (21): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2, @nestjs/core@^11.0.1 (+13 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.23
Nodes (20): M01 Two sites and one database (MVP requirement), M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), PT-001 Kick-off meeting (planned), PT-002 Project structure: main site, admin site, shared database code (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned) (+12 more)

### Community 27 - "PT-036 Guest: Open invitation by link or QR (real data) (planned)"
Cohesion: 0.19
Nodes (14): M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M10 Reminders and alert emails (MVP requirement), Planned Guests Module, Planned Reminders Module, Planned Rsvps Module, Planned Wishes Module, PT-032 Host: Guests (add, import, groups, plus-ones) (planned) (+6 more)

### Community 28 - "mongodb"
Cohesion: 0.07
Nodes (26): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, interval, retries, test, timeout, container_name (+18 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.39
Nodes (10): M03 Templates (MVP requirement), Planned Templates Module, PT-019 Admin: Templates (planned), PT-030 Admin: Templates management (planned), PT-052 Admin: New templates (graduation, Khmer New Year, memorial, anniversary) (planned), PT-053 Admin: New templates (birthday, house blessing, baby celebration, corporate event) (planned), PT-054 Admin: New templates (modern minimalist) (planned), PT-055 Admin: New templates (wedding, engagement, monk ordination, merit-making, general) (planned) (+2 more)

### Community 30 - "web/src/lib/auth.ts"
Cohesion: 0.10
Nodes (29): HostProfilePage(), formatDisplayDate(), getInitials(), HostProfileSettingsView(), handleChangePassword(), handleSaveProfile(), handleSaveSettings(), isProfileTab() (+21 more)

### Community 31 - "fonts.service.ts"
Cohesion: 0.07
Nodes (7): BrowseFontsDto, FONT_SORTS, CreateFontDto, FontSelectionDto, QueryFontDto, UpdateFontDto, UpdateFontStatusDto

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "admin-overview.ts"
Cohesion: 0.24
Nodes (17): AdminOverviewPage(), AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord() (+9 more)

### Community 35 - "pr-checks.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, jobs, name, on, pull_request, permissions (+3 more)

### Community 37 - "class-validator"
Cohesion: 0.13
Nodes (16): HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE (+8 more)

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

### Community 40 - "fonts.service.ts"
Cohesion: 0.10
Nodes (12): FontAssignmentDto, UpdateFontAssignmentsDto, FONT_ROLES, FontAssignment, FontAssignmentSchema, FontRole, Font, FontDocument (+4 more)

### Community 41 - "M11 Cart, payment and plans (MVP requirement)"
Cohesion: 0.24
Nodes (10): M11 Cart, payment and plans (MVP requirement), Planned Dashboard Module, Planned Orders Module, Planned Plans Module, PT-038 Host: Cart and payment (planned), PT-044 Admin: Orders and payments (planned), PT-047 Admin: Plans (free, subscription, one-time) (planned), PT-048 Host: Dashboard (real data) (planned) (+2 more)

### Community 42 - "@nestjs/common"
Cohesion: 0.16
Nodes (10): ROLES_KEY, UserRole, AuthenticatedUser, JwtAuthGuard, RolesGuard, AuthSessionResult, InvitationOriginGuard, OrderOriginGuard (+2 more)

### Community 43 - "AuthenticatedUser"
Cohesion: 0.18
Nodes (4): duplicate(), OrdersService, view(), PaymentStore

### Community 44 - "backend/package.json"
Cohesion: 0.11
Nodes (18): author, @nestjs/platform-express@^11.0.1, pg@^8.23.1, qrcode@^1.5.4, reflect-metadata@^0.2.2, description, @types/jest@^30.0.0, typescript@^5.7.3 (+10 more)

### Community 46 - "HostCreateInvitationView.tsx"
Cohesion: 0.09
Nodes (36): CreateInvitationPage(), CreateFromTemplatePage(), Props, SelectedTemplate(), HostCreateInvitationView(), cancel(), goTo(), processInvitation() (+28 more)

### Community 47 - "check-pr.test.mjs"
Cohesion: 0.12
Nodes (4): localizedPages, fixtures, { pull_request: pr }, pr

### Community 48 - "HostPurchases.tsx"
Cohesion: 0.09
Nodes (57): CheckoutPage(), ReceiptPage(), InvitationsPage(), OrdersPage(), CartDetails(), CartItem, InvitationCover(), OrderSummary() (+49 more)

### Community 49 - "getMessages"
Cohesion: 0.15
Nodes (19): Translate a page, Web localization, generateMetadata(), RootLayout(), generateMetadata(), instant, Page(), palette (+11 more)

### Community 50 - "HostInvitationsView.tsx"
Cohesion: 0.11
Nodes (21): HostFavoritesPage(), useHostSession(), FavoriteCategory, FavoriteTemplateItem, HostFavoritesView(), INITIAL_FAVORITES, draftRow(), getTodayIsoDate() (+13 more)

### Community 51 - "CreateInvitationDto"
Cohesion: 0.08
Nodes (3): CreateInvitationDto, InvitationEventDto, InvitationsController

### Community 52 - "layout/index.ts"
Cohesion: 0.17
Nodes (20): AdminLocale, AdminLocaleContext, AdminLocaleContextValue, AdminLocaleProvider(), useAdminLocale(), ADMIN_NAV_ITEMS, AdminNavItem, resolveAdminHeaderTitle() (+12 more)

### Community 53 - "lambda_function.py"
Cohesion: 0.09
Nodes (17): 1. Our app and where Lambda fits, 2. Event inventory, 3. The first function we will build, 4. Event flow, 5. Test plan, 7. Who did what, 8. Questions, Assumptions and open questions (+9 more)

### Community 54 - "AuthService"
Cohesion: 0.16
Nodes (3): AuthService, ChangePasswordDto, scryptAsync

### Community 56 - "catalog.ts"
Cohesion: 0.08
Nodes (25): ornaments, Corners(), Envelope(), LotusCover(), LotusEnvelope(), TemplateSection(), CatalogEntry, coverSamples (+17 more)

### Community 57 - "qr-code.ts"
Cohesion: 0.16
Nodes (15): BlockGroup, buildFinalBitStream(), computeFormatBits(), encodeDataCodewords(), GF_EXP, GF_LOG, gfMul(), pickVersion() (+7 more)

### Community 58 - "seed-admin.ts"
Cohesion: 0.13
Nodes (7): DatabaseModule, ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, nextConfig

### Community 61 - "invitations.module.ts"
Cohesion: 0.19
Nodes (6): InvitationDraftsService, Invitation, InvitationEvent, InvitationSchema, InvitationsService, input

### Community 64 - "UpdateHostProfileDto"
Cohesion: 0.12
Nodes (3): HostProfileController, UsersModule, UsersService

### Community 67 - "QueryCategoriesDto"
Cohesion: 0.12
Nodes (3): PaginationQueryDto, escapeRegex(), QueryCategoriesDto

### Community 69 - "updates"
Cohesion: 0.11
Nodes (17): prefix, patterns, update-types, compatible-dependencies, day, interval, time, timezone (+9 more)

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "TemplatesDirectory.tsx"
Cohesion: 0.12
Nodes (21): metadata, TemplatesPage(), CatalogTemplate, field, previewUrl(), primary, TemplateForm(), submit() (+13 more)

### Community 72 - "generateQrMatrix"
Cohesion: 0.23
Nodes (9): InvitationShareModalContent(), downloadQrPng(), downloadQrSvg(), InvitationQrCode(), InvitationQrCodeProps, computePenalty(), generateQrMatrix(), renderQrSvgString() (+1 more)

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 74 - "orders.module.ts"
Cohesion: 0.27
Nodes (6): @electric-sql/pglite@^0.6.3, Order, OrderSchema, starterTemplates, Row, @electric-sql/pglite

### Community 75 - "attributes"
Cohesion: 0.13
Nodes (14): description, label, options, placeholder, value, body, attributes, id (+6 more)

### Community 76 - "BakongKHQR"
Cohesion: 0.25
Nodes (3): bakong-khqr, BakongKHQR, IndividualInfo

### Community 77 - "PT-038 · Personal KHQR checkout"
Cohesion: 0.25
Nodes (7): Checks, Configure live USD checkout, How confirmation works, Manual fallback, PT-038 · Personal KHQR checkout, Run a school demo, Test a real USD 0.10 transfer in development

### Community 78 - "app.module.ts"
Cohesion: 0.07
Nodes (12): AuthModule, FontsModule, HealthController, HealthModule, InvitationsModule, OrdersModule, khmer, roboto (+4 more)

### Community 80 - "metadata"
Cohesion: 0.17
Nodes (12): metadata, name, runs-on, steps, timeout-minutes, name, run, uses (+4 more)

### Community 81 - "invite/[slug]/page.tsx"
Cohesion: 0.23
Nodes (11): generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitePageParams, PublicGuestInvitationPage(), DEFAULT_SAMPLE_SLUG, findSampleInvitation() (+3 more)

### Community 82 - "TemplateDto"
Cohesion: 0.11
Nodes (3): BilingualTextDto, EditTemplateDto, TemplateDto

### Community 83 - "body"
Cohesion: 0.15
Nodes (12): description, label, options, body, attributes, id, type, validations (+4 more)

### Community 84 - "config.ts"
Cohesion: 0.27
Nodes (8): nextConfig, GlobalNotFound(), metadata, LocalizedNotFound(), InvitationNotFound(), defaultLocale, isLocale(), locales

### Community 85 - "body"
Cohesion: 0.15
Nodes (12): description, label, placeholder, body, attributes, id, type, validations (+4 more)

### Community 86 - "env"
Cohesion: 0.14
Nodes (14): CORS_ORIGINS, FONT_TEST_MONGODB_URI, GOOGLE_FONTS_API_KEY, JWT_SECRET, LOCALE_TEST_URL, MONGODB_URI, NODE_ENV, PAYMENT_DATABASE_URL (+6 more)

### Community 87 - "TemplateBrowser.tsx"
Cohesion: 0.38
Nodes (8): InvitationCover(), Gallery(), Props, Cover(), presetFor(), PublishedTemplate, TemplateBrowser(), Messages

### Community 88 - "src/index.ts"
Cohesion: 0.43
Nodes (5): ApiHealthResponse, BilingualText, BRAND_PALETTE, TEMPLATE_PALETTES, TemplatePalette

### Community 89 - "ci.yml"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, env, CI, NEXT_PUBLIC_ADMIN_URL, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WEB_URL (+5 more)

### Community 90 - "CategoryFormModal.tsx"
Cohesion: 0.35
Nodes (10): CategoryFormModal(), handleNameEnChange(), handleSubmit(), CategoryFormModalProps, FieldErrors, inputClassName(), toSlug(), validateEnglishText() (+2 more)

### Community 91 - "AdminOverview.tsx"
Cohesion: 0.29
Nodes (10): AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard(), metricDefinitions (+2 more)

### Community 93 - "with"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, if-no-files-found, name, node-version-file, path, persist-credentials (+1 more)

### Community 95 - "GitHub automation (PT-003)"
Cohesion: 0.25
Nodes (6): Contributing to Phner Theap, CI behavior, GitHub automation (PT-003), Included files, Local checks, Maintainer setup on GitHub

### Community 96 - "steps"
Cohesion: 0.36
Nodes (8): steps, steps, if, name, run, shell, uses, working-directory

### Community 97 - "quality"
Cohesion: 0.29
Nodes (7): run, quality, defaults, name, runs-on, timeout-minutes, working-directory

### Community 98 - "createFunctionGrid"
Cohesion: 0.67
Nodes (4): computeVersionBits(), createFunctionGrid(), drawFinder(), setFunc()

### Community 101 - "PT-038 · Host cart and manual QR payment"
Cohesion: 0.33
Nodes (5): PT-038 · Host cart and manual QR payment, Reconciliation, REST API, Setup, Verification

### Community 102 - "contact_links"
Cohesion: 0.33
Nodes (5): blank_issues_enabled, contact_links, about, name, url

### Community 103 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Changes, Review checklist, Risks and rollout, Task and result, Validation and proof

### Community 104 - "integration"
Cohesion: 0.50
Nodes (4): name, runs-on, timeout-minutes, integration

### Community 105 - "include"
Cohesion: 0.33
Nodes (6): app, directory, include, strategy, fail-fast, matrix

### Community 106 - "on"
Cohesion: 0.33
Nodes (6): on, pull_request, push, workflow_dispatch, branches, branches

### Community 110 - "overrides"
Cohesion: 0.67
Nodes (3): axios, overrides, bakong-khqr

## Knowledge Gaps
- **10 isolated node(s):** `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 749 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `M14 Admin pages (MVP requirement)`, `M11 Cart, payment and plans (MVP requirement)`, `Planned Invitations Module`, `dependencies`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `UpdateHostProfileDto`, `google-fonts.service.ts`, `class-validator`, `fonts.service.ts`, `orders.module.ts`, `backend/package.json`, `categories.service.ts`, `app.module.ts`, `@nestjs/mongoose`, `bakong.spec.ts`, `dependencies`, `seed-admin.ts`, `invitations.module.ts`, `fonts.service.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/mongoose` connect `@nestjs/mongoose` to `fonts.service.ts`, `orders.module.ts`, `backend/package.json`, `categories.service.ts`, `app.module.ts`, `dependencies`, `seed-admin.ts`, `invitations.module.ts`, `fonts.service.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
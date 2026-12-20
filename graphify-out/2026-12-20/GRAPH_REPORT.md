# Graph Report - phner-theap  (2026-12-20)

## Corpus Check
- 263 files · ~204,978 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 2079 nodes · 4670 edges · 122 communities (81 shown, 41 thin omitted)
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
- auth.controller.ts
- bakong.spec.ts
- TemplatesService
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- mongodb
- M03 Templates (MVP requirement)
- schemas/index.ts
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
- qr-code.ts
- HostPurchases.tsx
- getMessages
- HostInvitationsView.tsx
- CreateInvitationDto
- layout/index.ts
- lambda_function.py
- AuthService
- AuthController
- catalog.ts
- BilingualTextDto
- seed-admin.ts
- CreateCategoryDto
- AuthenticatedUser
- invitations.module.ts
- UpdateHostProfileDto
- Invitation templates for admin, host and guest
- TypographyService
- QueryCategoriesDto
- RegisterDto
- updates
- admin/src/lib/auth.ts
- TemplatesDirectory.tsx
- InvitationEventDto
- ConfirmTransfer
- orders.module.ts
- attributes
- BakongKHQR
- PT-038 · Personal KHQR checkout
- app.module.ts
- khqrData
- HostFavoritesView.tsx
- invite/[slug]/page.tsx
- TemplateDto
- body
- messages/index.ts
- body
- env
- CreateInvitationDto
- TemplatesController
- ci.yml
- CategoryFormModal.tsx
- AdminOverview.tsx
- Bakong
- with
- ResetPasswordDto
- GitHub automation (PT-003)
- steps
- quality
- PaginationQueryDto
- LoginDto
- PT-038 · Host cart and manual QR payment
- contact_links
- PULL_REQUEST_TEMPLATE.md
- env
- include
- on
- ReorderCategoriesDto
- DatabaseModule
- CategoriesController
- overrides
- eslint@^9.18.0
- eslint-config-prettier@^10.0.1
- @nestjs/cli@^11.0.0
- source-map-support@^0.5.21
- ts-node@^10.9.2
- tsconfig-paths@^4.2.0
- @types/express@^5.0.0
- @types/jest@^30.0.0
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
- `Shared MongoDB Database` --references--> `DatabaseModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/database/database.module.ts
- `Backend Health Endpoint` --references--> `HealthController`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/modules/health/health.controller.ts
- `NestJS REST API` --references--> `AppModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/app.module.ts
- `Backend Health Endpoint` --references--> `HealthModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/modules/health/health.module.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (122 total, 41 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.22
Nodes (8): FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont, GoogleFontsResponse

### Community 2 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, @eslint/eslintrc@^3.2.0, @nestjs/schematics@^11.0.0, @nestjs/testing@^11.0.1, prettier@^3.4.2, supertest@^7.0.0, ts-jest@^29.2.5, ts-loader@^9.5.2 (+11 more)

### Community 3 - "M14 Admin pages (MVP requirement)"
Cohesion: 0.19
Nodes (18): M02 Accounts (MVP requirement), M14 Admin pages (MVP requirement), Planned Auth Module, Planned Categories Module, Planned Event Types Module, Planned Template Styles Module, Planned Users Module, PT-008 Admin: Categories (planned) (+10 more)

### Community 4 - "Admin Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 5 - "Web Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 6 - "NestJS REST API"
Cohesion: 0.16
Nodes (20): Admin Next.js Frontend, Plum and Champagne UI System, Planned Full-Screen Editor, Engineering Architecture, Planned Favorites Module, Frontend and Backend Separation, Backend Health Endpoint, Host and Guest Next.js Frontend (+12 more)

### Community 7 - "Backend TypeScript Configuration"
Cohesion: 0.08
Nodes (24): exclude, extends, compilerOptions, allowSyntheticDefaultImports, baseUrl, declaration, emitDecoratorMetadata, esModuleInterop (+16 more)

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
Nodes (18): BilingualDescriptionField, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument, CategorySchema, DEFAULT_CATEGORIES, SeedCategoryInput (+10 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.21
Nodes (7): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight()

### Community 15 - "localizePath"
Cohesion: 0.10
Nodes (29): nextConfig, HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut(), palette, PublicLayout(), CreateInvitationLink() (+21 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.15
Nodes (24): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+16 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.07
Nodes (56): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit(), validate(), LoginPage() (+48 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "auth.controller.ts"
Cohesion: 0.08
Nodes (17): @nestjs/throttler@^6.4.0, AuthModule, AuthSessionResult, ForgotPasswordResult, MailService, AUTH_COOKIE_NAME, base64UrlDecode(), base64UrlEncode() (+9 more)

### Community 22 - "bakong.spec.ts"
Cohesion: 0.19
Nodes (10): bakong-khqr@^1.0.20, AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, config, gateway, hash (+2 more)

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (21): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned), PT-024 Admin: Khmer content (planned) (+13 more)

### Community 25 - "dependencies"
Cohesion: 0.09
Nodes (19): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2, @nestjs/core@^11.0.1 (+11 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.23
Nodes (20): M01 Two sites and one database (MVP requirement), M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), PT-001 Kick-off meeting (planned), PT-002 Project structure: main site, admin site, shared database code (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned) (+12 more)

### Community 27 - "PT-036 Guest: Open invitation by link or QR (real data) (planned)"
Cohesion: 0.17
Nodes (13): M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M10 Reminders and alert emails (MVP requirement), Planned Guests Module, Planned Reminders Module, Planned Rsvps Module, Planned Wishes Module, PT-032 Host: Guests (add, import, groups, plus-ones) (planned) (+5 more)

### Community 28 - "mongodb"
Cohesion: 0.07
Nodes (26): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, interval, retries, test, timeout, container_name (+18 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.39
Nodes (10): M03 Templates (MVP requirement), Planned Templates Module, PT-019 Admin: Templates (planned), PT-030 Admin: Templates management (planned), PT-052 Admin: New templates (graduation, Khmer New Year, memorial, anniversary) (planned), PT-053 Admin: New templates (birthday, house blessing, baby celebration, corporate event) (planned), PT-054 Admin: New templates (modern minimalist) (planned), PT-055 Admin: New templates (wedding, engagement, monk ordination, merit-making, general) (planned) (+2 more)

### Community 30 - "schemas/index.ts"
Cohesion: 0.21
Nodes (13): BilingualDescriptionFieldSchema, NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage (+5 more)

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
Cohesion: 0.08
Nodes (23): concurrency, cancel-in-progress, group, jobs, metadata, name, runs-on, steps (+15 more)

### Community 37 - "class-validator"
Cohesion: 0.17
Nodes (14): HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE (+6 more)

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
Cohesion: 0.15
Nodes (11): ROLES_KEY, UserRole, AuthenticatedUser, JwtAuthGuard, RolesGuard, InvitationOriginGuard, InvitationsService, input (+3 more)

### Community 43 - "AuthenticatedUser"
Cohesion: 0.18
Nodes (4): duplicate(), OrdersService, view(), PaymentStore

### Community 44 - "backend/package.json"
Cohesion: 0.11
Nodes (18): author, @electric-sql/pglite@^0.6.3, @nestjs/platform-express@^11.0.1, pg@^8.23.1, reflect-metadata@^0.2.2, description, jest@^30.0.0, typescript@^5.7.3 (+10 more)

### Community 46 - "HostCreateInvitationView.tsx"
Cohesion: 0.12
Nodes (33): CreateInvitationPage(), CreateFromTemplatePage(), Props, SelectedTemplate(), HostCreateInvitationView(), cancel(), goTo(), processInvitation() (+25 more)

### Community 47 - "qr-code.ts"
Cohesion: 0.05
Nodes (38): formatLongDate(), GuestInvitationView(), switchLocaleHref(), InvitationShareModalContent(), InvitationShareModalProps, downloadQrPng(), downloadQrSvg(), InvitationQrCode() (+30 more)

### Community 48 - "HostPurchases.tsx"
Cohesion: 0.08
Nodes (58): ReceiptPage(), CartDetails(), CartItem, InvitationCover(), OrderSummary(), HostPurchases(), add(), open() (+50 more)

### Community 49 - "getMessages"
Cohesion: 0.12
Nodes (19): metadata, CheckoutPage(), InvitationsPage(), OrdersPage(), generateMetadata(), RootLayout(), generateMetadata(), instant (+11 more)

### Community 50 - "HostInvitationsView.tsx"
Cohesion: 0.11
Nodes (25): HostDashboardPage(), useHostSession(), HostDashboardView(), RECENT_INVITATIONS, RecentInvitationSummary, draftRow(), getTodayIsoDate(), HostInvitationItem (+17 more)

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
Cohesion: 0.12
Nodes (23): InvitationCover(), ornaments, Corners(), Envelope(), LotusCover(), LotusEnvelope(), Props, Cover() (+15 more)

### Community 58 - "seed-admin.ts"
Cohesion: 0.20
Nodes (6): ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, nextConfig

### Community 61 - "invitations.module.ts"
Cohesion: 0.19
Nodes (5): InvitationDraftsService, Invitation, InvitationEvent, InvitationSchema, TemplatesModule

### Community 64 - "UpdateHostProfileDto"
Cohesion: 0.07
Nodes (4): UpdateHostProfileDto, UpdateNotificationPrefsDto, HostProfileController, UsersService

### Community 65 - "Invitation templates for admin, host and guest"
Cohesion: 0.20
Nodes (9): Admin workflow, API handoff for the pilot, Host and guest workflow, Integration sequence and evidence, Invitation templates for admin, host and guest, Proposed folders and responsibilities, Proposed JSON format, The first design to carry through the system (+1 more)

### Community 69 - "updates"
Cohesion: 0.11
Nodes (17): prefix, patterns, update-types, compatible-dependencies, day, interval, time, timezone (+9 more)

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "TemplatesDirectory.tsx"
Cohesion: 0.12
Nodes (21): metadata, TemplatesPage(), CatalogTemplate, field, previewUrl(), primary, TemplateForm(), submit() (+13 more)

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 74 - "orders.module.ts"
Cohesion: 0.21
Nodes (8): qrcode@^1.5.4, PaymentCode, PaymentMode, Order, OrderSchema, starterTemplates, Row, qrcode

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
Cohesion: 0.09
Nodes (7): CategoriesModule, FontsModule, HealthController, HealthModule, InvitationsModule, OrdersModule, UsersModule

### Community 80 - "HostFavoritesView.tsx"
Cohesion: 0.32
Nodes (5): HostFavoritesPage(), FavoriteCategory, FavoriteTemplateItem, HostFavoritesView(), INITIAL_FAVORITES

### Community 81 - "invite/[slug]/page.tsx"
Cohesion: 0.23
Nodes (11): generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitePageParams, PublicGuestInvitationPage(), DEFAULT_SAMPLE_SLUG, findSampleInvitation() (+3 more)

### Community 83 - "body"
Cohesion: 0.15
Nodes (12): description, label, options, body, attributes, id, type, validations (+4 more)

### Community 84 - "messages/index.ts"
Cohesion: 0.18
Nodes (10): Translate a page, Web localization, GlobalNotFound(), metadata, LocalizedNotFound(), InvitationNotFound(), isLocale(), en (+2 more)

### Community 85 - "body"
Cohesion: 0.15
Nodes (12): description, label, placeholder, body, attributes, id, type, validations (+4 more)

### Community 86 - "env"
Cohesion: 0.15
Nodes (13): CORS_ORIGINS, FONT_TEST_MONGODB_URI, GOOGLE_FONTS_API_KEY, JWT_SECRET, LOCALE_TEST_URL, MONGODB_URI, NODE_ENV, PAYMENT_DATABASE_URL (+5 more)

### Community 89 - "ci.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, runs-on, timeout-minutes, jobs, integration (+3 more)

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

### Community 101 - "PT-038 · Host cart and manual QR payment"
Cohesion: 0.33
Nodes (5): PT-038 · Host cart and manual QR payment, Reconciliation, REST API, Setup, Verification

### Community 102 - "contact_links"
Cohesion: 0.33
Nodes (5): blank_issues_enabled, contact_links, about, name, url

### Community 103 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Changes, Review checklist, Risks and rollout, Task and result, Validation and proof

### Community 104 - "env"
Cohesion: 0.33
Nodes (6): env, CI, NEXT_PUBLIC_ADMIN_URL, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WEB_URL, NEXT_TELEMETRY_DISABLED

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
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 750 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `M14 Admin pages (MVP requirement)`, `M11 Cart, payment and plans (MVP requirement)`, `Planned Invitations Module`, `dependencies`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **What connects `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `google-fonts.service.ts`, `class-validator`, `fonts.service.ts`, `orders.module.ts`, `backend/package.json`, `categories.service.ts`, `app.module.ts`, `auth.controller.ts`, `dependencies`, `invitations.module.ts`, `schemas/index.ts`, `fonts.service.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `localizePath()` connect `localizePath` to `HostCreateInvitationView.tsx`, `qr-code.ts`, `HostFavoritesView.tsx`, `invite/[slug]/page.tsx`, `HostInvitationsView.tsx`, `getMessages`, `web/src/lib/auth.ts`, `messages/index.ts`, `HostPurchases.tsx`, `catalog.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
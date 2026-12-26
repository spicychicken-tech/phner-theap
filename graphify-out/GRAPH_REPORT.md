# Graph Report - phner-theap  (2026-12-21)

## Corpus Check
- 295 files · ~221,151 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 2208 nodes · 5274 edges · 115 communities (88 shown, 27 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 117 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4b7ef471`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MVP Scope (draft)
- google-fonts.service.ts
- backend/package.json
- PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)
- Admin Package Dependencies
- Web Package Dependencies
- NestJS REST API
- Backend TypeScript Configuration
- orders.ts
- Admin TypeScript Configuration
- Web TypeScript Configuration
- Host and Guest ERD
- invite/[slug]/page.tsx
- Backend Package Scripts
- FontsService
- localizePath
- Backend Jest Configuration
- admin/src/lib/api-client.ts
- web/src/lib/auth.ts
- Nest CLI Configuration
- Frontend ESLint Configuration
- class-validator
- LotusEnvelope.tsx
- ref_react
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- app.module.ts
- mongodb
- M03 Templates (MVP requirement)
- categories.service.ts
- FontSelectionDto
- backend/eslint.config.mjs
- Roles
- admin-overview.ts
- auth.controller.ts
- HostProfileController
- schemas/index.ts
- AdminTemplatesController
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- @nestjs/common
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- InvitationEventDto
- main.ts
- Bakong
- UpdateCategoryDto
- mongoose
- OrdersService
- catalog.ts
- backend/package.json
- layout/index.ts
- lambda_function.py
- UpdateInvitationDto
- AuthController
- built-in-designs.test.mjs
- qr-code.ts
- seed-admin.ts
- CreateCategoryDto
- InvitationsController
- invitation.schema.ts
- TemplateDto
- Invitation templates for admin, host and guest
- QueryFontDto
- class-validator
- HostCreateInvitationView.tsx
- TypographyService
- admin/src/lib/auth.ts
- TemplatesDirectory.tsx
- @nestjs/mongoose
- ConfirmTransfer
- InvitationDraftsService
- PT-038 · Host cart and manual QR payment
- BakongKHQR
- PT-038 · Personal KHQR checkout
- createFunctionGrid
- khqrData
- config.ts
- HostFavoritesView.tsx
- AppearanceDto
- TemplatesDirectory
- HostCreateInvitationView.tsx
- env
- env
- HealthController
- ReorderCategoriesDto
- ci.yml
- CategoryFormModal.tsx
- AdminOverview.tsx
- invitation-drafts.service.ts
- with
- Animated invitation implementation plan
- Continuous integration (PT-003)
- steps
- quality
- UpdateCategoryStatusDto
- fonts.controller.ts
- QueryInvitationsDto
- InvitationEventForm.tsx
- app/layout.tsx
- Progress on 21 December 2026
- integration
- include
- UpdateHostProfileDto
- OrdersController
- overrides
- typescript@^5.7.3
- ANIMATION_REGISTRY.md
- ASSET_MANIFEST.md
- SECTION_REGISTRY.md
- TEMPLATE_SCHEMA.md
- TESTING.md

## God Nodes (most connected - your core abstractions)
1. `localizePath()` - 58 edges
2. `@nestjs/common` - 56 edges
3. `getMessages()` - 39 edges
4. `AuthenticatedUser` - 36 edges
5. `Locale` - 36 edges
6. `class-validator` - 34 edges
7. `@nestjs/mongoose` - 34 edges
8. `mongoose` - 32 edges
9. `Roles()` - 31 edges
10. `getRouteLocale()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Shared Frontend Package` --conceptually_related_to--> `BilingualTextDto`  [INFERRED]
  docs/PROJECT_STRUCTURE.md → backend/src/common/dto/bilingual-text.dto.ts
- `Shared MongoDB Database` --references--> `DatabaseModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/database/database.module.ts
- `NestJS REST API` --references--> `AppModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/app.module.ts
- `Shared Frontend Package` --references--> `ApiHealthResponse`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts
- `Shared Frontend Package` --references--> `BilingualText`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (115 total, 27 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.10
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.19
Nodes (9): FONT_SORTS, FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont (+1 more)

### Community 2 - "backend/package.json"
Cohesion: 0.07
Nodes (27): devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, @nestjs/schematics@^11.0.0, @nestjs/testing@^11.0.1, prettier@^3.4.2, source-map-support@^0.5.21 (+19 more)

### Community 3 - "PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)"
Cohesion: 0.39
Nodes (9): M02 Accounts (MVP requirement), Planned Auth Module, Planned Users Module, PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned), PT-017 Admin: Sign in (planned), PT-018 Admin: Hosts (planned), PT-020 Host: Profile and settings (planned), PT-023 Admin: Hosts management (planned) (+1 more)

### Community 4 - "Admin Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 5 - "Web Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 6 - "NestJS REST API"
Cohesion: 0.15
Nodes (21): Admin Next.js Frontend, Plum and Champagne UI System, Planned Full-Screen Editor, Engineering Architecture, Planned Favorites Module, Frontend and Backend Separation, Host and Guest Next.js Frontend, NestJS REST API (+13 more)

### Community 7 - "Backend TypeScript Configuration"
Cohesion: 0.08
Nodes (24): exclude, extends, compilerOptions, allowSyntheticDefaultImports, baseUrl, declaration, emitDecoratorMetadata, esModuleInterop (+16 more)

### Community 8 - "orders.ts"
Cohesion: 0.09
Nodes (57): CheckoutPage(), ReceiptPage(), InvitationsPage(), OrdersPage(), CartDetails(), CartItem, InvitationCover(), OrderSummary() (+49 more)

### Community 9 - "Admin TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Web TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Host and Guest ERD"
Cohesion: 0.17
Nodes (17): Host and Guest Database Design, Host and Guest Database Design Spreadsheet, PostgreSQL Design Notation, ceremony_types, email_logs, Host and Guest ERD, guest_groups, guest_messages (+9 more)

### Community 12 - "invite/[slug]/page.tsx"
Cohesion: 0.13
Nodes (23): generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitationContent(), InvitePageParams, PublicGuestInvitationPage(), formatLongDate() (+15 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.21
Nodes (7): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight()

### Community 15 - "localizePath"
Cohesion: 0.08
Nodes (40): HostDashboardPage(), HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut(), CreateInvitationLink(), HostSessionContext, HostSessionContextValue (+32 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.15
Nodes (23): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+15 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.06
Nodes (58): Translate a page, Web localization, ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit() (+50 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "class-validator"
Cohesion: 0.20
Nodes (6): BilingualTextDto, HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX

### Community 22 - "LotusEnvelope.tsx"
Cohesion: 0.27
Nodes (8): bundledMedia, resolveTemplateAsset(), Corners(), Envelope(), GuestOpening, LotusCover(), LotusEnvelope(), TemplateSection()

### Community 23 - "ref_react"
Cohesion: 0.11
Nodes (22): Page(), AnimatedCard(), CardProps, paletteFilters, DesignEditor(), DesignStudio(), confettiPop, dineWithUs (+14 more)

### Community 24 - "Planned Invitations Module"
Cohesion: 0.23
Nodes (19): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned), PT-024 Admin: Khmer content (planned) (+11 more)

### Community 25 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, @electric-sql/pglite@^0.6.3, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2 (+18 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.23
Nodes (20): M01 Two sites and one database (MVP requirement), M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), PT-001 Kick-off meeting (planned), PT-002 Project structure: main site, admin site, shared database code (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned) (+12 more)

### Community 27 - "app.module.ts"
Cohesion: 0.12
Nodes (12): AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, DatabaseModule, CategoriesModule, config, gateway (+4 more)

### Community 28 - "mongodb"
Cohesion: 0.07
Nodes (26): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, interval, retries, test, timeout, container_name (+18 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.39
Nodes (10): M03 Templates (MVP requirement), Planned Templates Module, PT-019 Admin: Templates (planned), PT-030 Admin: Templates management (planned), PT-052 Admin: New templates (graduation, Khmer New Year, memorial, anniversary) (planned), PT-053 Admin: New templates (birthday, house blessing, baby celebration, corporate event) (planned), PT-054 Admin: New templates (modern minimalist) (planned), PT-055 Admin: New templates (wedding, engagement, monk ordination, merit-making, general) (planned) (+2 more)

### Community 30 - "categories.service.ts"
Cohesion: 0.06
Nodes (12): CategoryDocument, DEFAULT_CATEGORIES, SeedCategoryInput, AdminCategoriesController, CategoriesController, buildIdOrSlugFilter(), CategoriesListResponse, CategoriesService (+4 more)

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "admin-overview.ts"
Cohesion: 0.30
Nodes (15): AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord(), asString() (+7 more)

### Community 35 - "auth.controller.ts"
Cohesion: 0.08
Nodes (12): AuthSessionResult, ForgotPasswordResult, ChangePasswordDto, ForgotPasswordDto, PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX (+4 more)

### Community 37 - "schemas/index.ts"
Cohesion: 0.11
Nodes (16): NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage, UserRole (+8 more)

### Community 38 - "AdminTemplatesController"
Cohesion: 0.10
Nodes (3): AdminTemplatesController, TemplatesController, TemplatesService

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

### Community 40 - "fonts.service.ts"
Cohesion: 0.14
Nodes (11): FontAssignmentDto, FONT_ROLES, FontAssignment, FontAssignmentSchema, FontRole, Font, FontDocument, FontSchema (+3 more)

### Community 41 - "M11 Cart, payment and plans (MVP requirement)"
Cohesion: 0.15
Nodes (19): M11 Cart, payment and plans (MVP requirement), M14 Admin pages (MVP requirement), Planned Categories Module, Planned Dashboard Module, Planned Event Types Module, Planned Orders Module, Planned Plans Module, Planned Template Styles Module (+11 more)

### Community 42 - "@nestjs/common"
Cohesion: 0.16
Nodes (7): ROLES_KEY, UserRole, JwtAuthGuard, RolesGuard, InvitationOriginGuard, OrderOriginGuard, @nestjs/core

### Community 43 - "PT-036 Guest: Open invitation by link or QR (real data) (planned)"
Cohesion: 0.22
Nodes (13): M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M10 Reminders and alert emails (MVP requirement), Planned Guests Module, Planned Wishes Module, PT-032 Host: Guests (add, import, groups, plus-ones) (planned), PT-036 Guest: Open invitation by link or QR (real data) (planned), PT-040 Host: Reminders and alert emails (RSVP replies, event tomorrow, thank-you, history) (planned) (+5 more)

### Community 44 - "InvitationEventDto"
Cohesion: 0.13
Nodes (3): ActivityDto, EventDetailsDto, InvitationEventDto

### Community 45 - "main.ts"
Cohesion: 0.15
Nodes (7): AppModule, AllExceptionsFilter, LoggingInterceptor, bootstrap(), InvitationsModule, TemplatesModule, @nestjs/common

### Community 48 - "mongoose"
Cohesion: 0.12
Nodes (13): bakong-khqr@^1.0.20, AuthModule, PaymentCode, PaymentMode, Order, OrderSchema, OrdersModule, starterTemplates (+5 more)

### Community 49 - "OrdersService"
Cohesion: 0.15
Nodes (4): duplicate(), OrdersService, view(), PaymentStore

### Community 50 - "catalog.ts"
Cohesion: 0.15
Nodes (10): ornaments, CatalogEntry, coverSamples, Design, designs, Frame, Layer, LotusDesign (+2 more)

### Community 51 - "backend/package.json"
Cohesion: 0.10
Nodes (20): author, description, jest@^30.0.0, @nestjs/cli@^11.0.0, ts-loader@^9.5.2, tsconfig-paths@^4.2.0, @types/jest@^30.0.0, @types/node@^24.0.0 (+12 more)

### Community 52 - "layout/index.ts"
Cohesion: 0.17
Nodes (20): AdminLocale, AdminLocaleContext, AdminLocaleContextValue, AdminLocaleProvider(), useAdminLocale(), ADMIN_NAV_ITEMS, AdminNavItem, resolveAdminHeaderTitle() (+12 more)

### Community 53 - "lambda_function.py"
Cohesion: 0.09
Nodes (17): 1. Our app and where Lambda fits, 2. Event inventory, 3. The first function we will build, 4. Event flow, 5. Test plan, 7. Who did what, 8. Questions, Assumptions and open questions (+9 more)

### Community 55 - "AuthController"
Cohesion: 0.07
Nodes (5): AuthController, AuthService, LoginDto, RegisterDto, scryptAsync

### Community 56 - "built-in-designs.test.mjs"
Cohesion: 0.22
Nodes (4): canvasSection(), openingStage(), localizedPages, fixtures

### Community 57 - "qr-code.ts"
Cohesion: 0.12
Nodes (21): downloadQrSvg(), InvitationQrCodeProps, BlockGroup, buildFinalBitStream(), computeFormatBits(), computePenalty(), encodeDataCodewords(), generateQrMatrix() (+13 more)

### Community 58 - "seed-admin.ts"
Cohesion: 0.19
Nodes (6): ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, nextConfig

### Community 61 - "invitation.schema.ts"
Cohesion: 0.31
Nodes (8): Activity, Appearance, AppearanceSchema, EventDetails, Invitation, InvitationEvent, InvitationSchema, PublishedInvitation

### Community 65 - "Invitation templates for admin, host and guest"
Cohesion: 0.22
Nodes (9): Admin workflow, API handoff for the pilot, Host and guest workflow, Integration sequence and evidence, Invitation templates for admin, host and guest, Proposed folders and responsibilities, Proposed JSON format, The first design to carry through the system (+1 more)

### Community 67 - "class-validator"
Cohesion: 0.17
Nodes (6): PaginationQueryDto, CategoryStatusFilter, sections, trimText(), class-transformer, class-validator

### Community 68 - "HostCreateInvitationView.tsx"
Cohesion: 0.22
Nodes (16): CreateFromTemplatePage(), Props, SelectedTemplate(), Stage, InvitationTemplateSelector(), SelectedTemplate(), DesignCard(), sampleCard() (+8 more)

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "TemplatesDirectory.tsx"
Cohesion: 0.17
Nodes (14): CatalogTemplate, field, previewUrl(), primary, TemplateForm(), submit(), t(), SAMPLE_CATEGORIES (+6 more)

### Community 72 - "@nestjs/mongoose"
Cohesion: 0.16
Nodes (15): BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, BilingualTextFieldSchema, Category, CategorySchema, runSeed(), seedTemplates() (+7 more)

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 75 - "PT-038 · Host cart and manual QR payment"
Cohesion: 0.33
Nodes (5): PT-038 · Host cart and manual QR payment, Reconciliation, REST API, Setup, Verification

### Community 76 - "BakongKHQR"
Cohesion: 0.25
Nodes (3): bakong-khqr, BakongKHQR, IndividualInfo

### Community 77 - "PT-038 · Personal KHQR checkout"
Cohesion: 0.25
Nodes (7): Checks, Configure live USD checkout, How confirmation works, Manual fallback, PT-038 · Personal KHQR checkout, Run a school demo, Test a real USD 0.10 transfer in development

### Community 78 - "createFunctionGrid"
Cohesion: 0.67
Nodes (4): computeVersionBits(), createFunctionGrid(), drawFinder(), setFunc()

### Community 80 - "config.ts"
Cohesion: 0.11
Nodes (30): nextConfig, GlobalNotFound(), metadata, generateMetadata(), RootLayout(), LocalizedNotFound(), generateMetadata(), instant (+22 more)

### Community 81 - "HostFavoritesView.tsx"
Cohesion: 0.32
Nodes (5): HostFavoritesPage(), FavoriteCategory, FavoriteTemplateItem, HostFavoritesView(), INITIAL_FAVORITES

### Community 83 - "TemplatesDirectory"
Cohesion: 0.29
Nodes (7): metadata, TemplatesPage(), TemplatesDirectory(), installBuiltIns(), remove(), statusName(), t()

### Community 84 - "HostCreateInvitationView.tsx"
Cohesion: 0.08
Nodes (48): CreateInvitationPage(), useHostSession(), HostCreateInvitationView(), cancel(), goTo(), processInvitation(), resetForm(), submit() (+40 more)

### Community 85 - "env"
Cohesion: 0.33
Nodes (6): env, CI, NEXT_PUBLIC_ADMIN_URL, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WEB_URL, NEXT_TELEMETRY_DISABLED

### Community 86 - "env"
Cohesion: 0.14
Nodes (14): CORS_ORIGINS, FONT_TEST_MONGODB_URI, GOOGLE_FONTS_API_KEY, JWT_SECRET, LOCALE_TEST_URL, MONGODB_URI, NODE_ENV, PAYMENT_DATABASE_URL (+6 more)

### Community 87 - "HealthController"
Cohesion: 0.10
Nodes (9): FontsModule, HealthController, HealthModule, khmer, roboto, Backend Health Endpoint, @nestjs/testing, @nestjs/throttler (+1 more)

### Community 89 - "ci.yml"
Cohesion: 0.18
Nodes (10): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+2 more)

### Community 90 - "CategoryFormModal.tsx"
Cohesion: 0.35
Nodes (10): CategoryFormModal(), handleNameEnChange(), handleSubmit(), CategoryFormModalProps, FieldErrors, inputClassName(), toSlug(), validateEnglishText() (+2 more)

### Community 91 - "AdminOverview.tsx"
Cohesion: 0.19
Nodes (14): AdminOverviewPage(), AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard() (+6 more)

### Community 92 - "invitation-drafts.service.ts"
Cohesion: 0.13
Nodes (9): setup(), CreateInvitationDto, ACTIVE_INVITATION_STATUSES, eventFields, guestFields, InvitationSummaryDoc, makeSubject(), InvitationsService (+1 more)

### Community 93 - "with"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, if-no-files-found, name, node-version-file, path, persist-credentials (+1 more)

### Community 94 - "Animated invitation implementation plan"
Cohesion: 0.40
Nodes (5): Animated invitation implementation plan, Data contract and migration, Decisions requiring coordination, Implementation checklist and review order, Repository investigation

### Community 95 - "Continuous integration (PT-003)"
Cohesion: 0.50
Nodes (3): Checks, Continuous integration (PT-003), Removing the previous automation on GitHub

### Community 96 - "steps"
Cohesion: 0.36
Nodes (8): steps, steps, if, name, run, shell, uses, working-directory

### Community 97 - "quality"
Cohesion: 0.29
Nodes (7): run, quality, defaults, name, runs-on, timeout-minutes, working-directory

### Community 99 - "fonts.controller.ts"
Cohesion: 0.10
Nodes (5): CreateFontDto, UpdateFontAssignmentsDto, UpdateFontStatusDto, FontAdminGuard, verifyToken()

### Community 101 - "InvitationEventForm.tsx"
Cohesion: 0.20
Nodes (17): EventField, eventFields, EventFields(), InvitationReview(), locationFields, readDefaultValue(), SectionHeading(), sections (+9 more)

### Community 103 - "Progress on 21 December 2026"
Cohesion: 0.05
Nodes (34): Code-defined designs, Programme and venue data, Publication and guest access, Rendering and publication boundaries, Current boundaries, Editing and managing built-in invitations, Guest page sections, Host workflow (+26 more)

### Community 104 - "integration"
Cohesion: 0.50
Nodes (4): name, runs-on, timeout-minutes, integration

### Community 105 - "include"
Cohesion: 0.33
Nodes (6): app, directory, include, strategy, fail-fast, matrix

### Community 107 - "OrdersController"
Cohesion: 0.20
Nodes (3): CurrentUser, AuthenticatedUser, OrdersController

### Community 108 - "overrides"
Cohesion: 0.67
Nodes (3): axios, overrides, bakong-khqr

### Community 114 - "ASSET_MANIFEST.md"
Cohesion: 0.50
Nodes (3): Bundled invitation assets, Original built-in artwork, Production briefs for the first 80 missing assets

## Knowledge Gaps
- **10 isolated node(s):** `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 764 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)`, `M11 Cart, payment and plans (MVP requirement)`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `main.ts`, `HealthController`, `Planned Invitations Module`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.10333333333333333 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `main.ts` to `google-fonts.service.ts`, `auth.controller.ts`, `fonts.controller.ts`, `schemas/index.ts`, `@nestjs/mongoose`, `fonts.service.ts`, `@nestjs/common`, `FontsService`, `mongoose`, `backend/package.json`, `HealthController`, `dependencies`, `seed-admin.ts`, `app.module.ts`, `invitation-drafts.service.ts`, `categories.service.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/mongoose` connect `@nestjs/mongoose` to `auth.controller.ts`, `schemas/index.ts`, `fonts.service.ts`, `main.ts`, `FontsService`, `mongoose`, `backend/package.json`, `HealthController`, `dependencies`, `seed-admin.ts`, `invitation-drafts.service.ts`, `invitation.schema.ts`, `categories.service.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
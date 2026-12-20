# Graph Report - phner-theap  (2026-12-20)

## Corpus Check
- 252 files · ~203,147 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 1967 nodes · 4564 edges · 106 communities (77 shown, 29 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 108 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c54bacda`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MVP Scope (draft)
- google-fonts.service.ts
- backend/package.json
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
- TokenService
- bakong.spec.ts
- TemplatesService
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- mongodb
- M03 Templates (MVP requirement)
- CategoriesService
- FontSelectionDto
- backend/eslint.config.mjs
- Roles
- admin-overview.ts
- class-validator
- schemas/index.ts
- class-validator
- fonts.controller.ts
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- @nestjs/common
- AuthenticatedUser
- orders.ts
- VerifyResetCodeDto
- HostCreateInvitationView.tsx
- UpdateCategoryDto
- HostPurchases.tsx
- km.ts
- CreateInvitationDto
- InvitationsController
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
- Invitation templates for admin, host and guest
- main.ts
- QueryCategoriesDto
- RegisterDto
- AdminTemplatesController
- admin/src/lib/auth.ts
- TemplatesDirectory.tsx
- GuestInvitationView.tsx
- ConfirmTransfer
- orders.module.ts
- InvitationEventDto
- BakongKHQR
- PT-038 · Personal KHQR checkout
- app.module.ts
- khqrData
- ref_next
- getMessages
- TemplateDto
- QueryFontDto
- CategoriesController
- env
- env
- app/layout.tsx
- ci.yml
- CategoryFormModal.tsx
- AdminOverview.tsx
- Bakong
- with
- ResetPasswordDto
- Continuous integration (PT-003)
- steps
- quality
- LoginDto
- PT-038 · Host cart and manual QR payment
- integration
- include
- categories.controller.ts
- overrides
- @types/express@^5.0.0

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

## Communities (106 total, 29 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.20
Nodes (9): FONT_SORTS, FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont (+1 more)

### Community 2 - "backend/package.json"
Cohesion: 0.06
Nodes (47): author, description, devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, jest@^30.0.0, @nestjs/cli@^11.0.0 (+39 more)

### Community 3 - "M14 Admin pages (MVP requirement)"
Cohesion: 0.39
Nodes (9): M02 Accounts (MVP requirement), Planned Auth Module, Planned Users Module, PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned), PT-017 Admin: Sign in (planned), PT-018 Admin: Hosts (planned), PT-020 Host: Profile and settings (planned), PT-023 Admin: Hosts management (planned) (+1 more)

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
Cohesion: 0.11
Nodes (16): BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument, CategorySchema, DEFAULT_CATEGORIES (+8 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.14
Nodes (8): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight(), TypographyService

### Community 15 - "localizePath"
Cohesion: 0.09
Nodes (36): nextConfig, HostDashboardPage(), HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut(), CreateInvitationLink(), HostSessionContext (+28 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.15
Nodes (24): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+16 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.06
Nodes (55): ForgotPasswordPage(), handleSubmit(), LoginForm(), handleSubmit(), validate(), LoginPage(), RegisterForm(), handleSubmit() (+47 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "TokenService"
Cohesion: 0.13
Nodes (5): AUTH_COOKIE_NAME, base64UrlDecode(), base64UrlEncode(), JwtPayload, TokenService

### Community 22 - "bakong.spec.ts"
Cohesion: 0.24
Nodes (8): AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, config, gateway, hash, transfer

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (20): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned), PT-024 Admin: Khmer content (planned) (+12 more)

### Community 25 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, bakong-khqr@^1.0.20, class-transformer@^0.5.1, class-validator@^0.14.1, @electric-sql/pglite@^0.6.3, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1 (+20 more)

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

### Community 31 - "FontSelectionDto"
Cohesion: 0.09
Nodes (3): CreateFontDto, FontSelectionDto, UpdateFontDto

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 33 - "Roles"
Cohesion: 0.15
Nodes (3): Roles(), BrowseFontsDto, FontsController

### Community 34 - "admin-overview.ts"
Cohesion: 0.24
Nodes (17): AdminOverviewPage(), AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord() (+9 more)

### Community 35 - "class-validator"
Cohesion: 0.10
Nodes (11): BilingualTextDto, HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, PaginationQueryDto, CategoryStatusFilter (+3 more)

### Community 36 - "schemas/index.ts"
Cohesion: 0.11
Nodes (13): NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage, UserRole (+5 more)

### Community 37 - "class-validator"
Cohesion: 0.18
Nodes (9): AuthSessionResult, ForgotPasswordResult, PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX, MailService, @nestjs/config (+1 more)

### Community 38 - "fonts.controller.ts"
Cohesion: 0.13
Nodes (4): UpdateFontAssignmentsDto, UpdateFontStatusDto, FontAdminGuard, verifyToken()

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
Cohesion: 0.18
Nodes (9): ROLES_KEY, UserRole, AuthenticatedUser, JwtAuthGuard, RolesGuard, InvitationOriginGuard, OrderOriginGuard, @nestjs/common (+1 more)

### Community 43 - "AuthenticatedUser"
Cohesion: 0.18
Nodes (4): duplicate(), OrdersService, view(), PaymentStore

### Community 44 - "orders.ts"
Cohesion: 0.17
Nodes (29): HostPurchases(), add(), open(), remove(), update(), Payment(), purchasePath(), TemplateCover() (+21 more)

### Community 46 - "HostCreateInvitationView.tsx"
Cohesion: 0.07
Nodes (52): CreateInvitationPage(), CreateFromTemplatePage(), Props, SelectedTemplate(), useHostSession(), HostCreateInvitationView(), cancel(), goTo() (+44 more)

### Community 48 - "HostPurchases.tsx"
Cohesion: 0.17
Nodes (23): ReceiptPage(), CartDetails(), CartItem, InvitationCover(), OrderSummary(), action, card, OrderRow() (+15 more)

### Community 49 - "km.ts"
Cohesion: 0.38
Nodes (4): Translate a page, Web localization, en, km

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
Nodes (23): InvitationCover(), ornaments, Corners(), Envelope(), LotusCover(), LotusEnvelope(), Gallery(), Props (+15 more)

### Community 57 - "qr-code.ts"
Cohesion: 0.08
Nodes (27): downloadQrSvg(), InvitationQrCodeProps, BlockGroup, buildFinalBitStream(), computeFormatBits(), computePenalty(), computeVersionBits(), createFunctionGrid() (+19 more)

### Community 58 - "seed-admin.ts"
Cohesion: 0.15
Nodes (7): DatabaseModule, ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, nextConfig

### Community 59 - "CreateCategoryDto"
Cohesion: 0.14
Nodes (3): slugifyCategoryName(), BilingualDescriptionDto, CreateCategoryDto

### Community 61 - "invitations.module.ts"
Cohesion: 0.15
Nodes (9): InvitationDraftsService, Invitation, InvitationEvent, InvitationSchema, InvitationsModule, InvitationsService, input, mongoose (+1 more)

### Community 65 - "Invitation templates for admin, host and guest"
Cohesion: 0.20
Nodes (9): Admin workflow, API handoff for the pilot, Host and guest workflow, Integration sequence and evidence, Invitation templates for admin, host and guest, Proposed folders and responsibilities, Proposed JSON format, The first design to carry through the system (+1 more)

### Community 66 - "main.ts"
Cohesion: 0.24
Nodes (4): AppModule, AllExceptionsFilter, LoggingInterceptor, bootstrap()

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "TemplatesDirectory.tsx"
Cohesion: 0.12
Nodes (21): metadata, TemplatesPage(), CatalogTemplate, field, previewUrl(), primary, TemplateForm(), submit() (+13 more)

### Community 72 - "GuestInvitationView.tsx"
Cohesion: 0.35
Nodes (8): formatLongDate(), GuestInvitationView(), InvitationShareModal(), InvitationShareModalContent(), downloadQrPng(), InvitationQrCode(), CambodiaFlagIcon(), UkFlagIcon()

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 74 - "orders.module.ts"
Cohesion: 0.26
Nodes (6): PaymentCode, PaymentMode, Order, OrderSchema, starterTemplates, Row

### Community 76 - "BakongKHQR"
Cohesion: 0.25
Nodes (3): bakong-khqr, BakongKHQR, IndividualInfo

### Community 77 - "PT-038 · Personal KHQR checkout"
Cohesion: 0.25
Nodes (7): Checks, Configure live USD checkout, How confirmation works, Manual fallback, PT-038 · Personal KHQR checkout, Run a school demo, Test a real USD 0.10 transfer in development

### Community 78 - "app.module.ts"
Cohesion: 0.07
Nodes (13): AuthModule, FontsModule, HealthController, HealthModule, OrdersModule, UsersModule, khmer, roboto (+5 more)

### Community 80 - "ref_next"
Cohesion: 0.12
Nodes (16): GlobalNotFound(), metadata, BiMsg, LoginErrors, BiMsg, RegisterErrors, HostFavoritesPage(), LocalizedNotFound() (+8 more)

### Community 81 - "getMessages"
Cohesion: 0.10
Nodes (31): CheckoutPage(), InvitationsPage(), OrdersPage(), generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitePageParams (+23 more)

### Community 85 - "env"
Cohesion: 0.33
Nodes (6): env, CI, NEXT_PUBLIC_ADMIN_URL, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WEB_URL, NEXT_TELEMETRY_DISABLED

### Community 86 - "env"
Cohesion: 0.14
Nodes (14): CORS_ORIGINS, FONT_TEST_MONGODB_URI, GOOGLE_FONTS_API_KEY, JWT_SECRET, LOCALE_TEST_URL, MONGODB_URI, NODE_ENV, PAYMENT_DATABASE_URL (+6 more)

### Community 89 - "ci.yml"
Cohesion: 0.18
Nodes (10): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+2 more)

### Community 90 - "CategoryFormModal.tsx"
Cohesion: 0.35
Nodes (10): CategoryFormModal(), handleNameEnChange(), handleSubmit(), CategoryFormModalProps, FieldErrors, inputClassName(), toSlug(), validateEnglishText() (+2 more)

### Community 91 - "AdminOverview.tsx"
Cohesion: 0.29
Nodes (10): AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard(), metricDefinitions (+2 more)

### Community 93 - "with"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, if-no-files-found, name, node-version-file, path, persist-credentials (+1 more)

### Community 95 - "Continuous integration (PT-003)"
Cohesion: 0.50
Nodes (3): Checks, Continuous integration (PT-003), Removing the previous automation on GitHub

### Community 96 - "steps"
Cohesion: 0.36
Nodes (8): steps, steps, if, name, run, shell, uses, working-directory

### Community 97 - "quality"
Cohesion: 0.29
Nodes (7): run, quality, defaults, name, runs-on, timeout-minutes, working-directory

### Community 101 - "PT-038 · Host cart and manual QR payment"
Cohesion: 0.33
Nodes (5): PT-038 · Host cart and manual QR payment, Reconciliation, REST API, Setup, Verification

### Community 104 - "integration"
Cohesion: 0.50
Nodes (4): name, runs-on, timeout-minutes, integration

### Community 105 - "include"
Cohesion: 0.33
Nodes (6): app, directory, include, strategy, fail-fast, matrix

### Community 110 - "overrides"
Cohesion: 0.67
Nodes (3): axios, overrides, bakong-khqr

## Knowledge Gaps
- **10 isolated node(s):** `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 673 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `main.ts`, `M14 Admin pages (MVP requirement)`, `M11 Cart, payment and plans (MVP requirement)`, `Planned Invitations Module`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **What connects `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `google-fonts.service.ts`, `backend/package.json`, `main.ts`, `schemas/index.ts`, `class-validator`, `fonts.controller.ts`, `fonts.service.ts`, `orders.module.ts`, `categories.controller.ts`, `categories.service.ts`, `app.module.ts`, `FontsService`, `TokenService`, `dependencies`, `seed-admin.ts`, `invitations.module.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05851063829787234 - nodes in this community are weakly interconnected._
- **Why does `Roles()` connect `Roles` to `UpdateHostProfileDto`, `.adminCheck`, `class-validator`, `fonts.controller.ts`, `AdminTemplatesController`, `AdminCategoriesController`, `NestJS REST API`, `@nestjs/common`, `categories.controller.ts`, `InvitationsController`, `AuthenticatedUser`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
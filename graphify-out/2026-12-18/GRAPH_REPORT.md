# Graph Report - phner-theap  (2026-12-18)

## Corpus Check
- 240 files · ~198,347 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 1816 nodes · 4260 edges · 88 communities (62 shown, 26 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 100 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b22bd717`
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
- auth.service.ts
- bakong.spec.ts
- main.ts
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- mongodb
- M03 Templates (MVP requirement)
- schemas/index.ts
- fonts.controller.ts
- backend/eslint.config.mjs
- Roles
- AdminOverview.tsx
- update-font-assignments.dto.ts
- UpdateCategoryDto
- query-categories.dto.ts
- FontAdminGuard
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- @nestjs/common
- AuthenticatedUser
- categories.controller.ts
- class-validator
- HostCreateInvitationView.tsx
- qr-code.ts
- HostPurchases.tsx
- getMessages
- HostInvitationsView.tsx
- CreateInvitationDto
- layout/index.ts
- lambda_function.py
- @nestjs/mongoose
- AuthController
- catalog.ts
- create-category.dto.ts
- seed-admin.ts
- CreateCategoryDto
- AuthenticatedUser
- admin-overview.ts
- UpdateHostProfileDto
- Invitation templates for admin, host and guest
- TypographyService
- QueryCategoriesDto
- RegisterDto
- QueryFontDto
- admin/src/lib/auth.ts
- CategoryFormModal.tsx
- InvitationEventDto
- ConfirmTransfer
- ResetPasswordDto
- SiteHeader.tsx
- BakongKHQR
- PT-038 · Personal KHQR checkout
- DatabaseModule
- khqrData
- HostFavoritesView.tsx
- CategoriesService
- ChangePasswordDto
- CategoriesController
- km.ts
- ForgotPasswordDto
- app/layout.tsx
- config.ts

## God Nodes (most connected - your core abstractions)
1. `localizePath()` - 52 edges
2. `@nestjs/common` - 51 edges
3. `getMessages()` - 34 edges
4. `AuthenticatedUser` - 32 edges
5. `@nestjs/mongoose` - 30 edges
6. `Roles()` - 29 edges
7. `getRouteLocale()` - 29 edges
8. `class-validator` - 28 edges
9. `NestJS REST API` - 27 edges
10. `mongoose` - 26 edges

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

## Communities (88 total, 26 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.20
Nodes (9): FONT_SORTS, FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont (+1 more)

### Community 2 - "backend/package.json"
Cohesion: 0.05
Nodes (52): author, axios, description, devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, jest@^30.0.0 (+44 more)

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
Cohesion: 0.16
Nodes (12): BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, BilingualTextFieldSchema, Category, CategorySchema, DEFAULT_CATEGORIES, SeedCategoryInput (+4 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.20
Nodes (7): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight()

### Community 15 - "localizePath"
Cohesion: 0.12
Nodes (23): HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut(), palette, PublicLayout(), Page(), HostSessionProvider() (+15 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.12
Nodes (28): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+20 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.06
Nodes (62): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit(), validate(), LoginPage() (+54 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "auth.service.ts"
Cohesion: 0.07
Nodes (7): AuthService, LoginDto, VerifyResetCodeDto, base64UrlDecode(), base64UrlEncode(), scryptAsync, TokenService

### Community 22 - "bakong.spec.ts"
Cohesion: 0.19
Nodes (10): bakong-khqr@^1.0.20, AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, config, gateway, hash (+2 more)

### Community 23 - "main.ts"
Cohesion: 0.24
Nodes (4): AppModule, AllExceptionsFilter, LoggingInterceptor, bootstrap()

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (21): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned), PT-024 Admin: Khmer content (planned) (+13 more)

### Community 25 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, @electric-sql/pglite@^0.6.3, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2 (+18 more)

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
Cohesion: 0.16
Nodes (16): NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage, UserRole (+8 more)

### Community 31 - "fonts.controller.ts"
Cohesion: 0.09
Nodes (4): CreateFontDto, FontSelectionDto, UpdateFontDto, UpdateFontStatusDto

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "AdminOverview.tsx"
Cohesion: 0.17
Nodes (15): AdminOverviewPage(), AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard() (+7 more)

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

### Community 40 - "fonts.service.ts"
Cohesion: 0.14
Nodes (11): FontAssignmentDto, FONT_ROLES, FontAssignment, FontAssignmentSchema, FontRole, Font, FontDocument, FontSchema (+3 more)

### Community 41 - "M11 Cart, payment and plans (MVP requirement)"
Cohesion: 0.24
Nodes (10): M11 Cart, payment and plans (MVP requirement), Planned Dashboard Module, Planned Orders Module, Planned Plans Module, PT-038 Host: Cart and payment (planned), PT-044 Admin: Orders and payments (planned), PT-047 Admin: Plans (free, subscription, one-time) (planned), PT-048 Host: Dashboard (real data) (planned) (+2 more)

### Community 42 - "@nestjs/common"
Cohesion: 0.16
Nodes (8): ROLES_KEY, UserRole, JwtAuthGuard, RolesGuard, InvitationOriginGuard, OrderOriginGuard, @nestjs/common, @nestjs/core

### Community 43 - "AuthenticatedUser"
Cohesion: 0.06
Nodes (12): Bakong, Order, OrdersController, duplicate(), OrdersService, view(), PaymentStore, PT-038 · Host cart and manual QR payment (+4 more)

### Community 45 - "class-validator"
Cohesion: 0.22
Nodes (8): PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX, trimText(), class-transformer, class-validator, @nestjs/swagger

### Community 46 - "HostCreateInvitationView.tsx"
Cohesion: 0.12
Nodes (33): CreateInvitationPage(), CreateFromTemplatePage(), Props, SelectedTemplate(), HostCreateInvitationView(), cancel(), goTo(), processInvitation() (+25 more)

### Community 47 - "qr-code.ts"
Cohesion: 0.07
Nodes (23): BlockGroup, buildFinalBitStream(), computeFormatBits(), computePenalty(), computeVersionBits(), createFunctionGrid(), drawFinder(), setFunc() (+15 more)

### Community 48 - "HostPurchases.tsx"
Cohesion: 0.09
Nodes (53): ReceiptPage(), CartDetails(), CartItem, InvitationCover(), OrderSummary(), CheckoutView(), HostPurchases(), add() (+45 more)

### Community 49 - "getMessages"
Cohesion: 0.11
Nodes (25): CheckoutPage(), InvitationsPage(), OrdersPage(), generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitePageParams (+17 more)

### Community 50 - "HostInvitationsView.tsx"
Cohesion: 0.11
Nodes (26): HostDashboardPage(), CreateInvitationLink(), useHostSession(), HostDashboardView(), RECENT_INVITATIONS, RecentInvitationSummary, draftRow(), getTodayIsoDate() (+18 more)

### Community 51 - "CreateInvitationDto"
Cohesion: 0.10
Nodes (3): CreateInvitationDto, InvitationDraftsService, InvitationsController

### Community 52 - "layout/index.ts"
Cohesion: 0.17
Nodes (20): AdminLocale, AdminLocaleContext, AdminLocaleContextValue, AdminLocaleProvider(), useAdminLocale(), ADMIN_NAV_ITEMS, AdminNavItem, resolveAdminHeaderTitle() (+12 more)

### Community 53 - "lambda_function.py"
Cohesion: 0.09
Nodes (17): 1. Our app and where Lambda fits, 2. Event inventory, 3. The first function we will build, 4. Event flow, 5. Test plan, 7. Who did what, 8. Questions, Assumptions and open questions (+9 more)

### Community 54 - "@nestjs/mongoose"
Cohesion: 0.06
Nodes (27): AuthModule, FontsModule, HealthController, HealthModule, Invitation, InvitationEvent, InvitationSchema, InvitationsModule (+19 more)

### Community 56 - "catalog.ts"
Cohesion: 0.15
Nodes (17): InvitationCover(), ornaments, Corners(), Envelope(), LotusCover(), LotusPreview(), TemplateSection(), CatalogEntry (+9 more)

### Community 57 - "create-category.dto.ts"
Cohesion: 0.20
Nodes (6): BilingualTextDto, HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX

### Community 58 - "seed-admin.ts"
Cohesion: 0.20
Nodes (6): ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, nextConfig

### Community 60 - "AuthenticatedUser"
Cohesion: 0.11
Nodes (5): CurrentUser, AuthenticatedUser, HostProfileController, UsersModule, UsersService

### Community 61 - "admin-overview.ts"
Cohesion: 0.34
Nodes (14): AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord(), asString() (+6 more)

### Community 65 - "Invitation templates for admin, host and guest"
Cohesion: 0.20
Nodes (9): Admin workflow, API handoff for the pilot, Host and guest workflow, Integration sequence and evidence, Invitation templates for admin, host and guest, Proposed folders and responsibilities, Proposed JSON format, The first design to carry through the system (+1 more)

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "CategoryFormModal.tsx"
Cohesion: 0.32
Nodes (11): CategoryFormModal(), handleNameEnChange(), handleSubmit(), CategoryFormModalProps, FieldErrors, inputClassName(), toSlug(), validateEnglishText() (+3 more)

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 75 - "SiteHeader.tsx"
Cohesion: 0.21
Nodes (14): formatLongDate(), GuestInvitationView(), InvitationShareModal(), InvitationShareModalContent(), InvitationShareModalProps, navigation, downloadQrPng(), downloadQrSvg() (+6 more)

### Community 76 - "BakongKHQR"
Cohesion: 0.25
Nodes (3): bakong-khqr, BakongKHQR, IndividualInfo

### Community 77 - "PT-038 · Personal KHQR checkout"
Cohesion: 0.25
Nodes (7): Checks, Configure live USD checkout, How confirmation works, Manual fallback, PT-038 · Personal KHQR checkout, Run a school demo, Test a real USD 0.10 transfer in development

### Community 80 - "HostFavoritesView.tsx"
Cohesion: 0.21
Nodes (8): HostFavoritesPage(), HostSessionContext, HostSessionContextValue, FavoriteCategory, FavoriteTemplateItem, HostFavoritesView(), INITIAL_FAVORITES, AuthUser

### Community 84 - "km.ts"
Cohesion: 0.36
Nodes (5): Translate a page, Web localization, en, messages, km

### Community 87 - "config.ts"
Cohesion: 0.25
Nodes (9): nextConfig, GlobalNotFound(), metadata, LocalizedNotFound(), InvitationNotFound(), defaultLocale, isLocale(), languageNames (+1 more)

## Knowledge Gaps
- **10 isolated node(s):** `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 610 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `M14 Admin pages (MVP requirement)`, `M11 Cart, payment and plans (MVP requirement)`, `main.ts`, `Planned Invitations Module`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `google-fonts.service.ts`, `backend/package.json`, `fonts.service.ts`, `categories.controller.ts`, `categories.service.ts`, `@nestjs/mongoose`, `main.ts`, `dependencies`, `AuthenticatedUser`, `schemas/index.ts`, `fonts.controller.ts`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05224963715529753 - nodes in this community are weakly interconnected._
- **Why does `localizePath()` connect `localizePath` to `SiteHeader.tsx`, `HostCreateInvitationView.tsx`, `HostFavoritesView.tsx`, `getMessages`, `HostInvitationsView.tsx`, `web/src/lib/auth.ts`, `HostPurchases.tsx`, `config.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
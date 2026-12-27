# Graph Report - phner-theap  (2026-12-27)

## Corpus Check
- 334 files · ~268,274 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 2591 nodes · 6379 edges · 120 communities (95 shown, 25 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 135 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `34c2abdc`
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
- GuestInvitationView.tsx
- Backend Package Scripts
- FontsService
- localizePath
- Backend Jest Configuration
- admin/src/lib/api-client.ts
- web/src/lib/auth.ts
- Nest CLI Configuration
- Frontend ESLint Configuration
- class-validator
- GuestInvitationView.tsx
- InvitationEventForm.tsx
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- AuthenticatedUser
- mongodb
- M03 Templates (MVP requirement)
- AdminCategoriesController
- main.ts
- backend/eslint.config.mjs
- Roles
- admin-overview.ts
- @nestjs/swagger
- schemas/index.ts
- app.module.ts
- AdminTemplatesController
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- @nestjs/common
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- InvitationEventDto
- PreviewAuditDto
- apiFetch
- UpdateCategoryDto
- TemplatesDirectory
- OrdersService
- config.ts
- CreateGuestDto
- layout/index.ts
- lambda_function.py
- UpdateInvitationDto
- AuthController
- TextPanel.tsx
- qr-code.ts
- seed-admin.ts
- CreateCategoryDto
- InvitationsController
- ref_node_assert
- TemplateDto
- Invitation templates for admin, host and guest
- card-design.ts
- catalog.ts
- HostCreateInvitationView
- TypographyService
- admin/src/lib/auth.ts
- TemplateForm.tsx
- invitation-drafts.service.ts
- ConfirmTransfer
- DevicePreview.tsx
- GuestsController
- BakongKHQR
- PT-038 · Personal KHQR checkout
- mongoose
- khqrData
- km.ts
- FontAdminGuard
- AppearanceDto
- guests.service.ts
- HostInvitationsView.tsx
- env
- env
- HealthController
- QueryInvitationsDto
- ci.yml
- CategoryFormModal.tsx
- AdminOverview.tsx
- InvitationDraftsService
- with
- overrides
- Continuous integration (PT-003)
- steps
- quality
- register.dto.ts
- fonts.service.ts
- guest-import.ts
- GuestsService
- app/layout.tsx
- Progress on 21 December 2026
- integration
- include
- UpdateHostProfileDto
- TemplateEditor
- Proposal and Architecture Design
- TemplateEditor.tsx
- editor.ts
- RegisterDto
- ANIMATION_REGISTRY.md
- ASSET_MANIFEST.md
- SECTION_REGISTRY.md
- QueryCategoriesDto
- TEMPLATE_SCHEMA.md
- buildStarterTemplateDesign
- TESTING.md
- Template design and host copies

## God Nodes (most connected - your core abstractions)
1. `localizePath()` - 64 edges
2. `@nestjs/common` - 63 edges
3. `AuthenticatedUser` - 48 edges
4. `Locale` - 45 edges
5. `getMessages()` - 41 edges
6. `CurrentUser` - 40 edges
7. `mongoose` - 39 edges
8. `@nestjs/mongoose` - 39 edges
9. `apiFetch()` - 38 edges
10. `class-validator` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Shared Frontend Package` --conceptually_related_to--> `BilingualTextDto`  [INFERRED]
  docs/PROJECT_STRUCTURE.md → backend/src/common/dto/bilingual-text.dto.ts
- `Shared MongoDB Database` --references--> `DatabaseModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/database/database.module.ts
- `Backend Health Endpoint` --references--> `HealthController`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/modules/health/health.controller.ts
- `Shared Frontend Package` --references--> `ApiHealthResponse`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts
- `Shared Frontend Package` --references--> `BilingualText`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (120 total, 25 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.08
Nodes (17): AI Engineering Instructions, Animated invitation implementation plan, Data contract and migration, Decisions requiring coordination, Implementation checklist and review order, Repository investigation, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement) (+9 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.22
Nodes (8): FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont, GoogleFontsResponse

### Community 2 - "backend/package.json"
Cohesion: 0.06
Nodes (49): author, description, devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, jest@^30.0.0, @nestjs/cli@^11.0.0 (+41 more)

### Community 3 - "PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)"
Cohesion: 0.30
Nodes (12): M02 Accounts (MVP requirement), M14 Admin pages (MVP requirement), Planned Auth Module, Planned Users Module, PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned), PT-017 Admin: Sign in (planned), PT-018 Admin: Hosts (planned), PT-020 Host: Profile and settings (planned) (+4 more)

### Community 4 - "Admin Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 5 - "Web Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 6 - "NestJS REST API"
Cohesion: 0.16
Nodes (21): Admin Next.js Frontend, Plum and Champagne UI System, Planned Full-Screen Editor, Engineering Architecture, Planned Event Types Module, Frontend and Backend Separation, Backend Health Endpoint, Host and Guest Next.js Frontend (+13 more)

### Community 7 - "Backend TypeScript Configuration"
Cohesion: 0.08
Nodes (24): exclude, extends, compilerOptions, allowSyntheticDefaultImports, baseUrl, declaration, emitDecoratorMetadata, esModuleInterop (+16 more)

### Community 8 - "orders.ts"
Cohesion: 0.07
Nodes (65): CheckoutPage(), ReceiptPage(), OrdersPage(), generateMetadata(), RootLayout(), generateMetadata(), instant, Page() (+57 more)

### Community 9 - "Admin TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Web TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Host and Guest ERD"
Cohesion: 0.17
Nodes (17): Host and Guest Database Design, Host and Guest Database Design Spreadsheet, PostgreSQL Design Notation, ceremony_types, email_logs, Host and Guest ERD, guest_groups, guest_messages (+9 more)

### Community 12 - "GuestInvitationView.tsx"
Cohesion: 0.13
Nodes (23): generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitePageParams, LiveInvitation(), PublicGuestInvitationPage(), GuestInvitationView() (+15 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.21
Nodes (7): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight()

### Community 15 - "localizePath"
Cohesion: 0.07
Nodes (40): HostDashboardPage(), HostFavoritesPage(), HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut(), palette, PublicLayout() (+32 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.15
Nodes (23): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+15 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.07
Nodes (53): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit(), validate(), LoginPage() (+45 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "class-validator"
Cohesion: 0.17
Nodes (9): BilingualTextDto, HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, CategoryStatusFilter, class-transformer (+1 more)

### Community 22 - "GuestInvitationView.tsx"
Cohesion: 0.17
Nodes (11): bundledMedia, resolveTemplateAsset(), Corners(), Envelope(), GuestOpening, LotusCover(), LotusEnvelope(), TemplateSection() (+3 more)

### Community 23 - "InvitationEventForm.tsx"
Cohesion: 0.07
Nodes (55): Page(), StudioContent(), EventField, eventFields, EventFields(), InvitationEventForm(), InvitationReview(), locationFields (+47 more)

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (20): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-014 Guest: Invitation link and QR code (planned), PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned) (+12 more)

### Community 25 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, @electric-sql/pglite@^0.6.3, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2 (+18 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.36
Nodes (11): M01 Two sites and one database (MVP requirement), Planned Categories Module, PT-001 Kick-off meeting (planned), PT-002 Project structure: main site, admin site, shared database code (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned), PT-006 Design database: Host and Guest (planned) (+3 more)

### Community 27 - "AuthenticatedUser"
Cohesion: 0.16
Nodes (3): CurrentUser, AuthenticatedUser, OrdersController

### Community 28 - "mongodb"
Cohesion: 0.07
Nodes (26): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, interval, retries, test, timeout, container_name (+18 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.18
Nodes (22): M03 Templates (MVP requirement), M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), Planned Favorites Module, Planned Templates Module, PT-007 Design prototype templates (planned), PT-010 Host: Dashboard and my invitations (planned), PT-011 Host: Invitation preview (planned) (+14 more)

### Community 30 - "AdminCategoriesController"
Cohesion: 0.10
Nodes (4): AdminCategoriesController, CategoriesController, ReorderCategoriesDto, UpdateCategoryStatusDto

### Community 31 - "main.ts"
Cohesion: 0.24
Nodes (4): AppModule, AllExceptionsFilter, LoggingInterceptor, bootstrap()

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "admin-overview.ts"
Cohesion: 0.30
Nodes (15): AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord(), asString() (+7 more)

### Community 35 - "@nestjs/swagger"
Cohesion: 0.10
Nodes (7): AuthSessionResult, ForgotPasswordResult, ForgotPasswordDto, ResetPasswordDto, VerifyResetCodeDto, AUTH_COOKIE_NAME, @nestjs/swagger

### Community 36 - "schemas/index.ts"
Cohesion: 0.18
Nodes (13): BilingualDescriptionFieldSchema, NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage (+5 more)

### Community 37 - "app.module.ts"
Cohesion: 0.06
Nodes (18): AuthModule, MailService, CategoriesModule, FontsModule, GuestsModule, InvitationsModule, OrdersModule, HostProfileController (+10 more)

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
Cohesion: 0.17
Nodes (8): ROLES_KEY, UserRole, JwtAuthGuard, RolesGuard, InvitationOriginGuard, OrderOriginGuard, @nestjs/common, @nestjs/core

### Community 43 - "PT-036 Guest: Open invitation by link or QR (real data) (planned)"
Cohesion: 0.22
Nodes (13): M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M10 Reminders and alert emails (MVP requirement), Planned Guests Module, Planned Wishes Module, PT-032 Host: Guests (add, import, groups, plus-ones) (planned), PT-036 Guest: Open invitation by link or QR (real data) (planned), PT-040 Host: Reminders and alert emails (RSVP replies, event tomorrow, thank-you, history) (planned) (+5 more)

### Community 44 - "InvitationEventDto"
Cohesion: 0.12
Nodes (5): sections, ActivityDto, EventDetailsDto, InvitationEventDto, trimText()

### Community 45 - "PreviewAuditDto"
Cohesion: 0.05
Nodes (16): PreviewAuditDto, PreviewDeviceDto, PreviewEventSummaryDto, DesignColorsDto, DesignLayerDto, ResetDesignDto, UpdateInvitationDesignDto, escapeHtml() (+8 more)

### Community 46 - "apiFetch"
Cohesion: 0.10
Nodes (39): HostGuestsPage(), GuestFormModal(), GuestFormModalContent(), handleSubmit(), GuestFormModalProps, GuestImportModal(), GuestImportModalProps, EMPTY_SUMMARY (+31 more)

### Community 48 - "TemplatesDirectory"
Cohesion: 0.29
Nodes (7): metadata, TemplatesPage(), TemplatesDirectory(), installBuiltIns(), remove(), statusName(), t()

### Community 49 - "OrdersService"
Cohesion: 0.05
Nodes (30): bakong-khqr@^1.0.20, qrcode@^1.5.4, AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, Bakong, PaymentCode (+22 more)

### Community 50 - "config.ts"
Cohesion: 0.10
Nodes (37): nextConfig, GlobalNotFound(), metadata, LocalizedNotFound(), HomePage(), Stage, InvitationEditModalProps, InvitationStep (+29 more)

### Community 51 - "CreateGuestDto"
Cohesion: 0.14
Nodes (6): CreateGuestDto, ImportGuestRowDto, ImportGuestsDto, QueryGuestsDto, trimGuestText(), UpdateGuestDto

### Community 52 - "layout/index.ts"
Cohesion: 0.17
Nodes (20): AdminLocale, AdminLocaleContext, AdminLocaleContextValue, AdminLocaleProvider(), useAdminLocale(), ADMIN_NAV_ITEMS, AdminNavItem, resolveAdminHeaderTitle() (+12 more)

### Community 53 - "lambda_function.py"
Cohesion: 0.09
Nodes (17): 1. Our app and where Lambda fits, 2. Event inventory, 3. The first function we will build, 4. Event flow, 5. Test plan, 7. Who did what, 8. Questions, Assumptions and open questions (+9 more)

### Community 55 - "AuthController"
Cohesion: 0.10
Nodes (4): AuthController, AuthService, LoginDto, scryptAsync

### Community 56 - "TextPanel.tsx"
Cohesion: 0.20
Nodes (12): EditorColors, BRAND_PALETTE, TEMPLATE_PALETTES, TemplatePalette, COLOR_ROLES, ColorPanel(), ColorPanelProps, hexToHsv() (+4 more)

### Community 57 - "qr-code.ts"
Cohesion: 0.12
Nodes (23): BlockGroup, buildFinalBitStream(), computeFormatBits(), computePenalty(), computeVersionBits(), createFunctionGrid(), drawFinder(), setFunc() (+15 more)

### Community 58 - "seed-admin.ts"
Cohesion: 0.08
Nodes (11): DatabaseModule, createModule(), ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, base64UrlDecode() (+3 more)

### Community 61 - "ref_node_assert"
Cohesion: 0.27
Nodes (4): PreviewAuditResponse, previewStatus(), isPublicSlug(), localizedPages

### Community 65 - "Invitation templates for admin, host and guest"
Cohesion: 0.22
Nodes (9): Admin workflow, API handoff for the pilot, Host and guest workflow, Integration sequence and evidence, Invitation templates for admin, host and guest, Proposed folders and responsibilities, Proposed JSON format, The first design to carry through the system (+1 more)

### Community 66 - "card-design.ts"
Cohesion: 0.14
Nodes (16): TemplateDesigner(), CardDetails, ElementAnimation, initialDesign(), layerPosition(), layerTypography(), makeTemplate(), PageAnimation (+8 more)

### Community 67 - "catalog.ts"
Cohesion: 0.33
Nodes (5): Frame, Layer, LotusDesign, royalLotus, TemplateDocument

### Community 68 - "HostCreateInvitationView"
Cohesion: 0.26
Nodes (12): CreateInvitationPage(), CreateFromTemplatePage(), Props, SelectedTemplate(), HostCreateInvitationView(), cancel(), goTo(), processInvitation() (+4 more)

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "TemplateForm.tsx"
Cohesion: 0.17
Nodes (14): CatalogTemplate, field, previewUrl(), primary, TemplateForm(), submit(), t(), SAMPLE_CATEGORIES (+6 more)

### Community 72 - "invitation-drafts.service.ts"
Cohesion: 0.11
Nodes (9): setup(), CreateInvitationDto, ACTIVE_INVITATION_STATUSES, InvitationSummaryDoc, InvitationsService, input, sampleDesign, TemplatesModule (+1 more)

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 74 - "DevicePreview.tsx"
Cohesion: 0.18
Nodes (16): EditorDesign, DevicePreview(), DevicePreviewProps, LaptopHardware(), MonitorFrame(), TemplateEditorProps, EditableInvitation, phoneFrame() (+8 more)

### Community 76 - "BakongKHQR"
Cohesion: 0.25
Nodes (3): bakong-khqr, BakongKHQR, IndividualInfo

### Community 77 - "PT-038 · Personal KHQR checkout"
Cohesion: 0.25
Nodes (7): Checks, Configure live USD checkout, How confirmation works, Manual fallback, PT-038 · Personal KHQR checkout, Run a school demo, Test a real USD 0.10 transfer in development

### Community 78 - "mongoose"
Cohesion: 0.09
Nodes (23): BilingualDescriptionField, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument, CategorySchema, DEFAULT_CATEGORIES, SeedCategoryInput (+15 more)

### Community 80 - "km.ts"
Cohesion: 0.38
Nodes (4): Translate a page, Web localization, en, km

### Community 83 - "guests.service.ts"
Cohesion: 0.13
Nodes (17): GuestGroup, GuestGroupSchema, Guest, GuestSchema, GuestDoc, GuestGroupDoc, Activity, Appearance (+9 more)

### Community 84 - "HostInvitationsView.tsx"
Cohesion: 0.14
Nodes (24): InvitationsPage(), DEMO_INVITATIONS, draftToItem(), HostInvitationItem, HostInvitationsView(), copyPublicUrl(), handleSaveDetails(), handleTogglePublish() (+16 more)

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
Cohesion: 0.19
Nodes (14): AdminOverviewPage(), AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard() (+6 more)

### Community 92 - "InvitationDraftsService"
Cohesion: 0.10
Nodes (4): InvitationDraftsService, makeSubject(), createService(), PublishedInvitationsController

### Community 93 - "with"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, if-no-files-found, name, node-version-file, path, persist-credentials (+1 more)

### Community 94 - "overrides"
Cohesion: 0.67
Nodes (3): axios, overrides, bakong-khqr

### Community 95 - "Continuous integration (PT-003)"
Cohesion: 0.50
Nodes (3): Checks, Continuous integration (PT-003), Removing the previous automation on GitHub

### Community 96 - "steps"
Cohesion: 0.36
Nodes (8): steps, steps, if, name, run, shell, uses, working-directory

### Community 97 - "quality"
Cohesion: 0.29
Nodes (7): run, quality, defaults, name, runs-on, timeout-minutes, working-directory

### Community 98 - "register.dto.ts"
Cohesion: 0.19
Nodes (5): ChangePasswordDto, PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX

### Community 99 - "fonts.service.ts"
Cohesion: 0.07
Nodes (7): BrowseFontsDto, FONT_SORTS, CreateFontDto, FontSelectionDto, QueryFontDto, UpdateFontDto, UpdateFontStatusDto

### Community 100 - "guest-import.ts"
Cohesion: 0.18
Nodes (13): describeInvalidReason(), GuestImportModalContent(), handleDownloadSample(), handleImport(), buildSampleGuestCsv(), ColumnRole, detectColumnMap(), GuestImportParseResult (+5 more)

### Community 101 - "GuestsService"
Cohesion: 0.17
Nodes (5): GuestGroupDto, escapeRegExp(), GuestsService, normalizeKey(), makeSubject()

### Community 103 - "Progress on 21 December 2026"
Cohesion: 0.05
Nodes (34): Code-defined designs, Programme and venue data, Publication and guest access, Rendering and publication boundaries, Current boundaries, Editing and managing built-in invitations, Guest page sections, Host workflow (+26 more)

### Community 104 - "integration"
Cohesion: 0.50
Nodes (4): name, runs-on, timeout-minutes, integration

### Community 105 - "include"
Cohesion: 0.33
Nodes (6): app, directory, include, strategy, fail-fast, matrix

### Community 107 - "TemplateEditor"
Cohesion: 0.14
Nodes (4): TemplateEditor(), handleSave(), saveDemoDesign(), saveInvitationDesign()

### Community 108 - "Proposal and Architecture Design"
Cohesion: 0.13
Nodes (14): 1. The problem and the users, 2. Features, 3. Architecture, 4. AWS services, 5. Cost estimate, 6. Team and roles, 7. Risks, 8. Plan until the next milestone (+6 more)

### Community 109 - "TemplateEditor.tsx"
Cohesion: 0.14
Nodes (15): EDITOR_FONTS, EditorTextLayer, BASE_WIDTH, EditorSidebar(), LayersPanel(), LayersPanelProps, EditorTab, ZOOM_LEVELS (+7 more)

### Community 111 - "editor.ts"
Cohesion: 0.21
Nodes (14): EditorPage(), EditorPageContent(), ElementsPanel(), ElementsPanelProps, DEMO_INVITATION, EditableInvitationEvent, ELEMENT_PRESETS, ElementPreset (+6 more)

### Community 114 - "ASSET_MANIFEST.md"
Cohesion: 0.50
Nodes (3): Bundled invitation assets, Original built-in artwork, Production briefs for the first 80 missing assets

### Community 121 - "buildStarterTemplateDesign"
Cohesion: 0.36
Nodes (6): ReadOnlyCard(), handleReset(), PublishedCard(), buildStarterTemplateDesign(), createStarterDesign(), pickStarterPalette()

### Community 127 - "Template design and host copies"
Cohesion: 0.40
Nodes (4): Admin, Host, Sharing and verification, Template design and host copies

## Knowledge Gaps
- **10 isolated node(s):** `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 879 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `mongoose` connect `mongoose` to `backend/package.json`, `@nestjs/swagger`, `schemas/index.ts`, `fonts.service.ts`, `app.module.ts`, `fonts.service.ts`, `invitation-drafts.service.ts`, `@nestjs/common`, `OrdersService`, `guests.service.ts`, `HealthController`, `dependencies`, `seed-admin.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **What connects `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.08275862068965517 - nodes in this community are weakly interconnected._
- **Why does `NestJS REST API` connect `NestJS REST API` to `PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)`, `M11 Cart, payment and plans (MVP requirement)`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `Planned Invitations Module`, `PT-002 Project structure: main site, admin site, shared database code (planned)`, `M03 Templates (MVP requirement)`, `main.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0563265306122449 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `google-fonts.service.ts`, `backend/package.json`, `@nestjs/swagger`, `fonts.service.ts`, `app.module.ts`, `schemas/index.ts`, `fonts.service.ts`, `invitation-drafts.service.ts`, `PreviewAuditDto`, `mongoose`, `OrdersService`, `guests.service.ts`, `HealthController`, `dependencies`, `seed-admin.ts`, `InvitationDraftsService`, `main.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
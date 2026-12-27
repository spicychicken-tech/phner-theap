# Graph Report - phner-theap  (2026-12-27)

## Corpus Check
- 336 files · ~270,100 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 2596 nodes · 6401 edges · 138 communities (99 shown, 39 thin omitted)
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
- ref_lucide_react
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- AuthenticatedUser
- mongodb
- M03 Templates (MVP requirement)
- app.module.ts
- backend/eslint.config.mjs
- Roles
- admin-overview.ts
- VerifyResetCodeDto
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
- built-in-designs.test.mjs
- TemplateDto
- Invitation templates for admin, host and guest
- card-design.ts
- HostProfileSettingsView.tsx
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
- getMessages
- FontAdminGuard
- UpdateInvitationDesignDto
- guests.service.ts
- HostInvitationsView.tsx
- env
- env
- @nestjs/common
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
- @nestjs/swagger
- FontSelectionDto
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
- AuthService
- editor.ts
- RegisterDto
- ANIMATION_REGISTRY.md
- ASSET_MANIFEST.md
- SECTION_REGISTRY.md
- categories.controller.ts
- invitations.module.ts
- TEMPLATE_SCHEMA.md
- invite/[slug]/page.tsx
- QueryFontDto
- buildStarterTemplateDesign
- TESTING.md
- TemplatesController
- CategoriesService
- .read
- apiFetch
- Template design and host copies
- ResetPasswordDto
- ApiOperation
- AdminCategoriesController
- UpdateFontAssignmentsDto
- CreateInvitationDto
- LoginDto
- .create
- @types/express@^5.0.0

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
- `NestJS REST API` --references--> `AppModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/app.module.ts
- `Shared Frontend Package` --references--> `ApiHealthResponse`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (138 total, 39 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.08
Nodes (17): AI Engineering Instructions, Animated invitation implementation plan, Data contract and migration, Decisions requiring coordination, Implementation checklist and review order, Repository investigation, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement) (+9 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.20
Nodes (8): FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont, GoogleFontsResponse

### Community 2 - "backend/package.json"
Cohesion: 0.06
Nodes (47): author, description, devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, jest@^30.0.0, @nestjs/cli@^11.0.0 (+39 more)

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
Cohesion: 0.09
Nodes (54): ReceiptPage(), CartDetails(), CartItem, InvitationCover(), OrderSummary(), HostPurchases(), add(), open() (+46 more)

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
Cohesion: 0.28
Nodes (10): GuestInvitationView(), InvitationShareModal(), InvitationShareModalContent(), downloadQrPng(), downloadQrSvg(), InvitationQrCode(), InvitationQrCodeProps, CambodiaFlagIcon() (+2 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.19
Nodes (7): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight()

### Community 15 - "localizePath"
Cohesion: 0.07
Nodes (43): HostDashboardPage(), HostFavoritesPage(), HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut(), CreateInvitationLink(), HostSessionContext (+35 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.15
Nodes (23): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+15 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.11
Nodes (34): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit(), validate(), LoginPage() (+26 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "class-validator"
Cohesion: 0.13
Nodes (10): BilingualTextDto, HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, FONT_SORTS, UpdateFontStatusDto (+2 more)

### Community 22 - "GuestInvitationView.tsx"
Cohesion: 0.16
Nodes (15): bundledMedia, resolveTemplateAsset(), Corners(), Envelope(), GuestOpening, LotusCover(), LotusEnvelope(), TemplateSection() (+7 more)

### Community 23 - "ref_lucide_react"
Cohesion: 0.10
Nodes (34): InvitationTemplateSelector(), Ceremony(), Countdown(), WeddingPhotos(), formatLongDate(), InvitationSections(), VenueActions(), AnimatedCard() (+26 more)

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (20): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-014 Guest: Invitation link and QR code (planned), PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned) (+12 more)

### Community 25 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, bakong-khqr@^1.0.20, class-transformer@^0.5.1, class-validator@^0.14.1, @electric-sql/pglite@^0.6.3, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1 (+20 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.36
Nodes (11): M01 Two sites and one database (MVP requirement), Planned Categories Module, PT-001 Kick-off meeting (planned), PT-002 Project structure: main site, admin site, shared database code (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned), PT-006 Design database: Host and Guest (planned) (+3 more)

### Community 27 - "AuthenticatedUser"
Cohesion: 0.18
Nodes (4): CurrentUser, AuthenticatedUser, AuthSessionResult, OrdersController

### Community 28 - "mongodb"
Cohesion: 0.07
Nodes (26): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, interval, retries, test, timeout, container_name (+18 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.18
Nodes (22): M03 Templates (MVP requirement), M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), Planned Favorites Module, Planned Templates Module, PT-007 Design prototype templates (planned), PT-010 Host: Dashboard and my invitations (planned), PT-011 Host: Invitation preview (planned) (+14 more)

### Community 31 - "app.module.ts"
Cohesion: 0.10
Nodes (14): AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, CategoriesModule, FontsModule, GuestsModule, InvitationsModule (+6 more)

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "admin-overview.ts"
Cohesion: 0.30
Nodes (15): AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord(), asString() (+7 more)

### Community 36 - "schemas/index.ts"
Cohesion: 0.21
Nodes (13): BilingualDescriptionFieldSchema, NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage (+5 more)

### Community 37 - "app.module.ts"
Cohesion: 0.09
Nodes (15): AuthModule, ForgotPasswordResult, MailService, AUTH_COOKIE_NAME, base64UrlDecode(), base64UrlEncode(), TokenService, khmer (+7 more)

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
Cohesion: 0.17
Nodes (7): ROLES_KEY, UserRole, JwtAuthGuard, RolesGuard, InvitationOriginGuard, OrderOriginGuard, @nestjs/core

### Community 43 - "PT-036 Guest: Open invitation by link or QR (real data) (planned)"
Cohesion: 0.22
Nodes (13): M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M10 Reminders and alert emails (MVP requirement), Planned Guests Module, Planned Wishes Module, PT-032 Host: Guests (add, import, groups, plus-ones) (planned), PT-036 Guest: Open invitation by link or QR (real data) (planned), PT-040 Host: Reminders and alert emails (RSVP replies, event tomorrow, thank-you, history) (planned) (+5 more)

### Community 44 - "InvitationEventDto"
Cohesion: 0.08
Nodes (6): AppearanceDto, sections, ActivityDto, EventDetailsDto, InvitationEventDto, trimText()

### Community 45 - "PreviewAuditDto"
Cohesion: 0.07
Nodes (12): PreviewAuditDto, PreviewDeviceDto, PreviewEventSummaryDto, escapeHtml(), hexToRgba(), LayoutIssue, LayoutIssueSeverity, LayoutIssueType (+4 more)

### Community 46 - "apiFetch"
Cohesion: 0.12
Nodes (31): HostGuestsPage(), GuestFormModal(), GuestFormModalContent(), handleSubmit(), GuestFormModalProps, GuestImportModalProps, EMPTY_SUMMARY, HostGuestsView() (+23 more)

### Community 48 - "TemplatesDirectory"
Cohesion: 0.29
Nodes (7): metadata, TemplatesPage(), TemplatesDirectory(), installBuiltIns(), remove(), statusName(), t()

### Community 49 - "OrdersService"
Cohesion: 0.08
Nodes (18): Bakong, PaymentCode, PaymentMode, Order, OrderSchema, duplicate(), invitationPreview(), OrdersService (+10 more)

### Community 50 - "config.ts"
Cohesion: 0.17
Nodes (15): nextConfig, GlobalNotFound(), metadata, LocalizedNotFound(), Page(), StudioContent(), InvitationNotFound(), DesignStudio() (+7 more)

### Community 51 - "CreateGuestDto"
Cohesion: 0.18
Nodes (5): CreateGuestDto, ImportGuestRowDto, ImportGuestsDto, QueryGuestsDto, UpdateGuestDto

### Community 52 - "layout/index.ts"
Cohesion: 0.17
Nodes (20): AdminLocale, AdminLocaleContext, AdminLocaleContextValue, AdminLocaleProvider(), useAdminLocale(), ADMIN_NAV_ITEMS, AdminNavItem, resolveAdminHeaderTitle() (+12 more)

### Community 53 - "lambda_function.py"
Cohesion: 0.09
Nodes (17): 1. Our app and where Lambda fits, 2. Event inventory, 3. The first function we will build, 4. Event flow, 5. Test plan, 7. Who did what, 8. Questions, Assumptions and open questions (+9 more)

### Community 56 - "TextPanel.tsx"
Cohesion: 0.13
Nodes (19): EDITOR_FONTS, EditorColors, BRAND_PALETTE, TEMPLATE_PALETTES, TemplatePalette, COLOR_ROLES, ColorPanel(), ColorPanelProps (+11 more)

### Community 57 - "qr-code.ts"
Cohesion: 0.12
Nodes (23): BlockGroup, buildFinalBitStream(), computeFormatBits(), computePenalty(), computeVersionBits(), createFunctionGrid(), drawFinder(), setFunc() (+15 more)

### Community 58 - "seed-admin.ts"
Cohesion: 0.13
Nodes (8): DatabaseModule, createModule(), ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, nextConfig

### Community 61 - "built-in-designs.test.mjs"
Cohesion: 0.24
Nodes (3): ids, localizedPages, fixtures

### Community 65 - "Invitation templates for admin, host and guest"
Cohesion: 0.22
Nodes (9): Admin workflow, API handoff for the pilot, Host and guest workflow, Integration sequence and evidence, Invitation templates for admin, host and guest, Proposed folders and responsibilities, Proposed JSON format, The first design to carry through the system (+1 more)

### Community 66 - "card-design.ts"
Cohesion: 0.14
Nodes (16): TemplateDesigner(), CardDetails, ElementAnimation, initialDesign(), layerPosition(), layerTypography(), makeTemplate(), PageAnimation (+8 more)

### Community 67 - "HostProfileSettingsView.tsx"
Cohesion: 0.16
Nodes (19): HostProfilePage(), formatDisplayDate(), getInitials(), HostProfileSettingsView(), handleChangePassword(), handleSaveProfile(), handleSaveSettings(), selectTab() (+11 more)

### Community 68 - "HostCreateInvitationView"
Cohesion: 0.15
Nodes (20): CreateInvitationPage(), CreateFromTemplatePage(), Props, SelectedTemplate(), HostCreateInvitationView(), cancel(), goTo(), processInvitation() (+12 more)

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "TemplateForm.tsx"
Cohesion: 0.17
Nodes (14): CatalogTemplate, field, previewUrl(), primary, TemplateForm(), submit(), t(), SAMPLE_CATEGORIES (+6 more)

### Community 72 - "invitation-drafts.service.ts"
Cohesion: 0.17
Nodes (8): setup(), ACTIVE_INVITATION_STATUSES, InvitationSummaryDoc, makeSubject(), InvitationsService, createService(), input, sampleDesign

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 74 - "DevicePreview.tsx"
Cohesion: 0.14
Nodes (18): EditorDesign, DevicePreview(), DevicePreviewProps, LaptopHardware(), MonitorFrame(), TemplateEditorProps, EditableInvitation, phoneFrame() (+10 more)

### Community 76 - "BakongKHQR"
Cohesion: 0.25
Nodes (3): bakong-khqr, BakongKHQR, IndividualInfo

### Community 77 - "PT-038 · Personal KHQR checkout"
Cohesion: 0.25
Nodes (7): Checks, Configure live USD checkout, How confirmation works, Manual fallback, PT-038 · Personal KHQR checkout, Run a school demo, Test a real USD 0.10 transfer in development

### Community 78 - "mongoose"
Cohesion: 0.14
Nodes (17): BilingualDescriptionField, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument, CategorySchema, DEFAULT_CATEGORIES, SeedCategoryInput (+9 more)

### Community 80 - "getMessages"
Cohesion: 0.11
Nodes (25): Translate a page, Web localization, CheckoutPage(), OrdersPage(), generateMetadata(), RootLayout(), generateMetadata(), instant (+17 more)

### Community 82 - "UpdateInvitationDesignDto"
Cohesion: 0.15
Nodes (4): DesignColorsDto, DesignLayerDto, ResetDesignDto, UpdateInvitationDesignDto

### Community 83 - "guests.service.ts"
Cohesion: 0.20
Nodes (7): GuestGroup, GuestGroupSchema, Guest, GuestSchema, GuestDoc, GuestGroupDoc, mongoose

### Community 84 - "HostInvitationsView.tsx"
Cohesion: 0.08
Nodes (49): InvitationsPage(), DEMO_INVITATIONS, draftToItem(), HostInvitationItem, HostInvitationsView(), copyPublicUrl(), handleSaveDetails(), handleTogglePublish() (+41 more)

### Community 85 - "env"
Cohesion: 0.33
Nodes (6): env, CI, NEXT_PUBLIC_ADMIN_URL, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WEB_URL, NEXT_TELEMETRY_DISABLED

### Community 86 - "env"
Cohesion: 0.14
Nodes (14): CORS_ORIGINS, FONT_TEST_MONGODB_URI, GOOGLE_FONTS_API_KEY, JWT_SECRET, LOCALE_TEST_URL, MONGODB_URI, NODE_ENV, PAYMENT_DATABASE_URL (+6 more)

### Community 87 - "@nestjs/common"
Cohesion: 0.10
Nodes (9): rxjs@^7.8.1, AppModule, AllExceptionsFilter, LoggingInterceptor, bootstrap(), HealthController, HealthModule, @nestjs/common (+1 more)

### Community 89 - "ci.yml"
Cohesion: 0.18
Nodes (10): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+2 more)

### Community 90 - "CategoryFormModal.tsx"
Cohesion: 0.35
Nodes (10): CategoryFormModal(), handleNameEnChange(), handleSubmit(), CategoryFormModalProps, FieldErrors, inputClassName(), toSlug(), validateEnglishText() (+2 more)

### Community 91 - "AdminOverview.tsx"
Cohesion: 0.19
Nodes (14): AdminOverviewPage(), AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard() (+6 more)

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

### Community 98 - "@nestjs/swagger"
Cohesion: 0.19
Nodes (6): PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX, trimGuestText(), @nestjs/swagger

### Community 99 - "FontSelectionDto"
Cohesion: 0.09
Nodes (3): CreateFontDto, FontSelectionDto, UpdateFontDto

### Community 100 - "guest-import.ts"
Cohesion: 0.18
Nodes (15): describeInvalidReason(), GuestImportModal(), GuestImportModalContent(), handleDownloadSample(), handleImport(), buildSampleGuestCsv(), ColumnRole, detectColumnMap() (+7 more)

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

### Community 106 - "UpdateHostProfileDto"
Cohesion: 0.07
Nodes (4): UpdateHostProfileDto, UpdateNotificationPrefsDto, HostProfileController, UsersService

### Community 107 - "TemplateEditor"
Cohesion: 0.14
Nodes (4): TemplateEditor(), handleSave(), saveDemoDesign(), saveInvitationDesign()

### Community 108 - "Proposal and Architecture Design"
Cohesion: 0.13
Nodes (14): 1. The problem and the users, 2. Features, 3. Architecture, 4. AWS services, 5. Cost estimate, 6. Team and roles, 7. Risks, 8. Plan until the next milestone (+6 more)

### Community 109 - "TemplateEditor.tsx"
Cohesion: 0.20
Nodes (10): EditorTextLayer, BASE_WIDTH, EditorSidebar(), ElementsPanel(), ElementsPanelProps, LayersPanel(), LayersPanelProps, EditorTab (+2 more)

### Community 110 - "AuthService"
Cohesion: 0.16
Nodes (3): AuthService, ChangePasswordDto, scryptAsync

### Community 111 - "editor.ts"
Cohesion: 0.25
Nodes (12): EditorPage(), EditorPageContent(), DEMO_INVITATION, EditableInvitationEvent, ELEMENT_PRESETS, getHostInvitation(), isForbiddenError(), isUnauthorizedError() (+4 more)

### Community 114 - "ASSET_MANIFEST.md"
Cohesion: 0.50
Nodes (3): Bundled invitation assets, Original built-in artwork, Production briefs for the first 80 missing assets

### Community 116 - "categories.controller.ts"
Cohesion: 0.09
Nodes (5): PaginationQueryDto, CategoryStatusFilter, QueryCategoriesDto, ReorderCategoriesDto, UpdateCategoryStatusDto

### Community 117 - "invitations.module.ts"
Cohesion: 0.26
Nodes (12): Activity, Appearance, AppearanceSchema, EventDetails, Invitation, InvitationDesign, InvitationDesignColors, InvitationDesignLayer (+4 more)

### Community 119 - "invite/[slug]/page.tsx"
Cohesion: 0.22
Nodes (12): generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitePageParams, LiveInvitation(), PublicGuestInvitationPage(), DEFAULT_SAMPLE_SLUG (+4 more)

### Community 121 - "buildStarterTemplateDesign"
Cohesion: 0.36
Nodes (6): ReadOnlyCard(), handleReset(), PublishedCard(), buildStarterTemplateDesign(), createStarterDesign(), pickStarterPalette()

### Community 126 - "apiFetch"
Cohesion: 0.31
Nodes (6): API_BASE_URL, ApiError, apiFetch(), getBackendHealth(), ApiHealthResponse, BilingualText

### Community 127 - "Template design and host copies"
Cohesion: 0.40
Nodes (4): Admin, Host, Sharing and verification, Template design and host copies

## Knowledge Gaps
- **10 isolated node(s):** `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 882 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@nestjs/common` connect `@nestjs/common` to `google-fonts.service.ts`, `backend/package.json`, `FontsService`, `class-validator`, `dependencies`, `app.module.ts`, `schemas/index.ts`, `app.module.ts`, `fonts.service.ts`, `@nestjs/common`, `PreviewAuditDto`, `OrdersService`, `seed-admin.ts`, `invitation-drafts.service.ts`, `mongoose`, `guests.service.ts`, `@nestjs/swagger`, `categories.controller.ts`, `invitations.module.ts`, `.read`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **What connects `khqrData`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.08275862068965517 - nodes in this community are weakly interconnected._
- **Why does `NestJS REST API` connect `NestJS REST API` to `PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)`, `M11 Cart, payment and plans (MVP requirement)`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `@nestjs/common`, `Planned Invitations Module`, `PT-002 Project structure: main site, admin site, shared database code (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05851063829787234 - nodes in this community are weakly interconnected._
- **Why does `mongoose` connect `guests.service.ts` to `backend/package.json`, `schemas/index.ts`, `app.module.ts`, `fonts.service.ts`, `invitation-drafts.service.ts`, `@nestjs/common`, `mongoose`, `FontsService`, `OrdersService`, `invitations.module.ts`, `@nestjs/common`, `dependencies`, `seed-admin.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
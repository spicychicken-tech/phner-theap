# Graph Report - phner-theap  (2026-12-27)

## Corpus Check
- 350 files · ~279,879 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 3, .ico 2)

## Summary
- 2665 nodes · 6686 edges · 133 communities (98 shown, 35 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 135 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `53f1df80`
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
- Locale
- Backend Package Scripts
- FontsService
- GuestsController
- Backend Jest Configuration
- admin/src/lib/api-client.ts
- HostProfileSettingsView.tsx
- Nest CLI Configuration
- Frontend ESLint Configuration
- class-validator
- InvitationDraftsService
- InvitationEventForm.tsx
- Planned Invitations Module
- Locale
- PT-002 Project structure: main site, admin site, shared database code (planned)
- OrdersService
- mongodb
- M03 Templates (MVP requirement)
- UpdateHostProfileDto
- dependencies
- backend/eslint.config.mjs
- Roles
- admin-overview.ts
- config.ts
- CardMap.tsx
- LotusEnvelope.tsx
- TemplateDto
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- @nestjs/common
- guest-import.ts
- InvitationEventDto
- PreviewAuditDto
- apiFetch
- UpdateCategoryDto
- TemplatesDirectory
- AdminCategoriesController
- ref_node_assert
- CreateGuestDto
- layout/index.ts
- lambda_function.py
- auth.controller.ts
- AuthController
- TextPanel.tsx
- qr-code.ts
- seed-admin.ts
- CreateCategoryDto
- InvitationsController
- AuthService
- Project Plan v1.0
- Invitation templates for admin, host and guest
- ForgotPasswordDto
- RegisterDto
- TemplateEditor.tsx
- TypographyService
- admin/src/lib/auth.ts
- EditorCanvas.tsx
- card-design.ts
- ConfirmTransfer
- DevicePreview.tsx
- ref_react
- BakongKHQR
- PT-038 · Personal KHQR checkout
- mongoose
- khqrData
- QueryFontDto
- AuthenticatedUser
- UpdateInvitationDesignDto
- guests.service.ts
- HostInvitationsView.tsx
- env
- env
- app.module.ts
- bakong.spec.ts
- ci.yml
- CategoryFormModal.tsx
- AdminOverview.tsx
- GuestsService
- with
- ChangePasswordDto
- Continuous integration (PT-003)
- steps
- quality
- VerifyResetCodeDto
- FontSelectionDto
- invitation.schema.ts
- UpdateHostProfileDto
- create-category.dto.ts
- Progress on 21 December 2026
- integration
- include
- categories.service.ts
- TemplateEditor
- Proposal and Architecture Design
- UpdateInvitationDto
- CategoriesService
- editor.ts
- .list
- ANIMATION_REGISTRY.md
- ASSET_MANIFEST.md
- SECTION_REGISTRY.md
- QueryCategoriesDto
- FontAdminGuard
- TEMPLATE_SCHEMA.md
- UpdateFontAssignmentsDto
- PT-038 · Host cart and manual QR payment
- ReorderCategoriesDto
- TESTING.md
- AppearanceDto
- invite/[slug]/page.tsx
- HealthController
- catalog.ts
- Template design and host copies
- ResetPasswordDto
- PaginationQueryDto
- GuestGroupDto
- app/layout.tsx
- km.ts

## God Nodes (most connected - your core abstractions)
1. `localizePath()` - 64 edges
2. `@nestjs/common` - 63 edges
3. `Locale` - 51 edges
4. `AuthenticatedUser` - 48 edges
5. `getMessages()` - 45 edges
6. `@nestjs/mongoose` - 40 edges
7. `CurrentUser` - 40 edges
8. `apiFetch()` - 39 edges
9. `mongoose` - 39 edges
10. `class-validator` - 37 edges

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

## Communities (133 total, 35 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.10
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M08 RSVP and wishes (MVP requirement), M09 Gift QR (MVP requirement), M10 Reminders and alert emails (MVP requirement), MVP Scope (draft), Planned Wishes Module, Team Charter (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.20
Nodes (9): FONT_SORTS, FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont (+1 more)

### Community 2 - "backend/package.json"
Cohesion: 0.05
Nodes (52): author, axios, description, devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, jest@^30.0.0 (+44 more)

### Community 3 - "PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)"
Cohesion: 0.20
Nodes (17): M02 Accounts (MVP requirement), M14 Admin pages (MVP requirement), Planned Auth Module, Planned Categories Module, Planned Event Types Module, Planned Template Styles Module, Planned Users Module, PT-008 Admin: Categories (planned) (+9 more)

### Community 4 - "Admin Package Dependencies"
Cohesion: 0.07
Nodes (36): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+28 more)

### Community 5 - "Web Package Dependencies"
Cohesion: 0.06
Nodes (41): dependencies, leaflet@^1.9.4, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9 (+33 more)

### Community 6 - "NestJS REST API"
Cohesion: 0.23
Nodes (16): Admin Next.js Frontend, Plum and Champagne UI System, Planned Full-Screen Editor, Engineering Architecture, Planned Favorites Module, Frontend and Backend Separation, Backend Health Endpoint, Host and Guest Next.js Frontend (+8 more)

### Community 7 - "Backend TypeScript Configuration"
Cohesion: 0.08
Nodes (24): exclude, extends, compilerOptions, allowSyntheticDefaultImports, baseUrl, declaration, emitDecoratorMetadata, esModuleInterop (+16 more)

### Community 8 - "orders.ts"
Cohesion: 0.09
Nodes (56): CheckoutPage(), ReceiptPage(), OrdersPage(), CartDetails(), CartItem, InvitationCover(), OrderSummary(), CheckoutView() (+48 more)

### Community 9 - "Admin TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Web TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Host and Guest ERD"
Cohesion: 0.17
Nodes (17): Host and Guest Database Design, Host and Guest Database Design Spreadsheet, PostgreSQL Design Notation, ceremony_types, email_logs, Host and Guest ERD, guest_groups, guest_messages (+9 more)

### Community 12 - "Locale"
Cohesion: 0.13
Nodes (14): HostFavoritesPage(), HostSessionContext, HostSessionContextValue, FavoriteCategory, FavoriteTemplateItem, HostFavoritesView(), INITIAL_FAVORITES, InvitationShareModalProps (+6 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.22
Nodes (7): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight()

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.14
Nodes (24): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+16 more)

### Community 18 - "HostProfileSettingsView.tsx"
Cohesion: 0.07
Nodes (50): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit(), validate(), LoginPage() (+42 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "class-validator"
Cohesion: 0.18
Nodes (8): PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX, CategoryStatusFilter, class-transformer, class-validator, @nestjs/swagger

### Community 22 - "InvitationDraftsService"
Cohesion: 0.05
Nodes (15): setup(), CreateInvitationDto, ACTIVE_INVITATION_STATUSES, InvitationDraftsService, InvitationSummaryDoc, makeSubject(), InvitationsService, createService() (+7 more)

### Community 23 - "InvitationEventForm.tsx"
Cohesion: 0.10
Nodes (37): EventField, eventFields, EventFields(), InvitationReview(), laterTime(), locationFields, readDefaultValue(), ScheduleShortcuts() (+29 more)

### Community 24 - "Planned Invitations Module"
Cohesion: 0.17
Nodes (27): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M07 Guests and sharing (MVP requirement), Planned Guests Module, Planned Invitations Module, Planned Rsvps Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned) (+19 more)

### Community 25 - "Locale"
Cohesion: 0.08
Nodes (35): Page(), StudioContent(), Ceremony(), Countdown(), WeddingPhotos(), formatLongDate(), InvitationSections(), AnimatedCard() (+27 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.23
Nodes (20): M01 Two sites and one database (MVP requirement), M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), PT-001 Kick-off meeting (planned), PT-002 Project structure: main site, admin site, shared database code (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned) (+12 more)

### Community 27 - "OrdersService"
Cohesion: 0.09
Nodes (13): Bakong, PaymentCode, PaymentMode, Order, OrderSchema, duplicate(), invitationPreview(), OrdersService (+5 more)

### Community 28 - "mongodb"
Cohesion: 0.07
Nodes (26): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, interval, retries, test, timeout, container_name (+18 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.39
Nodes (10): M03 Templates (MVP requirement), Planned Templates Module, PT-019 Admin: Templates (planned), PT-030 Admin: Templates management (planned), PT-052 Admin: New templates (graduation, Khmer New Year, memorial, anniversary) (planned), PT-053 Admin: New templates (birthday, house blessing, baby celebration, corporate event) (planned), PT-054 Admin: New templates (modern minimalist) (planned), PT-055 Admin: New templates (wedding, engagement, monk ordination, merit-making, general) (planned) (+2 more)

### Community 30 - "UpdateHostProfileDto"
Cohesion: 0.12
Nodes (3): HostProfileController, UsersModule, UsersService

### Community 31 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, @electric-sql/pglite@^0.6.3, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2 (+18 more)

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "admin-overview.ts"
Cohesion: 0.30
Nodes (15): AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord(), asString() (+7 more)

### Community 35 - "config.ts"
Cohesion: 0.07
Nodes (51): nextConfig, GlobalNotFound(), metadata, HostDashboardPage(), HostHeader(), HostLayout(), HostSessionLayout(), handleSignedOut() (+43 more)

### Community 36 - "CardMap.tsx"
Cohesion: 0.29
Nodes (10): VenuePicker(), choose(), CardMap(), Location, VenueMap(), directionsUrl(), Pin, pinUrl() (+2 more)

### Community 37 - "LotusEnvelope.tsx"
Cohesion: 0.17
Nodes (11): bundledMedia, resolveTemplateAsset(), Corners(), Envelope(), GuestOpening, LotusCover(), LotusEnvelope(), TemplateSection() (+3 more)

### Community 38 - "TemplateDto"
Cohesion: 0.08
Nodes (3): EditTemplateDto, TemplateDto, AdminTemplatesController

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

### Community 40 - "fonts.service.ts"
Cohesion: 0.14
Nodes (11): FontAssignmentDto, FONT_ROLES, FontAssignment, FontAssignmentSchema, FontRole, Font, FontDocument, FontSchema (+3 more)

### Community 41 - "M11 Cart, payment and plans (MVP requirement)"
Cohesion: 0.18
Nodes (13): M11 Cart, payment and plans (MVP requirement), M12 Download and print (MVP requirement), Planned Dashboard Module, Planned Exports Module, Planned Orders Module, Planned Plans Module, PT-038 Host: Cart and payment (planned), PT-044 Admin: Orders and payments (planned) (+5 more)

### Community 42 - "@nestjs/common"
Cohesion: 0.18
Nodes (10): Roles(), ROLES_KEY, UserRole, JwtAuthGuard, RolesGuard, AUTH_COOKIE_NAME, InvitationOriginGuard, OrderOriginGuard (+2 more)

### Community 43 - "guest-import.ts"
Cohesion: 0.18
Nodes (13): describeInvalidReason(), GuestImportModalContent(), handleDownloadSample(), handleImport(), buildSampleGuestCsv(), ColumnRole, detectColumnMap(), GuestImportParseResult (+5 more)

### Community 44 - "InvitationEventDto"
Cohesion: 0.12
Nodes (5): sections, ActivityDto, EventDetailsDto, InvitationEventDto, trimText()

### Community 45 - "PreviewAuditDto"
Cohesion: 0.07
Nodes (14): playwright@^1.66.1, PreviewAuditDto, PreviewDeviceDto, PreviewEventSummaryDto, escapeHtml(), hexToRgba(), LayoutIssue, LayoutIssueSeverity (+6 more)

### Community 46 - "apiFetch"
Cohesion: 0.10
Nodes (39): HostGuestsPage(), GuestFormModal(), GuestFormModalContent(), handleSubmit(), GuestFormModalProps, GuestImportModal(), GuestImportModalProps, EMPTY_SUMMARY (+31 more)

### Community 48 - "TemplatesDirectory"
Cohesion: 0.17
Nodes (18): metadata, TemplatesPage(), useAdminLocale(), CatalogTemplate, field, previewUrl(), primary, TemplateForm() (+10 more)

### Community 49 - "AdminCategoriesController"
Cohesion: 0.12
Nodes (3): AdminCategoriesController, buildIdOrSlugFilter(), UpdateCategoryStatusDto

### Community 50 - "ref_node_assert"
Cohesion: 0.19
Nodes (6): PreviewAuditResponse, previewStatus(), base, { chromium }, draft, localizedPages

### Community 51 - "CreateGuestDto"
Cohesion: 0.15
Nodes (6): CreateGuestDto, ImportGuestRowDto, ImportGuestsDto, QueryGuestsDto, trimGuestText(), UpdateGuestDto

### Community 52 - "layout/index.ts"
Cohesion: 0.17
Nodes (19): AdminLocale, AdminLocaleContext, AdminLocaleContextValue, AdminLocaleProvider(), ADMIN_NAV_ITEMS, AdminNavItem, resolveAdminHeaderTitle(), AdminHeader() (+11 more)

### Community 53 - "lambda_function.py"
Cohesion: 0.09
Nodes (17): 1. Our app and where Lambda fits, 2. Event inventory, 3. The first function we will build, 4. Event flow, 5. Test plan, 7. Who did what, 8. Questions, Assumptions and open questions (+9 more)

### Community 54 - "auth.controller.ts"
Cohesion: 0.07
Nodes (28): NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserLanguage, UserRole (+20 more)

### Community 56 - "TextPanel.tsx"
Cohesion: 0.17
Nodes (14): EditorColors, ApiHealthResponse, BilingualText, BRAND_PALETTE, TEMPLATE_PALETTES, TemplatePalette, COLOR_ROLES, ColorPanel() (+6 more)

### Community 57 - "qr-code.ts"
Cohesion: 0.12
Nodes (23): BlockGroup, buildFinalBitStream(), computeFormatBits(), computePenalty(), computeVersionBits(), createFunctionGrid(), drawFinder(), setFunc() (+15 more)

### Community 58 - "seed-admin.ts"
Cohesion: 0.20
Nodes (6): ensureSrvDnsServers(), hashPassword(), loadRootEnv(), main(), scryptAsync, nextConfig

### Community 61 - "AuthService"
Cohesion: 0.15
Nodes (3): AuthService, LoginDto, scryptAsync

### Community 64 - "Project Plan v1.0"
Cohesion: 0.11
Nodes (14): Animated invitation implementation plan, Data contract and migration, Decisions requiring coordination, Implementation checklist and review order, Repository investigation, Follow-up work for this pass, Results and evidence, Review handoff (+6 more)

### Community 65 - "Invitation templates for admin, host and guest"
Cohesion: 0.22
Nodes (9): Admin workflow, API handoff for the pilot, Host and guest workflow, Integration sequence and evidence, Invitation templates for admin, host and guest, Proposed folders and responsibilities, Proposed JSON format, The first design to carry through the system (+1 more)

### Community 68 - "TemplateEditor.tsx"
Cohesion: 0.16
Nodes (13): EditorTextLayer, EditorSidebar(), LayersPanel(), LayersPanelProps, EditorTab, ZOOM_LEVELS, FontSizeInput(), NAMED_COLORS (+5 more)

### Community 70 - "admin/src/lib/auth.ts"
Cohesion: 0.32
Nodes (9): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminUser, checkAdminSession(), extractApiMessage() (+1 more)

### Community 71 - "EditorCanvas.tsx"
Cohesion: 0.21
Nodes (8): PageAnimation, BASE_WIDTH, CornerOrnament(), EditorCanvas(), EditorCanvasProps, hexToRgba(), resolveAnimationDuration(), ReadOnlyCard()

### Community 72 - "card-design.ts"
Cohesion: 0.24
Nodes (11): TemplateDesigner(), CardDetails, EDITOR_FONTS, ElementAnimation, initialDesign(), layerPosition(), layerTypography(), makeTemplate() (+3 more)

### Community 73 - "ConfirmTransfer"
Cohesion: 0.22
Nodes (3): AddItem, ConfirmTransfer, OrderId

### Community 74 - "DevicePreview.tsx"
Cohesion: 0.18
Nodes (16): EditorDesign, DevicePreview(), DevicePreviewProps, LaptopHardware(), MonitorFrame(), TemplateEditorProps, EditableInvitation, phoneFrame() (+8 more)

### Community 75 - "ref_react"
Cohesion: 0.13
Nodes (22): InvitationTemplateSelector(), GuestInvitationView(), switchLocaleHref(), InvitationShareModal(), InvitationShareModalContent(), sampleCard(), Gallery(), Props (+14 more)

### Community 76 - "BakongKHQR"
Cohesion: 0.25
Nodes (3): bakong-khqr, BakongKHQR, IndividualInfo

### Community 77 - "PT-038 · Personal KHQR checkout"
Cohesion: 0.25
Nodes (7): Checks, Configure live USD checkout, How confirmation works, Manual fallback, PT-038 · Personal KHQR checkout, Run a school demo, Test a real USD 0.10 transfer in development

### Community 78 - "mongoose"
Cohesion: 0.22
Nodes (7): BilingualTextFieldSchema, runSeed(), seedTemplates(), builtIns, importBuiltIns(), CatalogTemplate, CatalogTemplateSchema

### Community 81 - "AuthenticatedUser"
Cohesion: 0.17
Nodes (4): CurrentUser, AuthenticatedUser, AuthSessionResult, OrdersController

### Community 82 - "UpdateInvitationDesignDto"
Cohesion: 0.15
Nodes (4): DesignColorsDto, DesignLayerDto, ResetDesignDto, UpdateInvitationDesignDto

### Community 83 - "guests.service.ts"
Cohesion: 0.16
Nodes (9): GuestGroup, GuestGroupSchema, Guest, GuestSchema, GuestDoc, GuestGroupDoc, normalizeKey(), makeSubject() (+1 more)

### Community 84 - "HostInvitationsView.tsx"
Cohesion: 0.08
Nodes (57): InvitationsPage(), useHostSession(), HostCreateInvitationView(), cancel(), goTo(), navigate(), processInvitation(), resetForm() (+49 more)

### Community 85 - "env"
Cohesion: 0.33
Nodes (6): env, CI, NEXT_PUBLIC_ADMIN_URL, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WEB_URL, NEXT_TELEMETRY_DISABLED

### Community 86 - "env"
Cohesion: 0.14
Nodes (14): CORS_ORIGINS, FONT_TEST_MONGODB_URI, GOOGLE_FONTS_API_KEY, JWT_SECRET, LOCALE_TEST_URL, MONGODB_URI, NODE_ENV, PAYMENT_DATABASE_URL (+6 more)

### Community 87 - "app.module.ts"
Cohesion: 0.07
Nodes (13): AppModule, AllExceptionsFilter, LoggingInterceptor, DatabaseModule, createModule(), CategorySchema, bootstrap(), CategoriesModule (+5 more)

### Community 88 - "bakong.spec.ts"
Cohesion: 0.19
Nodes (10): bakong-khqr@^1.0.20, AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, config, gateway, hash (+2 more)

### Community 89 - "ci.yml"
Cohesion: 0.18
Nodes (10): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+2 more)

### Community 90 - "CategoryFormModal.tsx"
Cohesion: 0.32
Nodes (11): CategoryFormModal(), handleNameEnChange(), handleSubmit(), CategoryFormModalProps, FieldErrors, inputClassName(), toSlug(), validateEnglishText() (+3 more)

### Community 91 - "AdminOverview.tsx"
Cohesion: 0.15
Nodes (18): AdminOverviewPage(), AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard() (+10 more)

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

### Community 99 - "FontSelectionDto"
Cohesion: 0.08
Nodes (4): CreateFontDto, FontSelectionDto, UpdateFontDto, UpdateFontStatusDto

### Community 100 - "invitation.schema.ts"
Cohesion: 0.29
Nodes (12): paletteIds, titleFonts, Activity, Appearance, AppearanceSchema, EventDetails, Invitation, InvitationDesign (+4 more)

### Community 102 - "create-category.dto.ts"
Cohesion: 0.18
Nodes (6): BilingualTextDto, HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX

### Community 103 - "Progress on 21 December 2026"
Cohesion: 0.05
Nodes (34): Code-defined designs, Programme and venue data, Publication and guest access, Rendering and publication boundaries, Current boundaries, Editing and managing built-in invitations, Guest page sections, Host workflow (+26 more)

### Community 104 - "integration"
Cohesion: 0.50
Nodes (4): name, runs-on, timeout-minutes, integration

### Community 105 - "include"
Cohesion: 0.33
Nodes (6): app, directory, include, strategy, fail-fast, matrix

### Community 106 - "categories.service.ts"
Cohesion: 0.21
Nodes (10): BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, Category, CategoryDocument, DEFAULT_CATEGORIES, SeedCategoryInput, CategoriesListResponse (+2 more)

### Community 107 - "TemplateEditor"
Cohesion: 0.12
Nodes (8): TemplateEditor(), handleReset(), handleSave(), buildStarterTemplateDesign(), createStarterDesign(), pickStarterPalette(), saveDemoDesign(), saveInvitationDesign()

### Community 108 - "Proposal and Architecture Design"
Cohesion: 0.13
Nodes (14): 1. The problem and the users, 2. Features, 3. Architecture, 4. AWS services, 5. Cost estimate, 6. Team and roles, 7. Risks, 8. Plan until the next milestone (+6 more)

### Community 111 - "editor.ts"
Cohesion: 0.21
Nodes (14): EditorPage(), EditorPageContent(), ElementsPanel(), ElementsPanelProps, DEMO_INVITATION, EditableInvitationEvent, ELEMENT_PRESETS, ElementPreset (+6 more)

### Community 114 - "ASSET_MANIFEST.md"
Cohesion: 0.50
Nodes (3): Bundled invitation assets, Original built-in artwork, Production briefs for the first 80 missing assets

### Community 120 - "PT-038 · Host cart and manual QR payment"
Cohesion: 0.33
Nodes (5): PT-038 · Host cart and manual QR payment, Reconciliation, REST API, Setup, Verification

### Community 124 - "invite/[slug]/page.tsx"
Cohesion: 0.22
Nodes (12): generateStaticParams(), ShortInviteParams, ShortInviteRedirectPage(), generateStaticParams(), InvitePageParams, LiveInvitation(), PublicGuestInvitationPage(), DEFAULT_SAMPLE_SLUG (+4 more)

### Community 126 - "catalog.ts"
Cohesion: 0.33
Nodes (5): Frame, Layer, LotusDesign, royalLotus, TemplateDocument

### Community 127 - "Template design and host copies"
Cohesion: 0.40
Nodes (4): Admin, Host, Sharing and verification, Template design and host copies

### Community 132 - "km.ts"
Cohesion: 0.38
Nodes (4): Translate a page, Web localization, en, km

## Knowledge Gaps
- **10 isolated node(s):** `khqrData`, `Asset License Traceability`, `Local Three-Service Development`, `PostgreSQL Design Notation`, `Host and Guest Database Design Spreadsheet` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 898 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `mongoose` connect `auth.controller.ts` to `backend/package.json`, `invitation.schema.ts`, `fonts.service.ts`, `@nestjs/common`, `categories.service.ts`, `mongoose`, `FontsService`, `guests.service.ts`, `InvitationDraftsService`, `app.module.ts`, `seed-admin.ts`, `OrdersService`, `dependencies`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `khqrData`, `Asset License Traceability`, `Local Three-Service Development` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.10476190476190476 - nodes in this community are weakly interconnected._
- **Why does `NestJS REST API` connect `NestJS REST API` to `MVP Scope (draft)`, `PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned)`, `M11 Cart, payment and plans (MVP requirement)`, `app.module.ts`, `Planned Invitations Module`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05224963715529753 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `google-fonts.service.ts`, `backend/package.json`, `FontSelectionDto`, `fonts.service.ts`, `categories.service.ts`, `PreviewAuditDto`, `mongoose`, `FontsService`, `guests.service.ts`, `auth.controller.ts`, `app.module.ts`, `InvitationDraftsService`, `OrdersService`, `UpdateHostProfileDto`, `dependencies`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
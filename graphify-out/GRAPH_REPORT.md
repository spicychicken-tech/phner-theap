# Graph Report - phner-theap  (2026-12-13)

## Corpus Check
- 147 files · ~48,037 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 6, .example 3)

## Summary
- 1228 nodes · 2611 edges · 64 communities (46 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 63 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fc6c11b4`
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
- categories.service.ts
- Admin TypeScript Configuration
- Web TypeScript Configuration
- Host and Guest ERD
- create-category.dto.ts
- Backend Package Scripts
- FontsService
- ref_next
- Backend Jest Configuration
- admin/src/lib/api-client.ts
- web/src/lib/auth.ts
- Nest CLI Configuration
- Frontend ESLint Configuration
- AuthController
- app.module.ts
- main.ts
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- mongodb
- M03 Templates (MVP requirement)
- layout/index.ts
- class-validator
- backend/eslint.config.mjs
- Roles
- AdminOverview.tsx
- UpdateFontAssignmentsDto
- CreateCategoryDto
- QueryCategoriesDto
- font-admin.guard.ts
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- auth.service.ts
- AuthService
- UpdateCategoryDto
- categories.controller.ts
- backend/package.json
- TokenService
- @nestjs/common
- admin-overview.ts
- admin/src/lib/auth.ts
- src/index.ts
- RegisterDto
- register.dto.ts
- fonts.e2e-spec.ts
- CategoryFormModal.tsx
- ResetPasswordDto
- BilingualTextDto
- ForgotPasswordDto
- prettier@^3.4.2
- ts-node@^10.9.2
- ts-loader@^9.5.2

## God Nodes (most connected - your core abstractions)
1. `@nestjs/common` - 33 edges
2. `NestJS REST API` - 27 edges
3. `class-validator` - 23 edges
4. `compilerOptions` - 22 edges
5. `Roles()` - 21 edges
6. `MVP Scope (draft)` - 21 edges
7. `CategoriesService` - 20 edges
8. `CreateCategoryDto` - 20 edges
9. `@nestjs/mongoose` - 20 edges
10. `UpdateCategoryDto` - 19 edges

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

## Communities (64 total, 18 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.22
Nodes (8): FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont, GoogleFontsResponse

### Community 2 - "devDependencies"
Cohesion: 0.10
Nodes (21): devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, jest@^30.0.0, @nestjs/schematics@^11.0.0, source-map-support@^0.5.21, tsconfig-paths@^4.2.0, @types/jest@^30.0.0 (+13 more)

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

### Community 8 - "categories.service.ts"
Cohesion: 0.05
Nodes (27): BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument, CategorySchema, NotificationPrefsField (+19 more)

### Community 9 - "Admin TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Web TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Host and Guest ERD"
Cohesion: 0.17
Nodes (17): Host and Guest Database Design, Host and Guest Database Design Spreadsheet, PostgreSQL Design Notation, ceremony_types, email_logs, Host and Guest ERD, guest_groups, guest_messages (+9 more)

### Community 12 - "create-category.dto.ts"
Cohesion: 0.23
Nodes (9): HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, CategoryStatusFilter, class-transformer, class-validator (+1 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.13
Nodes (8): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight(), TypographyService

### Community 15 - "ref_next"
Cohesion: 0.08
Nodes (32): nextConfig, metadata, nextConfig, Translate a page, Web localization, GlobalNotFound(), metadata, generateMetadata() (+24 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.12
Nodes (28): AdminCategoriesPage(), metadata, CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus(), persistReorderedList() (+20 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.07
Nodes (48): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, LoginForm(), handleSubmit(), validate(), LoginPage() (+40 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 22 - "app.module.ts"
Cohesion: 0.07
Nodes (11): AppModule, AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, DatabaseModule, AuthModule, CategoriesModule (+3 more)

### Community 23 - "main.ts"
Cohesion: 0.31
Nodes (3): AllExceptionsFilter, LoggingInterceptor, bootstrap()

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (20): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned), PT-024 Admin: Khmer content (planned) (+12 more)

### Community 25 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2, @nestjs/core@^11.0.1 (+11 more)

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

### Community 30 - "layout/index.ts"
Cohesion: 0.18
Nodes (18): AdminLocale, AdminLocaleContext, AdminLocaleContextValue, AdminLocaleProvider(), useAdminLocale(), ADMIN_NAV_ITEMS, AdminNavItem, resolveAdminHeaderTitle() (+10 more)

### Community 31 - "class-validator"
Cohesion: 0.07
Nodes (7): BrowseFontsDto, FONT_SORTS, CreateFontDto, FontSelectionDto, QueryFontDto, UpdateFontDto, UpdateFontStatusDto

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "AdminOverview.tsx"
Cohesion: 0.13
Nodes (16): AdminOverviewPage(), AdminOverview(), AdminOverviewProps, formatChange(), formatDate(), formatMetricValue(), InvitationChart(), MetricCard() (+8 more)

### Community 38 - "font-admin.guard.ts"
Cohesion: 0.27
Nodes (5): ROLES_KEY, UserRole, FontAdminGuard, verifyToken(), @nestjs/core

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

### Community 40 - "fonts.service.ts"
Cohesion: 0.14
Nodes (13): FontAssignmentDto, FONT_ROLES, FontAssignment, FontAssignmentSchema, FontRole, Font, FontDocument, FontSchema (+5 more)

### Community 41 - "M11 Cart, payment and plans (MVP requirement)"
Cohesion: 0.24
Nodes (10): M11 Cart, payment and plans (MVP requirement), Planned Dashboard Module, Planned Orders Module, Planned Plans Module, PT-038 Host: Cart and payment (planned), PT-044 Admin: Orders and payments (planned), PT-047 Admin: Plans (free, subscription, one-time) (planned), PT-048 Host: Dashboard (real data) (planned) (+2 more)

### Community 42 - "auth.service.ts"
Cohesion: 0.09
Nodes (6): AuthSessionResult, ForgotPasswordResult, LoginDto, VerifyResetCodeDto, MailService, @nestjs/config

### Community 46 - "backend/package.json"
Cohesion: 0.12
Nodes (16): author, description, @eslint/eslintrc@^3.2.0, @nestjs/cli@^11.0.0, ts-jest@^29.2.5, @types/express@^5.0.0, @types/node@^24.0.0, @types/node (+8 more)

### Community 47 - "TokenService"
Cohesion: 0.15
Nodes (7): UserDocument, UserRole, AUTH_COOKIE_NAME, base64UrlDecode(), base64UrlEncode(), JwtPayload, TokenService

### Community 48 - "@nestjs/common"
Cohesion: 0.20
Nodes (7): CurrentUser, AuthenticatedUser, JwtAuthGuard, RolesGuard, UserLanguage, UserStatus, @nestjs/common

### Community 49 - "admin-overview.ts"
Cohesion: 0.34
Nodes (14): AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange(), asFiniteNumber(), asRecord(), asString() (+6 more)

### Community 50 - "admin/src/lib/auth.ts"
Cohesion: 0.25
Nodes (11): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), handleSignOut(), AdminUser, checkAdminSession() (+3 more)

### Community 51 - "src/index.ts"
Cohesion: 0.43
Nodes (5): ApiHealthResponse, BilingualText, BRAND_PALETTE, TEMPLATE_PALETTES, TemplatePalette

### Community 53 - "register.dto.ts"
Cohesion: 0.18
Nodes (5): ChangePasswordDto, PHONE_MESSAGE, PHONE_REGEX, STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX

### Community 54 - "fonts.e2e-spec.ts"
Cohesion: 0.17
Nodes (8): @nestjs/throttler@^6.4.0, @nestjs/testing@^11.0.1, supertest@^7.0.0, khmer, roboto, @nestjs/testing, @nestjs/throttler, supertest

### Community 55 - "CategoryFormModal.tsx"
Cohesion: 0.32
Nodes (11): CategoryFormModal(), handleNameEnChange(), handleSubmit(), CategoryFormModalProps, FieldErrors, inputClassName(), toSlug(), validateEnglishText() (+3 more)

## Knowledge Gaps
- **9 isolated node(s):** `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability`, `Local Three-Service Development` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 418 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `M14 Admin pages (MVP requirement)`, `M11 Cart, payment and plans (MVP requirement)`, `app.module.ts`, `main.ts`, `Planned Invitations Module`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **What connects `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `Admin Next.js Frontend` connect `NestJS REST API` to `admin/src/lib/api-client.ts`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `google-fonts.service.ts`, `font-admin.guard.ts`, `categories.service.ts`, `fonts.service.ts`, `auth.service.ts`, `categories.controller.ts`, `backend/package.json`, `TokenService`, `app.module.ts`, `main.ts`, `fonts.e2e-spec.ts`, `dependencies`, `class-validator`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
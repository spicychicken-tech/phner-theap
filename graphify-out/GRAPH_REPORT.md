# Graph Report - phner-theap  (2026-12-13)

## Corpus Check
- 147 files · ~48,233 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 6, .example 3)

## Summary
- 1227 nodes · 2610 edges · 64 communities (50 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 63 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `17dddaee`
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
- categories.service.ts
- Admin TypeScript Configuration
- Web TypeScript Configuration
- Host and Guest ERD
- create-category.dto.ts
- Backend Package Scripts
- FontsService
- config.ts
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
- categories.service.ts
- UpdateFontAssignmentsDto
- CreateCategoryDto
- QueryCategoriesDto
- font-admin.guard.ts
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- auth.controller.ts
- ref_next
- UpdateCategoryDto
- ReorderCategoriesDto
- @nestjs/common
- TokenService
- auth.module.ts
- token.service.ts
- schemas/index.ts
- src/index.ts
- RegisterDto
- [locale]/layout.tsx
- extractApiMessage
- @types/supertest@^7.0.0
- messages/index.ts
- LoginForm
- RegisterPage
- app/layout.tsx
- ts-node@^10.9.2
- @types/nodemailer@^8.0.2

## God Nodes (most connected - your core abstractions)
1. `@nestjs/common` - 33 edges
2. `NestJS REST API` - 27 edges
3. `class-validator` - 23 edges
4. `compilerOptions` - 22 edges
5. `Roles()` - 21 edges
6. `MVP Scope (draft)` - 21 edges
7. `@nestjs/mongoose` - 20 edges
8. `CategoriesService` - 20 edges
9. `CreateCategoryDto` - 20 edges
10. `@nestjs/swagger` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Shared Frontend Package` --conceptually_related_to--> `BilingualTextDto`  [INFERRED]
  docs/PROJECT_STRUCTURE.md → backend/src/common/dto/bilingual-text.dto.ts
- `Shared Frontend Package` --references--> `ApiHealthResponse`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts
- `Shared Frontend Package` --references--> `BilingualText`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts
- `Versioned REST API and Swagger` --references--> `@nestjs/swagger@^11.2.0`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/package.json
- `NestJS REST API` --references--> `AppModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/app.module.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (64 total, 14 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.22
Nodes (8): FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont, GoogleFontsResponse

### Community 2 - "backend/package.json"
Cohesion: 0.07
Nodes (41): author, description, devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, jest@^30.0.0, @nestjs/cli@^11.0.0 (+33 more)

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
Cohesion: 0.11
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

### Community 12 - "create-category.dto.ts"
Cohesion: 0.18
Nodes (10): HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, CategoryStatusFilter, UpdateCategoryStatusDto, class-transformer (+2 more)

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, format, lint, seed, seed:admin, start (+9 more)

### Community 14 - "FontsService"
Cohesion: 0.13
Nodes (8): catalogSummary(), FontsService, fontWeights(), installedView(), validateId(), validateSelection(), variantWeight(), TypographyService

### Community 15 - "config.ts"
Cohesion: 0.14
Nodes (18): nextConfig, GlobalNotFound(), metadata, LocalizedNotFound(), HomePage(), InvitationNotFound(), celebrationLinks, hostGuestLinks (+10 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.05
Nodes (69): AdminCategoriesPage(), metadata, AdminOverviewPage(), CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus() (+61 more)

### Community 18 - "web/src/lib/auth.ts"
Cohesion: 0.15
Nodes (16): HostLayout(), handleSignOut(), API_BASE_URL, ApiError, apiFetch(), getBackendHealth(), AuthResponse, AuthUser (+8 more)

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "AuthController"
Cohesion: 0.07
Nodes (8): CurrentUser, AuthController, AuthService, ChangePasswordDto, ForgotPasswordDto, ResetPasswordDto, VerifyResetCodeDto, scryptAsync

### Community 22 - "app.module.ts"
Cohesion: 0.11
Nodes (10): AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, DatabaseModule, FontsModule, khmer, roboto (+2 more)

### Community 23 - "main.ts"
Cohesion: 0.23
Nodes (4): AppModule, AllExceptionsFilter, LoggingInterceptor, bootstrap()

### Community 24 - "Planned Invitations Module"
Cohesion: 0.22
Nodes (20): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-022 Guest: Invitation page (planned), PT-024 Admin: Khmer content (planned) (+12 more)

### Community 25 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2, @nestjs/core@^11.0.1 (+12 more)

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
Cohesion: 0.12
Nodes (29): AdminLoginForm(), handleSubmit(), AdminLoginPage(), BiMsg, AdminPanelLayout(), AdminLocale, AdminLocaleContext, AdminLocaleContextValue (+21 more)

### Community 31 - "class-validator"
Cohesion: 0.07
Nodes (7): BrowseFontsDto, FONT_SORTS, CreateFontDto, FontSelectionDto, QueryFontDto, UpdateFontDto, UpdateFontStatusDto

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 34 - "categories.service.ts"
Cohesion: 0.14
Nodes (13): BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument, CategorySchema, DEFAULT_CATEGORIES (+5 more)

### Community 37 - "QueryCategoriesDto"
Cohesion: 0.13
Nodes (3): PaginationQueryDto, escapeRegex(), QueryCategoriesDto

### Community 38 - "font-admin.guard.ts"
Cohesion: 0.24
Nodes (6): ROLES_KEY, UserRole, FontAdminGuard, verifyToken(), @nestjs/common, @nestjs/core

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

### Community 40 - "fonts.service.ts"
Cohesion: 0.14
Nodes (13): FontAssignmentDto, FONT_ROLES, FontAssignment, FontAssignmentSchema, FontRole, Font, FontDocument, FontSchema (+5 more)

### Community 41 - "M11 Cart, payment and plans (MVP requirement)"
Cohesion: 0.24
Nodes (10): M11 Cart, payment and plans (MVP requirement), Planned Dashboard Module, Planned Orders Module, Planned Plans Module, PT-038 Host: Cart and payment (planned), PT-044 Admin: Orders and payments (planned), PT-047 Admin: Plans (free, subscription, one-time) (planned), PT-048 Host: Dashboard (real data) (planned) (+2 more)

### Community 42 - "auth.controller.ts"
Cohesion: 0.15
Nodes (10): AuthenticatedUser, JwtAuthGuard, UserLanguage, AuthSessionResult, ForgotPasswordResult, LoginDto, PHONE_MESSAGE, PHONE_REGEX (+2 more)

### Community 43 - "ref_next"
Cohesion: 0.22
Nodes (13): ForgotPasswordPage(), handleSubmit(), BiMsg, LoginErrors, BiMsg, RegisterErrors, BiMsg, AuthCard() (+5 more)

### Community 47 - "TokenService"
Cohesion: 0.18
Nodes (3): base64UrlDecode(), base64UrlEncode(), TokenService

### Community 48 - "auth.module.ts"
Cohesion: 0.14
Nodes (3): RolesGuard, AuthModule, MailService

### Community 49 - "token.service.ts"
Cohesion: 0.18
Nodes (8): UserRole, hashPassword(), loadRootEnv(), main(), scryptAsync, AUTH_COOKIE_NAME, JwtPayload, nextConfig

### Community 50 - "schemas/index.ts"
Cohesion: 0.35
Nodes (8): NotificationPrefsField, NotificationPrefsFieldSchema, PasswordResetField, PasswordResetFieldSchema, User, UserDocument, UserSchema, UserStatus

### Community 51 - "src/index.ts"
Cohesion: 0.43
Nodes (5): ApiHealthResponse, BilingualText, BRAND_PALETTE, TEMPLATE_PALETTES, TemplatePalette

### Community 53 - "[locale]/layout.tsx"
Cohesion: 0.32
Nodes (6): generateMetadata(), RootLayout(), generateMetadata(), getRouteLocale(), LocaleParams, getMessages()

### Community 54 - "extractApiMessage"
Cohesion: 0.33
Nodes (10): ResetPasswordForm(), handleSetNewPassword(), handleVerifyCode(), ResetPasswordPage(), HostDashboardPage(), handleRenewPassword(), changePassword(), extractApiMessage() (+2 more)

### Community 56 - "messages/index.ts"
Cohesion: 0.36
Nodes (5): Translate a page, Web localization, en, messages, km

### Community 57 - "LoginForm"
Cohesion: 0.47
Nodes (5): LoginForm(), handleSubmit(), validate(), LoginPage(), loginUser()

### Community 58 - "RegisterPage"
Cohesion: 0.60
Nodes (4): RegisterPage(), handleSubmit(), validate(), registerHost()

## Knowledge Gaps
- **9 isolated node(s):** `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability`, `Local Three-Service Development` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 417 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `M14 Admin pages (MVP requirement)`, `M11 Cart, payment and plans (MVP requirement)`, `main.ts`, `Planned Invitations Module`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.209) - this node is a cross-community bridge._
- **What connects `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `font-admin.guard.ts` to `google-fonts.service.ts`, `backend/package.json`, `categories.service.ts`, `fonts.service.ts`, `auth.controller.ts`, `create-category.dto.ts`, `@nestjs/common`, `auth.module.ts`, `token.service.ts`, `app.module.ts`, `main.ts`, `dependencies`, `class-validator`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Should `backend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06736353077816493 - nodes in this community are weakly interconnected._
- **Why does `Admin Next.js Frontend` connect `NestJS REST API` to `admin/src/lib/api-client.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
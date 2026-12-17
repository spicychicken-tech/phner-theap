# Graph Report - phner-theap  (2026-12-12)

## Corpus Check
- 111 files · ~37,319 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 6, .example 1)

## Summary
- 979 nodes · 1952 edges · 56 communities (40 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d2ad3d6e`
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
- FontsController
- SiteHeader.tsx
- Backend Jest Configuration
- admin/src/lib/api-client.ts
- Web API Client
- Nest CLI Configuration
- Frontend ESLint Configuration
- admin-overview.ts
- app.module.ts
- main.ts
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- mongodb
- M03 Templates (MVP requirement)
- backend/package.json
- class-validator
- backend/eslint.config.mjs
- QueryFontDto
- UpdateFontDto
- UpdateFontAssignmentsDto
- CreateCategoryDto
- QueryCategoriesDto
- update-font-assignments.dto.ts
- Font management API
- fonts.service.ts
- M11 Cart, payment and plans (MVP requirement)
- @nestjs/cli@^11.0.0
- @nestjs/schematics@^11.0.0
- UpdateCategoryDto
- categories.controller.ts
- @nestjs/common
- fonts.e2e-spec.ts
- @types/express@^5.0.0
- FontAssignment
- BilingualTextDto
- src/index.ts
- eslint-config-prettier@^10.0.1
- jest@^30.0.0
- ts-jest@^29.2.5
- @types/jest@^30.0.0

## God Nodes (most connected - your core abstractions)
1. `NestJS REST API` - 27 edges
2. `@nestjs/common` - 25 edges
3. `compilerOptions` - 22 edges
4. `MVP Scope (draft)` - 21 edges
5. `CategoriesService` - 20 edges
6. `CreateCategoryDto` - 20 edges
7. `UpdateCategoryDto` - 19 edges
8. `FontsController` - 19 edges
9. `Project Plan v1.0` - 19 edges
10. `Roles()` - 18 edges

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

## Communities (56 total, 16 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "google-fonts.service.ts"
Cohesion: 0.22
Nodes (8): FontSort, CatalogEntry, FontCacheService, GoogleFontsService, isGoogleFont(), font, GoogleFont, GoogleFontsResponse

### Community 2 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, eslint@^9.18.0, @eslint/eslintrc@^3.2.0, supertest@^7.0.0, ts-loader@^9.5.2, ts-node@^10.9.2, tsconfig-paths@^4.2.0, @types/node@^24.0.0 (+9 more)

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
Nodes (24): ROLES_KEY, UserRole, BilingualDescriptionField, BilingualDescriptionFieldSchema, BilingualTextField, BilingualTextFieldSchema, Category, CategoryDocument (+16 more)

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
Cohesion: 0.36
Nodes (7): HAS_ENGLISH_LETTER_REGEX, HAS_KHMER_CHAR_REGEX, KHMER_SCRIPT_REGEX, NO_ENGLISH_LETTER_REGEX, NO_KHMER_SCRIPT_REGEX, class-transformer, @nestjs/swagger

### Community 13 - "Backend Package Scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, format, lint, seed, start, start:debug (+8 more)

### Community 14 - "FontsController"
Cohesion: 0.07
Nodes (11): Roles(), BrowseFontsDto, FontsController, catalogSummary(), FontsService, fontWeights(), installedView(), validateId() (+3 more)

### Community 15 - "SiteHeader.tsx"
Cohesion: 0.10
Nodes (22): nextConfig, metadata, nextConfig, generateMetadata(), LocaleParams, RootLayout(), HomePage(), celebrationLinks (+14 more)

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "admin/src/lib/api-client.ts"
Cohesion: 0.06
Nodes (66): AdminCategoriesPage(), metadata, AdminPanelLayout(), CategoriesDirectory(), handleConfirmDelete(), handleMoveOrder(), handleSaveCategory(), handleToggleStatus() (+58 more)

### Community 18 - "Web API Client"
Cohesion: 0.31
Nodes (6): API_BASE_URL, ApiError, apiFetch(), getBackendHealth(), ApiHealthResponse, BilingualText

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 21 - "admin-overview.ts"
Cohesion: 0.15
Nodes (22): AdminOverviewPage(), AdminOverview(), AdminOverviewProps, AdminOverviewValidationError, asArray(), asCount(), asCountChange(), asFiniteChange() (+14 more)

### Community 22 - "app.module.ts"
Cohesion: 0.15
Nodes (6): AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, DatabaseModule, HealthModule

### Community 23 - "main.ts"
Cohesion: 0.22
Nodes (4): AppModule, AllExceptionsFilter, LoggingInterceptor, bootstrap()

### Community 24 - "Planned Invitations Module"
Cohesion: 0.24
Nodes (18): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-024 Admin: Khmer content (planned), PT-026 Host: Template editor (canvas, text, colours) (planned) (+10 more)

### Community 25 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, class-transformer@^0.5.1, class-validator@^0.14.1, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2, @nestjs/core@^11.0.1 (+9 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.22
Nodes (21): M01 Two sites and one database (MVP requirement), M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), PT-001 Kick-off meeting (planned), PT-002 Project structure: main site, admin site, shared database code (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned) (+13 more)

### Community 27 - "PT-036 Guest: Open invitation by link or QR (real data) (planned)"
Cohesion: 0.18
Nodes (15): M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M10 Reminders and alert emails (MVP requirement), Planned Guests Module, Planned Reminders Module, Planned Rsvps Module, Planned Wishes Module, PT-032 Host: Guests (add, import, groups, plus-ones) (planned) (+7 more)

### Community 28 - "mongodb"
Cohesion: 0.07
Nodes (26): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, interval, retries, test, timeout, container_name (+18 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.39
Nodes (10): M03 Templates (MVP requirement), Planned Templates Module, PT-019 Admin: Templates (planned), PT-030 Admin: Templates management (planned), PT-052 Admin: New templates (graduation, Khmer New Year, memorial, anniversary) (planned), PT-053 Admin: New templates (birthday, house blessing, baby celebration, corporate event) (planned), PT-054 Admin: New templates (modern minimalist) (planned), PT-055 Admin: New templates (wedding, engagement, monk ordination, merit-making, general) (planned) (+2 more)

### Community 30 - "backend/package.json"
Cohesion: 0.13
Nodes (14): author, description, @nestjs/testing@^11.0.1, prettier@^3.4.2, source-map-support@^0.5.21, typescript@^5.7.3, typescript, license (+6 more)

### Community 31 - "class-validator"
Cohesion: 0.13
Nodes (3): CreateFontDto, FontSelectionDto, class-validator

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 33 - "QueryFontDto"
Cohesion: 0.16
Nodes (3): FONT_SORTS, QueryFontDto, UpdateFontStatusDto

### Community 37 - "QueryCategoriesDto"
Cohesion: 0.14
Nodes (3): PaginationQueryDto, CategoryStatusFilter, QueryCategoriesDto

### Community 38 - "update-font-assignments.dto.ts"
Cohesion: 0.40
Nodes (3): FontAssignmentDto, FONT_ROLES, FontRole

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

### Community 40 - "fonts.service.ts"
Cohesion: 0.35
Nodes (8): FontAssignmentSchema, Font, FontDocument, FontSchema, FONT_SETTINGS_ID, FontSettingsSchema, mongoose, @nestjs/mongoose

### Community 41 - "M11 Cart, payment and plans (MVP requirement)"
Cohesion: 0.24
Nodes (10): M11 Cart, payment and plans (MVP requirement), Planned Dashboard Module, Planned Orders Module, Planned Plans Module, PT-038 Host: Cart and payment (planned), PT-044 Admin: Orders and payments (planned), PT-047 Admin: Plans (free, subscription, one-time) (planned), PT-048 Host: Dashboard (real data) (planned) (+2 more)

### Community 47 - "fonts.e2e-spec.ts"
Cohesion: 0.20
Nodes (5): @nestjs/throttler@^6.4.0, FontsModule, khmer, roboto, @nestjs/throttler

### Community 51 - "src/index.ts"
Cohesion: 0.43
Nodes (5): ApiHealthResponse, BilingualText, BRAND_PALETTE, TEMPLATE_PALETTES, TemplatePalette

## Knowledge Gaps
- **9 isolated node(s):** `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability`, `Local Three-Service Development` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 337 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `M14 Admin pages (MVP requirement)`, `M11 Cart, payment and plans (MVP requirement)`, `main.ts`, `Planned Invitations Module`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.219) - this node is a cross-community bridge._
- **What connects `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `Admin Next.js Frontend` connect `NestJS REST API` to `admin/src/lib/api-client.ts`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `Engineering Architecture` connect `NestJS REST API` to `MVP Scope (draft)`, `PT-002 Project structure: main site, admin site, shared database code (planned)`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `Admin Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
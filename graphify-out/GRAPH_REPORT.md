# Graph Report - phner-theap  (2026-12-10)

## Corpus Check
- 71 files · ~18,807 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 6, .example 1)

## Summary
- 717 nodes · 1309 edges · 51 communities (32 shown, 19 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2f74eae0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MVP Scope (draft)
- fonts.service.ts
- devDependencies
- M14 Admin pages (MVP requirement)
- Admin Package Dependencies
- Web Package Dependencies
- NestJS REST API
- Backend TypeScript Configuration
- mongo-express
- Admin TypeScript Configuration
- Web TypeScript Configuration
- Host and Guest ERD
- fonts.controller.ts
- Backend Package Scripts
- FontsController
- Next.js Layouts and Configuration
- Backend Jest Configuration
- Admin API Client
- Web API Client
- Nest CLI Configuration
- Frontend ESLint Configuration
- main.ts
- Planned Invitations Module
- dependencies
- PT-002 Project structure: main site, admin site, shared database code (planned)
- PT-036 Guest: Open invitation by link or QR (real data) (planned)
- mongodb
- M03 Templates (MVP requirement)
- backend/package.json
- FontSelectionDto
- backend/eslint.config.mjs
- QueryFontDto
- UpdateFontDto
- UpdateFontAssignmentsDto
- Planned Sprint 0
- PaginationQueryDto
- update-font-assignments.dto.ts
- Font management API
- CreateFontDto
- @eslint/eslintrc@^3.2.0
- @nestjs/cli@^11.0.0
- @nestjs/schematics@^11.0.0
- @nestjs/testing
- source-map-support@^0.5.21
- ts-node@^10.9.2
- tsconfig-paths@^4.2.0
- @types/express@^5.0.0
- @types/supertest@^7.0.0
- typescript@^5.7.3

## God Nodes (most connected - your core abstractions)
1. `NestJS REST API` - 27 edges
2. `compilerOptions` - 22 edges
3. `MVP Scope (draft)` - 21 edges
4. `@nestjs/common` - 20 edges
5. `FontsController` - 20 edges
6. `Project Plan v1.0` - 19 edges
7. `FontsService` - 18 edges
8. `TypographyService` - 17 edges
9. `Roles()` - 16 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `NestJS REST API` --references--> `AppModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/app.module.ts
- `Planned Role and Plan Guards` --references--> `Roles()`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/common/decorators/roles.decorator.ts
- `Shared Frontend Package` --conceptually_related_to--> `BilingualTextDto`  [INFERRED]
  docs/PROJECT_STRUCTURE.md → backend/src/common/dto/bilingual-text.dto.ts
- `Shared MongoDB Database` --references--> `DatabaseModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/database/database.module.ts
- `Shared Frontend Package` --references--> `ApiHealthResponse`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → frontend/shared/src/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (51 total, 19 thin omitted)

### Community 0 - "MVP Scope (draft)"
Cohesion: 0.11
Nodes (12): AI Engineering Instructions, M06 Map and location (MVP requirement), M09 Gift QR (MVP requirement), MVP Scope (draft), Team Charter, Feature Freeze on 19 January 2027, Final Delivery on 22 January 2027, GIC ITC Course Progress Tracker (+4 more)

### Community 1 - "fonts.service.ts"
Cohesion: 0.05
Nodes (33): @nestjs/throttler@^6.4.0, AppEnvConfig, readString(), validateEnv(), DEFAULT_GOOGLE_FONTS_URL, DatabaseModule, FontSort, CatalogEntry (+25 more)

### Community 2 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, prettier@^3.4.2, supertest@^7.0.0, ts-jest@^29.2.5, @types/jest@^30.0.0, @types/node@^24.0.0 (+7 more)

### Community 3 - "M14 Admin pages (MVP requirement)"
Cohesion: 0.25
Nodes (14): M02 Accounts (MVP requirement), M14 Admin pages (MVP requirement), Planned Auth Module, Planned Categories Module, Planned Users Module, PT-008 Admin: Categories (planned), PT-009 Host and Guest: Authentication (sign in, sign up, forgot password, renew password, sign out) (planned), PT-017 Admin: Sign in (planned) (+6 more)

### Community 4 - "Admin Package Dependencies"
Cohesion: 0.07
Nodes (35): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+27 more)

### Community 5 - "Web Package Dependencies"
Cohesion: 0.07
Nodes (35): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+27 more)

### Community 6 - "NestJS REST API"
Cohesion: 0.06
Nodes (40): @nestjs/swagger@^11.2.0, BilingualTextDto, services, volumes, phner_theap_mongo_data, M11 Cart, payment and plans (MVP requirement), Admin Next.js Frontend, Planned Dashboard Module (+32 more)

### Community 7 - "Backend TypeScript Configuration"
Cohesion: 0.08
Nodes (24): exclude, extends, compilerOptions, allowSyntheticDefaultImports, baseUrl, declaration, emitDecoratorMetadata, esModuleInterop (+16 more)

### Community 8 - "mongo-express"
Cohesion: 0.18
Nodes (11): mongodb, ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_URL, container_name, depends_on, environment, image, ports (+3 more)

### Community 9 - "Admin TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Web TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Host and Guest ERD"
Cohesion: 0.17
Nodes (17): Host and Guest Database Design, Host and Guest Database Design Spreadsheet, PostgreSQL Design Notation, ceremony_types, email_logs, Host and Guest ERD, guest_groups, guest_messages (+9 more)

### Community 12 - "fonts.controller.ts"
Cohesion: 0.26
Nodes (5): class-transformer@^0.5.1, FONT_SORTS, UpdateFontStatusDto, class-transformer, class-validator

### Community 13 - "Backend Package Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, format, lint, start, start:debug, start:dev (+7 more)

### Community 14 - "FontsController"
Cohesion: 0.07
Nodes (11): Roles(), BrowseFontsDto, FontsController, catalogSummary(), FontsService, fontWeights(), installedView(), validateId() (+3 more)

### Community 15 - "Next.js Layouts and Configuration"
Cohesion: 0.15
Nodes (4): nextConfig, metadata, nextConfig, metadata

### Community 16 - "Backend Jest Configuration"
Cohesion: 0.22
Nodes (9): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, rootDir, testEnvironment, testRegex, transform (+1 more)

### Community 17 - "Admin API Client"
Cohesion: 0.31
Nodes (6): adminApiFetch(), API_BASE_URL, ApiError, getBackendHealth(), ApiHealthResponse, BilingualText

### Community 18 - "Web API Client"
Cohesion: 0.31
Nodes (6): API_BASE_URL, ApiError, apiFetch(), getBackendHealth(), ApiHealthResponse, BilingualText

### Community 19 - "Nest CLI Configuration"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 23 - "main.ts"
Cohesion: 0.11
Nodes (10): @nestjs/core@^11.0.1, AppModule, ROLES_KEY, UserRole, AllExceptionsFilter, LoggingInterceptor, bootstrap(), FontAdminGuard (+2 more)

### Community 24 - "Planned Invitations Module"
Cohesion: 0.21
Nodes (21): M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M12 Download and print (MVP requirement), Planned Exports Module, Planned Invitations Module, PT-021 Host: Create invitation (planned), PT-024 Admin: Khmer content (planned), PT-026 Host: Template editor (canvas, text, colours) (planned) (+13 more)

### Community 25 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, class-validator@^0.14.1, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2, @nestjs/mongoose@^11.0.3, @nestjs/platform-express@^11.0.1 (+6 more)

### Community 26 - "PT-002 Project structure: main site, admin site, shared database code (planned)"
Cohesion: 0.32
Nodes (14): M13 Host pages (MVP requirement), M15 Public pages (MVP requirement), PT-002 Project structure: main site, admin site, shared database code (planned), PT-007 Design prototype templates (planned), PT-010 Host: Dashboard and my invitations (planned), PT-011 Host: Invitation preview (planned), PT-012 Host: Template list and preview (planned), PT-013 Host: Search templates (planned) (+6 more)

### Community 27 - "PT-036 Guest: Open invitation by link or QR (real data) (planned)"
Cohesion: 0.23
Nodes (11): M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M10 Reminders and alert emails (MVP requirement), Planned Guests Module, Planned Wishes Module, PT-032 Host: Guests (add, import, groups, plus-ones) (planned), PT-036 Guest: Open invitation by link or QR (real data) (planned), PT-040 Host: Reminders and alert emails (RSVP replies, event tomorrow, thank-you, history) (planned) (+3 more)

### Community 28 - "mongodb"
Cohesion: 0.17
Nodes (12): interval, retries, test, timeout, command, container_name, healthcheck, image (+4 more)

### Community 29 - "M03 Templates (MVP requirement)"
Cohesion: 0.39
Nodes (10): M03 Templates (MVP requirement), Planned Templates Module, PT-019 Admin: Templates (planned), PT-030 Admin: Templates management (planned), PT-052 Admin: New templates (graduation, Khmer New Year, memorial, anniversary) (planned), PT-053 Admin: New templates (birthday, house blessing, baby celebration, corporate event) (planned), PT-054 Admin: New templates (modern minimalist) (planned), PT-055 Admin: New templates (wedding, engagement, monk ordination, merit-making, general) (planned) (+2 more)

### Community 30 - "backend/package.json"
Cohesion: 0.18
Nodes (10): author, description, jest@^30.0.0, ts-loader@^9.5.2, license, name, private, version (+2 more)

### Community 32 - "backend/eslint.config.mjs"
Cohesion: 0.22
Nodes (8): @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2, globals@^17.0.0, typescript-eslint@^8.20.0, @eslint/js, eslint-plugin-prettier, globals, typescript-eslint

### Community 36 - "Planned Sprint 0"
Cohesion: 0.57
Nodes (7): M01 Two sites and one database (MVP requirement), PT-001 Kick-off meeting (planned), PT-003 Create GitHub repository (planned), PT-004 Write requirements and user stories (planned), PT-005 Design database: Admin (planned), PT-006 Design database: Host and Guest (planned), Planned Sprint 0

### Community 38 - "update-font-assignments.dto.ts"
Cohesion: 0.40
Nodes (3): FontAssignmentDto, FONT_ROLES, FontRole

### Community 39 - "Font management API"
Cohesion: 0.33
Nodes (5): Configuration, Examples, Font management API, Routes, Run and verify

## Knowledge Gaps
- **9 isolated node(s):** `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker`, `Asset License Traceability`, `Local Three-Service Development` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 265 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `NestJS REST API` to `fonts.service.ts`, `M14 Admin pages (MVP requirement)`, `main.ts`, `Planned Invitations Module`, `PT-036 Guest: Open invitation by link or QR (real data) (planned)`, `M03 Templates (MVP requirement)`?**
  _High betweenness centrality (0.214) - this node is a cross-community bridge._
- **What connects `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027`, `GIC ITC Course Progress Tracker` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MVP Scope (draft)` be split into smaller, more focused modules?**
  _Cohesion score 0.1067193675889328 - nodes in this community are weakly interconnected._
- **Why does `Engineering Architecture` connect `NestJS REST API` to `MVP Scope (draft)`, `fonts.service.ts`, `PT-002 Project structure: main site, admin site, shared database code (planned)`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `fonts.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05230678812812224 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `fonts.service.ts` to `dependencies`, `fonts.controller.ts`, `backend/package.json`, `main.ts`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
# Graph Report - phner-theap  (2026-12-08)

## Corpus Check
- Corpus is ~12,998 words - fits in a single context window. You may not need a graph.

## Summary
- 522 nodes · 832 edges · 23 communities (20 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Invitation MVP Roadmap
- NestJS Runtime and Health
- Backend Dependencies and Tooling
- Template and Admin Roadmap
- Admin Package Dependencies
- Web Package Dependencies
- Application Architecture
- Backend TypeScript Configuration
- Docker MongoDB Services
- Admin TypeScript Configuration
- Web TypeScript Configuration
- Host and Guest ERD
- DTO Validation and Transformation
- Backend Package Scripts
- Payments and Plans Roadmap
- Next.js Layouts and Configuration
- Backend Jest Configuration
- Admin API Client
- Web API Client
- Nest CLI Configuration
- Frontend ESLint Configuration

## God Nodes (most connected - your core abstractions)
1. `NestJS REST API` - 27 edges
2. `compilerOptions` - 22 edges
3. `MVP Scope (draft)` - 21 edges
4. `Project Plan v1.0` - 19 edges
5. `compilerOptions` - 16 edges
6. `compilerOptions` - 16 edges
7. `Engineering Architecture` - 16 edges
8. `scripts` - 15 edges
9. `Planned Invitations Module` - 15 edges
10. `PT-002 Project structure: main site, admin site, shared database code (planned)` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Shared Frontend Package` --conceptually_related_to--> `BilingualTextDto`  [INFERRED]
  docs/PROJECT_STRUCTURE.md → backend/src/common/dto/bilingual-text.dto.ts
- `Versioned REST API and Swagger` --references--> `@nestjs/swagger@^11.2.0`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/package.json
- `NestJS REST API` --references--> `AppModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/app.module.ts
- `Shared MongoDB Database` --references--> `DatabaseModule`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/database/database.module.ts
- `Backend Health Endpoint` --references--> `HealthController`  [EXTRACTED]
  docs/PROJECT_STRUCTURE.md → backend/src/modules/health/health.controller.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-event guest RSVP** — docs_database_host_guest_invitations, docs_database_host_guest_invitation_events, docs_database_host_guest_guests, docs_database_host_guest_rsvp_responses [EXTRACTED 1.00]
- **Two Next.js clients use one NestJS API and shared MongoDB database** — docs_project_structure_main_frontend, docs_project_structure_admin_frontend, docs_project_structure_nest_backend, docs_project_structure_shared_mongodb [EXTRACTED 1.00]

## Communities (23 total, 3 thin omitted)

### Community 0 - "Invitation MVP Roadmap"
Cohesion: 0.07
Nodes (45): AI Engineering Instructions, M04 Editor and invitation (MVP requirement), M05 Languages and events (MVP requirement), M06 Map and location (MVP requirement), M07 Guests and sharing (MVP requirement), M08 RSVP and wishes (MVP requirement), M09 Gift QR (MVP requirement), M10 Reminders and alert emails (MVP requirement) (+37 more)

### Community 1 - "NestJS Runtime and Health"
Cohesion: 0.05
Nodes (32): dependencies, helmet@^8.1.0, mongoose@^8.15.0, @nestjs/common@^11.0.1, @nestjs/config@^4.0.2, @nestjs/core@^11.0.1, @nestjs/mongoose@^11.0.3, @nestjs/platform-express@^11.0.1 (+24 more)

### Community 2 - "Backend Dependencies and Tooling"
Cohesion: 0.05
Nodes (53): author, description, devDependencies, eslint@^9.18.0, eslint-config-prettier@^10.0.1, @eslint/eslintrc@^3.2.0, @eslint/js@^9.18.0, eslint-plugin-prettier@^5.2.2 (+45 more)

### Community 3 - "Template and Admin Roadmap"
Cohesion: 0.10
Nodes (46): M01 Two sites and one database (MVP requirement), M02 Accounts (MVP requirement), M03 Templates (MVP requirement), M13 Host pages (MVP requirement), M14 Admin pages (MVP requirement), M15 Public pages (MVP requirement), Planned Auth Module, Planned Categories Module (+38 more)

### Community 4 - "Admin Package Dependencies"
Cohesion: 0.07
Nodes (35): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+27 more)

### Community 5 - "Web Package Dependencies"
Cohesion: 0.07
Nodes (35): dependencies, lucide-react@^0.511.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, devDependencies, eslint@^9, eslint-config-next@16.4.6 (+27 more)

### Community 6 - "Application Architecture"
Cohesion: 0.11
Nodes (25): Roles(), ROLES_KEY, UserRole, Admin Next.js Frontend, Plum and Champagne UI System, Planned Full-Screen Editor, Engineering Architecture, Planned Favorites Module (+17 more)

### Community 7 - "Backend TypeScript Configuration"
Cohesion: 0.08
Nodes (24): exclude, extends, compilerOptions, allowSyntheticDefaultImports, baseUrl, declaration, emitDecoratorMetadata, esModuleInterop (+16 more)

### Community 8 - "Docker MongoDB Services"
Cohesion: 0.11
Nodes (18): ME_CONFIG_BASICAUTH, ME_CONFIG_MONGODB_SERVER, container_name, depends_on, environment, image, ports, restart (+10 more)

### Community 9 - "Admin TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Web TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 11 - "Host and Guest ERD"
Cohesion: 0.17
Nodes (17): Host and Guest Database Design, Host and Guest Database Design Spreadsheet, PostgreSQL Design Notation, ceremony_types, email_logs, Host and Guest ERD, guest_groups, guest_messages (+9 more)

### Community 12 - "DTO Validation and Transformation"
Cohesion: 0.13
Nodes (6): class-transformer@^0.5.1, class-validator@^0.14.1, BilingualTextDto, PaginationQueryDto, class-transformer, class-validator

### Community 13 - "Backend Package Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, format, lint, start, start:debug, start:dev (+7 more)

### Community 14 - "Payments and Plans Roadmap"
Cohesion: 0.24
Nodes (11): M11 Cart, payment and plans (MVP requirement), Planned Dashboard Module, Planned Orders Module, Planned Plans Module, PT-038 Host: Cart and payment (planned), PT-044 Admin: Orders and payments (planned), PT-045 Admin: Overview (planned), PT-047 Admin: Plans (free, subscription, one-time) (planned) (+3 more)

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

## Knowledge Gaps
- **9 isolated node(s):** `Local Three-Service Development`, `Asset License Traceability`, `GIC ITC Course Progress Tracker`, `Feature Freeze on 19 January 2027`, `Final Delivery on 22 January 2027` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 189 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NestJS REST API` connect `Application Architecture` to `Invitation MVP Roadmap`, `NestJS Runtime and Health`, `Template and Admin Roadmap`, `Payments and Plans Roadmap`?**
  _High betweenness centrality (0.231) - this node is a cross-community bridge._
- **What connects `Local Three-Service Development`, `Asset License Traceability`, `GIC ITC Course Progress Tracker` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Invitation MVP Roadmap` be split into smaller, more focused modules?**
  _Cohesion score 0.0677555958862674 - nodes in this community are weakly interconnected._
- **Why does `Engineering Architecture` connect `Application Architecture` to `Invitation MVP Roadmap`, `Template and Admin Roadmap`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Should `NestJS Runtime and Health` be split into smaller, more focused modules?**
  _Cohesion score 0.05202661826981246 - nodes in this community are weakly interconnected._
- **Why does `Shared MongoDB Database` connect `Application Architecture` to `Docker MongoDB Services`, `NestJS Runtime and Health`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `Backend Dependencies and Tooling` be split into smaller, more focused modules?**
  _Cohesion score 0.053246753246753244 - nodes in this community are weakly interconnected._

## Extraction Health

- Graphify reported 2 dangling input edges and 9 edges collapsed because they shared an endpoint pair in the undirected graph.
- The AST extractor reported no symbols in `backend/eslint.config.mjs` and `backend/test/app.e2e-spec.ts`. File-level nodes are still present.
- Semantic coverage was complete for all 7 Markdown files and the ERD image.


`graphify-out/` was written into the Git working tree and appears in `git status`. [Graphify team workflows](https://docs.graphify.com/guides/team-workflows) explains how teams share or ignore the outputs.

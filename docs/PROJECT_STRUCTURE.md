# Phner Theap — Engineering Architecture & Project Structure

**Task:** `PT-002` (Project structure: main site, admin site, shared database code)  
**Team:** Spicy Chicken · IT Project Management (I5, 2026–2027 Semester 1)  
**Architecture:** Two Next.js Frontends (`frontend/web`, `frontend/admin`) + One NestJS Backend (`backend/`) + One MongoDB Database

> **Sync note:** `plan.md` and `README.md` currently mention *"only Next.js"*. Once this separated `frontend/` + `backend/` (NestJS) architecture is approved, update the Tools / Changes table in `README.md` and `plan.md` so all docs match.

---

## 1. System Architecture

```text
                       ┌──────────────────────────────────────────┐
                       │      Single Domain: phnertheap.com       │
                       └────────────────────┬─────────────────────┘
                                            │
              ┌─────────────────────────────┴─────────────────────────────┐
              ▼                                                           ▼
┌───────────────────────────────────────┐   ┌───────────────────────────────────────┐
│  frontend/web                         │   │  frontend/admin                       │
│  phnertheap.com  (localhost:3000)     │   │  admin.phnertheap.com (localhost:3001)│
│  Next.js App Router · Host & Guest    │   │  Next.js App Router · Admin Subdomain │
└──────────────────┬────────────────────┘   └───────────────────┬───────────────────┘
                   │         HTTPS / REST JSON + Cookies        │
                   └──────────────────────┬─────────────────────┘
                                          ▼
                   ┌────────────────────────────────────────────┐
                   │  backend/   api.phnertheap.com (:4000)     │
                   │  NestJS · TypeScript · Mongoose · Swagger  │
                   │  • /api/v1/health   (DB status)            │
                   │  • /api/v1/public/* (Guest — no auth)      │
                   │  • /api/v1/host/*   (role: host)           │
                   │  • /api/v1/admin/*  (role: admin)          │
                   └──────────────────────┬─────────────────────┘
                                          ▼
                   ┌────────────────────────────────────────────┐
                   │         MongoDB (One Shared Database)      │
                   └────────────────────────────────────────────┘
```

### Key Architectural Decisions
- **1 Domain, Free Subdomains:** Buy one domain (`phnertheap.com`). Point `phnertheap.com` → `frontend/web`, `admin.phnertheap.com` → `frontend/admin`, and `api.phnertheap.com` → `backend/`.
- **Strict Frontend / Backend Separation:** Frontends never connect to MongoDB directly. All business rules, auth, role guards (`host` vs. `admin`), and server-side plan limits live exclusively in `backend/`.
- **API Versioning & Docs:** All routes live under `/api/v1/*` with interactive Swagger documentation at `http://localhost:4000/api/docs`.

---

## 2. Repository Layout

```text
phner_theap/
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md      # Enforces PT-xxx task ID, test steps & proof
│   └── workflows/
│       └── ci.yml                    # Auto lint, typecheck & build on every PR to main
├── .vscode/
│   ├── extensions.json               # Recommended ESLint, Prettier, Tailwind extensions
│   └── settings.json                 # Format-on-save & consistent TypeScript workspace settings
├── .editorconfig                     # 2-space indent, UTF-8, LF line endings (Windows/macOS safe)
├── .gitignore                        # Ignores node_modules, .next, dist, .env*, logs
├── .nvmrc                            # Pins Node.js 22 LTS for all teammates
├── .prettierrc                       # Single code formatting config across frontend & backend
├── .prettierignore
├── .env.example                      # Safe env template (no real secrets)
├── docker-compose.yml                # Optional 1-command local MongoDB (+ Mongo Express UI)
├── package.json                      # Root npm workspaces + unified dev/build/lint/format scripts
│
├── frontend/                         # Next.js UI applications
│   ├── web/                          # Main site — Host & Guest (port 3000)
│   └── admin/                        # Admin site — separate subdomain (port 3001)
│
├── backend/                          # NestJS REST API + MongoDB/Mongoose (port 4000)
│
├── docs/                             # Project documentation
│   ├── PROJECT_STRUCTURE.md          # This file
│   ├── PRODUCT_SCOPE.md              # MVP scope (M01–M15) and out-of-scope list
│   ├── TEAM_CHARTER.md               # Purpose, roles, meetings, rules
│   └── database/                     # PT-005 (Admin) & PT-006 (Host & Guest) DB designs
│
├── plan.md                           # Master schedule (PT-001 to PT-056)
└── README.md                         # Overview, workflow & run instructions
```

---

## 3. Frontend Structure (`frontend/`)

Both apps are scaffolded via `create-next-app` (`TypeScript`, `Tailwind CSS`, `ESLint`, `App Router`, `src/`).  
**UI System:** Plum & Champagne palette (`#6B4FA0` Royal Plum, `#C9A24B` Champagne Gold, `#FBF9F5` Warm Ivory), 10 invitation palettes, **Inter + Noto Sans Khmer** (`next/font/google`), **Lucide** icons, **shadcn/ui** components.

### 3.1 Main Site (`frontend/web/` — Port `3000`)

```text
frontend/web/
├── package.json                      # next dev -p 3000
├── next.config.ts                    # transpiles @phner-theap/shared
├── eslint.config.mjs
├── tsconfig.json
└── src/
    ├── app/
    │   ├── layout.tsx                # Root layout (<html>, <body>, Inter + Noto Sans Khmer, @phner-theap/shared/theme.css)
    │   ├── (public)/                 # Guest routes (no login — shared Navbar + Footer)
    │   │   ├── page.tsx              # Public Home page / (PT-015, PT-016)
    │   │   ├── templates/            # Browse, search, filter, preview (PT-012, PT-013, PT-056)
    │   │   └── pricing/              # Plan comparison (PT-050)
    │   ├── (auth)/                   # Auth routes (PT-009)
    │   │   ├── login/
    │   │   ├── register/
    │   │   ├── forgot-password/
    │   │   └── reset-password/
    │   ├── (host)/                   # Protected Host routes (Host sidebar + login guard)
    │   │   ├── dashboard/            # Host dashboard & real stats (PT-010, PT-048)
    │   │   ├── invitations/          # Create, list, preview, edit, duplicate, restore, export (PT-011, PT-021, PT-033, PT-035, PT-039, PT-049)
    │   │   ├── guests/               # Guests, groups, import, plus-ones, personal QR (PT-032, PT-041)
    │   │   ├── reminders/            # Scheduled reminders, thank-you & email history (PT-040)
    │   │   ├── wishlist/             # Saved favorite templates (PT-034)
    │   │   ├── cart/                 # Cart, checkout, payment & orders (PT-038, PT-050)
    │   │   └── profile/              # Host profile, language & notification settings (PT-020)
    │   ├── editor/[id]/              # Full-screen canvas template editor — no Host sidebar (PT-026, PT-027, PT-031)
    │   └── invite/[publicId]/        # Full-screen guest invitation — no marketing navbar/footer (PT-014, PT-022, PT-036, PT-041–043, PT-051)
    ├── components/
    │   ├── ui/                       # Reusable primitives (shadcn/ui: Button, Input, Modal, Badge)
    │   ├── layout/                   # Navbar, Footer, HostSidebar, LanguageSwitcher (EN/KM)
    │   └── features/                 # Feature-scoped UI (templates/, editor/, invitation/, guests/)
    ├── lib/
    │   └── api-client.ts             # Typed fetch wrapper → NEXT_PUBLIC_API_URL (credentials + error normalization)
    └── types/                        # Re-exports shared types from @phner-theap/shared
```

### 3.2 Admin Site (`frontend/admin/` — Port `3001`)

```text
frontend/admin/
├── package.json                      # next dev -p 3001
├── next.config.ts                    # transpiles @phner-theap/shared
├── eslint.config.mjs
├── tsconfig.json
└── src/
    ├── app/
    │   ├── layout.tsx                # Root layout (<html>, <body>, Inter + Noto Sans Khmer, @phner-theap/shared/theme.css)
    │   ├── (auth)/                   # Admin-only auth — no sidebar (PT-017)
    │   │   └── login/
    │   └── (panel)/                  # Protected Admin pages (Admin sidebar + role === "admin" guard)
    │       ├── page.tsx              # Admin Overview / (PT-045)
    │       ├── hosts/                # List, search, block/unblock hosts (PT-018, PT-023)
    │       ├── categories/           # Create, edit, hide, reorder categories (PT-008, PT-025)
    │       ├── event-types/          # Manage ceremony/event types (PT-046)
    │       ├── template-styles/      # Manage styles e.g. Modern Minimalist (PT-046)
    │       ├── khmer-content/        # Manage Khmer names, labels & wording (PT-024)
    │       ├── templates/            # List, create, edit, hide, feature templates (PT-019, PT-030, PT-052–055)
    │       ├── invitations/          # Monitor, search, take down invitations (PT-037)
    │       ├── orders/               # Monitor orders & payments, mark as paid (PT-044)
    │       └── plans/                # Manage Free, Subscription & One-time limits/prices (PT-047)
    ├── components/
    │   ├── ui/                       # Admin UI primitives
    │   ├── layout/                   # AdminSidebar, AdminHeader
    │   └── tables/                   # DataTable, SearchFilterBar, StatusBadge, BilingualInput ({ en, km })
    ├── lib/
    │   └── api-client.ts             # Typed fetch wrapper → NEXT_PUBLIC_API_URL
    └── types/                        # Re-exports shared types from @phner-theap/shared
```

### 3.3 Shared Frontend Package (`frontend/shared/` — `@phner-theap/shared`)

```text
frontend/shared/
├── package.json                      # Exports ./theme.css, ./palettes, ./types
├── tsconfig.json
└── src/
    ├── theme.css                     # Single Tailwind v4 + Plum & Champagne theme (used by both web & admin)
    ├── palettes.ts                   # Brand palette + 10 invitation palettes
    ├── types.ts                      # Shared ApiHealthResponse & BilingualText types
    └── index.ts
```

---

## 4. Backend Structure (`backend/` — NestJS + MongoDB, Port `4000`)

Scaffolded via `@nestjs/cli` with strict TypeScript, global validation, security headers, rate limiting, Swagger docs, and clean modular boundaries.

```text
backend/
├── package.json
├── nest-cli.json
├── tsconfig.json
├── tsconfig.build.json
├── test/                             # E2E API tests (Jest + Supertest)
└── src/
    ├── main.ts                       # Port 4000, global /api/v1 prefix, Helmet, CORS, ValidationPipe, Swagger /api/docs
    ├── app.module.ts                 # ConfigModule, ThrottlerModule, DatabaseModule, HealthModule + domain modules
    │
    ├── config/
    │   └── env.validation.ts         # Fails fast on startup if required env vars are missing
    │
    ├── database/
    │   ├── database.module.ts        # MongooseModule.forRootAsync (single shared MongoDB)
    │   ├── schemas/                  # Mongoose schemas (added after PT-005 & PT-006 are unified & approved)
    │   │   └── index.ts              # Empty placeholder in PT-002
    │   └── seeds/                    # Idempotent seed scripts (default admin, plans, categories)
    │
    ├── common/
    │   ├── guards/                   # JwtAuthGuard, RolesGuard ('admin' | 'host'), PlanLimitGuard
    │   ├── decorators/               # @Roles(), @CurrentUser(), @Public()
    │   ├── filters/                  # Global AllExceptionsFilter (consistent JSON error shape)
    │   ├── interceptors/             # Request logging & response shaping
    │   └── dto/                      # PaginationQueryDto, BilingualTextDto ({ en, km })
    │
    └── modules/                      # One NestJS module per domain (Controller + Service + DTOs)
        ├── health/                   # [PT-002] GET /api/v1/health (app + MongoDB ping)
        ├── auth/                     # [S1–S2] Host & Admin auth, password reset (PT-009, PT-017)
        ├── users/                    # [S2–S3] Host profile + Admin host list/block (PT-018, PT-020, PT-023)
        ├── categories/               # [S1,S3] Categories CRUD/hide/reorder (PT-008, PT-025)
        ├── event-types/              # [S6]    Event types (PT-046)
        ├── template-styles/          # [S6]    Template styles e.g. Modern Minimalist (PT-046)
        ├── templates/                # [S1–S7] Templates CRUD, search, filter, featured (PT-012–013, PT-016, PT-019, PT-030, PT-052–056)
        ├── favorites/                # [S4]    Host template wishlist (PT-034)
        ├── invitations/              # [S2–S5] Create, editor canvas, draft/publish, public view, map, gift QR (PT-014, PT-021–022, PT-026–029, PT-031, PT-033, PT-035–037, PT-039, PT-042)
        ├── guests/                   # [S4–S5] Guests, groups, import, plus-ones, personal QR (PT-032, PT-041)
        ├── rsvps/                    # [S5]    Replies, totals, opened tracking, meals (PT-043)
        ├── wishes/                   # [S6]    Guest wishes & moderation (PT-051)
        ├── uploads/                  # [S3]    Photo & file upload validation + storage (PT-028)
        ├── reminders/                # [S5]    Queued EN/KM alert emails, retries, dedupeKey (PT-040)
        ├── plans/                    # [S6]    Free, subscription, one-time plans & limit checks (PT-047, PT-050)
        ├── orders/                   # [S5–S6] Cart, checkout, payment, admin mark-as-paid & receipts (PT-038, PT-044)
        ├── exports/                  # [S6]    Server-side Khmer-safe PDF/PNG print export (PT-049)
        └── dashboard/                # [S6]    Host & Admin overview aggregations (PT-045, PT-048)
```

---

## 5. Developer Tooling Included (Master-Dev Baseline)

### Installed & Configured Now in `PT-002` (Day 1)

| Tool / File | Purpose |
| --- | --- |
| **npm workspaces + `concurrently`** | One `npm install` and one `npm run dev` starts `web`, `admin`, and `backend` together |
| **`.nvmrc` (`22`)** | Keeps all 5 teammates on Node.js 22 LTS |
| **`.editorconfig` + Prettier** | Eliminates Windows CRLF vs. macOS LF diffs and formatting merge conflicts |
| **ESLint + TypeScript `strict`** | Catches bugs and bad imports immediately in both frontends and backend |
| **`.vscode/extensions.json` & `settings.json`** | Auto-configures format-on-save and recommended extensions for every teammate |
| **GitHub Actions CI (`.github/workflows/ci.yml`)** | Automatically runs lint, typecheck, and build on every PR to `main` |
| **PR Template (`.github/PULL_REQUEST_TEMPLATE.md`)** | Standardizes `PT-xxx` task ID, test steps, and proof on every PR |
| **`docker-compose.yml`** | Optional 1-command local MongoDB (`:27017`) + Mongo Express (`:8081`) — Atlas also supported via `.env` |
| **Backend baseline** | `@nestjs/config` (env validation), `@nestjs/mongoose`, `@nestjs/swagger` (`/api/docs`), `helmet`, `@nestjs/throttler`, `class-validator`, CORS, `GET /api/v1/health` |

### Installed Later (Only in the Sprints That Need Them)

| Sprint / Task | Libraries |
| --- | --- |
| **S1–S2 (`PT-009`, `PT-017`)** | `@nestjs/passport`, `@nestjs/jwt`, `argon2` (or `bcryptjs`), `cookie-parser` |
| **S1–S2 (UI & Data)** | `shadcn/ui`, `lucide-react`, `@tanstack/react-query`, `react-hook-form`, `zod`, `next-intl` |
| **S3–S4 (`PT-026`, `PT-031`)** | `react-konva`, `konva`, `zustand` (undo/redo history) |
| **S3 (`PT-028`)** | `@aws-sdk/client-s3` (Cloudflare R2 / S3) + `sharp` (image resize/compress) |
| **S4–S5 (`PT-014`, `PT-041`)** | `qrcode` / `qrcode.react` |
| **S5 (`PT-040`)** | `resend` (or `nodemailer`) + `@nestjs/schedule` (cron email queue worker) |
| **S6 (`PT-049`)** | `playwright` (headless Chromium for accurate Khmer PDF/PNG print export) |

---

## 6. Environment Variables (`.env.example`)

```dotenv
# Backend
PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/phner_theap
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
JWT_SECRET=replace-with-a-long-random-secret

# Frontends
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_WEB_URL=http://localhost:3000
NEXT_PUBLIC_ADMIN_URL=http://localhost:3001
```

---

## 7. Team Ownership Map

| Member | Frontend (`frontend/`) | Backend (`backend/src/modules/`) |
| --- | --- | --- |
| **PHE RITHIKA** | `PT-002` setup, `web/(auth)`, `admin/(auth)`, `web/editor`, `web/cart`, `admin/orders` | `database/` setup, `health`, `auth`, `orders`, editor save |
| **SAN MEYHIENG** | `web/profile`, `web/dashboard`, `web/guests`, `admin/categories` (initial) | `invitations` (save/publish), `guests`, `rsvps`, `dashboard` (host), `users` (profile) |
| **SAR VICHADA** | `web/invitations` (create/preview/list/export), `admin/hosts`, `admin/invitations`, `admin/overview` | `exports`, `users` (admin hosts), `invitations` (admin), `dashboard` (admin overview) |
| **SOENG PRAKBORMEY** | `web` home & `/invite/[publicId]`, `web/wishlist`, `web/reminders`, `admin/khmer-content`, `admin/event-types` | `database/schemas`, `uploads`, `favorites`, `reminders`, `wishes`, `event-types`, `settings` |
| **SOK KIMHENG** | `web/templates` & filters, `web/pricing`, `admin/templates`, `admin/plans` | `templates`, `categories`, `plans`, map & personal/gift QR helpers |

---

## 8. Bootstrap & Daily Commands

### Initial Setup (`PT-002` — Official CLIs)

```powershell
# 1. Create Next.js main site and admin site
npx create-next-app@latest frontend/web --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git --skip-install --yes
npx create-next-app@latest frontend/admin --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git --skip-install --yes

# 2. Create NestJS backend
npx @nestjs/cli@latest new backend --package-manager npm --skip-git --skip-install

# 3. Wire root workspaces, tooling (.editorconfig, .prettierrc, .vscode, .github, docker-compose.yml),
#    backend MongoDB + Swagger + Helmet + /api/v1/health, and frontend Plum & Champagne theme + API client

# 4. Install all dependencies once at the root
npm install
```

### Daily Development (All Teammates)

```powershell
# Start local MongoDB (optional — skip if using MongoDB Atlas)
docker compose up -d

# Copy env template once
Copy-Item .env.example .env

# Run each service in its own terminal tab:
#   Tab 1 — Backend (:4000):     cd backend && npm run dev
#   Tab 2 — Main site (:3000):   cd frontend/web && npm run dev
#   Tab 3 — Admin site (:3001):  cd frontend/admin && npm run dev
# (Or from root: npm run dev:backend, npm run dev:web, npm run dev:admin)

# Quality checks before opening a PR
npm run format:check
npm run lint
npm run typecheck
npm run build
```

---

## 9. Engineering Standards

1. **No DB calls in Frontend:** `frontend/*` only talks to `backend/` over `/api/v1/*`.
2. **Validate every input:** Global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) on all NestJS endpoints.
3. **Never trust the client:** Role checks (`@Roles('admin')`, `@Roles('host')`) and plan limits are enforced in NestJS guards/services.
4. **Never commit secrets:** Keep `.env` / `.env.local` out of Git; document new keys in `.env.example`.
5. **PR Discipline:** Branch `feature/PT-xxx-short-name` → commit `feat(PT-xxx): ...` → CI passes → 1 teammate review → merge to `main`.

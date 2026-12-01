# AGENTS.md — SaskCrew Commercial B2B Marketplace (`ShopCrew`)

## Project Overview
**SaskCrew Commercial** (repository `ShopCrew`) is a production-structured B2B commercial services marketplace web application tailored for the **Regina & Saskatchewan** market, connecting small businesses and retail store owners (**Customers**) with local commercial trade service providers (**Admins / Contractors**).

## Architecture & Technology Stack
- **Framework:** Next.js 14 (App Router) with TypeScript (`strict: true`)
- **Styling & UI:** Tailwind CSS, Lucide React icons, Recharts
- **Database:** SQLite via Prisma ORM (`prisma/schema.prisma`) located at `prisma/dev.db`
- **Authentication:** Custom session cookies signed with `jose` (HS256) and password hashing with `bcryptjs` (`src/lib/auth/session.ts`)
- **Developer Gateway Auth:** Server-side `HttpOnly` cookie (`saskcrew_dev_auth`) validated via `jose` and `DEV_HUB_PASSCODE` (`src/lib/auth/devAuth.ts`)
- **Access Control:** Next.js Middleware guarding `/customer/*` and `/admin/*` routes (`src/middleware.ts`)
- **File Uploads:** Local file uploads saved to `public/uploads/` with MIME-type and 10MB size checking (`src/app/api/upload/route.ts`)
- **Assistant Bot:** 100% local, zero-API rule & intent matching engine (`SaskCrew AI` in `src/lib/assistant/`)

---

## Directory Structure Conventions
```text
ShopCrew/
├── AGENTS.md                        # Project documentation & agent guidelines
├── README.md                        # Platform overview, user flows, & setup guide
├── prisma/
│   ├── schema.prisma                # Prisma schema (13 models, SQLite data source)
│   ├── seed.ts                      # Demo data seed script
│   └── dev.db                       # Local SQLite database (generated)
├── public/
│   └── uploads/                     # Uploaded job photos, logos, and COI/license docs
├── src/
│   ├── middleware.ts                # Role-based route isolation (/customer/*, /admin/*)
│   ├── app/                         # Next.js App Router
│   │   ├── api/                     # Backend Route Handlers
│   │   │   ├── admin/
│   │   │   │   ├── customers/       # Commercial customer roster
│   │   │   │   └── demand/          # Customer demand & market intelligence
│   │   │   ├── agreements/          # PM recurring service agreements & signing
│   │   │   ├── auth/                # login, register, logout, me
│   │   │   ├── comments/            # Job message threads
│   │   │   ├── customer/
│   │   │   │   ├── equipment/       # Facility equipment & health tracking
│   │   │   │   └── locations/       # Store branch management
│   │   │   ├── dev/
│   │   │   │   ├── auth/            # Passcode validation & HttpOnly dev cookie
│   │   │   │   └── ops/             # DB counts, verification queue, account impersonation
│   │   │   ├── invoices/            # Commercial Net-30 invoices (SK 11% GST+PST default)
│   │   │   ├── jobs/                # Commercial job postings, escrow, & sign-off
│   │   │   ├── providers/           # Contractor directory & trade profile updates
│   │   │   ├── quotes/              # Quoting engine & atomic quote acceptance
│   │   │   ├── reviews/             # Verified contractor reviews
│   │   │   ├── stats/               # Public platform stats & live activity feed
│   │   │   └── upload/              # File upload handler
│   │   ├── customer/                # Store Owner portal
│   │   │   ├── agreements/          # Recurring PM contracts & e-signature
│   │   │   ├── dashboard/           # KPIs, active requests tracker
│   │   │   ├── facilities/          # Equipment asset registry & health scores
│   │   │   ├── invoices/            # Commercial invoices & print audit views
│   │   │   ├── jobs/                # Job history, new job form, quote comparison & escrow
│   │   │   ├── providers/           # Commercial directory & direct quote trigger
│   │   │   └── settings/            # Multi-location store & spend threshold manager
│   │   ├── admin/                   # Service Business Owner (Contractor) portal
│   │   │   ├── agreements/          # Recurring PM / ARR proposal engine
│   │   │   ├── customers/           # Commercial store customer roster
│   │   │   ├── dashboard/           # Demand Intelligence, funnel & trend charts
│   │   │   ├── jobs/                # Dispatch lifecycle, escrow & SK tax invoice generator
│   │   │   ├── leads/               # Job board matching offered trades
│   │   │   └── services/            # Trade profile, coverage, COI docs, technicians
│   │   ├── dev/page.tsx             # Passcode-gated Developer Hub & Platform Ops console
│   │   ├── login/page.tsx           # Credential login + ?dev=true 1-click demo banner
│   │   ├── register/page.tsx        # Role-tailored SK onboarding
│   │   └── page.tsx                 # Public landing page with Regina CAD benchmarks & live DB stats
│   ├── components/                  # Shared UI & navigation components
│   │   ├── assistant/               # SaskCrew AI widget and chat UI
│   │   ├── dev/                     # DevOpsConsole (DB inspector, verification queue, switcher)
│   │   ├── home/                    # CostEstimator (Regina CAD), BeforeAfterShowcase, LiveActivityTicker
│   │   └── navigation/              # PublicNav, CustomerNav, AdminNav
│   └── lib/
│       ├── prisma.ts                # Prisma client singleton
│       ├── auth/                    # Session (session.ts) & Dev Gateway (devAuth.ts)
│       ├── assistant/               # Zero-API Assistant engine & knowledge base
│       └── constants.ts             # Regina CAD trade benchmarks, urgency levels, store types
├── test-e2e.ts                      # End-to-end verification script
└── tsconfig.json
```

---

## Essential Commands

### Dependencies
```bash
npm install
```

### Prisma Workflow
```bash
# Push schema changes to SQLite dev.db
npx prisma db push

# Re-generate Prisma Client
npx prisma generate

# Seed database with realistic commercial data & demo accounts
npm run db:seed
```

### Development Server
```bash
# Clean stale Next.js cache if switching between build and dev
npm run clean

npm run dev
```

### Production Build & Verification
```bash
# Typecheck
npx tsc --noEmit

# Production Build
npm run build

# End-to-end DB & Assistant Verification
npm run test:e2e
```

---

## Demo Credentials & Developer Gateway
The database seed script sets up two ready-to-test accounts:
- **Store Customer:** `customer@metroretail.com` | `password123` (Metro Retail Group)
- **Service Admin:** `admin@apexservice.com` | `password123` (Apex Commercial Mechanical & Trades)

Both accounts can be logged into via `/login?dev=true` or from the passcode-gated Developer Hub at `/dev` (passcode configured via `DEV_HUB_PASSCODE`, default `4239`).

---

## Coding Standards & Rules
1. **Zero External LLM APIs:** The Assistant bot (`SaskCrew AI`) must remain 100% local and deterministic via `src/lib/assistant/engine.ts`.
2. **Strict TypeScript:** Avoid `any` type escapes in core business logic and new components.
3. **Data Integrity:** When a customer accepts a quote, all competing quotes must transition to `DECLINED` and the job status must transition atomically to `SCHEDULED` (with escrow held).
4. **File Safety:** Uploads must be restricted to allowed documents/images (PDF, PNG, JPEG, WebP, GIF) under 10MB and stored with sanitized unique filenames in `public/uploads/`.
5. **Regina / Saskatchewan Localization:** Commercial trade rates in `src/lib/constants.ts` are calibrated in `CAD/hr` for Regina, SK, and commercial invoice generation defaults to `0.11` (`5% GST + 6% SK PST`).
6. **Developer Ops Security:** Any `/api/dev/*` route must validate `await isDevAuthorized()` before returning DB data or performing verification/impersonation mutations.

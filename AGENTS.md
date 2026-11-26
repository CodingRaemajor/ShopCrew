# AGENTS.md — TradeBridge Commercial B2B Marketplace

## Project Overview
TradeBridge Commercial is a production-structured B2B commercial services marketplace web application connecting small businesses/retail store owners (Customers) with local commercial service providers (Admins/Service Business Owners).

## Architecture & Technology Stack
- **Framework:** Next.js (App Router) with TypeScript (`strict: true`)
- **Styling & UI:** Tailwind CSS, Lucide React icons, Recharts
- **Database:** SQLite via Prisma ORM (`prisma/schema.prisma`) located at `prisma/dev.db`
- **Authentication:** Custom session cookies signed with `jose` (HS256) and password hashing with `bcryptjs`
- **Access Control:** Next.js Middleware guarding `/customer/*` and `/admin/*` routes
- **File Uploads:** Local file uploads saved to `public/uploads/` with mime-type checking
- **Assistant Bot:** 100% local, zero-API rule & intent matching engine (`src/lib/assistant/`)

---

## Directory Structure Conventions
```text
ShopCrew/
├── AGENTS.md                    # Project documentation & agent guidelines
├── prisma/
│   ├── schema.prisma            # Prisma schema (SQLite data source)
│   ├── seed.ts                  # Comprehensive demo data seed script
│   └── dev.db                   # Local SQLite database (generated)
├── public/
│   └── uploads/                 # Uploaded job photos and company logos
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── api/                 # Backend Route Handlers
│   │   │   ├── auth/            # login, register, logout, me
│   │   │   ├── jobs/            # commercial job postings & details
│   │   │   ├── quotes/          # quoting engine & acceptance
│   │   │   ├── admin/demand/    # customer demand & market intelligence
│   │   │   ├── invoices/        # commercial invoices
│   │   │   ├── comments/        # job message threads
│   │   │   ├── upload/          # file upload handler
│   │   │   └── stats/           # public platform statistics
│   │   ├── customer/            # Store Owner portal
│   │   │   ├── dashboard/       # KPIs, active requests tracker
│   │   │   ├── jobs/            # Job history, new job form, quote comparison
│   │   │   ├── providers/       # Commercial directory & direct quote trigger
│   │   │   ├── invoices/        # Commercial invoices & print views
│   │   │   └── settings/        # Multi-location store manager
│   │   ├── admin/               # Service Business Owner portal
│   │   │   ├── dashboard/       # Demand Intelligence, funnel & trend charts
│   │   │   ├── leads/           # Job board matching offered trades
│   │   │   ├── jobs/            # Dispatch lifecycle & invoice generator
│   │   │   ├── customers/       # Commercial store customer roster
│   │   │   └── services/        # Trade profile, coverage, technicians
│   │   ├── login/               # Dual demo login + credential login
│   │   ├── register/            # Role-tailored onboarding
│   │   └── page.tsx             # Public landing page with live database stats
│   ├── components/              # Shared UI & navigation components
│   │   ├── assistant/           # Assistant widget and chat UI
│   │   └── navigation/          # Role-specific nav bars and headers
│   ├── lib/
│   │   ├── prisma.ts            # Prisma client singleton
│   │   ├── auth/                # Session creation & validation
│   │   ├── assistant/           # Zero-API Assistant engine & knowledge base
│   │   └── constants.ts         # Commercial trade definitions & urgency levels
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
```

---

## Demo Credentials
The database seed script sets up two ready-to-test accounts:
- **Store Customer:** `customer@metroretail.com` | `password123` (Metro Retail Group)
- **Service Admin:** `admin@apexservice.com` | `password123` (Apex Commercial Mechanical & Trades)

Both accounts can be logged into instantly with one click on the `/login` screen.

---

## Coding Standards & Rules
1. **Zero External LLM APIs:** The Assistant bot must remain 100% local and deterministic via `src/lib/assistant/engine.ts`.
2. **Strict TypeScript:** No `any` type escapes in core business logic.
3. **Data Integrity:** When a customer accepts a quote, all competing quotes must transition to `DECLINED` and the job status must transition atomically to `SCHEDULED`.
4. **File Safety:** Uploads must be restricted to valid images (PNG, JPEG, WebP) under 10MB and stored with sanitized unique filenames in `public/uploads/`.

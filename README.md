# TradeBridge Commercial — Regina & Saskatchewan B2B Facility Services Marketplace

**TradeBridge Commercial** is a B2B commercial facilities marketplace and dispatch platform built for **Regina and Saskatchewan**, connecting retail store owners, grocery stores, restaurants, and commercial facilities (**Customers**) with vetted local trade contractors (**Contractors**).

The platform eliminates phone tag and emergency dispatch chaos by providing transparent side-by-side quoting, verified contractor trust badges, multi-location store management, digital work inspection, recurring preventative maintenance (PM) agreements, and **Net-30 commercial invoicing** with Saskatchewan tax (`5% GST + 6% SK PST`).

---

## 🧭 How the Platform Works: Step-by-Step User Flows

```text
+---------------------------------------------------------------------------------------------------------+
|                                        TRADEBRIDGE WORKFLOW                                               |
+---------------------------------------------------------------------------------------------------------+
|  CUSTOMER (Store Owner)                                            CONTRACTOR (Commercial Trades)       |
|                                                                                                         |
|  1. Register Store & Branches                                        1. Register & Verification Choice    |
|     (Regina locations, dock access codes)                               (TSASK/Red Seal/COI OR Small biz) |
|                          |                                                             |                |
|  2. Post Commercial Work Order                                     2. Setup Trade Coverage & Radius     |
|     (Trade category, urgency, issue photos, dock access)              (HVAC, Plumbing, 24/7 on-call)    |
|                          |                                                             |                |
|  3. Instant Broadcast to Radius ─────────────────────────────────> 3. Browse Open Leads Board           |
|                                                                       (View issue details & photos)     |
|                                                                                        |                |
|  4. Receive Side-by-Side Bids <─────────────────────────────────── 4. Submit Itemized Quote (CAD)       |
|     (Verified badge, labor, parts estimate, ETA)                      (Labor, parts, ETA, warranty)     |
|                          |                                                             |                |
|  5. Accept Quote (Confirm arrival window) ────────────────────────> 5. Dispatched to Store               |
|     (Competing quotes declined automatically)                         (Coordinate via job messages)     |
|                          |                                                             |                |
|  6. Digital Inspection Sign-Off <──────────────── 6. Generate Net-30 SK Tax Invoice    |
|     (GST + SK PST invoice ready for Accounts Payable)                 (Propose Annual PM Agreement)     |
+---------------------------------------------------------------------------------------------------------+
```

---

### 🛠️ 1. Contractor Flow (Commercial Service Business)

#### Step 1: Sign Up & Choose Your Verification Path
When registering as a Contractor on `/register?role=admin`, you have two options:
* **Option A: Upload Verification Documents (Earns "Verified Contractor" Badge)**
  * Upload your **Saskatchewan Trade License (TSASK / Red Seal)**, **Certificate of Insurance (COI — $2M+ CGL)**, **WCB Saskatchewan Clearance**, **City of Regina Business License**, or **SK Halocarbon Certification**.
  * Earns the green **Verified Contractor** badge on your profile and every quote submitted to store owners.
* **Option B: Small or Independent Contractor ("I don't have documents right now")**
  * Allows independent trades and newer businesses to register and bid immediately as an unverified contractor, with the option to upload credentials anytime from the **Contractor Hub** (`/admin/services`).

#### Step 2: Set Up Trade Specialties, Fleet & Dispatch Radius
* Select commercial specialties across 8 Regina-benchmarked trades (`Plumbing`, `Electrical`, `HVAC & Refrigeration`, `Commercial Cleaning`, `Pest Control`, `Carpentry & Maintenance`, `Locks & Security`, `Signage & Commercial Lighting`).
* Configure your service radius and toggle **24/7 Emergency Dispatch**.
* Manage technicians on your fleet roster for work order assignment.

#### Step 3: View Customer Demand & Open Leads
* Track local commercial demand intelligence on `/admin/dashboard`.
* Browse matched work orders on `/admin/leads` with issue descriptions, uploaded equipment photos, urgency levels, and store access notes.

#### Step 4: Submit Itemized Quotes (CAD)
* Enter estimated labor, parts & materials, earliest technician ETA, and warranty coverage.
* **Zero lead fees:** Bid without paying per-lead charges.

#### Step 5: Dispatch, Complete & Inspect
* Once accepted, the job transitions to `SCHEDULED` with the accepted arrival window.
* Coordinate gate/dock access in the job message thread, advance status (`SCHEDULED` → `IN_PROGRESS` → `COMPLETED`), and upload completion photos.

#### Step 6: Net-30 Invoicing & Recurring PM Agreements (ARR)
* Generate an itemized digital **Commercial Tax Invoice** (auto-calculating **5% GST + 6% SK PST = 11%**) for the customer's Accounts Payable.
* Propose **Preventive Maintenance (PM) Agreements** (`/admin/agreements`) on monthly, quarterly, semi-annual, or annual cadences to lock in recurring commercial revenue.

---

### 🏪 2. Customer Flow (Store & Facility Owners)

#### Step 1: Set Up Your Store Organization & Branches
* Register your business on `/register?role=customer` (defaulting to Regina, SK) and manage multiple store branches on `/customer/settings` with local manager contacts and dock/alarm access codes.

#### Step 2: Post a Commercial Work Order
* Launch `/customer/jobs/new`:
  * 🚨 **Emergency (`< 4h` / `< 2h` SLA):** Perishable refrigeration failure, active flooding, or power outages.
  * ⚡ **Urgent (Same-Day):** Disruptive store equipment faults.
  * 📅 **Standard Scheduled:** Routine maintenance or planned repairs.

#### Step 3: Compare Contractor Bids Side-by-Side
* Review competing quotes in `/customer/jobs/[id]` with clear verification status (`VERIFIED` vs. `UNVERIFIED`), itemized labor/parts, arrival ETA, and warranty terms.

#### Step 4: Award with 1-Click & Inspect Before Release
* Accepting a quote atomically sets the job to `SCHEDULED` and marks competing quotes `DECLINED`.
* Review completion photos and perform **Digital Sign-Off** to record approval of completed work.

#### Step 5: Commercial Invoices, Reviews & Directory
* Review and print audit-ready **Net-30 GST + SK PST Invoices** on `/customer/invoices/[id]`.
* Browse vetted local providers anytime in `/customer/providers` and sign recurring **PM Agreements** on `/customer/agreements`.

---

## ⚡ Demo Accounts & Developer Hub

### One-Click Demo Accounts (`/login` or `/login?dev=true`)
| Role | Email | Password | What You Can Test |
| :--- | :--- | :--- | :--- |
| **Customer (Store Owner)** | `customer@metroretail.com` | `password123` | Work orders, quote comparison, inspection sign-off, PM agreements, invoices |
| **Contractor (Verified Hub)** | `admin@apexservice.com` | `password123` | Demand intelligence, leads bidding, dispatch pipeline, invoicing, PM agreements |

### Developer & Evaluation Gateway (`/dev`)
* Protected by server-side `HttpOnly` cookie auth (`/api/dev/auth`, configured via `DEV_HUB_PASSCODE`, defaulting to `4239` locally).
* Includes **1-Click Customer & Contractor Demos** and a collapsible **Platform Ops & Database Console** (`DevOpsConsole`):
  * **DB & Jobs Inspector:** Live Prisma table counts and recent SQLite work orders.
  * **Verification Queue:** Inspect uploaded contractor documents and toggle `VERIFIED` / `PENDING` / `UNVERIFIED`.
  * **Account Switcher:** 1-click session switching into any seeded or registered user account.

---

## 💻 Tech Stack

- **Framework:** Next.js 14 (App Router) with TypeScript (`strict: true`)
- **Styling & Charts:** Tailwind CSS, Lucide React icons, Recharts
- **Database:** SQLite via Prisma ORM (`prisma/schema.prisma`, `prisma/dev.db`)
- **Authentication:** Signed HTTP-only cookies (`jose` HS256) & `bcryptjs` password hashing
- **File Storage:** Local secure uploads (`public/uploads/`) supporting PDF, JPEG, PNG, WebP, and GIF under 10MB
- **Assistant Bot:** 100% local, zero-API deterministic intent engine (`TradeBridge AI` in `src/lib/assistant/`)

---

## 🚀 Quick Setup & Run Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Initialize Database & Seed Demo Data
```bash
# Push Prisma schema to SQLite dev.db
npx prisma db push

# Populate with retail stores, contractor fleets, jobs, and invoices
npm run db:seed
```

### 3. Start the Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** (or **[http://localhost:3000/dev](http://localhost:3000/dev)** for the Developer Hub).

### 4. Typecheck, Build & End-to-End Verification
```bash
npx tsc --noEmit
npm run build
npm run test:e2e
```

---

## 🛡️ Contractor Verification System Summary

| Badge | Verification Status | Requirements | Displayed In |
| :--- | :--- | :--- | :--- |
| 🛡️ **Verified Contractor** | `VERIFIED` | TSASK / Red Seal License, $2M+ CGL COI, WCB SK, or verified credentials | Contractor Hub, Quotes, Directory, Job Details |
| ⏳ **Pending Verification** | `PENDING` | Credentials submitted / awaiting platform review | Developer Ops Console, Contractor Hub |
| ℹ️ **Unverified Contractor** | `UNVERIFIED` | Small / Independent contractor without uploaded credentials | Marked Unverified with option to upload anytime |

### Database deployment

Production authentication requires a private `JWT_SECRET`. Set `DEV_HUB_PASSCODE` to enable the production developer gateway.

Local development uses SQLite. For serverless deployments, set a shared PostgreSQL
`DATABASE_URL` in the build and runtime environments. With that URL exported,
run `npm run db:push` against an empty database, then `npm run build`.
Both commands derive the PostgreSQL schema from the same Prisma models.
Existing SQLite records require a separate data migration before switching a live site.
Uploaded files still require persistent writable storage under `public/uploads`.

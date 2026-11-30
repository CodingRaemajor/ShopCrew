# TradeBridge Commercial — B2B Facility Services Marketplace

TradeBridge Commercial is a specialized B2B marketplace platform connecting retail store owners, grocery chains, restaurants, and commercial facilities (**Customers**) with licensed, local commercial trades and service providers (**Contractors**).

The platform eliminates phone tag and emergency dispatch chaos by providing transparent side-by-side quoting, verified contractor trust badges, multi-location store management, and automated Net-30 commercial invoicing.

---

## 🧭 How the Platform Works: Step-by-Step User Flows

Here is an easy-to-follow, non-technical walkthrough of how both **Contractors** and **Customers** use TradeBridge:

```
+---------------------------------------------------------------------------------------------------------+
|                                        TRADEBRIDGE WORKFLOW                                             |
+---------------------------------------------------------------------------------------------------------+
|  CUSTOMER (Store Owner)                                            CONTRACTOR (Commercial Trades)       |
|                                                                                                         |
|  1. Register Store & Locations                                    1. Register & Verification Choice     |
|     (Flagship store, westside branch, loading dock codes)            (Upload documents OR Small biz)    |
|                          |                                                             |                |
|  2. Post Commercial Work Order                                    2. Setup Trade Coverage & Radius      |
|     (Trade category, urgency, issue photos, dock access)             (HVAC, Plumbing, 24/7 on-call)     |
|                          |                                                             |                |
|  3. Instant Broadcast to Radius ─────────────────────────────────> 3. Browse Open Leads Board           |
|                                                                      (View issue details & photos)      |
|                                                                                        |                |
|  4. Receive Side-by-Side Bids <─────────────────────────────────── 4. Submit Itemized Quote             |
|     (Verified badge, labor, parts estimate, ETA)                     (Labor rate, parts estimate, ETA)  |
|                          |                                                             |                |
|  5. Accept Quote with 1-Click ───────────────────────────────────> 5. Dispatched to Store               |
|     (Competing quotes declined automatically)                        (Coordinate via job messages)      |
|                          |                                                             |                |
|  6. Technician Completes Work & Digital Sign-Off <──────────────── 6. Generate Commercial Tax Invoice   |
|     (Net-30 tax invoice ready for Accounts Payable)                  (Propose optional Annual PM Plan)  |
+---------------------------------------------------------------------------------------------------------+
```

---

### 🛠️ 1. Contractor Flow (Commercial Service Business)

#### Step 1: Sign Up & Choose Your Verification Path
When registering as a Contractor, you have two clear options:
* **Option A: Upload Verification Documents (Earns "Verified Contractor" Badge)**
  * Upload your state trade license certificate, Certificate of Insurance (COI - $1M+ liability), or master contractor credentials.
  * You immediately receive a green **Verified Contractor** trust badge on your public profile and on every quote you submit to store owners.
* **Option B: Small or Independent Contractor ("I don't have documents right now")**
  * Perfect for independent trade pros or newer businesses who don't have formal certificates yet.
  * You can still sign up and start bidding on jobs immediately! Your profile displays as an unverified/standard contractor.
  * You can upload your credentials anytime later directly from your **Contractor Hub** to unlock the Verified badge.

#### Step 2: Set Up Trade Specialties & Dispatch Radius
* Select the commercial trades you specialize in (e.g., Plumbing, HVAC & Refrigeration, Electrical, Locks & Security, Roofing, Handyman).
* Set your service radius (e.g., 35 miles from your home market) and toggle whether you provide **24/7 Emergency Dispatch (< 4h)**.
* Add your technicians to your fleet roster so they can be assigned to dispatches.

#### Step 3: View Customer Demand & Leads
* Open your **Leads Board** to see live work orders posted by retail stores and restaurants in your area.
* View photos of malfunctioning equipment, problem descriptions, and loading dock access instructions before deciding to bid.

#### Step 4: Submit Transparent Quotes
* Enter your estimated labor cost, parts & materials estimate, earliest arrival time (ETA), and warranty terms.
* Zero bidding fees: you never pay for leads you don't win.

#### Step 5: Get Dispatched & Complete the Job
* When the customer accepts your quote, you are immediately awarded the job and scheduled.
* Use the direct job messaging thread to coordinate with the store manager (alarm codes, freight elevator access, arrival time).
* Once the work is done, update the job status to **COMPLETED**.

#### Step 6: Invoicing & Year-Round Maintenance Contracts
* Issue an itemized digital **Commercial Tax Invoice** with Net-30 payment terms for the customer's accounts payable.
* Convert one-time repair emergencies into steady, predictable recurring revenue by proposing an **Annual Preventive Maintenance (PM) Agreement** (e.g., quarterly HVAC filter replacements or grease trap pumping).

---

### 🏪 2. Customer Flow (Store & Facility Owners)

#### Step 1: Set Up Your Store Organization
* Sign up as a Customer and enter your company name (e.g., *Metro Retail Group*) and business type (Retail, Grocery, Restaurant, Hospitality, Medical, Office).
* Add your physical store branches with on-site manager phone numbers, alarm codes, and delivery dock instructions.

#### Step 2: Post a Commercial Work Order
* Select the store location where the problem is located.
* Pick the trade category and urgency level:
  * 🚨 **Emergency (< 2 Hours):** For refrigeration failures risking perishable food, active flooding, or main power outages.
  * ⚡ **Urgent (Same-Day):** For important equipment issues impacting store operations.
  * 📅 **Standard Scheduled:** For routine maintenance or planned upgrades.
* Add a description, equipment photos, and loading dock access notes. Local contractors in your radius are alerted immediately.

#### Step 3: Compare Contractor Quotes Side-by-Side
* Review incoming bids in your work order details.
* Instantly see each contractor's status:
  * 🛡️ **Verified Contractor:** Has validated state trade licenses and commercial liability insurance on file.
  * ℹ️ **Unverified Contractor:** Small or independent contractor without formal credentials.
* Compare labor costs, parts estimates, technician arrival times, and customer reviews.

#### Step 4: Award & Dispatch with One Click
* Click **Accept Quote** on the contractor you choose.
* The system automatically schedules the winning contractor, notifies their on-call technician, and declines competing bids with zero uncomfortable phone calls.

#### Step 5: Track Service & Communicate
* Chat directly with the assigned technician through the job messaging board to share gate codes or check arrival progress.

#### Step 6: Review, Digital Invoicing & Service Agreements
* Once the technician finishes repairs, review the itemized **Commercial Tax Invoice** (complete with sales tax breakdown and line items) and print or export it for your accounting department.
* Leave a star rating and review.
* If the contractor offers an Annual PM Agreement, sign it with one click to lock in discounted rates and guaranteed priority emergency dispatch.

#### Bonus: Commercial Contractors Directory
* Need a contractor right now? Search the **Contractors Directory** by trade category or filter by **Verified Contractors Only** to request direct quotes on-demand.

---

## ⚡ Instant 1-Click Interactive Demos

The platform includes two fully pre-seeded accounts ready to test:

| Role | Email | Password | What You Can Test |
| :--- | :--- | :--- | :--- |
| **Customer (Store Owner)** | `customer@metroretail.com` | `password123` | Post work orders, compare bids, accept quotes, view invoices, directory |
| **Contractor (Verified Hub)** | `admin@apexservice.com` | `password123` | Demand center, bid on leads, dispatch techs, issue invoices, PM agreements |

> You can also click the quick-login demo buttons directly on the `/login` page to enter either portal with 1 click!

---

## 💻 Tech Stack

- **Framework:** Next.js 14 (App Router) with TypeScript (`strict: true`)
- **Styling:** Tailwind CSS, Lucide React icons, Recharts
- **Database:** SQLite via Prisma ORM (`prisma/schema.prisma`)
- **Authentication:** Custom signed session cookies (`jose` HS256) & `bcryptjs`
- **File Storage:** Local secure uploads with MIME-type validation for PDFs and images (`public/uploads/`)
- **Assistant Bot:** 100% local deterministic intent engine (`src/lib/assistant/`)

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

# Populate with realistic retail stores, contractor fleets, jobs, and invoices
npm run db:seed
```

### 3. Start the Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🛡️ Contractor Verification System Summary

| Badge | Verification Status | Requirements | Displayed In |
| :--- | :--- | :--- | :--- |
| 🛡️ **Verified Contractor** | `VERIFIED` | Uploaded State Trade License, Master Certificate, or $1M+ COI | Contractor Hub, Quotes, Contractor Directory, Job Details |
| ℹ️ **Unverified Contractor** | `UNVERIFIED` | Small / Independent contractor who selected "no documents" | Marked as Unverified with quick option to upload credentials anytime |


# NexaFlow
Mini ERP + CRM Operations Portal

A complete, production-quality Full Stack ERP and CRM Operations Portal designed for a wholesale/distribution company. The application manages customers, CRM follow-ups, products inventory, stock movements, and Sales Challans with role-based access control and atomic database transactions.

---

## 🌟 Key Features

* **Authentication & Authorization**: Secure JWT authentication with role-based authorization for 4 roles (`ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`).
* **Customer CRM**: Complete customer management with search, filter by status, pagination, and follow-up notes tracking.
* **Product Inventory Management**: Catalog listing, search, SKU uniqueness enforcement, warehouse location tracking, and low-stock detection (`currentStock <= minimumStock`).
* **Stock Movement Audit Log**: Complete tracking of inbound (`IN`) and outbound (`OUT`) stock adjustments with user audit logging.
* **Sales Challan Business Logic**: 
  * Creation of Challans in `DRAFT` status without stock deduction.
  * Price, SKU, and product name snapshot storage at the time of creation.
  * Atomic **Challan Confirmation** inside a single PostgreSQL/Prisma `$transaction`.
  * Multi-item stock verification: Rejects confirmation if *any* product has insufficient stock without altering database state.
  * Automatic `OUT` stock movement creation upon confirmation.
* **Real-time Admin Dashboard**: Real database statistics for total customers, total products, low stock alerts, draft and confirmed challans, recent stock movements, and upcoming customer follow-ups.

---

## 🛠️ Technology Stack

* **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, Axios, Zod, React Hook Form.
* **Backend**: Node.js, Express.js, TypeScript, RESTful APIs, JWT Auth, bcryptjs, Zod validation.
* **Database & ORM**: PostgreSQL (Supabase / local PostgreSQL), Prisma ORM.

---

## 📂 Project Structure

```text
/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema & relations
│   │   └── seed.ts             # Comprehensive database seed script
│   ├── src/
│   │   ├── config/             # DB & Env configuration
│   │   ├── controllers/        # API route handlers
│   │   ├── middleware/         # Auth, Role, Validation, Error Handling
│   │   ├── routes/             # Express API routes
│   │   ├── services/           # Core business logic & transactions
│   │   ├── types/              # Express request & Auth types
│   │   ├── utils/              # JWT & Error helper utilities
│   │   ├── validators/         # Zod payload validation schemas
│   │   ├── app.ts              # Express application setup
│   │   └── server.ts           # HTTP server entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── app/                    # Next.js App Router pages
│   │   ├── challans/           # Sales Challans views & builder
│   │   ├── customers/          # Customer CRM views & forms
│   │   ├── dashboard/          # Executive dashboard overview
│   │   ├── inventory/          # Stock log redirect
│   │   ├── login/              # Auth login page with preset role buttons
│   │   ├── products/           # Inventory catalog views & forms
│   │   ├── stock-movements/    # Inbound/outbound stock log & entry
│   │   ├── users/              # User management (ADMIN only)
│   │   └── page.tsx
│   ├── components/             # Reusable UI & Layout components
│   ├── lib/                    # Axios API client & Auth session helpers
│   ├── types/                  # Shared TypeScript interfaces
│   ├── package.json
│   └── .env.example
├── docs/
│   └── postman_collection.json # Complete API collection
└── README.md
```

---

## 🔑 Test User Credentials

The database seed script populates 4 predefined test accounts representing each enterprise role:

| Role | Email | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@example.com` | `Admin@123` | Full access (Customers, Products, Stock, Challans, Users) |
| **SALES** | `sales@example.com` | `Sales@123` | Manage Customers, View Products, Create/Confirm Challans |
| **WAREHOUSE** | `warehouse@example.com` | `Warehouse@123` | View Products, Add/View Stock Movements, View Challans |
| **ACCOUNTS** | `accounts@example.com` | `Accounts@123` | View Customers, View Confirmed Challans, View Reports |

---

## 🗄️ Database Schema & Entities

* **User**: `id`, `name`, `email`, `password` (hashed), `role` (`ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`), timestamps.
* **Customer**: `id`, `name`, `mobile`, `email`, `businessName`, `gstNumber`, `customerType` (`RETAIL`, `WHOLESALE`, `DISTRIBUTOR`), `address`, `status` (`LEAD`, `ACTIVE`, `INACTIVE`), `followUpDate`, `notes`, timestamps.
* **Product**: `id`, `name`, `sku` (unique), `category`, `unitPrice`, `currentStock`, `minimumStock`, `warehouseLocation`, timestamps.
* **StockMovement**: `id`, `productId`, `quantity`, `type` (`IN`, `OUT`), `reason`, `createdBy`, `createdAt`.
* **Challan**: `id`, `challanNumber` (auto-generated unique code e.g. `CH-2026-0001`), `customerId`, `totalQuantity`, `status` (`DRAFT`, `CONFIRMED`, `CANCELLED`), `createdBy`, timestamps.
* **ChallanItem**: `id`, `challanId`, `productId`, `productNameSnapshot`, `skuSnapshot`, `priceSnapshot`, `quantity`.

---

## ⚡ Atomic Challan Confirmation Logic

The Challan Stock-Confirmation flow is designed to ensure strict inventory consistency:

```mermaid
graph TD
    A[Sales User Clicks Confirm Challan] --> B[Begin PostgreSQL Prisma Transaction]
    B --> C[Fetch All Challan Line Items]
    C --> D[Fetch Current Stock for Every Product]
    D --> E{Any Product Stock < Requested Qty?}
    E -- YES --> F[Abort Transaction / Rollback]
    F --> G[Return HTTP 409 Conflict Error: Insufficient Stock]
    E -- NO --> H[Decrease currentStock for All Products]
    H --> I[Create OUT StockMovement for Every Line Item]
    I --> J[Update Challan Status to CONFIRMED]
    J --> K[Commit Transaction & Return Success]
```

1. **Snapshot Isolation**: When a challan is created as `DRAFT`, item names, SKUs, and unit prices are stored as immutable snapshots (`productNameSnapshot`, `skuSnapshot`, `priceSnapshot`).
2. **Atomic Transaction**: During `confirmChallan`, Prisma `$transaction` fetches the latest product stock. If *any* item has insufficient stock, the entire operation throws an error and rolls back completely. Zero negative stock is allowed.

---

## 🚀 Local Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `/backend`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/minierp_db?schema=public"
JWT_SECRET="super-secret-jwt-key-minierp-2026"
FRONTEND_URL="http://localhost:3000"
```

### 2. Database Migration & Seed

Run Prisma client generation, db push/migration, and seed data:

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema to PostgreSQL database
npm run prisma:push

# Run seed script
npm run seed
```

### 3. Start Backend Server

```bash
npm run dev
```

The backend server will run on `http://localhost:5000`.

### 4. Frontend Setup

In a new terminal window:

```bash
cd frontend
npm install
```

Create `.env.local` inside `/frontend`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start Next.js development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your web browser. You can click the **Quick Role Test Credentials** buttons on the login page to sign in immediately.

---

## 🌐 Deployment Configuration

### 1. Database (Supabase)
* Provision a free PostgreSQL database on [Supabase](https://supabase.com/).
* Obtain the pooled connection string `DATABASE_URL` with `?sslmode=require`.

### 2. Backend (Render)
* Connect repository to [Render](https://render.com/) Web Service.
* Set Build Command: `cd backend && npm install && npm run prisma:generate && npm run build`
* Set Start Command: `cd backend && npm start`
* Configure Environment Variables: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`, `NODE_ENV=production`.

### 3. Frontend (Vercel)
* Deploy `/frontend` directory to [Vercel](https://vercel.com/).
* Set Environment Variable: `NEXT_PUBLIC_API_URL` pointing to your deployed Render backend API URL (e.g. `https://your-backend-api.onrender.com/api`).

---

## 📬 Postman API Documentation

A complete Postman collection containing pre-configured requests for Authentication, Customers, Products, Stock Movements, and Sales Challans is provided at:

`docs/postman_collection.json`

Import this file directly into Postman to test all endpoints.

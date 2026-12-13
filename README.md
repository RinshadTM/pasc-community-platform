# PASC Project — Parakkalmukku Arts & Sports Club (MERN Stack)

A complete full-stack **MERN** (MongoDB Atlas, Express.js, React 19, Node.js) Community Management Platform for **PASC (Parakkalmukku Arts & Sports Club / പറക്കൽമുക്ക് കലാ സാംസ്കാരിക വേദി)**.

---

## 1. Project Overview

- **Public Community Website**: Club heritage, 6 active wings, executive committee directory, upcoming events with live RSVP seat reservation, filterable photo gallery, official announcements, public Niyamavali (club rules), approved meeting minutes archive, contact inquiry desk, and live membership registration with Digital ID preview.
- **Member Portal (`/member`) & Digital Membership ID (`/verify/:token`)**:
  - Newly registered members remain in `Pending` status until approved by an authorized admin.
  - Approved active members receive a unique `PASC-YYYY-NNN` ID and a scannable QR code pointing to a non-sensitive verification URL (`/verify/:token`).
  - Year-wise `₹300` annual subscription history and UPI/Cash payment submission (UPI payments remain unverified until confirmed by an Admin/Treasurer).
- **Protected Admin Dashboard (`/admin/*`)**:
  - Role-based access control (`Super Admin`, `Admin`, `Member`) enforced via JWT (Bearer + `HttpOnly` cookie) on every backend route.
  - Real-time KPIs, Member Growth & Fee Collection charts, Member approval/rejection/activation/CRUD, `₹300` Fee Ledger & UPI verification, Committee management, Events CRUD, Gallery photo uploads, Announcements CRUD, Meeting Minutes PDF uploads, Club Rules (Niyamavalikal) management, Document Vault, Reports CSV export, and Club Settings.

---

## 2. Folder Structure

```text
pasc-project/
├── client/                         # Existing React 19 + Vite + Tailwind CSS 4 frontend
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/               # ProtectedRoute
│   │   │   ├── home/
│   │   │   ├── motion/
│   │   │   ├── navigation/
│   │   │   └── ui/
│   │   ├── context/                # AuthContext (JWT session + role state)
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/              # Admin Dashboard & CRUD modules
│   │   │   └── public/             # Public pages, Login, Member Portal, QR Verify
│   │   ├── routes/
│   │   ├── services/               # Axios API client & asset URL resolver
│   │   └── utils/
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── backend/                        # Node.js + Express ES Modules API
│   ├── src/
│   │   ├── config/                 # env, MongoDB connection, CORS, Multer uploads
│   │   ├── controllers/            # Auth, Members, Payments, Events, Club Content, Dashboard
│   │   ├── middleware/             # JWT protect, RBAC authorize, rate limiter, sanitize, errors
│   │   ├── models/                 # Mongoose schemas & indexes
│   │   ├── routes/                 # Modular Express routers mounted at /api
│   │   ├── utils/                  # ApiError, ApiResponse, JWT, QR tokens, seed script
│   │   ├── validators/             # express-validator request rules
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                      # Automated API, RBAC, and integration tests
│   ├── uploads/                    # Local storage for documents, minutes, gallery images
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 3. Installation Instructions

### Prerequisites
- **Node.js** v20+ (tested on Node v26)
- **npm** v10+
- **MongoDB Atlas** cluster (or local MongoDB for development)

### Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../client
npm install
```

---

## 4. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and replace placeholder values:

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Runtime environment | `development` or `production` |
| `PORT` | Express server port | `5000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWT access tokens (64+ random chars) | `your_random_secret` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `COOKIE_NAME` | Auth cookie name | `pasc_access_token` |
| `QR_TOKEN_SECRET` | HMAC secret for member QR tokens | `your_qr_secret` |
| `CLIENT_URL` | Allowed frontend CORS origins (comma-separated) | `http://localhost:5173,https://your-app.vercel.app` |
| `PUBLIC_APP_URL` | Public frontend base URL used inside QR verification links | `https://your-app.vercel.app` |
| `SEED_SUPER_ADMIN_*` | Initial Super Admin seed credentials | See `.env.example` |

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 5. MongoDB Atlas Setup

1. Create a free M0 cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write privileges (`readWriteAnyDatabase` or `pasc_club`).
3. Under **Network Access**, allow your development IP (and `0.0.0.0/0` if deploying backend on Render free tier).
4. Click **Connect -> Drivers**, copy the SRV connection string, and set it in `backend/.env` as `MONGODB_URI`.

---

## 6. Running the Application Locally

### Start Backend
```bash
cd backend
npm run seed    # Optional: seeds initial Super Admin, Admin, Member & club content
npm run dev     # Starts Express API on http://localhost:5000
```

### Start Frontend
```bash
cd client
npm run dev     # Starts Vite React app on http://localhost:5173
```

---

## 7. Admin Setup & Default Seed Accounts

When `npm run seed` runs on an empty database (or automatically on first boot via `ensureDefaultData()`), it creates accounts using the `SEED_*` environment variables in `backend/.env` (change all passwords immediately in production!):

- **Super Admin**: `SEED_SUPER_ADMIN_EMAIL` (default `superadmin@pascparakkalmukku.org`)
- **Admin**: `SEED_ADMIN_EMAIL` (default `admin@pascparakkalmukku.org`)
- **Sample Approved Member**: `SEED_MEMBER_EMAIL` (default `arjun.menon@example.com`, Member ID `PASC-2026-001`)

Sign in at `/login` using email, phone number, or Member ID.

---

## 8. API Documentation (Base URL: `/api`)

### Authentication (`/api/auth`)
- `POST /auth/register` — Public member registration (creates `User` + `Pending` `Member` + `Pending` ₹300 `Payment` record; rate-limited).
- `POST /auth/login` — Login via email, phone, or Member ID; returns JWT + sets `HttpOnly` cookie (rate-limited).
- `POST /auth/logout` — Clears authentication cookie.
- `GET /auth/me` — Returns authenticated user and member profile (`protect`).

### Members & Digital ID (`/api/members`, `/api/verify`)
- `GET /members` — List/search/filter all members (`Admin` / `Super Admin`).
- `POST /members` — Directly create member (`Admin` / `Super Admin`).
- `GET /members/:id` — Get member profile & payment history (`Admin` or own `Member`).
- `PUT /members/:id` — Update member information (`Admin` / `Super Admin`).
- `PATCH /members/:id/status` — Approve, reject, or set pending (`Admin` / `Super Admin`).
- `PATCH /members/:id/active` — Activate or deactivate member (`Admin` / `Super Admin`).
- `DELETE /members/:id` — Delete member (`Admin` / `Super Admin`).
- `GET /members/me/digital-id` — Get active Digital QR ID for approved active member (`protect`, `requireApprovedMember`).
- `GET /verify/:token` — Public QR verification endpoint returning non-sensitive membership validity.

### Membership Fees (`/api/payments`)
- `GET /payments/my` — Member's own year-wise payment history (`protect`).
- `POST /payments/submit` — Submit UPI UTR or Cash desk payment claim (always created `Pending` / `Unverified` until admin verification).
- `GET /payments` — List & filter all fee records (`Admin` / `Super Admin`).
- `POST /payments` — Record Cash or verified UPI payment (`Admin` / `Super Admin`; UPI requires transaction reference to verify).
- `PATCH /payments/:id/verify` — Verify or reject pending payment (`Admin` / `Super Admin`).
- `DELETE /payments/:id` — Delete payment record (`Admin` / `Super Admin`).

### Club Content & Operations
- `GET /committee` (public) | `POST /committee`, `PUT /committee/:id`, `DELETE /committee/:id` (`Admin`).
- `GET /events` (public) | `POST /events/:id/rsvp` (public/member) | `POST/PUT/DELETE /events` (`Admin`).
- `GET /announcements` (public) | `POST/PUT/DELETE /announcements` (`Admin`).
- `GET /gallery` (public) | `POST/PUT/DELETE /gallery` (`Admin`, supports `multipart/form-data` image upload or URL).
- `GET /rules` (public) | `POST/PUT/DELETE /rules`, `POST /rules/:id/articles`, `DELETE /rules/:id/articles/:articleId` (`Admin`).
- `GET /minutes` (public approved) | `GET /minutes/:id/download` | `POST/PUT/DELETE /minutes` (`Admin`, supports PDF upload).
- `GET /documents` (filtered by access) | `GET /documents/:id/download` | `POST/DELETE /documents` (`Admin`, supports file upload).
- `GET /settings` (public) | `PUT /settings` (`Admin`).
- `POST /inquiries` (public) | `GET /inquiries`, `PATCH /inquiries/:id` (`Admin`).
- `GET /dashboard/public` (public) | `GET /dashboard/admin` (`Admin`).

---

## 9. Testing

Run the automated backend integration & RBAC test suite:

```bash
cd backend
npm test
```

Build the frontend production bundle:

```bash
cd client
npm run build
```

---

## 10. Deployment Guide

### 1. Database — MongoDB Atlas
- Create your cluster, configure network access & user, and copy your `MONGODB_URI`.

### 2. Backend — Render
- Create a new **Web Service** on Render pointing to this repository with:
  - **Root Directory**: `backend`
  - **Build Command**: `npm install`
  - **Start Command**: `npm start`
- Add all environment variables from `backend/.env.example`:
  - `NODE_ENV=production`
  - `MONGODB_URI=<your_atlas_uri>`
  - `JWT_SECRET=<strong_random_secret>`
  - `QR_TOKEN_SECRET=<strong_random_qr_secret>`
  - `CLIENT_URL=https://your-frontend.vercel.app`
  - `PUBLIC_APP_URL=https://your-frontend.vercel.app`
- Note: In production (`NODE_ENV=production`), auth cookies use `SameSite=None; Secure`, and `Authorization: Bearer` tokens also work seamlessly across Vercel -> Render.

### 3. Frontend — Vercel
- Import the repository in Vercel with:
  - **Root Directory**: `client`
  - **Framework Preset**: Vite
  - **Build Command**: `npm run build`
  - **Output Directory**: `dist`
- Set Environment Variable:
  - `VITE_API_URL=https://your-backend.onrender.com/api`
- `client/vercel.json` is already configured with SPA fallback rewrites for React Router.

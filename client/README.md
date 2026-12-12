# PASC Parakkalmukku — Club Management System

Full-stack MERN club management platform for **PASC Parakkalmukku** (Arts & Cultural Club, Kerala, India) supporting 100–300+ members, ₹300 annual fee tracking (Cash & UPI), committee approval workflows, bilingual English & Malayalam UI/content, digital QR ID cards, club constitution (*Niyamavali*), meetings, documents, events, gallery, and transparent financial accounting.

## Structure
- `api/` — Node.js, Express.js, MongoDB + Mongoose, JWT + bcrypt REST API
- `web/` — React + Vite + Tailwind CSS + i18next frontend

## Setup

### 1. Configure MongoDB & Environment
Edit `api/.env` (created from `api/.env.example`) and set `MONGODB_URI` to your local MongoDB or MongoDB Atlas connection string, plus a strong `JWT_SECRET`.

### 2. Seed Initial Club Data & Admin Account
```bash
cd api
npm run seed
```
Default seeded admin credentials come from `api/.env` (`ADMIN_DEFAULT_PHONE` / `ADMIN_DEFAULT_PASSWORD`).

### 3. Run API & Web Dev Servers
```bash
# Terminal 1
cd api
npm run dev

# Terminal 2
cd web
npm run dev
```
Open `http://localhost:5173`.

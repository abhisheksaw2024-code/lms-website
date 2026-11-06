# Grofinity — Online Learning Management System (LMS)

Grofinity is a modern, scalable full-stack Learning Management System designed for online educators and students.

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Axios
- **Backend**: Node.js, Express.js (Layered MVC architecture)
- **Database**: PostgreSQL with Prisma ORM
- **Payments**: Razorpay (Phase 5)
- **Video Delivery**: Cloudflare Stream / Mux (Phase 6)

---

## Project Structure
```text
grofinity/
├── client/           # React + Vite frontend
├── server/           # Express API backend with Prisma
├── .gitignore
└── README.md
```

---

## Getting Started

### 1. Server Setup
```bash
cd server
npm install
cp .env.example .env
# Update DATABASE_URL in .env if using a custom Postgres instance
npx prisma generate
npm run dev
```
The server will start on `http://localhost:5000`.

### 2. Client Setup
```bash
cd client
npm install
npm run dev
```
The client will start on `http://localhost:5173`.

---

## Roadmap
- [x] **Phase 1**: Project Setup & Monorepo Foundation
- [ ] **Phase 2**: Authentication & Role-Based Access Control (RBAC)
- [ ] **Phase 3**: Instructor Course Management (Creator Studio)
- [ ] **Phase 4**: Student Catalog, Enrollment & Learning Interface
- [ ] **Phase 5**: Razorpay Payment Gateway Integration
- [ ] **Phase 6**: Dedicated Video Streaming & Protection
- [ ] **Phase 7**: Admin Dashboard & Cloud Production Deployment

